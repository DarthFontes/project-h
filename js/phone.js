import {collection,query,where,onSnapshot,getCountFromServer} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {db,isMod} from './core.js';
import {ui} from './state.js';

let owner='',stop=null,button=null,badge=null,run=0;
const millis=t=>t&&t.toMillis?t.toMillis():0;

function mySide(chat){const uid=ui.me.uid,members=chat.members||[];
if(members.includes(uid))return chat.saved&&chat.saved[uid]?uid:null;
return isMod()?members.find(m=>m.startsWith('npc-'))||null:null}

async function countUnread(id,chat){const side=mySide(chat),last=chat.last;
if(!side||!last||last.from===side)return 0;
const seen=chat.read&&chat.read[side];
if(seen&&millis(last.t)<=millis(seen))return 0;
try{const msgs=collection(db,'chats',id,'msgs');
const r=await getCountFromServer(seen?query(msgs,where('t','>',seen)):msgs);
return Math.max(1,r.data().count)}catch(e){return 1}}

function showCount(n){if(!button)return;badge.textContent=n>99?'99+':String(n);badge.hidden=!n;
button.setAttribute('aria-label',n?'Abrir celular, '+n+' mensagens não lidas':'Abrir celular')}

function listen(){const chats=collection(db,'chats');
return onSnapshot(isMod()?chats:query(chats,where('members','array-contains',ui.me.uid)),async snap=>{
const mine=++run,counts=await Promise.all(snap.docs.map(d=>countUnread(d.id,d.data())));
if(mine===run)showCount(counts.reduce((a,b)=>a+b,0))},()=>showCount(0))}

function closePhone(){const p=document.getElementById('phone');if(p)p.remove();if(button)button.setAttribute('aria-expanded','false')}

function openPhone(){const p=document.createElement('div');p.id='phone';p.dataset.phtheme='base';
p.setAttribute('role','dialog');p.setAttribute('aria-label','Celular');
p.innerHTML='<div class="ph-screen"><div class="ph-notch"></div><div class="ph-head"><b>Mensagens</b><button class="ph-close" aria-label="Fechar">✕</button></div><div class="ph-body"><p>As conversas chegam na próxima etapa.</p></div></div>';
p.querySelector('.ph-close').onclick=closePhone;
document.body.append(p);button.setAttribute('aria-expanded','true')}

function createButton(){button=document.createElement('button');button.id='phonebtn';
button.innerHTML='<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10.5 18.5h3"/></svg><span hidden></span>';
badge=button.querySelector('span');
button.onclick=()=>document.getElementById('phone')?closePhone():openPhone();
document.body.append(button);document.body.classList.add('has-phone');showCount(0)}

function syncPhone(){const key=ui.me?ui.me.uid+':'+ui.me.role:'';
if(key===owner)return;owner=key;run++;
if(stop){stop();stop=null}closePhone();
if(button){button.remove();button=null;document.body.classList.remove('has-phone')}
if(!key)return;createButton();stop=listen()}

document.addEventListener('pointerdown',e=>{if(document.getElementById('phone')&&!e.target.closest('#phone,#phonebtn'))closePhone()});
addEventListener('keydown',e=>{if(e.key==='Escape')closePhone()});

export {syncPhone};
