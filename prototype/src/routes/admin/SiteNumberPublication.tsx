import { useEffect, useState, type FormEvent } from 'react';
import { AuthError, requestJson } from '../../data/authApi';
import { numberFields, numberKeys, validNumbers, type NumberPublication, type SiteNumbers } from '../../data/siteNumbers';

/** Preserve unsaved changes if someone else publishes while this form is open. */
export function SiteNumberPublication() {
  const [publication, setPublication] = useState<NumberPublication>();
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState('');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void requestJson<{ data: NumberPublication }>('GET','/public/site-numbers',undefined,controller.signal)
      .then(({data}) => { if (!controller.signal.aborted) { setPublication(data); setStatus(''); } })
      .catch(() => { if (!controller.signal.aborted) setStatus('Unable to load the published figures.'); });
    return () => controller.abort();
  }, [reload]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!publication || pending) return;
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(numberKeys.map(key => [key, Number(form.get(key))])) as SiteNumbers;
    if (!validNumbers(values)) return setStatus('Check the age range, country ranking and numeric limits.');
    setPending(true);
    try {
      const { data } = await requestJson<{data: NumberPublication}>('POST', '/metrics/tickers/site-numbers',
        { version: publication.version, values, source: String(form.get('source')).trim() });
      setPublication(data);
      setStatus('Published. Open pages refresh within 30 seconds.');
    } catch (error) {
      setStatus(error instanceof AuthError && error.status === 409
        ? 'Someone published a newer version. Copy your edits before reloading the current numbers.'
        : 'Publication could not be confirmed. Reload the published numbers to check.');
    } finally {
      setPending(false);
    }
  }

  return <section>
    <h3>Website numbers</h3>
    <p>Use a verified source. Impact totals come from released reports. Dated program figures use their own approved records.</p>
    {publication && <form key={publication.version} onSubmit={save}>
      <fieldset disabled={pending}>
        <legend>Public facts and contact details</legend>
        <div className="site-number-inputs">{numberKeys.map(key => {
          const [label, , min, max] = numberFields[key];
          return <label key={key}>{label}<input name={key} type="number" min={min} max={max}
            required step={key === 'povertyLine' ? '0.01' : '1'} defaultValue={publication.values[key]} /></label>;
        })}</div>
        <label>Source or approval reference<input required name="source" maxLength={200} /></label>
        <button type="submit" className="button-secondary">Publish website numbers</button>
      </fieldset>
    </form>}
    <p role="status">{status}</p>
    {status && <button disabled={pending} type="button" onClick={() => {
      setPublication(undefined);
      setReload(value => value+1);
    }}>Reload published numbers</button>}
  </section>;
}
