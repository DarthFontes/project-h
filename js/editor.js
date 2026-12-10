import {isDesc,S,pg,esc,grad,okimg,root} from './core.js';
import {ui,blk,kidsOf,split} from './state.js';
import {nb,sized} from './blocks.js';
import {rte,tbar,md} from './richtext.js';
import {themeFor} from './themes.js';
import {pnEd} from './home.js';
import {pyramidEd} from './pyramid.js';
import {render} from './views.js';

const MENU=[['Texto','¶','md'],['Título grande','H1','h',{l:'1'}],['Título médio','H2','h',{l:'2'}],['Imagem','▣','img'],['Destaque','❝','call'],['Recolhível','▸','tog'],['Colunas','▥','cols'],['Pirâmide de investigação','△','pir'],['Divisor','—','div']];
const TURN=['md','h','call','tog'];
const opts=(list,v)=>list.map(o=>'<option value="'+esc(o[0])+'"'+(String(v||'')===o[0]?' selected':'')+'>'+esc(o[1])+'</option>').join('');

function propsV(p,d){const cc=(d.c||'#333,#555').split(',');
const row=(n,c)=>'<div class="pr"><span>'+n+'</span><div>'+c+'</div></div>';
let h=row('Quem vê','<select data-f="vis">'+opts([['public','Todos'],['players','Jogadores logados'],['restrict','Só os escolhidos']],d.vis)+'</select>');
if(d.vis==='restrict'){const l=ui.acc.filter(a=>a.role==='player');h+=row('Pessoas',l.length?'<div class="chips">'+l.map(a=>'<label><input type="checkbox" data-allow="'+esc(a.id)+'"'+((d.allow||[]).includes(a.id)?' checked':'')+'>'+esc(a.username)+'</label>').join('')+'</div>':'<em>Nenhum jogador cadastrado</em>')}
h+=row('Descrição','<input data-f="d" value="'+esc(d.d||'')+'" placeholder="Vazio">');
h+=row('Imagem do card','<input data-f="img" value="'+esc(d.img||'')+'" placeholder="imgs/... ou https://..."><label class="file">Enviar<input type="file" id="cimg" accept="image/*"></label><button data-pick="card">Escolher</button>');
h+=row('Tipo dos cards filhos','<select data-f="ck">'+opts([['','Normal'],['hero','Heróis'],['npc','NPCs'],['lore','Lore']],d.ck)+'</select>');
h+=row('Cores da capa','<input type="color" data-f="c1" value="'+esc(cc[0])+'"><input type="color" data-f="c2" value="'+esc(cc[1]||cc[0])+'">');
if(p.id!=='home')h+=row('Dentro de','<select data-move>'+opts(S.pages.filter(x=>!isDesc(x.id,p.id)).map(x=>[x.id,x.id==='home'?'Página inicial':x.t]),pg(p.id)?.p||'home')+'</select>');
if(p.id!=='home')h+=row('Página','<button data-act="pmv" data-d="-1">Mover para cima</button><button data-act="pmv" data-d="1">Mover para baixo</button><button class="danger" data-act="del">Excluir página</button>');
return '<details class="props ui" data-keep="props"'+(ui.props?' open':'')+'><summary>Propriedades da página</summary>'+h+'</details>'}

function blockV(b,i){const ti=(f,v,ph,c)=>'<input class="bare '+(c||'')+'" data-bi="'+i+'" data-bf="'+f+'" value="'+esc(v||'')+'" placeholder="'+ph+'">';
if(b.t==='md')return rte(i,'x',b.xH);
if(b.t==='h')return ti('x',b.x,'Título',b.l=='2'?'eh2':'eh1');
if(b.t==='img')return okimg(b.x)?'<figure class="fg'+sized(b)+'"><img src="'+esc(b.x)+'" alt=""><button class="swap ui" data-ed="swap" data-i="'+i+'">Remover imagem</button><button class="swap other ui" data-pick="bl:'+i+'">Trocar imagem</button><label class="size ui">Tamanho<input type="range" min="10" max="100" step="5" value="'+(+b.w||100)+'" data-bi="'+i+'" data-bf="w"><output>'+(+b.w||100)+'%</output></label></figure>'+ti('y',b.y,'Escreva uma legenda…','cap')
:'<div class="drop ui"><label class="file">Enviar imagem<input type="file" accept="image/*" data-up="'+i+'"></label><button data-pick="bl:'+i+'">Escolher já enviada</button>'+ti('x',b.x,'ou cole um endereço (imgs/... ou https://...)')+'</div>';
if(b.t==='call')return '<div class="cal cv'+esc(b.v||'0')+'">'+rte(i,'x',b.xH)+'</div>';
if(b.t==='tog')return '<div class="etog"><div class="etogh"><span>▾</span>'+ti('x',b.x,'Título do recolhível','sum')+'</div><div class="etogb">'+listEd(b.kids||[],i+'.')+'<button class="tin ui" data-ed="into" data-i="'+i+'" data-into="'+i+'">+ Adicionar dentro <small>ou arraste um bloco para cá</small></button></div></div>';
if(b.t==='cols')return '<div class="cl">'+(b.cH||[]).map((c,j)=>rte(i,'c',c,j)).join('')+'</div>';
if(b.t==='pir')return pyramidEd(b,i);
return '<hr>'}

function listEd(list,pre){return list.map((b,k)=>{const p=pre+k;return '<div class="eb" data-i="'+p+'"><div class="gut ui"><button data-ed="plus" data-i="'+p+'" title="Adicionar bloco abaixo">+</button><button data-ed="grip" data-i="'+p+'" draggable="true" title="Arraste para mover, clique para opções">⠿</button></div>'+blockV(b,p)+'</div>'}).join('')}

function editV(p){const d=ui.D,tr=themeFor(p),home=p.id==='home';
let h=(tr.nocover?'':'<div class="cover" style="background:'+esc(grad(tr.cv||d.c))+'"></div>')+'<div class="pg ed'+(tr.nocover?' nc':'')+'">';
h+='<input class="etitle" data-f="t" value="'+esc(d.t)+'" placeholder="Sem título">'+propsV(p,d);
if(home)h+='<div class="ui">'+'<div class="pr"><span>Título dos personagens</span><div><input data-f="co" value="'+esc(d.co||'')+'" placeholder="Vazio"></div></div>'+pnEd()+'</div>';
else h+=listEd(d.bl,'')+'<button class="addline ui" data-ed="into" data-i="">+ Adicionar bloco <small>ou digite / numa linha vazia</small></button>'+tbar();
const kids=S.pages.filter(x=>x.p===p.id);
h+='<div class="kids ui">'+kids.map(x=>'<a href="#'+esc(x.id)+'">📄 '+esc(x.t||'Sem título')+'</a>').join('')+'<button data-act="add">+ Subpágina</button><button data-act="add" data-card="1">+ Card</button></div>';
return h+'</div>'}

function closeMenu(){const m=document.getElementById('pop');if(m)m.remove()}
function openMenu(anchor,items){closeMenu();const m=document.createElement('div');m.id='pop';m.className='ui';
items.forEach(it=>{if(typeof it==='string'){const s=document.createElement('small');s.textContent=it;m.append(s);return}
const b=document.createElement('button'),ic=document.createElement('i');ic.textContent=it[1];b.append(ic,it[0]);b.onclick=()=>{closeMenu();it[2]()};m.append(b)});
document.body.append(m);const r=anchor.getBoundingClientRect();
m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+'px';
m.style.top=Math.max(8,Math.min(r.bottom+4,innerHeight-m.offsetHeight-8))+'px';
m.addEventListener('keydown',e=>{const l=[...m.querySelectorAll('button')],i=l.indexOf(document.activeElement);
if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();l[(i+(e.key==='ArrowDown'?1:l.length-1))%l.length].focus()}else if(e.key==='Escape')closeMenu()});
m.querySelector('button').focus({preventScroll:true})}

function focusBlock(p){const e=root.querySelector('.eb[data-i="'+p+'"]');const f=e&&e.querySelector('.rte,input:not([type=file])');if(f)f.focus()}
function insert(pre,at,type,extra,replace){kidsOf(pre).splice(at,replace?1:0,{...nb(type),...extra});render();focusBlock(pre+at)}
const addMenu=(anchor,pre,at,replace)=>openMenu(anchor,['Blocos',...MENU.map(m=>[m[0],m[1],()=>insert(pre,at,m[2],m[3],replace)])]);

function plain(h){const d=new DOMParser().parseFromString(String(h||'').replace(/<\/(p|div|li|h2|h3)>|<br>/gi,'$&\n'),'text/html');return d.body.textContent.trim()}
function turn(p,type,extra){const [pre,i]=split(p),l=kidsOf(pre),b=l[i],kids=b.kids||[],txt=kids.filter(k=>k.t==='md'||k.t==='call'),rest=kids.filter(k=>!txt.includes(k));
const html=b.t==='md'||b.t==='call'?b.xH||'':b.t==='tog'?'<p>'+esc(b.x||'')+'</p>'+txt.map(k=>k.xH||'').join(''):'<p>'+esc(b.x||'')+'</p>';
const n={...nb(type),...extra};
if(type==='md'||type==='call')n.xH=html;
else if(type==='h')n.x=plain(html).replace(/\s*\n\s*/g,' ');
else{const [first,...r]=plain(html).split('\n'),body=r.join('\n').trim();n.x=first||'';n.kids=body?[{t:'md',x:'',xH:md(body)}]:[]}
l.splice(i,1,n,...rest);render()}

function moveTo(from,pre,idx){if(pre.startsWith(from+'.'))return;const tl=kidsOf(pre),[fp,fi]=split(from),fl=kidsOf(fp),b=fl[fi];if(fl===tl&&fi<idx)idx--;fl.splice(fi,1);tl.splice(Math.max(0,Math.min(idx,tl.length)),0,b);render()}
function toast(){let t=document.getElementById('toast');if(t)t.remove();t=document.createElement('div');t.id='toast';t.className='ui';t.textContent='Bloco excluído';
const b=document.createElement('button');b.textContent='Desfazer';const page=ui.D,gone=ui.trash;
b.onclick=()=>{t.remove();if(ui.D===page){gone.l.splice(gone.i,0,gone.b);render()}};t.append(b);document.body.append(t);setTimeout(()=>t.remove(),8000)}
function remove(p){const [pre,i]=split(p),l=kidsOf(pre);ui.trash={l,i,b:l.splice(i,1)[0]};render();toast()}

function blockMenu(anchor,p){const [pre,i]=split(p),l=kidsOf(pre),b=l[i],items=[];
if(TURN.includes(b.t)){items.push('Transformar em');MENU.filter(m=>TURN.includes(m[2])&&!(m[2]===b.t&&(b.t!=='h'||m[3].l===b.l))).forEach(m=>items.push([m[0],m[1],()=>turn(p,m[2],m[3])]))}
if(b.t==='call'){items.push('Cor do destaque');[['Azul','0'],['Amarelo','1'],['Vermelho','2'],['Neutro','3']].forEach(c=>items.push([c[0],'●',()=>{b.v=c[1];render()}]))}
if(b.t==='cols'){items.push('Colunas');const n=(b.cH||[]).length;
if(n<4)items.push(['Adicionar coluna','+',()=>{b.cH.push('');b.c.push('');render()}]);
if(n>1)items.push(['Remover última coluna','−',()=>{b.cH.pop();b.c.pop();render()}])}
items.push('Bloco');
if(i>0)items.push(['Mover para cima','↑',()=>moveTo(p,pre,i-1)]);
if(i<l.length-1)items.push(['Mover para baixo','↓',()=>moveTo(p,pre,i+2)]);
if(i>0&&l[i-1].t==='tog')items.push(['Pôr no recolhível acima','↳',()=>{const t=pre+(i-1)+'.';moveTo(p,t,kidsOf(t).length)}]);
if(pre){const [pp,pi]=split(pre.slice(0,-1));items.push(['Tirar do recolhível','↰',()=>moveTo(p,pp,pi+1)])}
items.push(['Duplicar','⧉',()=>{l.splice(i+1,0,structuredClone(b));render()}],['Excluir','🗑',()=>remove(p)]);
openMenu(anchor,items)}

root.addEventListener('click',e=>{const a=e.target.closest('[data-ed]');if(!a||!ui.D)return;const i=a.dataset.i,k=a.dataset.ed;
if(k==='plus'){const [pre,n]=split(i);addMenu(a,pre,n+1)}else if(k==='into'){const pre=i===''?'':i+'.';addMenu(a,pre,kidsOf(pre).length)}else if(k==='grip')blockMenu(a,i);else if(k==='swap'){blk(i).x='';render()}});
document.addEventListener('mousedown',e=>{if(!e.target.closest('#pop'))closeMenu()});
addEventListener('hashchange',()=>{closeMenu();const t=document.getElementById('toast');if(t)t.remove()});

root.addEventListener('keydown',e=>{if(e.key!=='/'||!ui.D)return;const eb=e.target.closest('.eb');if(!eb)return;const p=eb.dataset.i,b=blk(p),[pre,i]=split(p);
const r=e.target.closest('.rte');
if(r){const s=getSelection();if(!s.isCollapsed)return;let n=s.anchorNode;
while(n&&n!==r&&!(n.nodeType===1&&/^(P|DIV|LI|H2|H3)$/.test(n.tagName)))n=n.parentNode;
const line=n&&n!==r?n:r;if(line.textContent.trim())return;
e.preventDefault();const rep=b.t==='md'&&!r.textContent.trim();addMenu(line,pre,rep?i:i+1,rep)}
else if(b.t==='h'&&!e.target.value){e.preventDefault();addMenu(e.target,pre,i,true)}});

root.addEventListener('input',e=>{if(e.target.type!=='range'||e.target.dataset.bf!=='w')return;const f=e.target.closest('figure'),v=e.target.value;f.classList.toggle('sized',v<100);f.style.width=v<100?v+'%':'';e.target.nextElementSibling.textContent=v+'%'});

root.addEventListener('change',e=>{if(!ui.D)return;
const al=e.target.dataset.allow;
if(al){const s=new Set(ui.D.allow||[]);e.target.checked?s.add(al):s.delete(al);ui.D.allow=[...s]}
else if(e.target.dataset.f==='vis')render();
else if(e.target.dataset.bf==='x'&&blk(e.target.dataset.bi).t==='img'&&okimg(e.target.value))render()});

root.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.keep;if(!k)return;
if(k==='props')ui.props=e.target.open;else e.target.open?ui.openPn.add(k):ui.openPn.delete(k)},true);

let from=null;
const over=e=>{if(from===null||!e.target.closest)return null;const into=e.target.closest('[data-into]');if(into&&into.dataset.into!==from&&!into.dataset.into.startsWith(from+'.'))return into;const el=e.target.closest('.eb');return el&&el.dataset.i!==from&&!el.dataset.i.startsWith(from+'.')?el:null};
const unmark=()=>root.querySelectorAll('.before,.after,.over').forEach(x=>x.classList.remove('before','after','over'));
const below=(e,el)=>{const r=el.getBoundingClientRect();return e.clientY>r.top+r.height/2};
root.addEventListener('dragstart',e=>{const g=e.target.closest&&e.target.closest('[data-ed="grip"]');if(!g)return;from=g.dataset.i;e.dataTransfer.setData('text/plain','');e.dataTransfer.effectAllowed='move';e.dataTransfer.setDragImage(g.closest('.eb'),0,0)});
root.addEventListener('dragover',e=>{const el=over(e);if(!el)return;e.preventDefault();unmark();el.classList.add(el.dataset.into!==undefined?'over':below(e,el)?'after':'before')});
root.addEventListener('drop',e=>{const el=over(e);if(!el)return;e.preventDefault();const f=from;from=null;unmark();if(el.dataset.into!==undefined){const t=el.dataset.into+'.';moveTo(f,t,kidsOf(t).length);return}const [pre,i]=split(el.dataset.i);moveTo(f,pre,i+(below(e,el)?1:0))});
root.addEventListener('dragend',()=>{from=null;unmark()});

document.addEventListener('selectionchange',()=>{const t=root.querySelector('.tb');if(!t||t.contains(document.activeElement))return;
const s=getSelection(),n=s.anchorNode,el=n&&(n.nodeType===1?n:n.parentElement);
if(s.isCollapsed||!el||!el.closest('.rte')){t.classList.remove('on');return}
const r=s.getRangeAt(0).getBoundingClientRect();t.classList.add('on');
t.style.left=Math.max(8,Math.min(r.left,innerWidth-t.offsetWidth-8))+'px';
t.style.top=(r.top-t.offsetHeight-8>60?r.top-t.offsetHeight-8:r.bottom+8)+'px'});
addEventListener('scroll',()=>{const t=root.querySelector('.tb');if(t)t.classList.remove('on');closeMenu()},{passive:true});

export {editV,closeMenu};
