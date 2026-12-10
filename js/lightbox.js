import {root} from './core.js';

function closeZoom(){const e=document.getElementById('lb');if(e)e.remove()}
function openZoom(src,caption){closeZoom();
const box=document.createElement('div'),big=document.createElement('img'),x=document.createElement('button');
box.id='lb';big.src=src;big.alt='';x.className='ui';x.textContent='✕';x.title='Fechar';box.append(big);
if(caption){const p=document.createElement('p');p.textContent=caption;box.append(p)}
box.append(x);box.onclick=closeZoom;document.body.append(box)}
root.addEventListener('click',e=>{const img=e.target.closest('img.zoom');if(img)openZoom(img.src,img.closest('figure')?.querySelector('figcaption')?.textContent)});
addEventListener('keydown',e=>{if(e.key==='Escape')closeZoom()});
addEventListener('hashchange',closeZoom);

export {openZoom};
