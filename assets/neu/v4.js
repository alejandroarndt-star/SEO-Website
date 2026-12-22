/* Handy: Technik bewegt sich beim Scrollen nicht mit (ruckelte), nur das sanfte Schweben bleibt */
const MOB=matchMedia('(max-width: 760px), (pointer: coarse)').matches;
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
  c.style.transform=`scale(${1-p*.06})`;if(!MOB)c.style.filter=`brightness(${1-p*.35})`})};

/* Parallax für schwebende Elemente */
const par=MOB?[]:$$('[data-par]');
const parFx=()=>{const y=scrollY;if(y>innerHeight*1.5)return;par.forEach(el=>{el.style.transform=`translate3d(0,${(-y*parseFloat(el.dataset.par)).toFixed(1)}px,0)`})};
if(!reduce&&(cards.length||par.length)){let tk=false;const f=()=>{tk=false;stackFx();parFx()};addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(f)}},{passive:true});f()}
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
  if(!reduce&&!MOB){let tk=false;addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(()=>{tk=false;if(scrollY<set.offsetHeight*1.3)f()})}},{passive:true});f()}
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.25});
document.querySelectorAll('.k-lbt-i').forEach(el=>reduce?el.classList.add('in'):io.observe(el));
})();

/* Runde 10: Technik im Start-Hero driftet beim Scrollen nach außen */
(()=>{const hg=[...document.querySelectorAll('.k-hg[data-drift]')];if(!hg.length||MOB||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const g=hg.map(el=>{const [x,y]=el.dataset.drift.split(',').map(Number);return{el,x,y}});let tick=false;
  const upd=()=>{tick=false;const t=Math.min(1,scrollY/700);g.forEach(o=>o.el.style.transform=`translate(${o.x*t*90}px,${o.y*t*90}px)`)};
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});upd()})();

/* Runde 11: Licht im Start-Hero geht an */
(()=>{const h=document.querySelector(".k-hset");if(h)requestAnimationFrame(()=>setTimeout(()=>h.classList.add("on"),250))})();

/* Runde 15: Filmklappe öffnet sich überall um ca. 12 px, egal wie breit der Kasten ist; Licht in den Leistungs-Heros */
(()=>{const sel='.k-svw, main .k-c1:not(.k-card), main .k-c2:not(.k-card), main .k-c3:not(.k-card), main .k-c4:not(.k-card), main .k-c5:not(.k-card), main .k-stn';
  const set=()=>document.querySelectorAll(sel).forEach(el=>{const w=el.offsetWidth||300;el.style.setProperty('--clap',(Math.atan(12/w)*180/Math.PI).toFixed(2)+'deg')});
  set();addEventListener('resize',set);addEventListener('load',set);
  const lit=document.querySelector('.k-lit');if(lit)requestAnimationFrame(()=>setTimeout(()=>lit.classList.add('on'),250))})();
