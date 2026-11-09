(function(){
var R=document.documentElement,B=document.body,FILE=B.dataset.file||'',K='thl-';
function get(k,d){try{var v=localStorage.getItem(K+k);return v?JSON.parse(v):d;}catch(e){return d;}}
function set(k,v){try{localStorage.setItem(K+k,JSON.stringify(v));}catch(e){}}
function toast(m){var t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('show');},1800);}
/* taille du texte */
function curFs(){return parseInt(getComputedStyle(R).getPropertyValue('--fs'))||19;}
document.querySelectorAll('[data-fs]').forEach(function(b){b.addEventListener('click',function(){
var n=Math.min(28,Math.max(14,curFs()+parseInt(b.dataset.fs)));R.style.setProperty('--fs',n+'px');try{localStorage.setItem(K+'fs',n);}catch(e){}toast('Taille du texte : '+n+' px');});});
/* thème */
var tb=document.getElementById('themeBtn');
if(tb)tb.addEventListener('click',function(){var dark=R.dataset.theme?R.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
R.dataset.theme=dark?'light':'dark';try{localStorage.setItem(K+'theme',R.dataset.theme);}catch(e){}toast(dark?'Mode clair':'Mode sombre');});
/* menu mobile */
var mb=document.getElementById('menuBtn'),scrim=document.getElementById('scrim');
function sb(o){B.classList.toggle('sb-open',o);if(mb)mb.setAttribute('aria-expanded',o?'true':'false');}
if(mb)mb.addEventListener('click',function(){sb(!B.classList.contains('sb-open'));});
if(scrim)scrim.addEventListener('click',function(){sb(false);});
document.querySelectorAll('.sidebar a').forEach(function(a){a.addEventListener('click',function(){sb(false);});});
/* progression */
var prog=get('prog',{});
function paintProgress(){
var tot=0,n=(window.BOOK||[]).length;
(window.BOOK||[]).forEach(function(c){var p=prog[c.file]||0;tot+=p;
document.querySelectorAll('[data-file="'+c.file+'"] .cprog i, .card[data-file="'+c.file+'"] .bar i').forEach(function(i){i.style.width=p+'%';});
document.querySelectorAll('.card[data-file="'+c.file+'"] .meta .p').forEach(function(s){s.textContent=p>=98?'Lu ✓':(p>0?p+' % lu':'Non commencé');});});
var g=n?Math.round(tot/n):0;var gb=document.getElementById('gbar');if(gb)gb.style.width=g+'%';
var gp=document.getElementById('gpct');if(gp)gp.textContent=g+' %';
document.querySelectorAll('.ring').forEach(function(r){r.style.setProperty('--p',g);r.querySelector('span').textContent=g+' %';});}
var pbar=document.getElementById('pbar'),pct=document.getElementById('pct'),ticking=false;
function onScroll(){var h=R.scrollHeight-innerHeight;var p=h>0?Math.min(100,Math.round(scrollY/h*100)):100;
if(pbar)pbar.style.width=p+'%';
if(B.classList.contains('chapter')){if(pct)pct.textContent=p+' %';
if(p>(prog[FILE]||0)){prog[FILE]=p;set('prog',prog);paintProgress();}
var cur=null;document.querySelectorAll('h2.sec').forEach(function(h){if(h.getBoundingClientRect().top<140)cur=h;});
document.querySelectorAll('.chap.current .secs a').forEach(function(a){a.classList.toggle('active',!!cur&&a.dataset.sec===cur.id);});
set('last',{file:FILE,sec:cur?cur.id:'',title:document.querySelector('h1').textContent,y:scrollY});}
ticking=false;}
addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});
/* marque-pages */
var bms=get('bm',[]);
function key(b){return b.file+'#'+b.sec;}
function paintBm(){
var list=document.getElementById('bmList'),cnt=document.getElementById('bmCount');
if(cnt)cnt.textContent=bms.length?'('+bms.length+')':'';
if(list){list.innerHTML='';if(!bms.length){list.innerHTML='<li class="empty">Aucun marque-page. Touchez l’icône à côté d’un titre pour en ajouter.</li>';}
bms.forEach(function(b,i){var li=document.createElement('li');var a=document.createElement('a');a.href=b.file+'#'+b.sec;
a.innerHTML='';a.appendChild(document.createTextNode(b.title));var s=document.createElement('small');s.textContent='Chap. '+b.n+' · '+b.chap;a.appendChild(s);
var x=document.createElement('button');x.type='button';x.setAttribute('aria-label','Supprimer ce marque-page');x.textContent='×';
x.addEventListener('click',function(){bms.splice(i,1);set('bm',bms);paintBm();toast('Marque-page supprimé');});
a.addEventListener('click',function(){sb(false);});li.appendChild(a);li.appendChild(x);list.appendChild(li);});}
var keys=bms.map(key);
document.querySelectorAll('.bm-btn').forEach(function(btn){var on=keys.indexOf(FILE+'#'+btn.dataset.sec)>-1;btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on);});
document.querySelectorAll('.secs a').forEach(function(a){var f=a.getAttribute('href').split('#')[0];a.classList.toggle('marked',keys.indexOf(f+'#'+a.dataset.sec)>-1);});
var hb=document.getElementById('homeBm');if(hb){hb.innerHTML='';if(!bms.length){hb.innerHTML='<p class="empty-bm">Vous n’avez encore aucun marque-page.</p>';}
bms.forEach(function(b){var a=document.createElement('a');a.className='card';a.href=b.file+'#'+b.sec;
a.innerHTML='<div class="top"><span class="num">Chapitre '+b.n+'</span></div>';var h=document.createElement('h3');h.textContent=b.title;a.appendChild(h);
var m=document.createElement('div');m.className='meta';m.textContent=b.chap;a.appendChild(m);hb.appendChild(a);});}}
document.querySelectorAll('.bm-btn').forEach(function(btn){btn.addEventListener('click',function(){
var k=FILE+'#'+btn.dataset.sec,i=bms.map(key).indexOf(k);
if(i>-1){bms.splice(i,1);toast('Marque-page supprimé');}
else{var c=(window.BOOK||[]).filter(function(x){return x.file===FILE;})[0]||{};bms.push({file:FILE,sec:btn.dataset.sec,title:btn.dataset.title,chap:c.title||'',n:c.n||''});toast('Marque-page ajouté');}
set('bm',bms);paintBm();});});
/* reprendre */
var last=get('last',null),rb=document.getElementById('resume');
if(rb&&last&&last.file){rb.hidden=false;rb.href=last.file+(last.sec?'#'+last.sec:'');rb.querySelector('span').textContent='Reprendre : '+last.title;}
paintProgress();paintBm();onScroll();
})();
