// Step 3: the 7 names, all alike. Only the grain moves: every domain works at the same time
(()=>{
const NAMES=['Commercial','Financial','Legal and tax','Operations','Management','Product','Technology'],V=3;
class Net{constructor(cv,box){this.cv=cv;this.x=cv.getContext('2d');this.t=0;box.classList.add('d3');box.innerHTML=NAMES.map(n=>`<span>${n}</span>`).join('');this.L=[...box.children]}
draw(dt,{A,w,h,phone,still,near}){const cv=this.cv,x=this.x,d=Math.min(2,devicePixelRatio||1);cv.style.height=A.cv.style.height;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
 const al=Math.max(0,Math.min(1,(near-.25)/.6));const k=A.scale*h/2,X=v=>w/2+A.off[0]*h/2+v*k,Y=v=>h/2-v*k;x.lineWidth=1;
 this.L.forEach((l,g)=>{let tx,ty,on=.72;
  if(V===1){const y=1-(g*8.2+3.1)/55.4*2,c=Math.sqrt(1-y*y),px=c*Math.cos(.22)-y*Math.cos(.30)*Math.sin(.22),py=c*Math.sin(.22)+y*Math.cos(.30)*Math.cos(.22);tx=X(1.22);ty=Y(py);x.strokeStyle=`rgba(245,243,238,${(.20+.45*on)*al})`;x.beginPath();x.moveTo(X(px)+7,ty);x.lineTo(tx-9,ty);x.stroke();l.style.transform='translate(0,-50%)'}
  if(V===2){const[a,b]=Dots.SEVEN[g+1],up=g===0||g===1||g===6;tx=X(a);ty=Y(b)+(up?-1:1)*(.215*k+(phone?11:15));l.style.transform='translate(-50%,-50%)'}
  if(V===3){tx=X(.98)+12;ty=Y((3-g)*.285);l.style.transform='translate(0,-50%)'}
  l.style.left=tx+'px';l.style.top=ty+'px';l.style.opacity=al;l.style.color=`rgb(${[155,161,169].map((c,j)=>Math.round(c+([245,243,238][j]-c)*on)).join()})`})}}
window.Net=Net;window.D3={scale:(p,h,W,L)=>{const room=p?W/2-14:(W-24-L)/2;if(V===1)return Math.min(p?.80:.70,(room*2-(p?92:120))/(2.24*h))/(p?.86:1);if(V===2)return Math.min(.68,(room-(p?30:46))/(1.24*h))/(p?.86:1);return Math.min(p?.78:.74,(room*2-(p?92:112))/((p?1.95:2.3)*h))/(p?.86:1)},off:(p,W,h,base,k)=>{if(V===2)return 0;const end=W-(p?16:Math.max(48,(W-1280)/2))-(p?90:100)-(V===1?1.22*k:.98*k+12);return(end-W/2)/h-base}}})();
