import {useEffect,useState} from 'react';
import {EmployeeSignIn} from '../../routes/public/Login';
import {login} from '../../data/authApi';
import {QueueError,messageFor,mutation,request,session} from './queue';
import type {Options} from './model';
import type {StaffSignInMethod} from './queue';
export function SecurityPanel({onReady}:{onReady:(value:Options)=>Promise<void>}){
 const [method,setMethod]=useState<StaffSignInMethod|null>(null),[signedIn,setSignedIn]=useState(false);
 const [retry,setRetry]=useState(0);
 useEffect(()=>{
   let active=true;
   setError('');
   session().then(value=>{
     if(!active)return;
     setMethod(value.signInMethod??'password');
     setSignedIn(value.authenticated);
     if(value.authenticated && (value.signInMethod==='cognito'||value.signInMethod==='cognito-app')){
       void connect(()=>active);
     }
   }).catch(()=>{if(active)setError('Connect to check staff sign-in or use a previously enabled screen lock.');});
   return()=>{active=false;};
 },[retry]);
 const [showPassword,setShowPassword]=useState(false);
 const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[staffId,setStaffId]=useState(''),[enrolled,setEnrolled]=useState(false),[secret,setSecret]=useState(''),[code,setCode]=useState(''),[recovery,setRecovery]=useState<string[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function finish(){await onReady(await request<Options>('/field/records/options'));}
 async function connect(active=()=>true){
   setSignedIn(true);setBusy(true);setError('');
   try {
     const options=await request<Options>('/field/records/options');
     if(active())await onReady(options);
   } catch(failure) {
     if(!active())return;
     if(failure instanceof QueueError && failure.status===401)setSignedIn(false);
     setError(failure instanceof QueueError && failure.status===403
       ? 'You’re signed in, but this account does not have field access. Ask an administrator to check your role.'
       : messageFor(failure));
   } finally {if(active())setBusy(false);}
 }
 async function check(signIn:boolean){setBusy(true);setError('');try{if(signIn)await login(username,password);setPassword('');const current=await session();setSignedIn(current.authenticated);setMethod(current.signInMethod??'password');if(!current.authenticated||!current.user)throw new Error('Sign in with the staff account an administrator created.');if(current.signInMethod==='cognito'||current.signInMethod==='cognito-app'){await finish();return;}const state=await request<{enrolled:boolean;verified:boolean}>('/field/security');if(state.verified)await finish();else{setEnrolled(state.enrolled);setStaffId(current.user.id);}}catch(failure){setError(messageFor(failure));}finally{setBusy(false);}}
 async function enroll(){setBusy(true);setError('');try{const result=await mutation<{secret:string}>('/field/security/enroll',{},staffId);setSecret(result.secret);}catch(failure){setError(messageFor(failure));}finally{setBusy(false);}}
 async function verify(){setBusy(true);setError('');try{const result=await mutation<{recoveryCodes:string[]}>('/field/security/verify',{code:code.trim()},staffId);setCode('');setSecret('');if(result.recoveryCodes.length)setRecovery(result.recoveryCodes);else await finish();}catch(failure){setError(messageFor(failure));}finally{setBusy(false);}}
 if(method==='cognito-app' && !signedIn && isSecureContext && location.pathname.includes('/field/')){
   return <section aria-label="Staff connection"><EmployeeSignIn onFieldLogin={()=>connect()}/></section>;
 }
 const preview = method === 'password' && ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 return <section aria-label="Staff connection">
 {preview ? <>
   <h2>Local preview · test accounts only</h2>
   <p>Your admin username and password work on the live site. Don’t enter them here.</p>
   <a className="staff-continue" href="https://solomonriseandcare.1-06.is404.net/field/">Open live Field</a>
   <h3>Test account sign-in</h3>
 </> : <>
   <h2>Staff sign in and verification</h2>
   {(method==='cognito'||method==='cognito-app') && <p>Use the same employee sign-in and authenticator as the admin page.</p>}
 </>}
 {!isSecureContext&&<p role="alert">Open the HTTPS address before entering staff credentials. Public results remain available.</p>}
 {!staffId?<>{(method==='cognito'||method==='cognito-app')?<>{signedIn?<><p>Using your staff sign-in. No separate field authenticator is needed.</p>{error&&<button disabled={busy||!isSecureContext} onClick={()=>void connect()}>Retry field connection</button>}</>:<a className="staff-continue" href={location.pathname.includes('/field/') ? '/#/login?return=field' : '/#/login'}>Continue to staff sign-in</a>}</>:method==='unavailable'?<p role="alert">Staff sign-in is unavailable. Contact an administrator.</p>:method===null?<>{!error&&<p>Checking staff sign-in…</p>}{error&&<button disabled={busy||!isSecureContext} onClick={()=>setRetry(n=>n+1)}>Retry checking staff sign-in</button>}</>:<form onSubmit={event=>{event.preventDefault();setShowPassword(false);void check(true);}}><label>Staff username<input autoComplete={preview?'off':'username'} value={username} onChange={event=>setUsername(event.target.value)}/></label><label>Staff password<input id="field-staff-password" type={showPassword ? 'text' : 'password'} autoComplete={preview?'off':'current-password'} value={password} onChange={event=>setPassword(event.target.value)}/></label><button type="button" aria-controls="field-staff-password" onClick={()=>setShowPassword(shown=>!shown)}>{showPassword ? 'Hide password' : 'Show password'}</button><button disabled={busy||!isSecureContext}>Sign in</button><button type="button" disabled={busy||!isSecureContext} onClick={()=>void check(false)}>Use existing staff sign in</button></form>}</>:<>
 {recovery.length?<><h3>Save these one-use recovery codes</h3><p>Keep them somewhere private outside this phone. They are shown only now.</p><pre className="recovery-codes">{recovery.join('\n')}</pre><button disabled={busy} onClick={()=>{setRecovery([]);void finish().catch(failure=>setError(messageFor(failure)));}}>I saved my recovery codes</button></>:<>
 {!enrolled&&!secret&&<button disabled={busy} onClick={()=>void enroll()}>Set up authenticator</button>}
 {secret&&<><p>Add an account in your authenticator app with this secret, six digits, and a 30-second period.</p><code className="recovery-codes">{secret}</code></>}
 {(enrolled||secret)&&<form onSubmit={event=>{event.preventDefault();void verify();}}><label>Authenticator or recovery code<input autoComplete="one-time-code" value={code} onChange={event=>setCode(event.target.value)} maxLength={32}/></label><button disabled={busy}>Verify this session</button></form>}
 </>}
 </>}
 <p role="alert">{error}</p>
 </section>;
}
