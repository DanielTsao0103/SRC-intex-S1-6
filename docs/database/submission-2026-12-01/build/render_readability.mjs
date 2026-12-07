import fs from 'node:fs/promises';
import {FileBlob,SpreadsheetFile} from '@oai/artifact-tool';
const base=new URL('../',import.meta.url).pathname;
const wb=await SpreadsheetFile.importXlsx(await FileBlob.load(base+'deliverables/src-normalization.xlsx'));
for(const [sheet,range,name] of [['Original','A21:J32','Original-F02-corrected'],['Field dictionary','A451:J468','Field-dictionary-definitions'],['Read me','A15:J20','Readme-assumptions'],['3NF','A295:J313','3NF-long-rationales'],['3NF','A348:J367','3NF-long-rationales-2']]){
 const img=await wb.render({sheetName:sheet,range,scale:1,format:'png'});
 await fs.writeFile(base+'review/workbook-previews/'+name+'.png',new Uint8Array(await img.arrayBuffer()));
}
