import {collection,query,where,onSnapshot} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {db,isMod} from './core.js';
import {ui} from './state.js';
import {load} from './data.js';
import {render} from './views.js';

let owner='',stop=null,known=null;

function announce(id,title){const old=document.getElementById('revealed');if(old)old.remove();
const a=document.createElement('a');a.id='revealed';a.href='#'+id;a.textContent='🔎 Nova página revelada: '+title;
a.onclick=()=>a.remove();document.body.append(a);setTimeout(()=>a.remove(),12000)}

function watchPages(){const key=ui.me&&!isMod()?ui.me.uid:'';
if(key===owner)return;owner=key;known=null;
if(stop){stop();stop=null}
if(!key)return;
stop=onSnapshot(query(collection(db,'pages'),where('vis','==','players')),async snap=>{
const now=new Map(snap.docs.map(d=>[d.id,d.data().t]));
if(!known){known=new Set(now.keys());return}
const added=[...now.keys()].filter(id=>!known.has(id)),removed=[...known].some(id=>!now.has(id));
known=new Set(now.keys());
if(!added.length&&!removed)return;
await load();
if(ui.cur!=='quadro'&&ui.cur!=='conta')render();
if(added.length)announce(added[0],now.get(added[0]))},()=>{})}

export {watchPages};
