import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const KEEP_MS=2*24*60*60*1000;
const SAFE=/^[A-Za-z0-9_-]+$/;
const IMAGE=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/;

function saveImage(dir,cid,id,data){const m=IMAGE.exec(data);if(!m)return null;
const name=id+'.'+(m[1]==='jpeg'?'jpg':m[1]);
mkdirSync(join(dir,'chat-imgs',cid),{recursive:true});
writeFileSync(join(dir,'chat-imgs',cid,name),Buffer.from(m[2],'base64'));
return 'chat-imgs/'+cid+'/'+name}

function merge(file,entries){const old=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):[];
const byId=new Map(old.map(e=>[e.id,e]));
for(const e of entries)byId.set(e.id,e);
const all=[...byId.values()].sort((a,b)=>(a.s||a.t)-(b.s||b.t));
writeFileSync(file,'[\n'+all.map(e=>JSON.stringify(e)).join(',\n')+'\n]\n')}

async function movePhotos(db,dir){const moved=[];
const phones=await db.collection('phones').get();
for(const phone of phones.docs){const uid=phone.id,photo=phone.data().photo;
if(!SAFE.test(uid)||typeof photo!=='string'||(photo&&!photo.startsWith('data:')))continue;
const folder=join(dir,'phone-imgs',uid),had=existsSync(folder),m=IMAGE.exec(photo);
if(photo&&!m)continue;
rmSync(folder,{recursive:true,force:true});
if(!m){if(had)moved.push(null);continue}
const name=Date.now().toString(36)+'.'+(m[1]==='jpeg'?'jpg':m[1]);
mkdirSync(folder,{recursive:true});writeFileSync(join(folder,name),Buffer.from(m[2],'base64'));
moved.push({phone,path:'git:phone-imgs/'+uid+'/'+name})}
return moved}

export async function archive({db,dir,publish,now=Date.now()}){
const done=[],old=[],wiped=[];
const chats=await db.collection('chats').get();
for(const chat of chats.docs){const cid=chat.id,info=chat.data();
if(!SAFE.test(cid))continue;
const msgs=chat.ref.collection('msgs');
if(info.wipe){for(const folder of ['chat','chat-imgs'])rmSync(join(dir,folder,cid),{recursive:true,force:true});wiped.push(chat)}
if(!info.last)continue;
const fresh=await msgs.where('arch','==',false).get();
const months={};
for(const doc of fresh.docs){const m=doc.data();if(!SAFE.test(doc.id)||!m.t)continue;
const t=m.t.toMillis(),entry={id:doc.id,de:m.from,t,txt:m.txt||''},update={arch:true};
if(m.sent)entry.s=m.sent.toMillis();
if(m.img){const path=saveImage(dir,cid,doc.id,m.img);if(path){entry.img=path;update.img='git:'+path}}
(months[new Date(entry.s||t).toISOString().slice(0,7)]??=[]).push(entry);
done.push({ref:doc.ref,update})}
for(const [month,entries] of Object.entries(months)){mkdirSync(join(dir,'chat',cid),{recursive:true});merge(join(dir,'chat',cid,month+'.json'),entries)}
const cutoff=new Date(now-KEEP_MS);
for(const field of ['t','sent']){const expired=await msgs.where(field,'<',cutoff).get();
for(const doc of expired.docs){const m=doc.data();if(m.arch===true&&(field==='sent')===!!m.sent)old.push(doc.ref)}}}
const photos=await movePhotos(db,dir);
if(done.length||wiped.length||photos.length)await publish(done.length);
for(const p of photos){if(!p)continue;try{await p.phone.ref.update({photo:p.path},{lastUpdateTime:p.phone.updateTime})}catch(e){if(e.code!==9)throw e}}
for(const {ref,update} of done)await ref.update(update);
for(const ref of old)await ref.delete();
for(const chat of wiped){const unused=!Object.values(chat.data().saved||{}).some(Boolean)&&!chat.data().last,check={lastUpdateTime:chat.updateTime};
try{if(unused)await chat.ref.delete(check);else await chat.ref.update({wipe:false},check)}catch(e){if(e.code!==9)throw e}}
return {archived:done.length,deleted:old.length}}

export async function purge({db,auth}){
const gone=await db.collection('accounts').where('deleted','==',true).get();
for(const account of gone.docs){
try{await auth.deleteUser(account.id)}catch(e){if(e.code!=='auth/user-not-found')throw e}
await account.ref.delete()}
return gone.docs.length}

export function gitPublish(dir){const git=(...args)=>execFileSync('git',['-C',dir,...args],{stdio:'pipe'}).toString();
return count=>{git('add','-A');
if(!git('status','--porcelain').trim())return;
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
