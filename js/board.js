import {doc,getDoc,setDoc} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {db,isMod,S,pg,okimg} from './core.js';
import {ui} from './state.js';
import {shrink} from './phone-image.js';
import {openZoom} from './lightbox.js';

const CARD=190,WIDTH=2400,HEIGHT=1600,MAX_SIZE=900000;
const SVG='http://www.w3.org/2000/svg';
let host=null,viewer='',target='',data=null,loaded='',failed=false,linking='',selected=-1,dirty=null,timer=null,status='',scroll={x:0,y:0};

function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function button(text,cls,onClick,label){const b=el('button',cls,text);b.type='button';b.onclick=onClick;if(label){b.title=label;b.setAttribute('aria-label',label)}return b}
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const photoOk=v=>okimg(v)||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v||'');

function setStatus(t){status=t;const s=host&&host.querySelector('.bd-status');if(s)s.textContent=t}
function save(){dirty={uid:target,value:JSON.parse(JSON.stringify(data))};setStatus('Salvando…');clearTimeout(timer);timer=setTimeout(flushBoard,800)}
async function flushBoard(){const pending=dirty;if(!pending)return;clearTimeout(timer);
try{await setDoc(doc(db,'boards',pending.uid),pending.value);if(dirty===pending){dirty=null;setStatus('Salvo')}}
catch(e){setStatus('Erro ao salvar. Tentando de novo…');timer=setTimeout(flushBoard,5000)}}
const boardUnsaved=()=>!!dirty;

async function load(){const key=viewer+':'+target,uid=target;loaded=key;data=null;failed=false;linking='';selected=-1;status='';scroll={x:0,y:0};draw();
await flushBoard();
try{const snap=await getDoc(doc(db,'boards',uid));if(loaded!==key)return;
const saved=snap.exists()?snap.data():{};data={items:saved.items||[],links:saved.links||[]}}
catch(e){if(loaded!==key)return;failed=true}
draw()}

function mountBoard(element){host=element;
if(viewer!==ui.me.uid){viewer=ui.me.uid;target=viewer;loaded=''}
if(loaded!==viewer+':'+target||failed)load();else draw()}

function add(item){const area=host.querySelector('.bd-scroll'),n=data.items.length%6;
data.items.push({id:newId(),text:'',x:Math.round((area?area.scrollLeft:0)+40+n*30),y:Math.round((area?area.scrollTop:0)+40+n*30),...item});
save();draw()}

function removeItem(id){data.items=data.items.filter(i=>i.id!==id);data.links=data.links.filter(l=>l.a!==id&&l.b!==id);if(linking===id)linking='';selected=-1;save();draw()}

function pin(id){selected=-1;
if(!linking)linking=id;else if(linking===id)linking='';
else{if(!data.links.some(l=>(l.a===linking&&l.b===id)||(l.a===id&&l.b===linking)))data.links.push({a:linking,b:id,label:''});linking='';save()}
draw()}

function toolbar(){const bar=el('div','bd-bar');
if(isMod()){const who=el('select','bd-who');
[{id:viewer,username:'Meu quadro'},...ui.acc.filter(a=>a.role==='player').map(a=>({id:a.id,username:'Quadro de '+a.username}))].forEach(a=>{const o=el('option','',a.username);o.value=a.id;who.append(o)});
who.value=target;who.onchange=()=>{target=who.value;load()};bar.append(who)}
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
const link=data.links[selected];
if(link){const label=el('input','bd-label');label.value=link.label||'';label.maxLength=40;label.placeholder='O que liga os dois?';
label.oninput=()=>{link.label=label.value;save();lines()};
bar.append(label,button('Remover ligação','bd-unlink',()=>{data.links.splice(selected,1);selected=-1;save();draw()}))}
bar.append(el('span','bd-status',status));return bar}

function drag(handle,card,item){handle.onpointerdown=e=>{if(e.button||e.target.closest('button,a,textarea'))return;e.preventDefault();
handle.setPointerCapture(e.pointerId);const x=e.clientX-item.x,y=e.clientY-item.y;let moved=false;
handle.onpointermove=m=>{item.x=Math.round(Math.max(0,Math.min(WIDTH-CARD,m.clientX-x)));item.y=Math.round(Math.max(0,Math.min(HEIGHT-80,m.clientY-y)));moved=true;card.style.left=item.x+'px';card.style.top=item.y+'px';lines()};
handle.onpointerup=handle.onpointercancel=()=>{handle.onpointermove=handle.onpointerup=handle.onpointercancel=null;if(moved)save()}}}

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
data.links.forEach((l,n)=>{const a=at(l.a),b=at(l.b);if(!a||!b)return;const pos={x1:a.x,y1:a.y,x2:b.x,y2:b.y};
svg.append(make('line',{...pos,class:'bd-string'+(n===selected?' on':'')}));
const hit=make('line',{...pos,class:'bd-hit'});hit.onclick=()=>{selected=n;linking='';draw()};svg.append(hit);
if(l.label){const t=make('text',{x:(a.x+b.x)/2,y:(a.y+b.y)/2-6,class:'bd-text'});t.textContent=l.label;t.onclick=hit.onclick;svg.append(t)}})}

function draw(){if(!host||!host.isConnected)return;
const old=host.querySelector('.bd-scroll');if(old)scroll={x:old.scrollLeft,y:old.scrollTop};
host.textContent='';host.append(toolbar());
if(!data){host.append(el('p','bd-message',failed?'Não foi possível abrir o quadro. Confira se as regras novas do Firebase foram publicadas.':'Carregando o quadro…'));return}
const area=el('div','bd-scroll'),canvas=el('div','bd-canvas');canvas.style.width=WIDTH+'px';canvas.style.height=HEIGHT+'px';
data.items.forEach(i=>canvas.append(card(i)));
const svg=document.createElementNS(SVG,'svg');svg.setAttribute('class','bd-lines');svg.setAttribute('width',WIDTH);svg.setAttribute('height',HEIGHT);canvas.append(svg);
if(!data.items.length)canvas.append(el('p','bd-empty','Quadro vazio. Adicione uma nota, uma foto ou uma página, e use o 📌 para ligar as coisas.'));
area.append(canvas);host.append(area);area.scrollLeft=scroll.x;area.scrollTop=scroll.y;lines()}

export {mountBoard,flushBoard,boardUnsaved};
