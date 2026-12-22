import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const base=process.argv[2];if(!base)throw Error('Usage: node prepare-assets.mjs /path/to/hashdecode');
const root=fileURLToPath(new URL('.',import.meta.url)),manifest=JSON.parse(readFileSync(root+'asset-manifest.json','utf8'));
mkdirSync(root+'assets',{recursive:true});
for(const a of manifest){
 const bytes=readFileSync(resolve(base,a.source));
 const sha=createHash('sha256').update(bytes).digest('hex');
 if(sha!==a.sha256)throw Error('Asset changed: '+a.source+'; review it before updating the manifest.');
 writeFileSync(root+'assets/'+a.file,bytes);
}
