import {useEffect,useState} from 'react';
import {login} from '../../data/authApi';
import {messageFor,mutation,request,session} from './queue';
import type {Options} from './model';
import type {StaffSignInMethod} from './queue';
export function SecurityPanel({onReady}:{onReady:(value:Options)=>Promise<void>}){
 const [method,setMethod]=useState<StaffSignInMethod|null>(null);
 useEffect(()=>{let active=true;session().then(value=>{if(active)setMethod(value.signInMethod??'password');}).catch(()=>{if(active)setError('Connect to check staff sign-in. Saved workspaces can still be unlocked offline.');});return()=>{active=false;};},[]);
 const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[staffId,setStaffId]=useState(''),[enrolled,setEnrolled]=useState(false),[secret,setSecret]=useState(''),[code,setCode]=useState(''),[recovery,setRecovery]=useState<string[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function finish(){await onReady(await request<Options>('/field/records/options'));}
 async function check(signIn:boolean){setBusy(true);setError('');try{if(signIn)await login(username,password);setPassword('');const current=await session();if(!current.authenticated||!current.user)throw new Error('Sign in with the staff account an administrator created.');setStaffId(current.user.id);const state=await request<{enrolled:boolean;verified:boolean}>('/field/security');setEnrolled(state.enrolled);if(state.verified)await finish();}catch(failure){setError(messageFor(failure));}finally{setBusy(false);}}
 async function enroll(){setBusy(true);setError('');try{const result=await mutation<{secret:string}>('/field/security/enroll',{},staffId);setSecret(result.secret);}catch(failure){setError(messageFor(failure));}finally{setBusy(false);}}
 async function verify(){setBusy(true);setError('');try{const result=await mutation<{recoveryCodes:string[]}>('/field/security/verify',{code:code.trim()},staffId);setCode('');setSecret('');if(result.recoveryCodes.length)setRecovery(result.recoveryCodes);else await finish();}catch(failure){setError(messageFor(failure));}finally{setBusy(false);}}
 return <section aria-label="Staff connection"><h2>Staff sign in and verification</h2><p>First setup needs a connection and HTTPS. Your password and authenticator secret are never stored in the offline workspace.</p>
 {!isSecureContext&&<p role="alert">Open the HTTPS address before entering staff credentials. Public results remain available.</p>}
 {!staffId?<>{(method==='cognito'||method==='cognito-app')?<><p>Use the existing staff authenticator sign-in. After returning, choose Use existing staff sign in; a verified staff session needs no second field enrollment.</p><a href="../#/login">Continue to staff sign-in and authenticator setup</a><button disabled={busy||!isSecureContext} onClick={()=>void check(false)}>Use existing staff sign in</button></>:method==='unavailable'?<p role="alert">Staff sign-in is unavailable. Contact an administrator.</p>:method===null?<><p>Checking staff sign-in…</p><button disabled={busy||!isSecureContext} onClick={()=>void session().then(value=>setMethod(value.signInMethod??'password')).catch(failure=>setError(messageFor(failure)))}>Retry checking staff sign-in</button></>:<form onSubmit={event=>{event.preventDefault();void check(true);}}><label>Staff username<input autoComplete="username" value={username} onChange={event=>setUsername(event.target.value)}/></label><label>Staff password<input type="password" autoComplete="current-password" value={password} onChange={event=>setPassword(event.target.value)}/></label><button disabled={busy||!isSecureContext}>Sign in</button><button type="button" disabled={busy||!isSecureContext} onClick={()=>void check(false)}>Use existing staff sign in</button></form>}</>:<>
 {recovery.length?<><h3>Save these one-use recovery codes</h3><p>Keep them somewhere private outside this phone. They are shown only now.</p><pre className="recovery-codes">{recovery.join('\n')}</pre><button disabled={busy} onClick={()=>{setRecovery([]);void finish().catch(failure=>setError(messageFor(failure)));}}>I saved my recovery codes</button></>:<>
 {!enrolled&&!secret&&<button disabled={busy} onClick={()=>void enroll()}>Set up authenticator</button>}
 {secret&&<><p>Add an account in your authenticator app with this secret, six digits, and a 30-second period.</p><code className="recovery-codes">{secret}</code></>}
 {(enrolled||secret)&&<form onSubmit={event=>{event.preventDefault();void verify();}}><label>Authenticator or recovery code<input autoComplete="one-time-code" value={code} onChange={event=>setCode(event.target.value)} maxLength={32}/></label><button disabled={busy}>Verify this session</button></form>}
 </>}
 </>}
 <p role="alert">{error}</p>
 </section>;
}
