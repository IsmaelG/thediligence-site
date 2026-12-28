window.STEP3=3;
// new Dots(canvas,{shapes}); .p runs from 0 to shapes.length-1
// The story: raw grain in folds (nothing in order) -> loose -> sorted on fine rings -> graded rows -> a page
(()=>{
const small=innerWidth<861,N=small?26000:64000,G=Math.PI*(3-Math.sqrt(5)),T=6.28318530718;
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const R=[...Array(N)].map(()=>[rnd(),rnd(),rnd(),rnd()]);
const U=i=>(i*.6180339887498949)%1;
const RX=1.0,RY=.86,SEVEN=[...Array(8)].map((_,g)=>{const a=Math.PI/2-(g-1)*2*Math.PI/7;return g?[Math.cos(a)*RX,Math.sin(a)*RY]:[0,0]}),QC=.25,QA=.20;
const dir=i=>{const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*G+R[i][3]*.9;return[Math.cos(a)*r,y,Math.sin(a)*r]};
// ring m of M on a ball: grains are given out by the length of each ring, so the light stays even
const rings=M=>{const L=[...Array(M)].map((_,m)=>Math.sqrt(1-Math.pow(1-2*(m+.5)/M,2))),s=L.reduce((a,b)=>a+b),c=[];let k=0;L.forEach(l=>c.push(k+=l/s));return u=>{let m=c.findIndex(x=>u<=x);if(m<0)m=M-1;const a=(u-(m?c[m-1]:0))/(L[m]/s)*T;return[Math.cos(a)*L[m],1-2*(m+.5)/M,Math.sin(a)*L[m]]}};
const r13=rings(17),r19=rings(27);
// value: x,y,z, sphere number | tone (-1 = lit as a ball), size, order, raw (1 = drifts in folds)
const S={};
S.sphere={spin:1,f:i=>{const p=dir(i),r=R[i],k=r[0]<.80?1:.62+.36*r[1];return[p[0]*k,p[1]*k,p[2]*k,-1,.66+.42*Math.pow(r[2],5),0,0,1]}};
S.cloud={spin:.35,f:i=>{const p=dir(i),r=R[i],q=Math.floor(r[0]*5),k=[.70,1.12,1.55,1.95,2.4][q]*(1+.42*(r[1]-.5));return[p[0]*k*1.12,p[1]*k*.80,p[2]*k*.72,.24+.62*r[3]*r[3],.70+.62*Math.pow(r[2],9),0,0,1.7]}};
S.seven={spin:.45,f:i=>{const g=i%10<2?0:i%10-2+(i%10<9?0:0),q=i%10,gg=q<2?0:q<9?q-1:1+Math.floor(i/10)%7,u=U(i),p=(gg?r13:r19)(u),z=gg?QA:QC,[cx,cy]=SEVEN[gg];return[p[0]*z+cx,p[1]*z+cy,p[2]*z,-1,.56,1,gg+1,0]}};
const V=window.STEP3||1,band=rings(9);
S.dom={spin:V===3?0:.45,f:[0,
 // 1: the same sphere, cut in 7 bands of 6 fine rings each
 i=>{const d=i%7,m=Math.floor(i/7)%6,c=Math.floor(i/42),n=Math.ceil(N/42),y=1-(d*8.2+m+.6)/55.4*2,k=Math.sqrt(Math.max(0,1-y*y)),a=(c+.5)/n*T,keep=(c*.6180339887)%1<k+.05;return[Math.cos(a)*k,y,Math.sin(a)*k,-1,keep?.62:0,1,-(d+1),0]},
 // 2: loose grain in the middle, 7 ordered balls round it, a thin stream of grain to each
 i=>{const u=i%20,g=1+Math.floor(i/20)%7,r=R[i];if(u<6){const p=dir(i),k=(r[0]<.7?1:.4+.6*r[1])*.36;return[p[0]*k,p[1]*k,p[2]*k,-1,.62,0,0,1]}if(u<8)return[r[0],r[1]-.5,g,.55,.62,1,-g,4];const p=r13((Math.floor(i/140)*12+u-8+.5)/(Math.ceil(N/140)*12)),z=.215,[cx,cy]=SEVEN[g];return[p[0]*z+cx,p[1]*z+cy,p[2]*z,-1,.56,1,g+1,0]},
 // 3: loose grain comes in on the left and is combed into 7 lines of 4 fine threads
 i=>{const d=i%7,r=R[i],m=Math.floor(i/7)%4;return[r[0],(r[1]+r[2]+r[3]-1.5)*1.25,(3-d)*.285+(m-1.5)*.017,.80,.66,0,-(d+1),3]}][V]};
S.win={spin:0,f:i=>{const c=Math.round(Math.sqrt(N*1.78)),r=Math.floor(N/c),x=(i%c)/(c-1)*2-1,y=1-Math.floor(i/c)/(r-1)*2;return[x*1.389*(Dots.win||16/9),Math.max(-1,y)*1.389,0,.75,.75,1,0,0]}};
// grain i of line d (step 3) goes to the d-th part of the picture, from top to bottom. The grain has the size and the uneven light of the sphere
const part=i=>(i%7+(Math.floor(i/7)*.6180339887)%1)/7,size=r=>.66+.42*Math.pow(r[2],5),glow=r=>.42+.75*r[3]*r[3],HIDE=[0,0,0,0,0,1,0,.05];
// 3 grades, each with 3 lines of 4 threads, like the lines of step 3: verified = unbroken, reported = broken, estimated = never quite settles
S.grades={spin:0,f:i=>{const u=part(i),r=R[i],b=u<.40?0:u<.68?1:2,v=[u/.40,(u-.40)/.28,(u-.68)/.32][b]*3,l=Math.min(2,Math.floor(v)),m=Math.floor((v-l)*4),y0=(1-b)*1.032+(1-l)*.168;
 if(r[2]>[.62,.70,.62][b]&&r[2]<.96)return HIDE;let x=r[0];if(b===1){const D=17;x=(Math.floor(x*D)+(x*D%1)*.60+l*.37)/D}
 return[x,(r[1]+r[2]+R[(i*31+7)%N][1]-1.5)*(b===2?.28:.26),y0+(b===2?0:(m-1.5)*.0215),[1,.95,.80][b]*glow(r),size(r),0,0,b===2?5:4]}};
// the memo: page, title, words, chart and table, all in threads. In the table a grade shows as in step 4: unbroken, broken, or fewer grains
S.memo={spin:0,f:(()=>{const L=[],g=small?.019:.0125,T4=small?4:6,T2=small?2:3,G4=small?3:5,W=.80,H=1.10,l=-.64,e=.64,ln=(x0,y0,x1,y1,t,w=1)=>L.push([x0,y0,x1,y1,t,Math.hypot(x1-x0,y1-y0)*w]);
 const words=(x1,y,t,th,lo,hi,gap)=>{let x=l;while(x<x1-.03){const n=Math.min(x1,x+lo+rnd()*(hi-lo));for(let k=0;k<th;k++)ln(x,y-k*g,n,y-k*g,t);x=n+gap}};
 ln(-W,H,W,H,.62,.8);ln(-W,-H,W,-H,.62,.8);for(let k=0;k<8;k++){const a=H-k*H/4,b=a-H/4;ln(-W,a,-W,b,.62,.8);ln(W,a,W,b,.62,.8)}
 words(.20,.965,1.05,T4,.17,.27,.045);[e,.58,.61,.12].forEach((x,i)=>words(x,.815-i*.075,.74,T2,.05,.15,.026));
 const base=-.235,top=.44,bw=.166,st=(e-l-bw)/5,n=Math.round(bw/g);
 [.32,.45,.39,.60,.79,1].forEach((h,i)=>{const x0=l+i*st,q=Math.ceil(h*5);for(let k=0;k<=n;k++)for(let z=0;z<q;z++)ln(x0+k*g,base+(top-base)*h*z/q,x0+k*g,base+(top-base)*h*(z+1)/q,(i>3?.98:.60)*(.72+.28*(z+1)/q))});
 ln(l,base-.012,e,base-.012,.70);
 for(let q=0;q<6;q++){const y=-.345-q*.122;words(l+[.62,.80,.50,.72,.56,.76][q],y,.74,T2,.05,.15,.026);const m=[0,1,0,2,0,1][q];for(let k=0;k<G4;k++){const Y=y+g*1.5-k*g;if(m===1)for(let z=0;z<4;z++)ln(e-.25+z*.0655,Y,e-.25+z*.0655+.045,Y,1);else ln(e-.25,Y,e,Y,m?.75:1.05,m?.34:1)}}
 L.sort((a,b)=>Math.max(b[1],b[3])-Math.max(a[1],a[3]));const tot=L.reduce((a,q)=>a+q[5],0);let k=0;const C=L.map(q=>k+=q[5]/tot),keep=Math.min(.93,tot*(small?170:340)/N),cnt=L.map(()=>rnd());
 return i=>{const r=R[i],a=R[(i*31+7)%N];if(a[0]>keep){return HIDE;} // nothing loose: the page stands alone
  const u=part(i);let lo=0,hi=C.length-1;while(lo<hi){const M=(lo+hi)>>1;C[M]<u?lo=M+1:hi=M}const q=L[lo],f=(cnt[lo]=(cnt[lo]+.6180339887)%1);return[q[0]+(q[2]-q[0])*f,q[1]+(q[3]-q[1])*f,0,q[4]*1.15*glow(r),size(r),1,0,.05]}})()};
const VS=`precision highp float;attribute vec4 a,b,as_,bs,r;uniform float e,ang,sa,sb,asp,px,night,time,scale;uniform vec2 off;uniform vec3 mouse;varying float vt;
vec3 ro(vec3 p,float t){float c=cos(t),s=sin(t);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);float k=.30*min(1.,abs(t)*9.),z=.22*min(1.,abs(t)*9.);p=vec3(p.x,p.y*cos(k)-p.z*sin(k),p.y*sin(k)+p.z*cos(k));return vec3(p.x*cos(z)-p.y*sin(z),p.x*sin(z)+p.y*cos(z),p.z);}
vec3 ce(float g){float a=1.5707963-(g-2.)*.8975979;return g<1.5?vec3(0.):vec3(cos(a)*1.,sin(a)*.86,0.);}
float tw(float g){return g<.5?1.:(mod(g,2.)<.5?-1.:1.);}
// slow folds: the grain is pushed along the slope of a smooth field, so it gathers in veils and leaves dark gaps
vec3 gr(vec3 p,float t){vec3 k1=vec3(1.7,1.1,-1.3),k2=vec3(-1.2,2.1,.9),k3=vec3(2.3,-.8,1.9),k4=vec3(.9,-2.6,-2.2),k5=vec3(3.6,2.2,-2.9);
 return k1*cos(dot(k1,p)+t*.21)+k2*cos(dot(k2,p)-t*.17+1.7)+.7*k3*cos(dot(k3,p)+t*.13+4.1)+.55*k4*cos(dot(k4,p)-t*.19+2.6)+.22*k5*cos(dot(k5,p)+t*.23+.8);}
vec3 raw(vec3 p,float w){float l=length(p)+1e-5;vec3 d=p/l,g=gr(d+vec3(l*1.3),time);g-=d*dot(g,d);return normalize(d+g*(w>1.5?.105:.092))*l*(1.+.012*sin(time*.5+p.y*4.)*w);}
float li(vec3 n,float raw_){float d=max(0.,dot(n,normalize(vec3(-.50,.70,.50))));float rim=pow(1.-abs(n.z),2.6);return clamp((.16+.44*d+.95*rim*(.25+.95*max(0.,dot(n.xy,normalize(vec2(-.55,.8)))*.5+.5)))*.92,0.,1.);}
float kk(float x,float g,float w){return w>3.5?fract(x+time*.016):fract(x+time*.075);}

vec3 flow(vec3 q,float w,vec4 r,float g){float k=kk(q.x,g,w);if(w>3.5){float e4=smoothstep(.01,.24,k-.06*(r.y-.5))*(w>4.5?.74:1.);return vec3(mix(-1.60,1.42,k),q.z+q.y*(1.-e4)+(w>4.5?.012*sin(k*14.+time*.5+r.z*6.):0.),(r.w-.5)*.5*(1.-e4));}
 float e=smoothstep(.10,.60,k-.10*(r.y-.5));return vec3(mix(-1.62,.98,k),mix(q.y+.10*sin(k*9.+r.z*6.+time*.4),q.z,e),mix((r.w-.5)*.9,0.,e));}
float fa(vec3 q,float w,float g){if(w<2.5)return 1.;float k=kk(q.x,g,w);return smoothstep(0.,w>3.5?.17:.10,k)*smoothstep(1.,.985,k)*(w>3.5?1.:mix(.42,1.,smoothstep(.2,.6,k)));}
vec3 wob(float w,vec4 r){return vec3(sin(time*.9+r.x*40.),cos(time*.7+r.y*40.),0.)*max(0.,w-.05)*.022;}
void main(){float t=clamp(e*1.5-(as_.w>2.5||bs.w>2.5?r.w:r.x)*.5,0.,1.);t=t*t*t*(t*(t*6.-15.)+10.);
 float w1=as_.x<0.?1.:0.,w2=bs.x<0.?1.:0.;bool fA=as_.w>2.5,fB=bs.w>2.5;vec3 cA=fA?vec3(0.):ce(a.w),cB=fB?vec3(0.):ce(b.w),A=fA?flow(a.xyz,as_.w,r,a.w):a.xyz-cA,B=fB?flow(b.xyz,bs.w,r,b.w):b.xyz-cB;if(as_.w>.9&&!fA)A=raw(A,as_.w);else if(as_.w>0.&&!fA)A+=wob(as_.w,r);if(bs.w>.9&&!fB)B=raw(B,bs.w);else if(bs.w>0.&&!fB)B+=wob(bs.w,r);
 if(!fA)A=ro(A,ang*sa*tw(a.w)+(sa>0.?.01:0.));if(!fB)B=ro(B,ang*sb*tw(b.w)+(sb>0.?.01:0.));vec3 nA=normalize(A+1e-5),nB=normalize(B+1e-5);A+=cA;B+=cB;
 vec3 p=mix(A,B,t);float arc=sin(3.14159*t);p+=arc*(r.yzw-.5)*vec3(.20,.17,.24);
 float ta=mix(as_.x*fa(a.xyz,as_.w,a.w),li(nA,as_.w),w1)*(a.w<-.5?.80:1.),tb=mix(bs.x*fa(b.xyz,bs.w,b.w),li(nB,bs.w),w2)*(b.w<-.5?.80:1.);float bn=smoothstep(-.55,.40,mix(nA.z,nB.z,t)),bk=mix(mix(.30,.07,mix(as_.z,bs.z,t)),1.,bn);vt=mix(ta,tb,t)*mix(1.,bk,mix(w1,w2,t));
 float f=4.6/(4.6-p.z),s=mix(as_.y,bs.y,t);gl_Position=vec4((p.xy*f*scale+off)*vec2(1./asp,1.),0.,1.);
 vec2 dm=gl_Position.xy*vec2(asp,1.)-mouse.xy;float l=length(dm)+1e-4,rad=.15*scale,g=mouse.z*exp(-l*l/(rad*rad));gl_Position.xy+=normalize(dm/l+(r.yz-.5)*.8)*g*scale*(.015+.12*r.w*r.w)*vec2(1./asp,1.);
 float ps=px*s*f;gl_PointSize=s<.02?0.:max(2.1,ps);if(s<.02)gl_Position=vec4(9.);vt*=min(1.,pow(ps/2.1,.8));}`;
const FS=`precision highp float;varying float vt;uniform float night;
void main(){float d=length(gl_PointCoord*2.-1.);float a=smoothstep(1.,.35,d)*vt;if(a<.004)discard;vec3 n=vec3(.985,.975,.945),c=vec3(.08,.09,.105);gl_FragColor=mix(vec4(c*a*.9,a*.9),vec4(n*a,a*.55),night);}`;
class Dots{constructor(cv,o={}){Object.assign(this,{cv,night:1,p:0,scale:.62,off:[0,0],size:1,shapes:['sphere'],speed:.075,time:3,ang:.6},o);
 const gl=this.gl=cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});if(!gl){cv.dataset.nogl=1;return}this.setup();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=1});cv.addEventListener('webglcontextrestored',()=>{this.setup();this.lost=0;this.loop()});this.watch()}
 setup(){const gl=this.gl,sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x};
 const P=this.P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
 this.u={};for(const k of['e','ang','sa','sb','asp','px','night','time','scale','off','mouse'])this.u[k]=gl.getUniformLocation(P,k);
 const mk=A=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,A,gl.STATIC_DRAW);return b};
 this.B={};for(const k of new Set(this.shapes)){const A=new Float32Array(N*4),Q=new Float32Array(N*4);for(let i=0;i<N;i++){const v=S[k].f(i);A.set([v[0],v[1],v[2],v[6]],i*4);Q.set([v[3],v[4],v[5],v[7]],i*4)}this.B[k]=[mk(A),mk(Q)]}
 this.Rb=mk(new Float32Array(R.flat()));gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
 watch(){const cv=this.cv;
 this.m=[0,0,0];this.mt=[0,0,0];const at=e=>{const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=1-(e.clientY-b.top)/b.height*2,on=Math.abs(x)<=1&&Math.abs(y)<=1;const a=b.width/b.height;if(on&&this.m[2]<.03){this.m[0]=x*a;this.m[1]=y}this.mt=on?[x*a,y,1]:[this.mt[0],this.mt[1],0]};
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&this.vis)at(e)},{passive:true});cv.closest('section')?.addEventListener('click',e=>{if(e.pointerType!=='mouse'){at(e);setTimeout(()=>this.mt[2]=0,420)}},{passive:true});document.addEventListener('pointerleave',()=>this.mt[2]=0);
 this.vis=false;new IntersectionObserver(x=>{this.vis=x[0].isIntersecting;if(this.vis)this.loop()},{rootMargin:'80px'}).observe(cv);
 this.still=matchMedia('(prefers-reduced-motion:reduce)').matches;this.paused=false}
 loop(){if(this.run||!this.vis)return;this.run=1;let l=performance.now();const f=n=>{const dt=Math.min(.05,(n-l)/1000);l=n;if(!this.paused&&!this.still){this.time+=dt;this.ang+=dt*this.speed}if(!this.still){const k=Math.min(1,dt*9),kz=Math.min(1,dt*(this.mt[2]?6:2.6));this.m[0]+=(this.mt[0]-this.m[0])*k;this.m[1]+=(this.mt[1]-this.m[1])*k;this.m[2]+=(this.mt[2]*(this.push??1)-this.m[2])*kz}this.tick&&this.tick(dt);this.draw();if(this.vis&&!this.cv.hidden)requestAnimationFrame(f);else this.run=0};requestAnimationFrame(f)}
 draw(){if(this.lost)return;const gl=this.gl,u=this.u,c=this.cv,d=Math.min(2,devicePixelRatio||1),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(!w)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);const L=this.shapes.length-1,p=Math.max(0,Math.min(L,this.p)),i=Math.min(Math.floor(p),Math.max(0,L-1)),A=this.shapes[i],Z=this.shapes[Math.min(L,i+1)];
 const at=(n,b)=>{const l=gl.getAttribLocation(this.P,n);if(l<0)return;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0)};
 at('a',this.B[A][0]);at('b',this.B[Z][0]);at('as_',this.B[A][1]);at('bs',this.B[Z][1]);at('r',this.Rb);
 gl.uniform1f(u.e,p-i);gl.uniform1f(u.ang,this.ang);gl.uniform1f(u.sa,S[A].spin);gl.uniform1f(u.sb,S[Z].spin);gl.uniform1f(u.asp,w/h);gl.uniform1f(u.px,d*(small?1.65:1.85)*this.size);gl.uniform1f(u.night,this.night);gl.uniform1f(u.time,this.time);gl.uniform1f(u.scale,this.scale);gl.uniform3f(u.mouse,...this.m);gl.uniform2f(u.off,this.off[0],this.off[1]);gl.drawArrays(gl.POINTS,0,N)}}
Dots.SEVEN=SEVEN;Dots.Q=[QC,QA];window.Dots=Dots})();
