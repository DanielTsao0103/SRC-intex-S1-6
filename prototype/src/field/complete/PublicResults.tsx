import {useEffect,useState,useId} from 'react';
import geo from '../../content/solomonMap.json';
import './public-results.css';
import {messageFor,request} from './queue';
interface PublicData {asOf:string|null;serviceAsOf?:string|null;employeeMonth?:string|null;serviceInstances:number|string;hasServiceObservations?:boolean;serviceDefinition:string;paidEmployees:number|string;employeeDefinition:string;monthly:{businessId:string;name:string;month:string;currency:string;revenue:string;employees:number;paidMinutes:number;volunteerMinutes:number;basis:string;pillar:string;province:string}[];entries:{id:string;title:string;summary:string;province:string;pillar:string;date:string;mediaId:string|null;photoDescription?:string|null;entryType:string}[];truncated:boolean}
const provinces:Record<string,{name:string;x:number;y:number}>={'SB-CH':{name:'Choiseul',x:72,y:102},'SB-WE':{name:'Western',x:124,y:199},'SB-IS':{name:'Isabel',x:263,y:188},'SB-CE':{name:'Central',x:297,y:246},'SB-GU':{name:'Guadalcanal',x:310,y:285},'SB-CT':{name:'Honiara',x:285,y:266},'SB-ML':{name:'Malaita',x:333,y:250},'SB-MK':{name:'Makira-Ulawa',x:403,y:327},'SB-RB':{name:'Rennell and Bellona',x:300,y:390},'SB-TE':{name:'Temotu',x:648,y:348}};
export function PublicResults({pillar}:{pillar?:string}){
 const mapId=useId();
 const [province,setProvince]=useState(''),[photos,setPhotos]=useState<string[]>([]);
 const [data,setData]=useState<PublicData|null>(null),[error,setError]=useState(''),[attempt,setAttempt]=useState(0);
 useEffect(() => {
  let active = true;
  let loading = false;
  const query = new URLSearchParams();
  if (pillar) query.set('pillar', pillar);
  if (province) query.set('province', province);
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
  setError('');
  setData(null);
  void refresh();
  function refreshVisible() {
   if (!document.hidden) void refresh();
  }
  const timer = pillar === 'EDU' ? window.setInterval(refreshVisible, 30_000) : undefined;
  document.addEventListener('visibilitychange', refreshVisible);
  return () => {
   active = false;
   window.clearInterval(timer);
   document.removeEventListener('visibilitychange', refreshVisible);
  };
 }, [attempt, pillar, province]);
 const monthly=data?.monthly.filter(row=>(!pillar||row.pillar===pillar)&&(!province||row.province===province))??[];
 const entries=data?.entries.filter(entry=>(!pillar||entry.pillar===pillar)&&(!province||entry.province===province))??[];
 return <section className="field-public-results" aria-label="Reviewed field results"><h2>Reviewed field results</h2><p>Only explicitly released, approved observations appear here.{pillar !== 'EDU' && <> Historical SR&amp;C headline figures are reported separately.</>}</p>
 <label>Filter by public province<select value={province} onChange={event=>setProvince(event.target.value)}><option value="">All provinces</option>{Object.entries(provinces).map(([code,value])=><option key={code} value={code}>{value.name}</option>)}</select></label>
 {error?<><p role="status">{error}</p><button onClick={()=>setAttempt(value=>value+1)}>Retry loading results</button></>:!data?<p role="status">Loading current public results…</p>:<>
 <p>Data as of {data.asOf??'no released observations yet'}.</p>
 {pillar === 'EDU' && (data.hasServiceObservations
  ? <dl><dt>Recorded education service instances</dt><dd>{data.hasServiceObservations ? data.serviceInstances : 'No released service counts yet.'}{data.serviceAsOf && <> · As of <time dateTime={data.serviceAsOf}>{data.serviceAsOf}</time></>}</dd><dt>Meaning</dt><dd>{data.serviceDefinition}</dd></dl>
  : <p>No released education service counts yet.</p>)}
 {!pillar&&<dl><dt>Recorded service instances</dt><dd>{data.hasServiceObservations ? data.serviceInstances : 'No released service counts yet.'}{data.serviceAsOf && <> · As of <time dateTime={data.serviceAsOf}>{data.serviceAsOf}</time></>}</dd><dt>Meaning</dt><dd>{data.serviceDefinition}</dd><dt>Paid employee snapshot</dt><dd>{data.employeeMonth || Number(data.paidEmployees) > 0 ? data.paidEmployees : 'No released paid employee counts yet.'}{data.employeeMonth && <> · Latest reporting month <time dateTime={data.employeeMonth.slice(0,7)}>{data.employeeMonth.slice(0,7)}</time></>}</dd><dt>Meaning</dt><dd>{data.employeeDefinition}</dd></dl>}
 {data.truncated&&<p>The observation and monthly tables show at most the latest 100 records. Headline measures use all eligible released observations with the definitions above.</p>}

 <figure><svg viewBox={`0 0 ${geo.width} ${geo.height}`} role="img" aria-labelledby={`${mapId}-title ${mapId}-desc`}><title id={`${mapId}-title`}>Province overview of released field results</title><desc id={`${mapId}-desc`}>Approximate province markers only. Use the province filter and text results for names and observations. Markers are never captured GPS.</desc><path d={geo.path} fill="currentColor" opacity=".2"/>{Object.entries(provinces).filter(([code])=>entries.some(entry=>entry.province===code)).map(([code,value])=><g key={code}><circle cx={value.x} cy={value.y} r="9" fill="currentColor"/><text x={value.x+13} y={value.y+5} fontSize="16">{value.name}</text></g>)}</svg><figcaption>Schematic province label anchors; these are neither boundary centroids nor observation locations. Observation coordinates are private. The text list below is the equivalent accessible view.</figcaption></figure>
 <p>Locations below are province-level public clearances. Precise field GPS and private names are withheld.</p>
 {!entries.length&&<p>No released observations in this view.</p>}
 <ul className="saved-records">{entries.map(entry=><li key={entry.id}><h3>{entry.title}</h3><p>{entry.date} · {entry.pillar} · {provinces[entry.province]?.name??entry.province}</p><p>{entry.summary}</p>{entry.mediaId&&<><button onClick={()=>setPhotos(old=>old.includes(entry.id)?old.filter(id=>id!==entry.id):[...old,entry.id])}>{photos.includes(entry.id)?'Hide photo':'Load consent-cleared photo'}</button>{photos.includes(entry.id)&&<img loading="lazy" className="photo-preview" src={'/api/v1/public/field/photos/'+entry.id} alt={entry.photoDescription||entry.summary||entry.title}/>}</>}</li>)}</ul>
 {monthly.length>0&&<table><caption>Approved and released business-month observations. Currencies and revenue bases stay separate.</caption><thead><tr><th scope="col">Business</th><th scope="col">Month</th><th scope="col">Paid employees</th><th scope="col">Paid / volunteer minutes</th><th scope="col">Sales</th><th scope="col">Basis</th></tr></thead><tbody>{monthly.map(row=><tr key={row.businessId+row.month}><th scope="row">{row.name}</th><td>{row.month.slice(0,7)}</td><td>{row.employees}</td><td>{row.paidMinutes} / {row.volunteerMinutes}</td><td>{row.currency} {row.revenue}</td><td>{row.basis==='cash_collections'?'Cash collections':'Recognized sales'}</td></tr>)}</tbody></table>}
 </>}
 </section>;
}
