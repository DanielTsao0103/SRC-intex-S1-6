// Compress public build files only. Mount after all API routes: private responses
// must never enter this cache or share a compression context with public content.
import {readFile,stat} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {gzipSync} from 'node:zlib';
export function compressedBuildFiles(directory){
 const root=resolve(directory),cache=new Map();
 return async(req,res,next)=>{
  if(!['GET','HEAD'].includes(req.method)||!req.acceptsEncodings('gzip'))return next();
  let path;try{path=decodeURIComponent(req.path);}catch{return next();}
  if(path.endsWith('/'))path+='index.html';
  if(!/\.(?:html|js|css|svg|json|webmanifest)$/.test(path)||path.includes('\0'))return next();
  const file=resolve(root,'.'+path);if(!file.startsWith(root+sep))return next();
  try{
   let bytes=cache.get(file);if(!bytes){const info=await stat(file);if(!info.isFile()||info.size>2_000_000)return next();bytes=gzipSync(await readFile(file));if(cache.size<256)cache.set(file,bytes);}
   res.vary('Accept-Encoding');res.type(extname(file)).set({'Content-Encoding':'gzip','Cache-Control':'public, max-age=0'}).send(bytes);
  }catch(error){if(['ENOENT','ENOTDIR','EACCES'].includes(error.code))return next();next(error);}
 };
}
