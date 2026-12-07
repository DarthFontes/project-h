import {defPn} from './home.js';
import {md,rh,inl} from './richtext.js';
import {okimg,esc} from './core.js';

import {newPyramid,pyramidV} from './pyramid.js';

const BN={pir:'Pirâmide',md:'Texto',h:'Título',img:'Imagem',call:'Destaque',tog:'Recolhível',cols:'Colunas',div:'Divisor'};
const nb=t=>({md:{t,x:'',xH:''},h:{t,x:'',l:'1'},img:{t,x:'',y:''},call:{t,x:'',v:'0',xH:''},tog:{t,x:'',kids:[]},cols:{t,c:['',''],cH:['','']},div:{t},pir:{t,lv:newPyramid()}})[t];
const norm=l=>l.forEach(b=>{if(b.t==='md'||b.t==='call'){if(b.xH==null)b.xH=md(b.x||'')}else if(b.t==='tog'){const old=b.yH!=null?b.yH:md(b.y||'');b.kids=Array.isArray(b.kids)?b.kids:[];if(old.trim())b.kids.unshift({t:'md',x:'',xH:old});b.yH='';b.y='';norm(b.kids)}else if(b.t==='cols'){b.c=b.c||['',''];if(!Array.isArray(b.cH))b.cH=b.c.map(x=>md(x||''))}});
const cd=p=>{const d=structuredClone(p);if(p.id==='home'&&!Array.isArray(d.pn))d.pn=structuredClone(defPn());if(!Array.isArray(d.bl))d.bl=d.b?[{t:'md',x:d.b}]:[];norm(d.bl);return d};
const sized=b=>+b.w>=10&&+b.w<100?' sized" style="width:'+(+b.w)+'%':'';
function blV(p){return p.bl.map(b=>{const t=b.t;
if(t==='md')return rh(b.xH,b.x);if(t==='h'){const n=b.l=='2'?3:2;return '<h'+n+'>'+inl(b.x||'')+'</h'+n+'>'}
if(t==='img')return okimg(b.x)?'<figure class="fg'+sized(b)+'"><img class="zoom" src="'+esc(b.x)+'" alt="">'+(b.y?'<figcaption>'+inl(b.y)+'</figcaption>':'')+'</figure>':'';
if(t==='call')return '<div class="cal cv'+(b.v||0)+'">'+rh(b.xH,b.x)+'</div>';
if(t==='tog')return '<details><summary>'+inl(b.x||'')+'</summary><div>'+rh(b.yH,b.y)+blV({bl:b.kids||[]})+'</div></details>';
if(t==='cols')return '<div class="cl">'+(b.cH||b.c||[]).map(c=>'<div>'+(b.cH?rh(c,''):md(c))+'</div>').join('')+'</div>';
if(t==='pir')return pyramidV(b);
return t==='div'?'<hr>':''}).join('')}
export {BN,nb,cd,blV,sized};
