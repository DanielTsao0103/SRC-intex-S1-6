import { Home } from '../routes/public/Home';
import { WorkWithUs, Volunteer } from '../routes/public/Journeys';
import { About, StaticPage } from '../routes/public/Pages';
import { PathChoice } from '../components/PathChoice';
import { DocumentContext, PageComposer } from './PageComposer';
import type { PageDocument } from './model';

import { additionalPages } from './registryData';
export function RenderEditorPage({id,document}:{id:string;document:PageDocument}) {
 const template=document.template||id;
 let content;
 if(template==='home')content=<Home headline={document.sections[0].title||''}/>;
 else if(template==='donor')content=<WorkWithUs/>;
 else if(template==='volunteer')content=<Volunteer/>;
 else if(template==='generic')content=<PageComposer page={id}/>;
 else {const original=additionalPages.find(p=>p[0]===template);content=<PageComposer page={template}>{template==='about'?<About/>:template==='get-involved'?<PathChoice standalone/>:<StaticPage path={original?.[2]||'/missing'}/>}</PageComposer>;}
 return <DocumentContext.Provider value={{page:id,document}}>{content}</DocumentContext.Provider>;
}
