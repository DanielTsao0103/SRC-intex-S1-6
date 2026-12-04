import { useEffect, useState } from 'react';
import { requestJson } from '../../data/authApi';
import { Panel, Table, timestamp } from './shared';

interface Photo {
  id: string;
  name: string;
  basis: 'founder_approved' | 'licensed' | 'staff_attested' | 'pending';
  source: string;
  importedBy: string;
  gitCommit: string | null;
  credit: string | null;
  location: string | null;
  license: string | null;
  sourceUrl: string | null;
  reportedBy: string | null;
  reportedOn: string | null;
  uploadedAt: string | null;
  withdrawnAt: string | null;
  permissionRef: string | null;
  practiceRef: string | null;
}

function Permission({ photo }: { photo: Photo }) {
  if (photo.withdrawnAt) return <>Withdrawn · {timestamp(photo.withdrawnAt)}</>;
  if (photo.basis === 'founder_approved') return <>SR&amp;C founders approved website use
    <br /><small>Reported by {photo.reportedBy} on {photo.reportedOn}</small></>;
  if (photo.basis === 'licensed') return <>{photo.license} · {photo.credit}
    {photo.practiceRef && <><br /><small>Practice only · simulated approval ({photo.practiceRef})</small></>}</>;
  if (photo.basis === 'staff_attested') return <>Uploader confirmed publishing rights and no identifiable people
    {photo.permissionRef && <><br /><small>Private reference · {photo.permissionRef}</small></>}</>;
  return <>Needs review</>;
}

/** Load independently so a missing migration never prevents personal grant withdrawal. */
export function PhotoRegister({ refresh }: { refresh: number }) {
  const [rows, setRows] = useState<Photo[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  useEffect(() => {
    let active = true;
    setFailed(false);
    setRows(null);
    requestJson<{ photos: Photo[] }>('GET', '/consents/photos').then(({ photos }) => {
      if (active) setRows(photos);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [refresh]);

  const term = query.toLowerCase().trim();
  const matches = rows?.filter(photo => [photo.name, photo.id, photo.source, photo.importedBy, photo.credit,
    photo.location, photo.permissionRef, photo.license].some(value => value?.toLowerCase().includes(term)));
  return <Panel title="Website photos">
    <p>These records show who supplied each photo and the basis for website use. Review personal and guardian releases separately below.</p>
    {failed ? <p role="alert">Could not load website photos. Reload consent records or check the database installation.</p>
      : !rows ? <p role="status">Loading website photos…</p> : <>
        <label>Find a photo by name, source or reference
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <p role="status">{matches?.length} of {rows.length} photos</p>
        {!!matches?.length && <details open={!!term}>
          <summary>View photo permissions</summary>
          <Table caption="Website photo permissions" headings={['Photo', 'Source', 'Website use']}>
          {matches.map(photo => <tr key={photo.id}>
            <th scope="row">{photo.name}{photo.location && <><br /><small>{photo.location}</small></>}</th>
            <td>{photo.sourceUrl ? <a href={photo.sourceUrl}>{photo.source}</a> : photo.source}
              <br /><small>{photo.importedBy}
                {photo.gitCommit && <> · <a href={'https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/' + photo.gitCommit}>
                  {photo.gitCommit.slice(0, 7)}</a></>}
                {photo.uploadedAt && <> · {timestamp(photo.uploadedAt)}<br />{photo.credit}</>}
              </small></td>
            <td><Permission photo={photo} /></td>
          </tr>)}
          </Table>
        </details>}
      </>}
  </Panel>;
}
