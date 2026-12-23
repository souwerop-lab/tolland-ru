(()=>{
const $=s=>document.querySelector(s);
const RAIL=window.TOLLAND_RAIL;
const ORDER=[0,1,2,3,4,5,6,7,1,0,3,2,5,4,7,6];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches||/static/.test(location.search);
const root=document.documentElement;
let u=1,W=0,phone=false,cfg;
const zone=$('#zone'),gs=$('#gs');
const prod=s=>window.findProduct(s);
const pieces=ORDER.map((k,i)=>{const r=RAIL[k],p=prod(r.slug),c=p.colours.find(x=>x.id===r.colour);
 const g=document.createElement('div');g.className='g';
 g.innerHTML=`<div class="shadow"></div><div class="drop"><div class="sway"><div class="lift"><img class="face" src="assets/img/rail/${r.img}.webp" alt="" width="330" height="508"><div class="tag"><i></i><em>${window.fmt(p.price)}</em></div></div></div></div><button class="hitb" tabindex="0" aria-label="Рассмотреть: ${p.name}, ${c.name.toLowerCase()}, ${window.fmt(p.price)}"></button>`;
 gs.appendChild(g);return{el:g,k,i,drop:g.querySelector('.drop'),sway:g.querySelector('.sway'),tag:g.querySelector('.tag'),face:g.querySelector('.face'),shadow:g.querySelector('.shadow'),hit:g.querySelector('.hitb'),a:0,av:0,off:0,x:0,name:p.name,colour:c.name,price:p.price}});
pieces.forEach((p,i)=>{p.tag.style.transform=`rotate(${[-5,4,-3,6,-4,3,-6,4,-3,5][i%10]}deg)`;p.hit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openQV(i)}});p.hit.addEventListener('focus',()=>{if(!p.hit.matches(':focus-visible'))return;setHover(i);const d=p.x-innerWidth/2;if(Math.abs(d)>innerWidth*.35)target=Math.max(0,Math.min(maxS,target+d))});p.hit.addEventListener('blur',()=>setHover(-1))});
function railY(x){const t=(x-W/2)/(W/2);return(cfg.top+cfg.sag*(1-t*t))*u}
let target=0,cur=0,vel=0,maxS=0,hov=-1,dragging=false,qvOpen=false;
function layout(){
 phone=innerWidth<=820;u=parseFloat(getComputedStyle(root).getPropertyValue('--u'))||1;
 const fh=Math.min(1,Math.max(.78,(innerHeight-250)/594));root.classList.toggle('short',phone&&innerHeight<790);cfg=phone?{top:292-260,sag:30,gap:165*(.4+.6*fh),gs:.6*fh,start:90}:{top:40,sag:74,gap:335,gs:.92,start:140};
 W=innerWidth;
 maxS=Math.max(0,(2*cfg.start+(pieces.length-1)*cfg.gap)*u-W);
 const y0=railY(0),yc=2*railY(W/2)-y0;
 const d=`M0 ${y0} Q ${W/2} ${yc} ${W} ${y0}`;
 [['r1',3,4],['r2',5.2,0],['r3',1.1,-1.3]].forEach(([id,w,dy])=>{const el=$('#'+id);el.setAttribute('d',d);el.setAttribute('stroke-width',w*u);el.setAttribute('transform',`translate(0 ${dy*u})`)});
 const s=cfg.gs*u,k=cfg.gs/.48;
 pieces.forEach(p=>{p.face.style.width=330*s+'px';p.face.style.left=-165*s+'px';p.face.style.height=508*s+'px';
  p.shadow.style.width=110*k*u+'px';p.shadow.style.left=-55*k*u+'px';p.shadow.style.top=(RAIL[p.k].bot*508*s+(phone?-14:2)*u)+'px';
  p.hit.style.width=cfg.gap*u+'px';p.hit.style.left=-cfg.gap*u/2+'px';p.hit.style.height=508*s+'px'});
 pager();
}
function frame(){
 const prev=cur;cur+=(target-cur)*.085;vel=cur-prev;
 pieces.forEach((p,i)=>{
  const dI=hov<0?9:i-hov,sg=Math.sign(dI),m=[0,50,24,9,0][Math.min(Math.abs(dI),4)]*(cfg.gs/.48)*u*.55;
  p.off+=((hov<0||phone?0:sg*m)-p.off)*.16;
  const x=(cfg.start+i*cfg.gap)*u-cur+p.off;p.x=x;
  p.el.style.transform=`translate3d(${x}px,${railY(x)-3*u}px,0)`;
  if(!reduce){const ta=Math.max(-7,Math.min(7,-vel*.22*(phone?1.4:1)));p.av+=(ta-p.a)*.05;p.av*=.88;p.a+=p.av;p.sway.style.transform=`rotate(${p.a}deg)`}
 });
 $('#pbar').style.left=(maxS?cur/maxS*58:0)+'%';
 requestAnimationFrame(frame)}
function pager(){const pv=$('#prev'),nx=$('#next');if(pv)pv.disabled=target<=1;if(nx)nx.disabled=target>=maxS-1}
function go(d){target=Math.max(0,Math.min(maxS,target+d*cfg.gap*u*1.5));pager()}
$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);
addEventListener('wheel',e=>{if(qvOpen){e.preventDefault();return}if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&e.target.closest&&e.target.closest('#zone')){e.preventDefault();target=Math.max(0,Math.min(maxS,target+e.deltaX*.9));pager()}},{passive:false});
let sx=0,st=0,moved=false,lastT=0,lastX=0,rv=0,downPick=-1;
zone.addEventListener('pointerdown',e=>{if(qvOpen||(e.target.closest('.hitb')&&0))return;dragging=true;moved=false;sx=e.clientX;st=target;lastX=e.clientX;lastT=performance.now();rv=0;zone.setPointerCapture(e.pointerId)});
zone.addEventListener('pointermove',e=>{if(dragging){const dx=e.clientX-sx;if(Math.abs(dx)>6){moved=true;zone.classList.add('drag');setHover(-1)}
  if(moved){target=Math.max(0,Math.min(maxS,st-dx*1.15));const n=performance.now();rv=(e.clientX-lastX)/(n-lastT||1);lastX=e.clientX;lastT=n}}
 else if(e.pointerType==='mouse'){setHover(pick(e.clientX))}});
const up=e=>{if(!dragging)return;dragging=false;zone.classList.remove('drag');if(moved){target=Math.max(0,Math.min(maxS,target-rv*260));pager()}else{const i=pick(e.clientX);if(i>=0)openQV(i)}};
zone.addEventListener('pointerup',up);zone.addEventListener('pointercancel',()=>{dragging=false;zone.classList.remove('drag')});
zone.addEventListener('pointerleave',()=>{if(!dragging)setHover(-1)});
function pick(cx){let b=-1,bd=1e9;pieces.forEach((p,i)=>{const d=Math.abs(p.x-cx);if(d<cfg.gap*u/2&&d<bd){bd=d;b=i}});return b}
function setHover(i){if(i===hov)return;if(hov>=0)pieces[hov].el.classList.remove('hov');hov=i;
 if(i>=0){const p=pieces[i];p.el.classList.add('hov');p.el.style.zIndex=5;$('#lname').textContent=p.name+', '+p.colour.toLowerCase();$('#lprice').textContent=window.fmt(p.price);document.body.classList.add('hasHover')}
 else{pieces.forEach(p=>p.el.style.zIndex='');document.body.classList.remove('hasHover')}}
addEventListener('keydown',e=>{if(qvOpen){if(e.key==='Escape')closeQV();if(e.key==='Tab'){const f=[...$('#qv').querySelectorAll('button:not([disabled]),a')].filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],b=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}}return}
 if(e.target.closest&&e.target.closest('input,select,textarea'))return;if(e.key==='ArrowRight')go(.66);if(e.key==='ArrowLeft')go(-.66)});
/* quick view */
let qi=0,qsize=null,opener=null;
let qsp=null;
function stopQSpin(){const e=$('#qspin');if(qsp&&qsp.active)qsp.stop();e.hidden=true;$('#qv').classList.remove('spin');$('#qimg').hidden=false;const tb=$('#turnb');tb.dataset.on='';tb.textContent='Обзор 360°'}
function startQSpin(p,c){const e=$('#qspin');if(!qsp)qsp=window.TollandSpin.mount(e,{root:'',slug:p.slug,colour:c.id,name:p.name});qsp.setProduct(p.slug,c.id,p.name);e.hidden=false;$('#qv').classList.add('spin');$('#qimg').hidden=true;qsp.start(c.id);const f=e.querySelector('.sb');if(f)f.focus({preventScroll:true})}
let qvPushed=false;
function openQV(i,opt={}){qi=i;const pc=pieces[i],r=RAIL[pc.k],p=prod(r.slug),c=p.colours.find(x=>x.id===r.colour);qvOpen=true;qsize=null;opener=pc.hit;setHover(-1);
 const img=$('#qimg');img.hidden=false;img.src=`assets/img/p/${p.slug}-${c.id}-1280.webp`;img.alt=`${p.name}, ${c.name}`;
 stopQSpin();const tb=$('#turnb');tb.hidden=false;
 tb.onclick=()=>{if(tb.dataset.on){stopQSpin()}else{startQSpin(p,c);tb.dataset.on='1';tb.textContent='К фото'}};
 $('#qc').textContent=`${(i%RAIL.length)+1} / ${RAIL.length}`;$('#qn').textContent=p.name+', '+c.name.toLowerCase();$('#qp').textContent=window.fmt(p.price);
 $('#qlink').href=`products/${p.slug}.html?c=${c.id}`;$('#qm').textContent=p.kind;
 const sz=$('#sz');sz.innerHTML=p.sizes.map(s=>`<button type="button" aria-pressed="false">${s}</button>`).join('');sz.classList.remove('bad');$('#szerr').textContent='';
 sz.querySelectorAll('button').forEach(b=>b.onclick=()=>{sz.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));qsize=b.textContent;sz.classList.remove('bad');$('#szerr').textContent=''});
 const a=$('#addc');a.disabled=false;a.textContent='В корзину';
 {const u=new URL(location.href);u.searchParams.set('item',p.slug);u.searchParams.set('c',c.id);
  if(opt.fromHistory){qvPushed=true}
  else if(opt.wasOpen)history.replaceState({qv:1},'',u);
  else if(opt.direct){history.replaceState({qv:1},'',u);qvPushed=false}
  else{history.pushState({qv:1},'',u);qvPushed=true}}
 document.body.classList.add('qv-open');$('#page').inert=true;$('#qv').setAttribute('aria-hidden','false');$('#page').setAttribute('aria-hidden','true');
 const q=$('#qimg');const r0=pc.face.getBoundingClientRect();
 requestAnimationFrame(()=>{$('#close').focus({preventScroll:true});const to=q.getBoundingClientRect();{const tbn=$('#turnb');if(tbn&&!phone){tbn.style.left=(to.left+to.width/2)+'px';tbn.style.bottom='auto';tbn.style.top=(to.bottom+14)+'px'}else if(tbn){tbn.style.left='';tbn.style.bottom='';tbn.style.top=''}const rd=$('#rod');if(rd&&r.hx!=null){rd.style.left=(to.left+r.hx*to.width)+'px';rd.style.height=Math.max(0,to.top+r.hy*to.height-2)+'px'}}if(!reduce&&to.height&&!opt.direct&&!opt.fromHistory){const sc=r0.height/to.height;q.animate([{transform:`translateX(-50%) translate(${r0.left+r0.width/2-(to.left+to.width/2)}px,${r0.top-to.top}px) scale(${sc})`,opacity:.6},{transform:'translateX(-50%)',opacity:1}],{duration:700,easing:'cubic-bezier(.22,1,.36,1)'})}})}
function domCloseQV(){qvOpen=false;document.body.classList.remove('qv-open');$('#page').inert=false;$('#page').removeAttribute('aria-hidden');$('#qv').setAttribute('aria-hidden','true');stopQSpin();if(opener)opener.focus({preventScroll:true})}
function closeQV(){if(!qvOpen)return;domCloseQV();if(qvPushed){qvPushed=false;history.back()}else{const u=new URL(location.href);if(u.searchParams.has('item')){u.searchParams.delete('item');u.searchParams.delete('c');history.replaceState(null,'',u)}}}
addEventListener('popstate',()=>{const sp=new URL(location.href).searchParams,it=sp.get('item');
 if(qvOpen&&!it){qvPushed=false;domCloseQV()}
 else if(it){const k=pieces.findIndex(pc=>RAIL[pc.k].slug===it&&(!sp.get('c')||RAIL[pc.k].colour===sp.get('c')));const j=k>=0?k:pieces.findIndex(pc=>RAIL[pc.k].slug===it);if(j>=0)openQV(j,{fromHistory:true,wasOpen:qvOpen})}});
$('#close').onclick=closeQV;
$('#addc').onclick=()=>{if(!qsize){$('#sz').classList.add('bad');$('#szerr').textContent='Выберите размер';$('#sz').querySelector('button').focus();return}
 stopQSpin();const a=$('#addc');a.disabled=true;a.innerHTML='<span class="sp"></span> Добавляем…';
 const pc=pieces[qi],r=RAIL[pc.k];
 setTimeout(()=>{const q=$('#qimg');const rc=q.getBoundingClientRect();const cl=q.cloneNode();cl.removeAttribute('id');cl.className='fly';cl.style.cssText=`left:${rc.left}px;top:${rc.top}px;width:${rc.width}px;height:${rc.height}px`;document.body.appendChild(cl);
  closeQV();window.Cart.add(r.slug,r.colour,qsize);document.getElementById('cnt').textContent=window.Cart.count()-1;
  const b=$('#bag').getBoundingClientRect();const dx=b.left+b.width/2-(rc.left+rc.width/2),dy=b.top+b.height/2-(rc.top+rc.height*.42);const end=Math.max(.04,b.height*1.6/rc.height);
  const an=cl.animate([{transform:'none',opacity:1},{transform:`translate(${dx*.45}px,${dy*.45-90*u}px) scale(${(1+end)*.42})`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(${end})`,opacity:.35}],{duration:reduce?1:820,easing:'cubic-bezier(.55,.05,.35,1)'});
  an.onfinish=()=>{cl.remove();window.Cart.paint();window.Cart.bump();window.toast('В\u00a0корзине: '+pc.name+(qsize&&prod(r.slug).sizes.length>1?', размер\u00a0'+qsize:''))}},reduce?0:900)};
/* intro */
function intro(){root.classList.remove('is-loading');if(reduce)return;
 pieces.forEach((p,i)=>{p.drop.animate([{transform:`translateY(${-42*u}px)`,opacity:0,filter:'blur(6px)'},{transform:'none',opacity:1,filter:'blur(0)'}],{duration:620,delay:i*70,easing:'cubic-bezier(.2,.9,.3,1)',fill:'backwards'});setTimeout(()=>{p.av+=i%2?-1.6:1.6},i*70+420)});
 document.querySelectorAll('h1.big span[class^=w]').forEach((s,j)=>s.animate([{filter:'blur(12px)',opacity:0,transform:`translateY(${6*u}px)`},{filter:'blur(0)',opacity:1,transform:'none'}],{duration:600,delay:j*50,easing:'cubic-bezier(.25,.8,.3,1)',fill:'backwards'}));
 ['.foot-l','.pager','.foot-r'].forEach((s,j)=>$(s).animate([{opacity:0},{opacity:1}],{duration:420,delay:600+j*80,fill:'backwards'}))}
layout();addEventListener('resize',layout);
document.fonts.ready.then(()=>{layout();intro();{const sp=new URL(location.href).searchParams,it=sp.get('item');if(it){const k=pieces.findIndex(pc=>RAIL[pc.k].slug===it&&(!sp.get('c')||RAIL[pc.k].colour===sp.get('c')));const j=k>=0?k:pieces.findIndex(pc=>RAIL[pc.k].slug===it);if(j>=0)openQV(j,{direct:true})}}});
setTimeout(()=>root.classList.remove('is-loading'),2500);
requestAnimationFrame(frame);
})();
