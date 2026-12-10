import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const KEEP_MS=2*24*60*60*1000;
const SAFE=/^[A-Za-z0-9_-]+$/;
const IMAGE=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/;

function saveImage(dir,cid,id,data){const m=IMAGE.exec(data);if(!m)return null;
const name=id+'.'+(m[1]==='jpeg'?'jpg':m[1]);
mkdirSync(join(dir,'chat',cid,'img'),{recursive:true});
writeFileSync(join(dir,'chat',cid,'img',name),Buffer.from(m[2],'base64'));
return 'img/'+name}

function merge(file,entries){const old=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):[];
const byId=new Map(old.map(e=>[e.id,e]));
for(const e of entries)byId.set(e.id,e);
const all=[...byId.values()].sort((a,b)=>a.t-b.t);
writeFileSync(file,'[\n'+all.map(e=>JSON.stringify(e)).join(',\n')+'\n]\n')}

export async function archive({db,dir,publish,now=Date.now()}){
const done=[],old=[];
const chats=await db.collection('chats').get();
for(const chat of chats.docs){const cid=chat.id,info=chat.data();
if(!SAFE.test(cid)||!info.last)continue;
const msgs=chat.ref.collection('msgs');
const fresh=await msgs.where('arch','==',false).get();
const months={};
for(const doc of fresh.docs){const m=doc.data();if(!SAFE.test(doc.id)||!m.t)continue;
const t=m.t.toMillis(),entry={id:doc.id,de:m.from,t,txt:m.txt||''},update={arch:true};
if(m.img){const path=saveImage(dir,cid,doc.id,m.img);if(path){entry.img=path;update.img='git:chat/'+cid+'/'+path}}
(months[new Date(t).toISOString().slice(0,7)]??=[]).push(entry);
done.push({ref:doc.ref,update})}
for(const [month,entries] of Object.entries(months)){mkdirSync(join(dir,'chat',cid),{recursive:true});merge(join(dir,'chat',cid,month+'.json'),entries)}
const expired=await msgs.where('t','<',new Date(now-KEEP_MS)).get();
for(const doc of expired.docs)if(doc.data().arch===true)old.push(doc.ref)}
if(done.length)await publish(done.length);
for(const {ref,update} of done)await ref.update(update);
for(const ref of old)await ref.delete();
return {archived:done.length,deleted:old.length}}

export async function purge({db,auth}){
const gone=await db.collection('accounts').where('deleted','==',true).get();
for(const account of gone.docs){
try{await auth.deleteUser(account.id)}catch(e){if(e.code!=='auth/user-not-found')throw e}
await account.ref.delete()}
return gone.docs.length}

export function gitPublish(dir){const git=(...args)=>execFileSync('git',['-C',dir,...args],{stdio:'pipe'}).toString();
return count=>{git('add','chat');
if(!git('status','--porcelain','chat').trim())return;
git('commit','-m','chat: '+count+' mensagem(ns)');
git('push','origin','HEAD:chat-data')}}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
const {initializeApp,cert}=await import('firebase-admin/app');
const {getFirestore}=await import('firebase-admin/firestore');
const {getAuth}=await import('firebase-admin/auth');
initializeApp({credential:cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
const dir=process.argv[2],db=getFirestore();
console.log({profilesDeleted:await purge({db,auth:getAuth()})});
console.log(await archive({db,dir,publish:gitPublish(dir)}))}
