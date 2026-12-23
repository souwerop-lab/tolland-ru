(()=>{
const root=document.documentElement;
function setU(){const w=innerWidth,h=innerHeight;const u=w<=820?Math.min(w/390,1.25):Math.min(w/1440,h/900,1.3);root.style.setProperty('--u',Math.max(u,.62)+'px');return u}
setU();addEventListener('resize',()=>{setU()});
const PRODUCTS=window.TOLLAND_PRODUCTS||[];
const KEY='tolland-cart';
const fmt=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n).replace(/\s/g,'\u00a0')+'\u00a0₽';
window.pl=(n,f)=>{const a=Math.abs(n)%100,b=a%10;return f[a>10&&a<20?2:b>1&&b<5?1:b===1?0:2]};
const Cart={
 get(){try{const a=JSON.parse(localStorage.getItem(KEY));return Array.isArray(a)?a.map(l=>({slug:l&&l.slug,colour:l&&l.colour,size:l&&l.size,qty:Math.max(1,Math.min(9,parseInt(l&&l.qty,10)||1))})).filter(l=>typeof l.slug==='string'&&(window.TOLLAND_PRODUCTS||[]).some(p=>p.slug===l.slug)):[]}catch(e){return[]}},
 set(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}Cart.paint();document.dispatchEvent(new CustomEvent('cart'))},
 count(){return Cart.get().reduce((s,l)=>s+l.qty,0)},
 add(slug,colour,size,qty=1){const a=Cart.get();const l=a.find(x=>x.slug===slug&&x.colour===colour&&x.size===size);if(l)l.qty=Math.min(9,l.qty+qty);else a.push({slug,colour,size,qty});Cart.set(a)},
 setQty(i,q){const a=Cart.get();if(q<1){a.splice(i,1)}else a[i].qty=Math.min(9,q);Cart.set(a)},
 paint(){const c=document.getElementById('cnt');if(c){c.textContent=Cart.count();c.hidden=Cart.count()===0}const b=document.getElementById('bag');if(b)b.setAttribute('aria-label','Корзина, товаров: '+Cart.count())},
 bump(){const b=document.getElementById('bag');if(!b)return;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}
};
window.Cart=Cart;window.fmt=fmt;
window.findProduct=s=>PRODUCTS.find(p=>p.slug===s);
window.toast=(t)=>{let e=document.getElementById('toast');if(!e){e=document.createElement('div');e.id='toast';e.className='toast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2400)};
Cart.paint();
addEventListener('pageshow',()=>Cart.paint());
addEventListener('storage',()=>Cart.paint());
// mobile menu
const mb=document.getElementById('menub'),mm=document.getElementById('mmenu');
if(mb&&mm){const set=o=>{mm.hidden=!o;mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Закрыть меню':'Открыть меню');document.body.classList.toggle('menu-open',o);document.querySelectorAll('main,footer,.skip').forEach(e=>{e.inert=o})};
 mb.addEventListener('click',()=>set(mm.hidden));
 const lock=o=>document.querySelectorAll('main,footer,.skip').forEach(e=>{e.inert=o});
 mm.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!mm.hidden){set(false);mb.focus()}});
 addEventListener('resize',()=>{if(innerWidth>820&&!mm.hidden)set(false)});
 const ms=document.getElementById('msform');if(ms)ms.addEventListener('submit',e=>{e.preventDefault();const q=ms.q.value.trim();location.href=ms.dataset.shop+(q?'?q='+encodeURIComponent(q):'')})}
// search
const sf=document.getElementById('sform');
if(sf)sf.addEventListener('submit',e=>{e.preventDefault();const q=sf.q.value.trim();location.href=sf.dataset.shop+(q?'?q='+encodeURIComponent(q):'')});
// newsletter
const nl=document.getElementById('nl');
if(nl)nl.addEventListener('submit',e=>{e.preventDefault();const v=nl.email.value.trim(),m=document.getElementById('nlmsg');
 if(!v){m.textContent='Введите адрес электронной почты.';m.className='nl-msg bad';nl.email.setAttribute('aria-invalid','true');nl.email.focus();return}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){m.textContent='Проверьте адрес: в\u00a0нём должны быть @ и\u00a0домен.';m.className='nl-msg bad';nl.email.setAttribute('aria-invalid','true');nl.email.focus();return}
 nl.email.removeAttribute('aria-invalid');m.className='nl-msg';m.textContent='Это демо-магазин: подписка не\u00a0оформлена, адрес не\u00a0сохранён.';nl.email.value=''});
})();

/* Окно открыто: страница под ним заблокирована (html/body {overflow:hidden}), полоса прокрутки исчезает, вёрстка не должна ехать.
   Пока блокировка включена, вместо полосы ставим отступ справа такой же ширины. Следит за class/style у html и body,
   поэтому работает с любым способом блокировки (стиль, класс). Источник: tools/site/scroll-lock-pad.snippet.js (2026-12-14). */
(function () {
  var h = document.documentElement, b, sw = 0, on = false;
  function locked() { return /hidden|clip/.test(getComputedStyle(h).overflowY) || /hidden|clip/.test(getComputedStyle(b).overflowY); }
  function measure() { if (!on) sw = Math.max(0, innerWidth - h.clientWidth); }
  function sync() {
    var l = locked();
    if (l && !on) { on = true; h.style.paddingRight = sw ? sw + 'px' : ''; }
    else if (!l && on) { on = false; h.style.paddingRight = ''; measure(); }
  }
  function start() {
    b = document.body; measure();
    var mo = new MutationObserver(sync), cfg = { attributes: true, attributeFilter: ['class', 'style'] };
    mo.observe(h, cfg); mo.observe(b, cfg);
    addEventListener('resize', measure);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
