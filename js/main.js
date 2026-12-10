import {onAuthStateChanged,signInWithEmailAndPassword,signOut,reauthenticateWithCredential,EmailAuthProvider,updatePassword,getAuth,createUserWithEmailAndPassword} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {auth,S,isMod,pg,db,root,grad,sibs,mail,V,isDesc} from './core.js';
import {ui,blk} from './state.js';
import './lightbox.js';
import {flushBoard,boardUnsaved} from './board.js';
import {loadMe,load,missing,up,register,place,drop,removeProfile} from './data.js';
import {flush,unsaved,pending} from './autosave.js';
import {closeMenu} from './editor.js';
import './picker.js';
import {setDoc,doc,updateDoc} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {render,say} from './views.js';
import {cd} from './blocks.js';
import {syncRte,run} from './richtext.js';
import {applyTheme,themeFor} from './themes.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {firebaseConfig} from '../config.js';

onAuthStateChanged(auth,async u=>{if(ui.rg)return;try{await loadMe(u)}catch(e){ui.me=null}let ok=true;try{await load()}catch(e){ok=false;S.pages=[];ui.msg='Falha ao carregar as páginas. Recarregue o site.'}
try{if(ok&&isMod()&&!pg('home')&&await missing('home')){await setDoc(doc(db,'pages','home'),{t:'Project H.E.R.O.',b:'Bem-vindos à mesa!',p:'',o:0,vis:'public',c:'#e8202a,#e9b44c'});await load()}
if(ok&&isMod()&&!pg('jogo')&&localStorage.getItem('jogoMade')!=='1'&&await missing('jogo')){await setDoc(doc(db,'pages','jogo'),{t:'Jogo',b:'',p:'home',o:900,vis:'restrict',allow:[],c:'#232526,#6b6b6b',d:'Mesa de jogo (somente moderador).',k:'',ck:'',bl:[{t:'call',x:'',xH:'<p>Página do jogo. Por enquanto só o moderador acessa.</p>',v:'1'}]});localStorage.setItem('jogoMade','1');await load()}}catch(e){}
const wanted=location.hash.slice(1);ui.cur=wanted||'home';
if(!ui.me&&wanted&&!['entrar','conta','quadro','home'].includes(wanted)&&!pg(wanted))ui.wanted=wanted;
render()});
function openD(){ui.D=ui.edit&&pg(ui.cur)?cd(pg(ui.cur)):null;ui.snap=ui.D?JSON.stringify(ui.D):'';ui.saveState='';ui.trash=null}
function go(){const next=location.hash.slice(1)||'home';flush();closeMenu();const same=ui.D&&ui.D.id===next;ui.cur=next;ui.side=false;if(!same)openD();render();scrollTo(0,0)}
addEventListener('hashchange',go);
addEventListener('beforeunload',e=>{flush();flushBoard();if(unsaved()||boardUnsaved()||ui.draft!==null)e.preventDefault()});
root.addEventListener('input',e=>{if(e.target.id==='nt'){ui.draft=e.target.value;return}const rt=e.target.closest&&e.target.closest('.rte');if(rt){syncRte(rt);return}
const pi=e.target.dataset.pi;if(pi!==undefined&&ui.D){const x=ui.D.pn[+pi],f=e.target.dataset.pf,j=e.target.dataset.bj;
if(j!==undefined)x.bt[+j][f]=e.target.value;else if(f==='c1'||f==='c2'){const a=(x.c||'#1b5fd6,#6dd5fa').split(',');a[f==='c1'?0:1]=e.target.value;x.c=a.join(',')}else x[f]=e.target.value;return}
const bi=e.target.dataset.bi;if(bi!==undefined&&ui.D){const b=blk(bi),c=e.target.dataset.ci;if(c!==undefined)b.c[+c]=e.target.value;else b[e.target.dataset.bf]=e.target.value;return}
const k=e.target.dataset.th;if(k&&ui.D){ui.D.th=ui.D.th||{};const v=e.target.type==='checkbox'?e.target.checked:e.target.value;if(v===''||(v===false&&k!=='dots'))delete ui.D.th[k];else ui.D.th[k]=v;applyTheme(themeFor(pg(ui.cur)));return}
const f=e.target.dataset.f;if(!f||!ui.D)return;
if(f==='c1'||f==='c2'){const a=(ui.D.c||'#333,#555').split(',');a[f==='c1'?0:1]=e.target.value;ui.D.c=a.join(',');root.querySelector('.cover').style.background=grad(ui.D.c)}
else ui.D[f]=e.target.value});
root.addEventListener('change',async e=>{const pu=e.target.dataset.pup,ub=e.target.dataset.up,ci=e.target.id==='cimg',bi=e.target.id==='bimg';const T=ui.D,B=T&&ub!==undefined?blk(ub):null,N=T&&pu!==undefined?T.pn[+pu]:null;if((!ci&&!bi&&ub===undefined&&pu===undefined)||!e.target.files[0]||!ui.D)return;say('Enviando imagem…');
try{const n=await up(e.target.files[0]);if(T!==ui.D){say('A página mudou durante o envio; a imagem não foi aplicada.');return}if(N)N.img=n;else if(B)B.x=n;else if(bi){ui.D.th=ui.D.th||{};ui.D.th.bi=n}else if(ci)ui.D.img=n;say('Imagem enviada. No site ela aparece em cerca de 1 minuto.')}catch(x){say(x===1?'Formato não suportado. Use PNG, JPG, WEBP ou GIF.':x===2?'Imagem grande demais (máximo 20 MB).':'Falha no envio. Configure o GitHub em Conta > Imagens.')}});
root.addEventListener('click',async e=>{const a=e.target.closest('[data-act]');if(!a)return;const k=a.dataset.act;
try{
if(k==='menu'){if(matchMedia('(max-width:800px)').matches){ui.side=!ui.side;document.getElementById('sd').classList.toggle('open',ui.side)}else{ui.hs=!ui.hs;localStorage.setItem('hs',ui.hs?'1':'0');render()}}
else if(k==='seed'){const R=[['sinopse','Synopsis','#1b5fd6,#6dd5fa','A campanha em poucas linhas.',''],['perguntas','The questions of the fucking world','#e8202a,#8a1c1c','O que o mundo ainda não respondeu.',''],['herois','Heróis','#11998e,#38ef7d','Você e seus colegas de merda.','hero'],['npcs','NPCs','#41295a,#e8202a','Quem mais está nessa história.','npc'],['lore','Infos extras','#232526,#6b6b6b','Lore, regras da casa e curiosidades.','lore'],['tales','Tales of Project H','#f12711,#f5af19','Registro das sessões.','']];
await Promise.all(R.map((r,i)=>setDoc(doc(db,'pages',r[0]),{t:r[1],b:'',p:'home',o:i+1,vis:'public',c:r[2],d:r[3],ck:r[4]})));await load();render()}
else if(k==='draw'){ui.dr=!ui.dr;render()}
else if(k==='rmode'){ui.rm=!ui.rm;render()}
else if(k==='reg')await register();
else if(k==='accdel'){const id=a.dataset.id;if(ui.arm!=='acc:'+id){ui.arm='acc:'+id;a.textContent='Confirmar? Não dá para desfazer';return}ui.arm='';a.disabled=true;await removeProfile(id);say('Perfil excluído')}
else if(k==='accrole'){const r=a.dataset.r;await updateDoc(doc(db,'accounts',a.dataset.id),{role:r});ui.acc=ui.acc.map(x=>x.id===a.dataset.id?{...x,role:r}:x);say(r==='blocked'?'Acesso removido':'Acesso restaurado')}
else if(k==='allp'){ui.allp=!ui.allp;localStorage.setItem('allp',ui.allp?'1':'0');render()}
else if(k==='hpadd'){ui.D.pn.push({id:'n'+Date.now().toString(36),t:'Novo painel',l:'',u:'',d:'',w:'6',s:'a',ht:'m',c:'#1b5fd6,#6dd5fa',img:'',bt:[]});render()}
else if(k==='hpdel'){ui.D.pn.splice(+a.dataset.i,1);render()}
else if(k==='hpmv'){const i=+a.dataset.i,j=i+ +a.dataset.d;if(j>=0&&j<ui.D.pn.length){[ui.D.pn[i],ui.D.pn[j]]=[ui.D.pn[j],ui.D.pn[i]];render()}}
else if(k==='hbadd'){(ui.D.pn[+a.dataset.i].bt=ui.D.pn[+a.dataset.i].bt||[]).push({t:'Botão',l:'',u:'',d:''});render()}
else if(k==='hbdel'){ui.D.pn[+a.dataset.i].bt.splice(+a.dataset.j,1);render()}
else if(k==='pmv'){const p=pg(ui.cur),par=p.p||'',j=sibs(par).findIndex(x=>x.id===p.id)+ +a.dataset.d;if(j<0||j>=sibs(par).length)return;await place(p.id,par,j);await load();render()}
else if(k==='thp'||k==='thw'){const key=k==='thp'?'p':'w';ui.D.th=ui.D.th||{};if(a.dataset.v)ui.D.th[key]=a.dataset.v;else delete ui.D.th[key];render()}
else if(k==='thclr'){if(ui.D.th)delete ui.D.th[a.dataset.k];render()}
else if(k==='threset'){ui.D.th={};render()}
else if(k==='board')location.hash='quadro';
else if(k==='prof')location.hash=ui.me?'conta':'entrar';
else if(k==='edit'){flush();closeMenu();ui.edit=!ui.edit;openD();render()}
else if(k==='tab'){ui.tab=a.dataset.t;render()}
else if(k==='login'){try{await signInWithEmailAndPassword(auth,mail(V('ln')),V('lp'));location.hash=ui.wanted||'conta';ui.wanted=''}catch(x){say('Usuário ou senha incorretos')}}
else if(k==='logout'){await flush();await flushBoard();await signOut(auth);ui.edit=false;ui.D=null;location.hash='home'}
else if(k==='add'){await flush();const id='p'+Date.now().toString(36);await setDoc(doc(db,'pages',id),{t:a.dataset.card?'Novo card':'Nova página',b:'',p:ui.cur,o:Date.now(),vis:'public',c:'#1b5fd6,#6dd5fa',k:a.dataset.card?(pg(ui.cur).ck||''):''});await load();ui.D=null;location.hash=id}
else if(k==='del'){if(ui.arm!==ui.cur){ui.arm=ui.cur;a.textContent='Confirmar exclusão?';return}ui.arm='';const par=pg(ui.cur).p;await flush();const gone=ui.cur;ui.D=null;await drop(gone);pending.delete(gone);await load();location.hash=par||'home'}
else if(k==='savenote'){ui.prof={...ui.prof,notes:V('nt')};await setDoc(doc(db,'players',ui.me.username),ui.prof);ui.draft=null;say('Salvo')}
else if(k==='savedn'){ui.prof={...ui.prof,display:V('dn').trim()};await setDoc(doc(db,'players',ui.me.username),ui.prof);say('Salvo')}
else if(k==='chpw'){const u=auth.currentUser;await reauthenticateWithCredential(u,EmailAuthProvider.credential(mail(ui.me.username),V('cp')));await updatePassword(u,V('np2'));say('Senha trocada')}
else if(k==='mk'){const n=V('nu').trim().toLowerCase().replace(/[^a-z0-9._-]/g,''),p=V('npw');if(!n||p.length<6){say('Informe nome e senha (mín. 6)');return}
const sa=getAuth(initializeApp(firebaseConfig,'sec'+Date.now())),c=await createUserWithEmailAndPassword(sa,mail(n),p);await setDoc(doc(db,'accounts',c.user.uid),{username:n,role:'player'});await signOut(sa);await loadMe(auth.currentUser);say('Jogador criado')}
else if(k==='savegh'){localStorage.setItem('gh',JSON.stringify({repo:V('gr').trim(),branch:V('gb').trim(),token:V('gt').trim()}));say('Salvo neste aparelho')}
}catch(x){say('Não foi possível concluir a ação')}});
document.addEventListener('selectionchange',()=>{const s=getSelection();if(!s.rangeCount)return;const n=s.anchorNode,el=n&&(n.nodeType===1?n:n.parentElement),r=el&&el.closest&&el.closest('.rte');if(r){ui.ae=r;ui.sv=s.getRangeAt(0).cloneRange()}});
root.addEventListener('paste',e=>{const r=e.target.closest&&e.target.closest('.rte');if(!r)return;e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text/plain'))});
root.addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('.tb button'))e.preventDefault()});
root.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cmd]');if(b)run(b.dataset.cmd,b.dataset.v)});
root.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.tsel;if(k&&e.target.value){run(k,e.target.value);e.target.value=''}});
root.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.tcol;if(k)run(k,e.target.value)});
let dg=null;
const zone=(e,a)=>{const r=a.getBoundingClientRect(),y=(e.clientY-r.top)/r.height;return a.dataset.id==='home'?'i':y<.28?'b':y>.72?'a':'i'};
const clr=()=>root.querySelectorAll('.dz').forEach(x=>x.classList.remove('dz','dz-b','dz-a','dz-i'));
root.addEventListener('dragstart',e=>{const a=e.target.closest&&e.target.closest('a[data-id]');if(a&&isMod()){dg=a.dataset.id;e.dataTransfer.setData('text/plain',dg);e.dataTransfer.effectAllowed='move'}});
root.addEventListener('dragover',e=>{const a=e.target.closest&&e.target.closest('a[data-id]');if(!a||!dg)return;e.preventDefault();clr();a.classList.add('dz','dz-'+zone(e,a))});
root.addEventListener('dragend',()=>{dg=null;clr()});
root.addEventListener('drop',async e=>{const a=e.target.closest&&e.target.closest('a[data-id]');if(!a||!dg)return;e.preventDefault();const id=dg,t=a.dataset.id,z=zone(e,a);dg=null;clr();
if(id===t||isDesc(t,id))return;let par,idx;if(z==='i'){par=t;idx=sibs(t).length}else{par=pg(t).p||'';idx=sibs(par).filter(x=>x.id!==id).findIndex(x=>x.id===t)+(z==='a'?1:0)}
try{await place(id,par,idx);await load();render()}catch(x){say('Não foi possível mover a página')}});
root.addEventListener('mouseover',e=>{const a=e.target.closest('[data-d]'),t=document.getElementById('hdt');if(a&&t){t.textContent=a.dataset.t;document.getElementById('hdp').textContent=a.dataset.d}});
go();
