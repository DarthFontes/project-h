import {pg,okurl,esc,bgs,isMod,S} from './core.js';
import {ui} from './state.js';

const PNC={sinopse:'#e8202a,#e9b44c',perguntas:'#ff2bd6,#3a0ca3',tales:'#6b4f2a,#c8a96a'};
function defPn(){const T=id=>pg(id)||{},h=pg('home')||{},mk=(id,def,o)=>({id,t:T(id).t||def,l:T(id).t?id:'',u:'',d:T(id).d||'',c:PNC[id]||T(id).c||'#1b5fd6,#6dd5fa',img:T(id).img||'',bt:[],ht:'m',...o});
return [mk('sinopse','Synopsis',{w:'7',s:'a'}),mk('perguntas','The questions of the fucking world',{w:'12',s:'b',ht:'p'}),
{id:'grupo',t:h.co||'You and your asshole co-workers',l:'',u:'',d:'',w:'7',s:'c',ht:'g',c:'#06283d,#1b8aa8',img:h.img||'',bt:[{t:T('herois').t||'Heróis',l:T('herois').t?'herois':'',u:'',d:T('herois').d||''},{t:T('npcs').t||'NPCs',l:T('npcs').t?'npcs':'',u:'',d:T('npcs').d||''}]},
mk('tales','Tales of Project H',{w:'5',s:'d',ht:'g'}),{id:'jogo',t:'Jogo',l:'jogo',u:'',d:'Mesa de jogo.',w:'12',s:'e',ht:'p',c:'#f12711,#f5af19',img:'',bt:[]}]}
const pnU=x=>okurl(x.u)?x.u:(x.l&&pg(x.l)?'#'+x.l:'');
const pnA=u=>u&&u[0]!=='#'?' target="_blank" rel="noopener"':'';
function homeV(p){const pn=Array.isArray(p.pn)?p.pn:defPn();
let h='<div class="hm"><div class="pw ttlw"><div class="ttl"><b>'+esc(p.t)+'</b></div></div>';
pn.forEach(x=>{const u=pnU(x),bt=x.bt||[],cl='pw s'+(x.s||'a')+' z'+(x.ht||'m'),st='grid-column:span '+(+x.w||6),bg=esc(bgs(x)),dd=' data-t="'+esc(x.t||'')+'" data-d="'+esc(x.d||'')+'"';
if(bt.length)h+='<div class="'+cl+'" style="'+st+'"><div class="pn col" style="'+bg+'"><b>'+esc(x.t||'')+'</b><div class="bbs">'+bt.map(b=>{const v=pnU(b),e=' data-t="'+esc(b.t||'')+'" data-d="'+esc(b.d||'')+'"';return v?'<a class="bb" href="'+esc(v)+'"'+pnA(v)+e+'>'+esc(b.t||'')+'</a>':'<span class="bb off"'+e+'>'+esc(b.t||'')+'</span>'}).join('')+'</div></div></div>';
else h+='<div class="'+cl+'" style="'+st+'">'+(u?'<a class="pn" href="'+esc(u)+'"'+pnA(u)+' style="'+bg+'"'+dd+'><b>'+esc(x.t||'')+'</b></a>':'<div class="pn off" style="'+bg+'"'+dd+'><b>'+esc(x.t||'')+'</b></div>')+'</div>'});
h+='<div class="hd"><b id="hdt">'+esc(p.t)+'</b><p id="hdp">'+esc(p.d||'')+'</p></div>';
if(isMod()&&!pg('sinopse'))h+='<div style="grid-column:span 12"><button data-act="seed">Criar seções padrão</button></div>';
return h+'</div>'}
function pnEd(){const L=[['','Sem função (botão sem link)'],...S.pages.filter(x=>x.id!=='home').map(x=>[x.id,x.t])];
const at=(i,f,j)=>' data-pi="'+i+'" data-pf="'+f+'"'+(j!==undefined?' data-bj="'+j+'"':''),
sel=(i,f,v,o,j)=>'<select'+at(i,f,j)+'>'+o.map(x=>'<option value="'+x[0]+'"'+(String(v||'')===x[0]?' selected':'')+'>'+esc(x[1])+'</option>').join('')+'</select>',
inp=(i,f,v,ph,j)=>'<input'+at(i,f,j)+' value="'+esc(v||'')+'" placeholder="'+ph+'">';
return '<h3>Painéis da página inicial</h3><p class="hint">Clique num painel para editar. Cada painel é um botão. Sem página nem link, ele fica sem função. Os balões ficam dentro do painel.</p>'+ui.D.pn.map((x,i)=>{const cc=(x.c||'#1b5fd6,#6dd5fa').split(',');
const key=x.id||'i'+i;return '<details class="bk" data-keep="'+esc(key)+'"'+(ui.openPn.has(key)?' open':'')+'><summary>'+esc(x.t||'Painel')+'</summary><div class="bkh"><span><button data-act="hpmv" data-i="'+i+'" data-d="-1">▲</button><button data-act="hpmv" data-i="'+i+'" data-d="1">▼</button><button data-act="hpdel" data-i="'+i+'">×</button></span></div>'
+inp(i,'t',x.t,'Texto do painel')+sel(i,'l',x.l,L)+inp(i,'u',x.u,'ou link externo (https://...)')+inp(i,'d',x.d,'Descrição curta (ao passar o mouse)')
+'<div class="row">'+sel(i,'w',x.w,[['3','Pequeno'],['4','1/3'],['5','5/12'],['6','Metade'],['7','7/12'],['8','2/3'],['12','Largura total']])+sel(i,'ht',x.ht,[['p','Baixo'],['m','Médio'],['g','Alto']])+sel(i,'s',x.s,[['a','Diagonal'],['b','Paralelogramo'],['c','Trapézio'],['d','Inclinado'],['e','Bandeira'],['r','Retângulo']])+'</div>'
+'<div class="row"><label>Cores <input type="color"'+at(i,'c1')+' value="'+cc[0]+'"><input type="color"'+at(i,'c2')+' value="'+(cc[1]||cc[0])+'"></label><input type="file" accept="image/*" data-pup="'+i+'" style="width:auto"><button data-pick="pn:'+i+'">Escolher já enviada</button></div>'+inp(i,'img',x.img,'Imagem de fundo (imgs/... ou https://...)')
+'<label>Balões (opcional)</label>'+(x.bt||[]).map((b,j)=>'<div class="row">'+inp(i,'t',b.t,'Texto',j)+sel(i,'l',b.l,L,j)+'<button data-act="hbdel" data-i="'+i+'" data-j="'+j+'">×</button></div>').join('')+'<button data-act="hbadd" data-i="'+i+'">+ balão</button></details>'}).join('')+'<div class="row"><button data-act="hpadd">+ Novo painel</button></div>'}

export {PNC,defPn,pnU,pnA,homeV,pnEd};
