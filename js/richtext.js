import {esc,S,okurl} from './core.js';
import {FH} from './themes.js';
import {ui,blk} from './state.js';

function inl(s){return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\[\[(.+?)\]\]/g,function(m,t){var p=S.pages.filter(function(x){return esc(x.t).toLowerCase()===t.toLowerCase()})[0];return p?'<a href="#'+p.id+'">'+esc(p.t)+'</a>':t})}
function md(b){var o='',ul=false,d=0,m;function cl(){if(ul){o+='</ul>';ul=false}}
b.split('\n').forEach(function(ln){
if(m=ln.match(/^\+ (.+)/)){cl();o+='<details><summary>'+inl(m[1])+'</summary><div>';d++}
else if(ln.trim()==='+/'){cl();if(d){o+='</div></details>';d--}}
else if(m=ln.match(/^(#{1,2}) (.+)/)){cl();var n=m[1].length+1;o+='<h'+n+'>'+inl(m[2])+'</h'+n+'>'}
else if(m=ln.match(/^!\[\]\((imgs\/(?:(?!\.)[\p{L}\p{N}_ -]+\/)?[\p{L}\p{N}_ .-]+|https:\/\/[^\s"<>)]+)\)$/u)){cl();o+='<img class="zoom" src="'+m[1]+'" alt="" style="max-width:100%;border:3px solid var(--ink)">'}
else if(m=ln.match(/^- (.+)/)){if(!ul){o+='<ul>';ul=true}o+='<li>'+inl(m[1])+'</li>'}
else{cl();if(ln.trim())o+='<p>'+inl(ln)+'</p>'}});
cl();while(d--)o+='</div></details>';return o}
const FF={'Comic Neue':FH.comic,'Bangers':FH.bangers,'Inter':FH.inter,'Lora':FH.lora,'Space Mono':FH.mono,'Special Elite':FH.typew,'Orbitron':FH.orb,'Cinzel':FH.cinz,'MedievalSharp':FH.medv,'IM Fell English':FH.fell};
const OKT=new Set(['P','BR','B','STRONG','I','EM','U','S','STRIKE','SPAN','H2','H3','UL','OL','LI','A','DIV','DETAILS','SUMMARY']);
function cleanCss(st){const o=[];st.split(';').forEach(d=>{const i=d.indexOf(':');if(i<0)return;const k=d.slice(0,i).trim().toLowerCase(),v=d.slice(i+1).trim();
if((k==='color'||k==='background-color')&&/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i.test(v))o.push(k+':'+v);
else if(k==='font-size'&&/^\d{1,3}(\.\d+)?(px|pt|em|rem)$/.test(v))o.push(k+':'+v);
else if(k==='font-family'){const n=Object.keys(FF).find(f=>v.replace(/["']/g,'').toLowerCase().startsWith(f.toLowerCase()));if(n)o.push('font-family:'+FF[n])}
else if(k==='font-weight'&&/^(bold|[1-9]00)$/.test(v))o.push(k+':'+v);
else if(k==='font-style'&&v==='italic')o.push('font-style:italic');
else if(k==='text-decoration'&&/^(underline|line-through)/.test(v))o.push('text-decoration:'+v.split(' ')[0]);
else if(k==='text-align'&&/^(left|center|right|justify)$/.test(v))o.push(k+':'+v)});return o.join(';')}
function clean(h){const d=new DOMParser().parseFromString('<body>'+(h||'')+'</body>','text/html').body;
const w=n=>[...n.childNodes].forEach(c=>{if(c.nodeType===3)return;if(c.nodeType!==1){c.remove();return}w(c);
if(!OKT.has(c.tagName)){c.replaceWith(...c.childNodes);return}
const st=c.getAttribute('style'),hr=c.getAttribute('href');[...c.attributes].forEach(a=>c.removeAttribute(a.name));
if(st){const x=cleanCss(st);if(x)c.setAttribute('style',x)}
if(c.tagName==='A'&&hr&&(okurl(hr)||/^#[\w-]+$/.test(hr))){c.setAttribute('href',hr);if(hr[0]!=='#'){c.setAttribute('target','_blank');c.setAttribute('rel','noopener')}}});
w(d);return d.innerHTML}
const rh=(h,m)=>(h!=null?clean(h):md(m||'')).replace(/\[\[([^\]<>]+?)\]\]/g,(x,t)=>{const p=S.pages.find(q=>esc(q.t).toLowerCase()===t.toLowerCase());return p?'<a href="#'+p.id+'">'+t+'</a>':x});
const rte=(i,f,h,j)=>'<div class="rte" contenteditable="true" data-rb="'+i+'" data-rf="'+f+'"'+(j!==undefined?' data-rj="'+j+'"':'')+'>'+clean(h||'')+'</div>';
function tbar(){return '<div class="tb ui"><button data-cmd="bold"><b>N</b></button><button data-cmd="italic"><i>I</i></button><button data-cmd="underline"><u>S</u></button><button data-cmd="strikeThrough"><s>T</s></button><select data-tsel="fontName"><option value="">Fonte</option>'+Object.keys(FF).map(f=>'<option>'+f+'</option>').join('')+'</select><select data-tsel="size"><option value="">Tamanho</option>'+[12,14,16,18,20,24,28,32,40,48,64].map(n=>'<option>'+n+'</option>').join('')+'</select><label>Cor <input type="color" data-tcol="foreColor" value="#000000"></label><label>Marca-texto <input type="color" data-tcol="hiliteColor" value="#ffe066"></label><button data-cmd="formatBlock" data-v="h2">Título</button><button data-cmd="formatBlock" data-v="p">Parágrafo</button><button data-cmd="insertUnorderedList">Lista</button><button data-cmd="justifyLeft">Esq.</button><button data-cmd="justifyCenter">Centro</button><button data-cmd="justifyRight">Dir.</button><button data-cmd="createLink">Link</button><button data-cmd="removeFormat">Limpar</button></div>'}
function syncRte(el){if(!ui.D)return;const b=blk(el.dataset.rb);if(!b)return;const h=clean(el.innerHTML);if(el.dataset.rj!==undefined){b.cH=b.cH||[];b.cH[+el.dataset.rj]=h}else b[el.dataset.rf+'H']=h}
function run(cmd,v){if(!ui.ae||!ui.sv)return;const s=getSelection();ui.ae.focus();s.removeAllRanges();s.addRange(ui.sv);const X=(c,a)=>document.execCommand(c,false,a);X('styleWithCSS',true);
if(cmd==='size'){X('styleWithCSS',false);X('fontSize','7');ui.ae.querySelectorAll('font[size="7"]').forEach(f=>{const x=document.createElement('span');x.style.fontSize=v+'px';x.append(...f.childNodes);f.replaceWith(x)});X('styleWithCSS',true)}
else if(cmd==='createLink'){const u=prompt('Endereço do link (https://...)');if(u)X('createLink',u)}
else if(cmd==='formatBlock')X('formatBlock',v==='h2'?'<h2>':'<p>');
else X(cmd,v);
syncRte(ui.ae)}

export {inl,md,FF,OKT,cleanCss,clean,rh,rte,tbar,syncRte,run};
