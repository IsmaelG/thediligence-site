// Shared by all pages: page ground, header, LinkedIn marks, currency, line pictures, pop-ups.
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=()=>innerWidth<=860;
const PAUSE='<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1h3.4v12H2zM8.6 1H12v12H8.6z"/></svg>',PLAY='<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1l10 6-10 6z"/></svg>';

// ground: one change on a page. Dark until the section marked data-turn has come up to 45% of the screen, cream after it.
// Going back up it turns dark a little later than it turned cream, so a small movement near the line never makes it flicker.
// The top of a page is always dark, also on a tall screen where the cream part already starts above that line
// Drawings follow the page: they change colour at the same moment as the text, when the ground is half way
const turn=$('[data-turn]');let cur=root.dataset.g,theme=cur,flip=0;const live=[];
const ground=()=>{if(!turn)return;const y=turn.getBoundingClientRect().top,day=cur==='day',g=y<=Math.min(innerHeight*(day?.55:.45),y+scrollY-(day?30:60))?'day':'night';if(g===cur)return;cur=g;root.dataset.g=g;clearTimeout(flip);flip=setTimeout(()=>{theme=g;live.forEach(f=>f())},still?0:250)};
// header: the page's colour, except over the photos of the first screen, which stay dark whatever the page does
const bar=$('#bar'),hero=$('.hero'),head=()=>{bar.classList.toggle('top',scrollY<40);bar.classList.toggle('dk',!!hero&&hero.getBoundingClientRect().bottom>bar.offsetHeight/2)};
addEventListener('scroll',()=>{ground();head()},{passive:true});addEventListener('resize',ground);
// braces matter: a handler that returns false cancels the link
$$('.menu a').forEach(a=>a.addEventListener('click',()=>{a.closest('details').open=false}));

$$('.in').forEach(a=>a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0zM20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455zM5.337 7.433a2.062 2.062 0 1 1 0-4.128 2.062 2.062 0 0 1 0 4.128zm1.782 13.019H3.555V9h3.564z"/></svg>'+(a.dataset.label?`<span>${a.dataset.label}</span>`:''));

// currency: picked from the browser's time zone, one link to change it, remembered on both pages
const cur$=$$('[data-cur]');if(cur$.length){let c='€',s=null;const uk=/^Europe\/(London|Belfast|Jersey|Guernsey|Isle_of_Man)$/,cb=$$('#cur button');
 const set=n=>{cur$.forEach(e=>{const w=document.createTreeWalker(e,4);let x;while(x=w.nextNode())x.data=x.data.replace(/[€£](?=\d)/g,n)});c=n;cb.forEach(b=>b.setAttribute('aria-pressed',b.value===n))};
 try{s=localStorage.getItem('cur')}catch{}try{set(s==='£'||s==='€'?s:uk.test(Intl.DateTimeFormat().resolvedOptions().timeZone)?'£':'€')}catch{}
 cb.forEach(b=>b.addEventListener('click',()=>{set(b.value);try{localStorage.setItem('cur',c)}catch{}}))}

// Everything that draws itself does it again each time it comes back on screen: it starts when half of it (or `part`) is visible, stays once finished,
// and goes back to the start only when it has left the screen completely. Never on a timer
const replay=(el,start,reset,far='0px',part=.5)=>{let on=0;new IntersectionObserver(o=>{const e=o[o.length-1];if(e.isIntersecting&&e.intersectionRatio>=part&&!on){on=1;start()}},{threshold:[0,part,part+.1]}).observe(el);
 new IntersectionObserver(o=>{if(!o[o.length-1].isIntersecting&&on){on=0;reset()}},{rootMargin:far+' 0px'}).observe(el)};

// line pictures (pics.js). A picture with `loop` keeps a small movement after it is drawn and has a pause button
const livePic=(box,name)=>{const P=PICS[name],cv=document.createElement('canvas'),x=cv.getContext('2d');cv.className='pc';cv.setAttribute('role','img');cv.setAttribute('aria-label',P.alt);box.prepend(cv);
 let t=still?P.rest:0,last=0,run=0;const o={paused:true,loop:P.loop,onstate:null};
 const paint=()=>{const w=box.clientWidth,h=box.clientHeight,d=Math.min(2.5,devicePixelRatio||1);if(!w)return;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}x.setTransform(d,0,0,d,0,0);P.draw(x,w,h,t,theme==='night'?'dark':'light');box.dataset.t=t.toFixed(2);box.dataset.theme=theme};
 const step=n=>{if(o.paused)return;t+=Math.max(0,Math.min(.1,(n-last)/1000))*(t<P.end?1.85:1);if(!P.loop&&t>=P.end){t=P.end;paint();o.pause();return}last=n;paint();run=requestAnimationFrame(step)};
 o.play=()=>{if(!o.paused||still||(!P.loop&&t>=P.end))return;o.paused=false;last=performance.now();run=requestAnimationFrame(step);o.onstate&&o.onstate()};o.pause=()=>{o.paused=true;cancelAnimationFrame(run);o.onstate&&o.onstate()};o.reset=()=>{o.pause();if(!still){t=0;paint()}};
 live.push(paint);new ResizeObserver(paint).observe(box);document.fonts.ready.then(paint);return o};
$$('[data-pic]').forEach(f=>{const p=livePic(f,f.dataset.pic);let user=false;
 if(p.loop&&!still){const b=document.createElement('button');b.className='pp';b.type='button';f.append(b);p.onstate=()=>{b.innerHTML=p.paused?PLAY:PAUSE;b.setAttribute('aria-label',p.paused?'Play':'Pause')};p.onstate();b.onclick=()=>{user=!p.paused;p.paused?p.play():p.pause()}}
 replay(f,()=>{if(!user)p.play()},()=>{if(!user)p.reset()})});

// pop-ups. A film is fetched only when its pop-up opens: <video data-src="..." poster="..." controls preload="none">. Closing stops it
$$('[data-open]').forEach(b=>b.onclick=()=>{const d=$('#'+b.dataset.open);d.showModal();const v=d.querySelector('video');if(v){if(!v.getAttribute('src')&&v.dataset.src)v.src=v.dataset.src;v.currentTime=0;v.play().catch(()=>{})}});
$$('dialog').forEach(d=>{const stop=()=>d.querySelector('video')?.pause(),shut=()=>{stop();d.close()};d.querySelector('.x').onclick=shut;d.onclick=e=>{if(e.target===d)shut()};d.oncancel=d.onclose=stop});

const DOM=['Commercial','Financial','Legal and tax','Operations','Management','Product','Technology'];
ground();head();
