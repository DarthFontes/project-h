import {collection,doc,query,orderBy,limit,onSnapshot,writeBatch,serverTimestamp,updateDoc,setDoc,getDoc} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {db,isMod} from './core.js';
import {ui} from './state.js';
import {config} from './picker.js';

let host=null,store=null,close=null,view={name:'list',chat:null},drawn='',live=[],older=[],months=null,historyError=false,loading=false,stopMsgs=null,session=0,marked='';

function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function button(text,cls,onClick,label){const b=el('button',cls,text);b.type='button';b.onclick=onClick;if(label){b.title=label;b.setAttribute('aria-label',label)}return b}

function nameOf(id){if(id.startsWith('npc-'))return store.npcs[id]?.name||'NPC';
return store.phones?.[id]?.name||ui.acc.find(a=>a.id===id)?.username||'Sem nome'}
const otherOf=chat=>chat.data.members.find(m=>m!==chat.side)||chat.side;
const millis=t=>t&&t.toMillis?t.toMillis():0;
const hour=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const day=t=>new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});

function avatar(id){const name=nameOf(id),a=el('span','ph-avatar',name.trim().charAt(0).toUpperCase()||'?');
const photo=store.npcs[id]?.photo;if(photo&&/^(imgs\/[\w.-]+|https:\/\/[^\s"'<>()]+)$/.test(photo)){a.textContent='';const i=el('img');i.src=photo;i.alt='';a.append(i)}
return a}

function head(title,back,...actions){const h=el('div','ph-head');
if(back)h.append(button('‹','ph-icon ph-back',back,'Voltar'));
h.append(el('b','ph-title',title),...actions,button('✕','ph-icon ph-close',close,'Fechar'));return h}

function leaveChat(){session++;marked='';if(stopMsgs){stopMsgs();stopMsgs=null}live=[];older=[];months=null;historyError=false;loading=false}
function go(name,chat=null){leaveChat();view={name,chat};drawn='';draw()}

function message(title,text){host.append(head(title),el('div','ph-body ph-center',text))}

function nameScreen(first){host.append(head(first?'Bem-vindo':'Seu nome',first?null:()=>go('list')));
const body=el('div','ph-body ph-form'),input=el('input'),error=el('p','ph-error');
input.maxLength=40;input.placeholder='Nome no celular';input.value=store.phones[ui.me.uid]?.name||'';
const save=el('button','ph-primary','Salvar');
const form=el('form');form.append(el('p','','Como você quer aparecer para os seus contatos?'),input,save,error);
form.onsubmit=async e=>{e.preventDefault();const name=input.value.trim();if(!name){error.textContent='Escreva um nome.';return}
save.disabled=true;
try{await setDoc(doc(db,'phones',ui.me.uid),{name},{merge:true});store.phones={...store.phones,[ui.me.uid]:{...store.phones[ui.me.uid],name}};go('list')}
catch(x){error.textContent='Não foi possível salvar.';save.disabled=false}};
body.append(form);host.append(body);input.focus()}

function listScreen(){const actions=[button('✎','ph-icon ph-rename',()=>go('name'),'Mudar meu nome')];
if(isMod())actions.unshift(button('+','ph-icon ph-new',()=>go('new'),'Nova conversa'));
host.append(head('Mensagens',null,...actions));
const body=el('div','ph-body ph-list');
const chats=[...store.chats].sort((a,b)=>millis(b.data.last?.t)-millis(a.data.last?.t));
if(!chats.length)body.append(el('p','ph-empty',isMod()?'Nenhuma conversa. Toque em + para começar uma.':'Nenhum contato ainda. O mestre precisa adicionar alguém.'));
chats.forEach(c=>{const other=otherOf(c),last=c.data.last,row=button('','ph-row',()=>go('chat',c.id));
const text=el('span','ph-rowtext');
text.append(el('b','',nameOf(other)),el('span','ph-preview',last?(last.from===c.side?'Você: ':'')+(last.txt||'📷 Imagem'):'Sem mensagens'));
const side=el('span','ph-rowside');
if(last)side.append(el('small','',day(millis(last.t))===day(Date.now())?hour(millis(last.t)):day(millis(last.t)).slice(0,5)));
if(c.unread)side.append(el('span','ph-count',c.unread>99?'99+':String(c.unread)));
row.append(avatar(other),text,side);body.append(row)});
host.append(body)}

function newScreen(){host.append(head('Nova conversa',()=>go('list')));
const body=el('div','ph-body ph-form'),players=ui.acc.filter(a=>a.role==='player');
if(!players.length){body.append(el('p','','Nenhum jogador cadastrado ainda.'));host.append(body);return}
const from=el('select'),to=el('select'),info=el('p','ph-error');
const option=(select,id,label)=>{const o=el('option','',label);o.value=id;select.append(o)};
const label=a=>store.phones?.[a.id]?.name?store.phones[a.id].name+' ('+a.username+')':a.username;
option(from,ui.me.uid,'Minha agenda');players.forEach(a=>{option(from,a.id,'Agenda de '+label(a));option(to,a.id,label(a))});
const add=el('button','ph-primary','Adicionar contato'),form=el('form');
form.append(el('label','','Na agenda de'),from,el('label','','Adicionar o contato'),to,add,info);
form.onsubmit=async e=>{e.preventDefault();const a=from.value,b=to.value;
if(a===b){info.textContent='Escolha duas pessoas diferentes.';return}
add.disabled=true;const members=[a,b].sort(),id=members.join('__'),ref=doc(db,'chats',id);
try{if((await getDoc(ref)).exists())await updateDoc(ref,{['saved.'+a]:true});
else await setDoc(ref,{members,saved:{[a]:true}});
if(a===ui.me.uid){if(!store.chats.some(c=>c.id===id))store.chats.push({id,data:{members,saved:{[a]:true}},side:a,unread:0});go('chat',id);return}
info.textContent='Pronto. '+nameOf(b)+' agora está na agenda de '+nameOf(a)+'.'}
catch(x){info.textContent='Não foi possível adicionar.'}
add.disabled=false};
body.append(form);host.append(body)}

function markRead(){const c=store.chats.find(c=>c.id===view.chat);if(!c||!c.unread)return;
const key=c.id+':'+millis(c.data.last?.t);if(key===marked)return;marked=key;
updateDoc(doc(db,'chats',c.id),{['read.'+c.side]:serverTimestamp()}).catch(()=>{})}

function paint(forceBottom){const box=host&&host.querySelector('.ph-msgs'),c=store.chats.find(c=>c.id===view.chat);if(!box||!c)return;
const bottom=forceBottom||box.scrollHeight-box.scrollTop-box.clientHeight<60,height=box.scrollHeight,top=box.scrollTop;
const all=new Map();older.forEach(m=>all.set(m.id,m));live.forEach(m=>all.set(m.id,m));
const list=[...all.values()].sort((a,b)=>a.t-b.t);box.textContent='';
if(historyError)box.append(button('Tentar carregar o histórico','ph-more',loadOlder));
else if(months&&months.length)box.append(button('Carregar mensagens anteriores','ph-more',loadOlder));
if(!list.length&&!loading)box.append(el('p','ph-empty','Nenhuma mensagem ainda.'));
let last='';list.forEach(m=>{const d=day(m.t);if(d!==last){box.append(el('div','ph-day',d));last=d}
const b=el('div','ph-msg'+(m.de===c.side?' mine':''));b.append(el('span','',m.txt||'📷 Imagem'),el('time','',hour(m.t)));box.append(b)});
box.scrollTop=bottom?box.scrollHeight:top+box.scrollHeight-height}

async function listMonths(chat){const g=config();if(!g.repo)return [];
const r=await fetch('https://api.github.com/repos/'+g.repo+'/contents/chat/'+chat+'?ref=chat-data',{headers:{Accept:'application/vnd.github+json',...(g.token?{Authorization:'Bearer '+g.token}:{})}});
if(r.status===404)return [];if(!r.ok)throw r.status;
return (await r.json()).map(f=>f.name).filter(n=>/^\d{4}-\d{2}\.json$/.test(n)).sort().reverse()}

async function loadOlder(){if(loading)return;const mine=session,chat=view.chat,first=months===null;loading=true;historyError=false;
try{const found=first?await listMonths(chat):months;if(mine!==session)return;months=found;
if(months.length){const r=await fetch('https://raw.githubusercontent.com/'+config().repo+'/chat-data/chat/'+chat+'/'+months[0]);
if(!r.ok)throw r.status;const data=await r.json();if(mine!==session)return;months.shift();
older.push(...data.map(m=>({id:m.id,de:m.de,t:m.t,txt:m.txt||''})))}}
catch(x){if(mine!==session)return;historyError=true}
loading=false;paint(first)}

function send(chat,text,input,error){const batch=writeBatch(db),ref=doc(db,'chats',chat.id);
batch.set(doc(collection(db,'chats',chat.id,'msgs')),{from:chat.side,t:serverTimestamp(),txt:text,arch:false});
const change={last:{from:chat.side,t:serverTimestamp(),txt:text.slice(0,80)},['read.'+chat.side]:serverTimestamp()};
chat.data.members.forEach(m=>{change['saved.'+m]=true});
batch.update(ref,change);
batch.commit().catch(()=>{error.textContent='A mensagem não foi enviada.';if(!input.value)input.value=text})}

function chatScreen(chat){const other=otherOf(chat);
const h=head(nameOf(other),()=>go('list'));h.querySelector('.ph-title').before(avatar(other));
const box=el('div','ph-body ph-msgs'),error=el('p','ph-error ph-senderror'),form=el('form','ph-compose'),input=el('textarea'),ok=el('button','ph-send','➤');
input.rows=1;input.maxLength=2000;input.placeholder='Mensagem';ok.title='Enviar';ok.setAttribute('aria-label','Enviar');
form.append(input,ok);
form.onsubmit=e=>{e.preventDefault();const text=input.value.trim();if(!text)return;error.textContent='';input.value='';
send(store.chats.find(c=>c.id===chat.id)||chat,text,input,error);input.focus()};
input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}};
host.append(h,box,error,form);
if(!stopMsgs){const mine=session;
stopMsgs=onSnapshot(query(collection(db,'chats',chat.id,'msgs'),orderBy('t','desc'),limit(200)),snap=>{if(mine!==session)return;
const first=!live.length;
live=snap.docs.map(d=>{const m=d.data({serverTimestamps:'estimate'});return {id:d.id,de:m.from,t:millis(m.t)||Date.now(),txt:m.txt||''}});
paint(first)},()=>{error.textContent='Não foi possível carregar as mensagens.'});
loadOlder()}
paint(true);markRead()}

function draw(){if(!host)return;host.textContent='';
host.closest('#phone').dataset.phtheme=store.phones?.[ui.me.uid]?.theme||'base';
if(store.error){drawn='error';message('Celular',store.error);return}
if(!store.phones||!store.ready){drawn='loading';message('Mensagens','Carregando…');return}
if(!store.phones[ui.me.uid]?.name){drawn='first';nameScreen(true);return}
if(view.name==='chat'){const chat=store.chats.find(c=>c.id===view.chat);if(chat){drawn='chat';chatScreen(chat);return}leaveChat();view={name:'list',chat:null}}
if(view.name==='name'){drawn='name';nameScreen(false);return}
if(view.name==='new'&&isMod()){drawn='new';newScreen();return}
drawn='list';listScreen()}

function updateScreens(){if(!host)return;
if(!store.error){
if(drawn==='chat'){const chat=store.chats.find(c=>c.id===view.chat);if(chat){host.querySelector('.ph-title').textContent=nameOf(otherOf(chat));markRead();return}}
if((drawn==='first'&&!store.phones?.[ui.me.uid]?.name)||drawn==='name'||drawn==='new')return}
draw()}

function mountScreens(element,data,onClose){host=element;store=data;close=onClose;drawn='';draw()}
function unmountScreens(){leaveChat();host=null}
function resetScreens(){unmountScreens();view={name:'list',chat:null}}

export {mountScreens,updateScreens,unmountScreens,resetScreens};
