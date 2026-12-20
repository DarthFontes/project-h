import {collection,getDocs,query,where,getDocFromServer,doc,getDoc,setDoc,deleteDoc,updateDoc} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {db,isMod,S,auth,sibs,pg,V,mail} from './core.js';
import {ui} from './state.js';
import {signOut,createUserWithEmailAndPassword} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {say,render} from './views.js';
import {pending} from './autosave.js';

async function load(){const c=collection(db,'pages'),qs=[];
if(isMod())qs.push(getDocs(c));else{qs.push(getDocs(query(c,where('vis','==','public'))));if(ui.me){qs.push(getDocs(query(c,where('vis','==','players'))));qs.push(getDocs(query(c,where('allow','array-contains',ui.me.uid))))}}
const m={};(await Promise.all(qs)).forEach(s=>s.forEach(d=>m[d.id]={id:d.id,...d.data()}));pending.forEach((v,id)=>{if(m[id])Object.assign(m[id],v)});S.pages=Object.values(m).sort((a,b)=>(a.o||0)-(b.o||0))}
const missing=async id=>!(await getDocFromServer(doc(db,'pages',id))).exists();
async function loadMe(u){ui.me=null;ui.prof={};ui.draft=null;if(!u)return;const a=await getDoc(doc(db,'accounts',u.uid));if(!a.exists()||a.data().role==='blocked'){if(!ui.rg)await signOut(auth);return}
ui.me={uid:u.uid,...a.data()};const p=await getDoc(doc(db,'players',ui.me.username));ui.prof=p.exists()?p.data():{};
if(isMod()){ui.acc=(await getDocs(collection(db,'accounts'))).docs.map(d=>({id:d.id,...d.data()}))}}
async function place(id,par,idx){const l=sibs(par).filter(x=>x.id!==id);l.splice(idx,0,pg(id));
await Promise.all(l.map((x,i)=>(x.id===id||(x.o||0)!==(i+1)*10)?setDoc(doc(db,'pages',x.id),{p:par,o:(i+1)*10},{merge:true}):null).filter(Boolean))}
async function register(){const n=V('ln').trim().toLowerCase().replace(/[^a-z0-9._-]/g,''),p=V('lp');if(!n||p.length<6){say('Informe nome e senha (mín. 6 caracteres)');return}
ui.rg=true;let u=null;try{u=(await createUserWithEmailAndPassword(auth,mail(n),p)).user;await setDoc(doc(db,'accounts',u.uid),{username:n,role:'player'});await loadMe(u);await load();ui.rm=false;location.hash='conta';render()}
catch(e){if(u){try{await u.delete()}catch(x){await signOut(auth)}}say(e&&e.code==='auth/email-already-in-use'?'Esse nome já está em uso':'Não foi possível criar a conta. Tente outro nome.')}finally{ui.rg=false}}
const b64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(b)});
const folderName=v=>String(v||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,30);
async function up(file,folder){const g=JSON.parse(localStorage.getItem('gh')||'{}');if(!g.repo||!g.token)throw 0;
const dir=folderName(folder===undefined?g.folder:folder);
const EX={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'},ext=EX[file.type];if(!ext)throw 1;
let blob=file;
if(ext!=='gif'){const bm=await createImageBitmap(file),m=Math.max(bm.width,bm.height);
if(m>2000||file.size>2*1024*1024){const k=Math.min(1,2000/m),cv=document.createElement('canvas');cv.width=Math.round(bm.width*k);cv.height=Math.round(bm.height*k);cv.getContext('2d').drawImage(bm,0,0,cv.width,cv.height);
blob=(await new Promise(r=>cv.toBlob(r,file.type,.9)))||file}}
if(blob.size>20*1024*1024)throw 2;
const name='imgs/'+(dir?dir+'/':'')+Date.now().toString(36)+'.'+ext,r=await fetch('https://api.github.com/repos/'+g.repo+'/contents/'+name,{method:'PUT',headers:{Authorization:'Bearer '+g.token,Accept:'application/vnd.github+json'},body:JSON.stringify({message:'imagem '+name,content:await b64(blob),branch:g.branch||'main'})});if(!r.ok)throw r.status;return name}
const drop=async id=>{for(const k of S.pages.filter(x=>x.p===id))await drop(k.id);await deleteDoc(doc(db,'pages',id))};

async function removeProfile(id){const account=ui.acc.find(a=>a.id===id);if(!account||account.role==='mod')return;
await updateDoc(doc(db,'accounts',id),{role:'blocked',deleted:true});
await deleteDoc(doc(db,'players',account.username));
await deleteDoc(doc(db,'phones',id));
await deleteDoc(doc(db,'boards',id));
const chats=await getDocs(query(collection(db,'chats'),where('members','array-contains',id)));
for(const chat of chats.docs){const msgs=await getDocs(collection(db,'chats',chat.id,'msgs'));
await Promise.all(msgs.docs.map(m=>deleteDoc(doc(db,'chats',chat.id,'msgs',m.id))));
await deleteDoc(doc(db,'chats',chat.id))}
for(const page of S.pages.filter(p=>(p.allow||[]).includes(id))){const allow=page.allow.filter(u=>u!==id);await updateDoc(doc(db,'pages',page.id),{allow});page.allow=allow}
ui.acc=ui.acc.filter(a=>a.id!==id)}

export {removeProfile,load,missing,loadMe,place,register,b64,up,drop,folderName};
