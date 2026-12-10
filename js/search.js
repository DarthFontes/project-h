import {S,root} from './core.js';

const plain=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const SKIP=new Set(['t','img','l','v','m','w','id','c']);

function textOf(value,out){if(typeof value==='string')out.push(value.replace(/<[^>]*>/g,' '));
else if(Array.isArray(value))value.forEach(v=>textOf(v,out));
else if(value&&typeof value==='object')for(const [k,v] of Object.entries(value))if(!SKIP.has(k)||typeof v==='object')textOf(v,out)}

function find(term){const q=plain(term).trim();if(!q)return [];
const found=[];
for(const page of S.pages){const title=plain(page.t),body=[page.d||'',page.b||''];textOf(page.bl||[],body);
const score=title.startsWith(q)?3:title.includes(q)?2:plain(body.join(' ')).includes(q)?1:0;
if(score)found.push({page,score})}
return found.sort((a,b)=>b.score-a.score||a.page.t.localeCompare(b.page.t)).slice(0,8)}

function closeSearch(){const r=document.getElementById('results');if(r)r.remove()}
function open(input){closeSearch();if(!input.value.trim())return;
const box=document.createElement('div');box.id='results';
const found=find(input.value);
found.forEach(({page,score})=>{const a=document.createElement('a'),title=document.createElement('b');a.href='#'+page.id;title.textContent=page.t||'Sem título';a.append(title);
if(score===1){const s=document.createElement('small');s.textContent='encontrado no texto';a.append(s)}
a.onclick=()=>{input.value='';closeSearch()};box.append(a)});
if(!found.length){const p=document.createElement('p');p.textContent='Nenhuma página encontrada.';box.append(p)}
document.body.append(box);const r=input.getBoundingClientRect();
box.style.top=r.bottom+6+'px';box.style.left=Math.max(8,Math.min(r.left,innerWidth-box.offsetWidth-8))+'px'}

root.addEventListener('input',e=>{if(e.target.id==='search')open(e.target)});
root.addEventListener('focusin',e=>{if(e.target.id==='search')open(e.target)});
root.addEventListener('keydown',e=>{if(e.target.id!=='search')return;
if(e.key==='Escape'){e.target.value='';closeSearch()}
else if(e.key==='Enter'){const first=document.querySelector('#results a');if(first)first.click()}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#results,#search'))closeSearch()});
addEventListener('hashchange',closeSearch);
