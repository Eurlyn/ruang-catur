/* Squares run from a1 to h8. Each position owns a separate, immutable board string. */
const Chess = (() => {
 const files="abcdefgh",sq=i=>files[i%8]+(1+(i>>3)),white=p=>p>='A'&&p<='Z',
 init={b:"RNBQKBNRPPPPPPPP"+".".repeat(32)+"pppppppprnbqkbnr",w:true,r:"KQkq",e:-1,h:0,n:1};
 const linear=[[1,0],[-1,0],[0,1],[0,-1]], diagonal=[[1,1],[-1,1],[1,-1],[-1,-1]],
 circle=[...linear,...diagonal],knight=[[1,2],[1,-2],[2,1],[2,-1],[-1,2],[-1,-2],[-2,1],[-2,-1]];
 function reach(b,i){
  const p=b[i],u=p.toUpperCase(),targets=[],d=white(p)?1:-1;
  let dirs=u==='P'?[[1,d],[-1,d]]:u==='N'?knight:u==='B'?diagonal:u==='R'?linear:circle;
  for(const [dx,dy] of dirs){
   for(let x=i%8+dx,y=(i>>3)+dy;x>=0&&x<8&&y>=0&&y<8;x+=dx,y+=dy){
    const j=x+8*y;targets.push(j);
    if(b[j]!=='.'||'NKP'.includes(u)) break;
   }
  }
  return targets;
 }
 function attacked(b,i,byWhite){
  for(let a=0;a<64;a++)if(b[a]!=='.'&&white(b[a])===byWhite&&reach(b,a).includes(i))return true;
  return false;
 }
 const check=(b,w)=>attacked(b,b.indexOf(w?"K":"k"),!w);
 function apply(s,i,j,pro){
  const {b,w,e,h,n}=s,a=b.split(''),p=a[i].toUpperCase();
  let r=s.r;
  a[j]=pro?(w?pro:pro.toLowerCase()):a[i];a[i]='.';
  if(p==='P'&&j===e)a[j+(w?-8:8)]='.';
  if(p==='K'){
   r=r.replace(w?/[KQ]/g:/[kq]/g,'');
   if(Math.abs(i-j)===2){
    const t=i+(j>i?3:-4);a[(i+j)/2]=a[t];a[t]='.';
   }
  }
  for(let k=0;k<4;k++)if([i,j].includes([0,7,56,63][k])) r=r.replace('QKqk'[k],'');
  return {b:a.join(''),w:!w,r,e:p==='P'&&Math.abs(i-j)===16?(i+j)/2:-1,h:p==='P'||b[j]!=='.'?0:h+1,n:n+(w?0:1)};
 }
 function legal(s,first=false){
  const {b,w,e,r}=s,list=[];
  for(let i=0;i<64;i++){
   if(b[i]==='.'||white(b[i])!==w)continue;
   const p=b[i].toUpperCase();
   const dest=reach(b,i).filter(j=>b[j]==='.'?(p!=='P'||j===e):white(b[j])!==w);
   if(p==='P'){
    const d=w?8:-8;
    if(b[i+d]==='.'){
     dest.push(i+d);
     if((i>>3)===(w?1:6)&&b[i+2*d]==='.')dest.push(i+2*d);
    }
   }else if(p==='K'&&r&&!check(b,w)){
    for(const d of [1,-1]){
     if(!r.includes(d===1?(w?'K':'k'):(w?'Q':'q')))continue;
     if(b[i+d]!=='.'||b[i+2*d]!=='.'||(d===-1&&b[i-3]!=='.'))continue;
     if(!attacked(b,i+d,!w))dest.push(i+2*d);
    }
   }
   for(const j of dest)for(const promo of (p==='P'&&(j<8||j>=56)?['Q','R','B','N']:[''])){
    const next=apply(s,i,j,promo);
    if(!check(next.b,w)){
     list.push({i,j,p,promo,next});
     if(first)return list;
    }
   }
  }
  return list;
 }
 const cache=new WeakMap();
 function options(s){
  if(cache.has(s))return cache.get(s);
  const list=legal(s);
  for(const a of list){
   const {i,j,p,promo,next}=a;let name;
   if(p==='K'&&Math.abs(i-j)===2)name=j>i?'O-O':'O-O-O';
   else{
    const cap=s.b[j]!=='.'||(p==='P'&&i%8!==j%8);
    const amb=list.filter(t=>t.i!==i&&t.j===j&&t.p===p);
    const ex=!amb.length?'':amb.every(t=>t.i%8!==i%8)?sq(i)[0]:amb.every(t=>(t.i>>3)!==(i>>3))?sq(i)[1]:sq(i);
    name=(p==='P'?(cap?sq(i)[0]:''):p+ex)+(cap?'x':'')+sq(j)+(promo?'='+promo:'');
   }
   if(check(next.b,next.w))name+=legal(next,true).length?'+':'#';
   a.san=name;
  }
  cache.set(s,list);return list;
 }
 function line(seq){
  let s=init;const steps=[{next:s}];
  for(const token of seq){
   const m=options(s).find(a=>a.san===token);
   if(!m) throw new Error("Langkah di luar urutan "+token+" pada "+fen(s));
   steps.push(m);s=m.next;
  }
  return steps;
 }
 function fen(s){
  let rows=s.b.match(/.{8}/g).reverse().join('/').replace(/\.+/g,m=>String(m.length));
  return [rows,s.w?'w':'b',s.r||'-',s.e<0?'-':sq(s.e),s.h,s.n].join(' ');
 }
 return {sq,white,check,legal,options,line,fen,init};
})();
