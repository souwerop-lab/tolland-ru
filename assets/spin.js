/* 360°: восемь кадров через 45°. Кадры 0..4 — файлы (спереди, 3/4, сбоку, 3/4 сзади, сзади), 5..7 — те же 3, 2, 1 зеркально.
   Угол непрерывный (градусы, float). Между соседними кадрами — наложение по доле угла (нижний кадр непрозрачный, верхний с долей прозрачности).
   Кнопки ◀ ▶: удержание — постоянная скорость (оборот за ~3,5 с), отпустил — мягкая остановка, короткий клик — поворот на одну позицию.
   Перетаскивание мышью и пальцем — угол следует за пальцем, после отпускания короткая инерция. Стрелки с клавиатуры — шаг 45°.
   prefers-reduced-motion: без наложения и без плавности, шаги по 45° (удержание — шаг каждые 260 мс). Автоповорота нет. */
(()=>{
const SV=['front','34','side','34b','back'];
const frame=k=>{k=((k%8)+8)%8;return k<=4?{v:SV[k],flip:false}:{v:SV[8-k],flip:true}};
const url=(root,slug,col,v)=>`${root}assets/img/p/${slug}-${col}-${v}-s.webp`;
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const CH='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
const SPEED=104;      /* °/с при удержании: оборот за ~3,5 с */
const RAMP=.18;       /* с: разгон до полной скорости */
const COAST=.14;      /* с: постоянная времени остановки после отпускания */
const TAP_MS=240;     /* короче — это клик: один шаг */
const W0=.28,W1=.72;  /* наложение идёт в средней части между кадрами, у самих кадров — короткая «полка» без двоения */
const ss=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const mod=(a,n)=>((a%n)+n)%n;
window.TollandSpin={
 warm(root,slug,col){SV.forEach(v=>{const i=new Image();i.decoding='async';i.src=url(root,slug,col,v)})},
 mount(host,o){
  let a=0,col=o.colour,on=false;
  const stack=document.createElement('div');stack.className='spinstack';stack.setAttribute('role','img');
  const ui=document.createElement('div');ui.className='spinui';ui.setAttribute('role','group');ui.setAttribute('aria-label','Повернуть вид');
  ui.innerHTML=`<button type="button" class="sb" data-d="-1" aria-label="Повернуть влево">${CH}<path d="M15 5l-7 7 7 7"/></svg></button><span class="deg" aria-hidden="true">0°</span><button type="button" class="sb" data-d="1" aria-label="Повернуть вправо">${CH}<path d="M9 5l7 7-7 7"/></svg></button>`;
  host.append(stack,ui);
  const deg=ui.querySelector('.deg');
  /* по одному img на каждую из 8 позиций: кадр и зеркало не меняют src на лету */
  const imgs=[...Array(8)].map((_,k)=>{const f=frame(k),i=document.createElement('img');i.className='sf'+(f.flip?' flip':'');i.alt='';i.decoding='async';i.draggable=false;i.dataset.v=f.v;stack.appendChild(i);return i});
  function paintSrc(){imgs.forEach(i=>{i.src=url(o.root,o.slug,col,i.dataset.v)})}
  let lastD=-1,lastLo=-1,lastHi=-1,lastT=-1;
  function render(){
   const sn=reduce();
   const aa=mod(a,360),x=sn?Math.round(aa/45)*45:aa;
   const k=x/45,lo=Math.floor(k+1e-9)%8,t=sn?0:ss((k-Math.floor(k+1e-9)-W0)/(W1-W0)),hi=(lo+1)%8;
   if(lo!==lastLo||hi!==lastHi||t!==lastT){
    imgs.forEach((i,j)=>{const show=j===lo||(t>0&&j===hi);i.classList.toggle('on',show);i.style.opacity=j===lo?1:(j===hi&&t>0?t:0)});
    /* нижним слоем лежит кадр, который уходит; верхний — приходящий */
    imgs[lo].style.zIndex=1;imgs[hi].style.zIndex=2;
    lastLo=lo;lastHi=hi;lastT=t;
   }
   const d=Math.round(x)%360;
   if(d!==lastD){lastD=d;deg.textContent=d+'°';if(o.onStep)o.onStep(d)}
  }
  let labelT=0;
  function label(){clearTimeout(labelT);labelT=setTimeout(()=>{stack.setAttribute('aria-label',`${o.name}, ${o.colourName?o.colourName():col}, повёрнуто на ${Math.round(mod(a,360))%360} градусов`)},250)}
  /* --- движение --- */
  let v=0,mode='idle',dir=0,target=0,raf=0,tPrev=0,dragging=false;
  function loop(ts){
   const dt=Math.min(.05,(ts-tPrev)/1000||.016);tPrev=ts;
   if(mode==='hold'){const vt=dir*SPEED;const dv=vt-v,mx=SPEED/RAMP*dt;v+=Math.abs(dv)<=mx?dv:Math.sign(dv)*mx;a+=v*dt}
   else if(mode==='seek'){ /* критически демпфированная пружина к ближайшей позиции, скорость не рвётся */
    const w=13,e=target-a;const acc=w*w*e-2*w*v;v+=acc*dt;a+=v*dt;
    if(Math.abs(e)<.15&&Math.abs(v)<2){a=target;v=0;mode='idle'}}
   else if(mode==='coast'){v*=Math.exp(-dt/COAST);a+=v*dt;if(Math.abs(v)<3){v=0;mode='idle'}}
   render();
   if(mode==='idle'||!on){raf=0;if(mode==='idle'){a=mod(a,360);label()}return}
   raf=requestAnimationFrame(loop);
  }
  function kick(){if(!raf){tPrev=performance.now();raf=requestAnimationFrame(loop)}}
  /* ближайшая позиция кадра строго впереди по направлению d */
  const nextPos=(x,d)=>d>0?(Math.floor(x/45+1e-6)+1)*45:(Math.ceil(x/45-1e-6)-1)*45;
  /* шаг на одну позицию (клавиатура, клик без указателя, reduced-motion) */
  function step(d){
   if(reduce()){mode='idle';v=0;a=Math.round(mod(a,360)/45)*45+d*45;render();a=mod(a,360);label();return}
   target=mode==='seek'?target+d*45:nextPos(a,d);   /* несколько шагов подряд копятся */
   mode='seek';kick()
  }
  /* --- кнопки: клик = шаг, удержание = непрерывно --- */
  let ht=0,tmr=0,pressT=0,pressD=0,pressA=0,pressSeek=null,held=false;
  const stopTimers=()=>{clearTimeout(ht);clearInterval(tmr);ht=tmr=0};
  function release(){
   stopTimers();
   if(!held)return;held=false;
   if(reduce())return;
   if(performance.now()-pressT<TAP_MS){mode='seek';target=pressSeek!==null?pressSeek+pressD*45:nextPos(pressA,pressD)}
   else mode='coast';
   kick();
  }
  ui.querySelectorAll('.sb').forEach(b=>{const d=+b.dataset.d;
   b.addEventListener('pointerdown',e=>{if(e.button>0||!on)return;e.preventDefault();b.setPointerCapture&&b.setPointerCapture(e.pointerId);
    stopTimers();held=true;pressT=performance.now();pressD=d;pressA=a;pressSeek=mode==='seek'?target:null;
    if(reduce()){step(d);ht=setTimeout(()=>{tmr=setInterval(()=>step(d),260)},380);return}
    dir=d;mode='hold';kick()});
   ['pointerup','pointercancel','lostpointercapture','blur'].forEach(t=>b.addEventListener(t,release));
   b.addEventListener('contextmenu',e=>e.preventDefault());
   b.addEventListener('click',e=>{if(e.detail===0)step(d)}); /* с клавиатуры: Enter и пробел */
  });
  /* --- перетаскивание --- */
  let sx=0,a0=0,per=34,vs=[];
  host.addEventListener('pointerdown',e=>{if(!on||e.target.closest('.spinui')||e.button>0)return;dragging=true;mode='idle';v=0;sx=e.clientX;a0=a;per=Math.max(34,host.clientWidth/9);vs=[{t:e.timeStamp,x:e.clientX}];host.setPointerCapture(e.pointerId);host.classList.add('drag')});
  host.addEventListener('pointermove',e=>{if(!dragging)return;
   const dx=e.clientX-sx;
   if(reduce()){const n=Math.trunc(dx/per);if(n){step(n);sx+=n*per}return}
   a=a0+dx/per*45;render();
   vs.push({t:e.timeStamp,x:e.clientX});while(vs.length>2&&e.timeStamp-vs[0].t>90)vs.shift()});
  const end=e=>{if(!dragging)return;dragging=false;host.classList.remove('drag');
   if(reduce()||!vs.length)return;
   const f=vs[0],l=vs[vs.length-1],dt=(l.t-f.t)/1000;
   if(dt>.01&&e&&e.type==='pointerup'&&e.timeStamp-l.t<80){v=Math.max(-300,Math.min(300,(l.x-f.x)/dt/per*45*.7));mode='coast';kick()}
   else label()};
  ['pointerup','pointercancel'].forEach(t=>host.addEventListener(t,end));
  host.addEventListener('contextmenu',e=>{if(on)e.preventDefault()});
  host.addEventListener('keydown',e=>{if(!on)return;if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='ArrowRight'){e.preventDefault();step(1)}});
  return{
   start(c){if(c&&c!==col){col=c}paintSrc();if(!on){a=0;v=0;mode='idle';lastLo=-1}on=true;host.classList.add('spinning');render();label()},
   stop(){on=false;mode='idle';v=0;held=false;stopTimers();cancelAnimationFrame(raf);raf=0;host.classList.remove('spinning','drag');dragging=false},
   setColour(c){col=c;if(on){paintSrc()}},
   setProduct(slug,c,name){o.slug=slug;o.name=name;col=c},
   get active(){return on},
   get angle(){return mod(a,360)}
  }
 }
};
})();
