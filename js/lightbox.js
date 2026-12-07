import {root} from './core.js';

function closeZoom(){const e=document.getElementById('lb');if(e)e.remove()}
root.addEventListener('click',e=>{const img=e.target.closest('img.zoom');if(!img)return;closeZoom();
const box=document.createElement('div'),big=document.createElement('img'),x=document.createElement('button'),cap=img.closest('figure')?.querySelector('figcaption');
box.id='lb';big.src=img.src;big.alt='';x.className='ui';x.textContent='✕';x.title='Fechar';box.append(big);
if(cap){const p=document.createElement('p');p.textContent=cap.textContent;box.append(p)}
box.append(x);box.onclick=closeZoom;document.body.append(box)});
addEventListener('keydown',e=>{if(e.key==='Escape')closeZoom()});
addEventListener('hashchange',closeZoom);
