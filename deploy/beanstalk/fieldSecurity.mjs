import { createCipheriv,createDecipheriv,createHmac,randomBytes,timingSafeEqual } from 'node:crypto';
import { digest } from './fieldPayload.mjs';
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function base32(bytes) {let bits=0,value=0,result='';for(const byte of bytes){value=(value<<8)|byte;bits+=8;while(bits>=5){result+=alphabet[(value>>>(bits-5))&31];bits-=5;}}if(bits)result+=alphabet[(value<<(5-bits))&31];return result;}
export function totp(secret,counter,digits=6){const bytes=Buffer.alloc(8);bytes.writeBigUInt64BE(BigInt(counter));const mac=createHmac('sha1',secret).update(bytes).digest();const offset=mac.at(-1)&15;return String((mac.readUInt32BE(offset)&0x7fffffff)%(10**digits)).padStart(digits,'0');}
const same=(a,b)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);};
function seal(secret,key,account){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);cipher.setAAD(Buffer.from('field-mfa:'+account));const bytes=Buffer.concat([cipher.update(secret),cipher.final()]);return [iv,cipher.getAuthTag(),bytes].map(v=>v.toString('base64')).join('.');}
function unseal(value,key,account){const [iv,tag,bytes]=value.split('.').map(v=>Buffer.from(v,'base64'));const cipher=createDecipheriv('aes-256-gcm',key,iv);cipher.setAAD(Buffer.from('field-mfa:'+account));cipher.setAuthTag(tag);return Buffer.concat([cipher.update(bytes),cipher.final()]);}
export function registerFieldSecurity(router,auth,database,{actor,accountMap,enabled,handle,requireMfa=true,sealKey=process.env.FIELD_MFA_SEAL_KEY,now=()=>Date.now()}) {
  const key=Buffer.isBuffer(sealKey)?sealKey:Buffer.from(sealKey??'','base64');const configured=key.length===32;
  const who=(query,req,write=false)=>actor(query,req.session.user,accountMap,write,req.session.mfaVerified===true);
  const send=(res,status,code)=>auth.fail(res,status,code);
  const requireVerified=async(req,res,next)=>{
    try{
      if(!enabled)return send(res,503,'field_connection_disabled');
      // Only the server-verified Cognito session can provide this assertion; request headers cannot.
      if(!requireMfa||req.session.mfaVerified===true)return next();
      if(!configured)return send(res,503,'field_mfa_not_configured');
      const actorId=await who(database.query,req);
      const {rows:[proof]}=await database.query('SELECT 1 FROM src_course.field_mfa_proof WHERE session_hash=$1 AND account_id=$2 AND expires_at>$3',[req.session.tokenHash,actorId,new Date(now())]);
      if(!proof)return send(res,403,'field_mfa_required');next();
    }catch(error){if(error.status&&error.code)return send(res,error.status,error.code);return send(res,503,'field_security_unavailable');}
  };
  const gate=auth.requireStaff({roles:['Admin','Editor']});const write=auth.requireStaff({roles:['Admin','Editor'],write:true});
  const safe=fn=>handle(async(req,res)=>{if(!enabled)return send(res,503,'field_connection_disabled');if(!configured)return send(res,503,'field_mfa_not_configured');return fn(req,res);});
  router.get('/field/security',gate,handle(async(req,res)=>{
    if(!enabled)return send(res,503,'field_connection_disabled');
    if(req.session.mfaVerified===true){const actorId=await who(database.query,req);return res.json({staffId:req.session.user.id,actorId,enrolled:true,verified:true,expiresAt:null,method:'staff-mfa'});}
    if(!configured)return send(res,503,'field_mfa_not_configured');
    const actorId=await who(database.query,req);
    const {rows:[row]}=await database.query('SELECT enrolled_at FROM src_course.field_mfa_enrollment WHERE account_id=$1',[actorId]);
    const {rows:[proof]}=await database.query('SELECT expires_at FROM src_course.field_mfa_proof WHERE account_id=$1 AND session_hash=$2 AND expires_at>$3',[actorId,req.session.tokenHash,new Date(now())]);
    res.json({staffId:req.session.user.id,actorId,enrolled:Boolean(row?.enrolled_at),verified:Boolean(proof)||req.session.mfaVerified===true,expiresAt:proof?.expires_at??null});
  }));
  router.post('/field/security/enroll',write,safe(async(req,res)=>{
    const result=await database.transaction(async query=>{
      const actorId=await who(query,req,true);await query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',['field-mfa:'+actorId]);
      const {rows:[existing]}=await query('SELECT enrolled_at FROM src_course.field_mfa_enrollment WHERE account_id=$1 FOR UPDATE',[actorId]);
      if(existing?.enrolled_at)return {error:'already_enrolled'};
      const secret=randomBytes(20);
      await query(`INSERT INTO src_course.field_mfa_enrollment(account_id,sealed_secret,pending_session,pending_until) VALUES($1,$2,$3,$4)
        ON CONFLICT(account_id) DO UPDATE SET sealed_secret=excluded.sealed_secret,pending_session=excluded.pending_session,pending_until=excluded.pending_until`,[actorId,seal(secret,key,actorId),req.session.tokenHash,new Date(now()+600000)]);
      const encoded=base32(secret);
      return {secret:encoded,uri:'otpauth://totp/'+encodeURIComponent('SR&C Field:'+req.session.user.username)+'?secret='+encoded+'&issuer='+encodeURIComponent('SR&C Field')+'&algorithm=SHA1&digits=6&period=30'};
    });if(result.error)return send(res,409,result.error);res.json(result);
  }));
  router.post('/field/security/verify',write,safe(async(req,res)=>{
    const code=req.body?.code;
    if(typeof code!=='string'||!(/^\d{6}$/.test(code)||/^[a-f0-9]{32}$/.test(code)))return send(res,422,'invalid_mfa_code');
    const result=await database.transaction(async query=>{
      const actorId=await who(query,req,true);await query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',['field-mfa:'+actorId]);
      const bucket='field-mfa:'+actorId,period=new Date(Math.floor(now()/900000)*900000);
      const {rows:[attempt]}=await query(`INSERT INTO src_course.intake_window(bucket,period_start,hits) VALUES($1,$2,1) ON CONFLICT(bucket,period_start) DO UPDATE SET hits=src_course.intake_window.hits+1 RETURNING hits`,[bucket,period]);
      if(attempt.hits>10)return {error:'mfa_rate_limited',status:429};
      const {rows:[row]}=await query('SELECT * FROM src_course.field_mfa_enrollment WHERE account_id=$1 FOR UPDATE',[actorId]);
      if(!row)return {error:'mfa_enrollment_required',status:403};
      let matched=-1,recovered=false;
      if(row.enrolled_at&&code.length===32){const used=await query('DELETE FROM src_course.field_mfa_recovery WHERE account_id=$1 AND code_hash=$2 RETURNING code_hash',[actorId,digest(code)]);recovered=used.rowCount===1;}
      else if(code.length===6){
        if(!row.enrolled_at&&(row.pending_session!==req.session.tokenHash||new Date(row.pending_until).getTime()<now()))return {error:'mfa_enrollment_expired',status:403};
        const secret=unseal(row.sealed_secret,key,actorId),counter=Math.floor(now()/30000);
        for(const value of [counter-1,counter,counter+1])if(value>Number(row.last_counter??-1)&&same(totp(secret,value),code))matched=value;
      }
      if(matched<0&&!recovered)return {error:'invalid_mfa_code',status:403};
      const recoveryCodes=[];
      if(!row.enrolled_at){for(let i=0;i<8;i++){const value=randomBytes(16).toString('hex');recoveryCodes.push(value);await query('INSERT INTO src_course.field_mfa_recovery(account_id,code_hash) VALUES($1,$2)',[actorId,digest(value)]);}}
      if(matched>=0)await query('UPDATE src_course.field_mfa_enrollment SET enrolled_at=coalesce(enrolled_at,$2),last_counter=$3,pending_session=NULL,pending_until=NULL WHERE account_id=$1',[actorId,new Date(now()),matched]);
      const expiresAt=new Date(now()+15*60000);
      await query(`INSERT INTO src_course.field_mfa_proof(session_hash,account_id,verified_at,expires_at) VALUES($1,$2,$3,$4) ON CONFLICT(session_hash,account_id) DO UPDATE SET verified_at=excluded.verified_at,expires_at=excluded.expires_at`,[req.session.tokenHash,actorId,new Date(now()),expiresAt]);
      // No secrets or recovery values are written to the audit summary.
      await query(`INSERT INTO src_course.audit_event(event_ref,actor_account_id,action,object_type,object_ref,occurred_at,summary) VALUES($1,$2::bigint,'field.mfa.verified','account',$2::text,clock_timestamp(),'Field session second factor verified')`,[randomBytes(16).toString('hex'),actorId]);
      return {verified:true,expiresAt,recoveryCodes};
    });if(result.error)return send(res,result.status,result.error);res.json(result);
  }));
  return {requireVerified};
}
