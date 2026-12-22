/* Kontor Vorschau: Verhalten für alle Seiten. Kein Framework. */
(function(){
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=document.body.dataset.root||'';
const M=document.body.dataset.media||(R+'media/');

/* ---------- Videos in Handys und Reels ---------- */
const vid=n=>`<video muted loop playsinline autoplay preload="metadata" poster="${M}${n}.jpg"><source src="${M}${n}.mp4" type="video/mp4"></video>`;
$$('.k-iph[data-reel]').forEach(el=>el.innerHTML=`<div class="k-scr">${vid(el.dataset.reel)}<span class="k-isl"></span></div>`);
$$('.k-reel[data-reel]').forEach(el=>el.innerHTML=vid(el.dataset.reel));
$$('video').forEach(v=>v.play().catch(()=>{}));

/* ---------- Kopfzeile ---------- */
const hdr=document.querySelector('.k-hdr');
const fan=document.querySelector('.k-fan');
const onScroll=()=>{
  if(hdr)hdr.classList.toggle('scrolled',scrollY>8);
  if(fan&&!reduce)fan.style.setProperty('--spread',Math.min(1,scrollY/420).toFixed(3));
};
let skT=false;addEventListener('scroll',()=>{if(!skT){skT=true;requestAnimationFrame(()=>{skT=false;onScroll()})}},{passive:true});onScroll();

/* ---------- Vollbild-Menü ---------- */
const menu=document.querySelector('.k-menu');
if(menu){
  const open=on=>{menu.classList.toggle('on',on);document.body.classList.toggle('k-lock',on)};
  $$('.k-menu-btn').forEach(b=>b.onclick=()=>open(true));
  menu.querySelector('.x').onclick=()=>open(false);
  addEventListener('keydown',e=>{if(e.key==='Escape')open(false)});
  const pvs=$$('.k-pv',menu);
  const show=k=>pvs.forEach(p=>p.classList.toggle('on',p.dataset.pv===k));
  $$('.k-mlinks a',menu).forEach(a=>a.addEventListener('mouseenter',()=>show(a.dataset.pv)));
  const cur=menu.querySelector('.k-mlinks a.on');show(cur?cur.dataset.pv:'start');
}

/* ---------- Kippen zur Maus ---------- */
if(!reduce&&matchMedia('(hover:hover)').matches){
  $$('[data-tilt]').forEach(el=>{
    const base=el.style.transform||'';
    el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      el.style.transform=`${base} perspective(900px) rotateY(${x*12}deg) rotateX(${-y*12}deg) translateZ(14px)`});
    el.addEventListener('mouseleave',()=>el.style.transform=base);
  });
}

/* ---------- Mitlaufendes Etikett ---------- */
const cur=document.createElement('div');cur.className='k-cursor';document.body.append(cur);
let cx=0,cy=0,tx=0,ty=0;
addEventListener('mousemove',e=>{tx=e.clientX;ty=e.clientY});
(function loop(){cx+=(tx-cx)*.2;cy+=(ty-cy)*.2;cur.style.left=cx+'px';cur.style.top=cy+'px';requestAnimationFrame(loop)})();
$$('[data-open],[data-label]').forEach(el=>{
  el.addEventListener('mouseenter',()=>{cur.textContent=el.dataset.label||'Ansehen';cur.classList.add('on')});
  el.addEventListener('mouseleave',()=>cur.classList.remove('on'));
});

/* ---------- Reel-Lupe: Display zoomt auf Vollbild ---------- */
const NAMES={pearl:'PearlHouse, Göppingen',masson:'Masson Beauty, Eislingen',bricks:'Brick.Parts.Studio, Eislingen'};
const opens=$$('[data-open]');
if(opens.length){
  const z=document.createElement('div');z.className='k-zoom';
  const SPK={off:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',on:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>'};
  z.innerHTML='<div class="k-zv"><video playsinline loop></video><button class="mute" type="button" aria-label="Ton einschalten" aria-pressed="false">'+SPK.off+'</button></div><div class="k-zui"><button class="x" aria-label="Schließen">✕</button><button class="prev" aria-label="Vorheriges Reel">‹</button><button class="next" aria-label="Nächstes Reel">›</button><p class="lbl"></p></div>';
  document.body.append(z);
  const box=z.querySelector('.k-zv'),v=box.querySelector('video'),lbl=z.querySelector('.lbl'),mute=z.querySelector('.mute');
  const list=[...new Set(opens.map(o=>o.dataset.open))];let idx=0,src=null;
  let soundOff=true;const setMute=()=>{mute.innerHTML=soundOff?SPK.off:SPK.on;mute.setAttribute('aria-label',soundOff?'Ton einschalten':'Ton ausschalten');mute.setAttribute('aria-pressed',String(!soundOff))};
  const target=()=>{const h=innerHeight*.9,w=Math.min(innerWidth*.92,h*9/16);return{left:(innerWidth-w)/2,top:(innerHeight-w*16/9)/2,width:w,height:w*16/9,radius:22}};
  const place=(r,rad)=>Object.assign(box.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:rad+'px'});
  const load=i=>{idx=(i+list.length)%list.length;const n=list[idx];v.src=M+n+'-ton.mp4';v.poster=M+n+'.jpg';v.muted=soundOff;setMute();v.play().catch(()=>{});
    lbl.innerHTML=(NAMES[n.split('-')[0]]||'')+'<span>Reel '+(idx+1)+' von '+list.length+'</span>'};
  /* Öffnen und Schließen als ruhige Blende statt Morph aus dem schrägen Handy (das flackerte und blieb hängen) */
  let tmr=0;
  const openFrom=el=>{src=el.querySelector('video')||el;clearTimeout(tmr);
    load(list.indexOf(el.dataset.open));place(target(),22);z.classList.remove('closing');
    z.classList.add('on');document.body.classList.add('k-lock');cur.classList.remove('on')};
  const close=()=>{z.classList.add('closing');z.classList.remove('on');document.body.classList.remove('k-lock');clearTimeout(tmr);
    tmr=setTimeout(()=>{z.classList.remove('closing');if(!z.classList.contains('on')){v.pause();v.removeAttribute('src');v.load()}},420);
    document.querySelectorAll('.k-fan video,.k-strip video,.k-iph video,.k-reel video').forEach(x=>{const r=x.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)x.play().catch(()=>{})})};
  opens.forEach(o=>o.addEventListener('click',e=>{e.preventDefault();openFrom(o)}));
  z.querySelector('.x').onclick=close;
  z.addEventListener('click',e=>{if(e.target===z)close()});
  z.querySelector('.prev').onclick=()=>load(idx-1);
  z.querySelector('.next').onclick=()=>load(idx+1);
  mute.onclick=e=>{e.stopPropagation();soundOff=!soundOff;v.muted=soundOff;if(!soundOff)v.play().catch(()=>{});setMute()};
  addEventListener('keydown',e=>{if(!z.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')load(idx+1);if(e.key==='ArrowLeft')load(idx-1)});
  addEventListener('resize',()=>{place(target(),22)});
}

/* ---------- 3D-Osmo / Mic mit Drehteller ---------- */
const F='<span class="pk-f pk-vo"></span><span class="pk-f pk-hi"></span><span class="pk-f pk-li"></span><span class="pk-f pk-re"></span><span class="pk-f pk-ob"></span><span class="pk-f pk-un"></span>';
const DEV={pocket:`<div class="pk-koerper">${F}<span class="pk-schirm"><span class="pk-schirm-bild"></span></span><span class="pk-rad"></span><span class="pk-knopf"></span><span class="pk-marke">dji</span></div><div class="pk-stiel">${F}</div><div class="pk-motor">${F}</div><div class="pk-kopf">${F}<span class="pk-linse"><span class="pk-linse-glas"></span></span></div>`,
  mic:`<div class="mic-koerper">${F}<span class="mic-gitter"></span><span class="mic-led"></span><span class="mic-marke">dji</span></div><div class="mic-clip">${F}</div>`};
$$('[data-dev]').forEach(p=>{
  p.innerHTML=DEV[p.dataset.dev];const st=p.parentElement;let ry=-28,rx=-8,drag=false,x0,y0,ry0,rx0,touched=false;
  const set=()=>{p.style.setProperty('--ry',ry+'deg');p.style.setProperty('--rx',rx+'deg')};
  st.addEventListener('pointerdown',e=>{drag=touched=true;x0=e.clientX;y0=e.clientY;ry0=ry;rx0=rx;st.setPointerCapture(e.pointerId)});
  st.addEventListener('pointermove',e=>{if(!drag)return;ry=ry0+(e.clientX-x0)*.55;rx=Math.max(-46,Math.min(46,rx0-(e.clientY-y0)*.35));set()});
  st.addEventListener('pointerup',()=>drag=false);
  if(!reduce){const spin=()=>{if(!touched&&!drag){ry+=.22;set()}requestAnimationFrame(spin)};requestAnimationFrame(spin)}
  set();
});

/* ---------- Vom Skript zum Reel: beim Scrollen, Reiter springen an die Stelle ---------- */
const flowSec=document.querySelector('.k-flow'),tabs=$$('.k-tab'),steps=$$('.k-step'),stage=document.querySelector('.k-stage');
if(flowSec&&tabs.length){
  const n=tabs.length;let cur=null;
  const show=i=>{if(i===cur)return;cur=i;tabs.forEach((t,j)=>t.classList.toggle('on',j===i));steps.forEach((x,j)=>x.classList.toggle('on',j===i));stage.style.setProperty('--sc',tabs[i].style.getPropertyValue('--tc'))};
  const pinned=()=>getComputedStyle(flowSec.querySelector('.pin')).position==='sticky';
  const onS=()=>{if(!pinned()){steps.forEach(x=>x.classList.add('on'));return}
    const r=flowSec.getBoundingClientRect(),p=Math.max(0,Math.min(.9999,-r.top/(r.height-innerHeight)));
    const i=Math.floor(p*n);show(i);
    tabs.forEach((t,j)=>t.querySelector('.prog').style.transform='scaleX('+(j===i?(p*n-i).toFixed(3):0)+')')};
  tabs.forEach((t,j)=>t.onclick=()=>{const top=flowSec.getBoundingClientRect().top+scrollY;scrollTo({top:top+(flowSec.offsetHeight-innerHeight)*(j+.5)/n,behavior:'smooth'})});
  addEventListener('scroll',onS,{passive:true});addEventListener('resize',onS);show(0);onS();
}

/* ---------- FAQ aus Daten ---------- */
$$('[data-faq]').forEach(el=>{const F=window.K_FAQ||[];el.innerHTML=F.map(([q,a])=>`<details class="k-q"><summary>${q}</summary><p class="a">${a}</p></details>`).join('')});

/* ---------- Terminkalender (nur Gestaltung, nicht verbunden) ---------- */
$$('.k-cal').forEach(cal=>{
  const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
  const today=new Date();today.setHours(0,0,0,0);let view=new Date(today.getFullYear(),today.getMonth(),1),sel=null;
  const q=s=>cal.querySelector(s);
  const slots=d=>{const w=d.getDay();if(w===0||w===6)return[];return w===5?['09:00','10:30','13:00','15:30']:['17:30','18:15','19:00']};
  const render=()=>{q('.m').textContent=MON[view.getMonth()]+' '+view.getFullYear();q('.p').disabled=view<=new Date(today.getFullYear(),today.getMonth(),1);
    const first=(view.getDay()+6)%7,n=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();let h='';for(let k=0;k<first;k++)h+='<span></span>';
    for(let d=1;d<=n;d++){const dt=new Date(view.getFullYear(),view.getMonth(),d);const ok=dt>today&&slots(dt).length;h+=`<button ${ok?`class="av${sel&&+dt===+sel?' sel':''}"`:'disabled'} data-d="${+dt}">${d}</button>`}
    q('.days').innerHTML=h;cal.querySelectorAll('.days .av').forEach(b=>b.onclick=()=>{sel=new Date(+b.dataset.d);render();rs()})};
  const rs=()=>{const wd=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'][sel.getDay()];q('.slots h4').textContent=`${wd}, ${sel.getDate()}. ${MON[sel.getMonth()]}`;
    const L=q('.slots .list');L.innerHTML=slots(sel).map(t=>`<button>${t} Uhr</button>`).join('');
    L.querySelectorAll('button').forEach(b=>b.onclick=()=>{L.querySelectorAll('button').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');q('form').classList.add('show');q('.done').style.display='none'})};
  q('.p').onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);render()};
  q('.n').onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);render()};
  q('form').onsubmit=e=>{e.preventDefault();const f=[...q('form').querySelectorAll('input')].map(i=>i.value.trim());const t=(q('.slots button.sel')||{}).textContent||'';
    const wd=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'][sel.getDay()];
    const body=`Terminwunsch Erstgespräch: ${wd}, ${sel.getDate()}. ${MON[sel.getMonth()]} ${sel.getFullYear()}, ${t}\n\nName: ${f[0]}\nBetrieb: ${f[1]}\nKontakt: ${f[2]}`;
    location.href='mailto:alejandroarndt@kontor-seo.de?subject='+encodeURIComponent('Terminwunsch Erstgespräch')+'&body='+encodeURIComponent(body);
    q('form').classList.remove('show');q('.done').style.display='block'};
  render();
});

/* ---------- Entwurfsleiste: Schrift (nur in der Vorschau) ---------- */
if(document.body.dataset.draft){
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const dock=document.createElement('div');dock.className='k-dock';
const names=['Bricolage/Archivo','Schibsted Grotesk','Urbanist','Familjen/Hanken','Geist'];
dock.innerHTML='<span>Entwurf · Schrift</span>'+names.map((n,i)=>`<button title="${n}">${i+1}</button>`).join('')+'<span style="cursor:pointer" class="hide">Leiste aus (H)</span>';
document.body.append(dock);
const setF=v=>{document.body.dataset.font=v;put('k-font',v);dock.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.textContent===v))};
dock.querySelectorAll('button').forEach(b=>b.onclick=()=>setF(b.textContent));
dock.querySelector('.hide').onclick=()=>document.body.classList.add('clean');
addEventListener('keydown',e=>{if((e.key==='h'||e.key==='H')&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName))document.body.classList.toggle('clean')});
setF(get('k-font')||'1');
}
})();
