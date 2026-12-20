import {root,okimg} from './core.js';
import {ui,blk} from './state.js';
import {up,folderName} from './data.js';
import {render} from './views.js';

function config(){const g=JSON.parse(localStorage.getItem('gh')||'{}');
if(!g.repo&&location.hostname.endsWith('.github.io')){const name=location.pathname.split('/')[1];if(name)g.repo=location.hostname.split('.')[0]+'/'+name}
return g}

async function list(folder){const g=config();if(!g.repo)throw new Error('Configure o repositório em Conta > Imagens.');
const r=await fetch('https://api.github.com/repos/'+g.repo+'/contents/imgs'+(folder?'/'+folder:'')+'?ref='+encodeURIComponent(g.branch||'main'),{cache:'no-store',headers:{Accept:'application/vnd.github+json',...(g.token?{Authorization:'Bearer '+g.token}:{})}});
if(r.status===404)return {dirs:[],files:[]};
if(!r.ok)throw new Error('O GitHub não respondeu (erro '+r.status+'). Confira o token em Conta > Imagens.');
const all=await r.json(),pre='imgs/'+(folder?folder+'/':'');
return {dirs:folder?[]:all.filter(f=>f.type==='dir'&&/^(?!\.)[\p{L}\p{N}_ -]+$/u.test(f.name)).map(f=>f.name).sort(),
files:all.filter(f=>f.type==='file'&&/\.(png|jpe?g|webp|gif)$/i.test(f.name)&&okimg(pre+f.name)).sort((a,b)=>b.name.localeCompare(a.name))}}

function setter(key){const D=ui.D,[kind,i,l,c]=key.split(':');
if(kind==='bl'){const b=blk(i);return v=>{b.x=v}}
if(kind==='pn'){const p=D.pn[+i];return v=>{p.img=v}}
if(kind==='py'){const card=blk(i).lv[+l].items[+c];return v=>{card.img=v}}
if(kind==='bg')return v=>{D.th=D.th||{};D.th.bi=v};
return v=>{D.img=v}}

function closePicker(){const e=document.getElementById('picker');if(e)e.remove()}

function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}

function openPicker(target){closePicker();const custom=typeof target==='function',page=ui.D,set=custom?target:setter(target);
const apply=v=>{closePicker();if(custom){set(v);return}if(ui.D!==page)return;set(v);render()};
const back=el('div','ui');back.id='picker';const box=el('div','pbox');back.append(box);
let folder='';const head=el('div','phead'),close=el('button','','✕'),upl=el('label','file','Enviar nova'),file=el('input'),msg=el('p','pmsg','Carregando imagens…'),grid=el('div','pgrid'),title=el('b','','Escolher imagem'),newFolder=el('button','pnew','+ Pasta');
file.type='file';file.accept='image/*';upl.append(file);head.append(title,newFolder,upl,close);box.append(head,msg,grid);
close.onclick=closePicker;back.onmousedown=e=>{if(e.target===back)closePicker()};
file.onchange=async()=>{if(!file.files[0])return;msg.textContent='Enviando imagem…';
try{apply(await up(file.files[0],folder))}catch(x){msg.textContent=x===1?'Formato não suportado. Use PNG, JPG, WEBP ou GIF.':x===2?'Imagem grande demais (máximo 20 MB).':'Falha no envio. Configure o GitHub em Conta > Imagens.'}};
document.body.append(back);
const tile=(text,onClick)=>{const b=el('button','pfolder',text);b.onclick=onClick;grid.append(b)};
const open=name=>{folder=name;show()};
newFolder.onclick=()=>{const n=folderName(prompt('Nome da nova pasta:')||'');if(n)open(n)};
function show(){const at=folder;msg.textContent='Carregando imagens…';grid.textContent='';title.textContent=folder?'Imagens / '+folder:'Escolher imagem';newFolder.hidden=!!folder;
list(folder).then(({dirs,files})=>{if(at!==folder)return;
msg.textContent=files.length||dirs.length?'':folder?'Pasta vazia. Toque em Enviar nova para colocar uma imagem aqui.':'Nenhuma imagem na pasta imgs ainda.';
if(folder)tile('‹ Todas as pastas',()=>open(''));
dirs.forEach(d=>tile('📁 '+d,()=>open(d)));
files.forEach(f=>{const path='imgs/'+(folder?folder+'/':'')+f.name,b=el('button'),img=el('img');img.loading='lazy';img.alt=f.name;img.src=path;
img.onerror=()=>{img.onerror=null;img.src=f.download_url};b.title=f.name;b.append(img);b.onclick=()=>apply(path);grid.append(b)})}).catch(e=>{if(at===folder)msg.textContent=e.message})}
show()}

root.addEventListener('click',e=>{const a=e.target.closest('[data-pick]');if(a&&ui.D){e.preventDefault();openPicker(a.dataset.pick)}});
addEventListener('keydown',e=>{if(e.key==='Escape')closePicker()});
addEventListener('hashchange',closePicker);

export {config,openPicker};
