// Only follow the server's Cognito logout destination after local evidence is safe.
export function providerLogoutDestination(value:string,origin:string):string|null {
 try{const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password||url.port||!/^[-a-z0-9]+\.auth\.[-a-z0-9]+\.amazoncognito\.com$/.test(url.hostname)||url.pathname!=='/logout'||!url.searchParams.get('client_id')||url.searchParams.get('logout_uri')!==origin+'/')return null;return url.href;}catch{return null;}
}
