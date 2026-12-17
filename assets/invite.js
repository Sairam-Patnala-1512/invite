/* Shared runtime for the invitation pages.
   Reads this page's events from window.EVENTS (nearest first) and their
   artwork from window.SCENES, both set by the inline script in each page.
   A page carrying more than one event gets a tab bar; a single-event page
   drops it. Nothing here names an event -- every page downloads this file. */
{
const enc=encodeURIComponent,$=id=>document.getElementById(id);

// Colours for the canvas petals and the generated garlands come from the
// page theme, so every colour on the page lives in one place: the CSS.
const _css = getComputedStyle(document.documentElement);
const tok = (name, fallback) => _css.getPropertyValue(name).trim() || fallback;
const tokList = (name, fallback) => tok(name, fallback).split(',').map(c => c.trim());

const EVENTS = window.EVENTS, E = EVENTS[0], multi = EVENTS.length > 1;
const resetEntry = ['amber','night'].includes(document.documentElement.dataset.event);
const returnToTop = () => {
 if (!resetEntry) return;
 const root=document.documentElement,old=root.style.scrollBehavior;
 root.style.scrollBehavior='auto';
 (document.scrollingElement||root).scrollTop=0;
 window.scrollTo(0,0);
 requestAnimationFrame(()=>{root.style.scrollBehavior=old});
};
if(resetEntry){if('scrollRestoration' in history)history.scrollRestoration='manual';returnToTop();addEventListener('pageshow',returnToTop);}
const cal = e => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${enc(e.name + ' – ' + e.kind)}&dates=${e.ymd}T${e.st}00/${e.ymd}T${e.en}00&ctz=Asia/Kolkata&location=${enc(e.place)}`;
const map = e => e.mapUrl || ('https://www.google.com/maps/search/?api=1&query=' + enc(e.mapq));
const hasMap = e => !!(e.mapUrl || e.mapq);

const eventDetails = e => e.noTitle
 ? `<div class="event-facts">${e.noDate ? '' : `<p><span class="fact-prefix">${e.datePrefix || ''}</span><span class="fact-main">${e.date}</span></p>`}<p><span class="fact-prefix">${e.timePrefix || ''}</span><span class="fact-main">${e.time}</span></p><p><span class="fact-prefix">${e.placePrefix || ''}</span><span class="fact-main">${e.placeDisplay || e.place}</span></p></div><div class="event-actions"><a class="chip-action" href="${cal(e)}" target="_blank" rel="noopener">Add to calendar</a>${hasMap(e) ? `<a class="chip-action" href="${map(e)}" target="_blank" rel="noopener">View location</a>` : ''}</div>`
 : `<div class="info">${e.noDate ? '' : `<div class="chip"><small>Date</small>${e.date}<a class="chip-action" href="${cal(e)}" target="_blank" rel="noopener">+ Add to calendar</a></div>`}<div class="chip"><small>Time</small>${e.time}</div><div class="chip"><small>Venue</small>${e.place}${hasMap(e) ? `<a class="chip-action" href="${map(e)}" target="_blank" rel="noopener">View location &rarr;</a>` : ''}</div></div>`;
const panel = (e, i) => document.documentElement.dataset.event==='regal'
 ? eventDetails(e)
 : `<article class="ev t-${e.theme}" id="p-${e.theme}"${multi ? ` role="tabpanel" aria-labelledby="t-${e.theme}"` : ''}${i ? ' hidden' : ''}>${e.noScene ? '' : e.photo ? `<img class="scene" src="${e.photo}" alt="" loading="lazy">` : `<svg class="scene" viewBox="0 0 800 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${window.SCENES[e.theme]()}</svg>`}<div class="body">${e.noTitle ? '' : `<p class="tag">${e.date}</p><h3>${e.name}</h3><p class="kind">${e.kindHtml || e.kind}</p>`}${eventDetails(e)}</div></article>`;
$('evList').innerHTML = EVENTS.map(panel).join('');

const tabs = $('tabs');
if (multi) {
 tabs.innerHTML = EVENTS.map((e, i) => `<button class="tab" role="tab" id="t-${e.theme}" aria-controls="p-${e.theme}" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}" style="--tb:${e.tb};--tf:${e.tf};--ts:${e.ts}">${e.tab}<small>${e.short}</small></button>`).join('');
 const bs = [...tabs.children], ps = EVENTS.map(e => $('p-' + e.theme));
 const pickTab = i => {bs.forEach((b, k) => {b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; ps[k].hidden = k !== i}); bs[i].focus({preventScroll: true})};
 bs.forEach((b, i) => {
  b.addEventListener('click', () => pickTab(i));
  b.addEventListener('keydown', k => {
   if (k.key === 'ArrowRight') pickTab((i + 1) % bs.length);
   if (k.key === 'ArrowLeft') pickTab((i + bs.length - 1) % bs.length);
  });
 });
} else tabs.remove();

const m=$('mand');let s='';
for(let i=0;i<24;i++){s+=`<ellipse rx="14" ry="44" transform="rotate(${i*15}) translate(0 -48)"/>`;}
for(let i=0;i<12;i++){s+=`<ellipse rx="8" ry="22" transform="rotate(${i*30+15}) translate(0 -24)"/>`;}
if(m)m.innerHTML=s+'<circle r="96"/><circle r="92"/><circle r="10"/>';

const au=$('bg'),mu=$('music'),muteByDefault=document.documentElement.dataset.musicDefaultMuted==='true',musicKey=document.documentElement.dataset.musicKey||(muteByDefault?'inv-music-muted':'inv-music');let on=true;
try{if(resetEntry&&!muteByDefault){localStorage.setItem(musicKey,'on')}else{const saved=localStorage.getItem(musicKey);on=saved===null?!muteByDefault:saved==='on'}}catch(e){on=!muteByDefault}
const paintMusic=()=>{mu.classList.toggle('off',!on);mu.setAttribute('aria-pressed',String(on))};
if (!$('doors')) on=false;
paintMusic();
const fadeIn=()=>{au.volume=0;let v=0;const iv=setInterval(()=>{v=Math.min(.45,v+.03);au.volume=v;if(v>=.45)clearInterval(iv)},150)};
const startMusic=()=>{if(on)au.play().then(fadeIn).catch(()=>{})};
mu.addEventListener('click',()=>{on=!on;if(document.documentElement.dataset.event!=='regal')try{localStorage.setItem(musicKey,on?'on':'off')}catch(e){}paintMusic();if(on){au.volume=.45;au.play().catch(()=>{})}else au.pause()});
au.addEventListener('error',()=>{mu.hidden=true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)au.pause();else if(on&&au.currentTime>0)au.play().catch(()=>{})});

const target=E.theme==='regal'
 ? new Date(Date.UTC(...E.start)-330*60000) // Venue time is UTC+05:30.
 : new Date(...E.start),pad=n=>String(n).padStart(2,'0');
const tick=()=>{const t=Math.max(0,(target-new Date())/1000|0);
 if (!t && $('count').closest('.countdown')) { $('count').parentElement.hidden=true; return; }
 $('count').innerHTML=[[t/86400|0,'Days'],[(t%86400)/3600|0,'Hours'],[(t%3600)/60|0,'Minutes'],[t%60,'Seconds']].map(([v,l])=>`<div><b>${l==='Days'?v:pad(v)}</b><small>${l}</small></div>`).join('')};
tick();const clock=setInterval(tick,1000);

const garland=(w,sw)=>{let o='';const cols=tokList('--garland','#f6c92b,#f4a6cf,#ffffff,#c9a3dd,#f9d94a,#f7c6d4');
 const leaf=tok('--garland-leaf','#6b9645'),stamen=tok('--garland-stamen','#d98a0f'),
       bell=tok('--garland-bell','#d6b058'),clapper=tok('--garland-clapper','#8f6a20'),
       string=tok('--garland-string','#e3c27a');const n=Math.ceil(w/sw),y0=16,yc=118;
 const pt=(x0,x1,t)=>{const xm=(x0+x1)/2;return[(1-t)*(1-t)*x0+2*(1-t)*t*xm+t*t*x1,(1-t)*(1-t)*y0+2*(1-t)*t*yc+t*t*y0]};
 for(let i=0;i<n;i++){const x0=i*sw,x1=x0+sw,xm=(x0+x1)/2;
  o+=`<path d="M${x0} ${y0}Q${xm} ${yc} ${x1} ${y0}" fill="none" stroke="${leaf}" stroke-width="5" stroke-linecap="round"/>`;
  for(let k=0;k<=20;k++){const[x,y]=pt(x0,x1,k/20);o+=`<circle cx="${x}" cy="${y}" r="${6.5+(k%3)}" fill="${cols[(i+k)%6]}"/><circle cx="${x}" cy="${y}" r="2.2" fill="${stamen}" opacity=".75"/>`}
  [.3,.5,.7].forEach((t,j)=>{const[x,y]=pt(x0,x1,t),L=26+(j===1?18:0);
   o+=`<g class="sway" style="transform-origin:${x}px ${y}px;animation-delay:${(i+j)*.4}s"><line x1="${x}" y1="${y}" x2="${x}" y2="${y+L}" stroke="${string}" stroke-width="1.6"/>`;
   for(let q=1;q<=3;q++){const fy=y+q*L/3.4,fr=4.4+(q%2)*1.2,fc=cols[(i+j+q)%cols.length];
    o+=`<circle cx="${x}" cy="${fy}" r="${fr}" fill="${fc}"/><circle cx="${x}" cy="${fy}" r="1.5" fill="${stamen}" opacity=".75"/>`}
   o+=`<path d="M${x-5} ${y+L}h10l3 11h-16z" fill="${bell}"/><circle cx="${x}" cy="${y+L+12}" r="2.4" fill="${clapper}"/></g>`})}
 return o};
if($('toran')&&$('swag')&&!document.getElementById('toranPhoto')){$('toran').innerHTML=garland(800,160);$('swag').innerHTML=garland(800,160);}
const sparkle=(host,n)=>{for(let i=0;i<n;i++){const s=document.createElement('i');s.className='sp tw';s.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${Math.random()*3}s;transform:scale(${.5+Math.random()})`;host.appendChild(s)}};
document.querySelectorAll('#doors .d').forEach(d=>sparkle(d,22));
const sparkN=parseInt(tok('--spark-n','0'),10)||0;
if(sparkN&&document.querySelector('.hero'))sparkle(document.querySelector('.hero'),sparkN);
const arrival=document.querySelector('.arrival');
if (arrival && !location.hash) {
 arrival.showModal();
 arrival.addEventListener('close',()=>{
  window.scrollTo({top:0,behavior:'instant'});
  const palace=document.querySelector('.palace');
  palace.classList.add('entered');
  palace.focus({preventScroll:true});
  startAutoScroll(2000);
 },{once:true});
}
const doors=$('doors');
// Ease into a steady reading pace and gently decelerate at the footer.
const startAutoScroll=delay=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(motion.matches || document.hidden)return;
 const scroller=document.scrollingElement || document.documentElement;
 const controller=new AbortController();
 const options={passive:true,signal:controller.signal};
 let frame;
 const stop=()=>{
  cancelAnimationFrame(frame);
  controller.abort();
 };
 for(const event of ['wheel','touchstart','pointerdown','keydown','pagehide']){
  addEventListener(event,stop,options);
 }
 motion.addEventListener('change',stop,options);
 document.addEventListener('visibilitychange',stop,options);

 const start=performance.now()+delay;
 const from=scroller.scrollTop;
 const duration=Math.max(25000,(scroller.scrollHeight-innerHeight-from)*28);
 const ramp=1500;
 const step=now=>{
  const elapsed=Math.min(duration,now-start);
  if(elapsed>0){
   const distance=scroller.scrollHeight-innerHeight-from;
   if(distance<=0)return stop();
   const remaining=duration-elapsed;
   // Integrated linear velocity ramps keep the speed continuous at both joins.
   let travel=elapsed-ramp/2;
   if(elapsed<ramp)travel=elapsed*elapsed/(2*ramp);
   else if(remaining<ramp)travel=duration-ramp-remaining*remaining/(2*ramp);
   window.scrollTo({top:from+distance*travel/(duration-ramp),behavior:'instant'});
  }
  if(elapsed<duration)frame=requestAnimationFrame(step);
  else stop();
 };
 frame=requestAnimationFrame(step);
};
const open=()=>{
 returnToTop();
 doors.classList.add('open');
 document.body.classList.add('go');
 startMusic();
 const entranceDuration=2100;
 const readingDelay=Number(doors.dataset.scrollDelay || 0);
 startAutoScroll(entranceDuration+readingDelay);
 setTimeout(()=>doors.remove(),entranceDuration);
 startPetals();
};
doors?.addEventListener('click',open,{once:true});
$('openBtn')?.focus({preventScroll:true});

const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv=$('petals'),cx=cv.getContext('2d');let P=[],W,H;
const size=()=>{W=cv.width=innerWidth*devicePixelRatio;H=cv.height=innerHeight*devicePixelRatio;cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px'};
const cols=tokList('--petals','#e9a7bf,#b9a6dc,#f0bfa0,#a8c4e6');
let tipCol=tok('--petal-tip','#fff1f6');
function startPetals(){if(reduce)return;size();addEventListener('resize',size);const dp=devicePixelRatio;
 P=Array.from({length:30},(_,i)=>({x:Math.random()*W,y:Math.random()*-H,r:(7+Math.random()*7)*dp,v:.45+Math.random()*1,a:Math.random()*6,s:.008+Math.random()*.018,im:null,c:cols[i%4]}));
 const step=()=>{cx.clearRect(0,0,W,H);for(const p of P){p.y+=p.v*dp;p.a+=p.s;p.x+=Math.sin(p.a)*.7*dp;if(p.y>H+40){p.y=-40;p.x=Math.random()*W}
  cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.globalAlpha=.85;
  if(p.im&&p.im.complete)cx.drawImage(p.im,-p.r,-p.r,p.r*2,p.r*2);
  else{const g=cx.createLinearGradient(0,-p.r,0,p.r);g.addColorStop(0,tipCol);g.addColorStop(1,p.c);cx.fillStyle=g;cx.beginPath();cx.moveTo(0,-p.r);cx.bezierCurveTo(p.r*.9,-p.r*.4,p.r*.6,p.r*.8,0,p.r);cx.bezierCurveTo(-p.r*.6,p.r*.8,-p.r*.9,-p.r*.4,0,-p.r);cx.fill()}
  cx.restore()}
  requestAnimationFrame(step)};step()}

// The main invitation uses the shared overlay for drifting gold dust and glints.
if (arrival) {
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const makeLight=star=>{
  const sprite=document.createElement('canvas');
  sprite.width=sprite.height=64;
  const brush=sprite.getContext('2d');
  brush.translate(32,32);
  const glow=brush.createRadialGradient(0,0,0,0,0,32);
  glow.addColorStop(0,'#fff4ce');
  glow.addColorStop(.18,'#edbd65aa');
  glow.addColorStop(1,'#edbd6500');
  brush.fillStyle=glow;
  brush.fillRect(-32,-32,64,64);
  brush.fillStyle=tok('--silk','#f8edd9');
  brush.beginPath();
  if(star){
   brush.moveTo(0,-32);
   for(let i=0;i<4;i++){
    brush.quadraticCurveTo(2,-2,32,0);
    brush.rotate(Math.PI/2);
   }
  } else brush.arc(0,0,7,0,Math.PI*2);
  brush.fill();
  return sprite;
 };
 const lights=[makeLight(false),makeLight(true)];
 const portrait=document.querySelector('.portrait');
 let flecks=[],frame,last=0;
 const resizeGold=()=>{
  const scale=Math.min(devicePixelRatio,2);
  cv.width=innerWidth*scale;
  cv.height=innerHeight*scale;
  cv.style.width=innerWidth+'px';
  cv.style.height=innerHeight+'px';
  cx.scale(scale,scale);
  const n=Math.min(120,Math.max(34,Math.round(innerWidth*innerHeight/13000)));
  flecks=Array.from({length:n},(_,i)=>({
   x:Math.random()*innerWidth,y:Math.random()*innerHeight,
   speed:14+Math.random()*26,phase:Math.random()*Math.PI*2,
   rate:1.7+Math.random()*2,radius:(i%4 ? 2 : 5)+Math.random()*4,
   star:i%4===0
  }));
 };
 const drawGold=now=>{
  frame=requestAnimationFrame(drawGold);
  if(now-last<30)return;
  const dt=Math.min(.08,(now-last)/1000);
  last=now;
  cx.clearRect(0,0,innerWidth,innerHeight);
  // Fade the shower around the arch as it moves through the viewport.
  const box=portrait.getBoundingClientRect();
  const centerX=box.left+box.width/2, centerY=box.top+box.height/2;
  const halfArt=Math.min(box.width*0.75,box.height)/2;
  for(const f of flecks){
   f.y+=dt*f.speed;
   if(f.y>innerHeight+12){f.y=-12;f.x=Math.random()*innerWidth}
   const x=f.x+18*Math.sin(f.phase+now*.0008);
   const pulse=(1+Math.sin(f.phase+now*.001*f.rate))/2;
   const r=f.radius*(.65+.55*pulse);
   const distance=Math.max(Math.abs(x-centerX),Math.abs(f.y-centerY))-halfArt;
   if(distance<=12)continue;
   cx.globalAlpha=(.16+.82*pulse*pulse)*Math.min(1,(distance-12)/48);
   cx.drawImage(lights[+f.star],x-r,f.y-r,2*r,2*r);
  }
 };
 const syncGold=()=>{
  cancelAnimationFrame(frame);
  removeEventListener('resize',resizeGold);
  if(motion.matches || arrival.open || document.hidden){
   cx.clearRect(0,0,cv.width,cv.height);
   return;
  }
  resizeGold();
  addEventListener('resize',resizeGold);
  frame=requestAnimationFrame(drawGold);
 };
 arrival.addEventListener('close',syncGold,{once:true});
 motion.addEventListener('change',syncGold);
 document.addEventListener('visibilitychange',syncGold);
 syncGold();
}

}
