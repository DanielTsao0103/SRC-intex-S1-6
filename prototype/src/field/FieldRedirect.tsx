import {useEffect} from 'react';
/** Old production bookmarks must not collect private data in the demo store. */
export function FieldRedirect({path}:{path:string}){
 const destination=new URL('field/',new URL(import.meta.env.BASE_URL,document.baseURI));
 destination.hash=path.startsWith('/field/')?path:'/field';
 const href=destination.href;
 useEffect(()=>{location.replace(href);},[href]);
 return <><h1>Opening the private field app</h1><p>The connected recorder uses its own encrypted offline workspace.</p><a href={href}>Open the field app</a></>;
}
