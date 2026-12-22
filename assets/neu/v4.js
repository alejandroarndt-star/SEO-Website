/* Runde 7: Markierung beim Scrollen, Videos nur im Bild, Raw-vs-Edited-Bühne, Ton, Stapelkarten, Parallax */
(function(){
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const M=document.body.dataset.media||((document.body.dataset.root||'')+'media/');

/* Markierung zieht sich auf, sobald die Überschrift im Bild ist */
const hio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');hio.unobserve(e.target)}}),{threshold:.6});
$$('.k-hl').forEach(h=>reduce?h.classList.add('in'):hio.observe(h));

/* Videos laufen nur, wenn sie zu sehen sind (spart Leistung, nichts ruckelt) */
const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(v.closest('.k-zoom'))return;
  if(e.isIntersecting){if(v.dataset.wasPlaying!=='no')v.play().catch(()=>{})}else{v.dataset.wasPlaying=v.paused?'no':'yes';if(!v.paused)v.pause();v.dataset.wasPlaying='yes'}}),{rootMargin:'200px 0px'});
const watch=()=>$$('video').forEach(v=>{if(!v._w){v._w=1;vio.observe(v)}});
watch();setTimeout(watch,800);

/* Ton an/aus (Raw bleibt stumm, Ton kommt vom fertigen Schnitt) */
function soundBtn(btn,getVid){
  btn.addEventListener('pointerdown',e=>e.stopPropagation());
  btn.addEventListener('click',e=>{e.stopPropagation();const v=getVid();if(!v)return;v.muted=!v.muted;if(!v.muted)v.play().catch(()=>{});
    btn.classList.toggle('on',!v.muted);btn.textContent=v.muted?'Ton an':'Ton aus'});
}
$$('.k-full[data-autoplay]').forEach(f=>{const v=f.querySelector('video');v.muted=true;soundBtn(f.querySelector('.rv-sound'),()=>v)});

/* Raw-vs-Edited-Bühne: Pfeile, Punkte, Wischen, Ton */
$$('.rvx').forEach(x=>{
  const list=JSON.parse(x.dataset.list),stage=x.querySelector('.rvx-stage'),wrap=x.parentElement;
  const meta=wrap.querySelector('.rvx-meta'),dots=[...wrap.querySelectorAll('.rvx-dots i')];
  const r=()=>stage.querySelector('.raw-v'),e=()=>stage.querySelector('.ed-v'),snd=stage.querySelector('.rv-sound');
  let i=0;
  if(snd)soundBtn(snd,e);
  const go=(n,dir)=>{i=(n+list.length)%list.length;const [s,t,c]=list[i];
    stage.style.setProperty('--dx',(dir>0?-30:30)+'px');stage.classList.add('out');
    setTimeout(()=>{const R=r(),E=e(),muted=E.muted;
      R.poster=M+'rv-'+s+'-raw.jpg';E.poster=M+'rv-'+s+'-edit.jpg';R.src=M+'rv-'+s+'-raw.mp4';E.src=M+'rv-'+s+'-edit.mp4';R.muted=true;E.muted=muted;
      Promise.all([R,E].map(v=>new Promise(ok=>v.addEventListener('loadeddata',ok,{once:true})))).then(()=>{R.currentTime=0;E.currentTime=0;R.play().catch(()=>{});E.play().catch(()=>{})});
      meta.innerHTML=`<b>${t}</b><span>${c}</span>`;dots.forEach((d,j)=>d.classList.toggle('on',j===i));
      stage.style.setProperty('--dx',(dir>0?30:-30)+'px');requestAnimationFrame(()=>stage.classList.remove('out'))},300)};
  x.querySelector('.prev').onclick=()=>go(i-1,-1);
  x.querySelector('.next').onclick=()=>go(i+1,1);
  dots.forEach((d,j)=>d.onclick=()=>go(j,j>i?1:-1));
  let sx=null;stage.addEventListener('touchstart',ev=>{sx=ev.touches[0].clientX},{passive:true});
  stage.addEventListener('touchend',ev=>{if(sx===null)return;const dx=ev.changedTouches[0].clientX-sx;if(Math.abs(dx)>60&&!ev.target.closest('.rv-fr'))go(i+(dx<0?1:-1),dx<0?1:-1);sx=null});
});

/* Stapelkarten: die verdeckte Karte wird etwas kleiner und dunkler */
const cards=$$('.k-sc');
const stackFx=()=>{cards.forEach((c,j)=>{const n=cards[j+1];if(!n){c.style.transform='';c.style.filter='';return}
  const a=c.getBoundingClientRect(),b=n.getBoundingClientRect();const p=Math.max(0,Math.min(1,(a.bottom-b.top)/a.height));
  c.style.transform=`scale(${1-p*.06})`;c.style.filter=`brightness(${1-p*.35})`})};

/* Parallax für schwebende Elemente */
const par=$$('[data-par]');
const parFx=()=>{const y=scrollY;par.forEach(el=>{el.style.transform=`translate3d(0,${(-y*parseFloat(el.dataset.par)).toFixed(1)}px,0)`})};
if(!reduce){const f=()=>{stackFx();parFx()};addEventListener('scroll',()=>requestAnimationFrame(f),{passive:true});f()}
})();

/* Runde 9: Filmset, Licht geht an, Teile weichen beim Scrollen zur Seite */
(function(){
const set=document.querySelector('.k-set');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(set){
  requestAnimationFrame(()=>setTimeout(()=>set.classList.add('on'),150));
  const g=[...set.querySelectorAll('[data-spread]')].map(el=>{const [x,y,r]=el.dataset.spread.split(',').map(Number);return {el,x,y,r}});
  const f=()=>{const h=set.offsetHeight,p=Math.max(0,Math.min(1,scrollY/h));const w=innerWidth;
    g.forEach(o=>{o.el.style.transform=`translate3d(${(o.x*p*w*.18).toFixed(1)}px,${(o.y*p*h*.35).toFixed(1)}px,0) rotate(${(o.r*p).toFixed(2)}deg)`});
    set.style.setProperty('--p',p.toFixed(3))};
  if(!reduce){addEventListener('scroll',()=>requestAnimationFrame(f),{passive:true});f()}
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.25});
document.querySelectorAll('.k-lbt-i').forEach(el=>reduce?el.classList.add('in'):io.observe(el));
})();

/* Runde 10: Technik im Start-Hero driftet beim Scrollen nach außen */
(()=>{const hg=[...document.querySelectorAll('.k-hg[data-drift]')];if(!hg.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const g=hg.map(el=>{const [x,y]=el.dataset.drift.split(',').map(Number);return{el,x,y}});let tick=false;
  const upd=()=>{tick=false;const t=Math.min(1,scrollY/700);g.forEach(o=>o.el.style.transform=`translate(${o.x*t*90}px,${o.y*t*90}px)`)};
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});upd()})();

/* Runde 11: Licht im Start-Hero geht an */
(()=>{const h=document.querySelector(".k-hset");if(h)requestAnimationFrame(()=>setTimeout(()=>h.classList.add("on"),250))})();

/* Runde 12c (22.12.2026): Technik-Freisteller über die ganze Seite verteilt, abwechselnd links und rechts */
(()=>{const me=[...document.scripts].find(s=>/assets\/neu\/v4\.js/.test(s.src));if(!me)return;
  const M=me.src.replace(/neu\/v4\.js.*$/,'media/');
  const G=['gear-fx3.webp','gear-bell.webp','gear-rode.webp','gear-card.webp','gear-gm2470.webp','gear-a7iv.webp','gear-fx30.webp','gear-aputure.webp'];
  const WM=/fx3|rode|gm2470|a7iv|fx30|aputure|tripod/;
  const secs=[...document.querySelectorAll('main > section.k-s')].filter(s=>!s.matches('.k-hero,.k-hset,#termin,.k-plat-sec')&&!s.querySelector('.k-strip,.k-belt,.k-bk,.k-hgear')&&s.offsetHeight>260);
  if(!secs.length)return;let n=0,usedWM=false;const items=[];
  secs.forEach((s,i)=>{if(i%2)return;const g=G[n%G.length],side=n%2?'r':'l';n++;if(WM.test(g))usedWM=true;
    s.classList.add('k-gpos');const f=document.createElement('figure');f.className='k-gfl '+side;f.setAttribute('aria-hidden','true');
    f.style.top=(18+((n*37)%46))+'%';f.style.rotate=(side==='l'?-1:1)*(6+(n*5)%9)+'deg';
    f.innerHTML='<img src="'+M+g+'" alt="" loading="lazy">';s.prepend(f);items.push(f)});
  if(usedWM&&!document.querySelector('.k-credit')){const ft=document.querySelector('footer');if(ft)ft.insertAdjacentHTML('beforebegin',"<section class=\"k-credit\"><div class=\"wrap\"><p>Bildnachweis: Kameras und Objektiv: <a href=\"https://commons.wikimedia.org/wiki/File:Sony_FX3_with_Sony_FE_24mm_F1.4_GM_-_by_Henry_S%C3%B6derlund_(51061907312,_cropped).jpg\" rel=\"nofollow noopener\" target=\"_blank\">Henry S\u00f6derlund</a>, <a href=\"https://creativecommons.org/licenses/by/2.0/\" rel=\"nofollow noopener\" target=\"_blank\">CC BY 2.0</a>. Licht: <a href=\"https://commons.wikimedia.org/wiki/File:Aputure_HR672C_LED_light_on_a_stand.jpg\" rel=\"nofollow noopener\" target=\"_blank\">Sam Wilson</a>, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" rel=\"nofollow noopener\" target=\"_blank\">CC BY-SA 4.0</a>. Stativ: <a href=\"https://commons.wikimedia.org/wiki/File:123_365_Manfrotto_190XB_%2B_804RC2_(5685134538).jpg\" rel=\"nofollow noopener\" target=\"_blank\">Andr\u00e9s Nieto Porras</a>, <a href=\"https://creativecommons.org/licenses/by-sa/2.0/\" rel=\"nofollow noopener\" target=\"_blank\">CC BY-SA 2.0</a>. Mikrofone: <a href=\"https://commons.wikimedia.org/wiki/File:Rode_Wireless_Go_II_Set.jpg\" rel=\"nofollow noopener\" target=\"_blank\">-stk</a>, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" rel=\"nofollow noopener\" target=\"_blank\">CC BY-SA 4.0</a>. Alle freigestellt und verkleinert von Kontor, die freigestellten Fassungen stehen unter derselben Lizenz. Osmo Pocket: DJI.</p></div></section>")}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;let tk=false;
  const upd=()=>{tk=false;const vh=innerHeight;items.forEach(f=>{const r=f.parentElement.getBoundingClientRect();const p=(r.top+r.height/2-vh/2)/vh;f.style.transform='translateY('+(p*-60).toFixed(1)+'px)'})};
  addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});upd()})();
