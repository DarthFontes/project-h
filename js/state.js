export const ui={me:null,
  cur:'home',
  edit:false,
  D:null,
  tab:'jog',
  msg:'',
  acc:[],
  prof:{},
  arm:'',
  dr:false,
  snap:'',
  draft:null,
  ae:null,
  sv:null,
  rm:false,
  rg:false,
  saveState:'',
  props:false,
  openPn:new Set(),
  trash:null,
  wanted:''};
export function split(p){p=String(p);const k=p.lastIndexOf('.');return [p.slice(0,k+1),+p.slice(k+1)]}
export function kidsOf(pre){if(!pre)return ui.D.bl;const b=blk(pre.slice(0,-1));return b.kids||(b.kids=[])}
export function blk(p){const [pre,i]=split(p);return kidsOf(pre)[i]}
