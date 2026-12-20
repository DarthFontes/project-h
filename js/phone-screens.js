import {collection,doc,query,orderBy,limit,onSnapshot,writeBatch,serverTimestamp,updateDoc,setDoc,getDoc,getDocs,deleteDoc,deleteField} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {db,isMod} from './core.js';
import {ui} from './state.js';
import {config,openPicker} from './picker.js';
import {openZoom} from './lightbox.js';
import {soundOn,toggleSound} from './notify.js';
import {shrink,imageSrc} from './phone-image.js';
import {up} from './data.js';

const PHOTO=/^(imgs\/(?:(?!\.)[\p{L}\p{N}_ -]+\/)?[\p{L}\p{N}_ .-]+|https:\/\/[^\s"'<>()]+)$/u;
let filterText='',refill=null,host=null,store=null,close=null,view={name:'list',chat:null},drawn='',live=[],older=[],months=null,historyError=false,loading=false,stopMsgs=null,session=0,marked='',persp='me',editing=null;

function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function button(text,cls,onClick,label){const b=el('button',cls,text);b.type='button';b.onclick=onClick;if(label){b.title=label;b.setAttribute('aria-label',label)}return b}

function nameOf(id){if(id.startsWith('npc-'))return store.npcs[id]?.name||'NPC';
return store.phones?.[id]?.name||ui.acc.find(a=>a.id===id)?.username||'Sem nome'}
const otherOf=chat=>chat.data.members.find(m=>m!==chat.side)||chat.side;
const isNpc=id=>id.startsWith('npc-');
const inUse=chat=>Object.values(chat.data.saved||{}).some(Boolean);
const groupOf=id=>store.npcs[id]?.group||'';
const norm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const pinned=viewer=>{try{return new Set(JSON.parse(localStorage.getItem('phonePins:'+viewer)||'[]'))}catch(e){return new Set()}};
const togglePin=(viewer,other)=>{const s=pinned(viewer);if(!s.delete(other))s.add(other);localStorage.setItem('phonePins:'+viewer,JSON.stringify([...s]))};
const players=()=>ui.acc.filter(a=>a.role==='player');
const npcList=()=>Object.keys(store.npcs).sort((a,b)=>nameOf(a).localeCompare(nameOf(b)));

function npcGroups(){const m=new Map();npcList().forEach(id=>{const g=groupOf(id);if(!m.has(g))m.set(g,[]);m.get(g).push(id)});
return [...m].sort((a,b)=>(!a[0])-(!b[0])||a[0].localeCompare(b[0]))}
function npcOptions(select,text){const groups=npcGroups(),named=groups.some(([g])=>g);
groups.forEach(([g,ids])=>{const box=named?el('optgroup'):select;if(named)box.label=g||'Sem grupo';
ids.forEach(id=>{const o=el('option','',text(id));o.value=id;box.append(o)});if(named)select.append(box)})}

function openedChat(){if(persp==='me')return store.chats.find(c=>c.id===view.chat);
const c=store.all.find(c=>c.id===view.chat);if(!c||!c.data.members.includes(persp))return;
const other=c.data.members.find(m=>m!==persp);
const side=isNpc(persp)?persp:isNpc(other)?other:other===ui.me.uid?ui.me.uid:null;
return {id:c.id,data:c.data,side:side||persp,readonly:!side,unread:side&&c.side===side?c.unread:0}}
const millis=t=>t&&t.toMillis?t.toMillis():0;
const shownAt=last=>millis(last.d||last.t);
const CLOCK_SPEED=.1;
const gameClock=()=>{const c=store.phones?._clock;return typeof c?.at==='number'?Math.round(c.at+(Date.now()-c.since)*CLOCK_SPEED):null};
const gameNow=()=>gameClock()??Date.now();
const gameLabel=()=>'No jogo: '+day(gameNow())+' '+hour(gameNow());
const inputValue=t=>new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,16);
setInterval(()=>{const e=host&&store&&host.querySelector('.ph-gametime');if(e)e.textContent=gameLabel()},5000);
const hour=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const day=t=>new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});

function avatar(id){const name=nameOf(id),a=el('span','ph-avatar',name.trim().charAt(0).toUpperCase()||'?');
const npc=store.npcs[id]?.photo,src=isNpc(id)?(PHOTO.test(npc||'')?npc:''):imageSrc(store.phones?.[id]?.photo);
if(src){a.textContent='';const i=el('img');i.src=src;i.alt='';a.append(i)}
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
let photo=store.phones[ui.me.uid]?.photo||'';
const preview=el('img','ph-photo'),file=el('input','ph-myphoto'),remove=button('Tirar foto','ph-secondary ph-nophoto',()=>setPhoto(''));
preview.alt='Sua foto';file.type='file';file.accept='image/*';
function setPhoto(v){photo=v;const src=imageSrc(v);preview.hidden=!src;if(src)preview.src=src;else preview.removeAttribute('src');remove.hidden=!v}
setPhoto(photo);
file.onchange=async()=>{const f=file.files[0];file.value='';if(!f)return;error.textContent='';save.disabled=true;
try{setPhoto(await shrink(f,55000,320))}catch(x){error.textContent='Não foi possível usar essa imagem.'}
save.disabled=false};
const form=el('form');form.append(el('p','','Como você quer aparecer para os seus contatos?'),input,el('label','','Foto (opcional)'),preview,file,remove,save,error);
form.onsubmit=async e=>{e.preventDefault();const name=input.value.trim();if(!name){error.textContent='Escreva um nome.';return}
save.disabled=true;
const old=store.phones[ui.me.uid]?.photo||'',change={name,...(photo!==old?{photo}:{})};
try{await setDoc(doc(db,'phones',ui.me.uid),change,{merge:true});store.phones={...store.phones,[ui.me.uid]:{...store.phones[ui.me.uid],...change}};go('list')}
catch(x){error.textContent='Não foi possível salvar.';save.disabled=false}};
body.append(form);host.append(body);input.focus()}

function chatRow(c,viewer){const other=c.data.members.find(m=>m!==viewer)||viewer,last=c.data.last,row=button('','ph-row',()=>go('chat',c.id));
const text=el('span','ph-rowtext'),title=el('b','',nameOf(other));
if(pinned(viewer).has(other))title.prepend('📌 ');
if(persp==='me'&&isNpc(viewer))title.append(el('span','ph-tag npc','como '+nameOf(viewer)));
else if(persp!=='me'&&!c.data.saved?.[persp]&&!isNpc(persp))title.append(el('span','ph-tag',inUse(c)?'fora da agenda':'removido'));
text.append(title,el('span','ph-preview',last?(last.from===viewer?(persp==='me'?'Você: ':nameOf(viewer)+': '):'')+(last.txt||'📷 Imagem'):'Sem mensagens'));
const side=el('span','ph-rowside'),unread=c.side===viewer||persp!=='me'?c.unread:0;
if(last){const at=shownAt(last),date=day(at),today=day(gameNow());side.append(el('small','',date===today?hour(at):date.slice(-4)===today.slice(-4)?date.slice(0,5):date))}
if(unread)side.append(el('span','ph-count',unread>99?'99+':String(unread)));
row.append(avatar(other),text,side);
if(!isMod()||!inUse(c))return row;
const wrap=el('div','ph-rowwrap');let armed=false;
const remove=button('➖','ph-icon ph-remove',async()=>{if(!armed){armed=true;remove.textContent='Remover?';return}
const change={};c.data.members.forEach(m=>{change['saved.'+m]=false});
try{await updateDoc(doc(db,'chats',c.id),change)}catch(x){remove.textContent='Falhou'}},'Remover contato');
wrap.append(row,remove);return wrap}

function selector(){const s=el('select','ph-persp');
const option=(id,label)=>{const o=el('option','',label);o.value=id;s.append(o)};
option('me','Meu celular');players().forEach(a=>option(a.id,'Celular de '+nameOf(a.id)+' ('+a.username+')'));
npcOptions(s,id=>'NPC: '+nameOf(id));
s.value=persp;s.onchange=()=>{persp=s.value;filterText='';go('list')};return s}

function listScreen(){const bell=button(soundOn()?'🔔':'🔕','ph-icon ph-sound',()=>{toggleSound();bell.textContent=soundOn()?'🔔':'🔕'},'Som de mensagem nova');
const actions=[bell,button('✎','ph-icon ph-rename',()=>go('name'),'Mudar meu nome')];
if(isMod())actions.unshift(button('🕒','ph-icon ph-clock',()=>go('clock'),'Relógio da campanha'),button('+','ph-icon ph-new',()=>go('new'),'Adicionar contato'),button('🎭','ph-icon ph-npcs',()=>go('npcs'),'NPCs'));
host.append(head('Mensagens',null,...actions));
const bar=el('div','ph-bar'),search=el('input','ph-search');search.type='search';search.placeholder='Buscar contato…';search.value=filterText;
if(isMod())bar.append(selector());bar.append(search);host.append(bar);
if(gameClock()!==null)host.append(el('div','ph-gametime',gameLabel()));
const body=el('div','ph-body ph-list');
const viewerOf=c=>persp==='me'?c.side:persp,otherOf2=c=>c.data.members.find(m=>m!==viewerOf(c))||viewerOf(c);
function fill(){body.textContent='';
const source=persp==='me'?store.chats:store.all.filter(c=>c.data.members.includes(persp)),q=norm(filterText.trim()),pins=new Map();
const isPinned=c=>{const v=viewerOf(c);if(!pins.has(v))pins.set(v,pinned(v));return pins.get(v).has(otherOf2(c))};
const chats=source.filter(c=>!q||norm(nameOf(otherOf2(c))).includes(q)||norm(c.data.last?.txt).includes(q))
.sort((a,b)=>isPinned(b)-isPinned(a)||millis(b.data.last?.t)-millis(a.data.last?.t));
if(!chats.length)body.append(el('p','ph-empty',q?'Nenhum contato encontrado.':isMod()?'Nenhuma conversa aqui. Toque em + para adicionar um contato.':'Nenhum contato ainda. O mestre precisa adicionar alguém.'));
chats.forEach(c=>body.append(chatRow(c,viewerOf(c))))}
search.oninput=()=>{filterText=search.value;fill()};refill=fill;fill();
host.append(body)}

function clockScreen(){host.append(head('Relógio da campanha',()=>go('list')));
const body=el('div','ph-body ph-form'),form=el('form'),input=el('input'),info=el('p','ph-error'),save=el('button','ph-primary','Começar deste horário'),on=gameClock()!==null;
input.type='datetime-local';input.min='1000-01-01T00:00';input.max='9999-12-31T23:59';input.value=inputValue(gameNow());
form.append(el('p',on?'ph-gametime':'',on?gameLabel():'As mensagens estão usando a hora real.'),el('label','','Data e hora no jogo'),input,save,info);
const apply=async(change)=>{const ref=doc(db,'phones','_clock');
try{if(change)await setDoc(ref,change);else await deleteDoc(ref);const phones={...store.phones};if(change)phones._clock=change;else delete phones._clock;store.phones=phones;go('clock')}
catch(x){info.textContent='Não foi possível salvar.';save.disabled=false}};
form.onsubmit=e=>{e.preventDefault();const at=new Date(input.value).getTime();if(!input.value||Number.isNaN(at)){info.textContent='Escolha a data e a hora.';return}
save.disabled=true;apply({at,since:Date.now()})};
if(on)form.append(button('Voltar para a hora real','ph-secondary ph-realtime',()=>apply(null)));
body.append(form);host.append(body)}

function npcsScreen(){host.append(head('NPCs',()=>go('list'),button('+','ph-icon ph-newnpc',()=>{editing=null;go('npc')},'Criar NPC')));
const body=el('div','ph-body ph-list');
if(!npcList().length)body.append(el('p','ph-empty','Nenhum NPC ainda. Toque em + para criar.'));
const groups=npcGroups(),named=groups.some(([g])=>g);
groups.forEach(([g,ids])=>{if(named)body.append(el('div','ph-group',g||'Sem grupo'));
ids.forEach(id=>{const row=button('','ph-row',()=>{editing=id;go('npc')});
const text=el('span','ph-rowtext');text.append(el('b','',nameOf(id)),el('span','ph-preview','Toque para editar'));
row.append(avatar(id),text);body.append(row)})});
host.append(body)}

function npcScreen(){const id=editing,npc=id?store.npcs[id]||{}:{};
host.append(head(id?'Editar NPC':'Novo NPC',()=>go('npcs')));
const body=el('div','ph-body ph-form'),form=el('form'),name=el('input'),group=el('input'),list=el('datalist'),photo=el('input'),file=el('input'),info=el('p','ph-error'),save=el('button','ph-primary','Salvar');
group.className='ph-npcgroup';group.maxLength=30;group.placeholder='Ex.: Polícia, Família…';group.value=npc.group||'';group.setAttribute('list','ph-groups');list.id='ph-groups';
[...new Set(npcList().map(groupOf).filter(Boolean))].forEach(g=>{const o=el('option');o.value=g;list.append(o)});
name.className='ph-npcname';name.maxLength=40;name.placeholder='Nome do NPC';name.value=npc.name||'';
photo.className='ph-npcphoto';photo.placeholder='imgs/... ou https://...';photo.value=npc.photo||'';
file.type='file';file.accept='image/*';
file.onchange=async()=>{if(!file.files[0])return;info.textContent='Enviando foto…';save.disabled=true;
try{photo.value=await up(file.files[0]);showPhoto();info.textContent='Foto enviada. Ela aparece em cerca de 1 minuto.'}
catch(x){info.textContent='Falha no envio. Configure o GitHub em Conta > Imagens.'}
save.disabled=false};
const choose=button('Escolher uma já enviada','ph-secondary ph-choose',()=>openPicker(path=>{photo.value=path;info.textContent='Foto escolhida. Toque em Salvar.';showPhoto()}));
const preview=el('img','ph-photo');preview.alt='';
function showPhoto(){const v=photo.value.trim();preview.hidden=!PHOTO.test(v);if(!preview.hidden)preview.src=v}
photo.oninput=showPhoto;showPhoto();
form.append(el('label','','Nome'),name,el('label','','Grupo (opcional)'),group,list,el('label','','Foto (opcional)'),preview,choose,photo,el('label','','Ou envie uma nova'),file,save,info);
form.onsubmit=async e=>{e.preventDefault();const n=name.value.trim();if(!n){info.textContent='Escreva um nome.';return}
save.disabled=true;const key=id||'npc-'+Date.now().toString(36),data={name:n,photo:photo.value.trim(),group:group.value.trim()};
try{await setDoc(doc(db,'npcs',key),data);store.npcs={...store.npcs,[key]:data};go('npcs')}
catch(x){info.textContent='Não foi possível salvar.';save.disabled=false}};
if(id){let armed=false;const del=button('Excluir NPC','ph-danger',async()=>{if(!armed){armed=true;del.textContent='Confirmar exclusão?';return}
try{for(const c of store.all.filter(c=>c.data.members.includes(id))){const change={};c.data.members.forEach(m=>{change['saved.'+m]=false});await updateDoc(doc(db,'chats',c.id),change)}
await deleteDoc(doc(db,'npcs',id));const rest={...store.npcs};delete rest[id];store.npcs=rest;if(persp===id)persp='me';go('npcs')}
catch(x){info.textContent='Não foi possível excluir.'}});form.append(del)}
body.append(form);host.append(body)}

function newScreen(){host.append(head('Nova conversa',()=>go('list')));
const body=el('div','ph-body ph-form');
if(!players().length){body.append(el('p','','Nenhum jogador cadastrado ainda.'));host.append(body);return}
const from=el('select'),to=el('select'),info=el('p','ph-error');
const option=(select,id,label)=>{const o=el('option','',label);o.value=id;select.append(o)};
const label=a=>store.phones?.[a.id]?.name?store.phones[a.id].name+' ('+a.username+')':a.username;
option(from,ui.me.uid,'Minha agenda');players().forEach(a=>{option(from,a.id,'Agenda de '+label(a));option(to,a.id,label(a))});
npcOptions(from,id=>'NPC: '+nameOf(id)+' (você escreve)');npcOptions(to,id=>'NPC: '+nameOf(id));
option(to,ui.me.uid,'Eu (mestre)');
if(persp!=='me')from.value=persp;
const add=el('button','ph-primary','Adicionar contato'),form=el('form');
from.className='ph-from';to.className='ph-to';
form.append(el('label','','Na agenda de'),from,el('label','','Adicionar o contato'),to,add,info);
form.onsubmit=async e=>{e.preventDefault();const a=from.value,b=to.value;
if(a===b){info.textContent='Escolha duas pessoas diferentes.';return}
if(!players().some(p=>p.id===a||p.id===b)){info.textContent='Um dos dois precisa ser um jogador.';return}
add.disabled=true;const members=[a,b].sort(),id=members.join('__'),ref=doc(db,'chats',id);
try{if((await getDoc(ref)).exists())await updateDoc(ref,{['saved.'+a]:true});
else await setDoc(ref,{members,saved:{[a]:true}});
if(a===ui.me.uid||isNpc(a)){persp='me';if(!store.chats.some(c=>c.id===id)){const c={id,data:{members,saved:{[a]:true}},side:a,unread:0};store.chats.push(c);store.all=[...store.all.filter(x=>x.id!==id),c]}go('chat',id);return}
info.textContent='Pronto. '+nameOf(b)+' agora está na agenda de '+nameOf(a)+'.'}
catch(x){info.textContent='Não foi possível adicionar.'}
add.disabled=false};
body.append(form);host.append(body)}

function markRead(){const c=openedChat();if(!c||!c.unread)return;
const key=c.id+':'+millis(c.data.last?.t);if(key===marked)return;marked=key;
updateDoc(doc(db,'chats',c.id),{['read.'+c.side]:serverTimestamp()}).catch(()=>{})}

function paint(forceBottom){const box=host&&host.querySelector('.ph-msgs'),c=openedChat();if(!box||!c)return;
const bottom=forceBottom||box.scrollHeight-box.scrollTop-box.clientHeight<60,height=box.scrollHeight,top=box.scrollTop;
const all=new Map();older.forEach(m=>all.set(m.id,m));live.forEach(m=>all.set(m.id,m));
const cleared=millis(c.data.cleared),list=[...all.values()].filter(m=>(m.s||m.t)>cleared).sort((a,b)=>(a.s||a.t)-(b.s||b.t));box.textContent='';
if(historyError)box.append(button('Tentar carregar o histórico','ph-more',loadOlder));
else if(months&&months.length)box.append(button('Carregar mensagens anteriores','ph-more',loadOlder));
if(!list.length&&!loading)box.append(el('p','ph-empty','Nenhuma mensagem ainda.'));
let last='';list.forEach(m=>{const d=day(m.t);if(d!==last){box.append(el('div','ph-day',d));last=d}
const b=el('div','ph-msg'+(m.de===c.side?' mine':'')),src=imageSrc(m.img);
if(src){const img=el('img');img.alt='Imagem enviada';img.src=src;img.onclick=()=>openZoom(src);
img.onload=()=>{if(bottom)box.scrollTop=box.scrollHeight};b.append(img)}
if(m.txt||!src)b.append(el('span','',m.txt||'📷 Imagem indisponível'));
b.append(el('time','',hour(m.t)));box.append(b)});
box.scrollTop=bottom?box.scrollHeight:top+box.scrollHeight-height}

async function listMonths(chat){const g=config();if(!g.repo)return [];
const r=await fetch('https://api.github.com/repos/'+g.repo+'/contents/chat/'+chat+'?ref=chat-data',{headers:{Accept:'application/vnd.github+json',...(g.token?{Authorization:'Bearer '+g.token}:{})}});
if(r.status===404)return [];if(!r.ok)throw r.status;
return (await r.json()).map(f=>f.name).filter(n=>/^\d{4}-\d{2}\.json$/.test(n)).sort().reverse()}

async function loadOlder(){if(loading)return;const mine=session,chat=view.chat,first=months===null;loading=true;historyError=false;
try{const found=first?await listMonths(chat):months;if(mine!==session)return;months=found;
if(months.length){const r=await fetch('https://raw.githubusercontent.com/'+config().repo+'/chat-data/chat/'+chat+'/'+months[0]);
if(!r.ok)throw r.status;const data=await r.json();if(mine!==session)return;months.shift();
older.push(...data.map(m=>({id:m.id,de:m.de,t:m.t,s:m.s||0,txt:m.txt||'',img:m.img||''})))}}
catch(x){if(mine!==session)return;historyError=true}
loading=false;paint(first)}

function send(chat,text,image,input,error,restore){const game=gameClock(),date=game===null?null:new Date(game),batch=writeBatch(db),ref=doc(db,'chats',chat.id);
batch.set(doc(collection(db,'chats',chat.id,'msgs')),{from:chat.side,t:date||serverTimestamp(),sent:serverTimestamp(),txt:text,arch:false,...(image?{img:image}:{})});
const change={last:{from:chat.side,t:serverTimestamp(),txt:text.slice(0,80),...(date?{d:date}:{})},['read.'+chat.side]:serverTimestamp()};
chat.data.members.forEach(m=>{change['saved.'+m]=true});
batch.update(ref,change);
batch.commit().catch(()=>{error.textContent='A mensagem não foi enviada.';if(!input.value)input.value=text;if(image)restore(image)})}

const chatTitle=chat=>chat.readonly?chat.data.members.map(nameOf).join(' e '):nameOf(otherOf(chat));

async function wipeChat(chat){const msgs=await getDocs(collection(db,'chats',chat.id,'msgs'));
await Promise.all(msgs.docs.map(m=>deleteDoc(doc(db,'chats',chat.id,'msgs',m.id))));
const change={cleared:serverTimestamp(),wipe:true,last:deleteField(),read:deleteField()};
chat.data.members.forEach(m=>{change['saved.'+m]=false});
await updateDoc(doc(db,'chats',chat.id),change)}

function wipeButton(chat){let armed=false;const b=button('🗑','ph-icon ph-wipe',async()=>{if(!armed){armed=true;b.textContent='Apagar tudo?';return}
b.disabled=true;b.textContent='Apagando…';
try{await wipeChat(chat);if(view.chat===chat.id)go('list')}catch(x){b.disabled=false;armed=false;b.textContent='Falhou'}},'Apagar conversa');
return b}

function chatScreen(chat){const other=otherOf(chat),npc=!chat.readonly&&isNpc(chat.side);
const viewer=persp==='me'?chat.side:persp,target=chat.data.members.find(m=>m!==viewer)||viewer,pin=button('📌','ph-icon ph-pinbtn'+(pinned(viewer).has(target)?' on':''),()=>{togglePin(viewer,target);pin.classList.toggle('on',pinned(viewer).has(target))},'Fixar no topo da lista');
const h=head(chatTitle(chat),()=>go('list'),...(chat.readonly?[]:[pin]),...(isMod()?[wipeButton(chat)]:[]));h.querySelector('.ph-title').before(avatar(other));
const box=el('div','ph-body ph-msgs'),error=el('p','ph-error ph-senderror'),form=el('form','ph-compose'),input=el('textarea'),ok=el('button','ph-send','➤');
input.rows=1;input.maxLength=2000;input.placeholder='Mensagem';ok.title='Enviar';ok.setAttribute('aria-label','Enviar');
let image='';
const attached=el('div','ph-attached'),thumb=el('img'),file=el('input');thumb.alt='Imagem anexada';
attached.append(thumb,button('✕','ph-icon ph-unattach',()=>attach(''),'Tirar imagem'));
function attach(data){image=data;attached.hidden=!data;if(data)thumb.src=data;else thumb.removeAttribute('src')}
attach('');
file.type='file';file.accept='image/*';file.hidden=true;
file.onchange=async()=>{const f=file.files[0];file.value='';if(!f)return;error.textContent='';ok.disabled=true;
try{attach(await shrink(f))}catch(x){error.textContent='Não foi possível usar essa imagem.'}
ok.disabled=false;input.focus()};
form.append(button('📷','ph-icon ph-attach',()=>file.click(),'Enviar imagem'),file,input,ok);
form.onsubmit=e=>{e.preventDefault();const text=input.value.trim(),data=image;if(!text&&!data)return;error.textContent='';input.value='';attach('');
send(openedChat()||chat,text,data,input,error,attach);input.focus()};
input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}};
host.append(h);
if(npc){const banner=el('div','ph-as');banner.append(avatar(chat.side),el('span','','Você está respondendo como '),el('b','',nameOf(chat.side)));host.append(banner);input.placeholder='Mensagem como '+nameOf(chat.side);form.classList.add('as-npc')}
if(chat.readonly)host.append(box,error,el('div','ph-readonly','Só leitura: conversa entre jogadores.'));
else host.append(box,error,attached,form);
if(!stopMsgs){const mine=session;
stopMsgs=onSnapshot(query(collection(db,'chats',chat.id,'msgs'),orderBy('t','desc'),limit(500)),snap=>{if(mine!==session)return;
const first=!live.length;
live=snap.docs.map(d=>{const m=d.data({serverTimestamps:'estimate'});return {id:d.id,de:m.from,t:millis(m.t)||Date.now(),s:millis(m.sent),txt:m.txt||'',img:m.img||''}});
paint(first)},()=>{error.textContent='Não foi possível carregar as mensagens.'});
loadOlder()}
paint(true);markRead()}

function draw(){if(!host)return;host.textContent='';
host.closest('#phone').dataset.phtheme=store.phones?.[ui.me.uid]?.theme||'base';
if(store.error){drawn='error';message('Celular',store.error);return}
if(!store.phones||!store.ready){drawn='loading';message('Mensagens','Carregando…');return}
if(!store.phones[ui.me.uid]?.name){drawn='first';nameScreen(true);return}
if(view.name==='chat'){const chat=openedChat();if(chat){drawn='chat';chatScreen(chat);return}leaveChat();view={name:'list',chat:null}}
if(view.name==='name'){drawn='name';nameScreen(false);return}
if(view.name==='clock'&&isMod()){drawn='clock';clockScreen();return}
if(view.name==='new'&&isMod()){drawn='new';newScreen();return}
if(view.name==='npcs'&&isMod()){drawn='npcs';npcsScreen();return}
if(view.name==='npc'&&isMod()){drawn='npc';npcScreen();return}
drawn='list';listScreen()}

function updateScreens(){if(!host)return;
if(!store.error){
if(drawn==='chat'){const chat=openedChat();if(chat){host.querySelector('.ph-title').textContent=chatTitle(chat);markRead();return}}
if(drawn==='list'&&refill&&host.querySelector('.ph-search')===document.activeElement){refill();return}
if((drawn==='first'&&!store.phones?.[ui.me.uid]?.name)||drawn==='name'||drawn==='new'||drawn==='npc'||drawn==='clock')return}
draw()}

function mountScreens(element,data,onClose){host=element;store=data;close=onClose;drawn='';draw()}
function unmountScreens(){leaveChat();host=null}
function resetScreens(){unmountScreens();filterText='';refill=null;view={name:'list',chat:null};persp='me';editing=null}

export {mountScreens,updateScreens,unmountScreens,resetScreens};
