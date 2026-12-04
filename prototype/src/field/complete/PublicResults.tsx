import {useEffect,useState,useId} from 'react';
import geo from '../../content/solomonMap.json';
import './public-results.css';
import {messageFor,request} from './queue';
interface ProvinceTotal { province: string; reports: number; services: string | null; programs: string[] }
export interface PublicData {
 sample: boolean;
 provinces: ProvinceTotal[];
 reportCount: number;
 hasEmployeeObservations: boolean;
 asOf:string|null;serviceAsOf?:string|null;employeeMonth?:string|null;serviceInstances:number|string;hasServiceObservations?:boolean;serviceDefinition:string;paidEmployees:number|string;employeeDefinition:string;monthly:{businessId:string;name:string;month:string;currency:string;revenue:string;employees:number;paidMinutes:number;volunteerMinutes:number;basis:string;pillar:string;province:string}[];entries:{id:string;title:string;summary:string;province:string;pillar:string;date:string;mediaId:string|null;photoDescription?:string|null;entryType:string}[];truncated:boolean}
export const pillarNames: Record<string, string> = { EDU: 'Education', BASIC: 'Basic needs', JOB: 'Job creation' };
// Generalized label anchors on the bundled map. Coordinates from field devices stay private.
export const provinces: Record<string, { name: string; x: number; y: number; labelX: number; labelY: number }> = {
 'SB-CH': { name: 'Choiseul', x: 72, y: 102, labelX: 103, labelY: 93 },
 'SB-WE': { name: 'Western', x: 124, y: 199, labelX: 94, labelY: 215 },
 'SB-IS': { name: 'Isabel', x: 263, y: 188, labelX: 285, labelY: 162 },
 'SB-CE': { name: 'Central', x: 297, y: 246, labelX: 268, labelY: 232 },
 'SB-GU': { name: 'Guadalcanal', x: 310, y: 285, labelX: 293, labelY: 326 },
 'SB-CT': { name: 'Honiara', x: 285, y: 266, labelX: 254, labelY: 275 },
 'SB-ML': { name: 'Malaita', x: 333, y: 250, labelX: 372, labelY: 237 },
 'SB-MK': { name: 'Makira-Ulawa', x: 403, y: 327, labelX: 430, labelY: 312 },
 'SB-RB': { name: 'Rennell and Bellona', x: 300, y: 390, labelX: 332, labelY: 410 },
 'SB-TE': { name: 'Temotu', x: 648, y: 348, labelX: 673, labelY: 334 }
};
export function usePublicResults(pillar: string, province: string, entryType = '', enabled = true, mapSamples = false) {
 const [data,setData]=useState<PublicData|null>(null),[error,setError]=useState(''),[attempt,setAttempt]=useState(0);
 useEffect(() => {
  setData(null);
  setError('');
  if (!enabled) return;
  let active = true;
  let loading = false;
  const query = new URLSearchParams({ preview: '1' });
  if (mapSamples) query.set('sample', 'impact-map');
  if (pillar) query.set('pillar', pillar);
  if (province) query.set('province', province);
  if (entryType) query.set('entryType', entryType);
  const path = '/public/field/results' + (query.size ? '?' + query : '');
  async function refresh() {
   if (loading) return;
   loading = true;
   try {
    const value = await request<PublicData>(path);
    if (active) {
     setData(value);
     setError('');
    }
   } catch (failure) {
    if (active) {
     setData(null);
     setError(messageFor(failure));
    }
   } finally {
    loading = false;
   }
  }
  void refresh();
  function refreshVisible() {
   if (!document.hidden) void refresh();
  }
  const timer = window.setInterval(refreshVisible, 30_000);
  document.addEventListener('visibilitychange', refreshVisible);
  return () => {
   active = false;
   window.clearInterval(timer);
   document.removeEventListener('visibilitychange', refreshVisible);
  };
 }, [attempt, pillar, province, entryType, enabled, mapSamples]);
 return { data, error, retry: () => setAttempt(value => value + 1) };
}

export function PublicResults({pillar = ''}:{pillar?:string}){
 const mapId=useId();
 const [province,setProvince]=useState(''),[photos,setPhotos]=useState<string[]>([]);
 const { data, error, retry } = usePublicResults(pillar, province);
 const monthly=data?.monthly.filter(row=>(!pillar||row.pillar===pillar)&&(!province||row.province===province))??[];
 const entries=data?.entries.filter(entry=>(!pillar||entry.pillar===pillar)&&(!province||entry.province===province))??[];
 const areas = data?.provinces ?? [];
 function chooseProvince(code: string) {
   setProvince(current => current === code ? '' : code);
   document.getElementById(mapId)?.focus({ preventScroll: true });
 }
 const serviceLabel = pillar === 'EDU' ? 'Recorded education service instances' : 'Times people received help';
 return <section className="field-public-results" aria-label="Reviewed field results">
 {pillar && <h2>{pillarNames[pillar]} reports</h2>}
 {data?.sample ? <p className="impact-sample">Sample data · These reports, locations and counts are fictional.</p>
   : data && data.entries.length > 0 && <p>Staff reviewed and published these reports.</p>}
 <label>Filter by public province<select id={mapId} value={province} onChange={event=>setProvince(event.target.value)}><option value="">All provinces</option>{Object.entries(provinces).map(([code,value])=><option key={code} value={code}>{value.name}</option>)}</select></label>
 {error?<><p role="status">{error}</p><button onClick={retry}>Retry loading results</button></>:!data?<p role="status">Loading current public results…</p>:<>
 {data.asOf && <p className="story-caption">As of {data.asOf}</p>}
 <dl className="impact-numbers" aria-live="polite">
   {data.hasServiceObservations && <div><dt>{serviceLabel}</dt><dd>{BigInt(data.serviceInstances).toLocaleString('en')}</dd></div>}
   {data.hasEmployeeObservations && <div><dt>Paid employees</dt><dd>{BigInt(data.paidEmployees).toLocaleString('en')}</dd></div>}
   <div><dt>Reports</dt><dd>{data.reportCount ?? entries.length}</dd></div>
   <div><dt>Locations</dt><dd>{areas.length}</dd></div>
 </dl>
 {data.hasServiceObservations && <p>{data.serviceDefinition} {data.serviceAsOf && <>As of {data.serviceAsOf}.</>}</p>}
 {pillar === 'EDU' && !data.hasServiceObservations && <p>No released education service counts yet.</p>}
 {data.hasEmployeeObservations && <p>{data.employeeDefinition} {data.employeeMonth && <>Latest reporting month {data.employeeMonth.slice(0,7)}.</>}</p>}
 {data.truncated && <p>Details show up to 100 recent reports and 100 business records. Totals include all published reports in this view.</p>}
 {areas.length > 0 && <div className="impact-geography">
   <figure>
     <svg viewBox="0 45 795 405" role="group" aria-labelledby={`${mapId}-title ${mapId}-desc`}>
       <title id={`${mapId}-title`}>Province overview of field reports</title>
       <desc id={`${mapId}-desc`}>Approximate locations. Select a province in the list to see its reports.</desc>
       <path d={geo.path} fill="#8eb9af"/>
       {areas.map(area => {
         const place = provinces[area.province];
         if (!place) return null;
         const radius = Math.min(20, 8 + Math.sqrt(Number(area.services ?? 0)));
         return <g key={area.province} role="button" tabIndex={0} aria-pressed={province === area.province}
           aria-label={`${place.name}, ${area.reports} reports`} onClick={() => chooseProvince(area.province)}
           onKeyDown={event => {
             if (event.key === 'Enter' || event.key === ' ') {
               event.preventDefault();
               chooseProvince(area.province);
             }
           }}>
           <circle cx={place.x} cy={place.y} r={radius} fill="#155eae" stroke="white" strokeWidth="2"/>
           <text x={place.labelX} y={place.labelY} textAnchor={place.labelX < place.x ? 'end' : 'start'}>{place.name}</text>
           <title>{place.name} · {area.reports} reports</title>
         </g>;
       })}
     </svg>
     <figcaption>Select a location to filter reports. Larger dots show more services.</figcaption>
   </figure>
   <table><caption>Reports by location</caption>
     <thead><tr><th scope="col">Location</th><th scope="col">Reports</th><th scope="col">Services</th></tr></thead>
     <tbody>{areas.map(area => <tr key={area.province}>
       <th scope="row"><button type="button" onClick={() => chooseProvince(area.province)}>
         {provinces[area.province]?.name ?? area.province}{province && ' · Show all'}
       </button></th>
       <td>{area.reports}</td><td>{area.services === null ? '—' : BigInt(area.services).toLocaleString('en')}</td>
     </tr>)}</tbody>
   </table>
 </div>}
 {!entries.length&&<p>No released observations in this view.</p>}
 <ul className="saved-records">{entries.map(entry=><li key={entry.id}><h3>{entry.title}</h3><p>{entry.date} · {pillarNames[entry.pillar]} · {provinces[entry.province]?.name??entry.province}</p>{entry.summary && <p>{entry.summary}</p>}{entry.mediaId&&<><button onClick={()=>setPhotos(old=>old.includes(entry.id)?old.filter(id=>id!==entry.id):[...old,entry.id])}>{photos.includes(entry.id)?'Hide photo':'Load consent-cleared photo'}</button>{photos.includes(entry.id)&&<img loading="lazy" className="photo-preview" src={'/api/v1/public/field/photos/'+entry.id} alt={entry.photoDescription||entry.summary||entry.title}/>}</>}</li>)}</ul>
 <MonthlyReports monthly={monthly} />
 </>}
 </section>;
}

export function MonthlyReports({ monthly }: { monthly: PublicData['monthly'] }) {
 if (!monthly.length) return null;
 return <table><caption>Approved and released business-month observations. Currencies and revenue bases stay separate.</caption><thead><tr><th scope="col">Business</th><th scope="col">Month</th><th scope="col">Paid employees</th><th scope="col">Paid / volunteer minutes</th><th scope="col">Sales</th><th scope="col">Basis</th></tr></thead><tbody>{monthly.map(row=><tr key={row.businessId+row.month}><th scope="row">{row.name}</th><td>{row.month.slice(0,7)}</td><td>{row.employees}</td><td>{row.paidMinutes} / {row.volunteerMinutes}</td><td>{row.currency} {row.revenue}</td><td>{row.basis==='cash_collections'?'Cash collections':'Recognized sales'}</td></tr>)}</tbody></table>;
}
