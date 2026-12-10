import {root,okimg} from './core.js';
import {ui,blk} from './state.js';
import {up} from './data.js';
import {render} from './views.js';

function config(){const g=JSON.parse(localStorage.getItem('gh')||'{}');
if(!g.repo&&location.hostname.endsWith('.github.io')){const name=location.pathname.split('/')[1];if(name)g.repo=location.hostname.split('.')[0]+'/'+name}
return g}

async function list(){const g=config();if(!g.repo)throw new Error('Configure o repositório em Conta > Imagens.');
const r=await fetch('https://api.github.com/repos/'+g.repo+'/contents/imgs?ref='+encodeURIComponent(g.branch||'main'),{cache:'no-store',headers:{Accept:'application/vnd.github+json',...(g.token?{Authorization:'Bearer '+g.token}:{})}});
if(r.status===404)return [];
if(!r.ok)throw new Error('O GitHub não respondeu (erro '+r.status+'). Confira o token em Conta > Imagens.');
return (await r.json()).filter(f=>f.type==='file'&&/\.(png|jpe?g|webp|gif)$/i.test(f.name)&&okimg('imgs/'+f.name)).sort((a,b)=>b.name.localeCompare(a.name))}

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
const head=el('div','phead'),close=el('button','','✕'),upl=el('label','file','Enviar nova'),file=el('input'),msg=el('p','pmsg','Carregando imagens…'),grid=el('div','pgrid');
file.type='file';file.accept='image/*';upl.append(file);head.append(el('b','','Escolher imagem'),upl,close);box.append(head,msg,grid);
close.onclick=closePicker;back.onmousedown=e=>{if(e.target===back)closePicker()};
file.onchange=async()=>{if(!file.files[0])return;msg.textContent='Enviando imagem…';
try{apply(await up(file.files[0]))}catch(x){msg.textContent=x===1?'Formato não suportado. Use PNG, JPG, WEBP ou GIF.':x===2?'Imagem grande demais (máximo 20 MB).':'Falha no envio. Configure o GitHub em Conta > Imagens.'}};
document.body.append(back);
list().then(files=>{msg.textContent=files.length?'':'Nenhuma imagem na pasta imgs ainda.';
files.forEach(f=>{const path='imgs/'+f.name,b=el('button'),img=el('img');img.loading='lazy';img.alt=f.name;img.src=path;
img.onerror=()=>{img.onerror=null;img.src=f.download_url};b.title=f.name;b.append(img);b.onclick=()=>apply(path);grid.append(b)})}).catch(e=>{msg.textContent=e.message})}

root.addEventListener('click',e=>{const a=e.target.closest('[data-pick]');if(a&&ui.D){e.preventDefault();openPicker(a.dataset.pick)}});
addEventListener('keydown',e=>{if(e.key==='Escape')closePicker()});
addEventListener('hashchange',closePicker);

export {config,openPicker};
