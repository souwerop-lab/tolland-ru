(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const slug=document.body.dataset.slug,p=window.findProduct(slug);
const root=document.body.dataset.root||'';
const GAL=['front','34','back','detail'];
const LABEL={front:'вид спереди','34':'вид в три четверти',back:'вид сзади',detail:'крупный план ткани и деталей',spin:'обзор 360 градусов'};
let colour=new URLSearchParams(location.search).get('c');if(!p.colours.find(c=>c.id===colour))colour=p.colours[0].id;
let size=null,view='front';
const cobj=()=>p.colours.find(x=>x.id===colour);
const file=(c,v,w)=>`${root}assets/img/p/${slug}-${c}-${(v==='front'&&(w==='640'||w==='1280'))?w:v+'-'+w}.webp`;
const stage=$('#stage'),m=$('#mainimg'),zl=$('#zl'),zi=$('#zi'),enl=$('#enl');
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let spin=null;
function ensureSpin(){if(!spin)spin=window.TollandSpin.mount(stage,{root,slug,colour,name:p.name,colourName:()=>cobj().name.toLowerCase()});return spin}
/* ---- показ ---- */
function paint(){
 const c=cobj();
 $('#cname').textContent=c.name.toLowerCase();
 const isSpin=view==='spin';
 stage.classList.toggle('is-spin',isSpin);
 if(isSpin){ensureSpin().start(colour);enl.hidden=true}
 else{if(spin&&spin.active)spin.stop();enl.hidden=false;
  m.src=file(colour,view,'1280');m.srcset=`${file(colour,view,'640')} 640w, ${file(colour,view,'1280')} 1280w`;m.alt=`${p.name}, ${c.name.toLowerCase()}, ${LABEL[view]}`;
  zloaded=false;zi.removeAttribute('src');zsrc=file(colour,view,'z')}
 $$('.thumbs button').forEach(b=>{const v=b.dataset.v;b.setAttribute('aria-pressed',v===view);const i=b.querySelector('img');if(i){const vv=v==='spin'?'34':v;i.src=file(colour,vv,'640')}});
 $$('.sw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===colour));
 const url=new URL(location);url.searchParams.set('c',colour);history.replaceState(history.state,'',url);
 document.title=`${p.name}, ${c.name} | Tolland`;
}
$$('.thumbs button').forEach(b=>b.onclick=()=>{view=b.dataset.v;paint()});
$$('.sw button').forEach(b=>b.onclick=()=>{colour=b.dataset.c;if(spin&&spin.active)spin.setColour(colour);paint()});
/* ---- приближение при наведении ---- */
let zsrc='',zloaded=false,zhover=false;
const fine=matchMedia('(hover:hover) and (pointer:fine)');
function loadZ(){if(zloaded||!zsrc)return Promise.resolve();return new Promise(res=>{const s=zsrc;zi.onload=()=>{zloaded=true;res()};zi.src=s;zi.decode&&zi.decode().then(()=>{zloaded=true;res()},()=>{})})}
function moveZ(e){
 if(view==='spin'||!zloaded)return;
 const r=stage.getBoundingClientRect(),ir=m.getBoundingClientRect();
 /* кадр 3:4 вписан в рамку (contain); рамка того же вида на ПК, но считаем честно */
 const ar=3/4;let iw=r.width,ih=r.height;if(iw/ih>ar)iw=ih*ar;else ih=iw/ar;
 const ox=(r.width-iw)/2,oy=(r.height-ih)/2;
 const px=Math.min(Math.max(e.clientX-r.left,ox),ox+iw),py=Math.min(Math.max(e.clientY-r.top,oy),oy+ih);
 const z=2;zi.style.width=iw*z+'px';zi.style.height=ih*z+'px';
 zi.style.transform=`translate3d(${px-(px-ox)*z}px,${py-(py-oy)*z}px,0)`;
}
function overZ(on){zhover=on;zl.classList.toggle('on',on&&zloaded&&view!=='spin')}
stage.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||!fine.matches||view==='spin')return;zl.classList.add('smooth');loadZ().then(()=>{if(zhover){moveZ(lastE);overZ(true)}});zhover=true;lastE=e});
let lastE=null;
stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!fine.matches)return;lastE=e;if(!zhover)return;if(zloaded&&!zl.classList.contains('on'))overZ(true);moveZ(e)});
stage.addEventListener('pointerleave',()=>overZ(false));
/* ---- полноэкранный просмотр: касание, кнопка «Enlarge», щипок ---- */
const fsv=$('#fsv'),fsi=$('#fsi'),fsb=$('#fsb'),fsc=$('#fsc');
let fsOpen=false,fsPushed=false,sc=1,tx=0,ty=0;
function fsApply(){fsi.style.transform=`translate3d(${tx}px,${ty}px,0) scale(${sc})`}
function fsClamp(){const w=fsi.offsetWidth*sc,h=fsi.offsetHeight*sc,mx=Math.max(0,(w-fsb.clientWidth)/2),my=Math.max(0,(h-fsb.clientHeight)/2);tx=Math.min(mx,Math.max(-mx,tx));ty=Math.min(my,Math.max(-my,ty))}
const pageInert=v=>[...document.body.children].forEach(e=>{if(e!==fsv&&e.tagName!=='SCRIPT'&&!e.classList.contains('skip'))e.inert=v});
function openFs(o={}){if(fsOpen||view==='spin')return;fsOpen=true;sc=1;tx=ty=0;fsApply();fsi.src=file(colour,view,'z');fsi.alt=m.alt;fsv.hidden=false;document.body.classList.add('fs-open');pageInert(true);
 if(o.direct){history.replaceState({fs:1},'',location.pathname+location.search+'#zoom')}else{history.pushState({fs:1},'',location.pathname+location.search+'#zoom');fsPushed=true}
 fsc.focus({preventScroll:true})}
function domCloseFs(){fsOpen=false;fsv.hidden=true;document.body.classList.remove('fs-open');pageInert(false);enl.focus({preventScroll:true})}
function closeFs(){if(!fsOpen)return;domCloseFs();if(fsPushed){fsPushed=false;history.back()}else if(location.hash==='#zoom')history.replaceState(null,'',location.pathname+location.search)}
addEventListener('popstate',()=>{if(fsOpen&&location.hash!=='#zoom'){fsPushed=false;domCloseFs()}else if(!fsOpen&&location.hash==='#zoom'){fsPushed=true;openFs({direct:true});fsPushed=true}});
fsc.onclick=closeFs;enl.onclick=()=>openFs();
addEventListener('keydown',e=>{if(!fsOpen)return;if(e.key==='Escape')closeFs();else if(e.key==='Tab'){e.preventDefault();fsc.focus()}else if(e.key==='+'||e.key==='='){sc=Math.min(5,sc*1.3);fsClamp();fsApply()}else if(e.key==='-'){sc=Math.max(1,sc/1.3);fsClamp();fsApply()}});
/* касание рамки открывает просмотр (на мыши — наведение) */
let tapX=0,tapY=0,tapT=0;
stage.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;tapX=e.clientX;tapY=e.clientY;tapT=performance.now()});
stage.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'||view==='spin'||e.target.closest('.spinui,.enl'))return;if(Math.hypot(e.clientX-tapX,e.clientY-tapY)<10&&performance.now()-tapT<500)openFs()});
/* жесты в просмотре */
const ptrs=new Map();let d0=0,s0=1,lt=0;
fsb.addEventListener('pointerdown',e=>{fsb.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptrs.size===2){const [a,b]=[...ptrs.values()];d0=Math.hypot(a.x-b.x,a.y-b.y);s0=sc}
 if(ptrs.size===1){const n=performance.now();if(n-lt<300){sc=sc>1.2?1:2.5;if(sc===1)tx=ty=0;fsClamp();fsApply()}lt=n}});
fsb.addEventListener('pointermove',e=>{const o=ptrs.get(e.pointerId);if(!o)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;
 if(ptrs.size===2){const [a,b]=[...ptrs.values()];sc=Math.min(5,Math.max(1,s0*Math.hypot(a.x-b.x,a.y-b.y)/d0))}else if(sc>1){tx+=dx;ty+=dy}
 fsClamp();fsApply()});
['pointerup','pointercancel'].forEach(t=>fsb.addEventListener(t,e=>{ptrs.delete(e.pointerId)}));
fsb.addEventListener('wheel',e=>{e.preventDefault();sc=Math.min(5,Math.max(1,sc*(e.deltaY<0?1.15:1/1.15)));fsClamp();fsApply()},{passive:false});
/* ---- размер и корзина ---- */
const sz=$('#sz');
sz.querySelectorAll('button').forEach(b=>b.onclick=()=>{sz.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));size=b.textContent;sz.classList.remove('bad');$('#szerr').textContent=''});
if(p.sizes.length===1){const b=sz.querySelector('button');b.setAttribute('aria-pressed','true');size=b.textContent}
$('#add').onclick=()=>{if(!size){sz.classList.add('bad');$('#szerr').textContent='Выберите размер';sz.scrollIntoView({block:'center',behavior:'auto'});sz.querySelector('button').focus({preventScroll:true});return}
 window.Cart.add(slug,colour,size);window.Cart.bump();window.toast(`В\u00a0корзине: ${p.name}${p.sizes.length>1?', размер\u00a0'+size:''}`);$('#added').hidden=false};
paint();
if(location.hash==='#zoom')openFs({direct:true});
/* ---- прогрев после первого экрана: другие виды, другой цвет, кадры 360° ---- */
const warm=()=>{const L=[];GAL.forEach(v=>L.push(file(colour,v,'1280')));p.colours.filter(c=>c.id!==colour).forEach(c=>GAL.forEach(v=>L.push(file(c.id,v,'1280'))));
 L.forEach((s,i)=>setTimeout(()=>{const im=new Image();im.decoding='async';im.src=s},i*60));
 setTimeout(()=>{p.colours.forEach(c=>window.TollandSpin.warm(root,slug,c.id))},L.length*60+400)};
addEventListener('load',()=>{(window.requestIdleCallback||setTimeout)(()=>setTimeout(warm,1200))});
})();
