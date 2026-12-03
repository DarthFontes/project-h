import {updateDoc,doc} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {db,pg} from './core.js';
import {ui} from './state.js';

const pending=new Map();
let chain=Promise.resolve(),busy=false;

function status(t){ui.saveState=t;const e=document.getElementById('save');if(e)e.textContent=t}
function collect(){if(!ui.D)return;const now=JSON.stringify(ui.D);if(now===ui.snap)return;ui.snap=now;
const {id,p,o,...r}=JSON.parse(now);pending.set(id,r);const page=pg(id);if(page)Object.assign(page,structuredClone(r))}
async function write(){let failed=false;
for(const [id,v] of [...pending]){status('Salvando…');
try{await updateDoc(doc(db,'pages',id),v);if(pending.get(id)===v)pending.delete(id)}catch(e){failed=true}}
if(failed)status('Erro ao salvar. Tentando de novo…');else if(ui.saveState)status('Salvo')}
function flush(){collect();if(pending.size&&!busy){busy=true;chain=write().finally(()=>{busy=false})}return chain}
const unsaved=()=>pending.size>0||(!!ui.D&&JSON.stringify(ui.D)!==ui.snap);
setInterval(flush,1200);

export {pending,collect,flush,unsaved};
