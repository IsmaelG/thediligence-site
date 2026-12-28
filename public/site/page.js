{
const all=[],mk=(c,o)=>{const d=new Dots(c,o);all.push(d);return d},TOP=()=>phone()?64:72;

// ---- the platform: the sphere of dots spreads out and becomes the window, each time someone comes to it
{const fr=$('#fr'),cv=$('#F');Dots.win=fr.clientWidth/fr.clientHeight;
let t=0,go=false;const ez=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const F=mk(cv,{shapes:['sphere','win'],scale:.6,push:1});
if(still||cv.dataset.nogl){cv.hidden=true;fr.classList.add('see')}else{
F.tick=dt=>{if(!go)return;t+=dt/1.55;F.push=0;F.p=ez(Math.max(0,Math.min(1,t-.08)));if(t>.84)fr.classList.add('see');if(t>1.5)cv.hidden=true};
replay(fr,()=>{go=true},()=>{go=false;t=0;F.p=0;F.push=1;fr.classList.remove('see');cv.hidden=false},'80px')}}

// ---- what it looks like: 2 groups, each with 4 titles and one drawing beside them (on a phone, under the open title).
// An item opens on hover, click, tap or arrow key. Its drawing runs once then, and stays still. It never moves on by itself
$$('.grp,.acc').forEach(box=>{const its=[...box.querySelectorAll('.it')],bt=its.map(x=>x.querySelector('button')),fig=box.querySelector('.media');let on=-1,timer=0,seen=false,mx=-1,my=-1;
const pics=!fig?[]:its.map(x=>{const h=document.createElement('div');h.className='pic';fig.append(h);h.live=livePic(h,x.dataset.p);return h});
const place=()=>{if(!fig)return;const home=phone()?its[on].querySelector('.bd>div'):box;if(fig.parentNode!==home)home.prepend(fig)};
const pick=i=>{clearTimeout(timer);its.forEach(x=>x._t=0);if(i===on)return;on=i;its.forEach((x,j)=>{x.classList.toggle('on',j===i);bt[j].setAttribute('aria-expanded',j===i)});pics.forEach((p,j)=>{p.classList.toggle('on',j===i);if(j!==i)p.live.pause()});place();if(!fig)return;pics[i].live.reset();if(seen)pics[i].live.play()};
// a tapped title stays where the finger is while the item above it closes; if its drawing or its text is then below the screen, the page glides just enough to show them (not with reduced motion). With the arrow keys the next title takes the place of the last one
const tap=(i,from=i)=>{const y=bt[from].getBoundingClientRect().top;seen=true;pick(i);if(!phone())return;scrollBy({top:bt[i].getBoundingClientRect().top-y,behavior:'instant'});const r=its[i].getBoundingClientRect(),low=Math.min(r.bottom+8-innerHeight,r.top-TOP()-8);if(low>0&&!still)scrollBy({top:low,behavior:'smooth'})};
bt.forEach((b,i)=>{b.onclick=()=>{b.focus({preventScroll:true});tap(i)};
 b.onkeydown=e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const n=(i+d+its.length)%its.length;bt[n].focus({preventScroll:true});tap(n,i)}}});
// real mouse movement only: a page that scrolls under a resting pointer must not open an item
its.forEach((x,i)=>{x.onpointermove=e=>{const moved=e.clientX!==mx||e.clientY!==my;mx=e.clientX;my=e.clientY;if(e.pointerType!=='mouse'||phone()||i===on||!moved||x._t)return;x._t=1;clearTimeout(timer);timer=setTimeout(()=>{x._t=0;pick(i)},120)};x.onpointerleave=()=>{if(x._t){x._t=0;clearTimeout(timer)}}});
// every text gets the height of the longest one, so nothing below moves when another item opens
const even=()=>{box.style.setProperty('--bh','0px');box.style.setProperty('--bh',Math.ceil(Math.max(...its.map(x=>(x.querySelector('.sz>*')?Math.round(x.querySelector('.sz').lastElementChild.getBoundingClientRect().bottom-x.querySelector('.sz').getBoundingClientRect().top):x.querySelector('p').getBoundingClientRect().height))))+'px');place()};
pick(0);even();addEventListener('resize',even);document.fonts.ready.then(even);
if(fig)replay(fig,()=>{seen=true;pics[on].live.play()},()=>{seen=false;pics[on].live.reset()},'0px',.7)});

// ---- sample report form. It checks the two fields, then sends them (send.js)
{const a=$('#sn'),i=$('#em'),m=$('#mm'),say=(s,bad)=>{m.textContent=s;[a,i].forEach(x=>x===bad?x.setAttribute('aria-invalid','true'):x.removeAttribute('aria-invalid'));bad?.focus()};
$('#sample form').onsubmit=e=>{e.preventDefault();if(!a.value.trim())return say('Please enter your name.',a);if(!/^\S+@\S+\.\S+$/.test(i.value.trim())||!i.checkValidity())return say('Please enter a valid email address.',i);sendForm($('#sample form'),{form:'sample',name:a.value,email:i.value},say,'Thank you. We will email you the link.')};
$('#sample').addEventListener('close',()=>say(''))}

// ---- the other 5 questions open in place, and the button goes

// ---- how it works: pinned canvas, native scroll
const NAMES=$$('#ctx h3').map(x=>x.textContent),n=NAMES.length;
$('#steps').innerHTML=NAMES.map((s,i)=>`<li><button type="button" aria-label="Step ${i+1}: ${s}"></button></li>`).join('');
const A=mk($('#A'),{shapes:['sphere','cloud','dom','grades','memo'],scale:.66}),SC=[.70,.70,.70,.58,.74];let goal=0,step=-1,OX=0,BASE=0;
const fit=()=>{const p=phone(),W=innerWidth,cv=$('#A');cv.style.height='';if(p)cv.style.height=Math.min($('.stick').clientHeight-$('.cap').offsetHeight-22,innerWidth*1.02,400)+'px'; // on a phone the drawing takes the room the text leaves
 const h=$('#A').clientHeight/2,L=W*(W>1000?.432:.495)+24,m=(L+W-24)/2;A.off=p?[0,0]:[W<1100?(m-W/2)/h:Math.min(.78,W/innerHeight*.45),0];if(p)SC[2]=Math.min((W/2-14)/(1.24*h),(h-22)/(1.1*h))/.86;SC[3]=p?.58:Math.min(.58,(W-24-L)/2/(1.42*h));SC[2]=D3.scale(p,h,W,L);BASE=A.off[0];OX=D3.off(p,W,h,BASE,SC[2]*(p?.86:1)*h)};
const pin=$('#how'),prog=()=>{const r=pin.getBoundingClientRect(),L=r.height-innerHeight+TOP();return Math.max(0,Math.min(1,(TOP()-r.top)/L))};
$$('#steps button').forEach((b,i)=>b.onclick=()=>{const L=pin.offsetHeight-innerHeight+TOP();scrollTo({top:pin.offsetTop-TOP()+L*(i+.35)/n,behavior:still?'auto':'smooth'})});
const labs=$('#labs'),doms=$('#doms');doms.innerHTML=['Coordinator','Commercial','Financial','Legal and tax','Operations','Management','Technology','Product'].map((t,g)=>`<span data-g="${g}">${t}</span>`).join('');const NW=window.__N=new Net($('#W'),$('#ins'));
const story=()=>{const q=prog()*n,i=Math.min(n-1,Math.floor(q)),f=q-i;goal=i>=n-1?n-1:i+Math.max(0,Math.min(1,(f-.5)/.5));if(still)goal=Math.round(goal);const s=Math.min(n-1,Math.round(goal));if(s!==step){step=s;$$('#ctx li').forEach((l,k)=>{l.classList.toggle('on',k===s);l.setAttribute('aria-hidden',k!==s)});$$('#steps button').forEach((b,k)=>k===s?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))}labs.classList.toggle('on',Math.abs(A.p-3)<.12);doms.classList.toggle('on',Math.abs(A.p-2)<.12)};
A.tick=dt=>{A.p=still?goal:A.p+(goal-A.p)*Math.min(1,dt*7);if(Math.abs(goal-A.p)<.001)A.p=goal;const i=Math.min(n-2,Math.floor(A.p)),e=A.p-i;A.scale=(SC[i]+(SC[i+1]-SC[i])*e)*(phone()?.86:1);story();const c=$('#A'),h=c.clientHeight,w=c.clientWidth,near=phone()?Math.max(0,1-Math.abs(A.p-1)):Math.max(0,1-Math.max(0,Math.abs(A.p-1.5)-.5));c.style.setProperty('--mw',(17*near).toFixed(1)+'%'); // the loose dots of step 2 fade in slowly from the left
 [...labs.children].forEach((l,g)=>{const y=(1-g)*1.2*.86+.345;l.style.left=(phone()?w/2:w/2+(-1.42*A.scale+A.off[0])*h/2)+'px';l.style.top=(h/2-y*A.scale*h/2-(phone()?17:26))+'px'});
 A.off[0]=BASE+OX*Math.max(0,1-Math.abs(A.p-2));NW.draw(dt,{A,w,h,phone:phone(),still,near:Math.max(0,1-Math.abs(A.p-2)/.3)}); // the name is on its sphere on a phone, under it on a computer
 [...doms.children].forEach(l=>{const[x,y]=Dots.SEVEN[l.dataset.g];l.style.left=(w/2+(x*A.scale+A.off[0])*h/2)+'px';const g=+l.dataset.g,k=A.scale*h/2,R=(Dots.Q[g?1:0]+.035)*k;l.style.top=(h/2-y*k+(g===1||g===2||g===7?-R-(phone()?18:25):R+(phone()?2:4)))+'px';if(k<95){l.style.marginLeft=({3:14,4:12,5:-12,6:-14}[g]||0)+'px';l.style.visibility=g?'':'hidden'}else{l.style.marginLeft='';l.style.visibility=''}})};

// ---- one switch for everything that moves by itself: the photos and the turning dots
const mo=$$('.mo'),calm=c=>{root.classList.toggle('calm',c);all.forEach(d=>d.paused=c);mo.forEach(b=>{b.innerHTML=c?PLAY:PAUSE;b.setAttribute('aria-label',c?'Play the moving pictures':'Pause the moving pictures')})};
mo.forEach(b=>b.onclick=()=>calm(!root.classList.contains('calm')));calm(false);

fit();document.fonts.ready.then(fit);addEventListener('resize',()=>{fit();story()});addEventListener('scroll',story,{passive:true});story();window.__A=A;
}

// a link from another page to a section here: the texts and lists above get their final height after the browser has jumped, so land on the section once more, unless the visitor has already moved
{const e=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(e){let hand=false;['wheel','touchstart','keydown','pointerdown'].forEach(n=>addEventListener(n,()=>hand=true,{once:true,passive:true}));const go=()=>{if(!hand)e.scrollIntoView({behavior:'instant'})};document.fonts.ready.then(()=>requestAnimationFrame(go));document.readyState==='complete'?go():addEventListener('load',go,{once:true})}}
