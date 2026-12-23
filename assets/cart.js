(()=>{
const $=s=>document.querySelector(s);
const FREE=13500,SHIP=1000;
function render(){
 const a=window.Cart.get().filter(l=>window.findProduct(l.slug));const list=$('#lines');
 $('#cartempty').hidden=a.length>0;$('#cartfull').hidden=a.length===0;
 if(!a.length)return;
 list.innerHTML=a.map((l,i)=>{const p=window.findProduct(l.slug),c=p.colours.find(x=>x.id===l.colour)||p.colours[0];
  return `<li class="line"><a class="tile" href="products/${p.slug}.html?c=${c.id}" aria-hidden="true" tabindex="-1"><img src="assets/img/p/${p.slug}-${c.id}-640.webp" alt="" width="220" height="293"></a>
  <div><h3><a href="products/${p.slug}.html?c=${c.id}">${p.name}</a></h3><div class="m">${c.name}${p.sizes.length>1?' · Размер '+l.size:''}</div>
  <div class="qty" role="group" aria-label="Количество: ${p.name}"><button type="button" data-i="${i}" data-d="-1" aria-label="Уменьшить количество">−</button><output aria-live="polite">${l.qty}</output><button type="button" data-i="${i}" data-d="1" aria-label="Увеличить количество"${l.qty>=9?' disabled':''}>+</button></div>
  <button type="button" class="rm" data-i="${i}" data-rm="1">Удалить</button></div><div class="lp">${window.fmt(p.price*l.qty)}</div></li>`}).join('');
 const sub=a.reduce((s,l)=>s+window.findProduct(l.slug).price*l.qty,0);const ship=sub>=FREE?0:SHIP;
 $('#sub').textContent=window.fmt(sub);$('#ship').textContent=ship?window.fmt(ship):'Бесплатно';$('#tot').textContent=window.fmt(sub+ship);
 $('#freenote').textContent=sub>=FREE?'У\u00a0вас\u00a0бесплатная доставка.':`До\u00a0бесплатной доставки осталось\u00a0${window.fmt(FREE-sub)}`;
 $('#itemcount').textContent=window.Cart.count()+'\u00a0'+window.pl(window.Cart.count(),['товар','товара','товаров']);
}
$('#lines').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,a=window.Cart.get();
 if(b.dataset.rm)window.Cart.setQty(i,0);else window.Cart.setQty(i,a[i].qty+ +b.dataset.d);
 render()});
$('#checkout').onclick=()=>{$('#demo').hidden=false;$('#checkout').disabled=true;$('#demo').focus()};
render();
})();
