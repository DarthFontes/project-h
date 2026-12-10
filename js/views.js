import {S,pg,isMod,esc,grad,okimg,bgs,KT,root} from './core.js';
import {ui} from './state.js';
import {syncPhone} from './phone.js';
import {mountBoard} from './board.js';
import {homeV} from './home.js';
import {editV} from './editor.js';
import {themeFor,applyTheme,drawer} from './themes.js';
import {md} from './richtext.js';
import {blV} from './blocks.js';

function tree(pid){const k=S.pages.filter(x=>{const top=!x.p||!pg(x.p);return (pid?x.p===pid:top)&&(ui.allp||top||ui.vset.has(x.id))});return k.length?'<ul>'+k.map(x=>'<li><a href="#'+x.id+'"'+(isMod()&&x.id!=='home'?' draggable="true"':'')+' data-id="'+x.id+'" class="'+(x.id===ui.cur?'on':'')+'">'+esc(x.t)+'</a>'+tree(x.id)+'</li>').join('')+'</ul>':''}
const say=t=>{ui.msg=t;render()};
function loginV(){const f='<div class="row"><input id="ln" placeholder="Nome de usuário" autocapitalize="none"><input id="lp" type="password" placeholder="Senha'+(ui.rm?' (mín. 6)':'')+'"></div>';
return ui.rm?'<h1>Criar conta</h1><p class="hint">Escolha um nome de usuário e uma senha.</p>'+f+'<div class="row"><button data-act="reg">Criar conta</button><button data-act="rmode">Já tenho conta</button></div>':'<h1>Entrar</h1>'+f+'<div class="row"><button data-act="login">Entrar</button><button data-act="rmode">Criar conta</button></div>'}
function contaV(){const T=isMod()?[['jog','Jogadores'],['cfg','Perfil'],['git','Imagens']]:[['meu','Anotações'],['cfg','Perfil']];if(!T.some(t=>t[0]===ui.tab))ui.tab=T[0][0];
let h='<h1>'+esc(ui.prof.display||ui.me.username)+'</h1><div class="row">'+T.map(t=>'<button data-act="tab" data-t="'+t[0]+'"'+(ui.tab===t[0]?' disabled':'')+'>'+t[1]+'</button>').join('')+'<button data-act="logout">Sair</button></div>';
if(ui.tab==='meu')return h+'<div class="box"><textarea id="nt" rows="12">'+esc(ui.draft??ui.prof.notes??'')+'</textarea><div class="row"><button data-act="savenote">Salvar anotações</button></div></div>';
if(ui.tab==='cfg')return h+'<div class="box"><h3>Nome de exibição</h3><div class="row"><input id="dn" value="'+esc(ui.prof.display||'')+'" placeholder="'+esc(ui.me.username)+'"><button data-act="savedn">Salvar</button></div><h3>Trocar senha</h3><div class="row"><input id="cp" type="password" placeholder="Senha atual"><input id="np2" type="password" placeholder="Nova senha (mín. 6)"><button data-act="chpw">Trocar</button></div></div>';
if(ui.tab==='git'){const g=JSON.parse(localStorage.getItem('gh')||'{}');return h+'<div class="box"><p class="hint">Para enviar imagens ao GitHub. Fica guardado só neste aparelho. Use um token com acesso apenas a este repositório (permissão Contents: leitura e escrita).</p><div class="row"><input id="gr" placeholder="usuario/repositorio" value="'+esc(g.repo||'')+'"><input id="gb" placeholder="branch (main)" value="'+esc(g.branch||'')+'"></div><div class="row"><input id="gt" type="password" placeholder="Token" value="'+esc(g.token||'')+'"><button data-act="savegh">Salvar</button></div></div>'}
h+='<p class="hint">Esqueceu a senha de um jogador? Apague o usuário em Authentication no console do Firebase e crie de novo aqui. As anotações ficam, mas páginas restritas precisam ser liberadas outra vez. Qualquer pessoa pode se cadastrar com um nome livre, então recrie logo em seguida.</p>';
h+=ui.acc.filter(a=>!a.deleted).map(a=>'<div class="box"><b>'+esc(a.username)+'</b> <span class="hint">'+esc(a.role)+'</span>'+(a.role==='mod'?'':' <button data-act="accrole" data-id="'+a.id+'" data-r="'+(a.role==='blocked'?'player">Restaurar acesso':'blocked">Remover acesso')+'</button> <button data-act="accdel" data-id="'+a.id+'">Excluir perfil</button>')+'</div>').join('');
return h+'<div class="box"><h3>Novo jogador</h3><div class="row"><input id="nu" placeholder="Nome de usuário" autocapitalize="none"><input id="npw" type="password" placeholder="Senha (mín. 6)"><button data-act="mk">Criar</button></div></div>'}
function boxed(p){const groups=[];p.bl.forEach(b=>{const free=b.t==='pir',last=groups[groups.length-1];if(!free&&last&&!last.free)last.bl.push(b);else groups.push({free,bl:[b]})});
return groups.map(g=>g.free?blV(g):'<div class="box">'+blV(g)+'</div>').join('')}
function pageV(p){if(ui.edit&&ui.D&&ui.D.id===p.id)return editV(p);if(p.id==='home')return homeV(p);const kids=S.pages.filter(x=>x.p===p.id);
const tr=themeFor(p);let h=(tr.nocover?'':'<div class="cover" style="background:'+grad(tr.cv||p.c)+'"></div>')+'<div class="pg'+(tr.nocover?' nc':'')+'">';
h+='<h1>'+esc(p.t)+'</h1>'+(okimg(p.img)?'<img src="'+esc(p.img)+'" alt="" class="pic">':'')+(Array.isArray(p.bl)?boxed(p):'<div class="box">'+md(p.b||'')+'</div>');
if(kids.length)h+=(p.ck||kids.some(x=>x.k||x.img))?'<div class="cards">'+kids.map(x=>'<a class="cd" href="#'+x.id+'"><div class="ci" style="'+esc(bgs(x))+'"></div><b>'+esc(x.t)+(KT[x.k]?'<i class="tag">'+KT[x.k]+'</i>':'')+'</b>'+(x.d?'<span>'+esc(x.d)+'</span>':'')+'</a>').join('')+'</div>':'<div class="subs">'+kids.map(x=>'<a href="#'+x.id+'">'+esc(x.t)+'</a>').join('')+'</div>';
return h+'</div>'}
function render(){ui.ae=null;ui.sv=null;ui.arm='';if((ui.cur==='conta'||ui.cur==='quadro')&&!ui.me)ui.cur='entrar';if(ui.cur==='entrar'&&ui.me)ui.cur='conta';
const sp=ui.cur==='entrar'||ui.cur==='conta'||ui.cur==='quadro';let p=pg(ui.cur);if(!sp&&!p){ui.cur='home';p=pg('home')}applyTheme(themeFor(sp?pg('home'):p));ui.vset=new Set();if(!ui.allp){for(let n=pg(ui.cur);n;n=pg(n.p))ui.vset.add(n.id);S.pages.filter(x=>x.p===ui.cur).forEach(x=>ui.vset.add(x.id))}
let h='<div class="top"><button id="mb" data-act="menu">Menu</button><span class="crumbs bn">'+(sp?(ui.cur==='conta'?'Conta':ui.cur==='quadro'?'Quadro':'Entrar'):esc(p?p.t:''))+'</span><span class="sp"></span><span class="hint">'+esc(ui.msg)+'</span>';ui.msg='';
if(ui.edit&&ui.D&&!sp)h+='<span class="hint" id="save">'+esc(ui.saveState)+'</span>';
if(isMod()&&!sp&&p)h+='<button data-act="edit">'+(ui.edit?'Concluir':'Editar')+'</button>'+(ui.edit?'<button data-act="draw">Aparência</button>':'');
if(ui.me)h+='<button data-act="board">Quadro</button>';
h+='<button data-act="prof">'+(ui.me?esc(ui.prof.display||ui.me.username):'Entrar')+'</button></div><div class="wrap'+(ui.hs?' nosd':'')+'"><aside id="sd" class="'+(ui.side?'open':'')+'"><label class="tg"><input type="checkbox" data-act="allp"'+(ui.allp?' checked':'')+' style="width:auto"> Mostrar todas as páginas</label>'+tree('')+'</aside><main>';
h+=ui.cur==='quadro'?'<div id="board"></div>':sp?'<div class="cover" style="background:'+grad('#e8202a,#e9b44c')+'"></div><div class="pg">'+(ui.cur==='entrar'?loginV():contaV())+'</div>':(p?pageV(p):'<div class="pg"><p>Carregando…</p></div>');
const dy=(document.querySelector('.dw')||{}).scrollTop||0;root.innerHTML=h+'</main></div>'+(ui.dr&&ui.edit&&ui.D&&!sp?drawer():'');if(dy&&document.querySelector('.dw'))document.querySelector('.dw').scrollTop=dy;document.title=(pg('home')||{t:'Mesa'}).t;if(ui.cur==='quadro')mountBoard(document.getElementById('board'));syncPhone()}

export {tree,say,loginV,contaV,pageV,render};
