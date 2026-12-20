'use strict';
const {chapters,games,extra,videos,stats,groups,weeks}=BOOK, C=Chess;
const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog');
const txt=x=>String(x??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t])),
 pad=n=>String(n).padStart(2,'0'), num=(v,max,f=1)=>Number.isInteger(+v)&&+v>0&&+v<=max?+v:f,
 words=s=>s.trim().split(/\s+/).filter(Boolean), format=(arr,at=0)=>arr.map((v,k)=>((k+at)%2?(k?'':((at+1)/2)+'...'):((k+at)/2+1)+'.')+v).join(' '),
 side=w=>w?'Putih':'Hitam', pn={P:'Pion',N:'Kuda',B:'Gajah',R:'Benteng',K:'Raja',Q:'Menteri'},
 group=n=>groups[Math.floor((n-1)/8)], slot='ruang-catur:edisi1';
let mem={bookmarks:{},done:{},notes:{},answers:{},sessions:{},last:3,sound:false},storage=true;
try{Object.assign(mem,JSON.parse(localStorage.getItem(slot)||'{}'))}catch{storage=false}
function save(){
 try{localStorage.setItem(slot,JSON.stringify(mem));storage=true}
 catch{storage=false;notify('Penyimpanan tidak tersedia. Catatan hanya bertahan selama halaman terbuka.')}
}
let timer,toastTimeout,audioCtx,R;
function notify(message){
 const box=$('#toast');box.textContent=message;box.classList.add('show');clearTimeout(toastTimeout);
 toastTimeout=setTimeout(()=>box.classList.remove('show'),3600);
}
function sound(){
 if(!mem.sound)return;
 try{
  audioCtx??=new AudioContext();const ac=audioCtx,o=ac.createOscillator(),g=ac.createGain();
  o.frequency.setValueAtTime(615,ac.currentTime);o.frequency.exponentialRampToValueAtTime(256,ac.currentTime+.056);
  o.type='triangle';g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.092);
  o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.099);
 }catch{}
}
const action=(a,t,cl='btn',attr='')=>`<button class="${cl}" data-action="${a}" ${attr}>${t}</button>`,
 btn=(a,ic,lab,cl='icon',off=false,size=20,fill=false)=>action(a,icon(ic,size,fill),cl,`aria-label="${lab}" title="${lab}" ${off?'disabled':''}`),
 link=(h,t,cl='')=>`<a class="${cl}" href="#${h}">${t}</a>`,
 ext=(u,t,cl='plain')=>`<a class="${cl}" href="${txt(u)}" rel="noopener noreferrer" target="_blank">${t}</a>`,
 pdf=(page,label='Modul cetak')=>ext('Membaca_Pembukaan_Catur.pdf#page='+page,icon('file',17)+label+' · hlm. '+page),
 count=()=>Object.values(mem.done).filter(Boolean).length,
 bookmark=n=>btn('bookmark','tag',mem.bookmarks[n]?'Hapus penanda':'Tandai bab ini','icon stamp'+(mem.bookmarks[n]?' on':''),false,24,mem.bookmarks[n]),
 checked=v=>v?'checked':'';
function header(){
 const done=count(),n=R.n;
 const nav=[['bab','book','Belajar','bab/'+n],['latihan','target','Latihan','latihan/'+n],['partai','trophy','Partai','partai/1'],['pustaka','books','Pustaka','pustaka']];
 const active=R.view==='banding'?'bab':R.view;
 $('#head').innerHTML=`<a class="brand" href="#bab/${mem.last}"><img alt="" src="kuda.svg">Ruang Catur</a>
 <nav aria-label="Navigasi utama">${nav.map(([k,ic,t,h])=>link(h,icon(ic,19)+t,active===k?'active':'')).join('')}</nav>
 <div class="headright"><a class="progress" href="#progres" aria-label="Progres belajar, ${done} dari 32 bab" title="Progres dan jurnal"><i style="--v:${done*100/32}%">${icon('check',14)}</i><span>${done}<small> / 32 bab</small></span></a><span class="vr"></span>${btn('saved','tag','Bab tersimpan','icon',false,21)}</div>`;
}
function setLine(seq,pos){
 R.base=seq;R.seq=seq.slice();R.steps=C.line(seq);R.idx=pos;R.origin=pos;R.chosen=null;R.free=false;
}
function route(keep=false){
 pause();if(modal.open)modal.close();
 const [raw,id,opt,v]=location.hash.slice(1).split('/');
 const view=['bab','latihan','partai','banding','pustaka','progres'].includes(raw)?raw:'bab';
 const n=['bab','latihan','banding'].includes(view)?num(id,32,mem.last):mem.last;
 const unit=chapters[n-1];R={view,n,unit,flip:unit.flip,m:num(opt,3,0),opt,id,v};
 if(view==='bab'||view==='latihan'||view==='banding'){mem.last=n;save()}
 if(view==='bab'){
  const seq=words(unit.s);R.root=seq.length;
  if(R.m){const b=unit.lines[R.m-1];R.b=b;R.mid=seq.length+words(b.x).length;seq.push(...words(b.x+' '+b.y))}
  setLine(seq,R.m?R.mid:R.root);
 }else if(view==='latihan'){
  R.m=num(opt,2);R.b=unit.lines[(n+R.m-1)%3];
  const seq=words(unit.s+' '+R.b.x);R.quizKey=n+'-'+R.m;R.mid=seq.length;
  R.solution=words(R.b.y).slice(0,3);R.revealed=v==='jawaban';
  setLine(R.revealed?seq.concat(R.solution):seq,seq.length);
 }else if(view==='partai'){
  R.g=num(id,3);R.m=num(opt,3);R.game=games[R.g-1];R.focus=R.game[7][R.m-1];R.flip=R.g===3;
  setLine(words(R.game[5]),R.focus[1]);
 }else if(view==='banding'){
  const item=extra.find(d=>d[0]===n);
  if(!item){location.replace('#bab/'+n);return}
  R.compare=item;R.m=num(opt,2,0);R.mid=words(item[2]).length;
  const seq=words(item[2]+(R.m?' '+item[R.m===1?5:8]:''));
  setLine(seq,R.m?seq.length:R.mid);
 }
 if(!location.hash)history.replaceState(null,'','#bab/'+n);
 header();
 if(view==='pustaka')library();
 else if(view==='progres')progressPage();
 else layout();
 document.title=(view==='partai'?R.game[0]:view==='pustaka'?'Pustaka':view==='progres'?'Progres belajar':(view==='latihan'?'Latihan · ':'')+unit.name)+' · Ruang Catur';
 if(!keep)window.scrollTo(0,0);
}
function navigate(h){
 if(modal.open)modal.close();
 if(location.hash==='#'+h)route();else location.hash=h;
}
function bar(){
 const {view,n,game,g}=R;
 if(view==='partai')return `<div class="bar">${action('games',icon('list',18)+'Daftar partai'+icon('down',15),'btn subtle')}<div class="crumb">Partai klasik ${icon('next',15)} <strong>${game[3]}</strong></div><div class="change">${chapterLinks(g,3,'partai','Partai')}</div></div>`;
 return `<div class="bar">${action('toc',icon('list',20)+'Daftar bab'+icon('down',15),'btn subtle')}<div class="crumb">${group(n)} ${icon('next',15)} <strong>Bab ${pad(n)}</strong></div><div class="change">${chapterLinks(n,32,view==='latihan'?view:'bab','Bab')}</div></div>`
}
function chapterLinks(n,max,url,label){
 return `<a ${n>1?'href="#'+url+'/'+(n-1)+'"':'aria-disabled="true"'} aria-label="${label} sebelumnya">${icon('back',17)}<span>Sebelumnya</span></a><i></i><a ${n<max?'href="#'+url+'/'+(n+1)+'"':'aria-disabled="true"'} aria-label="${label} berikutnya"><span>Berikutnya</span>${icon('next',17)}</a>`
}
function layout(){
 const {n,view,unit}=R;
 main.innerHTML=bar()+`<div class="workspace"><div class="left"><div id="board" role="group" aria-label="Papan catur interaktif"></div>
 <div class="controller" id="controls"></div><div id="live" class="sr" aria-live="polite"></div></div>
 <article id="lesson"></article></div>
 <section class="extras" id="bottom"></section>`;
 paint();lesson();
 const compare=extra.some(d=>d[0]===n);
 $('#bottom').innerHTML=view==='partai'?`${ext(R.game[6],icon('book',17)+'Sumber partai')}${pdf(185+3*(R.g-1)+R.m-1)}${link('bab/'+n,'Kembali ke bab '+pad(n),'btn')}`:
 `<div class="row">${action('journal',icon('note',18)+'Catatan saya','plain')}
 ${action('source',icon('books',18)+'Rujukan','plain')}
 ${compare&&view!=='banding'?link('banding/'+n,icon('branch',18)+'Bandingkan posisi','plain'):''}</div>
 <div class="row">${action('done',icon('circle',18)+(mem.done[n]?'Bab selesai':'Tandai selesai'),mem.done[n]?'btn complete':'btn')}
 ${view==='bab'?link('latihan/'+n,icon('target',18)+'Latihan bab ini','btn primary'):link('bab/'+n,icon('book',18)+'Baca bab','btn primary')}</div>`;
}
function paint(){
 const {steps,idx,flip,chosen,seq,free}=R,move=steps[idx],s=move.next;
 const moves=C.options(s),check=C.check(s.b,s.w),legal=moves.filter(x=>x.i===chosen);
 let squares='';
 for(let k=0;k<64;k++){
  const i=flip?(7-k%8)+8*(k>>3):k%8+8*(7-(k>>3)),p=s.b[i],name=C.sq(i);
  const dest=legal.some(t=>t.j===i),marked=move.i===i||move.j===i; 
  const label=name+(p==='.'?'':', '+pn[p.toUpperCase()]+' '+side(C.white(p)))+(dest?', tujuan legal':'');
  squares+=`<button type="button" aria-label="${label}" data-sq="${i}" class="sq ${(k%8+(k>>3))%2?'dark':''}${marked?' last':''}${i===chosen?' selected':''}${dest?p==='.'?' possible':' capture':''}${check&&p===(s.w?'K':'k')?' check':''}">${!(k%8)?'<span class="rank">'+name[1]+'</span>':''}${k>=56?'<span class="file">'+name[0]+'</span>':''}${p==='.'?'':figure(p)}</button>`;
 }
 $('#board').innerHTML=squares+'<div class="preview" aria-hidden="true"></div>';
 $('#controls').innerHTML=`${btn('flip','flip','Balik papan','icon',false,20)}
 <div class="playback">${btn('start','prev','Posisi awal','icon',!idx,18)}${btn('back','back','Mundur satu langkah','icon',!idx,23)}
 ${btn('play',timer?'pause':'play',timer?'Jeda':'Putar urutan','icon run',!seq.length,19,true)}
 ${btn('next','next','Maju satu langkah','icon',idx===seq.length,23)}${btn('end','last','Posisi akhir','icon',idx===seq.length,18)}</div>
 ${btn('sound',mem.sound?'sound':'silent',mem.sound?'Matikan suara':'Nyalakan suara','icon',false,20)}`;
 const status=!moves.length?(check?'Skakmat':'Pat'):'Giliran '+side(s.w)+(check?' · skak':'');
 $('#live').textContent=(move.san||'Posisi awal')+'. '+status;
 R.status=status;
}
function pause(){clearInterval(timer);timer=null}
function jump(to,auto=false){
 const from=R.idx;
 if(!auto)pause();
 R.idx=Math.min(R.seq.length,Math.max(0,to));R.chosen=null;
 if(R.idx===R.seq.length)pause();
 paint();lesson();sound();
 if(Math.abs(from-R.idx)===1 && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
  const step=R.steps[Math.max(from,R.idx)],dir=from<R.idx?1:-1;
  const el=$('[data-sq="'+(dir===1?step.j:step.i)+'"] .piece');
  if(el?.animate){
   let f=(R.flip?-1:1)*dir*100/0.93;
   el.animate([{transform:'translate('+((step.i%8-step.j%8)*f)+'%,'+(((step.j>>3)-(step.i>>3))*f)+'%)'},{transform:'translate(0,0)'}],{duration:175,easing:'ease-out'});
  }
 }
}
function toggle(){
 if(timer){pause();paint();return}
 if(R.idx===R.seq.length)jump(0);
 timer=setInterval(()=>jump(R.idx+1,true),1050);paint();
}
function square(i){
 pause();const s=R.steps[R.idx].next;
 const moves=C.options(s),poss=moves.filter(m=>m.i===R.chosen&&m.j===i);
 if(poss.length===1)return playMove(poss[0]);
 if(poss.length>1){R.promo=poss;return show('Promosi pion',poss.map(m=>action('promo:'+m.promo,pn[m.promo],'btn')).join(' '))}
 if(R.chosen===i)R.chosen=null;
 else if(moves.some(m=>m.i===i))R.chosen=i;
 else{if(R.chosen!==null)notify('Langkah tidak legal. Pilih salah satu petak yang ditandai.');else notify(R.status);R.chosen=null}
 paint();
}
function playMove(m){
 if(R.seq[R.idx]===m.san){jump(R.idx+1);return}
 const {idx,view,unit,n}=R,seq=R.seq.slice(0,idx).concat(m.san);
 if(view==='bab'&&idx>=R.root){
  const found=unit.lines.map(b=>words(unit.s+' '+b.x+' '+b.y)).map((a,j)=>seq.every((v,k)=>v===a[k])?j:-1).filter(j=>j>=0);
  if(found.length===1){
   const url='bab/'+n+'/'+(found[0]+1);history.pushState(null,'','#'+url);route(true);jump(idx+1);return
  }
 }
 R.free=true;R.seq=seq;R.steps=C.line(seq);jump(idx+1);
}
function preview(j){
 const layer=$('.preview');if(!layer)return;layer.innerHTML='';
 if(j===null||R.free||R.idx!==R.root)return;
 const m=C.options(R.steps[R.root].next).find(m=>m.san===words(R.unit.lines[j].x)[0]);if(!m)return;
 const center=i=>[(R.flip?7-i%8:i%8)*100+50,(R.flip?(i>>3):7-(i>>3))*100+50];
 const [x,y]=center(m.i),[X,Y]=center(m.j);
 layer.innerHTML=`<svg viewBox="0 0 800 800"><g opacity=".84" fill="#cc7523" stroke="#cc7523" transform="translate(${X} ${Y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI})"><path d="M-42 -30L5 0L-42 30Z"/><path stroke-width="19" stroke-linecap="round" d="M-41 0H${20-Math.hypot(X-x,Y-y)}"/></g></svg>`;
}


function notation(){
 let pairs='';
 for(let j=0;j<R.seq.length;j+=2){
  pairs+=`<span class="pair"><small>${1+j/2}.</small>${R.seq.slice(j,j+2).map((t,k)=>action('move:'+(j+k+1),t,'mv'+(j+k+1===R.idx?' current':''))).join('')}</span>`;
 }
 return `<div class="notation" aria-label="Urutan langkah">${pairs||'Posisi awal'}</div>`
}
function tabs(url,ls,val){
 return '<div class="tabs">'+ls.map((t,i)=>link(url+(i+1),t,(i+1)===val?'sel':'')).join('')+'</div>'
}
const tip=(label,text)=>`<aside class="tip"><div class="glow">${icon('bulb',22)}</div><div><b>${label}</b><p>${text}</p></div></aside>`;
function lesson(){
 const {view,unit,n,idx,m,b,seq,free,game,g,focus,compare}=R;
 const cur=R.steps[idx].next;
 let html='',title=view==='partai'?focus[0]:view==='banding'?compare[1]:unit.name;
 const top=`<div class="name"><h1>${title}</h1>${view==='partai'?'':bookmark(n)}</div>`;
 const turn=`<span class="turn"><i class="${cur.w?'':'black'}"></i>${R.status}</span>`;
 const intro=`<div class="state">${turn}${action('info',icon('info',17)+'Cara belajar','help')}</div>`;
 const reset=action('restore',icon('reset',17)+'Kembali ke contoh','btn');
 if(free){
  const position=C.fen(cur).replace(/ /g,'_');
  const isQuiz=view==='latihan'&&idx>R.mid&&R.seq.slice(0,R.mid).join(' ')===R.base.slice(0,R.mid).join(' ');
  let body=isQuiz?(R.seq[R.mid]===R.solution[0]?'Langkah pertamamu sama dengan contoh buku. Sekarang coba mainkan juga balasan lawan.':'Pilihanmu berbeda dari contoh buku. Uji balasan paling mengganggu sebelum menarik kesimpulan.'):'Kamu bisa melanjutkan dari posisi ini untuk kedua warna. Klik satu buah lalu pilih petak tujuan. Perhatikan skak, tangkapan, dan ancaman baru.';
  if(idx>=R.root&&view==='bab'){
   const maybe=unit.lines.filter(b=>seq.every((v,i)=>words(unit.s+' '+b.x+' '+b.y)[i]===v));
   if(maybe.length>1)body='Beberapa cabang diawali langkah yang sama. Teruskan di papan atau pilih jalur yang ingin dipelajari.';
  }
  html=top+intro+notation()+`<h2>${isQuiz?'Uji jawabanmu':'Eksplorasi bebas'}</h2><p>${body}</p><div class="row">${reset}${view==='latihan'?link('latihan/'+n+'/'+m+'/jawaban','Lihat pembahasan','btn primary'):ext('https://lichess.org/analysis/standard/'+position+(R.flip?'?color=black':''),'Analisis di Lichess','btn primary')}</div>`;
  if(view==='bab')html+=choices();
 }else if(view==='bab'){
  html=top+notation();
  if(!m){
   html+=`<p class="intro">${unit.intro}</p>`;
   html+=`<div class="sectionline"><h2>${icon('branch',20)}Pilih cabang</h2>${turn}</div>`+choices();
   html+=tip('Pikirkan sejenak',unit.q);
  }else{
   html+=`<div class="sectionline">${link('bab/'+n,icon('list',17)+'Semua cabang','plain')}${turn}</div>`;
   html+=tabs('bab/'+n+'/',unit.lines.map((a,j)=>'Cabang '+'ABC'[j]),m);
   html+=`<h2>${b.title}</h2><p>${b.first}</p><div class="row">${action('move:'+R.mid,'Posisi kunci','btn')}${action('move:'+seq.length,'Lihat lanjutan','btn primary')}</div>`;
   html+=tip('Setelah '+format(words(b.y),R.mid),b.last);
  }
 }else if(view==='latihan'){
  html=top+`<div class="sectionline">${tabs('latihan/'+n+'/', ['Posisi X','Posisi Y'],m)}${turn}</div>`+notation();
  if(R.revealed){
   html+=`<h2>Contoh dari buku</h2><p><strong>${format(R.solution,R.mid)}</strong></p><p>${b.first}</p><div class="row">${action('end','Tunjukkan di papan','btn primary')}${link('latihan/'+n+'/'+m,'Ulangi','btn')}</div>`;
   html+=tip('Pertanyaan bab',unit.q+' '+unit.ans)+`<div class="row">${m===1?link('latihan/'+n+'/2','Coba posisi Y','btn'):action('done',mem.done[n]?'Bab selesai':'Tandai selesai','btn primary')}</div>`;
  }else{
   html+=`<h2>Langkah apa yang kamu pilih?</h2><p>${unit.q}</p>
   <p class="sub">Coba satu langkah di papan. Tulis alasannya dan perkirakan satu balasan lawan sebelum melihat contoh buku.</p>
   <textarea data-store="answers" data-key="${R.quizKey}" placeholder="Aku memilih … karena … Jika lawan …" aria-label="Alasan dan perkiraan balasan" rows="3">${txt(mem.answers[R.quizKey])}</textarea>
   <div class="row">${link('latihan/'+n+'/'+m+'/jawaban',icon('eye',18)+'Lihat pembahasan','btn primary')}${action('hint',icon('bulb',18)+'Petunjuk','btn')}</div>`;
  }
 }else if(view==='partai'){
  const [topic,x,y,q,a,review]=focus;
  html=`<div class="eyebrow">${game[0]} · ${game[1]}</div>`+top+`<p class="sub">${game[2]}, ${game[3]} · Hasil ${game[4]}</p>`+tabs('partai/'+g+'/', ['Jeda 1','Jeda 2','Jeda 3'],m);
  html+=`<p>${q}</p><div class="row">${action('move:'+x,'Posisi soal','btn')}${action('move:'+y,'Lihat kelanjutan','btn primary')}</div>`;
  if(idx>=y)html+=tip('Yang terjadi',a)+`<p>${review}</p>`;
  html+=notation();
 }else{
  html=top+notation()+`<p>${compare[4]}</p>`+tabs('banding/'+n+'/',[compare[6],compare[9]],m);
  if(m)html+=`<p>${compare[m===1?7:10]}</p>${action('move:'+R.mid,'Posisi sebelum keputusan','btn')}`;
  html+=tip('Bandingkan',compare[11].replace('di papan kiri','pada jalur pertama').replace('jalur kiri','jalur pertama'));
 }
 $('#lesson').innerHTML=html;
 const strip=$('.notation'),marker=$('.mv.current');
 if(marker&&strip)strip.scrollLeft=marker.offsetLeft-strip.clientWidth*.68;
}
function choices(){
 return `<div class="choices">${R.unit.lines.map((a,j)=>`<a class="choice" href="#bab/${R.n}/${j+1}" data-hover="${j}"><b class="letter">${'ABC'[j]}</b><strong>${a.label}</strong><span>${a.title}</span>${icon('next',19)}</a>`).join('')}</div>`
}
function show(title,body,cl=''){
 pause();if($('#board'))paint();
 modal.className=cl;
 modal.innerHTML=`<div class="modalhead"><h2 id="dialogTitle">${title}</h2>${btn('close','close','Tutup')}</div><div class="dialogbody">${body}</div>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function toc(saved=false){
 show(saved?'Bab tersimpan':'Daftar bab',`<div class="find">${icon('search',19)}<input type="search" id="find" aria-label="Cari bab" placeholder="Cari bab, pembukaan, atau notasi…" autocomplete="off"></div>
 <div class="filters">${['Semua','Putih','Hitam','Tersimpan'].map((s,i)=>action('filter:'+i,s,'filter'+(i===(saved?3:0)?' sel':''))).join('')}</div>
 <div id="toclist"></div>`,'drawer');
 R.filter=saved?3:0;filterBooks();
 if(innerWidth>700)$('#find').focus();
}
function filterBooks(){
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f. ]/g,'').replace(/([a-zA-Z][1-8]|^)[1-9][.]/g,'$1').toLowerCase();
 const q=$('#find').value.trim(),key=norm(q.replace(/\b\d+\.+/g,''));
 const list=chapters.filter(u=>(!q||(/^\d+$/.test(q)?u.n===+q:norm(u.name+' '+u.s+' '+group(u.n)+' '+u.lines.map(b=>b.title).join(' ')).includes(key)))&&(!R.filter||(R.filter===3?mem.bookmarks[u.n]:u.flip===(R.filter===2))));
 $('#toclist').innerHTML=groups.map((g,i)=>{
  const items=list.filter(u=>group(u.n)===g);
  return items.length?`<h3>${g}</h3>${items.map(u=>link((R.view==='latihan'?'latihan/':'bab/')+u.n,`<b>${pad(u.n)}</b><div>${u.name}<small>${format(words(u.s))}</small></div>${mem.bookmarks[u.n]?icon('tag',16,true):''}${mem.done[u.n]?icon('circle',19):icon('next',17)}`,'entry'+(u.n===R.n?' here':''))).join('')}`:''
 }).join('')||`<p class="sub">${R.filter===3&&!q?'Belum ada bab tersimpan. Ketuk ikon penanda di sebelah judul bab untuk menyimpannya.':'Tidak ada bab yang cocok. Coba nama atau notasi lain.'}</p>`;
}
function journal(){
 show('Catatan · Bab '+pad(R.n),`<h3>${R.unit.name}</h3><p class="sub">Catat keputusanmu, respons lawan, dan apa yang akan kamu coba lagi.</p>${R.seq?action('insert',icon('note',16)+'Sisipkan posisi saat ini','btn'):''}
 <textarea id="memo" rows="8" data-store="notes" data-key="${R.n}" aria-label="Catatan untuk bab ini" placeholder="Setelah … aku akan mencoba … karena …">${txt(mem.notes[R.n])}</textarea>
 <p class="sub">${storage?'Tersimpan otomatis di peramban ini.':'Penyimpanan peramban tidak tersedia.'}</p><div class="row">${action('close','Selesai','btn primary')}${link('progres','Lihat jurnal','btn')}</div>`);
}
function source(){
 let n=R.n;show('Rujukan bab',`<h3>${R.unit.name}</h3><p>Nomor halaman pada buku rujukan tercetak</p><p><strong>${R.unit.ref}</strong></p>
 ${pdf(17+5*(n-1)+(R.view==='latihan'?4:R.m))}<p>${link('pustaka/buku','Daftar buku dan arti kode','plain')}</p>
 <div class="row">${link('pustaka/video','Video pilihan','btn')}${link('pustaka/data','Frekuensi langkah','btn')}</div>
 <p class="sub">Urutan contoh sudah diperiksa legalitasnya. Penjelasan strategi mengikuti modul edisi pertama dan belum ditinjau oleh pelatih atau Stockfish.</p>`);
}


function library(){
 const tab=['buku','video','data','panduan'].includes(R.id)?R.id:'panduan';
 const nav=[['panduan','Materi & panduan'],['video','Video'],['data','Data pembukaan'],['buku','Sumber buku']];
 const refs=[['P','Chess Openings for White, Explained','Lev Alburt, Roman Dzindzichashvili & Eugene Perelshteyn · 2007','Repertoar 1.e4, Scotch Gambit, Grand Prix, Prancis dan Caro-Kann.'],['H','Chess Openings for Black, Explained','Lev Alburt, Roman Dzindzichashvili & Eugene Perelshteyn · 2005','Pertahanan Sisilia, ikatan Maróczy, Nimzo-India dan Bogo-India.'],['M14','Modern Chess Openings · Edisi 14','Nick de Firmian · 1999','Keluarga pembukaan dan perbandingan jalur Naga Dipercepat.'],['M15','Modern Chess Openings · Edisi 15','Nick de Firmian · 2008','Rujukan silang pembukaan terbuka, semi-terbuka, India, pion menteri, serta sayap.']];
 const files=[['Membaca_Pembukaan_Catur.pdf','Membaca Pembukaan Catur','216 halaman · Modul lengkap','book'],['Panduan_Belajar_Mandiri_Catur.pdf','Panduan belajar mandiri','22 halaman · Jurnal dan rubrik','file'],['Latihan_Pembukaan_Catur.pgn','Rekaman latihan','115 rekaman · PGN','grid']];
 let body='';
 if(tab==='panduan'){
  body=`<div class="resources">${files.map(([url,t,meta,ic])=>`<a href="${url}" ${ic==='grid'?'download':'target="_blank" rel="noopener"'} class="resource">${icon(ic,28)}<div><h3>${t}</h3><small>${meta}</small></div><b>${ic==='grid'?'Unduh PGN':'Buka PDF'}</b></a>`).join('')}</div>
   <h2>Mulai dari kebutuhanmu</h2><div class="paper rows">${[
   [6,'Belajar membaca notasi','Mengenali petak, giliran, tangkapan, skak, dan rokade.'],[10,'Tes awal','Jawab tiga soal sebelum memilih bab pertama.'],[16,'Memahami transposisi','Bandingkan frekuensi respons dan kenali urutan yang mencapai posisi sama.'],[194,'Panduan pengajar','Skenario kelas, praktik berpasangan, dan penilaian.'],[200,'Menyusun repertoar','Pilih respons yang bisa kamu jelaskan dari kedua sisi.']].map(([p,t,a])=>ext('Membaca_Pembukaan_Catur.pdf#page='+p,`<div><b>${t}</b><small>${a}</small></div><span>Hlm. ${p}</span>`,'resource')).join('')}</div>
   <div class="row">${link('progres','Buka jadwal empat minggu','btn primary')}${action('info','Cara memakai papan')}</div>`;
 }else if(tab==='video'){
  body=`<p>Putar video di YouTube dan gunakan pertanyaan di tiap judul untuk berlatih.</p><div class="cards">${videos.map(([code,h,by,ref,ask])=>ext('https://www.youtube.com/watch?v='+code,`<div class="eyebrow">${icon('box',22)} ${by} · ${ref.startsWith('Bab')?ref:'Hlm. '+ref}</div><h3>${h}</h3><p>${ask}</p>`,'paper')).join('')}</div>`;
 }else if(tab==='data'){
  body=`<p>Empat respons teratas dari setiap posisi. Angka menunjukkan frekuensi pilihan, bukan peluang menang. Setiap baris memakai posisi awal yang berbeda.</p>
   <div class="stats">${stats.map(([url,s,ls])=>`<div class="paper"><h3>${ext(url,format(words(s)))}</h3>${ls.map(([san,v])=>`<div class="stat"><b>${san}</b><i><em style="width:${v}%"></em></i><span>${v}%</span></div>`).join('')}</div>`).join('')}</div>
   <p class="sub">Cuplikan Lichess dalam modul, 20 Desember 2026. Filter 1000–2500, Bullet hingga Correspondence. Persentase dibulatkan. Pilih judul posisi untuk melihat data di Lichess.</p>`;
 }else{
  body=`<p>Kode di setiap bab mengacu ke nomor halaman cetak empat buku berikut.</p><div class="cards">${refs.map(([id,t,by,d])=>`<div class="paper"><div class="eyebrow">${id}</div><h3>${t}</h3><small>${by}</small><p>${d}</p></div>`).join('')}</div>
  <p>Pola kegiatan belajar diadaptasi dari <em>Start With English</em>, English Language Education, Cohort 2023, Sampoerna University (2025).</p>
  <p class="sub">Analisis strategi mengikuti edisi pertama modul dan belum divalidasi dengan Stockfish atau ditinjau pelatih profesional. Langkah alternatif yang legal tetap perlu dinilai di papan.</p>${pdf(207,'Rujukan lengkap')}`;
 }
 main.innerHTML=`<div class="page"><div class="eyebrow">Membaca Pembukaan Catur</div><h1>Pustaka</h1><div class="pagenav">${nav.map(([k,t])=>link('pustaka/'+k,t,k===tab?'active':'')).join('')}</div>${body}</div>`;
}
function progressPage(){
 const completed=count(),ns=chapters.filter(u=>mem.notes[u.n]||mem.answers[u.n+'-1']||mem.answers[u.n+'-2']);
 const plan=[['bab/12','bab/3','latihan/3'],['bab/3/3','bab/4','bab/3'],['bab/24','bab/25','latihan/26'],['partai/1','pustaka/panduan','bab/'+R.n]];
 main.innerHTML=`<div class="page"><div class="eyebrow">Belajar mandiri</div><h1>Progres belajar</h1>
 <div class="summary paper"><div><h2>${completed} dari 32 bab selesai</h2><div class="meter"><i style="width:${100*completed/32}%"></i></div></div>
 ${link('bab/'+R.n,'Lanjut bab '+pad(R.n),'btn primary')}${action('saved',icon('tag',17)+'Tersimpan')}</div>
 <p class="sub">${storage?'Progres dan catatan disimpan di peramban ini. Unduh jurnal sebelum berganti perangkat atau menghapus data situs.':'Penyimpanan peramban tidak tersedia. Unduh jurnal sebelum menutup halaman.'}</p>
 <div class="sectionline"><h2>Jurnal keputusan</h2>${action('export','Unduh jurnal')}</div>
 ${ns.length?ns.map(u=>`<details class="paper"><summary>Bab ${pad(u.n)} · ${u.name}</summary>${[mem.notes[u.n],mem.answers[u.n+'-1'],mem.answers[u.n+'-2']].map((a,i)=>a?`<p class="notetext"><b>${['Catatan','Jawaban X','Jawaban Y'][i]}</b><br>${txt(a)}</p>`:'').join('')}${link('bab/'+u.n,'Buka bab','plain')}</details>`).join(''):'<p>Gunakan “Catatan saya” di bawah papan. Catatan dan alasan yang kamu tulis di latihan akan muncul di sini.</p>'}
 <h2>Rencana empat minggu</h2><p class="sub">Tiga sesi 25 menit setiap minggu. Centang sesi setelah kamu berlatih. Nomor halaman merujuk ke modul utama, kecuali jika disebut panduan.</p>
 <div class="cards">${weeks.map(([label,...ls],i)=>`<div class="paper"><h3>Minggu ${label}</h3>${ls.map((t,j)=>`<div class="session"><input aria-label="Minggu ${i+1} sesi ${'ABC'[j]}" type="checkbox" data-store="sessions" data-key="${i}-${j}" ${checked(mem.sessions[i+'-'+j])}>${link(plan[i][j],t)}</div>`).join('')}</div>`).join('')}</div>
 <div class="row">${ext('Panduan_Belajar_Mandiri_Catur.pdf#page=15','Buka rubrik dan jadwal','btn')}${action('toc','Daftar bab')}</div></div>`;
}
function exportNotes(){
 let str='RUANG CATUR — JURNAL BELAJAR\n';
 for(const u of chapters){
  const id=u.n,blocks=[mem.notes[id],mem.answers[id+'-1'],mem.answers[id+'-2']];
  if(!blocks.some(Boolean)&&!mem.done[id]&&!mem.bookmarks[id])continue;
  str+='\nBab '+pad(id)+' · '+u.name+(mem.done[id]?' (selesai)':'')+(mem.bookmarks[id]?' ★':'')+'\n';
  blocks.forEach((a,i)=>{if(a)str+=['Catatan','Posisi X','Posisi Y'][i]+'\n'+a+'\n'});
 }
 weeks.forEach(([label,...ls],i)=>{str+='\nMinggu '+label+'\n';ls.forEach((t,j)=>str+=(mem.sessions[i+'-'+j]?'[x] ':'[ ] ')+t+'\n')});
 const el=document.createElement('a');el.download='Jurnal_Catur.txt';el.href=URL.createObjectURL(new Blob([str],{type:'text/plain;charset=utf-8'}));el.click();setTimeout(()=>URL.revokeObjectURL(el.href),4000);
}
function act(key){
 const [a,b]=key.split(':'),n=R.n;
 switch(a){
 case'flip': R.flip=!R.flip;paint();break;
 case'start':jump(0);break;case'back':jump(R.idx-1);break;case'next':jump(R.idx+1);break;case'end':jump(R.seq.length);break;case'move':jump(+b);break;
 case'play':toggle();break;
 case'sound':mem.sound=!mem.sound;save();sound();paint();break;
 case'promo':modal.close();playMove(R.promo.find(t=>t.promo===b));break;
 case'restore':route(true);break;
 case'toc':toc();break;
 case'saved':toc(true);break;
 case'filter':R.filter=+b;document.querySelectorAll('.filter').forEach((el,i)=>el.classList.toggle('sel',i===+b));filterBooks();break;
 case'bookmark':mem.bookmarks[n]=!mem.bookmarks[n];save();$('.stamp').outerHTML=bookmark(n);notify(mem.bookmarks[n]?'Bab tersimpan':'Penanda dihapus');break;
 case'close':modal.close();break;
 case'info':show('Belajar dengan papan',`<h3>1. Baca posisi</h3><p>Petak kuning menunjukkan langkah terakhir. Ketuk notasi untuk meninjau posisi sebelumnya atau gunakan tombol putar di bawah papan.</p><h3>2. Uji keputusanmu</h3><p>Ketuk buah lalu pilih petak tujuan. Titik menandai langkah legal, lingkaran menandai tangkapan. Pilih salah satu cabang untuk membaca alasannya.</p><h3>3. Coba dari sisi lain</h3><p>Balik papan untuk melihat rencana lawan. Gunakan tombol kiri dan kanan pada papan ketik untuk menelusuri langkah.</p>${ext('Panduan_Belajar_Mandiri_Catur.pdf','Buka panduan lengkap','btn primary')}`);break;
 case'games':show('Partai klasik',games.map(([a,b,c,y],i)=>link('partai/'+(i+1),`<div><b>${a} · ${b}</b><small>${c}, ${y}</small></div>${icon('next',18)}`,'entry')).join(''));break;
 case'source':source();break;
 case'journal':journal();break;
 case'insert':{const el=$('#memo');el.value+=(el.value?'\n':'')+(format(R.seq.slice(0,R.idx))||'Posisi awal')+'\n';mem.notes[n]=el.value;save();el.focus();break}
 case'hint':show('Petunjuk',`<p>${R.b.first}</p><p>Periksa skak dan tangkapan lawan sebelum menentukan langkah.</p>`);break;
 case'done':mem.done[n]=!mem.done[n];save();header();document.querySelectorAll('[data-action=done]').forEach(el=>{el.innerHTML=icon('circle',18)+(mem.done[n]?'Bab selesai':'Tandai selesai');el.classList.toggle('complete',mem.done[n])});notify(mem.done[n]?'Bab '+pad(n)+' ditandai selesai':'Bab '+pad(n)+' dapat dipelajari lagi');break;
 case'export':exportNotes();break;
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;
 if(el.dataset.action)act(el.dataset.action);
 else if(el.hasAttribute('data-sq'))square(+el.dataset.sq);
 else if(el.tagName==='A'&&el.getAttribute('href')?.startsWith('#')&&modal.open)modal.close();
});
document.addEventListener('input',e=>{
 const t=e.target;if(t.id==='find')filterBooks();
 if(t.dataset.store){mem[t.dataset.store][t.dataset.key]=t.type==='checkbox'?t.checked:t.value;save()}
});
document.addEventListener('keydown',e=>{
 if(modal.open||e.altKey||e.metaKey||e.ctrlKey||!$('#board')||e.target.matches('textarea,input'))return;
 if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();act({ArrowLeft:'back',ArrowRight:'next',Home:'start',End:'end'}[e.key])}
});
document.addEventListener('pointerover',e=>{const a=e.target.closest('[data-hover]');if(a)preview(+a.dataset.hover)});
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-hover]'))preview(null)});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
window.addEventListener('hashchange',()=>route());route();
