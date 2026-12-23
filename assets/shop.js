(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const P=window.TOLLAND_PRODUCTS;
const st={cat:'All',col:'All',sort:'featured',q:''};
const qs=new URLSearchParams(location.search);
if(qs.get('q'))st.q=qs.get('q').trim().toLowerCase();
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ');
if(qs.get('cat')&&['Outerwear','Tops','Bottoms','Accessories'].includes(qs.get('cat')))st.cat=qs.get('cat');
const cards=$$('#grid .card');
function apply(){
 let n=0;const arr=cards.map(c=>({c,p:P.find(p=>p.slug===c.dataset.slug)}));
 arr.sort((a,b)=>st.sort==='low'?a.p.price-b.p.price:st.sort==='high'?b.p.price-a.p.price:P.indexOf(a.p)-P.indexOf(b.p));
 arr.forEach(({c,p})=>{
  const cols=p.colours.filter(x=>st.col==='All'||x.id===st.col);
  const ok=(st.cat==='All'||p.cat===st.cat)&&cols.length&&(!st.q||norm(p.name+' '+p.kind+' '+(window.TOLLAND_CAT[p.cat]||p.cat)+' '+p.colours.map(x=>x.name).join(' ')).includes(norm(st.q)));
  c.hidden=!ok;if(ok){n++;const id=st.col==='All'?p.colours[0].id:cols[0].id;const im=c.querySelector('img');
   im.src=`assets/img/p/${p.slug}-${id}-640.webp`;im.srcset=`assets/img/p/${p.slug}-${id}-640.webp 640w, assets/img/p/${p.slug}-${id}-1280.webp 1280w`;
   c.href=`products/${p.slug}.html?c=${id}`;c.querySelector('.cols').textContent=st.col==='All'?(p.colours.length>1?p.colours.length+'\u00a0'+window.pl(p.colours.length,['цвет','цвета','цветов']):p.colours[0].name):cols[0].name}
  $('#grid').appendChild(c)});
 $('#count').textContent=n+'\u00a0'+window.pl(n,['товар','товара','товаров']);
 $('#empty').hidden=n>0;$('#grid').hidden=n===0;
 $$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===st.cat));
 $$('[data-col]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.col===st.col));
 const url=new URL(location);url.searchParams.delete('q');if(st.q)url.searchParams.set('q',st.q);history.replaceState(null,'',url);
 $('#qnote').hidden=!st.q;if(st.q)$('#qtext').textContent=st.q;
}
$$('[data-cat]').forEach(b=>b.onclick=()=>{st.cat=b.dataset.cat;apply()});
$$('[data-col]').forEach(b=>b.onclick=()=>{st.col=b.dataset.col;apply()});
$('#sort').onchange=e=>{st.sort=e.target.value;apply()};
$('#reset').onclick=()=>{st.cat='All';st.col='All';st.q='';$('#sort').value='featured';st.sort='featured';apply()};
$('#qclear').onclick=()=>{st.q='';apply()};
apply();
})();
