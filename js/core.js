import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {firebaseConfig} from '../config.js';
import {getAuth} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {getFirestore} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {ui} from './state.js';

const app=initializeApp(firebaseConfig);
const auth=getAuth(app);
const db=getFirestore(app);
const root=document.getElementById('root');
const S={pages:[]};
const mail=u=>u.toLowerCase().replace(/[^a-z0-9._-]/g,'')+'@mesa.local';
const V=id=>document.getElementById(id).value;
const pg=id=>S.pages.find(x=>x.id===id);
const isMod=()=>ui.me&&ui.me.role==='mod';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function grad(c){var a=(c||'#333,#555').split(',');return 'linear-gradient(135deg,'+a[0]+','+(a[1]||a[0])+')'}
const okimg=u=>/^(imgs\/(?:(?!\.)[\p{L}\p{N}_ -]+\/)?[\p{L}\p{N}_ .-]+|https:\/\/[^\s"'<>()]+)$/u.test(u||'');
const KT={hero:'HERÓI',npc:'NPC',lore:'LORE'};
const bgs=x=>x&&okimg(x.img)?'background-image:url('+encodeURI(x.img)+')':'background:'+grad((x&&x.c)||'#1b5fd6,#6dd5fa');
const okc=c=>/^#[0-9a-f]{3,8}$/i.test(c||'');
const sibs=par=>S.pages.filter(x=>(x.p||'')===par).sort((a,b)=>(a.o||0)-(b.o||0));
const isDesc=(t,id)=>{for(let n=pg(t);n;n=pg(n.p))if(n.id===id)return true;return false};
const okurl=u=>/^https:\/\/[^\s"'<>]+$/.test(u||'');

export {app,auth,db,root,S,mail,V,pg,isMod,esc,grad,okimg,KT,bgs,okc,sibs,isDesc,okurl};
