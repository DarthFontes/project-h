import {config} from './picker.js';

const LIMIT=390000;
const INLINE=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const STORED=/^(chat|phone)-imgs\/[\w-]+\/[\w-]+\.(jpg|png|webp)$/;

async function shrink(file,limit=LIMIT,start=1280){if(!file.type.startsWith('image/'))throw new Error('tipo');
const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas');
let size=start,quality=.85;
for(let i=0;i<10;i++){const k=Math.min(1,size/Math.max(bitmap.width,bitmap.height));
canvas.width=Math.max(1,Math.round(bitmap.width*k));canvas.height=Math.max(1,Math.round(bitmap.height*k));
const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
const data=canvas.toDataURL('image/jpeg',quality);if(data.length<=limit)return data;
if(quality>.6)quality-=.12;else size=Math.round(size*.75)}
throw new Error('grande')}

function imageSrc(value){if(!value)return '';if(INLINE.test(value))return value;
const path=value.replace(/^git:/,''),repo=config().repo;
return STORED.test(path)&&repo?'https://raw.githubusercontent.com/'+repo+'/chat-data/'+path:''}

export {shrink,imageSrc};
