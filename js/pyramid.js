import {S,pg,root,esc,okimg} from './core.js';
import {ui} from './state.js';
import {render} from './views.js';

const MARKS=[['','Sem marcação'],['alvo','Alvo'],['preso','Preso'],['morto','Morto'],['sumido','Desaparecido']];
const newCard=()=>({img:'',n:'',d:'',l:'',m:''});
const newPyramid=()=>[{n:'Chefe',items:[newCard()]},{n:'Braço direito',items:[newCard(),newCard()]},{n:'Soldados',items:[newCard(),newCard(),newCard()]}];
const mark=v=>MARKS.find(m=>m[0]===v&&v);
const photo=c=>okimg(c.img)?'<img src="'+esc(c.img)+'" alt="">':'<span class="noimg">?</span>';

function pyramidV(b){return '<div class="pir">'+(b.lv||[]).map(level=>'<div class="plv">'+(level.n?'<div class="pln">'+esc(level.n)+'</div>':'')+'<div class="prow">'+(level.items||[]).map(c=>{
const linked=c.l&&pg(c.l),tag=linked?'a':'div',m=mark(c.m);
return '<'+tag+' class="pc'+(m?' m-'+m[0]:'')+'"'+(linked?' href="#'+esc(c.l)+'"':'')+'><div class="ph">'+photo(c)+(m?'<i>'+m[1]+'</i>':'')+'</div><b>'+esc(c.n||'Desconhecido')+'</b>'+(c.d?'<span>'+esc(c.d)+'</span>':'')+'</'+tag+'>'}).join('')+'</div></div>').join('')+'</div>'}

function pyramidEd(b,i){const sel=(list,v,attr)=>'<select '+attr+'>'+list.map(o=>'<option value="'+esc(o[0])+'"'+(String(v||'')===o[0]?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>';
const pages=[['','Sem link'],...S.pages.filter(p=>p.id!=='home').map(p=>[p.id,p.t])];
return '<div class="pir edit">'+(b.lv||[]).map((level,l)=>{const at=(k,c)=>'data-py="'+i+'" data-l="'+l+'" data-k="'+k+'"'+(c===undefined?'':' data-c="'+c+'"');
return '<div class="plv"><div class="plh ui"><input '+at('n')+' value="'+esc(level.n||'')+'" placeholder="Nome do nível"><button data-pir="card" data-i="'+i+'" data-l="'+l+'">+ pessoa</button><button data-pir="dellv" data-i="'+i+'" data-l="'+l+'" title="Excluir nível">✕</button></div><div class="prow">'
+(level.items||[]).map((c,j)=>'<div class="pc"><button class="ph" data-pick="py:'+i+':'+l+':'+j+'" title="Escolher imagem">'+photo(c)+'</button><div class="ui"><input '+at('n',j)+' value="'+esc(c.n||'')+'" placeholder="Nome"><input '+at('d',j)+' value="'+esc(c.d||'')+'" placeholder="Função, pista...">'+sel(MARKS,c.m,at('m',j))+sel(pages,c.l,at('l',j))+'<button data-pir="delcard" data-i="'+i+'" data-l="'+l+'" data-c="'+j+'">Remover</button></div></div>').join('')+'</div></div>'}).join('')
+'<button class="ui" data-pir="level" data-i="'+i+'">+ nível</button></div>'}

root.addEventListener('input',e=>{const d=e.target.dataset;if(d.py===undefined||!ui.D)return;const level=ui.D.bl[+d.py].lv[+d.l];
(d.c===undefined?level:level.items[+d.c])[d.k]=e.target.value});
root.addEventListener('click',e=>{const a=e.target.closest('[data-pir]');if(!a||!ui.D)return;const d=a.dataset,lv=ui.D.bl[+d.i].lv,k=d.pir;
if(k==='level')lv.push({n:'',items:[newCard()]});
else if(k==='card')lv[+d.l].items.push(newCard());
else if(k==='dellv'){if(lv[+d.l].items.some(c=>c.n||c.img||c.d)&&!confirm('Excluir este nível e as pessoas dele?'))return;lv.splice(+d.l,1)}
else if(k==='delcard')lv[+d.l].items.splice(+d.c,1);
render()});

export {newPyramid,pyramidV,pyramidEd};
