import {useEffect,useState} from 'react';
import {refreshSession} from '../data/authApi';
import {readJobs,type VisitJob} from './connection';
import {VisitConnection} from './VisitConnection';
import {readRecords,type LocalRecord} from './storage';
import {ConnectedFieldReview} from '../routes/admin/ConnectedFieldReview';
/** Preserve the team's generated course exercise without mounting a real capture form. */
export function TrainingWorkspace(){
 const [jobs,setJobs]=useState<VisitJob[]>([]);
 const [records,setRecords]=useState<LocalRecord[]>([]),[ready,setReady]=useState(false),[error,setError]=useState(''),[shell,setShell]=useState('Preparing offline opening…');
 useEffect(()=>{const refresh=()=>void refreshSession().catch(()=>{});refresh();window.addEventListener('online',refresh);window.addEventListener('focus',refresh);return()=>{window.removeEventListener('online',refresh);window.removeEventListener('focus',refresh);};},[]);
 useEffect(()=>{Promise.all([readRecords(),readJobs()]).then(([rows,savedJobs])=>{setJobs(savedJobs);setRecords(rows.filter(row=>row.training&&!(row.photos?.length)&&row.location?.status==='captured'&&row.location.latitude===0&&row.location.longitude===0&&row.data.note.startsWith('[Training] ')));setReady(true);}).catch(()=>setError('Could not read saved fictional visits. Keep browser data and retry.'));if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready).then(()=>setShell('Practice shell ready to open offline.')).catch(()=>setShell('Reconnect and reload to prepare offline opening.'));},[]);
 return <><a className="skip" href="#main">Skip to main content</a><header><a className="brand" href="./">SR&amp;C Field</a><a href="../#/login">Staff sign in</a></header><main className="records" id="main" tabIndex={-1}><h1>Fictional text-visit practice</h1><p>Use only the two operator-paired course accounts. This separate exercise generates its note and coordinates (0, 0), uses no camera/GPS and never publishes a result. Do not enter real people or project data.</p><p>{shell}</p><p><a href="./">Open the encrypted operational recorder</a></p>{error&&<p role="alert">{error}</p>}<p>Saved fictional visits on this device: {records.length}</p><section><h2>Record a fictional visit</h2><VisitConnection jobs={jobs} setJobs={setJobs} records={records} disabled={!ready} onQueued={({record})=>setRecords(old=>[record,...old.filter(row=>row.id!==record.id)])}/></section><ConnectedFieldReview trainingOnly/></main><footer>SR&amp;C · Synthetic course practice only</footer></>;
}
