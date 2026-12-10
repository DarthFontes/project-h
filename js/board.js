import {doc,onSnapshot,runTransaction} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {db,isMod,S,pg,okimg} from './core.js';
import {ui} from './state.js';
import {shrink} from './phone-image.js';
import {openZoom} from './lightbox.js';

const CARD=190,WIDTH=2400,HEIGHT=1600,MAX_SIZE=900000,GROUP='grupo';
const SVG='http://www.w3.org/2000/svg';
let host=null,viewer='',target='',data=null,base=null,boardId='',loaded='',stop=null,failed=false,linking='',selected='',timer=null,saving=null,status='',scroll={x:0,y:0},dragging=false,stale=false;

function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function button(text,cls,onClick,label){const b=el('button',cls,text);b.type='button';b.onclick=onClick;if(label){b.title=label;b.setAttribute('aria-label',label)}return b}
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const photoOk=v=>okimg(v)||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v||'');
const copy=v=>JSON.parse(JSON.stringify(v));
const stable=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(n=>[n,x[n]])):x);
const same=(a,b)=>stable(a)===stable(b);
const linkKey=l=>[l.a,l.b].sort().join('|');
const normalize=v=>({items:v?.items||[],links:v?.links||[]});

function mergeList(local,from,remote,key){const before=new Map(from.map(x=>[key(x),x])),theirs=new Map(remote.map(x=>[key(x),x])),seen=new Set(),out=[];
for(const item of local){const k=key(item),mine=!before.has(k)||!same(before.get(k),item);seen.add(k);
if(theirs.has(k)){if(!mine){for(const n in item)delete item[n];Object.assign(item,copy(theirs.get(k)))}out.push(item)}
else if(mine)out.push(item)}
for(const [k,item] of theirs)if(!seen.has(k)&&!before.has(k))out.push(copy(item));
local.splice(0,local.length,...out)}
function merge(local,from,remote){mergeList(local.items,from.items,remote.items,i=>i.id);mergeList(local.links,from.links,remote.links,linkKey)}

const boardUnsaved=()=>!!data&&!same(data,base);
function setStatus(t){status=t;const s=host&&host.querySelector('.bd-status');if(s)s.textContent=t}
function save(){setStatus('Salvando…');clearTimeout(timer);timer=setTimeout(flushBoard,800)}

async function flushBoard(){clearTimeout(timer);if(saving)await saving.catch(()=>{});
if(!boardUnsaved())return;
const current=data,id=boardId,sent=copy(data),from=copy(base);
saving=(async()=>{const ref=doc(db,'boards',id);
const written=await runTransaction(db,async tx=>{const snap=await tx.get(ref),merged=copy(sent);
merge(merged,from,normalize(snap.exists()?snap.data():null));tx.set(ref,merged);return merged});
if(data===current){merge(data,sent,written);base=copy(written)}})();
try{await saving;saving=null;if(data===current){setStatus('Salvo');if(boardUnsaved())save();refresh()}}
catch(e){saving=null;setStatus('Erro ao salvar. Tentando de novo…');timer=setTimeout(flushBoard,5000)}}

function busy(){const a=document.activeElement;return dragging||!!(host&&a&&host.contains(a)&&a.matches('textarea,input.bd-label'))}
function refresh(){if(busy()){stale=true;lines()}else draw()}

async function load(){const key=viewer+':'+target,id=target;loaded=key;
await flushBoard();if(loaded!==key)return;
if(stop){stop();stop=null}
data=null;base=null;boardId=id;failed=false;linking='';selected='';status='';scroll={x:0,y:0};draw();
stop=onSnapshot(doc(db,'boards',id),snap=>{if(loaded!==key)return;
const remote=normalize(snap.exists()?snap.data():null);
if(!data){data=copy(remote);base=remote;draw();return}
if(same(remote,base))return;
merge(data,base,remote);base=copy(remote);refresh()},()=>{if(loaded!==key)return;failed=true;draw()})}

function redrawLater(){setTimeout(()=>{if(stale&&!busy())draw()},250)}

function mountBoard(element){host=element;
host.addEventListener('focusout',redrawLater);
if(viewer!==ui.me.uid){if(stop){stop();stop=null}viewer=ui.me.uid;target=viewer;loaded='';data=null;base=null}
if(loaded!==viewer+':'+target||failed)load();else draw()}

function add(item){const area=host.querySelector('.bd-scroll'),n=data.items.length%6;
data.items.push({id:newId(),text:'',x:Math.round((area?area.scrollLeft:0)+40+n*30),y:Math.round((area?area.scrollTop:0)+40+n*30),...item});
save();draw()}

function removeItem(id){data.items=data.items.filter(i=>i.id!==id);data.links=data.links.filter(l=>l.a!==id&&l.b!==id);if(linking===id)linking='';selected='';save();draw()}

function pin(id){selected='';
if(!linking)linking=id;else if(linking===id)linking='';
else{const link={a:linking,b:id,label:''};if(!data.links.some(l=>linkKey(l)===linkKey(link)))data.links.push(link);linking='';save()}
draw()}

function toolbar(){const bar=el('div','bd-bar'),who=el('select','bd-who');
const option=(id,label)=>{const o=el('option','',label);o.value=id;who.append(o)};
option(viewer,'Meu quadro');option(GROUP,'Quadro do grupo');
if(isMod())ui.acc.filter(a=>a.role==='player').forEach(a=>option(a.id,'Quadro de '+a.username));
who.value=target;who.onchange=()=>{target=who.value;load()};bar.append(who);
if(!data)return bar;
const file=el('input','bd-file');file.type='file';file.accept='image/*';file.hidden=true;
file.onchange=async()=>{const f=file.files[0];if(!f)return;const key=loaded;setStatus('Preparando a foto…');
try{const img=await shrink(f,70000,600);if(loaded!==key)return;
if(JSON.stringify(data).length+img.length>MAX_SIZE){setStatus('Quadro cheio. Apague alguma foto antes.');return}
add({type:'photo',img})}catch(e){setStatus('Não foi possível usar essa imagem.')}};
const pages=el('select','bd-pages'),first=el('option','','+ Página do site');first.value='';pages.append(first);
S.pages.filter(p=>p.id!=='home').forEach(p=>{const o=el('option','',p.t);o.value=p.id;pages.append(o)});
pages.onchange=()=>{if(pages.value)add({type:'page',page:pages.value})};
bar.append(button('+ Nota','bd-note',()=>add({type:'note'})),button('+ Foto','bd-photo',()=>file.click()),file,pages);
if(linking)bar.append(el('span','bd-hint','Toque no alfinete de outro item para ligar.'),button('Cancelar','',()=>{linking='';draw()}));
const link=data.links.find(l=>linkKey(l)===selected);
if(link){const label=el('input','bd-label');label.value=link.label||'';label.maxLength=40;label.placeholder='O que liga os dois?';
label.oninput=()=>{link.label=label.value;save();lines()};
bar.append(label,button('Remover ligação','bd-unlink',()=>{data.links=data.links.filter(l=>l!==link);selected='';save();draw()}))}
bar.append(el('span','bd-status',status));return bar}

function drag(handle,card,item){handle.onpointerdown=e=>{if(e.button||e.target.closest('button,a,textarea'))return;e.preventDefault();
handle.setPointerCapture(e.pointerId);const x=e.clientX-item.x,y=e.clientY-item.y;let moved=false;dragging=true;
handle.onpointermove=m=>{item.x=Math.round(Math.max(0,Math.min(WIDTH-CARD,m.clientX-x)));item.y=Math.round(Math.max(0,Math.min(HEIGHT-80,m.clientY-y)));moved=true;card.style.left=item.x+'px';card.style.top=item.y+'px';lines()};
handle.onpointerup=handle.onpointercancel=()=>{handle.onpointermove=handle.onpointerup=handle.onpointercancel=null;dragging=false;if(moved)save();if(stale)draw()}}}

function card(item){const c=el('div','bd-card bd-'+item.type+(linking===item.id?' linking':''));c.dataset.id=item.id;c.style.left=item.x+'px';c.style.top=item.y+'px';
const top=el('div','bd-grip');let armed=false;
const del=button('✕','bd-del',()=>{if(!armed&&(item.text||item.img)){armed=true;del.textContent='Apagar?';return}removeItem(item.id)},'Apagar');
top.append(button('📌','bd-pin',()=>pin(item.id),'Ligar com outro item'),del);c.append(top);drag(top,c,item);
if(item.type==='photo'&&photoOk(item.img)){const img=el('img');img.src=item.img;img.alt='';img.draggable=false;img.ondblclick=()=>openZoom(item.img,item.text);img.onload=lines;c.append(img);drag(img,c,item)}
if(item.type==='page'){const page=pg(item.page);
if(page&&okimg(page.img)){const img=el('img');img.src=page.img;img.alt='';img.draggable=false;c.append(img);drag(img,c,item)}
if(page){const a=el('a','bd-link',page.t);a.href='#'+page.id;c.append(a)}else c.append(el('b','bd-link','Página indisponível'))}
const text=el('textarea');text.value=item.text||'';text.maxLength=600;text.rows=item.type==='note'?4:2;text.placeholder=item.type==='note'?'Anotação…':'Legenda…';
text.oninput=()=>{item.text=text.value;save()};c.append(text);return c}

function lines(){const svg=host&&host.querySelector('.bd-lines');if(!svg||!data)return;svg.textContent='';
const at=id=>{const i=data.items.find(i=>i.id===id);return i&&{x:i.x+CARD/2,y:i.y+8}};
const make=(tag,attrs)=>{const e=document.createElementNS(SVG,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);return e};
data.links.forEach(l=>{const a=at(l.a),b=at(l.b);if(!a||!b)return;const pos={x1:a.x,y1:a.y,x2:b.x,y2:b.y},k=linkKey(l);
svg.append(make('line',{...pos,class:'bd-string'+(k===selected?' on':'')}));
const hit=make('line',{...pos,class:'bd-hit'});hit.onclick=()=>{selected=k;linking='';draw()};svg.append(hit);
if(l.label){const t=make('text',{x:(a.x+b.x)/2,y:(a.y+b.y)/2-6,class:'bd-text'});t.textContent=l.label;t.onclick=hit.onclick;svg.append(t)}})}

function draw(){if(!host||!host.isConnected)return;stale=false;
const old=host.querySelector('.bd-scroll');if(old)scroll={x:old.scrollLeft,y:old.scrollTop};
host.textContent='';host.append(toolbar());
if(!data){host.append(el('p','bd-message',failed?'Não foi possível abrir o quadro. Confira se as regras novas do Firebase foram publicadas.':'Carregando o quadro…'));return}
const area=el('div','bd-scroll'),canvas=el('div','bd-canvas');canvas.style.width=WIDTH+'px';canvas.style.height=HEIGHT+'px';
data.items.forEach(i=>canvas.append(card(i)));
const svg=document.createElementNS(SVG,'svg');svg.setAttribute('class','bd-lines');svg.setAttribute('width',WIDTH);svg.setAttribute('height',HEIGHT);canvas.append(svg);
if(!data.items.length)canvas.append(el('p','bd-empty','Quadro vazio. Adicione uma nota, uma foto ou uma página, e use o 📌 para ligar as coisas.'));
area.append(canvas);host.append(area);area.scrollLeft=scroll.x;area.scrollTop=scroll.y;lines()}

export {mountBoard,flushBoard,boardUnsaved};
