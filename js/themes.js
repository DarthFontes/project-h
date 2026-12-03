import {ui} from './state.js';
import {pg,okc,okimg,esc} from './core.js';

const FH={bangers:'Bangers,Impact,"Arial Narrow",sans-serif',comic:'"Comic Neue","Comic Sans MS",system-ui,sans-serif',inter:'Inter,system-ui,sans-serif',lora:'Lora,Georgia,serif',mono:'"Space Mono",ui-monospace,monospace',typew:'"Special Elite","Courier New",monospace',orb:'Orbitron,"Segoe UI",sans-serif',cinz:'Cinzel,Georgia,serif',medv:'MedievalSharp,Georgia,serif',fell:'"IM Fell English",Georgia,serif'};
const WD={s:'620px',m:'980px',l:'1300px',f:'100%'};
const PRE={auto:{n:'Automático (claro/escuro do aparelho)',st:'hq',v:null},
'hq-papel':{n:'HQ papel',st:'hq',v:{'--bg':'#fff1c9','--fg':'#141414','--card':'#ffffff','--ink':'#141414','--sh':'#141414','--y':'#e9b44c','--r':'#e8202a','--b':'#1b5fd6','--dot':'rgba(0,0,0,.13)','--tc':'#141414','--hf':FH.bangers,'--bf':FH.comic}},
'hq-noite':{n:'HQ noite',st:'hq',v:{'--bg':'#0e1633','--fg':'#f4f4f4','--card':'#1a2757','--ink':'#000000','--sh':'#e9b44c','--y':'#e9b44c','--r':'#e8202a','--b':'#1b5fd6','--dot':'rgba(255,255,255,.07)','--tc':'#141414','--hf':FH.bangers,'--bf':FH.comic}},
'notion-claro':{n:'Minimalista claro (estilo Notion)',st:'flat',v:{'--bg':'#ffffff','--fg':'#37352f','--card':'#ffffff','--ink':'#e3e2e0','--sh':'transparent','--y':'#f7f6f3','--r':'#eb5757','--b':'#2383e2','--dot':'transparent','--tc':'#37352f','--hf':FH.inter,'--bf':FH.inter}},
'notion-escuro':{n:'Minimalista escuro',st:'flat',v:{'--bg':'#191919','--fg':'#ececec','--card':'#202020','--ink':'#373737','--sh':'transparent','--y':'#202020','--r':'#eb5757','--b':'#529cf5','--dot':'transparent','--tc':'#ececec','--hf':FH.inter,'--bf':FH.inter}},
'noir':{n:'Noir',st:'hq',v:{'--bg':'#121212','--fg':'#e6e6e6','--card':'#1d1d1d','--ink':'#000000','--sh':'#7a0c18','--y':'#c9a227','--r':'#d11a2a','--b':'#6b7a8f','--dot':'rgba(255,255,255,.04)','--tc':'#141414','--hf':FH.lora,'--bf':FH.lora}},
'vitral':{n:'Vitral de igreja',st:'flat',v:{'--bg':'#12111a','--fg':'#e9e2d0','--card':'#1b1924','--ink':'#6f5d36','--sh':'transparent','--y':'#211d2b','--r':'#d8b565','--b':'#9db4dc','--dot':'transparent','--tc':'#e9d9ac','--hf':FH.cinz,'--bf':FH.lora,'--bi':'radial-gradient(60% 55% at 12% 0%,rgba(46,82,160,.28),transparent 70%),radial-gradient(50% 50% at 90% 8%,rgba(140,34,56,.24),transparent 70%),radial-gradient(70% 50% at 55% 108%,rgba(190,140,50,.14),transparent 70%)'}},
'pergaminho':{n:'Pergaminho medieval',st:'hq',v:{'--bg':'#e8d7a8','--fg':'#3b2a14','--card':'#f4e8c4','--ink':'#5a3d1e','--sh':'#a68b5b','--y':'#c19a4a','--r':'#8b1e1e','--b':'#5a3d1e','--dot':'rgba(90,60,20,.10)','--tc':'#2b1a08','--hf':FH.medv,'--bf':FH.fell,'--bi':'radial-gradient(ellipse at center,rgba(255,244,214,0) 40%,rgba(120,80,30,.35) 100%)'}},
'terminal':{n:'Terminal retrô (verde)',st:'flat',v:{'--bg':'#020b05','--fg':'#7dff9a','--card':'#06150b','--ink':'#1f6b35','--sh':'transparent','--y':'#06150b','--r':'#b5ff5e','--b':'#1f6b35','--dot':'transparent','--tc':'#7dff9a','--hf':FH.mono,'--bf':FH.mono,'--bi':'repeating-linear-gradient(0deg,rgba(125,255,154,.05) 0 1px,transparent 1px 3px)'}},
'manga':{n:'Mangá preto e branco',st:'hq',v:{'--bg':'#f2f2f2','--fg':'#111111','--card':'#ffffff','--ink':'#111111','--sh':'#111111','--y':'#ffffff','--r':'#d00000','--b':'#111111','--dot':'rgba(0,0,0,.18)','--tc':'#111111','--hf':FH.bangers,'--bf':FH.comic}},
'synthwave':{n:'Synthwave',st:'hq',v:{'--bg':'#14052e','--fg':'#f6e9ff','--card':'#241047','--ink':'#ff2bd6','--sh':'#00e5ff','--y':'#ff4fc3','--r':'#00e5ff','--b':'#7c4dff','--dot':'rgba(255,43,214,.10)','--tc':'#1a0533','--hf':FH.mono,'--bf':FH.inter,'--bi':'linear-gradient(180deg,#14052e 0%,#2b0a5a 55%,#5a0f6e 100%)'}},
'arquivo':{n:'Sala de arquivos',st:'hq',v:{'--bg':'#cfc5a8','--fg':'#2b2a26','--card':'#efe6cc','--ink':'#3d3a33','--sh':'#8a8372','--y':'#b9a77a','--r':'#a3201f','--b':'#4a5a4f','--dot':'rgba(60,50,30,.12)','--tc':'#2b2a26','--hf':FH.typew,'--bf':FH.lora}},
'gov-sci':{n:'Sistema de governo sci-fi',st:'flat',v:{'--bg':'#07131c','--fg':'#d7f3ff','--card':'#0d2230','--ink':'#1f7a99','--sh':'transparent','--y':'#0d2230','--r':'#ffb000','--b':'#1f7a99','--dot':'transparent','--tc':'#7fe9ff','--hf':FH.orb,'--bf':FH.inter,'--bi':'repeating-linear-gradient(0deg,rgba(43,212,255,.05) 0 1px,transparent 1px 3px)'}},
'neon':{n:'Neon',st:'hq',v:{'--bg':'#0a0014','--fg':'#f0e6ff','--card':'#1a0030','--ink':'#00e5ff','--sh':'#ff2bd6','--y':'#00e5ff','--r':'#ff2bd6','--b':'#7c4dff','--dot':'rgba(0,229,255,.08)','--tc':'#0a0014','--hf':FH.mono,'--bf':FH.mono}}};
const DEF_TH={sinopse:{p:'hq-papel',inh:1,cv:'#e8202a,#e9b44c'},perguntas:{p:'synthwave',w:'l',inh:1,cv:'#ff2bd6,#3a0ca3'},tales:{p:'arquivo',inh:1,cv:'#6b4f2a,#c8a96a'},herois:{p:'gov-sci',inh:1,cv:'#06283d,#1b8aa8'},npcs:{p:'gov-sci',inh:1,cv:'#0b2f2a,#1b8a7a'}};
const thOf=n=>(ui.edit&&ui.D&&ui.D.id===n.id)?ui.D.th:n.th;
function themeFor(p){const ch=[];for(let n=p;n;n=pg(n.p))ch.unshift(n);const m={};ch.forEach(n=>{[DEF_TH[n.id],thOf(n)].forEach(t=>{if(t&&(n.id===p.id||t.inh))Object.assign(m,t)})});return m}
function applyTheme(t){t=t||{};const R=document.documentElement,st=R.style;['--bg','--fg','--card','--ink','--sh','--y','--r','--b','--dot','--hf','--bf','--tc','--bi','--w'].forEach(k=>st.removeProperty(k));
const b=PRE[t.p];if(b&&b.v)Object.keys(b.v).forEach(k=>st.setProperty(k,b.v[k]));R.dataset.st=b?b.st:'hq';R.dataset.p=b?t.p:'';
if(okc(t.bg))st.setProperty('--bg',t.bg);if(okc(t.fg))st.setProperty('--fg',t.fg);if(okc(t.ac))st.setProperty('--r',t.ac);
if(FH[t.hf])st.setProperty('--hf',FH[t.hf]);if(FH[t.bf])st.setProperty('--bf',FH[t.bf]);if(t.dots===false)st.setProperty('--dot','transparent');
if(okimg(t.bi))st.setProperty('--bi','url('+new URL(t.bi,document.baseURI).href+')');if(WD[t.w])st.setProperty('--w',WD[t.w])}
function drawer(){const o=ui.D.th||{},sel=(k,list)=>'<select data-th="'+k+'">'+list.map(x=>'<option value="'+x[0]+'"'+((o[k]||'')===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select>',
card=(k,n,v)=>'<button class="th'+((o.p||'')===k?' on':'')+'" data-act="thp" data-v="'+k+'"><span style="'+esc(v?'background:'+v['--bg']+';color:'+v['--fg']+';font-family:'+v['--hf']:'background:linear-gradient(115deg,#fff 50%,#191919 50%);color:#888')+'">Aa<i style="background:'+esc(v?v['--r']:'#888')+'"></i></span>'+n+'</button>',
col=(k,n,def)=>'<div class="line"><span>'+n+'</span>'+(okc(o[k])?'<button data-act="thclr" data-k="'+k+'">Padrão</button>':'')+'<input type="color" data-th="'+k+'" value="'+(okc(o[k])?o[k]:def)+'"></div>',
sw=(k,n,on)=>'<label class="line"><span>'+n+'</span><input class="sw" type="checkbox" data-th="'+k+'"'+(on?' checked':'')+'></label>',
FO=[['','Do tema'],['bangers','HQ (Bangers)'],['comic','Comic Neue'],['inter','Inter (limpa)'],['lora','Lora (serifada)'],['mono','Space Mono'],['typew','Máquina de escrever'],['orb','Orbitron (sci-fi)'],['cinz','Cinzel (clássica)'],['medv','MedievalSharp'],['fell','IM Fell (livro antigo)']];
return '<div class="dw ui"><div class="line"><b>Aparência</b><button data-act="draw">✕</button></div>'
+'<small>Tema</small><div class="ths">'+card('','Herdar',null)+Object.keys(PRE).map(k=>card(k,PRE[k].n.replace(/ \(.*\)/,''),PRE[k].v)).join('')+'</div>'
+'<small>Cores</small>'+col('bg','Fundo','#ffffff')+col('fg','Texto','#141414')+col('ac','Destaque','#e8202a')
+'<small>Fontes</small><div class="line"><span>Títulos</span>'+sel('hf',FO)+'</div><div class="line"><span>Texto</span>'+sel('bf',FO)+'</div>'
+'<small>Largura</small><div class="seg">'+[['','Padrão'],['s','P'],['m','M'],['l','G'],['f','Total']].map(w=>'<button class="'+((o.w||'')===w[0]?'on':'')+'" data-act="thw" data-v="'+w[0]+'">'+w[1]+'</button>').join('')+'</div>'
+'<small>Fundo</small><input data-th="bi" value="'+esc(o.bi||'')+'" placeholder="imgs/... ou https://..."><label class="file">Enviar imagem<input type="file" id="bimg" accept="image/*"></label>'
+sw('dots','Pontilhado',o.dots!==false)+sw('nocover','Esconder capa',o.nocover)+sw('inh','Aplicar às subpáginas',o.inh)
+'<p class="hint">Na página inicial, aplicar às subpáginas vale para o site todo.</p><button data-act="threset">Redefinir aparência</button></div>'}

export {FH,WD,PRE,DEF_TH,thOf,themeFor,applyTheme,drawer};
