import {collection,query,where,onSnapshot,getCountFromServer} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {db,isMod} from './core.js';
import {ui} from './state.js';
import {alertMessage} from './notify.js';
import {mountScreens,updateScreens,unmountScreens,resetScreens} from './phone-screens.js';

let owner='',stops=[],button=null,badge=null,run=0,store=null,arrived=null;

function checkNew(list){const now=new Map();let fresh=false;
for(const c of list){if(!c.side||!c.data.last)continue;const t=millis(c.data.last.t);now.set(c.id,t);
if(arrived&&c.data.last.from!==c.side&&t>(arrived.get(c.id)||0))fresh=true}
arrived=now;if(fresh)alertMessage()}
const millis=t=>t&&t.toMillis?t.toMillis():0;
const emptyStore=()=>({all:[],chats:[],ready:false,phones:null,npcs:{},error:''});

function mySide(chat){const uid=ui.me.uid,members=chat.members||[];
if(members.includes(uid))return chat.saved&&chat.saved[uid]?uid:null;
if(!isMod()||!Object.values(chat.saved||{}).some(Boolean))return null;
return members.find(m=>m.startsWith('npc-'))||null}

async function countUnread(id,chat,side){const last=chat.last;
if(!side||!last||last.from===side)return 0;
const seen=chat.read&&chat.read[side];
if(seen&&millis(last.t)<=millis(seen))return 0;
try{const msgs=collection(db,'chats',id,'msgs');
const r=await getCountFromServer(seen?query(msgs,where('sent','>',seen)):msgs);
return Math.max(1,r.data().count)}catch(e){return 1}}

function showCount(n){if(!button)return;badge.textContent=n>99?'99+':String(n);badge.hidden=!n;
button.setAttribute('aria-label',n?'Abrir celular, '+n+' mensagens não lidas':'Abrir celular')}

const byId=snap=>Object.fromEntries(snap.docs.map(d=>[d.id,d.data()]));

function listen(data){const chats=collection(db,'chats');
const fail=()=>{data.error='Sem acesso às mensagens. Confira se as regras novas do Firebase foram publicadas.';showCount(0);updateScreens()};
return [
onSnapshot(isMod()?chats:query(chats,where('members','array-contains',ui.me.uid)),async snap=>{
const mine=++run;
const list=await Promise.all(snap.docs.map(async d=>{const chat=d.data({serverTimestamps:'estimate'}),side=mySide(chat);
return {id:d.id,data:chat,side,unread:await countUnread(d.id,chat,side)}}));
if(mine!==run)return;
checkNew(list);
data.all=list.filter(c=>!c.data.cleared||c.data.last||Object.values(c.data.saved||{}).some(Boolean));data.chats=data.all.filter(c=>c.side);data.ready=true;showCount(data.chats.reduce((a,c)=>a+c.unread,0));updateScreens()},fail),
onSnapshot(collection(db,'phones'),snap=>{data.phones=byId(snap);updateScreens()},fail),
onSnapshot(collection(db,'npcs'),snap=>{data.npcs=byId(snap);updateScreens()},fail)]}

function closePhone(){const p=document.getElementById('phone');if(!p)return;unmountScreens();p.remove();if(button)button.setAttribute('aria-expanded','false')}

function openPhone(){const p=document.createElement('div');p.id='phone';
p.setAttribute('role','dialog');p.setAttribute('aria-label','Celular');
p.innerHTML='<div class="ph-screen"><div class="ph-notch"></div><div class="ph-app"></div></div>';
document.body.append(p);button.setAttribute('aria-expanded','true');
mountScreens(p.querySelector('.ph-app'),store,closePhone)}

function createButton(){button=document.createElement('button');button.id='phonebtn';
button.innerHTML='<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10.5 18.5h3"/></svg><span hidden></span>';
badge=button.querySelector('span');
button.onclick=()=>document.getElementById('phone')?closePhone():openPhone();
document.body.append(button);document.body.classList.add('has-phone');showCount(0)}

function syncPhone(){const key=ui.me?ui.me.uid+':'+ui.me.role:'';
if(key===owner)return;owner=key;run++;arrived=null;
stops.forEach(s=>s());stops=[];closePhone();resetScreens();
if(button){button.remove();button=null;document.body.classList.remove('has-phone')}
if(!key)return;store=emptyStore();createButton();stops=listen(store)}

document.addEventListener('pointerdown',e=>{if(document.getElementById('phone')&&!e.target.closest('#phone,#phonebtn,#picker,#lb'))closePhone()},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('#picker,#lb'))closePhone()},true);

export {syncPhone};
