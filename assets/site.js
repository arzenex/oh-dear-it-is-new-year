
(()=>{
const preview=false,loops=[]
const deadline=new Date(2027,0,1).getTime()
function modeAt(at){
 if(preview)return 30
 if(at<deadline)return 0
 return at<new Date(2027,0,1,2).getTime()?180:30
}
let duration=modeAt(Date.now())
const phone=matchMedia('(pointer: coarse)').matches||navigator.userAgentData?.mobile===true
const slowSwipe=phone&&((navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4)
const swipeRate=slowSwipe ? .018 : .027
const host=document.getElementById('arrival'),shadow=host.attachShadow({mode:'open'})
shadow.append(document.getElementById('winterScene').content)
let touchPoint=null,perchMix=0,followX=0,followY=0,underwater=false,bed,waterFilter
const handNow=()=>performance.now()
function filterWater(filter,ctx,value){
 if(filter&&ctx)filter.frequency.setTargetAtTime(value?530:19000,ctx.currentTime,value?.18:.11)
}
function releaseHand(){
 touchPoint=null
 if(underwater){underwater=false;filterWater(waterFilter,ac,false);journey.dive(false)}
}
window.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.composedPath().some(n=>n.tagName==='BUTTON'))return
 const lake=done?e.clientY>innerHeight*.78&&e.clientX>innerWidth*.23&&e.clientX<innerWidth*.77:e.clientY>waterY
 const point=touchPoint={x:e.clientX,y:e.clientY,at:handNow(),still:true}
 if(lake)setTimeout(()=>{if(touchPoint===point&&point.still){underwater=true;filterWater(waterFilter,ac,true);journey.dive(true)}},450)
},{capture:true})
window.addEventListener('pointermove',e=>{
 if(!touchPoint)return
 if(Math.hypot(touchPoint.x-e.clientX,touchPoint.y-e.clientY)>13)touchPoint.still=false
 touchPoint.x=e.clientX;touchPoint.y=e.clientY
},{capture:true})
for(const name of ['pointerup','pointercancel','blur','pagehide'])window.addEventListener(name,releaseHand,true)
const journey=(()=>{
let ready=false,running=false,shared=null
const addEventListener=(key,fn,opts)=>window.addEventListener(key,event=>{if(ready||key==='resize')fn(event)},opts)

const $=id=>document.getElementById(id),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const sky=$('sky'),fx=$('fx'),sc=sky.getContext('2d'),fc=fx.getContext('2d');
let W,H,S,vx,vy,yH,pv=[0,0];
// seeded random
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
// colour helpers
const hx=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
function ramp(k,p){let i=0;while(i<k.length-2&&p>k[i+1][0])i++;const a=k[i],b=k[i+1],t=cl((p-a[0])/(b[0]-a[0]));return a[1].map((v,j)=>v+(b[1][j]-v)*t)}
const K=a=>a.map(([p,c])=>[p,typeof c=='string'?hx(c):c]);
const TOP=K([[0,'#02071b'],[.45,'#050920'],[.62,'#1a1f4f'],[.76,'#3b3f7f'],[.88,'#6b8fd0'],[1,'#5aa6e8']]);
const BOT=K([[0,'#294674'],[.45,'#413b70'],[.62,'#4a3a73'],[.76,'#e0788a'],[.88,'#ffb36b'],[1,'#ffe2a8']]);
const TINT=K([[0,[3,5,18,.8]],[.5,[3,5,18,.8]],[.68,[50,45,105,.5]],[.8,[225,110,100,.25]],[.9,[255,175,95,.1]],[1,[255,230,170,0]]]);
const LEAF=K([[0,'#d2762a'],[.15,'#b9501f'],[.32,'#8a3d1c'],[.5,'#f0b4c4'],[.7,'#7fc66b'],[1,'#3f9a4a']]);
const rgb=c=>`rgb(${c.slice(0,3).map(Math.round)})`;
// trees
const land=$('land'),lc=land.getContext('2d'),trees=[]
let valley=null,shimmer=null
function field(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function constellations(t,night,px,py,rot){
 const cs=Math.cos(rot),sn=Math.sin(rot),dots=SKL.slice(0,25).map(s=>[px+s.x*cs-s.y*sn,py+s.x*sn+s.y*cs])
 mapStars=SKL.map((s,i)=>[px+s.x*cs-s.y*sn,py+s.x*sn+s.y*cs,i]);const links=[[17,18,19,20,17],[20,21,22,24],[0,2,1,5,4,3,0],[3,6],[5,7],[4,9,8]]
 sc.save();sc.lineWidth=.75;sc.globalCompositeOperation='lighter'
 links.forEach((ids,j)=>{
  sc.globalAlpha=night*(.19+.075*Math.sin(t/2400+j*.22))
  sc.strokeStyle='#b9dbff';sc.beginPath()
  for(let k=1;k<ids.length;k++){
   const [x,y]=dots[ids[k-1]],[X,Y]=dots[ids[k]],f=Math.min(.36,4/Math.hypot(X-x,Y-y))
   sc.moveTo(x+(X-x)*f,y+(Y-y)*f);sc.lineTo(X-(X-x)*f,Y-(Y-y)*f)
  }sc.stroke()
 })
 dots.forEach(([x,y],i)=>{
  const s=SKL[i];if(s.r<1.42)return
  const u=.74+.22*Math.sin(t*.0012+i*4.7),r=s.r*7
  const a=sc.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,s.c);a.addColorStop(.24,'#89c0ff52');a.addColorStop(1,'#7bbfff00')
  sc.fillStyle=a;sc.globalAlpha=u*night*.82;sc.fillRect(x-r,y-r,r*2,r*2)
  if(s.r>1.83){sc.globalAlpha=night*u*.62;sc.fillStyle='#fff9df';sc.fillRect(x-.38,y-r*.54,.76,r*1.08);sc.fillRect(x-r*.37,y-.4,r*.74,.8)}
 })
 sc.restore()
}
function sceneLayers(day){
 const rand=field(461),D=Math.min(1.75,devicePixelRatio||1),L=H*.756
 function sheet(){const c=document.createElement('canvas');c.width=Math.round(W*D);c.height=Math.round(H*D);let a=c.getContext('2d');a.scale(D,D);return [c,a]}
 let [far,a]=sheet(),[front,b]=sheet()
 function tint(ctx,y,z,top,bottom){let grad=ctx.createLinearGradient(0,y,0,z);grad.addColorStop(0,top);grad.addColorStop(1,bottom);return grad}
 function fir(ctx,x,y,h,col,detail){
 ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y-h);ctx.lineTo(x+h*.012,y);ctx.lineTo(x-h*.012,y);ctx.fill()
 let lean=(rand()-.5)*h*.058
 for(let j=0;j<detail;j++){
 let u=.045+.87*j/detail,side=j%2?1:-1,xx=x+lean*(1-u),yy=y-h*(1-u),l=h*(.013+u*.164)*(.52+.53*rand())
 ctx.beginPath();ctx.moveTo(xx,yy-h*.055)
 for(let i=1;i<8;i++){let q=i/7;ctx.lineTo(xx+side*l*q,yy+l*(.58*q-.14*q*q+rand()*.22))}
 for(let i=7;i>0;i--)ctx.lineTo(xx+side*l*i/7,yy+l*(.62+rand()*.31))
 ctx.lineTo(xx-side*h*.013,yy+h*.055);ctx.fill()
 }}
 const shades=day?['#ae8790','#837b8a','#535f71','#334858']:['#455584','#303f67','#1a3151','#10263b']
 for(let k=0;k<4;k++){
 const narrow=ease(cl((1.05-W/H)/.57)),heights=[],base=L-H*(.132-k*.04),amp=H*(.115-k*.018)*(1-narrow*.49)
 const wide=[.5,1.04,.68,.33,.64,.43,.74,.88,.54,.72,1.06,.64,.83];let steps=[.85,.66,1.08,.4,.88,.36,.05,.49,.21,1,.67,1.18,.69]
 let rough=0
 for(let x=0;x<=W+2;x++){
 let u=x/W,v=Math.min(11.99,u*12),i=Math.floor(v),z=v-i
 rough=.89*rough+(rand()-.5)*1.9
 let edge=k===0?steps[i]*(1-z)+steps[i+1]*z:Math.abs(2*u-1)*1.38+.19*Math.sin(u*13+4*k)+.11*Math.cos(u*27+k)
  
 const ridgeLine=k===0?wide[i]*(1-z)+wide[i+1]*z:.46+.18*Math.cos(u*5.3+k*.9)+.13*Math.sin(u*12+k*2)+.075*Math.sin(u*22+4*k)
 edge+=(ridgeLine-edge)*narrow
 heights.push(base-amp*(edge+.024*Math.sin(u*98)+.015*Math.cos(u*199))+rough*(1-.43*narrow))
 }
 a.fillStyle=tint(a,base-amp,base+20,shades[k],k===3?shades[k]:day?'#e9b992':'#57648a')
 a.beginPath();a.moveTo(0,L);heights.forEach((y,x)=>a.lineTo(x,y));a.lineTo(W,L);a.fill()
 if(!k){
  a.save();a.clip()
  for(let x=0;x<W;x+=2){
   const y=heights[x],h=Math.max(0,(base-y)*(.19+rand()*.47))*(day?.23:1.22)
   a.fillStyle=day?'#fff0cd15':'#daeaffc4';a.beginPath();a.moveTo(x,y);a.lineTo(x+4,heights[x+2]);a.lineTo(x+(x<W*.5?1:-1)*h*.46,y+h);a.fill()
  }a.restore()
 }
 if(k>1)for(let x=0;x<W;x+=1+Math.floor(rand()*3))fir(a,x,heights[x]+3,H*(.004+rand()**2*(k===3?.032:.014)),shades[k],9)
 }
 let ground=day?'#172f36':'#06111f'
 b.fillStyle=tint(b,H*.89,H,day?'#405451':'#102636',ground)
 b.beginPath();b.moveTo(0,H)
 for(let i=0;i<=W;i+=2){let x=i/W;b.lineTo(i,H*(.947-.086*(2*x-1)**2+.008*Math.sin(x*16))+rand()*1.7)}
 b.lineTo(W,H);b.fill()
 for(let side of [0,1]){
 for(let j=0;j<18;j++){
 let u=rand()*.22,x=W*(side?1-u:u),y=H*(.887+.30*u),h=Math.min(W,H)*(.04+.21*rand())*(1-u*3.6)
 fir(b,x,y,h,day?'#274044':'#0a1a2b',22)
 }
 for(let [u,h] of [[.174,.192],[.09,.32],[.018,.46]]){
 const x=W*(side?1-u:u),y=H*(.92+u*.28)
 fir(b,x,y,Math.min(W,H*.63)*h*(side?.88:1),ground,88)
 }}
 for(let i=0;i<700;i++){
 let x=rand()*W,y=H*(.95-.084*(2*x/W-1)**2+rand()*.07),l=(.004+.026*rand())*H
 b.strokeStyle=day?(i%3?'#203737':'#a89a62'):'#091a29';b.lineWidth=.7;b.beginPath();b.moveTo(x,y);b.quadraticCurveTo(x,y-l*.6,x-l*.32,y-l);b.stroke()
 }
 gorge(a,day,L);return {far,front}
}
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
let grove=null,tips=[],lastLeaf=0,leafClock=0
function breeze(t,x){
 if(quiet)return 0
 const u=t*.001-x/W*.96,front=GU.on?Math.exp(-Math.pow(((t-GU.t0)*.001-.45-x/W*1.22)/.54,2)):0
 const age=(t-rustle[x<W/2?0:1])/1000
 return 2.7*Math.sin(age*16)*Math.exp(-age*2.25)+.36+.28*Math.sin(u*1.32)+.13*Math.sin(u*3.1)+.85*Math.pow(.5+.5*Math.sin(u*.88),5)+front*1.52
}
function prepareGrove(){
 const random=field(3081),unit=Math.min(W,H*.62),branches=[],buds=[],sprites=[]
 function branch(x,y,len,angle,width,k){
  const nx=x+Math.sin(angle)*len,ny=y-Math.cos(angle)*len,cx=(x+nx)*.5+(random()-.5)*len*.4,cy=(y+ny)*.5
  branches.push({x,y,nx,ny,cx,cy,width})
  if(k<3)buds.push({x:nx,y:ny,a:random()*6.28,key:random(),size:unit*(.062+random()*.087),idx:Math.floor(random()*4)})
  if(k===0)return
  branch(nx,ny,len*(.68+.13*random()),angle*.86+(random()-.5)*.87,width*.69,k-1)
  const sign=random()<.5?-1:1
  branch(nx,ny,len*(.49+.25*random()),angle*.82+sign*(.47+.57*random()),width*.62,k-1)
  if(k>2)branch((nx+cx)*.5,(ny+cy)*.5,len*.57,angle*.9-sign*(.35+random()*.8),width*.49,k-1)
 }
 for(let side of [1,-1]){
 const x=side>0?W*.055:W*.962,y=H*.938,h=unit*(side>0?.154:.139)
 branch(x,y,h,side*.19,unit*.031,5)
 branch(x+side*h*.09,y-h*.55,h*.81,side*.78,unit*.014,4)
 branch(x+side*unit*.14,y+unit*.014,h*.51,side*.3,unit*.009,3)
 }
 const colors=[['#341d29','#713624','#b8632c','#ffc67b'],['#834e64','#d18c98','#f4c2c5','#fff5e9'],['#102e2a','#225449','#527846','#b1bc68'],['#122331','#233948','#3a4c58','#687175']]
 for(let j=0;j<4;j++){
 const group=[]
 for(let palette of colors){
 const cv=document.createElement('canvas');cv.width=cv.height=112;const a=cv.getContext('2d')
 for(let i=0;i<156;i++){
 const a0=random()*6.283,rad=Math.sqrt(random())*(34+7*Math.sin(5*a0+j)),x=56+Math.cos(a0)*rad,y=57+Math.sin(a0)*rad*.8+4*Math.sin(x*.15+j),z=2+random()*5.3
 const c=Math.max(0,Math.min(3,Math.floor(random()*1.65+(86-y)*.037)))
 a.globalAlpha=.81+random()*.19;a.fillStyle=palette[c]
 a.save();a.translate(x,y);a.rotate(a0*.47+j)
 if(palette===colors[1]&&i%5===0){
 for(let n=0;n<5;n++){a.rotate(1.257);a.beginPath();a.ellipse(0,z*.57,z*.42,z*.64,0,0,6.29);a.fill()}
 a.fillStyle='#ffe4a7';a.fillRect(-1,-1,2,2)
 }else{
 a.beginPath();a.moveTo(-z,0);a.quadraticCurveTo(-z*.12,-z*.94,z,-z*.18);a.quadraticCurveTo(z*.1,z*.75,-z,0);a.fill()
 if(i%3===0){a.strokeStyle='#ffefbe88';a.lineWidth=.7;a.beginPath();a.moveTo(-z,0);a.lineTo(z*.55,-.14*z);a.stroke()}
 }
 a.restore()
 }
group.push(cv)
 }
 sprites.push(group)
 }
 return {branches,buds,sprites,unit,w:W,h:H}
}
function shore(t,p){
 if(!grove||grove.w!==W||grove.h!==H){grove=prepareGrove();parts=[]}
 const {branches,buds,sprites,unit}=grove,day=ease(cl((p-.49)/.4)),amount=p<.5?1-ease(cl((p-.055)/.354)):ease(cl((p-.49)/.24)),green=ease(cl((p-.72)/.19))
 const left=breeze(t,0),right=breeze(t,W),bark=rgb([18+34*day,25+14*day,38+4*day]),blade=rgb([49+71*day,72+75*day,82+16*day])
 const bend=(x,y)=>unit*.023*(x<W/2?left:right)*Math.pow(Math.max(0,(H*.94-y)/unit),1.45)*3
 lc.save();lc.lineCap='round';tips=[]
 for(let b of branches){
 let {x,y,nx,ny,cx,cy,width}=b
 x+=bend(x,y);nx+=bend(nx,ny);cx+=bend(cx,cy)
 if(width>1.8){
 const dx=nx-x,dy=ny-y,len=Math.max(.1,Math.hypot(dx,dy)),rx=-dy/len*width*.59,ry=dx/len*width*.59
 lc.fillStyle=bark;lc.beginPath();lc.moveTo(x+rx,y+ry);lc.quadraticCurveTo(cx+rx*.78,cy+ry*.78,nx+rx*.52,ny+ry*.52);lc.lineTo(nx-rx*.52,ny-ry*.52);lc.quadraticCurveTo(cx-rx*.78,cy-ry*.78,x-rx,y-ry);lc.fill()
 }
 lc.strokeStyle=bark;lc.lineWidth=Math.max(.5,width*.64)
 lc.beginPath();lc.moveTo(x,y);lc.quadraticCurveTo(cx,cy,nx,ny);lc.stroke()
 if(width>1.65){let edge=x<W/2?1:-1;lc.lineWidth=width*.19;lc.strokeStyle='rgba(239,179,123,'+(.13+.32*day)+')';lc.beginPath();lc.moveTo(x+edge*width*.34,y);lc.quadraticCurveTo(cx+edge*width*.31,cy,nx,ny);lc.stroke()}
 }
 for(let b of buds){
 let coverage=cl((amount-b.key*.78)/.22)
 if(!coverage)continue
 let x=b.x+bend(b.x,b.y)+Math.sin(t*.003+b.a)*unit*.004*left,y=b.y+Math.cos(t*.002+b.a)*unit*.003*right,z=b.size*(.44+.56*coverage)
 let group=sprites[b.idx]
 lc.globalAlpha=coverage*.88;lc.drawImage(group[p<.5?0:1],x-z/2,y-z/2,z,z)
 if(green){lc.globalAlpha=green*coverage;lc.drawImage(group[2],x-z/2,y-z/2,z,z)}
 if(day<1){lc.globalAlpha=coverage*(1-day)*.64;lc.drawImage(group[3],x-z/2,y-z/2,z,z)}
 if(x>0&&x<W&&coverage>.43)tips.push([x,y])
 }
 const rand=field(818)
 for(let j=0;j<170;j++){
 let u=rand(),x=W*u,y=H*(.971-.084*(2*u-1)**2+rand()*.063),z=unit*(.013+.056*rand()),dx=z*(.2*Math.sin(j)+.29*breeze(t,x)),q=rand()
 lc.globalAlpha=.86;lc.strokeStyle=blade;lc.lineWidth=.8;lc.beginPath();lc.moveTo(x,y);lc.quadraticCurveTo(x,y-z*.7,x+dx,y-z);lc.stroke()
 if(j%4===0&&day>.02&&ray>0){
 lc.globalAlpha=day*ray;lc.fillStyle=['#ffe5b6','#fff4ed','#f4abb2','#eee1fc'][j%7%4]
 for(let i=0;i<5;i++){let a=i*1.257+q,r=unit*(.0027+.0024*q);lc.beginPath();lc.ellipse(x+dx+Math.cos(a)*r,y-z+Math.sin(a)*r,r,r*.57,a,0,6.29);lc.fill()}
 lc.fillStyle='#efb44a';lc.beginPath();lc.arc(x+dx,y-z,unit*.0025,0,6.29);lc.fill()
 }}
 for(let i=0;i<19&&!quiet&&day<1;i++){
 let x=W*rand()+12*Math.sin(t*.0008+i),y=H*(.778+.168*rand())+9*Math.cos(t*.001+i),radius=3+rand()*5
 let glow=lc.createRadialGradient(x,y,0,x,y,radius);glow.addColorStop(0,'#fffeb8');glow.addColorStop(.22,'#ffe97999');glow.addColorStop(1,'#ffcf3300')
 lc.globalAlpha=(1-day)*(.5+.5*Math.sin(i*14+t*.002))**2;lc.fillStyle=glow;lc.fillRect(x-radius,y-radius,2*radius,2*radius)
 }
 lc.restore()
}
function driftLeaves(t,p){
 const dt=Math.min(.05,Math.max(0,(t-leafClock)*.001)),U=Math.min(W,H*.62);leafClock=t
 if(quiet)return
 const wind=breeze(t,0)
 if(tips.length&&parts.length<58&&t-lastLeaf>330/(1+wind*2)){
 lastLeaf=t
 const tip=tips[Math.floor(R()*tips.length)],spring=p>.47,flower=spring&&R()<(p<.88?.8:.45),near=R()
 let palette=p<.47?['#eca351','#d98245','#ffcc7a']:flower?['#fff4ec','#ffcadc','#ffded5']:['#a4b860','#d7db87','#bfd87c']
 parts.push({x:tip[0],y:tip[1],a:R()*6.28,z:near,flower,color:palette[Math.floor(R()*3)],age:0,v:R()*.4})
 }
 parts=parts.filter(q=>{
 q.age+=dt
 const w=breeze(t,q.x),phase=q.age*3+q.a
 if(q.hit){
 const u=(t-q.hit)/1000;if(u>1.65)return false
 fc.save();fc.globalAlpha=.48*(1-u/1.65);fc.strokeStyle='#fff7dd';fc.lineWidth=.8;fc.beginPath();fc.ellipse(q.x,q.y,1+u*U*.059,.4+u*U*.013,0,0,Math.PI*2);fc.stroke();fc.restore()
 q.x+=dt*6*w
 }else{
 q.x+=dt*U*(.067+.114*w+.04*Math.cos(phase))*(.65+q.z)
 q.y+=dt*U*(.059+q.v*.16+.052*Math.cos(phase)-.105*w*Math.exp(-q.age*1.16)-.025*w)
 if(q.y>H*(.785+.122*q.v*2.5)&&q.x>W*.2&&q.x<W*.8&&q.y<H*.93)q.hit=t
 }
 if(q.x>W+15||q.y>H+10||q.age>10)return false
 const z=U*(.005+.008*q.z)
 fc.save();fc.globalAlpha=.86*cl(q.age*3)*cl(10-q.age)*(q.hit?cl(1-(t-q.hit)/1650):1)
 fc.translate(q.x,q.y);fc.rotate(q.hit ? .12:q.a+q.age*1.7+Math.sin(phase)*.8);fc.scale(1,q.hit ? .32:.25+.75*Math.abs(Math.cos(phase)))
 fc.fillStyle=q.color;fc.beginPath();fc.moveTo(-z,0);fc.bezierCurveTo(-z*.3,-z*.73,z*.94,-z*.89,z,0);fc.bezierCurveTo(z*.49,z*.51,-z*.23,z*.9,-z,0);fc.fill()
 if(!q.flower){fc.strokeStyle='#fff8cc99';fc.lineWidth=.48;fc.beginPath();fc.moveTo(-z*1.24,0);fc.lineTo(z*.8,0);fc.stroke()}
 fc.restore();return true
 })
}
function mountainLake(t,p,mx,ma,su){
 const D=Math.min(devicePixelRatio||1,1.75),L=H*.756
 if(!valley||valley.w!==W||valley.h!==H){
 land.width=Math.round(W*D);land.height=Math.round(H*D);lc.setTransform(D,0,0,D,0,0)
 valley={w:W,h:H,n:sceneLayers(false),d:sceneLayers(true)}
 shimmer=document.createElement('canvas');shimmer.width=Math.ceil(W);shimmer.height=Math.ceil(H)
 }
 const light=ease(cl((p-.59)/.41))*(.42+.58*ray),s=shimmer.getContext('2d')
 lc.clearRect(0,0,W,H)
 function paint(key){lc.save();let v=key==='front'?15:6
 lc.translate(tiltX*v,v*.43*tiltY)
 lc.translate(W/2,H*.756);lc.scale(1+2*v/W,1+v*.52/H);lc.translate(-W/2,-H*.756)
 lc.globalAlpha=1;lc.drawImage(valley.n[key],0,0,W,H);lc.globalAlpha=light;lc.drawImage(valley.d[key],0,0,W,H);lc.restore()}
 paint('far');falls(t,light,L);s.drawImage(sky,0,0,W,H);s.drawImage(land,0,0,W,H)
 const g=lc.createLinearGradient(0,L,0,H);g.addColorStop(0,rgb(ramp(BOT,p)));g.addColorStop(1,rgb([11+53*light,27+58*light,52+52*light]));lc.fillStyle=g;lc.fillRect(0,L,W,H-L)
 for(let i=0;i<H-L;i+=1.5){
 let q=i/(H-L),dx=(.8+q*7)*Math.sin(i*1.74+t*.0019)*Math.cos(i*.17-t*.0012)
 lc.globalAlpha=.81-q*.54
 for(let w of ripples){const age=(t-w.t)*.001,dist=(L+i-w.y)-age*Math.min(W,H)*.046
 if(Math.abs(dist)<25)dx+=Math.sin(dist*.52)*Math.exp(-Math.abs(dist)*.093-age)*8}
 lc.drawImage(shimmer,0,L-2-i*1.77,W,2,dx,L+i,W,1.72)
 }
 let rand=field(707)
 for(let i=0;i<430;i++){
 let u=rand(),x=(su>.05?W*.5:mx)+(rand()+rand()-1)*W*(.08+.31*u),y=L+H*.19*u
 lc.globalAlpha=(su>.05?su:ma)*(.08+.38*rand())*(.55+.45*Math.sin(t*.002+rand()*31));lc.fillStyle=su>.05?'#fff1ad':'#e4f6ff'
 lc.fillRect(x+3*Math.cos(y*2+t*.001),y,1+rand()*(4+u*12),.74)
 }
 lc.globalAlpha=1;poolRipples(t,L);ripples=ripples.filter(w=>t-w.t<2000);lakeLife(t,p);paint('front');lc.save();lc.translate(tiltX*14,tiltY*6);shore(t,p);lc.restore()
}
function chooseMemories(count){
 const pool=Array.from({length:count},(_,i)=>i)
 for(let i=pool.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[pool[i],pool[j]]=[pool[j],pool[i]]
 }
 return pool.slice(0,4)
}
const customPhotos=JSON.parse($('photoBank').textContent)
const chosen=chooseMemories(customPhotos.length||9)
const MM=chosen.map(id=>{
 const el=document.createElement('div')
 el.className='mm';el.style.opacity=0;el.style.backgroundSize='cover';el.style.backgroundPosition='center'
 $('mem').appendChild(el)
 return {el,id}
})
function loadMemories(){
 if(customPhotos.length){
  MM.forEach(item=>{
 const src=customPhotos[item.id],img=item.img=new Image()
 img.decoding='async';img.src=src
 item.el.style.backgroundImage='url("'+src+'")'
 if(img.decode)img.decode().catch(()=>{})
 })
  return
 }
 const img=$('atlas')
 if(!img.naturalWidth)return
 MM.forEach(({el,id})=>{
 const w=img.naturalWidth/3,h=img.naturalHeight/3,c=document.createElement('canvas')
 c.width=Math.floor(w)-8;c.height=Math.floor(h)-8
 c.getContext('2d').drawImage(img,(id%3)*w+4,Math.floor(id/3)*h+4,c.width,c.height,0,0,c.width,c.height)
 el.style.backgroundImage='url('+c.toDataURL('image/jpeg',.94)+')'
 })
}
let warmed=false
function warmPhotos(){
 if(warmed)return
 warmed=true
 loadMemories()
}
const MS={i:-1}
const captions=["तीन मुस्कानें गिनी थीं, फिर आस्तीन का फूल भी हँस पड़ा।","लाल कंबल के पीछे से झाँकती वो नन्ही सी मुस्कान देखी?","बीच में ज़रा सी जगह थी, एक मुस्कान और समा गई।","इतनी हँसी आई कि आँखें बंद हो गईं। यही वाली फ़ोटो रखना।","दो मुस्कानें, एक पाउट और कंधे पर नन्हा सा हाथ।","पाँचों फ़्रेम में आ गए। अब ज़रा मेरा नीला बो भी देखो!","पेड़ की छाँव में तय हुआ था, आज दोनों सीरियस रहेंगे। एक से नहीं हुआ।","दीवार पर दो तस्वीरें हैं। तीसरी के लिए ये वाली कैसी रहेगी?","तुम्हारा सुनहरा हार, वो झुमका और पर्दों से छनती हुई धूप।"]
const reflection=document.createElement('canvas')
reflection.width=300;reflection.height=100
reflection.style.cssText='position:absolute;top:76%;width:min(62vw,420px);height:15%;transform:translateX(-50%);mix-blend-mode:screen;mask-image:radial-gradient(ellipse,#000 10%,transparent 70%);pointer-events:none'
$('mem').append(reflection)
const mirror=reflection.getContext('2d')
let memoryStart=0,photoGuide=null,glimmer=0
function reflectPhoto(item,t,side,opacity){
 if(!item.img){item.img=new Image();item.img.src=item.el.style.backgroundImage.slice(4,-1).replace(/^["']|["']$/g,'')}
 if(!item.img.naturalWidth)return
 if(!item.thumb){
   const image=item.img,n=Math.min(image.naturalWidth,image.naturalHeight)
   item.thumb=document.createElement('canvas');item.thumb.width=item.thumb.height=300
   item.thumb.getContext('2d').drawImage(image,(image.naturalWidth-n)/2,(image.naturalHeight-n)/2,n,n,0,0,300,300)
 }
 const im=item.thumb
 reflection.style.left=(50+side*11)+'%'
 reflection.style.opacity=String(opacity*.24)
 const n=300
 mirror.clearRect(0,0,300,100)
 for(let y=0;y<100;y+=2){
  const shift=6*Math.sin(y*.5+t*.002)+3*Math.cos(y*2-t*.003)
  mirror.drawImage(im,0,n*(.98-y*.0098),n,n*.019,shift-4,y,308,2)
 }
}
function memTick(t,p){
 const q=(p-.03)/.63*MM.length,idx=Math.floor(q),phase=q-idx
 if(idx!==MS.i){
 reflection.style.opacity='0';memoryStart=t
 if(idx>=0&&idx<MM.length&&MS.i>=0&&MS.i<MM.length&&!quiet){
  const d=idx%2?-1:1
  MT.push({x:W*(d>0?.04:.96),y:H*.115,t,d:860,vx:d*W*.82,vy:H*.21,L:1.3})
 }
 if(MS.i>=0&&MS.i<MM.length&&idx>MS.i)zip(1)
 MM.forEach(m=>{m.el.style.opacity='0';m.el.style.visibility='hidden'})
 MS.i=idx
 }
 if(idx<0||idx>=MM.length){photoGuide=null;return}
 const s=MM[idx].el.style,enter=ease(cl((phase-.095)/.17)),exit=ease(cl((phase-.78)/.22)),k=1-enter+exit
 const side=idx%2===0?1:-1
 s.visibility='visible';s.left=(50+side*Math.min(14,H/W*10))+'%';s.top='38%'
 s.opacity=(.61*enter*(1-exit)).toFixed(3)
 reflectPhoto(MM[idx],t,side,+s.opacity)
 photoGuide={x:W*(.5+side*.13),y:H*.33,phase}
 if(!quiet&&phase<.37){
   fc.save();fc.globalAlpha=Math.sin(phase/.37*Math.PI)
   const a=cl(phase/.16),x=photoGuide.x-side*W*.33*(1-a),y=photoGuide.y-H*.13*(1-a)
   if(!returnToLeaves)wings(x,y,10,'#ffdc91',t*.014,.38*side)
   gleam(fc,x,y,34,'#ffe6a978')
   for(let i=0;i<16;i++)gleam(fc,x+Math.sin(i*7)*a*49,y+Math.cos(i*4)*a*29,2,'#fff4c2')
   fc.restore()
 }
 s.filter='contrast(.76) saturate(.69) brightness(.95) blur('+(.55+k*5)+'px)'
 s.transform='translate(-50%,-50%) translate('+(W*(exit+enter-1)*.28)+'px,'+(-k*17+Math.sin(t*.0011)*3)+'px) rotate('+(side*.65+Math.sin(t*.00076)*.65)+'deg) scale('+(1-k*.19+.032*Math.sin(t*.00067))+') perspective(680px) rotateY('+(tiltX*1.4)+'deg) rotateX('+(-tiltY*1.4)+'deg)'
}

const FM={on:0,done:0,show:0,B:[],S:[],t0:0,tw:0,G:[]};
function bd(x,y,w,fl){fc.beginPath();fc.moveTo(x,y-w*.12);fc.quadraticCurveTo(x-w*.55,y-w*.5-fl*w*.35,x-w,y+fl*w*.6);fc.quadraticCurveTo(x-w*.5,y-w*.15-fl*w*.25,x,y+w*.14);fc.quadraticCurveTo(x+w*.5,y-w*.15-fl*w*.25,x+w,y+fl*w*.6);fc.quadraticCurveTo(x+w*.55,y-w*.5-fl*w*.35,x,y-w*.12);fc.fill()}
const sm=e=>e*e*e*(e*(e*6-15)+10),cub=(a,s)=>{const m=1-s;return[0,1].map(i=>m*m*m*a[0][i]+3*m*m*s*a[1][i]+3*m*s*s*a[2][i]+s*s*s*a[3][i])};
function formStart(t){const sr=Math.min(W,H)*.085,top=yH-H*.3+sr+8,bot=yH-47*S-8,hA=Math.max(60,bot-top),fs=Math.min(hA*.9/.73,W*.33),cyT=(top+bot)/2,gap=Math.max(2.4,fs/30),hh=Math.ceil(fs*1.25),o=document.createElement('canvas');o.width=W;o.height=hh;const c=o.getContext('2d');c.font=`900 ${fs}px "Arial Black",Impact,Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';c.fillText('2027',W/2,hh/2);
 const d=c.getImageData(0,0,W,hh).data,P=[];for(let y=0;y<hh;y+=gap)for(let x=0;x<W;x+=gap){const px=Math.min(W-1,x+R()*gap),py=Math.min(hh-1,y+R()*gap);if(d[((py|0)*W+(px|0))*4+3]>128)P.push([px,py+cyT-hh/2])}
 while(P.length>2200)P.splice(R()*P.length|0,1);
 const gy=Math.max(H*.12,cyT-H*.08),CL=['#8a5a2b','#b07a3a','#6b4a2e','#c48a3c'];FM.G=[[-70,gy+H*.05],[W*.3,gy-H*.09],[W*.62,gy+H*.07],[W*1.0,gy-H*.02]];
 FM.B=P.map(q=>({tx:q[0],ty:q[1],dl:q[0]/W*2.4+R()*.7,du:2.6+R()*1.2,lane:(R()-.5)*60,w:.45+R()*.55,ph:R()*9,wd:q[0]/W*.9+R()*.3,up:R(),c:CL[R()*4|0],al:.65+R()*.35}));
 FM.tw=Math.max(...FM.B.map(b=>b.dl+b.du))+2.5;FM.t0=t;FM.on=1;FM.show=0;FM.xg=0;gust(t)}
function form(t,p){if(p<.86){FM.on=0;FM.done=0;FM.show=0;GU.on=0;return}if(!FM.on&&!FM.done&&p>.99&&dawnAt!==null&&t-dawnAt>=9000){FM.done=1;formStart(t)}if(!FM.on)return;
 const T=(t-FM.t0)/1000,fa=cl((p-.86)/.05),Wt=T-FM.tw;if(Wt>3.4){FM.on=0;return}if(T>1.2)FM.show=1;if(Wt>0&&!FM.xg){FM.xg=1;gust(t)}
 FM.B.forEach(b=>{if(T<b.dl)return;const e=cl((T-b.dl)/b.du);let x,y,a=b.al*fa;
  if(e<1){const g=cub(FM.G,e),k=sm(cl((e-.4)/.6)),sw=1-k;x=sw*(g[0]+Math.sin(T*3+b.ph)*10)+k*b.tx;y=sw*(g[1]+b.lane+Math.sin(e*12+b.ph)*14)+k*b.ty;a*=Math.min(1,e*6)}
  else{x=b.tx+Math.sin(T*1.3+b.ph)*1.1;y=b.ty+Math.cos(T*1.7+b.ph)*1.1;a*=.8+.2*Math.sin(T*3+b.ph)}
  if(Wt>0){const q=cl((Wt-b.wd)/1.8);if(q>0){x+=q*q*W*(.9+b.up)+Math.sin(q*8+b.ph)*10*q;y+=Math.sin(q*6+b.ph)*18*q-q*q*H*.1*b.up;a*=1-Math.pow(q,1.4)}}
   if(FM.scatter&&t-FM.scatter<2200){
 const u=cl((t-FM.scatter)/2200),spread=Math.sin(Math.PI*u)*Math.min(W,H)*.34
 x+=spread*Math.sin(b.ph*19);y+=spread*Math.cos(b.ph*27)
 }
 fc.globalAlpha=Math.max(0,a);fc.fillStyle=b.c;fc.fillRect(x-b.w,y-b.w,b.w*2,b.w*2)});fc.globalAlpha=1}
const CREDIT={by:'Kamla bahan 🌸',to:'Ramu Kaka ✨'};
const STG=[["Happy New Year","इस साल तुम्हारी आँखों में वही चमक रहे, जो अपनी मनपसंद बात बताते वक़्त आती है।"],["A little time of your own","तुम्हें इतनी फ़ुरसत मिले कि कभी सुबह की धूप में बैठकर अपनी पसंद की किताब फिर से पढ़ सको।"],["May life surprise you","किसी आम-सी दोपहर में अचानक वो ख़बर मिले, जिसका तुम्हें कब से इंतज़ार है।"],["A year to call your own","जब साल ढले और तुम पलटकर देखो, तो मुस्कुराकर कह सको, “हाँ, ये साल मेरा था।”"],['Made for '+CREDIT.to,'Made by '+CREDIT.by]];
// Keep the three lines of each memory together and pair each wish with its heading.
const moonNotes=[
 $('secret').innerHTML,
 'चाँद ने तुम्हारे लिए<br>थोड़ी सी चाँदनी बचाकर रखी है।',
 'आज की रात तुम्हारे तकिए पर<br>कोई प्यारा सा ख़्वाब उतर आए।',
 'जो बात तुमने सिर्फ़ चाँद से कही थी,<br>काश इस साल वो सच हो जाए।',
 'तुम्हारी खिड़की तक आते-आते<br>ये रात थोड़ी और नरम हो जाए।'
]
const memoryLines=[
 ['m1','m2','m3'].map(id=>$(id).innerHTML),
 ['तस्वीरें तो चुप रहती हैं…','फिर भी इन्हें देखते ही<br>वो हँसी सुनाई देती है।','इस साल तुम्हारी हँसी के<br>और भी बहाने हों।'],
 ['उस दिन कहाँ पता था…','एक मामूली सी दोपहर<br>इतनी याद आएगी।','ऐसी कितनी ही दोपहरें<br>अभी तुम्हारा इंतज़ार कर रही हैं।'],
 ['कभी किसी पुराने गाने से…','एक पूरा मौसम<br>लौट आता है।','इस साल भी कोई धुन<br>तुम्हारा पसंदीदा पल सँभाल ले।'],
 ['इन तस्वीरों में ज़रा देखो…','कुछ मुस्कानें आज भी<br>वैसी की वैसी हैं।','वक़्त गुज़रता रहे,<br>तुम यूँ ही खुलकर मुस्कुराते रहो।']
]
const wishSets=[
 [STG[0],
 ['Hello, 2027','साल की पहली धूप तुम्हारे चेहरे पर पड़े और तुम्हें आज की सुबह बहुत दिनों तक याद रहे।'],
 ['A bright beginning','नए साल में तुम्हें फिर से कोई ऐसी चीज़ मिले, जिसे सीखने की ख़ुशी में तुम वक़्त भूल जाओ।'],
 ['The year ahead','इस साल तुम्हारे कैलेंडर में ऐसी कई तारीख़ें हों जिन्हें तुम दिल बनाकर घेर लेना चाहो।'],
 ['To a new year','ये साल तुम्हारे लिए उन दिनों जैसा हो, जब सुबह आँख खुलते ही उठने की जल्दी होती थी।']],
 [STG[1],
 ['Slow mornings','कुछ सुबहें ऐसी मिलें जब चाय भी गरम रहे और कहीं पहुँचने की जल्दी भी न हो।'],
 ['Just for you','जिस शौक़ को तुमने कभी फ़ुरसत के लिए रख छोड़ा था, इस बार उसकी बारी भी आए।'],
 ['Room to breathe','कभी शाम को सारे काम समेटकर तुम्हें लगे कि अभी तो पूरा आसमान देखना बाक़ी है।'],
 ['An easy Sunday','कभी बारिश की आवाज़ पर नींद खुले और याद आए कि आज तो छुट्टी है।']],
 [STG[2],
 ['A little magic','जिस जगह की तस्वीर तुमने बरसों से सँभाल रखी है, इस साल वहाँ तुम्हारी भी एक तस्वीर हो।'],
 ['Good news','एक दिन तुम्हारे फ़ोन पर वो नाम चमके, जिससे बात करने को तुम्हारा मन था।'],
 ['A quiet victory','जो काम आज मुश्किल लगता है, एक दिन उसे पूरा करके तुम ख़ुद अपनी पीठ थपथपाओ।'],
 ['Around the corner','किसी अनजान शहर में तुम्हें एक ऐसी गली मिले जहाँ बार-बार लौटने का मन करे।']],
 [STG[3],
 ['What stays with you','दिसंबर में जब तुम पीछे मुड़कर देखो, तो सबसे पहले कोई ख़ूबसूरत दिन याद आए।'],
 ['In your own time','साल के आख़िर में तुम्हें अपने तय किए हुए फ़ासले पर उतना ही नाज़ हो जितना मंज़िल पर।'],
 ['Close to your heart','जब अगली सर्दियाँ आएँ, तुम्हारे पास सुनाने को इतने क़िस्से हों कि रात छोटी पड़ जाए।'],
 ['One last wish','अगले साल इसी चाँद के नीचे तुम कोई पुरानी दुआ याद करके कहो, “ये तो पूरी हो गई।”']]
]
function shuffledDeck(items){
 let remaining=[],last
 return ()=>{
   if(!remaining.length){
     remaining=items.slice()
     for(let i=remaining.length-1;i>0;i--){
       const j=Math.floor(Math.random()*(i+1))
       ;[remaining[i],remaining[j]]=[remaining[j],remaining[i]]
     }
     if(remaining[remaining.length-1]===last){
       const j=Math.floor(Math.random()*(remaining.length-1))
       ;[remaining[j],remaining[remaining.length-1]]=[remaining[remaining.length-1],remaining[j]]
     }
   }
   last=remaining.pop()
   return last
 }
}
const nextMoon=shuffledDeck(moonNotes),nextStory=shuffledDeck(memoryLines),nextWishes=wishSets.slice(1).map(shuffledDeck)
const openingKey='savera.2027.sunrise.'+(preview?'preview':'live')
let openingState=null,openingIndex=0,openingSaved=false
try{openingState=JSON.parse(localStorage.getItem(openingKey))}catch{}
function chooseOpening(){
 openingSaved=false
 const remaining=openingState?.remaining
 if(!Array.isArray(remaining)){openingIndex=0;return}
 const options=remaining.length?remaining:[1,2,3,4].filter(id=>id!==openingState.last)
 openingIndex=options[Math.floor(Math.random()*options.length)]
}
function saveOpening(){
 if(openingSaved)return
 openingSaved=true
 const pool=openingState?.remaining?.length?openingState.remaining:[1,2,3,4]
 openingState={last:openingIndex,remaining:pool.filter(id=>id!==openingIndex)}
 try{localStorage.setItem(openingKey,JSON.stringify(openingState))}catch{}
}
function chooseWords(){
 $('secret').innerHTML=nextMoon()
 nextStory().forEach((line,i)=>$('m'+(i+1)).innerHTML=line)
 chooseOpening()
 STG[0]=wishSets[0][openingIndex]
 nextWishes.forEach((pick,i)=>{STG[i+1]=pick()})
 $('fin').querySelector('h1').textContent=STG[0][0]
 $('fin').querySelector('p').textContent=STG[0][1]
}
chooseWords()
const TX={shown:-1,busy:0,auto:0,next:0},GU={on:0,t0:0,S:[]};
const spl=s=>{let i=0;return s.split(' ').map(w=>`<span class="w">${[...w].map(c=>`<span style="--i:${i++}">${c}</span>`).join('')}</span>`).join(' ')},spw=s=>s.split(' ').map((w,i)=>`<span class="pw" style="--i:${i}">${w}</span>`).join(' ');
let signatures=[],windStart=0,blowAway=false
const ink={
 M:[33,'M0 21 Q6 18 12 2 L5 26 Q17 4 21 2 L15 25 Q24 9 31 2 C28 12 19 35 33 21'],
 d:[18,'M0 21 C2 14 10 11 12 16 C4 32 -3 24 4 17 Q8 12 12 16 L18 2 C15 12 6 34 18 21'],
 e:[13,'M0 21 C15 17 8 9 2 17 C-2 24 4 29 13 21'],
 f:[14,'M0 21 C14 12 16 -7 10 4 C7 10 1 35 4 35 Q10 32 6 21 Q8 23 14 21 M2 15 L14 14'],
 o:[15,'M0 21 C3 11 13 11 10 19 C7 28 -2 27 2 18 Q4 14 8 14 Q8 21 15 18'],
 r:[14,'M0 18 Q5 14 5 11 Q1 16 9 15 C5 23 6 29 14 21'],
 y:[19,'M0 21 L5 14 Q0 34 14 14 C12 22 7 38 2 35 Q-2 32 19 21'],
 R:[26,'M0 22 Q6 18 11 1 L4 26 Q6 14 11 2 C31 -7 28 13 9 14 C20 12 14 32 26 21'],
 K:[25,'M0 20 C8 12 15 -5 10 3 L3 26 Q6 14 10 14 Q18 8 24 0 Q17 9 9 14 C17 12 14 32 25 21'],
 a:[16,'M0 21 C4 10 15 11 11 18 C4 30 -3 26 3 17 Q7 11 12 14 L9 23 Q9 28 16 21'],
 m:[24,'M0 21 Q9 8 6 16 L3 25 Q14 6 12 16 L10 25 Q21 6 19 17 C15 28 20 26 24 21'],
 u:[17,'M0 21 L5 14 C-2 34 10 24 13 14 L10 23 Q10 28 17 21'],
 k:[16,'M0 21 C11 8 13 -5 8 4 L1 25 Q9 9 13 15 Q14 19 5 20 Q8 30 16 21'],
 l:[10,'M0 21 C15 2 8 -7 4 10 Q-3 33 10 21'],
 b:[16,'M0 21 C13 2 9 -5 5 9 Q-2 31 9 24 C19 15 10 10 5 18 Q5 26 16 21'],
 h:[17,'M0 21 C10 8 13 -5 8 4 L1 25 Q15 6 12 18 Q8 31 17 21'],
 n:[17,'M0 21 Q9 8 6 16 L3 25 Q16 6 12 18 Q8 30 17 21']
}
function smallScript(label){
 let x=0,d=''
 for(const ch of label){
 if(ch===' '){x+=11;continue}
 const [width,path]=ink[ch]
 d+='<path transform="translate('+x+' 0)" d="'+path+'"/>'
 x+=width
 }
 return '<svg aria-hidden="true" viewBox="-3 -2 '+(x+6)+' 40"><g fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+d+'</g></svg>'
}
function signRow(label,value,index){
 const text=value.trim().split(' '),symbol=text.pop(),name=text.join(' ')
 let x=0,segments=''
 for(const ch of name){
  if(ch===' '){x+=10;continue}
  const glyph=ink[ch];if(!glyph)continue
  segments+='<path class="trail" transform="translate('+x+' 0)" d="'+glyph[1]+'"/>'
  x+=glyph[0]
 }
 const row=document.createElement('div')
 row.className='signature'
 row.setAttribute('aria-label',label+' '+value)
 row.innerHTML='<i>'+smallScript(label)+'</i><svg viewBox="-120 0 240 34" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g transform="translate('+(-(x+16)/2)+' 2)"><path class="trail" d="M-1000 7 Q-820 30 -655 9 T-350 17 T-135 20 Q-64 0 0 21"/>'+segments+'<path class="trail" d="M'+x+' 21 q26 -14 76 -6 t132 -4 t200 -4 t630 -4"/><text x="'+(x+4)+'" y="26">'+symbol+'</text></g></svg>'
 $('fin').appendChild(row)
 const paths=[...row.querySelectorAll('path.trail')]
 const lengths=paths.map(line=>line.getTotalLength())
 const total=lengths.slice(1,-1).reduce((a,b)=>a+b,0)
 let pos=0
 const spans=paths.map((line,i)=>{
 let from=pos,to=pos+lengths[i]/total
 if(i===0){from=-.56;to=0}
 else if(i===paths.length-1){from=1;to=1.56}
 else pos=to
 line.style.strokeWidth=i===0||i===paths.length-1?'.85':'1.32'
 return {line,from,to,len:lengths[i]}
 })
 signatures.push({row,spans,index,label:row.querySelector('i'),symbol:row.querySelector('text')})
}
function windNames(t){
 if(!signatures.length||TX.shown!==4)return
 for(const item of signatures){
  const v=quiet?4:(t-windStart)*.001-item.index*.63
  const elapsed=cl(v/2.45),progress=elapsed*2.12-.56
  const from=blowAway?progress:-.56,to=blowAway?1.56:progress
  const op=blowAway?1-cl((v-.54)*2):cl((v-.32)*2)
  item.label.style.opacity=op
  item.symbol.style.opacity=blowAway?1-cl((v-1.55)*3):cl((v-1.66)*3)
  item.row.style.transform='translateY('+(quiet?0:Math.sin(t*.002+item.index)*1.4)+'px)'
  for(const s of item.spans){
   const a=cl((from-s.from)/(s.to-s.from)),b=cl((to-s.from)/(s.to-s.from))
   const edge=s.from<0||s.to>1
   let strength=edge?(blowAway?cl((v-.7)*2)*cl((2.45-v)*2):cl(v*4)*cl((1.75-v)*1.3)):1
   if(edge&&((s.from<0&&blowAway)||(s.to>1&&!blowAway)))strength=0
   s.line.style.opacity=b>a?strength:0
   s.line.style.strokeDasharray='0 '+(a*s.len)+' '+((b-a)*s.len)+' '+(s.len+1)
  }
 }
}
function setHTML(i){
 if(i===0)saveOpening()
 const f=$('fin')
 signatures=[];f.querySelectorAll('.signature').forEach(n=>n.remove())
 f.classList.toggle('cr',i===4)
 for(const el of f.querySelectorAll('h1,p'))el.style.display=i===4?'none':''
 if(i===4){
 windStart=clockNow;blowAway=false
 signRow('Made for',CREDIT.to,0);signRow('Made by',CREDIT.by,1)
 windNames(windStart)
 }else{f.querySelector('h1').innerHTML=spl(STG[i][0]);f.querySelector('p').innerHTML=spw(STG[i][1])}
}

const wc=s=>s.trim().split(/\s+/).length,rd=i=>i==4?7600:Math.min(7,Math.max(5,2+.23*(wc(STG[i][0])+wc(STG[i][1]))))*1000;
function txt(t,p,ex){const f=$('fin');if(p<.86||!FM.show){if(TX.shown!==-1){TX.shown=-1;TX.busy=0;TX.auto=0;TX.end=0;$('again').classList.remove('on');f.classList.remove('go','out','cr','dust');f.style.opacity=0}return}
 if(TX.shown===4&&!TX.end&&!TX.busy&&t>TX.next){TX.end=1;windStart=t;blowAway=true;gust(t);void f.offsetWidth;f.classList.add('dust');setTimeout(showAgain,3260)}
 const cr=false;if(!cr&&TX.shown===TX.auto&&TX.auto<4&&!TX.busy&&t>TX.next&&!FM.on)TX.auto++;
 const idx=cr?4:TX.auto;f.style.opacity=1;
 if(TX.shown===-1){TX.shown=idx;setHTML(idx);void f.offsetWidth;f.classList.add('go');TX.next=t+rd(idx);return}
 if(idx!==TX.shown&&!TX.busy){const cycle=sequence;TX.busy=1;f.classList.remove('go');f.classList.add('out');gust(t);setTimeout(()=>{if(cycle!==sequence||!LK||!TX.busy)return;setHTML(idx);TX.shown=idx;f.style.opacity=1;f.classList.remove('out');void f.offsetWidth;f.classList.add('go');TX.busy=0;TX.next=t+900+rd(idx)},900)}}
function windDraw(S,w){fc.lineWidth=1.3;fc.lineCap='round';S.forEach(s=>{const hd=(w-s.dl)/1.7*W*1.5-W*.2,tl=hd-s.len*W;if(hd<0||tl>W)return;const gr=fc.createLinearGradient(tl,0,hd,0);gr.addColorStop(0,'rgba(255,245,225,0)');gr.addColorStop(1,'rgba(255,245,225,.38)');fc.strokeStyle=gr;fc.beginPath();for(let k=0;k<=12;k++){const xx=hd-s.len*W*k/12,yy=s.y+Math.sin(xx*.018+s.ph+w*3)*s.amp;k?fc.lineTo(xx,yy):fc.moveTo(xx,yy)}fc.stroke()});fc.globalAlpha=1}
function gust(t){windSnd(3.2);GU.t0=t;GU.on=1;GU.S=[...Array(18)].map(()=>({y:H*(.08+R()*.55),ph:R()*6,dl:R()*1.1,len:.25+R()*.3,amp:5+R()*12}))}
const AU={c:null,on:1,m:null,nb:null};
function auInit(){if(AU.c)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=AU.c=shared||new C(),n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;AU.nb=b;AU.m=c.createGain();AU.m.gain.value=AU.on?.9:0;AU.lake=c.createBiquadFilter();AU.lake.frequency.value=19000;AU.m.connect(AU.lake).connect(c.destination)}
function auUi(){}
function unlock(){if(!AU.on)return;auInit();if(AU.c&&AU.c.state!=='running')AU.c.resume().then(()=>{auUi();amb()}).catch(()=>{});else{auUi();amb()}}
['pointerdown','pointerup','touchstart','touchend','mousedown','keydown','click'].forEach(e=>addEventListener(e,unlock,{passive:true}));
const ok=()=>AU.c&&AU.c.state==='running',nz=()=>{const s=AU.c.createBufferSource();s.buffer=AU.nb;s.loop=true;return s};
function windSnd(dur){if(!ok())return;const c=AU.c,t=c.currentTime,s=nz(),f=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null;f.type='lowpass';f.Q.value=.4;f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(700,t+dur*.5);f.frequency.exponentialRampToValueAtTime(300,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+dur*.4);g.gain.linearRampToValueAtTime(0,t+dur);s.connect(f);f.connect(g);if(p){p.pan.setValueAtTime(-.6,t);p.pan.linearRampToValueAtTime(.6,t+dur);g.connect(p);p.connect(AU.m)}else g.connect(AU.m);s.start(t);s.stop(t+dur+.1)}
function zip(dir){if(!ok())return;const c=AU.c,t=c.currentTime,d=1.3,s=nz(),f=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null,o=p||AU.m;f.type='lowpass';f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(1500,t+.35);f.frequency.exponentialRampToValueAtTime(350,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.3);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(o);s.start(t);s.stop(t+d+.1);
 [[1175,0],[880,.13],[659,.26]].forEach(([fr,dl])=>{const q=c.createOscillator(),qg=c.createGain();q.type='sine';q.frequency.value=fr;qg.gain.setValueAtTime(0,t+dl);qg.gain.linearRampToValueAtTime(.035,t+dl+.03);qg.gain.exponentialRampToValueAtTime(.0005,t+dl+.9);q.connect(qg);qg.connect(o);q.start(t+dl);q.stop(t+dl+1)});
 if(p){p.pan.setValueAtTime(0,t);p.pan.linearRampToValueAtTime(dir*.7,t+d);p.connect(AU.m)}}
function amb(){if(!ok()||AU.amb)return;AU.amb=1;const c=AU.c,t=c.currentTime,s=nz(),lp=c.createBiquadFilter(),bp=c.createBiquadFilter(),g=c.createGain(),l1=c.createOscillator(),lg=c.createGain(),l2=c.createOscillator(),fg=c.createGain();lp.type='lowpass';lp.frequency.value=520;bp.type='bandpass';bp.frequency.value=240;bp.Q.value=.4;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+4);l1.frequency.value=.07;lg.gain.value=.03;l1.connect(lg);lg.connect(g.gain);l2.frequency.value=.11;fg.gain.value=140;l2.connect(fg);fg.connect(lp.frequency);s.connect(bp);bp.connect(lp);lp.connect(g);g.connect(AU.m);s.start(t);l1.start(t);l2.start(t);startFalls()}
function dustify(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())L.push(w.currentNode);L.forEach(n=>{const fr=document.createDocumentFragment();[...n.textContent].forEach(c=>{const s=document.createElement('span');s.className='dz';s.textContent=c==' '?'\u00a0':c;s.style.setProperty('--dx',(30+R()*110)+'px');s.style.setProperty('--dy',(-10-R()*70)+'px');s.style.setProperty('--rt',((R()-.5)*50)+'deg');s.style.setProperty('--dl',(R()*.9)+'s');fr.appendChild(s)});n.parentNode.replaceChild(fr,n)})}
function showAgain(){if(!TX.end)return;quietAt=clockNow;if(returnToLeaves){returnToLeaves();return}const a=$('again');a.style.top='57%';a.classList.add('on')}
function resetAll(){hideLetter();quietAt=0;verse.style.opacity=0;nest.fill(-1e5);photoGuide=null;restartLife();lastLeaf=0;leafClock=0;signatures=[];document.getElementById('fin').querySelectorAll('.signature').forEach(n=>n.remove());LK=0;tgt=cur=0;lp=-1;lq=-1;flocks=[];nextFlock=0;nf=0;parts=[];MT=[];FM.on=0;FM.done=0;FM.show=0;GU.on=0;TX.shown=-1;TX.auto=0;TX.end=0;TX.busy=0;MS.i=-1;const f=$('fin');f.classList.remove('go','out','cr','dust');f.style.opacity=0;f.style.top='';$('again').classList.remove('on')}
let returnToLeaves=null
function butterflyReturn(){
 const button=$('again'),icon=button.querySelector('svg')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const ns='http://www.w3.org/2000/svg'
 const layer=document.createElementNS(ns,'svg')
 layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483647;overflow:visible'
 layer.setAttribute('aria-hidden','true')
 document.body.append(layer)
 const make=(parent,tag,attrs={})=>{
   const el=document.createElementNS(ns,tag)
   Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v))
   parent.append(el);return el
 }
 const matrix=icon.getScreenCTM()
 const anchor=(x,y)=>new DOMPoint(x,y).matrixTransform(matrix)
 const center=anchor(24,24),scale=Math.hypot(matrix.a,matrix.b)
 const circle=icon.firstElementChild.cloneNode(true)
 circle.setAttribute('stroke','#254842');circle.setAttribute('fill','none')
 circle.setAttribute('stroke-linecap','round');circle.setAttribute('stroke-linejoin','round')
 layer.append(circle)
 const defs=make(layer,'defs')
 const pair=[[13,34,-1,'#709064','#ffcf69','#b95c25'],[22,39,1,'#8da46a','#a5f2da','#22776f']].map(([x,y,dir,leaf,light,dark],i)=>{
   const start=anchor(x,y),body=make(layer,'g')
   const grad=make(defs,'linearGradient',{id:'wingTint'+i,x1:'0%',y1:'100%',x2:'75%',y2:'0%'})
   make(grad,'stop',{offset:'0%','stop-color':dark})
   make(grad,'stop',{offset:'68%','stop-color':light})
   make(grad,'stop',{offset:'100%','stop-color':'#fff8cf'})
   const wings=[-1,1].map(side=>{
     const wing=make(body,'g'),edge=make(wing,'path',{fill:leaf,stroke:'#254842','stroke-width':.75})
     const color=make(wing,'path',{fill:'url(#wingTint'+i+')'})
     const vein=make(wing,'path',{d:i?'M0 0L7 -7':'M0 1L6 -8',stroke:'#254842','stroke-width':1})
     const detail=make(wing,'g')
     make(detail,'path',{d:'M0 0Q7 10 13 5Q16 1 10 -2Z',fill:'url(#wingTint'+i+')',stroke:dark,'stroke-width':.7})
     make(detail,'path',{d:'M0 0Q7 -6 14 -10M0 0L14 -4M0 0L10 4',fill:'none',stroke:dark,'stroke-width':.55,opacity:.7})
     for(const [cx,cy,r] of [[12,-9,1.3],[14,-6,.85],[10,3,1]])make(detail,'circle',{cx,cy,r,fill:'#fffae4'})
     return {wing,side,edge,detail,color,vein}
   })
   const spine=make(body,'g')
   make(spine,'path',{d:'M0 -3Q-1 -8 -4 -8M0 -3Q1 -8 4 -8',stroke:'#46372a',fill:'none','stroke-width':.65})
   make(spine,'ellipse',{rx:1.15,ry:5,fill:'#403a29'})
   return {start,dir,body,wings,spine,i,x,y,leaf}
 })
 icon.style.visibility='hidden'
 icon.style.transition='none'
 icon.style.transform='none'
 button.style.transition='none'
 const startTime=performance.now(),angle=Math.atan2(matrix.b,matrix.a)*180/Math.PI
 let launched=false,settled=false,landing=0
 const mask='maskImage' in host.style?'maskImage':'webkitMaskImage'
 const soft=CSS.supports('mask-image','radial-gradient(black,transparent)')||CSS.supports('-webkit-mask-image','radial-gradient(black,transparent)')
 const clamp=v=>Math.max(0,Math.min(1,v))
 const fade=v=>{v=clamp(v);return v*v*(3-2*v)}
 returnToLeaves=()=>{if(!landing&&settled)landing=performance.now()}
 function fly(now){
   const time=Math.max(0,now-startTime)
   const smooth=(a,b)=>fade((time-a)/(b-a))
   if(landing&&!TX.end)landing=0
   const home=landing?fade((now-landing)/3530):0
   if(landing){
     button.style.transition='none'
     button.style.visibility='visible'
     button.style.opacity=fade((now-landing-2060)/1470)
   }else if(button.style.visibility){
     button.style.removeProperty('visibility')
     button.style.removeProperty('opacity')
     button.style.removeProperty('transition')
   }
   const fold=landing?fade((now-landing-2220)/1310):0
   const arrival=landing?icon.getScreenCTM():matrix
   const ctr=new DOMPoint(24,24).matrixTransform(arrival)
   const k=Math.hypot(arrival.a,arrival.b)
   circle.setAttribute('transform','translate('+ctr.x+' '+ctr.y+') rotate('+(landing?-75*(1-home):angle+138*smooth(0,1340))+') scale('+k+') translate(-24 -24)')
   circle.setAttribute('opacity',landing?fade((home-.54)/.46):1-smooth(470,1280))
   if(!launched)button.style.opacity=1-smooth(280,1290)
   const seconds=time/1000
   const speed=reduced?.12:1
   for(const {start,dir,body,wings,spine,i,x,y,leaf} of pair){
     const open=smooth(170+i*110,1460+i*110)*(1-fold)
     const w=innerWidth,h=innerHeight
     const end=new DOMPoint(x,y).matrixTransform(arrival)
     const t=Math.max(0,seconds-.46-i*.21)
     const target=targets[i?2:0]
     const perch=target?[(target[0]+tilt*1.25)/w,.568+(target[1]-Math.min(w*.36,h*.32)-4)/h]:[i?.61:.18,.42]
     const tree=[i?.882:.104,i?.754:.733,.64]
     const origin=[start.x/w,start.y/h,scale]
     // Each waypoint holds a position until the next leg begins.
     const route=i?[
       [0,origin],[3.8,[.81,.31,.96],.11],[8.1,[...perch,.71],.07],[15.3,[...perch,.71]],
       [22,[.67,.16,.19],.055],[28.6,[1.16,.26,.32],.06],[34,[1.16,.26,.32]],
       [43,tree,.18]
     ]:[
       [0,origin],[3.4,[.19,.33,.92],.10],[6.3,[...perch,.78],.065],[12.5,[...perch,.78]],
       [18.6,[-.14,.22,.56],.09],[23,[-.14,.22,.56]],
       [32,[.44,.13,.16],.065],[43,tree,.07]
     ]
     const loop=i?[
       [0,tree],[7,tree],[16,[.57,.17,.17],.07],[25,[-.13,.34,.46],.06],[31,[-.13,.34,.46]],
       [42,[.16,.78,.73],.15],[51,[.16,.78,.73]],[65,tree,.30]
     ]:[
       [0,tree],[11,tree],[21,[.35,.13,.22],.075],[31,[.91,.76,.74],.075],[40,[.91,.76,.74]],
       [47,[1.14,.35,.41],.11],[53,[1.14,.35,.41]],[63,tree,.29]
     ]
     const path=t<43?route:loop
     const timeIn=t<43?t:(t-43)%path.at(-1)[0]
     const j=path.findIndex(row=>row[0]>timeIn)
     const [a,A]=path[j-1],[b,B,arc=0]=path[j]
     const u=fade((timeIn-a)/(b-a)),bend=Math.sin(Math.PI*u)
     const flying=arc?fade(bend*2.7):0
     const mix=(a,b,u)=>a+(b-a)*u
     const x0=w*mix(A[0],B[0],u)+Math.min(w,h)*arc*.36*Math.sin(2*Math.PI*u)*dir
     const y0=h*mix(A[1],B[1],u)-h*arc*bend+flying*3*Math.sin(seconds*2+i)
     const travel=landing?fade((now-landing-i*170)/2730):0
     const curve=Math.sin(travel*Math.PI)
     const X=mix(x0,end.x,travel)+dir*curve*Math.min(58,w*.12)
     const Y=mix(y0,end.y,travel)-curve*h*.11
     const size=mix(mix(A[2],B[2],u),k,travel)+.15*curve
     const bank=dir*7+flying*(Math.sign(B[0]-A[0])*18+8*Math.sin(seconds*1.7))
     const rotation=mix(mix(angle,bank,open),0,travel)+dir*curve*16
     const still=!letterHold&&touchPoint?.still&&handNow()-touchPoint.at>660&&memory===null&&!landing
     if(!i){
       const dt=Math.min(70,now-(fly.at||now));fly.at=now
       if(still){followX=touchPoint.x;followY=touchPoint.y}
       perchMix=cl(perchMix+(still?dt/1120:-dt/980))
     }
     const rest=i?0:ease(perchMix)*(1-travel)
     const guide=photoGuide&&ready&&!landing&&i?(1-ease(cl((photoGuide.phase-.17)/.27)))*ease(cl(photoGuide.phase/.105)):0
     const play=t>43&&!landing?Math.max(0,Math.sin((t-43)*.17))**8:0
     const activity=Math.max(flying,fade(curve*2.5),play)*(1-rest)
     const fx=mix(mix(mix(X,w*.5+dir*w*.105*Math.cos(seconds*2),play),photoGuide?.x||X,guide),followX,rest)
     const fy=mix(mix(mix(Y,h*.26+dir*h*.065*Math.sin(seconds*2),play),photoGuide?.y||Y,guide),followY-13,rest)
     body.setAttribute('transform','translate('+fx+' '+fy+') rotate('+rotation+') scale('+mix(size,.86,rest)+')')
     spine.setAttribute('opacity',open)
     for(const {wing,side,edge,detail,color,vein} of wings){
       const idle=.56+.055*Math.cos(seconds*1.6+i)
       const beat=.72+.24*Math.sin(time*.014*speed+i*1.65)
       const flap=mix(1,mix(idle,beat,activity),open)
       wing.setAttribute('transform','scale('+(side*flap)+' 1)')
       wing.setAttribute('opacity',side===dir?1:open)
       const shape='M0 0 Q'+mix(i?10:11,16,open)+' '+mix(i?-1:1,4,open)+' '+mix(i?10:9,18,open)+' '+mix(i?-10:-12,-14,open)+' Q'+(5*open)+' '+mix(i?-10:-10,-15,open)+' 0 0Z'
       edge.setAttribute('d',shape)
       color.setAttribute('d',shape)
       color.setAttribute('opacity',open)
       vein.setAttribute('opacity',1-open)
       detail.setAttribute('opacity',open)
     }
   }
   if(!launched&&time>=1830){
     launched=true
     button.classList.remove('on')
     button.style.removeProperty('opacity')
     button.style.removeProperty('transition')
     if(AU.m)AU.m.gain.setTargetAtTime(0,AU.c.currentTime,.66)
     host.style.opacity='0'
     replayShort()
   }
   if(launched&&!settled){
     const amount=smooth(1830,4380)
     if(soft&&!reduced){
       const radius=Math.hypot(innerWidth*.9,innerHeight*.78)*amount
       const feather=Math.min(innerWidth*.44,innerHeight*.32)
       const image='radial-gradient(circle at 10% 78%,black '+Math.max(0,radius-feather*(1-amount))+'px, transparent '+(radius+feather)+'px)'
       host.style[mask]=image
       host.style.opacity=smooth(1830,2580)
     }else host.style.opacity=amount
     if(amount===1){
       settled=true
       host.style[mask]=''
       host.style.removeProperty('opacity')
       running=false
       window.scrollTo(0,0)
       resetAll()
       chooseWords()
       const fresh=chooseMemories(customPhotos.length).filter(id=>!MM.some(m=>m.id===id))
       const unused=customPhotos.map((_,i)=>i).filter(id=>!MM.some(m=>m.id===id)&&!fresh.includes(id))
       const fallback=chooseMemories(MM.length).map(i=>MM[i].id)
       MM.forEach(m=>{
         m.id=fresh.length?fresh.pop():(unused.length?unused.splice(Math.floor(Math.random()*unused.length),1)[0]:fallback.pop())
         m.img=m.thumb=null
         m.el.style.visibility='hidden'
       })
       loadMemories()
       $('stage').inert=true
       $('hint').style.visibility='hidden'
       nextShoot=Infinity
       wall=performance.now()
       frame(wall)
     }
   }
   if(home===1){
     button.style.transition='none'
     button.style.opacity='1'
     icon.style.removeProperty('visibility')
     returnToLeaves=null
     showAgain()
     button.style.removeProperty('visibility')
     layer.remove()
     requestAnimationFrame(()=>requestAnimationFrame(()=>{
       button.style.removeProperty('transition')
       button.style.removeProperty('opacity')
       icon.style.removeProperty('transition')
       icon.style.removeProperty('transform')
     }))
     return
   }
   requestAnimationFrame(fly)
 }
 requestAnimationFrame(fly)
}
$('again').addEventListener('click',()=>{
 if(!ready||!TX.end||returnToLeaves)return
 ready=false
 butterflyReturn()
})
let SK=null,SKR=0,SKK='',SKL=[],NEB=null;
const msz=m=>Math.max(.55,Math.min(2.6,.55+(4.4-m)*.38)),mal=m=>Math.max(.55,Math.min(1,.55+(4.6-m)*.15));
const CAT=[['O',5.919,7.41,.5,'#ffb48a'],['O',5.419,6.35,1.64,'#cfe0ff'],['O',5.585,9.93,3.4,'#e8f0ff'],['O',5.679,-1.94,1.77,'#d8e6ff'],['O',5.603,-1.2,1.69,'#d8e6ff'],['O',5.533,-.3,2.25,'#d8e6ff'],['O',5.796,-9.67,2.06,'#d8e6ff'],['O',5.242,-8.2,.13,'#bcd4ff'],['O',5.59,-5.9,2.77,'#d8e6ff'],['O',5.64,-2.6,4.6,'#fff'],['O',4.83,6.96,3.19,'#fff4dc'],['O',4.95,8.9,4.36,'#fff'],['O',4.98,5.6,3.7,'#fff'],['O',4.91,2.44,3.7,'#fff'],['O',4.84,1,4.4,'#fff'],['O',4.599,16.51,.85,'#ffc08a'],['O',6.752,-16.72,-1.46,'#e8f0ff'],['D',11.062,61.75,1.79,'#fff4dc'],['D',11.031,56.38,2.37,'#fff'],['D',11.897,53.69,2.44,'#fff'],['D',12.257,57.03,3.31,'#fff'],['D',12.9,55.96,1.77,'#fff'],['D',13.399,54.93,2.23,'#fff'],['D',13.42,54.99,4,'#fff'],['D',13.792,49.31,1.86,'#d8e6ff']];
function buildSky(){const px=W/2,py=yH+H*.1,Rr=Math.ceil(Math.hypot(Math.max(px,W-px),py))+40,cv=document.createElement('canvas');cv.width=2*Rr;cv.height=Math.ceil(1.4*Rr);const c=cv.getContext('2d');let sd=11;const Q=()=>(sd=(sd*16807)%2147483647)/2147483647;
 c.translate(Rr,Rr);const ang=-.55,ca=Math.cos(ang),sa=Math.sin(ang),bx=-.05*Rr,by=-.5*Rr;
 const blob=(u,v,r,col,a)=>{const x=bx+u*ca-v*sa,y=by+u*sa+v*ca,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 c.globalCompositeOperation='lighter';
 for(let i=0;i<300;i++)blob((Q()-.5)*2.4*Rr,(Q()+Q()+Q()-1.5)*Rr*.1,Rr*(.03+Q()*.05),'175,195,255',.006+Q()*.009);
 for(let i=0;i<25;i++)blob((Q()-.5)*.9*Rr,(Q()+Q()-1)*Rr*.06,Rr*(.05+Q()*.06),'255,226,190',.008+Q()*.01);
 c.globalCompositeOperation='destination-out';
 for(let i=0;i<35;i++)blob((Q()-.5)*2*Rr,(Q()-.5)*Rr*.07,Rr*(.02+Q()*.04),'0,0,0',.03+Q()*.04);
 c.globalCompositeOperation='source-over';
 const PAL=['#fff','#fff','#dbe6ff','#fff1d6','#ffd9b0'],N=Math.round(Rr*Rr*.0055);
 for(let i=0;i<N;i++){let x,y;if(Q()<.14){const u=(Q()-.5)*2.4*Rr,v=(Q()+Q()+Q()-1.5)*Rr*.1;x=bx+u*ca-v*sa;y=by+u*sa+v*ca}else{x=(Q()*2-1)*Rr;y=(Q()*1.4-1)*Rr}
  const m=4.2+2.8*Math.sqrt(Q()),r=.35+(7.2-m)*.28;c.globalAlpha=Math.min(.85,.18+(7.2-m)*.22);c.fillStyle=PAL[Q()*5|0];if(r>1.05){c.beginPath();c.arc(x,y,r,0,6.283);c.fill()}else c.fillRect(x-r,y-r,2*r,2*r)}
 c.globalAlpha=1;
 const k=Math.min(W*.0125,H*.0078),GC={O:{r0:5.6,d0:0,cx:.153,cy:-.487},D:{r0:12.4,d0:56,cx:-.243,cy:-.636}};SKL=[];
 CAT.forEach(([g,ra,dec,m,col])=>{const o=GC[g];SKL.push({x:o.cx*W-(ra-o.r0)*15*Math.cos((dec+o.d0)/2*Math.PI/180)*k,y:o.cy*H-(dec-o.d0)*k,r:msz(m),al:mal(m),c:col,sp:Q(),ph:Q()*9})});
 NEB={x:GC.O.cx*W-(5.588-5.6)*15*k,y:GC.O.cy*H+5.39*k,r:k*2.6};
 [['#ffeab8',.08],['#cfdcff',.03],['#ffb48a',-.05],['#ffd9a8',.38],['#ffc08a',1.14],['#fff',1.58]].forEach(([col,m])=>SKL.push({x:(Q()*2-1)*Rr*.8,y:(Q()*1.2-1)*Rr*.9,r:msz(m),al:mal(m),c:col,sp:Q(),ph:Q()*9}));
 for(let i=0;i<110;i++){const m=2.7+1.6*Q();SKL.push({x:(Q()*2-1)*Rr,y:(Q()*1.35-1)*Rr,r:msz(m),al:mal(m)*.85,c:PAL[Q()*5|0],sp:Q(),ph:Q()*9})}
 SK=cv;SKR=Rr;SKK=W+'x'+H}
function drawSky(t,night,px,py,rot){if(!SK||SKK!==W+'x'+H)buildSky();sc.save();sc.globalAlpha=night;sc.translate(px,py);sc.rotate(rot);sc.drawImage(SK,-SKR,-SKR);sc.restore();
 const cs=Math.cos(rot),sn=Math.sin(rot);
 SKL.forEach(s=>{const x=px+s.x*cs-s.y*sn,y=py+s.x*sn+s.y*cs;if(y>yH||y<-10||x<-10||x>W+10)return;const al=Math.max(0,night*cl((yH-y)/(H*.18))*s.al*(.82+.18*Math.sin(t/(700+s.sp*500)+s.ph)+.06*Math.sin(t/90*(.5+s.sp)+s.ph*3)));sc.fillStyle=s.c;
  if(s.r>1.4){sc.globalAlpha=al*.16;sc.beginPath();sc.arc(x,y,s.r*3.4,0,6.283);sc.fill();sc.globalAlpha=al*.07;sc.beginPath();sc.arc(x,y,s.r*7,0,6.283);sc.fill()}
  sc.globalAlpha=al;sc.beginPath();sc.arc(x,y,s.r,0,6.283);sc.fill()});
 if(NEB){const x=px+NEB.x*cs-NEB.y*sn,y=py+NEB.x*sn+NEB.y*cs;if(y<yH){const g=sc.createRadialGradient(x,y,0,x,y,NEB.r);g.addColorStop(0,'rgba(255,170,200,.2)');g.addColorStop(1,'rgba(255,170,200,0)');sc.globalAlpha=night;sc.fillStyle=g;sc.fillRect(x-NEB.r,y-NEB.r,2*NEB.r,2*NEB.r)}}
 sc.globalAlpha=1}
const FGI=document.querySelectorAll('#fog i'),FS=[[-.2,.14,.4,60,1],[-.1,.16,1,44,-1],[-.02,.2,.9,52,1],[.06,.22,1,36,-1]];
function fogPlace(){FGI.forEach((e,i)=>{const s=FS[i];e.style.top=(yH+s[0]*H)+'px';e.style.height=(s[1]*H)+'px';e.style.opacity=s[2];e.style.setProperty('--d',s[3]+'s');e.style.animationDirection=s[4]>0?'normal':'reverse'})}
function chirp(pan,v){if(!ok())return;const c=AU.c,t0=c.currentTime,n=2+(Math.random()*3|0),base=2300+Math.random()*1800,p=c.createStereoPanner?c.createStereoPanner():null,lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;if(p){p.pan.value=pan;lp.connect(p);p.connect(AU.m)}else lp.connect(AU.m);
 for(let i=0;i<n;i++){const t=t0+i*(.11+Math.random()*.07),f=base*(1+(Math.random()-.5)*.25),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.4,t+.05);o.frequency.exponentialRampToValueAtTime(f*.85,t+.11);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0005,t+.13);o.connect(g);g.connect(lp);o.start(t);o.stop(t+.15)}}
function bout(pan){const c=AU.c,lp=c.createBiquadFilter(),p=c.createStereoPanner?c.createStereoPanner():null;lp.type='lowpass';lp.frequency.value=5600;if(p){p.pan.value=Math.max(-.9,Math.min(.9,pan));lp.connect(p);p.connect(AU.m)}else lp.connect(AU.m);return lp}
function note(out,t,f1,f2,f3,dur,v,type){const c=AU.c,o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur*.45);o.frequency.exponentialRampToValueAtTime(f3,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.015,dur*.2));g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.03)}
const CHT={tweet:(o,t,v)=>{const n=2+(Math.random()*3|0),b=2300+Math.random()*1800;for(let i=0;i<n;i++){const f=b*(1+(Math.random()-.5)*.25);note(o,t+i*(.11+Math.random()*.07),f,f*1.4,f*.85,.13,v)}},
 trill:(o,t,v)=>{const n=8+(Math.random()*7|0),b=3200+Math.random()*1200;for(let i=0;i<n;i++)note(o,t+i*.055,b,b*1.12,b*.97,.05,v*.8)},
 warble:(o,t,v)=>{const b=2000+Math.random()*900,c=AU.c,os=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();os.frequency.value=b;l.frequency.value=9+Math.random()*5;lg.gain.value=b*.18;l.connect(lg);lg.connect(os.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.9,t+.1);g.gain.linearRampToValueAtTime(v*.5,t+.45);g.gain.exponentialRampToValueAtTime(.0005,t+.8);os.connect(g);g.connect(o);os.start(t);l.start(t);os.stop(t+.85);l.stop(t+.85)},
 coo:(o,t,v)=>{const b=480+Math.random()*120;for(let i=0;i<3;i++)note(o,t+i*.38,b*1.15,b,b*.9,.3,v*1.6)},
 chat:(o,t,v)=>{const n=5+(Math.random()*4|0),b=3800+Math.random()*900;for(let i=0;i<n;i++)note(o,t+i*(.06+Math.random()*.04),b*(1+(Math.random()-.5)*.3),b*.7,b*.5,.035,v*.9,'triangle')}},BK=Object.keys(CHT);let lastB='';
function chirpAny(pan,v){if(!ok())return;let k;do{k=BK[Math.random()*BK.length|0]}while(k===lastB);lastB=k;CHT[k](bout(pan),AU.c.currentTime,v)}
const stars=[...Array(700)].map(()=>{const r=Math.sqrt(R())*.9,a=-(R()*1.2-.1)*Math.PI,m=Math.pow(R(),7);return{r,a,z:.3+m*1.4,b:.14+.8*m+R()*.06,ph:R()*9,sp:.6+R()*1.6,c:['#fff','#fff','#cfe0ff','#ffe6c8'][R()*4|0]}});let starN=700;
const CON=[{n:'सप्तर्षि',c:[-.4,-.55],z:1,p:[[0,0,2],[6,1.5,2],[6.8,.5,1],[12,2.5,2],[16,5,1],[17,11,2],[26,12,2],[27,5,3]],l:[[0,1],[1,3],[3,4],[4,5],[5,6],[6,7],[7,4],[1,2]]},
{n:'कालपुरुष',c:[.16,-.3],z:.85,p:[[0,0,3,'#ffb08a'],[14,-1,2],[7,-4,1],[4,11,2],[7,11.5,2],[10,12,2],[0,24,2],[14,23,3,'#bcd4ff'],[7,14.5,1],[7,17.5,1],[7,20,1],[-6,3,1],[-8.5,8,1],[-9,13,1],[-7.5,18,1],[-4,22,1],[18,-4,1],[21,0,1]],l:[[2,0],[2,1],[0,3],[1,5],[3,4],[4,5],[3,6],[5,7],[4,8],[8,9],[9,10],[0,11],[11,12],[12,13],[13,14],[14,15],[1,16],[16,17]]}];
for(let i=0;i<150;i++){const t_=(R()-.5)*2.4,o=(R()+R()+R()-1.5)*.07,X=t_*.87-o*.5,Y=-.3-t_*.5+o*.87;stars.push({r:Math.hypot(X,Y)/1.1,a:Math.atan2(Y,X),z:.3+R()*.4,b:.08+R()*.2,ph:R()*9,sp:.8+R()*2,bn:1})}
let shoot=null,nextShoot=1500,parts=[],MT=[];
function size(){if(valley&&W===innerWidth&&H===innerHeight)return;const d=Math.min(devicePixelRatio||1,1.75);W=innerWidth;H=innerHeight;[sky,fx].forEach(c=>{c.width=W*d;c.height=H*d});sc.setTransform(d,0,0,d,0,0);fc.setTransform(d,0,0,d,0,0);
  S=Math.min(Math.max(W/1000,H/600),W/1000*2.1);vx=500-W/(2*S);vy=600-H/S;yH=H*.69;valley=null;trees.length=0;for(let pos of [.085,.9])trees.push({x:vx+W*pos/S,y:vy+.91*H/S,w:W*.14/S,h:H*.215/S,dec:1});fogPlace();{const vf=Math.min(1,W*yH/(Math.PI*(.99*H)**2/2));starN=Math.min(700,Math.round(Math.min(330,Math.max(120,W*yH/1500))/vf))}}
addEventListener('resize',size);size();
let tgt=0,cur=0,lt=0,lp=-1,ty=0,LK=0,flocks=[],nextFlock=0,nf=0,lG=0,lq=-1,nc=0;
const root=document.scrollingElement||document.documentElement
const travel=()=>Math.max(1,root.scrollHeight-innerHeight)
let grab=null,swipe=null,wheelAt=-Infinity,wheelSum=0
const stops=[0,...MM.map((_,i)=>.03+.63*(i+.48)/MM.length),.72,.82,.91,1]
function alignPage(){
 const y=Math.round(tgt*travel())
 if(Math.abs(root.scrollTop-y)>1)root.scrollTop=y
}
function step(dir){
 if(dir!==1||!ready||LK||memory!==null||cur!==tgt)return
 const next=stops.find(x=>x>cur+.002)
 if(next===undefined)return
 tgt=next;alignPage()
}
function moveOnce(g,y){
 if(!g||g.used||Math.abs(g.y-y)<24)return
 draggedPhoto=true;g.used=true;step(Math.sign(g.y-y))
}
addEventListener('touchstart',e=>{
 swipe=e.touches.length===1&&!e.target.closest('button')?{y:e.touches[0].clientY}:null
},{passive:true})
addEventListener('touchmove',e=>{
 if(!swipe||e.touches.length!==1)return
 if(e.cancelable)e.preventDefault()
 moveOnce(swipe,e.touches[0].clientY)
},{passive:false})
for(const name of ['touchend','touchcancel'])addEventListener(name,()=>swipe=null)
addEventListener('wheel',e=>{
 if(e.ctrlKey)return
 e.preventDefault()
 const now=performance.now()
 if(now-wheelAt>180)wheelSum=0
 wheelAt=now
 wheelSum+=e.deltaY*(e.deltaMode?40:1)
 if(Math.abs(wheelSum)>=24){step(Math.sign(wheelSum));wheelSum=NaN}
},{passive:false})
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.closest('button'))return
 const dir=({ArrowUp:-1,PageUp:-1,Home:-1,ArrowDown:1,PageDown:1,End:1,' ':e.shiftKey?-1:1})[e.key]
 if(dir){e.preventDefault();if(!e.repeat)step(dir)}
})
if('scrollRestoration' in history)history.scrollRestoration='manual'
window.scrollTo(0,0)
addEventListener('scroll',()=>{
 const delta=root.scrollTop-Math.round(tgt*travel())
 if(Math.abs(delta)>2){step(Math.sign(delta));alignPage()}
},{passive:true})
addEventListener('resize',alignPage)
addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'||!e.isPrimary||e.button!==0||e.target.closest('button'))return
 grab={y:e.clientY,id:e.pointerId}
 $('stage').setPointerCapture(e.pointerId)
})
addEventListener('pointermove',e=>{if(grab&&e.pointerId===grab.id)moveOnce(grab,e.clientY)})
for(const name of ['pointerup','pointercancel','lostpointercapture'])addEventListener(name,()=>grab=null)
const ease=t=>t*t*(3-2*t);
function fade(id,a,b,c,d,p){const o=p<b?cl((p-a)/(b-a)):cl((d-p)/(d-c));$(id).style.opacity=Math.min(o,1);}
let clockNow=0,wall=0,pace=1,press=null,moonSpot=null,mapStars=[],links=[],ripples=[],bursts=[],rustle=[-1e5,-1e5],halo=-1e5,flight=[],dawnAt=null,ray=0,gal=null,sequence=0
function restartLife(){
 taps=[];trail=[];sunTime=-5000;sunPos=null;closePhoto();$('secret').classList.remove('lit')
 sequence++;skyPass=null;FM.scatter=0;dawnAt=null;ray=0;links=[];ripples=[];bursts=[];flight=[];press=null;rustle=[-1e5,-1e5];halo=-1e5;MM.forEach(m=>m.el.style.opacity=0)
}
function timeStep(real){
 const elapsed=wall?Math.min(100,real-wall):16;wall=real
 if(letterHold&&$('stage').classList.contains('reading'))return clockNow
 let slow=memory===null&&press&&!press.moved&&real-press.at>720
 pace+=((slow?.16:1)-pace)*.19
 clockNow+=elapsed*pace;return clockNow
}
function gleam(c,x,y,r,col){
 if(!(r>0))return
 let a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.startsWith('#')&&col.length>=7?col.slice(0,7)+'00':'transparent')
 c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2)
}
function nearTree(x,y){return y>H*.59&&y<H*.96&&(x<W*.23||x>W*.77)}
function trace(x,y){dust(x,y);
 if(y>H*.753&&y<H*.94&&!nearTree(x,y)){
 let last=ripples[ripples.length-1];if(!last||clockNow-last.t>65){ripples.push({x,y,t:clockNow});if(ripples.length>9)ripples.shift()}
 }
 if(y<H*.59&&cur<.72){
 let best=null,d=44
 for(let pt of mapStars){let dist=Math.hypot(x-pt[0],y-pt[1]);if(dist<d){best=pt;d=dist}}
 if(best&&(!links.length||links[links.length-1].i!==best[2])){
 links.push({i:best[2],t:clockNow});if(links.length>18)links.shift()
 }
 }
}
function touchScene(x,y){
 const t=clockNow,side=x<W/2?0:1
 for(let m of MT){
 let a=(t-m.t)/m.d,X=m.x+m.vx*a,Y=m.y+m.vy*a
 if(a<1&&Math.hypot(x-X,y-Y)<62){bursts.push({x:X,y:Y,t});m.t=t-m.d-1;return}
 }
 if(moonSpot&&Math.hypot(x-moonSpot.x,y-moonSpot.y)<moonSpot.r+18){halo=t;return}
 if(FM.on&&FM.B.some(b=>Math.hypot(x-b.tx,y-b.ty)<38)){FM.scatter=t;windSnd(1.3);return}let bird=flight.find(b=>Math.hypot(x-b.x,y-b.y)<48)
 if(bird){bird.f.scatter=t;chirpAny(cl(x/W*2-1,-1,1),.03);return}
 if(nearTree(x,y)&&!quiet){
 rustle[side]=t;windSnd(1.65)
 nest[side]=t;chirpAny(side?.78:-.78,.036)
 const local=tips.filter(v=>(v[0]<W/2?0:1)===side)
 for(let i=0;i<19;i++){
 let pos=local.length?local[Math.floor(R()*local.length)]:[x,y]
 parts.push({x:pos[0],y:pos[1],a:R()*6.28,z:R(),flower:cur>.5,color:cur>.5?(i%2?'#ffd3dd':'#fff7e7'):'#eda768',age:0,v:R()*.5})
 }
 if(parts.length>88)parts.splice(0,parts.length-88)
 }
}
addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('button'))return
 draggedPhoto=false;press={x:e.clientX,y:e.clientY,at:performance.now(),moved:false}
 trace(press.x,press.y);touchScene(press.x,press.y)
})
addEventListener('pointermove',e=>{
 if(!press||memory!==null)return
 if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>9)draggedPhoto=press.moved=true
 trace(e.clientX,e.clientY)
})
for(const k of ['pointerup','pointercancel','blur','touchend','touchcancel'])addEventListener(k,()=>press=null)
function galaxy(t,night){
 if(!gal||gal.w!==W||gal.h!==H){
 let cv=document.createElement('canvas'),d=Math.ceil(Math.hypot(W,H)),q=field(315)
 cv.width=d;cv.height=d;let c=cv.getContext('2d')
 for(let i=0;i<100;i++)gleam(c,d*q(),d*(.49+(q()-.5)*.085),d*(.028+q()*.114),i%3?'#779bff0d':'#f2bae615')
 for(let i=0;i<5500;i++){let x=q()*d,y=d*(.49+(q()+q()+q()-1.5)*.083+.018*Math.sin(x*.021)),r=.2+q()**5
 c.globalAlpha=.18+.43*q();c.fillStyle=i%4?'#d8e6ff':'#fbd4be';c.fillRect(x,y,r,r)}
 gal={w:W,h:H,cv,d}
 }
 sc.save();sc.globalCompositeOperation='screen';sc.translate(W*.5,H*.263);sc.rotate(-.63+(quiet?0:t*.000018));sc.globalAlpha=night*.84;sc.drawImage(gal.cv,-gal.d/2,-gal.d/2);sc.restore()
}
function stardust(t,night){
 sc.save();sc.globalCompositeOperation='lighter'
 links=links.filter(s=>t-s.t<3400)
 let prev=null
 for(const link of links){
 const pt=mapStars[link.i];if(!pt)continue
 let [x,y]=pt;sc.globalAlpha=night*cl((3400-t+link.t)/1200)
 gleam(sc,x,y,12,'#ffe2ac')
 if(prev){sc.strokeStyle='#caeaffbc';sc.lineWidth=1.15;sc.beginPath();sc.moveTo(...prev.slice(0,2));sc.lineTo(x,y);sc.stroke()}
 prev=pt
 }
 if(moonSpot){let age=(t-halo)/1000
 for(let i=0;i<3;i++){let u=age-i*.24;if(u<0||u>2)continue
 let a=moonSpot;sc.globalAlpha=night*.55*(1-u/2);sc.strokeStyle='#fff3cb';sc.lineWidth=1.5;sc.beginPath();sc.arc(a.x,a.y,a.r+u*Math.min(W,H)*.42,0,6.29);sc.stroke();gleam(sc,a.x,a.y,a.r*4,'#fcdea16b')}}
 bursts=bursts.filter(b=>t-b.t<2200)
 for(let b of bursts){
 let age=(t-b.t)/1000;sc.globalAlpha=night*cl(1-age/2.2)
 gleam(sc,b.x,b.y,80,'#ffdd9180')
 for(let i=0;i<64;i++){let r=(18+i*2.4)*(1-Math.exp(-age*1.8)),x=b.x+Math.cos(i*2.4)*r,y=b.y+Math.sin(i*2.4)*r+age*age*18
 sc.fillStyle='#fff2cd';sc.fillRect(x,y,1+i%3,1+i%3)}
 }
 sc.restore()
}
function lakeLife(t,p){
 let unit=Math.min(W,H*.72),L=H*.756
 lc.save();lc.beginPath();lc.rect(0,L,W,H-L);lc.clip()
 for(const q of ripples){
 for(let i=0;i<3;i++){let u=(t-q.t)/1000-i*.15;if(u<=0||u>1.6)continue
 lc.strokeStyle='#fff6df';lc.lineWidth=1;lc.globalAlpha=.54*(1-u/1.6);lc.beginPath();lc.ellipse(q.x,q.y,u*unit*.22,u*unit*.046,0,0,6.29);lc.stroke()}}
 lc.globalAlpha=1
 for(let [u,v,z] of [[.407,.883,.97],[.57,.868,.73],[.626,.895,.84]]){
 let x=u*W+Math.sin(t*.001+v*48)*4,y=v*H+Math.cos(t*.0013+u)*1.5,a=unit*.032*z
 let open=cl((p-.59)*4)*(.22+.78*ray)
 lc.save();lc.translate(x,y);lc.fillStyle='#254d43';lc.beginPath();lc.ellipse(0,0,a*1.55,a*.35,0,.36,6.15);lc.fill()
 for(let k=-4;k<=4;k++){let j=k*.34*(.23+open*.82)
 lc.save();lc.rotate(j);lc.fillStyle=Math.abs(k)%2?'#e797ad':'#ffdeea'
 lc.globalAlpha=.51+.46*open;lc.beginPath();lc.moveTo(0,0);lc.bezierCurveTo(-a*.57,-a*.4,-a*.24,-a*.85,0,-a*1.15);lc.bezierCurveTo(a*.24,-a*.85,a*.57,-a*.4,0,0);lc.fill();lc.restore()}
 if(open>.3)gleam(lc,0,-3,a*.68,'#ffdb70');lc.restore()
 }
 lc.restore()
}
function springLife(t,p){
 let U=Math.min(W,H*.7),q=field(628)
 fc.save()
 for(let i=0;i<18;i++){
 let x=W*((q()+t*.000048)%1.2-.1),y=H*(.84-q()*.32)+Math.sin(t*.001+i)*14
 fc.globalAlpha=.25+.37*q();fc.strokeStyle='#fffcef';fc.lineWidth=.62;fc.beginPath()
 fc.moveTo(x+3,y+6);fc.lineTo(x,y)
 for(let j=-4;j<=4;j++){fc.moveTo(x,y);fc.lineTo(x+Math.sin(j*.33)*4,y-Math.cos(j*.33)*4)}
 fc.stroke()
 }
 if(ray>0){
 for(let i=0;i<tips.length;i+=9){
 let [x,y]=tips[i],glint=Math.max(0,Math.sin(t*.0019+i))**10
 fc.globalAlpha=ray*glint;gleam(fc,x,y,5,'#ffffda');fc.fillStyle='white';fc.fillRect(x-2,y,5,.7);fc.fillRect(x,y-2,.7,5)}
 for(let i=0;i<3;i++){
 let f=(t*.0001+i*.314)%1,x=W*(.13+.74*q())+U*.08*Math.cos(t*.0017+i*7),y=H*(.94-ray*(.06+f*.32))+12*Math.sin(t*.002+i)
 fc.save();fc.translate(x,y);fc.rotate(Math.cos(i+t*.001)*.6)
 fc.globalAlpha=ray*cl(Math.sin(f*Math.PI)*3)
 let size=U*(.013+q()*.012),flap=.18+.82*Math.abs(Math.sin(t*.011+i))
 for(let sign of [-1,1]){
 fc.save();fc.scale(sign*flap,1);fc.fillStyle=['#e98845','#7fa2ee','#ffde91','#d5b2e9'][i%4];fc.strokeStyle='#51332a';fc.lineWidth=.74
 fc.beginPath();fc.moveTo(0,0);fc.bezierCurveTo(size,-size*1.8,size*1.66,-size, size*.72,0);fc.bezierCurveTo(size*1.2,size*.94,size*.26,size,0,0);fc.fill();fc.stroke();fc.restore()}
 fc.fillStyle='#473839';fc.fillRect(-.7,-3,1.4,7);fc.restore()}
 }
 fc.restore()
}
function firstRay(t,p){
 if(dawnAt===null)return
 let v=(t-dawnAt)/1000
 if(v<0||v>10)return
 if(!sunPos)return;let sourceY=sunPos.y,alpha=cl(v/1.8)*cl((10-v)/2.4),end=sourceY+(H*1.04-sourceY)*ease(cl(v/7)),u=Math.min(W,H)
 fc.save();fc.globalCompositeOperation='screen';fc.globalAlpha=.73*alpha
 const a=fc.createLinearGradient(0,sourceY,0,end+.1);a.addColorStop(0,'#ffefaeaa');a.addColorStop(.6,'#ffcf7144');a.addColorStop(1,'#fffcdaac')
  fc.fillStyle=a
 for(let j=0;j<18;j++){
 const w=u*(.018+j*.014)
 fc.globalAlpha=alpha*.054*(1-j/21)
 fc.beginPath();fc.moveTo(W/2-u*.013,sourceY);fc.lineTo(W/2-w,end);fc.lineTo(W/2+w,end);fc.lineTo(W/2+u*.013,sourceY);fc.fill()
 }
 fc.globalAlpha=.52*alpha
 gleam(fc,W/2,end,u*.37,'#ffd981')
 if(end>H*.75)for(let i=0;i<52;i++){let y=H*(.756+i*.0035);if(y>end)break
 let len=(.035+.05*Math.sin(i*12+t*.004)**2)*u;fc.fillStyle='#fff0ad';fc.fillRect(W/2-len,y,len*2,1.2)}
 fc.restore()
}
let tiltX=0,tiltY=0,aimX=0,aimY=0,neutral=null,asked=false,lastAccel=null,shakeTime=-5000
let draggedPhoto=false,memory=null,taps=[],trail=[],sunPos=null,sunTime=-5000,cloudBank,cloudKey='',fallsGain
function bloom(){
 rustle=[clockNow,clockNow];windSnd(1.7)
 for(let i=0;i<46;i++){
 let pos=tips.length?tips[Math.floor(R()*tips.length)]:[W*(i%2?.1:.9),H*.74]
 parts.push({x:pos[0]+(R()-.5)*W*.14,y:pos[1]-H*R()*.24,a:R()*6.28,z:R(),flower:true,color:['#ffc3d5','#fff8ec','#ffdbbe'][i%3],age:0,v:R()*.6})
 }
 parts=parts.slice(-92)
}
function orient(e){
 if(e.beta==null||e.gamma==null)return
 if(!neutral)neutral=[e.gamma,e.beta]
 aimX=cl((e.gamma-neutral[0])/24,-1,1);aimY=cl((e.beta-neutral[1])/24,-1,1);if(!ready)motionLink(aimX,aimY)
}
function shake(e){
 if(!ready)return;const a=e.accelerationIncludingGravity||e.acceleration
 if(!a||a.x==null)return
 let v=[a.x,a.y,a.z],time=performance.now()
 if(lastAccel&&Math.hypot(...v.map((n,i)=>n-lastAccel[i]))>16&&time-shakeTime>1900){shakeTime=time;bloom()}
 lastAccel=v
}
function sense(){
 if(asked||quiet||!window.isSecureContext)return
 asked=true
 for(const [api,event,fn] of [[window.DeviceOrientationEvent,'deviceorientation',orient],[window.DeviceMotionEvent,'devicemotion',shake]]){
 if(!api)continue
 const listen=()=>window.addEventListener(event,fn,{passive:true})
 try{if(api.requestPermission)api.requestPermission().then(v=>{if(v==='granted')listen()}).catch(()=>{});else listen()}catch{}
 }
}
addEventListener('click',sense,{once:true})
addEventListener('orientationchange',()=>{neutral=null;aimX=aimY=0})
const zoom=$('photo'),full=zoom.firstElementChild
const caption=document.createElement('div')
caption.style.cssText='position:absolute;bottom:4%;width:95%;text-align:center;font:17px/1.5 serif;color:#fff7db;text-shadow:0 1px 6px #00152c'
zoom.append(caption)
let pending=null
function closePhoto(){
 if(pending)clearTimeout(pending.timer)
 pending=null
 if(memory===null)return
 memory=null;draggedPhoto=true
 zoom.classList.remove('expanded')
}
function beginPhoto(e){
 if(!e.isPrimary||e.button!==0||e.target.closest('button'))return
 const x=e.clientX,y=e.clientY
 if(onFalls(x,y)||moonSpot&&Math.hypot(x-moonSpot.x,y-moonSpot.y)<moonSpot.r+18)return
 for(const {el} of MM){
 if(el.style.visibility!=='visible'||+el.style.opacity<.09)continue
 const b=el.getBoundingClientRect()
 if(Math.hypot((x-b.left)/b.width-.5,(y-b.top)/b.height-.5)>.415)continue
 const hit={id:e.pointerId,x,y,el}
 pending=hit
 hit.timer=setTimeout(()=>{
 if(pending!==hit||!press||press.moved||draggedPhoto||el.style.visibility!=='visible'||+el.style.opacity<.09)return
 memory=cur;grab=null;draggedPhoto=true
 const box=el.getBoundingClientRect()
 caption.textContent=captions[MM.find(m=>m.el===el).id%captions.length];full.style.backgroundImage=el.style.backgroundImage
 full.style.setProperty('--dx',(box.left+box.width/2-W/2)+'px')
 full.style.setProperty('--dy',(box.top+box.height/2-H/2)+'px')
 full.style.setProperty('--small',Math.min(.75,box.width/Math.min(W*.92,H*.82,760)).toString())
 void full.offsetWidth
 zoom.classList.add('expanded')
 },180)
 return
 }
}
addEventListener('pointerdown',beginPhoto)
addEventListener('pointermove',e=>{
 if(pending&&memory===null&&Math.hypot(e.clientX-pending.x,e.clientY-pending.y)>9)closePhoto()
})
for(const event of ['pointerup','pointercancel','touchend','touchcancel','blur','pagehide','resize','lostpointercapture'])addEventListener(event,closePhoto)
document.addEventListener('visibilitychange',()=>{if(document.hidden)closePhoto()})
addEventListener('contextmenu',e=>{if(pending||memory!==null)e.preventDefault()})
addEventListener('keydown',e=>{if(e.key==='Escape')closePhoto()})
addEventListener('click',e=>{
 if(draggedPhoto||e.target.closest('button'))return
 const x=e.clientX,y=e.clientY
 if(moonSpot&&Math.hypot(x-moonSpot.x,y-moonSpot.y)<moonSpot.r+18){
 let now=performance.now();taps=taps.filter(v=>now-v<1900);taps.push(now)
 if(taps.length>=3){taps=[];$('secret').classList.remove('lit');void $('secret').offsetWidth;$('secret').classList.add('lit')}
 return
 }
 if(sunPos&&Math.hypot(x-sunPos.x,y-sunPos.y)<sunPos.r+18){sunTime=clockNow;bloom();return}
})
function dust(x,y){
 if(quiet)return
 let prev=trail[trail.length-1]
 if(prev&&Math.hypot(x-prev.x,y-prev.y)<3)return
 for(let i=0;i<3;i++)trail.push({x,y,t:clockNow,z:.4+R()*1.6,dx:R()*35-12,dy:-R()*47+8})
 trail=trail.slice(-95)
}
function finger(t){
 fc.save();fc.globalCompositeOperation='lighter'
 trail=trail.filter(q=>t-q.t<940)
 for(let q of trail){
 let u=(t-q.t)/940,x=q.x+q.dx*u,y=q.y+q.dy*u+29*u*u
 fc.globalAlpha=(1-u)**2;gleam(fc,x,y,4*q.z,'#eaa340b0');fc.fillStyle='#ffe7a1';fc.fillRect(x,y,q.z,q.z)
 }fc.restore()
}
let dawnCloud,skyPass=null
function wisp(seed,warm){
 const cv=document.createElement('canvas')
 cv.width=900;cv.height=260
 const a=cv.getContext('2d'),q=field(seed)
 for(let j=0;j<8;j++){
   const center=160+80*j+q()*38,height=12+q()*47
   for(let i=0;i<39;i++){
     const x=center+(q()-.5)*150,u=(x-80)/740
     const mass=Math.max(0,Math.sin(Math.PI*u))
     const y=154+12*Math.sin(u*8+seed)-height*mass*q()**1.6+(q()-.5)*14
     a.save();a.translate(x,y);a.rotate(-.055+.07*q())
     a.scale(1.65+q()*1.4,.32+mass*q()*.59)
     gleam(a,0,0,10+q()*37,warm?(y<135?'#fff5dc29':'#ffc7a51b'):'#b8cfea20')
     a.restore()
   }
 }
 a.globalCompositeOperation='destination-in'
 const edge=a.createRadialGradient(450,130,0,450,130,125)
 edge.addColorStop(0,'black');edge.addColorStop(.56,'black');edge.addColorStop(1,'transparent')
 a.fillStyle=edge
 // Stretch the soft boundary across the full width.
 a.translate(450,130);a.scale(3.55,1);a.translate(-450,-130)
 a.fillRect(0,0,900,260)
 return cv
}
function sunriseSky(t,p){
 const daylight=ease(cl((p-.61)/.17))
 if(!daylight){skyPass=null;return}
 if(!dawnCloud)dawnCloud=[wisp(807,true),wisp(633,true)]
 const sec=quiet?0:t*.001
 sc.save()
 for(const [i,alt] of [.135,.29].entries()){
   const breadth=Math.min(W*(i?.55:.71),H*1.05),height=breadth*.235
   const left=((sec/(154+22*i)+(i?.77:.36))%1)*(W+breadth)-breadth
   sc.globalAlpha=daylight*(FM.show?.10:.22)*(i?.72:1)
   sc.drawImage(dawnCloud[i],left+tiltX*7,alt*H-height*.5,breadth,height)
 }
 sc.restore()
 if(quiet||FM.show)return
 if(skyPass===null)skyPass=t
 if(t-skyPass>=12200||t===skyPass){
 const first=t===skyPass
 skyPass=t
 const d=first?1:-1,start=first?.08:1.08
 flocks.push({t0:t,dur:19200,d,n:5,k:.56,ph:1.32,P:[[start*W,H*.245],[W*(first?.4:.69),H*.106],[W*(first?.74:.31),H*.275],[W*(first?1.14:-.12),H*.14]]})
 nextFlock=Math.max(nextFlock,t+8500)
 }
}

function clouds(t,p,night){
 if(!cloudBank)cloudBank=wisp(486,false)
 const alpha=(.055+.025*(1-night))*(1-ease(cl((p-.61)/.17)))
 if(alpha<=0)return
 const width=Math.min(.65*W,H*.96),height=width*.22
 const x=(((quiet?0:t)/165000+.69)%1)*(W+width)-width
 sc.save();sc.globalAlpha=alpha
 sc.drawImage(cloudBank,x+tiltX*6,H*.244-height*.5+tiltY*3,width,height)
 sc.restore()
}
function gorge(a,day,L){
 const r=field(4987),height=Math.min(H*.126,W*.24),x0=.415*W
 a.save();a.translate(x0,L)
 const tint=day?['#31424b','#46555a','#656866','#797970','#a09079']:['#102238','#172a44','#233858','#2a4560','#3a5473']
 const top=x=>-height*(1-.12*Math.sin(x/height*3)+.044*Math.sin(x*.135)-.06*Math.sin(x*.05))*(x<0?1:.99-ease(cl(x/(height*1.15))))
 const end=height*1.15
 a.beginPath()
 for(let x=-x0;x<=end;x++)a.lineTo(x,top(x)+r()*2)
 a.lineTo(end,0);a.lineTo(-x0,0);a.closePath()
 let grad=a.createLinearGradient(0,-height,0,0)
 grad.addColorStop(0,tint[2]);grad.addColorStop(.46,tint[1]);grad.addColorStop(1,tint[0]);a.fillStyle=grad;a.fill()
 a.save();a.clip()
 for(let i=0;i<420;i++){
  let x=(r()-.65)*height*2.35,y=-height*1.13*r(),w=height*(.014+r()*.17),h=height*(.035+r()*.28),dx=-h*.23
  a.globalAlpha=.24+r()*.5;a.fillStyle=tint[Math.floor(r()*3)]
  a.beginPath();a.moveTo(x,y);a.lineTo(x+w*.49,y-h*.14);a.lineTo(x+w,y-h*.06);a.lineTo(x+w*.8+dx,y+h*.89);a.lineTo(x+dx,y+h);a.closePath();a.fill()
  a.globalAlpha=.24;a.fillStyle=tint[4];a.beginPath();a.moveTo(x,y);a.lineTo(x+w*.49,y-h*.14);a.lineTo(x+w,y-h*.06);a.lineTo(x+w*.23,y+h*.025);a.fill()
 }
 a.restore()
 for(let i=0;i<430;i++){
 const x=-x0+r()*(x0+end),y=top(x)+2,h=height*(.025+r()**2*.22)
 if(Math.abs(x)<height*.09||y>-3)continue
 a.fillStyle=day?(r()<.5?'#253c3b':'#334b42'):(r()<.5?'#102437':'#1b3144')
 for(let j=0;j<6;j++){
 let w=h*(.048+j*.025),v=y-h+j*h*.135
 a.beginPath();a.moveTo(x,v);a.lineTo(x-w,v+h*.33);a.lineTo(x+w,v+h*.3);a.fill()
 }}
 for(let i=0;i<1650;i++){
 let x=-x0+r()*(x0+end),y=top(x)+r()**2*height*.94
 if(y>0||Math.abs(x)<height*(.09+(.15+y/height*.14)))continue
 a.fillStyle=day?['#203638','#345344','#50654b','#667350'][i%4]:['#0f2335','#12293b','#1c3348','#233952'][i%4]
 a.globalAlpha=.44+r()*.52;a.beginPath();a.arc(x,y,height*(.006+.042*r()),0,6.29);a.fill()
 }
 a.restore()
}
function falls(t,light,L){
 const h=Math.min(H*.126,W*.24),x=.415*W+tiltX*6-1,y=L-h+tiltY*2.58,q=field(405)
 const time=quiet?0:t
 lc.save();lc.translate(x,y);lc.lineCap='round'
 function path(u,z,fan){
  const s=u*(.15+.85*u),bend=.063*(1-Math.exp(-u*6))-.036*s
  const spread=.057+.029*s+.082*s*s*s
  const drift=Math.sin(15*z+time*.002-9*u)*.006*s+.008*Math.sin(5*u+4*z)*s
  return [h*(bend+spread*z+fan*(.037+.098*s)+drift),h*(.017+.983*s)-s*tiltY*2.58]
 }
 const core=lc.createLinearGradient(0,0,0,h)
 core.addColorStop(0,'#daeef9');core.addColorStop(.25,'#badfe9');core.addColorStop(.77,'#a3cce3');core.addColorStop(1,'#f1fbff')
 for(let i=0;i<77;i++){
  const fan=i<9?-1:i<18?1:0,z=(q()*2-1)*(fan?.29:.87),a=q(),b=q()
  lc.beginPath()
  for(let k=0;k<=24;k++)lc.lineTo(...path(k/24,z,fan))
  lc.strokeStyle=core;lc.lineWidth=Math.max(.52,h*(.007+.012*a))
  lc.globalAlpha=(fan?.071:.125)*(1+light*.87)*(.42+b);lc.stroke()
  const v=(time*(.00089+a*.00052)+b)%1
  lc.beginPath()
  for(let k=0;k<=5;k++)lc.lineTo(...path(Math.min(1,v+k*(.009+b*.015)),z,fan))
  lc.lineWidth=.32+.62*a;lc.globalAlpha=(.16+.39*light)*Math.sin(Math.PI*v)*(.4+b*.65);lc.strokeStyle='#f1fbff';lc.stroke()
 }
 lc.restore()
}
function poolRipples(t,L){
 const h=Math.min(H*.126,W*.24),toe=W*.415+.027*h+tiltX*6-1,time=quiet?0:t,q=field(515)
 lc.save()
 for(let i=0;i<46;i++){
  const v=(time*(.00024+.00019*q())+q())%1,drift=(q()-.5)*(.33+.32*v)+v*v*.19
  const x=toe+h*(drift+.039*Math.sin(v*5+q()*6)),y=L-h*v*(.14+.17*q())
  lc.globalAlpha=(.08+.068*q())*Math.sin(Math.PI*v)**1.3
  gleam(lc,x,y,h*(.05+v*.154),'#e4f5ff')
 }
 lc.translate(toe,L);lc.scale(1,.21);lc.globalAlpha=.65
 gleam(lc,0,0,.32*h,'#e9faff')
 lc.globalAlpha=.23;gleam(lc,0,0,.49*h,'#c7eaff');lc.restore()
 lc.save();lc.strokeStyle='#ddf6ff';lc.lineWidth=.7
 for(let j=0;j<5;j++){
 let u=(time*.00035+j*.2)%1
 lc.globalAlpha=(1-u)*.46;lc.beginPath();lc.ellipse(toe,L+h*u*.085,h*(.15+u*.4),h*(.013+u*.046),0,.12,3.05);lc.stroke()
 }
 lc.restore()
}
function startFalls(){
 if(fallsGain||!ok())return
 let c=AU.c,source=nz(),filter=c.createBiquadFilter(),gain=c.createGain()
 filter.type='bandpass';filter.frequency.value=1250;filter.Q.value=.44;gain.gain.value=0
 source.connect(filter).connect(gain).connect(AU.m);source.start();fallsGain=gain
}
const nest=[-1e5,-1e5]
let quietAt=0,visitor=0,visitorX=0,visitorY=0,visitorTime=0
const verse=document.createElement('div')
verse.innerHTML='<p>'+spw('तुम्हारे हिस्से की धूप कभी कम न हो।')+'</p>'
verse.id='afterglow'
$('stage').append(verse)
const letter=document.createElement('div')
letter.id='fallLetter'
letter.lang='hi'
letter.textContent='एक साल और बीत गया,\nदोस्ती और गहरी हो गई।\nरामू काका, नया साल मुबारक!\nतीसरा भी साथ में मनाते हैं।'
$('stage').append(letter)
let letterHold=null
function hideLetter(){
 if(letterHold)clearTimeout(letterHold.timer)
 letterHold=null
 letter.classList.remove('go')
 $('stage').classList.remove('reading')
}
function onFalls(x,y){
 const height=Math.min(H*.126,W*.24)
 return Math.abs(x-(W*.415+tiltX*6-1+height*.035))<=Math.max(26,height*.26)&&y>=H*.756-height-9&&y<=H*.756+9
}
addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!onFalls(e.clientX,e.clientY)||e.target.closest('button'))return
 const held=letterHold={id:e.pointerId,x:e.clientX,y:e.clientY}
 held.timer=setTimeout(()=>{
   if(ready&&letterHold===held&&memory===null){$('stage').classList.add('reading');letter.classList.add('go')}
 },380)
})
addEventListener('pointermove',e=>{
 if(letterHold&&e.pointerId===letterHold.id&&Math.hypot(e.clientX-letterHold.x,e.clientY-letterHold.y)>14)hideLetter()
})
for(const name of ['pointerup','pointercancel','touchend','touchcancel','blur','resize','pagehide','lostpointercapture'])window.addEventListener(name,hideLetter,true)
document.addEventListener('visibilitychange',hideLetter)
function delaySecret(){if(quietAt)quietAt=clockNow}
for(const name of ['pointerdown','wheel','keydown'])addEventListener(name,delaySecret,{passive:true})
function extraSun(t,p){
 fc.save()
 if(!returnToLeaves&&!quiet){
   const hold=!letterHold&&touchPoint?.still&&handNow()-touchPoint.at>670&&memory===null
   const delta=Math.min(60,t-visitorTime);visitorTime=t
   visitor=cl(visitor+(hold?delta/1350:-delta/900))
   if(hold){visitorX=touchPoint.x;visitorY=touchPoint.y}
   if(visitor>0){
     fc.save();const u=ease(visitor)
     fc.globalAlpha=cl(visitor*3)
     wings(visitorX*u+W*.12*(1-u),H*.72*(1-u)+(visitorY-14)*u-H*.24*Math.sin(u*Math.PI),12,'#ffcb7a',1.1+Math.sin(t*.014)*(1-u),.26*(1-u))
     fc.restore()
   }
 }
 if(sunPos&&!quiet){
  const light=cl((p-.78)/.2)
  fc.save();fc.globalCompositeOperation='lighter'
  for(let j=0;j<8;j++){
    const x=sunPos.x,y=sunPos.y,b=(j-3.5)*W*.19+Math.sin(t*.0004+j)*17
    const ray=fc.createLinearGradient(x,y,x,y+H*.63)
    ray.addColorStop(0,'#ffeab200');ray.addColorStop(.65,'#ffcc68');ray.addColorStop(1,'#ffce6a00')
    fc.globalAlpha=.058*light;fc.fillStyle=ray;fc.beginPath();fc.moveTo(x,y);fc.lineTo(x+b,y+H*.65);fc.lineTo(x+b+W*.07,y+H*.65);fc.fill()
  }
  for(let i=0;i<37;i++){
   fc.globalAlpha=light*(.32+.27*Math.sin(i+t*.002))
   gleam(fc,W*((i*.618+t*.000018)%1),H*(.79-((i*.217+t*.000033)%.37)),3,'#ffdb79')
  }
  fc.restore()
 }
 if(!quiet)nest.slice(0,2).forEach((at,i)=>{
   const a=(t-at)/1000,dir=i?-1:1
   if(a<0||a>9)return
   const flight=Math.sin(Math.PI*a/9)
   for(let j=0;j<4;j++){
     const x=W*((i?.89:.11)+dir*(flight*(.52+j*.056)+j*.014))
     const y=H*(.73-flight*(.34+.037*j)-.02*j)+6*Math.sin(a*3+j)
     fc.strokeStyle='#252e38';fc.lineWidth=1.6;fc.beginPath()
     const z=flight*4*Math.sin(t*.016+j)
     fc.moveTo(x-6,y+z);fc.quadraticCurveTo(x-2,y-1,x,y+2);fc.quadraticCurveTo(x+2,y-1,x+6,y+z);fc.stroke()
   }
   if(a>2&&a<7&&(!nest[i+2]||t-nest[i+2]>1550)){nest[i+2]=t;chirpAny(dir*(flight*1.35-.8),.018)}
 })
 if(quietAt&&TX.end){
   const q=(t-quietAt-15000)/1000
   if(q>0&&q<9){
     const u=ease(cl(q/5))
     if(!quiet&&sunPos)for(let i=0;i<2;i++){
       fc.globalAlpha=1-u
       wings(W*.5+(i?1:-1)*W*.126*Math.sin(u*6),H*.5+(sunPos.y-H*.5)*u,12*(1-u),i?'#96eada':'#ffc47f',t*.011+i,0)
     }
     verse.classList.add('go')
     verse.style.top='29%';verse.style.opacity=cl(q/2)*(1-cl((q-7)/2))
   }else{verse.style.opacity=0;verse.classList.remove('go')}
 }
 fc.restore()
}
function sunlight(t){
 if(!sunPos)return
 let v=(t-sunTime)/2300;if(v<0||v>=1)return
 const {x,y,r}=sunPos;fc.save();fc.globalCompositeOperation='lighter'
 fc.globalAlpha=Math.sin(Math.PI*Math.sqrt(v))*.64;gleam(fc,x,y,r*(2+v*8),'#ffda80')
 for(let j=0;j<22;j++){
 let angle=j*2.4+t*.00009,length=r*(1+v*(j%4+3)),a=fc.createLinearGradient(0,0,length,0)
 a.addColorStop(0,'#fffde8ab');a.addColorStop(1,'transparent')
 fc.save();fc.translate(x,y);fc.rotate(angle);fc.fillStyle=a;fc.beginPath();fc.moveTo(0,0);fc.lineTo(length,-7);fc.lineTo(length,7);fc.fill();fc.restore()
 }fc.restore()
}
function wings(x,y,s,color,phase,bank){
 fc.save();fc.translate(x,y);fc.rotate(bank)
 for(let side of [-1,1]){
 fc.save();fc.scale(side*(.21+.79*Math.abs(Math.sin(phase))),1)
 fc.fillStyle=color;fc.strokeStyle='#342b38';fc.lineWidth=.92
 fc.beginPath();fc.moveTo(0,0);fc.bezierCurveTo(s*.66,-s*1.4,s*1.7,-s*1.45,s*.88,-s*.05);fc.bezierCurveTo(1.42*s,.94*s,.21*s,.99*s,0,0);fc.fill();fc.stroke()
 fc.fillStyle='#fff8dd';fc.beginPath();fc.arc(.84*s,-.63*s,s*.113,0,6.29);fc.fill()
 fc.strokeStyle='#45314caa';fc.beginPath();fc.moveTo(0,0);fc.lineTo(s*.88,-s*.05);fc.moveTo(0,0);fc.lineTo(s*.68,-s*.85);fc.stroke();fc.restore()
 }
 fc.fillStyle='#30243a';fc.fillRect(-.85,-s*.45,1.7,s*.95);fc.restore()
}
function together(t,p){
 let U=Math.min(W,H),x=.181*W,y=.785*H
 const arrive=ease(cl(ray*1.5)),fly=ease(cl((ray-.57)/.43)),credit=TX.shown===4
 let c=credit?ease(cl((t-windStart)/2100)):0
 let bye=blowAway&&credit?ease(cl((t-windStart)/2800)):0
 if(quiet||bye>=1)return
 if(fly<1){fc.save();fc.globalAlpha=1-fly;fc.translate(x,y+U*.022);fc.rotate(-.24);fc.fillStyle='#406952';fc.beginPath();fc.ellipse(0,0,U*.049,U*.012,0,0,6.29);fc.fill();fc.restore()}
 if(blowAway&&credit)c=1
 for(let i=0;i<2;i++){
 if(i&&!arrive)continue
 let angle=t*.00117+i*2.75
 let X=x+(i?1:0)*U*.061,Y=y
 if(i){X+=(W*.94-X)*(1-arrive);Y-=H*.18*Math.sin(Math.PI*arrive)}
 let ax=W*(.5+.189*Math.cos(angle)+.088*Math.sin(t*.0008)),ay=H*(.81+.057*Math.sin(angle*1.42))
 X+=(ax-X)*fly;Y+=(ay-Y)*fly
 X+=(W*(i?.87:.13)+U*.042*Math.sin(angle)-X)*c
 Y+=(H*.526+U*.061*Math.cos(angle)-Y)*c
 X+=(W*.5-X)*bye+Math.sin(bye*6.28)*(i?1:-1)*U*.07
 Y+=(H*.39-Y)*bye
 fc.save();fc.globalAlpha=1-bye
 wings(X,Y,Math.min(15,U*.03)*(1-bye*.81),i?'#81d8ff':'#ffb458',fly||i?t*.011+i:t*.0016,.35*Math.sin(angle))
 fc.restore()
 }
}
function frame(real){if(running){requestAnimationFrame(frame);if(document.hidden)return;}const t=timeStep(real);
 tiltX+=(aimX-tiltX)*.08;tiltY+=(aimY-tiltY)*.08
 if(fallsGain)fallsGain.gain.setTargetAtTime(.022+.025*cur,AU.c.currentTime,.35)
  const dt=Math.min(.05,(t-(lt||t))/1000);lt=t;const gap=tgt-cur,limit=memory===null ? swipeRate*dt : 0
 if(Math.abs(gap)<.0001)cur=tgt
 else cur+=Math.sign(gap)*Math.min(limit,Math.abs(gap)*(1-Math.exp(-dt*12)))
 const p=Math.min(cur,1),ex=0;if(!LK&&cur===1&&tgt===1){LK=1;tgt=cur=1}
  // sky gradient
  const g=sc.createLinearGradient(0,0,0,yH+40);g.addColorStop(0,rgb(ramp(TOP,p)));g.addColorStop(1,rgb(ramp(BOT,p)));sc.fillStyle=g;sc.fillRect(0,0,W,H);
  const night=1-cl((p-.5)/.28),px=W/2+tiltX*3,py=yH+H*.1+tiltY*2,rot=Math.min(p,.8)*.3,cs=Math.cos(rot),sn=Math.sin(rot);
  const P=(fx_,fy_)=>[px+fx_*cs-fy_*sn,py+fx_*sn+fy_*cs];
  if(night>0){
    galaxy(t,night);drawSky(t,night,px,py,rot);constellations(t,night,px,py,rot);
    // shooting star
    if(ready&&t>nextShoot&&MT.length<4&&night>.25){MT.push({x:W*(.08+R()*.84),y:H*(.03+R()*.3),t,d:700+R()*600,vx:W*(.16+R()*.2),vy:H*(.06+R()*.1),L:.7+R()*.6});nextShoot=t+1200+R()*2600}
    MT=MT.filter(m=>{const a=(t-m.t)/m.d;if(a>1)return false;const x=m.x+a*m.vx,y=m.y+a*m.vy,tl=m.L*.35,tx=x-m.vx*tl,ty=y-m.vy*tl,gr=sc.createLinearGradient(x,y,tx,ty);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(1,'rgba(160,190,255,0)');sc.globalAlpha=night*Math.min(1,a*8)*(1-a*a);sc.strokeStyle=gr;sc.lineWidth=1.8;sc.lineCap='round';sc.beginPath();sc.moveTo(x,y);sc.lineTo(tx,ty);sc.stroke();sc.fillStyle='#fff';sc.beginPath();sc.arc(x,y,1.6,0,6.283);sc.fill();return true});
  }
  sc.globalAlpha=1;
  // moon
  const mu=cl(p/.62),ma=1-cl((p-.64)/.08),mx=W*(.1+1.02*mu)+tiltX*4,Rm=W*.75,cyM=yH-H*.36+Rm,my=cyM-Math.sqrt(Math.max(0,Rm*Rm-(mx-W/2)*(mx-W/2))),mr=Math.min(W,H)*(.03+.026*mu),mk=.12+.88*cl(p/.5);
  if(ma>0){sc.globalAlpha=ma;let r=sc.createRadialGradient(mx,my,mr*.5,mx,my,mr*5);r.addColorStop(0,`rgba(190,210,255,${.06+.3*mk})`);r.addColorStop(1,'rgba(190,210,255,0)');sc.fillStyle=r;sc.fillRect(mx-mr*5,my-mr*5,mr*10,mr*10);
    const ed=sc.createRadialGradient(mx-mr*.3,my-mr*.3,mr*.1,mx,my,mr);ed.addColorStop(0,'rgba(150,170,220,.13)');ed.addColorStop(1,'rgba(90,105,160,.05)');sc.fillStyle=ed;sc.beginPath();sc.arc(mx,my,mr,0,6.283);sc.fill();const am=mr*Math.cos(Math.PI*mk),lit=()=>{sc.beginPath();sc.arc(mx,my,mr,-1.5708,1.5708,false);sc.ellipse(mx,my,Math.max(.01,Math.abs(am)),mr,0,1.5708,-1.5708,am>0)};sc.save();sc.shadowColor='rgba(235,240,255,.9)';sc.shadowBlur=mr*.35;sc.fillStyle='#efeadb';lit();sc.fill();sc.restore();sc.save();lit();sc.clip();const lg=sc.createRadialGradient(mx+mr*.25,my-mr*.2,mr*.1,mx,my,mr*1.05);lg.addColorStop(0,'rgba(255,252,238,1)');lg.addColorStop(1,'rgba(205,200,185,1)');sc.fillStyle=lg;sc.fillRect(mx-mr,my-mr,mr*2,mr*2);sc.fillStyle='rgba(120,118,125,.2)';[[-.35,-.25,.3],[.3,.15,.34],[.05,.5,.2],[-.1,-.6,.16],[.5,-.35,.14]].forEach(c=>{sc.beginPath();sc.arc(mx+c[0]*mr,my+c[1]*mr,c[2]*mr,0,6.283);sc.fill()});sc.restore();sc.globalAlpha=1}
  moonSpot=ma>.12?{x:mx,y:my,r:mr}:null
  if(night>0)stardust(t,night)
  // sun
  if(p<.76){dawnAt=null;ray=0}
  if(p>.85&&dawnAt===null)dawnAt=t
  const rising=dawnAt===null?0:(t-dawnAt)*.001
  ray=ease(cl((rising-3.5)/3.65))
  const su=Math.min(ease(cl((p-.72)/.28)),.47+.53*ease(cl(rising/5.8))),sr=Math.min(W,H)*.085,sy=yH+sr*2.4-su*(H*.3+sr*2.4),sx=W/2;
  if(su>0){const r=sc.createRadialGradient(sx,sy,sr*.4,sx,sy,sr*6);r.addColorStop(0,'rgba(255,214,140,.75)');r.addColorStop(.4,'rgba(255,160,100,.25)');r.addColorStop(1,'rgba(255,160,100,0)');sc.fillStyle=r;sc.fillRect(sx-sr*6,sy-sr*6,sr*12,sr*12);
    const d=sc.createRadialGradient(sx,sy,0,sx,sy,sr);d.addColorStop(0,'#fffbe6');d.addColorStop(1,'#ffd27a');sc.fillStyle=d;sc.beginPath();sc.arc(sx,sy,sr,0,6.283);sc.fill()}
  const mv=Math.abs(p-lp)>.0006,f=p<.4?1-p/.4:p<.52?0:cl((p-.52)/.38)
  if(mv)lp=p
  sunPos=su>.48?{x:sx,y:sy,r:sr}:null
  clouds(t,p,night);sunriseSky(t,p)
  mountainLake(t,p,mx,ma,su)
  fc.clearRect(0,0,W,H);firstRay(t,p);springLife(t,p);driftLeaves(t,p);flight=[]
  // text
  if(su>.02&&rising>3&&!FM.on&&t>nextFlock&&flocks.length<3){const kk=nf++<2?.28+R()*.18:.5+R()*.5,d=R()>.5?1:-1,lo=R()<.5,sx0=lo?W*(.1+R()*.8):(d>0?-.1:1.1)*W,ex=(d>0?1.1:-.1)*W,rr=()=>H*(.04+R()*.42);flocks.push({t0:t,dur:12000+26000*(1-kk),d,n:3+(R()*7|0),k:kk,P:[[sx0,lo?yH-H*.02:rr()],[sx0+d*W*(.1+R()*.25),lo?H*(.15+R()*.3):rr()],[sx0+d*W*(.4+R()*.3),rr()],[ex,H*(R()*.3)]],ph:R()*9});nextFlock=t+4000+R()*5000*(1.4-su)}
  flocks=flocks.filter(F=>{const a=(t-F.t0)/F.dur;if(a>1)return false;const b=1-a,B=i=>b*b*b*F.P[0][i]+3*b*b*a*F.P[1][i]+3*b*a*a*F.P[2][i]+a*a*a*F.P[3][i];const x=B(0),yb=B(1);F.px=x/W;fc.fillStyle='#241d30';fc.globalAlpha=.82*Math.min(1,a*10,(1-a)*10,su*8);for(let i=0;i<F.n;i++){const r=(i+1)>>1,sd=i%2?1:-1,bx=x-F.d*r*24*F.k+Math.sin(t/1300+i*2)*3,by=yb+(i?sd*r*10*F.k:0)+Math.sin(t/900+i+F.ph)*3,w=9*F.k*(.85+((i*37)%5)/20),fl=Math.sin(t/(95+(i*13)%40)+i*1.3+F.ph),m=1.2*F.k;const elapsed=(t-(F.scatter??-10000))/1000,spread=elapsed<3?Math.sin(elapsed*Math.PI/3)*Math.min(W,H)*.29:0
 const offX=spread*Math.cos(i*2.4),offY=spread*Math.sin(i*2.4)
 flight.push({x:bx+offX,y:by+offY,f:F});fc.save();fc.translate(offX,offY);fc.beginPath();fc.moveTo(bx,by-m);fc.quadraticCurveTo(bx-w*.55,by-w*.5-fl*w*.35,bx-w,by+fl*w*.6);fc.quadraticCurveTo(bx-w*.5,by-w*.15-fl*w*.25,bx,by+m*1.2);fc.quadraticCurveTo(bx+w*.5,by-w*.15-fl*w*.25,bx+w,by+fl*w*.6);fc.quadraticCurveTo(bx+w*.55,by-w*.5-fl*w*.35,bx,by-m);fc.fill();fc.beginPath();fc.ellipse(bx,by+m*.6,m*1.1,m*2,0,0,6.283);fc.fill();fc.restore()}return true});fc.globalAlpha=1;
  form(t,p);if(GU.on){const w=(t-GU.t0)/1000;if(w>3.3)GU.on=0;else windDraw(GU.S,w)}if(flocks.length&&t>nc){const F=flocks[Math.random()*flocks.length|0];nc=t+900+Math.random()*2600;chirpAny((F.px-.5)*1.6,.008+.02*F.k)}
  memTick(t,p);
  if(mv){const fl=1-sm(cl((p-.66)/.32)),bc=ramp(BOT,p),mm=.42+.2*cl((p-.55)/.3),fg=$('fog').style;fg.opacity=(fl*.45).toFixed(3);fg.setProperty('--fc',rgb([0,1,2].map(i=>bc[i]*(1-mm)+[205,218,245][i]*mm)))}
  fade('m1',.02,.08,.14,.2,p);fade('m2',.24,.3,.4,.46,p);fade('m3',.5,.56,.62,.68,p);
  txt(t,p,ex);windNames(t);sunlight(t);extraSun(t,p);together(t,p);finger(t);$('hint').style.opacity=.7*(1-cl(p/.03));
  }

$('stage').inert=true;$('hint').style.visibility='hidden'
function prepareSky(){if(!running)frame(performance.now())}
 if(window.requestIdleCallback)requestIdleCallback(prepareSky,{timeout:1400})
 else requestAnimationFrame(prepareSky)
function wake(context,muted){
 if(running)return
 if(AU.m)AU.m.gain.setTargetAtTime(muted?0:.9,AU.c.currentTime,.6)
 shared=context;running=true;AU.on=muted?0:1;wall=performance.now();nextShoot=Infinity
 requestAnimationFrame(frame)
 if(!muted&&context){try{unlock()}catch{}}
}
return {
 dive(value){filterWater(AU.lake,AU.c,value)},share(c){shared=c},warmPhotos,motion:sense,
 skyPoints(){
  return (SKL||[]).map(s=>[.5+(s.x+tiltX*3)/W,(yH+s.y+tiltY*2)/H+.1])
   .filter(([x,y])=>x>.02&&x<.98&&y>.02&&y<.56)
 },
 wake,begin(c,muted){
 wake(c,muted)
 ready=true;nextShoot=clockNow+3400
 if(muted)AU.on=0
 }
}

})()
function motionLink(x,y){lean=5*x;vertical=4*y}

const $=id=>shadow.getElementById(id),c=$('scene'),g=c.getContext('2d')
let seed=42,r=()=> (seed=seed*16807%2147483647)/2147483647,W,H,D,t=0,last=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,ac,vol,filter,on=false,pan=0
let wind,master
function noise(hz,type,level){
let a=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate),v=b.getChannelData(0)
for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1
let f=ac.createBiquadFilter(),gain=ac.createGain();f.type=type;f.frequency.value=hz;gain.gain.value=level;a.buffer=b;a.loop=true;a.connect(f).connect(gain).connect(bed);a.start();loops.push(a);return {gain:gain.gain,hz:f.frequency}}
let playing,boltBuffer,requestId=0

async function loadBolt(){
 const response=await fetch('assets/thunder.mp3')
 if(!response.ok)throw Error('Thunder unavailable')
 return ac.decodeAudioData(await response.arrayBuffer())
}
async function playThunder(near,location){
 if(!on||!ac)return
 let ticket=++requestId
 try{
 const buf=await boltBuffer
 if(!on||ticket!==requestId)return
 const time=ac.currentTime
 if(playing){playing.gain.gain.setTargetAtTime(0,time,.028);playing.src.stop(time+.15)}
 const src=ac.createBufferSource(),gain=ac.createGain()
 src.buffer=buf
 gain.gain.value=0
 gain.gain.setTargetAtTime(near?1:.78,time,.006)
 src.connect(gain)
 if(ac.createStereoPanner){const side=ac.createStereoPanner();side.pan.value=Math.min(.93,Math.max(-.93,location/W*2-1));gain.connect(side).connect(bed)}else gain.connect(bed)
 src.start(time,near?1.735:1.59)
 playing={src,gain}
 src.onended=()=>{if(playing?.src===src)playing=null}
 }catch(err){console.warn('Thunder playback',err)}
}
function startNatureAudio(){
if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();boltBuffer=loadBolt();boltBuffer.catch(()=>{});master=ac.createGain();master.gain.value=0;waterFilter=ac.createBiquadFilter();waterFilter.frequency.value=19000;master.connect(waterFilter).connect(ac.destination);bed=ac.createGain();bed.connect(master);wind=noise(500,"bandpass",.1);vol=noise(3700,"highpass",0).gain}

ac.resume().catch(()=>{});on=true;master.gain.setTargetAtTime(.65,ac.currentTime,.42)}
function svg(body,v){let im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+v.split(' ')[2]+'" height="'+v.split(' ')[3]+'" viewBox="'+v+'">'+body+'</svg>');return im}
const sun=svg('<defs><radialGradient id="s"><stop stop-color="#fff6ce"/><stop offset=".18" stop-color="#fff6ce"/><stop offset=".19" stop-color="#ffdc99" stop-opacity=".65"/><stop offset="1" stop-color="#ffbf80" stop-opacity="0"/></radialGradient></defs><circle cx="250" cy="250" r="250" fill="url(#s)"/>','0 0 500 500')
let branches='M48 400L50 0L53 400Z'
for(let i=0;i<175;i++){let y=r()*360,w=(4+y*.13)*(.35+r()*.65)*(r()<.5?-1:1);branches+='M50 '+y;for(let j=1;j<=12;j++)branches+='L'+(50+w*j/12)+' '+(y+Math.abs(w)*(.6*j/12+r()*.32));branches+='L50 '+(y+15)+'Z'}
let pine=svg('<path fill="#071c29" d="'+branches+'"/>','0 0 100 410')
let cloud=svg('<defs><filter id="a" x="-40%" y="-80%" width="180%" height="260%"><feTurbulence baseFrequency=".008 .022" numOctaves="5" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="122"/><feGaussianBlur stdDeviation="5"/></filter></defs><g filter="url(#a)" fill="white">'+Array.from({length:45},()=>'<ellipse cx="'+(120+r()*550)+'" cy="'+(104+r()*35)+'" rx="'+(30+r()*88)+'" ry="'+(8+r()*41)+'"/>').join('')+'</g>','0 0 800 240')
let layers=[]
function resize(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio,2);c.width=W*D;c.height=H*D;g.scale(D,D);seed=324;layers=[]
for(let k=0;k<4;k++){let a=document.createElement('canvas');a.width=(W+80)*D;a.height=H*.67*D;let p=a.getContext('2d');p.scale(D,D)
let ys=[],h=0;for(let x=0;x<W+81;x++){let u=(x-40)/W;h=h*.95+r()*4-2;let y=H*(.37+k*.072-.22*Math.abs(u-.5)+.034*Math.sin(u*10+k*4)+.018*Math.sin(u*24+2*k)+.007*Math.sin(u*63))+h;ys.push(y);p.fillStyle='#10293b';p.fillRect(x,y,1.1,H)}
if(k<2){for(let x=0;x<W+80;x+=2){p.fillStyle='rgba(244,248,255,'+(.1+r()*.46)+')';p.beginPath();p.moveTo(x,ys[x]);p.lineTo(x+3,ys[x+2]||ys[x]);p.lineTo(x-20,ys[x]+H*(.01+r()*.07));p.fill()}}
else if(pine.naturalWidth)for(let x=0;x<W+80;x+=2){let z=H*(.012+r()**3*(.055+(k-2)*.27*Math.abs((x-40)/W-.5)**2*4));p.drawImage(pine,x-z*.125,ys[x]-z*.93,z*.25,z)}
layers.push(a)}}
pine.onload=resize;onresize=()=>{if(!done&&(W!==innerWidth||H!==innerHeight))resize()};resize()
const colors=[['18365c','94bad4','ffcfb4'],['544f88','f6abb0','ffe4be'],['167caa','92d7df','ffe4a2'],['142d40','436479','aac1bd'],['091124','303858','888ca5'],['642f47','e37b49','ffda97']]
const yearLayer=document.createElement('canvas'),lastDigit=document.createElement('canvas'),soft=document.createElement('canvas')
let cacheKey=''
function paintYear(S,f){
 const key=[W,H,D,activeSlot,Math.round(lift*1000),Math.round(f*1200),f===1].join('/')
 if(key===cacheKey)return
 const unit=.604*S,base=S*1.035,mid=W/2,x=mid+1.5*unit
 for(const layer of [yearLayer,lastDigit]){
 const w=Math.ceil(W*D),h=Math.ceil(S*1.16*D)
 const ctx=layer.getContext('2d',{willReadFrequently:layer===yearLayer})
 if(layer.width!==w||layer.height!==h||!ctx.reset){layer.width=w;layer.height=h}else ctx.reset()
 }
 const p=yearLayer.getContext('2d'),a=lastDigit.getContext('2d')
 function ink(ctx){
 ctx.scale(D,D);ctx.font='bold '+S+'px Arial, Helvetica, sans-serif';ctx.textAlign='center'
 let shade=ctx.createLinearGradient(0,.29*S,0,base)
 shade.addColorStop(0,'#fffef9');shade.addColorStop(.64,'#fafcff');shade.addColorStop(1,'#dceaf3')
 ctx.fillStyle=shade;ctx.shadowColor='rgba(9,26,42,.48)';ctx.shadowOffsetY=S*.025*D;ctx.shadowBlur=S*.04*D
 }
 ink(p);ink(a)
 for(let slot=0;slot<4;slot++){
 const x=mid+(slot-1.5)*unit,value=[2,0,2,6+f][slot]+(activeSlot===slot?lift:0)
 if(Number.isInteger(value)){p.fillText(String((value+10)%10),x,base);continue}
 for(let digit=Math.floor(value);digit<=Math.ceil(value);digit++){
 const shift=digit-value,n=(digit+10)%10
 if(Math.abs(shift)>=1)continue
 a.clearRect(0,0,W,S*1.16)
 a.globalAlpha=Math.min(1,(1-Math.abs(shift))*7);a.fillText(String(n),x,base+shift*S*.725);a.globalAlpha=1
 const mask=a.createLinearGradient(0,0,0,S*1.16)
 const fade=Math.min(1,Math.abs(shift)*8)
 const stops=shift<0?[[0,0],[.27,1-fade],[.44,1],[1,1]]:[[0,1],[.81,1],[.915,1-fade],[1,0]]
 for(const [offset,alpha] of stops)mask.addColorStop(offset,'rgba(0,0,0,'+alpha+')')
 a.save();a.globalCompositeOperation='destination-in';a.shadowColor='transparent';a.fillStyle=mask;a.fillRect(0,0,W,S*1.16);a.restore()
 soft.width=Math.max(1,Math.round(W/(S*.032)));soft.height=36
 soft.getContext('2d').drawImage(lastDigit,0,0,soft.width,soft.height)
 p.save();p.shadowColor='transparent';p.globalAlpha=.44*fade;p.drawImage(soft,0,0,W,S*1.16);p.globalAlpha=1;p.drawImage(lastDigit,0,0,W,S*1.16);p.restore()
 }
 }
 scanYear(S);cacheKey=key
}
const skin=document.createElement('canvas')
let ridge=[],targets=[]
function scanYear(S){
 let w=yearLayer.width,h=yearLayer.height,data=yearLayer.getContext('2d').getImageData(0,0,w,h).data
 if(skin.width!==w||skin.height!==h){skin.width=w;skin.height=h}ridge=[];targets=[]
 for(let x=0;x<w;x+=Math.max(1,Math.round(D))){
 for(let y=0;y<h*.86;y+=2)if(data[(y*w+x)*4+3]>166){
 let px=x/D,py=y/D,slot=Math.floor((px-W/2)/(.604*S)+2)
 ridge.push([px,py])
 if(!targets[slot]||py<targets[slot][1])targets[slot]=[px,py]
 break
 }}
}
function weathering(seconds,old){
 return old?ramp(seconds,14,161)*(1-ramp(seconds,163,180)):0
}
function material(S,floor,ice,rain,gust,night,old){
 let a=skin.getContext('2d'),wear=weathering(t,old),winterWhite=1-ramp(Math.min(t,180-t),10,24)
 a.clearRect(0,0,skin.width,skin.height);a.drawImage(yearLayer,0,0)
 a.save();a.scale(D,D);a.globalCompositeOperation='source-atop'
 seed=643
 if(rain){
 a.fillStyle='rgba(49,62,66,'+rain*(.08+.078*wear)+')';a.fillRect(0,0,W,1.2*S)
 for(let i=0;i<530;i++){
 let x=W/2+(r()-.5)*2.4*S,y=(.26+r()*.78)*S,z=r()
 a.fillStyle='rgba(71,48,26,'+rain*z*.105*wear+')';a.beginPath();a.ellipse(x,y,z*S*.018,z*z*S*.057,0,0,7);a.fill()
 if(i<165){y=S*((y/S+t*(.12+z*.35))%1.15)
 a.fillStyle='rgba(202,236,255,'+rain*.54+')';a.fillRect(x,y,1.1,S*z*.108);a.beginPath();a.arc(x,y+S*z*.108,1+z,0,7);a.fill()}
 }}
 if(ice){
 a.fillStyle='rgba(148,203,242,'+ice*.14*(1-winterWhite)+')';a.fillRect(0,0,W,S*1.2)
 for(let i=0;i<560;i++){a.fillStyle='rgba(255,255,255,'+ice*r()+')';a.fillRect(W/2+(r()-.5)*S*2.4,r()*S,2,2)}
 }
 if(gust&&old){for(let i=0;i<32;i++){
 let x=((r()+t*.27)%1)*W,y=r()*S;a.fillStyle='rgba(191,132,65,'+gust*.12*wear+')';a.fillRect(x,y,S*.32,1+r()*3)
 }}
 if(wear>0){
 a.globalAlpha=wear;seed=251
 a.fillStyle='rgba(116,91,60,.068)';a.fillRect(0,0,W,S*1.15)
 for(let i=0;i<470;i++){
 let px=W/2+(r()-.5)*S*2.42,py=S*(.31+.72*r()),size=S*(.002+.012*r()**3)
 a.fillStyle='rgba(77,60,39,'+(.024+.104*r())+')'
 a.beginPath();a.ellipse(px,py,size,size*(.5+r()),r()*3,0,7);a.fill()
 }
 }
 a.globalAlpha=1
 if(winterWhite){a.fillStyle='rgba(255,255,255,'+winterWhite*.86+')';a.fillRect(0,0,W,S*1.15)}
 a.fillStyle='rgba(11,27,53,'+night*(.21+.11*wear)*(1-winterWhite)+')';a.fillRect(0,0,W,S*1.15)
 a.restore();g.drawImage(skin,0,floor-S,W,S*1.16)
 if(ice){
 seed=722;g.save();g.globalAlpha=Math.min(1,ice*2)
 for(let [x,y] of ridge){
 let z=S*ice*(.035+.012*Math.sin(x*.16)+.016*r()),base=floor-S+y
 g.fillStyle='#b6d9ef';g.fillRect(x-1,base-z*.6,2.4,z*(.85+r()**10*1.6))
 g.fillStyle='#fff';g.beginPath();g.arc(x,base-z*.43,z*.62,0,7);g.fill()
 }g.restore()}
 if(gust){seed=988;g.save()
 for(let i=0;i<70;i++){
 let u=(t*(.36+r()*.34)+r())%1,x=W/2+(r()-.5)*S*2.22+u*S*.95,y=floor-S*(.04+r()*.63+u*.28)+Math.sin(u*6)*7
 g.globalAlpha=gust*Math.sin(u*Math.PI)*.7;g.fillStyle=i%2?'#ffe4ac':'#ac6b37';g.beginPath();g.ellipse(x,y,2+r()*4,1.25,u*7,0,7);g.fill()
 }g.restore()}
}
function makeStorm(){
 const count=3+Math.floor(Math.random()*2),pool=[0,1,2,3,4]
 return Array.from({length:count},(_,i)=>({
 time:103+(i+.15+Math.random()*.65)*36/count,
 slot:pool.splice(Math.floor(Math.random()*pool.length),1)[0],
 u:Math.random(),v:Math.random(),seed:Math.floor(Math.random()*999999)+1
 }))
}
let schedule=makeStorm(),previousTime=0
function ramp(t,a,b){let x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
function flood(t){return (.034*ramp(t,74,104)+.092*ramp(t,101,132))*(1-ramp(t,137,164))}
function pickHit(event,S,base,surface,f){
 if(event.slot===4)return [W*(.11+.78*event.u),surface+H*(.025+.105*event.v)]
 const slot=event.slot,center=W/2+(slot-1.5)*S*.604
 let lower=slot===3&&event.v<f
 const w=yearLayer.width,h=yearLayer.height
 let start=lower?Math.max(0,Math.floor(S*(1.055-.725*f)*D)):0
 let end=Math.min(h,Math.floor((surface-base+S)*D))
 if(start<end){
 let buf=yearLayer.getContext('2d').getImageData(0,0,w,h).data,candidates=[]
 for(let x=Math.max(0,Math.floor((center-S*.26)*D));x<Math.min(w,(center+S*.26)*D);x+=2){
 for(let y=start;y<end;y+=2)if(buf[(y*w+x)*4+3]>152){candidates.push([x/D,base-S+y/D]);break}
 }
 if(candidates.length)return candidates[Math.floor(event.u*candidates.length)]
 }
 let point=targets[slot]||targets[1]
 return point?[point[0],base-S+point[1]]:[center,surface]
}
const boltColors=[
 ['#ffc2bf','#ffe1de','#ffffff'],
 ['#ffd3dc','#ffebef','#ffffff'],
 ['#bdebd7','#def8ec','#ffffff'],
 ['#b2d7fa','#def2ff','#ffffff'],
 ['#d4c5f7','#eee7ff','#ffffff']
]
function strike(idx,age,S,base,surface,f,custom){
 if(age<0||age>1.4)return
 let event=custom||schedule[idx],tint=custom?.palette
 if(!event.point)event.point=pickHit(event,S,base,surface,f)
 let [x,y]=event.point;seed=event.seed
 if((event.slot===4||custom)&&age>.115){
 g.save();g.strokeStyle='#b5ebff';g.lineWidth=1.4
 for(let n=0;n<3;n++){let u=age-.115-n*.14;if(u<=0)continue;g.globalAlpha=Math.max(0,.6-u*.52);g.beginPath();g.ellipse(x,custom?surface+S*.056:y,S*u*.87,Math.min(S*u*.15,(custom?S*.056:y-surface)*.95),0,0,7);g.stroke()}
 g.restore()}
 const power=Math.min(1,1.4*Math.exp(-age*4)+.68*Math.exp(-(((age-.33)/.09)**2)))
 g.save();g.beginPath();g.rect(0,0,W,Math.max(0,y*Math.min(1,age/.115)));g.clip()
 function branch(ax,ay,bx,by,n,width){
 let pts=[[ax,ay]]
 for(let i=1;i<n;i++){let u=i/n;pts.push([ax+(bx-ax)*u+(r()-.5)*S*.21*Math.sin(Math.PI*u)+S*.042*Math.sin(u*16),ay+(by-ay)*u])}
 pts.push([bx,by])
 if(width>1)for(let i=4;i<n-3;i+=5){let [xx,yy]=pts[i];branch(xx,yy,xx+(r()-.5)*S*1.7,yy+(y-yy)*(.24+r()*.55),10,.85)}
 g.beginPath();g.moveTo(ax,ay);for(let p of pts)g.lineTo(...p)
 g.lineJoin='round';g.shadowColor=tint?tint[0]:'#739fff'
 for(let [size,color,opacity] of (tint?[[5,tint[0],.22],[2,tint[1],.64],[1,tint[2],1]]:[[5,'#617dff',.24],[2,'#99dbff',.72],[1,'#ffffff',1]])){
 g.shadowBlur=size*4;g.strokeStyle=color;g.globalAlpha=opacity*power;g.lineWidth=width*size;g.stroke()}
 }
 branch(x+(idx%2?-1:1)*S*.64,-4,x,y,41,custom?Math.max(4,S*.034):Math.max(2.5,S*.021));g.restore()
 if(age>.1){
 g.save();g.globalAlpha=power;let glow=g.createRadialGradient(x,y,0,x,y,S*.57);glow.addColorStop(0,'white');glow.addColorStop(.27,tint?tint[1]+'85':'#93d6ffbb');glow.addColorStop(1,tint?tint[0]+'00':'#537bff00');g.fillStyle=glow;g.fillRect(x-S,y-S,S*2,S*2)
 g.restore()}
}
function lake(S,floor,ice,rain,drift){
 g.save();seed=992
 if(ice){
 g.globalAlpha=ice*.88;let fog=g.createLinearGradient(0,floor,0,H);fog.addColorStop(0,'#b3d2df');fog.addColorStop(.52,'#759bb7');fog.addColorStop(1,'#344e70');g.fillStyle=fog;g.fillRect(0,floor,W,H-floor)
 for(let i=0;i<88;i++){let x=r()*W,y=floor+r()*(H-floor)
 g.globalAlpha=ice*r()*.48;g.strokeStyle='#e3f8ff';g.lineWidth=.4+r();g.beginPath();g.moveTo(x,y)
 for(let k=0;k<6;k++){x+=(r()-.36)*S*.24;y+=r()*S*.056;g.lineTo(x,y)}g.stroke()}
 g.globalAlpha=ice;g.fillStyle='#effaff'
 for(let i=0;i<350;i++){let x=W/2+(r()-.5)*S*2.57;g.beginPath();g.ellipse(x,floor+S*(r()*.056-drift*(.035+.025*Math.cos(x*.065))),r()*S*.087,S*drift*r()*.082,0,0,7);g.fill()}
 }
 if(rain){g.strokeStyle='#d3efff';g.lineWidth=.85;for(let i=0;i<120;i++){let u=(r()+t*1.65)%1;g.globalAlpha=rain*(1-u)*.54;g.beginPath();g.ellipse(r()*W,floor+r()*(H-floor),u*19,u*3,0,0,7);g.stroke()}}
 g.restore()
}
let previous=-1
function countdown(d){
 let left=Math.max(0,Math.ceil((deadline-d.getTime())/1000))
 if(previous===left)return
 previous=left
 $('timer').hidden=left===0
 let fields=[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60]
 fields.forEach((value,i)=>$('part'+i).textContent=String(value).padStart(2,'0'))
}
countdown(duration?new Date(deadline-duration*1000):new Date())
let activeSlot=-1,impact=null,drag=null,lift=0,velocity=0,rest=0,uiTime=0,ripples=[]
const surfaceUI=shadow.querySelector('main')
const sizeYear=()=>Math.min(W*.36,H*.32)
function unlock(){

 try{if(!on)startNatureAudio();else if(ac.state!=='running')ac.resume().catch(()=>{})}catch{}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){releaseHand();if(ac?.state==='running')ac.suspend().catch(()=>{})}
 else if(on&&ac)ac.resume().catch(()=>{})
})
window.addEventListener('pointerdown',()=>{if(on&&ac&&ac.state!=='running')ac.resume().catch(()=>{})},{passive:true})
function ring(x,y){ripples.push({x,y,time:performance.now()});if(ripples.length>6)ripples.shift()}
surfaceUI.addEventListener('pointerdown',e=>{
 if(locked||e.target.closest('button')||!e.isPrimary||e.button!==0)return
 let s=sizeYear(),b=H*.568,x=e.clientX,y=e.clientY
 if(meteor&&Math.hypot(x-meteor.x,y-meteor.y)<52){wish={x:meteor.x,y:meteor.y,time:performance.now()};meteor=null;return}
 let slot=Math.floor((x-W/2-tilt*1.25)/(.604*s)+2)
 if(slot>=0&&slot<4&&y>b-.89*s&&y<b+.105*s){
 activeSlot=slot;lift=0;drag={id:e.pointerId,y};velocity=0;surfaceUI.setPointerCapture(e.pointerId)
 }else if(y>=(waterY||b)){trail={id:e.pointerId,x,y,at:performance.now()};surfaceUI.setPointerCapture(e.pointerId);touchLake(x,y)}
 if(e.pointerType==='mouse')unlock()
})
surfaceUI.addEventListener('pointermove',e=>{
 if(trail&&trail.id===e.pointerId&&e.clientY>waterY&&performance.now()-trail.at>(frozen?230:65)&&Math.hypot(e.clientX-trail.x,e.clientY-trail.y)>9){
 trail={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now()};touchLake(trail.x,trail.y)}
 if(drag&&drag.id===e.pointerId){
 let delta=Math.max(-1,Math.min(1,(drag.y-e.clientY)/(.725*sizeYear())))
 lift=delta
 if(activeSlot===3&&rest>0&&rest<1)lift=delta>0?delta*(1-rest):delta*(1+rest)
 drag.moved=Math.abs(delta)>.065
 if(drag.moved&&!drag.cracked){drag.cracked=true;unlock()}
 }
})
function release(e){if(trail?.id===e.pointerId)trail=null;
 if(!drag||drag.id!==e.pointerId)return
 if(drag.moved&&e.type!=='pointercancel'){
 let x=W/2+(activeSlot-1.5)*sizeYear()*.604
 impact={palette:boltColors[Math.floor(Math.random()*boltColors.length)],time:performance.now(),slot:activeSlot,x,seed:Math.floor(Math.random()*99999)+1,u:.5,v:.7}
 }
 drag=null;velocity=0
}
surfaceUI.addEventListener('pointerup',e=>{release(e);if(!e.target.closest('button'))unlock()})
surfaceUI.addEventListener('pointercancel',release)
surfaceUI.addEventListener('lostpointercapture',release)
function springYear(real,now){
 rest=real
 
 let dt=Math.min(.07,(now-uiTime)/1000);uiTime=now
 if(!drag){
 while(dt>0){let h=Math.min(dt,.006);velocity+=(-990*lift-44*velocity)*h;lift+=velocity*h;dt-=h}
 if(Math.abs(lift)<.0006&&Math.abs(velocity)<.009)lift=velocity=0
 }
 if(!drag&&!lift)activeSlot=-1;return real
}
const mirror=document.createElement('canvas')
function flowingWater(S,level,ice,rain,now,hit,storm){
 const pulse=impact?(now-impact.time)/1000:10
 const age=pulse<1.9?pulse:storm-.115
 const focus=pulse<1.9?impact.x:hit?.point?.[0]
 const force=focus!=null&&age>0&&age<2?Math.sin(Math.min(1,age*6)*Math.PI/2)*Math.exp(-1.65*age):0
 const swell=(1-ice)*S*(.019+.013*rain)
 const surge=S*.069*force
 function impactWave(x){
 if(!force)return 0
 let distance=Math.abs(x-focus)/S
 return surge*Math.cos(14*(distance-age*1.5))*Math.exp(-2.6*(distance-age*1.5)**2)
 }
 function wave(x){return level+impactWave(x)+swell*(Math.sin(x/S*6+t*2.3)+.47*Math.sin(x/S*14-t*3.1)+.23*Math.sin(x/S*29+t*4))}
 const depth=Math.min(c.height,Math.ceil((level+surge+swell*2+6)*D))
 if(mirror.width!==c.width||mirror.height!==Math.ceil(c.height*.68)){mirror.width=c.width;mirror.height=Math.ceil(c.height*.68)}
 mirror.getContext('2d').drawImage(c,0,0,c.width,depth,0,0,c.width,depth)
 g.save();g.beginPath();g.moveTo(0,H)
 for(let x=0;x<W;x+=3)g.lineTo(x,wave(x))
 g.lineTo(W,wave(W));g.lineTo(W,H);g.closePath();g.clip()
 let shade=g.createLinearGradient(0,level,0,H);shade.addColorStop(0,'#435e76');shade.addColorStop(.35,'#162f47');shade.addColorStop(1,'#091b2d');g.fillStyle=shade;g.fillRect(0,0,W,H)
 for(let y=-Math.ceil(swell*2+surge)-2;y<H-level;y+=2){
 let dx=(2+force*7+Math.abs(y)*.056)*(Math.sin(y*.34+t*2.3)+.42*Math.cos(y*1.71-t*2)),dy=Math.sin(t*2.7+y*.15)*swell
  for(let p of ripples){
 let u=(now-p.time)/1000,dist=Math.abs(y+level-p.y)-u*S*.22
 if(u<1.7&&Math.abs(dist)<28)dx+=Math.sin(dist*.39)*Math.exp(-Math.abs(dist)/13-u)*S*.056
 }
 g.globalAlpha=.46*(1-y/(H-level))**1.7
 g.drawImage(mirror,0,(level-Math.abs(y)-swell*2-surge-3+dy)*D,W*D,2*D,dx,level+y,W,2.2)
 }
 g.globalAlpha=1;g.strokeStyle='#dbf8ff95';g.lineWidth=1.4;g.beginPath()
 for(let x=0;x<=W;x+=2)g.lineTo(x,wave(x));g.stroke()
 ripples=ripples.filter(p=>now-p.time<1700)
 for(let p of ripples)for(let i=0;i<3;i++){
 let u=(now-p.time)/1000-i*.15;if(u<=0)continue
 g.globalAlpha=Math.max(0,.85-u*.6);g.beginPath();g.ellipse(p.x,p.y,S*u*.79,S*u*.22,0,0,7);g.stroke()
 }
 g.restore()
}
let tilt=0,pitch=0,baseline=null,lean=0,vertical=0,waterY=0,frozen=false,cracks=[],meteor=null,wish=null,trail=null,beat=-1,locked=false
function sensors(){
 const api=window.DeviceOrientationEvent
 if(!api||paused||!window.isSecureContext)return
 function listen(){window.addEventListener('deviceorientation',e=>{
 if(e.gamma==null||e.beta==null)return
 baseline??=[e.gamma,e.beta]
 lean=Math.max(-5,Math.min(5,(e.gamma-baseline[0])*.28))
 vertical=Math.max(-4,Math.min(4,(e.beta-baseline[1])*.2))
 },{passive:true})}
 try{if(api.requestPermission)api.requestPermission().then(v=>{if(v==='granted')listen()}).catch(()=>{});else listen()}catch{}
}
function effect(kind,delay=0){
 if(!ac||!on||!master)return
 const heart=kind==='heart',snap=kind==='ice',rate=ac.sampleRate,n=Math.ceil(rate*(heart?.19:snap?.48:1.15)),buf=ac.createBuffer(1,n,rate),samples=buf.getChannelData(0)
 let p=0,q=0
 for(let i=0;i<n;i++){
 const u=i/rate,noise=Math.random()*2-1
 p+=(noise-p)*(snap?.42:.038);q+=(p-q)*.09
 samples[i]=heart?Math.sin(6.283*(91*u-130*u*u))*Math.min(1,u*140)*Math.exp(-u*27)*.44:
 snap?(p-q)*(.72*Math.exp(-u*32)+.39*Math.exp(-Math.abs(u-.09)*55)+.2*Math.exp(-Math.abs(u-.18)*48)):
 (p+q)*Math.exp(-u*4)*.86
 }
 let source=ac.createBufferSource();source.buffer=buf;source.connect(heart||kind==="firework"?master:bed);source.start(ac.currentTime+delay)
}
function touchLake(x,y){
 const now=performance.now()
 if(frozen){
 cracks.push({x,y,start:now,key:Math.floor(Math.random()*99999)+1});if(cracks.length>7)cracks.shift()
 effect('ice')
 }else ring(x,y)
}
function iceLines(now,level,S){
 if(!frozen){cracks=[];return}
 g.save();g.beginPath();g.rect(0,level,W,H-level);g.clip()
 for(let mark of cracks){
 seed=mark.key
 let a=Math.min(1,(now-mark.start)/280)
 for(let i=0;i<8;i++){
 let angle=i*.785+r()*.38,x=mark.x,y=mark.y
 g.beginPath();g.moveTo(x,y)
 for(let j=0;j<9;j++){
 let len=(.018+r()*.06)*S*Math.min(1,Math.max(0,a*10-j)),u=angle+r()*.85-.42
 x+=Math.cos(u)*len;y+=Math.sin(u)*len*.64;g.lineTo(x,y)
 if(j===4){g.lineTo(x+Math.cos(u+.8)*len*2,y+Math.sin(u+.8)*len);g.moveTo(x,y)}
 }
 g.strokeStyle='#17364e92';g.lineWidth=2;g.stroke();g.strokeStyle='#f3ffffe0';g.lineWidth=.78;g.stroke()
 }}
 g.restore()
}
function shine(x,y,radius,color){
 let glow=g.createRadialGradient(x,y,0,x,y,radius);glow.addColorStop(0,color);glow.addColorStop(1,'transparent');g.fillStyle=glow;g.fillRect(x-radius,y-radius,2*radius,2*radius)
}
let streak=null,nextStreak=0,lastTint=-1
const pastel=['#d1ebff','#ffe7be','#ebdcff','#c6fff0','#ffdbde','#f5faff']
function spawnStreak(now){
 const rand=Math.random
 const dir=rand()<.5?-1:1,size=rand()
 const distance=.24+.29*size+.15*rand()
 const left=.055+rand()*(.89-distance)
 const top=.045+.19*rand()
 lastTint=(lastTint+1+Math.floor(rand()*(pastel.length-1)))%pastel.length
 return {start:now,life:1100+size*880+rand()*620,x:dir>0?left:left+distance,
 y:top,dx:dir*distance,dy:.057+rand()*(.39-top-.057),
 tail:.18+rand()*.28,weight:.75+size*1.55,color:pastel[lastTint]}
}
const flashCopy=document.createElement('canvas')
let starTaps=[],frostMarks=[],rare=Math.random(),frostSheet=null
surfaceUI.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||locked||e.target.closest('button')||e.clientY>H*.36||wish)return
 starTaps.push({x:e.clientX/W,y:e.clientY/H,at:handNow()})
 starTaps=starTaps.slice(-12)
})
surfaceUI.addEventListener('pointermove',e=>{
 if(!frozen||!touchPoint||drag||e.clientY>H*.55)return
 frostMarks.push([e.clientX,e.clientY,handNow()])
 if(frostMarks.length>65)frostMarks.shift()
})
function evening(now,S,night,ice,rain,sec){
 g.save()
 if(ice>.15&&sec<-3){
   const w=Math.round(W*.4),h=Math.round(H*.23)
   if(!frostSheet||frostSheet.width!==w||frostSheet.height!==h){
     frostSheet=document.createElement('canvas');frostSheet.width=w;frostSheet.height=h
   }
   const a=frostSheet.getContext('2d')
   a.globalCompositeOperation='source-over';a.clearRect(0,0,w,h)
   const fog=a.createLinearGradient(0,0,0,h)
   fog.addColorStop(0,'#def5ff40');fog.addColorStop(.65,'#cfefff21');fog.addColorStop(1,'#ffffff00')
   a.fillStyle=fog;a.fillRect(0,0,w,h)
   a.globalCompositeOperation='destination-out'
   frostMarks=frostMarks.filter(m=>now-m[2]<3200)
   for(const [x,y,b] of frostMarks){
     const brush=a.createRadialGradient(x*.4,y*.4,3,x*.4,y*.4,17)
     brush.addColorStop(0,'black');brush.addColorStop(1,'transparent')
     a.globalAlpha=1-ramp(now-b,700,3200);a.fillStyle=brush;a.fillRect(x*.4-17,y*.4-17,34,34)
   }
   a.globalAlpha=1;g.globalAlpha=ice;g.drawImage(frostSheet,0,0,W,H*.575)
 }
 starTaps=starTaps.filter(q=>now-q.at<5400)
 starTaps.forEach((q,i)=>{
   const x=q.x*W,y=q.y*H,prev=starTaps[i-1]
   g.globalAlpha=(1-ramp(now-q.at,2600,5400))*.88
   if(prev){const k=ramp(now-q.at,0,350);g.beginPath();g.moveTo(prev.x*W,prev.y*H);g.lineTo(prev.x*W*(1-k)+x*k,prev.y*H*(1-k)+y*k);g.lineWidth=.9;g.strokeStyle='#deeeff96';g.stroke()}
   shine(x,y,9,'#bbdcff');shine(x,y,3,'#ffffff')
 })
 if(!paused&&sec<-3)for(let i=0;i<19;i++){
   let x=W*(.04+.92*((i*.618)%1)+.04*Math.sin(t*.56+i)),y=waterY-H*(.013+.105*(.5+.5*Math.sin(t*.7+4*i)))
   if(touchPoint){const dx=x-touchPoint.x,dy=y-touchPoint.y,d=Math.hypot(dx,dy)||1,k=Math.max(0,73-d);x+=dx*k/d;y+=dy*k/d}
   g.globalAlpha=night*(1-rain)*(.4+.37*Math.sin(i+t*2));shine(x,y,6,'#ddff77');shine(x,y,1.9,'#fffccd')
 }
 if(wish){
   const age=now-wish.time
   g.globalAlpha=ramp(age,0,360)*(1-ramp(age,2700,3600));g.font='500 '+Math.min(23,W*.049)+'px serif';g.textAlign='center'
   g.shadowBlur=8;g.shadowColor='#031727';g.fillStyle='#fff4d9'
   g.fillText('कुछ माँग लो…',W*.5,H*.215);g.fillText('शायद आज आसमान सुन रहा हो।',W*.5,H*.215+30)
 }
 g.restore()
}
function skyLife(now,S,night,rain,clear){
 g.save();g.globalCompositeOperation='lighter'
 let polar=night**3*(1-rain)*clear
 if(polar>.02&&rare<.24){
 for(let k=0;k<2;k++){
 let hue=k?'#916ef8':'#4be9b7'
 for(let x=0;x<W;x+=4){
 let u=x/W,y=H*(.21+.049*Math.sin(6*u+t*.21+k)+.022*Math.sin(14*u-t*.28)+.03*k)
 let h=H*(.12+.06*Math.sin(9*u+t*.34+k))
 let a=g.createLinearGradient(0,y-h,0,y);a.addColorStop(0,'transparent');a.addColorStop(.83,hue);a.addColorStop(1,'transparent')
 g.fillStyle=a;g.globalAlpha=polar*(.11+.055*Math.sin(74*u+t*.38)+.047*Math.sin(13*u+t*.46))*Math.sin(Math.PI*u);g.fillRect(x,y-h,4.2,h)
 }}}
 meteor=null
 if(paused||wish||polar<.08){
   streak=null;nextStreak=0
 }else{
   if(!nextStreak)nextStreak=now+800+Math.random()*1900
   if(!streak&&now>=nextStreak&&polar>.14){
     streak=spawnStreak(now)
     nextStreak=now+streak.life+3700+Math.random()*6900
   }
   if(streak){
     const m=streak,u=(now-m.start)/m.life
     if(u>=1)streak=null
     else if(u>0){
       const x=W*(m.x+m.dx*u),y=H*(m.y+m.dy*u)
       const length=Math.min(m.tail,u)*(1-ramp(u,.78,1)*.93)
       const tx=x-W*m.dx*length,ty=y-H*m.dy*length
       meteor={x,y}
       g.globalAlpha=ramp(u,0,.13)*(1-ramp(u,.71,1))*ramp(polar,.08,.32)*clear
       const tail=g.createLinearGradient(tx,ty,x,y)
       tail.addColorStop(0,m.color+'00');tail.addColorStop(.76,m.color+'95');tail.addColorStop(1,m.color)
       g.strokeStyle=tail;g.lineWidth=m.weight;g.lineCap='round'
       g.beginPath();g.moveTo(tx,ty);g.lineTo(x,y);g.stroke()
       shine(x,y,5*m.weight,m.color+'a0');shine(x,y,1.6*m.weight,'#ffffff')
     }
   }
 }
 if(wish){
 let age=(now-wish.time)/1000
 if(age>3.6)wish=null
 else{g.globalAlpha=Math.max(0,1-age/1.6)*.66;shine(wish.x,wish.y,S*(.25+age*2),'#ffdda2')
 for(let i=0;i<36;i++){let angle=i*2.4,dist=S*age*(.2+i%5*.14);g.fillStyle='#fff5ce';g.fillRect(wish.x+Math.cos(angle)*dist,wish.y+Math.sin(angle)*dist,2,2)}}
 }
 g.restore()
}
function life(S,level,weight,night,clear){
 g.save();seed=251
 let spring=weight(1),summer=weight(2)
 if(spring>.01)for(let i=0;i<7;i++){
 let x=W*((r()+t*.045)%1),y=level-S*(.1+r()*.86+.08*Math.sin(t*2+i)),size=S*(.019+r()*.024)
 g.globalAlpha=spring*.92;g.fillStyle=['#ffb47d','#f9d7ec','#b8e0fa'][i%3]
 for(let side of [-1,1]){let w=size*(.25+.75*Math.abs(Math.sin(t*10+i)));g.beginPath();g.ellipse(x+side*w*.65,y,w*.66,size,side*.53,0,7);g.fill()}
 g.fillStyle='#392939';g.fillRect(x-1,y-size*.45,1.6,size)
 }
 if(summer>.01)for(let i=0;i<9;i++){
 let x=W*(((t*.042+1)%1.6)-.25)-i*S*.08,y=H*(.205+.025*Math.sin(i*2)+.015*Math.sin(t+i)),l=S*.042
 g.globalAlpha=summer*.8;g.beginPath();g.moveTo(x-l,y+l*Math.sin(t*5+i)*.6);g.quadraticCurveTo(x-l*.22,y-l*.32,x,y+2);g.quadraticCurveTo(x+l*.32,y-l*.32,x+l,y+l*Math.sin(t*5+i)*.6);g.strokeStyle='#132b39';g.lineWidth=1.25;g.stroke()
 }
 g.globalAlpha=weight(0)*.15
 for(let j=0;j<4;j++)cloud.naturalWidth&&g.drawImage(cloud,W*((j*.3+t*.015)%1.6-.62),level-S*.63,W*.84,S*.55)
 for(let i=0;i<27;i++){
 g.globalAlpha=night*clear*(1-weight(0))*(.5+.49*Math.sin(t*2+i))
 shine(W*r()+Math.cos(t+i)*16,level-S*r()*.64+Math.sin(t*1.6+i)*9,3+r()*6,'#ffea79')
 }
 g.restore()
}
function celebration(sec,now){
 const calm=ramp(sec,-30,-8)*(1-ramp(sec,14,24)),dusk=ramp(sec,-12,-3),dawn=0
 let close=sec>=-10&&sec<0,second=Math.ceil(-sec)
 $('timer').style.transform=close?'translateX(-50%) scale('+Math.min(1.32,W/330)+')':'translateX(-50%)'
 $('timer').style.bottom=close?'15vh':''
 if(bed)bed.gain.setTargetAtTime(1-ramp(sec,-4,-3)+ramp(sec,0,1),ac.currentTime,.075)
 if(close&&second>0&&beat!==second){beat=second;effect('heart');effect('heart',.14)
 if(second<=3&&navigator.vibrate&&!paused){try{navigator.vibrate(32)}catch{}}}
 locked=sec>=-3&&sec<11
 if(locked){trail=null;drag=null;impact=null;activeSlot=-1;velocity=lift=0}
 return {calm,dusk,dawn}
}
const rockets=[ [2,.28,.24,'#ffdb91'],[2.85,.74,.165,'#a9e6ff'],[4.12,.48,.19,'#ffbdcf'],[5.24,.19,.152,'#ffeac1'],[5.5,.81,.233,'#cebaff'],[6.73,.53,.134,'#ffda88'] ]
function festival(sec,S){
 if(sec<1.45||sec>10)return
 g.save();g.globalCompositeOperation='lighter'
 for(let event of rockets){
 let [at,u,v,color]=event,age=sec-at
 if(age<-.52||age>2.32)continue
 let x=u*W,y=v*H
 if(age<0){shine(x,y+age*age*H,5,color);continue}
 if(!event.fired&&age<.25){effect('firework');event.fired=true}
 seed=3412+Math.floor(at*100)
 g.globalAlpha=Math.exp(-age*7);shine(x,y,S*.56,color)
 for(let i=0;i<83;i++){
 let a=i*2.4,size=S*(.12+.48*r()),life=1.28+r()
 if(age>life)continue
 g.globalAlpha=(1-age/life)**1.3
 g.strokeStyle=i%4?color:'#fffcdf';g.lineWidth=.9+r()
 g.beginPath()
 for(let j=0;j<2;j++){let z=Math.max(0,age-.06+j*.06),radius=size*(1-Math.exp(-z*2.6))
 g.lineTo(x+radius*Math.cos(a),y+radius*Math.sin(a)+z*z*S*.118)}
 g.stroke()
 }}
 g.restore()
}
function morning(dawn,S){
 if(!dawn)return
 g.save();g.globalAlpha=dawn
 let a=g.createLinearGradient(0,0,0,H*.52)
 a.addColorStop(0,'#638aae');a.addColorStop(.53,'#f9b779');a.addColorStop(1,'#fff6c1')
 g.fillStyle=a;g.fillRect(0,0,W,H*.58)
 shine(W*.54,H*.235,S*.95,'#fff6cb')
 g.fillStyle='#fff9cd';g.beginPath();g.arc(W*.54,H*(.32-.095*dawn),S*.136,0,7);g.fill();g.restore()
}
function rainbow(intensity,S){
 if(!intensity)return
 g.save();g.globalAlpha=intensity*.23;g.lineWidth=S*.015
 ;['#ff8977','#ffb66d','#fff49c','#8de4af','#87ccff','#c4aafa'].forEach((col,i)=>{
 g.strokeStyle=col;g.beginPath();g.ellipse(W*.48,H*.44,W*.61-i*S*.014,H*.29-i*S*.014,0,Math.PI,Math.PI*2);g.stroke()})
 g.restore()
}

function frame(now){if(done)return;requestAnimationFrame(frame);if(document.hidden||now-last<(started?15:32))return;if(!paused)t=(t+Math.min(.08,(now-last)/1000)*(wish?.time&&now-wish.time<2400?.23:1))%180;last=now
let d=clockDate(now),sec=(d.getTime()-deadline)/1000
if(sec>=-45)journey.warmPhotos()
started=sec>=-3
if(sec>=7.9){crossing(sec,now);return}
if(sec>=0){surfaceUI.inert=true;if(master)master.gain.setTargetAtTime(on?.65*(1-ramp(sec,5.5,8)):0,ac.currentTime,.12)}

let {calm,dusk,dawn}=celebration(sec,now)
tilt+=(lean-tilt)*.12;pitch+=(vertical-pitch)*.12
let j=Math.floor(t/30),q=t%30,m=Math.max(0,(q-10)/20);m=m*m*(3-2*m)
let weight=k=>((j===k?1-m:0)+((j+1)%6===k?m:0))*(1-calm),rain=weight(3)+weight(4),heavy=weight(4),night=(1+Math.cos(t*Math.PI/30))*.5
night=(night+(1-night)*dusk)*(1-dawn);if(t<previousTime)schedule=makeStorm()
previousTime=t
let idx=calm>.4?-1:schedule.filter(x=>x.time<=t).length-1,storm=idx<0?-10:t-schedule[idx].time,flash=storm<0?0:.68*Math.exp(-storm*5)+.34*Math.exp(-(((storm-.32)/.085)**2))
let col=k=>'rgb('+[0,2,4].map(i=>{let val=n=>parseInt(colors[n%6][k].slice(i,i+2),16);return Math.round(val(j)*(1-m)+val(j+1)*m)}).join(',')+')'
function grad(y,z,...cs){let a=g.createLinearGradient(0,y,0,z);cs.forEach((v,i)=>a.addColorStop(i/(cs.length-1),v));return a}
let floor=H*.568,S=Math.min(W*.36,H*.32),f=sec < -30 ? (duration===0?.68*ramp(d.getTime(),new Date(2026,11,1).getTime(),deadline-30000):.2+.48*ramp(sec,-180,-30)) : .68+.32*ramp(sec,-30,0)

countdown(d)
if(on){let nowA=ac.currentTime;wind.hz.setTargetAtTime(430+150*Math.sin(t*.63)+85*Math.sin(t*1.36),nowA,.15);wind.gain.setTargetAtTime((.105+.046*Math.sin(t*1.15)+rain*.09)*(1-calm*.97),nowA,.1);vol.setTargetAtTime((.037+.048*heavy)*rain*(1+.12*Math.sin(t*4)),nowA,.12);
 if(impact&&!impact.heard&&now-impact.time<300){impact.heard=true;playThunder(true,impact.x??W/2)}
 if(idx>=0&&storm>=.15&&storm<.38&&!schedule[idx].heard){schedule[idx].heard=true;playThunder(false,schedule[idx].point?.[0]??W/2)}
 }
g.fillStyle=grad(0,H*.49,col(0),col(1),col(2));g.fillRect(0,0,W,H)
function draw(im,a,...args){if(im.naturalWidth){g.globalAlpha=a;g.drawImage(im,...args);g.globalAlpha=1}}
let R=Math.min(W,H)*.67
g.fillStyle=grad(0,H*.56,'#03091f','#192d51','#6583a1');g.globalAlpha=night;g.fillRect(0,0,W,H);g.globalAlpha=1
seed=609
for(let i=0;i<340;i++){let x=r()*W,y=r()*H*.37,z=r();g.fillStyle='rgba(235,246,255,'+night*(1-rain*.93)*(.56+.28*Math.sin(t*.85+i))+')';g.fillRect(x,y,z*1.8,z*1.8)}
skyLife(now,S,night,rain,1-calm)
g.save()
if(rare>=.24&&rare<.43&&night>.55&&!paused){
 for(let j=0;j<9;j++){
  const u=(t*.43+j*.147)%3;if(u>1)continue
  const x=W*((j*.313)%1-.15+.47*u),y=H*(.02+(j*.071)% .19+.14*u)
  g.globalAlpha=Math.sin(u*Math.PI)*night*(1-rain)*(1-calm)
  const tint=g.createLinearGradient(x-W*.12,y-H*.036,x,y);tint.addColorStop(0,'#bbdbff00');tint.addColorStop(1,'#fff7d6')
  g.strokeStyle=tint;g.lineWidth=1;g.beginPath();g.moveTo(x-W*.12,y-H*.036);g.lineTo(x,y);g.stroke()
 }
}
g.restore()
let dayArc=(t%60-30)/20,moonArc=((t+30)%60-30)/20
draw(sun,Math.max(0,1-dayArc**4)*(1-rain)*(1-night),W*(.5+.52*dayArc)-R/2,H*(.158+.139*dayArc**2)-R/2,R,R)
if(rare>=.55&&rare<.67&&Math.abs(dayArc)<.49){
 const u=dayArc/.49
 g.save();g.globalAlpha=(1-ramp(Math.abs(u),.1,1))*(1-rain)
 g.fillStyle='#09183273';g.fillRect(0,0,W,H)
 g.shadowBlur=15;g.shadowColor='#ffcf79';g.fillStyle='#1b2639';g.beginPath()
 g.arc(W*(.5+.52*dayArc)+R*.21*u,H*(.158+.139*dayArc**2),R*.087,0,7);g.fill();g.restore()
}
g.save();g.translate(W*(.5+.52*moonArc),H*(.151+.139*moonArc**2));g.globalAlpha=Math.max(0,1-moonArc**4)*night*Math.max(0,1-rain*1.6)
let radius=R*.089,phase=t>30&&t<90?-.58:1
g.shadowBlur=26;g.shadowColor='#d6ecff';g.fillStyle=grad(-radius,radius,'#fffefa','#bcd2e6');g.beginPath();g.arc(0,0,radius,-Math.PI/2,Math.PI/2);g.ellipse(0,0,radius*Math.abs(phase),radius,0,Math.PI/2,1.5*Math.PI,phase<0);g.closePath();g.fill();g.clip();g.shadowBlur=0;g.fillStyle='#60799821'
for(let i=0;i<54;i++){g.beginPath();g.arc((r()*2-1)*radius,(r()*2-1)*radius,r()*radius*.19,0,7);g.fill()}g.restore()
morning(dawn,S)
if(rare>.79){g.save();g.translate(0,-H*.046);rainbow(.56*ramp(t,145,150)*(1-ramp(t,153,160))*(1-calm),S);g.restore()}
rainbow(ramp(t,145,150)*(1-ramp(t,153,160))*(1-calm),S)
festival(sec,S)
for(let i=0;i<6;i++)draw(cloud,(.13+rain*.23)*(1-calm),tilt*1.6+W*((i*.37+t/90)%2-.95),H*(.045+i*.043),W*.87,H*.17)

g.fillStyle='rgba(221,234,255,'+flash*.26+')';g.fillRect(0,0,W,H)
layers.forEach((a,k)=>{g.globalAlpha=[.36,.51,.68,1][k];g.drawImage(a,-40+(k+1)*5*Math.sin(t*Math.PI/90)+(pan+tilt)*k,pitch*(k+1)*.75,W+80,H*.67);g.globalAlpha=1;g.fillStyle=grad(H*.36,floor,'transparent',col(2));g.globalAlpha=.24;g.fillRect(0,H*.36,W,H*.3);g.globalAlpha=1})
g.fillStyle=grad(floor-16,floor+8,col(1),'#0b2234');g.fillRect(0,floor-8,W,22)
let realF=f;f=springYear(realF,now);paintYear(S,f)
let ice=weight(0)**1.4
let winter=t>90?t-180:t
let flurry=.12+.88*(.5+.5*Math.sin(winter*.55-1.1))**2
let drift=ice*(.22+.78*(.5+.5*Math.sin(winter*.48-1.8))**2)
let cap=ice*(.38+.62*(.5+.5*Math.cos(winter*.4-2.3)))
let base=floor
g.save();g.translate(tilt*1.25,0)
g.globalAlpha=1-ramp(sec,2.65,4.12);material(S,base,cap,rain,weight(5),night,realF<1)
g.restore()
life(S,base,weight,night,1-calm)
floor=base-S*flood(t)*(1-calm)+(1-ice)*S*.009*Math.sin(t*1.65)
if(idx>=0&&schedule[idx].slot!==4)strike(idx,storm,S,base,floor,f)
flowingWater(S,floor,ice,rain,now,schedule[idx],storm)
lake(S,floor,ice,rain,drift)
waterY=floor;frozen=ice>.55;iceLines(now,floor,S)
if(idx>=0&&storm<2){
 let hit=schedule[idx]
 if(hit.slot===4)strike(idx,storm,S,base,floor,f)
}
if(impact){
 const age=Math.max(0,(now-impact.time)/1000),x=impact.x
 if(age>1.9)impact=null
 else{
 if(!impact.point){let top=targets[impact.slot];impact.point=top?[top[0],base-S+top[1]+4]:[x,base-S*.6]}
 strike(impact.slot,age+.085,S,base,floor,f,impact)
 }}
const hitAge=impact?(now-impact.time)/1000:storm,hitEvent=impact||schedule[idx]
if(hitEvent?.point&&hitAge>=0&&hitAge<.85&&!paused){
 const [hx,hy]=hitEvent.point
 if(flashCopy.width!==Math.ceil(W*.55)||flashCopy.height!==Math.ceil(floor*.55)){
   flashCopy.width=Math.ceil(W*.55);flashCopy.height=Math.ceil(floor*.55)
 }
 flashCopy.getContext('2d').drawImage(c,0,0,c.width,floor*D,0,0,flashCopy.width,flashCopy.height)
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=.18*Math.exp(-hitAge*5);g.fillStyle='#abcaff';g.fillRect(0,0,W,H)
 for(let row=0;row<Math.min(H-floor,H*.34);row+=3){
  const dy=row/(H*.34),sx=Math.sin(row*1.7+t*9)*(3+dy*19)
  g.globalAlpha=.52*Math.exp(-hitAge*4)*(1-dy)
  g.drawImage(flashCopy,0,Math.max(0,(floor-4-row*1.45)*.55),flashCopy.width,2,sx,floor+row,W,2)
 }
 shine(hx,floor,46,'#c7ebff');g.restore()
}
seed=91
for(let i=0;i<720;i++){let x=r(),y=r(),z=r(),speed=.5+z*1.5
if(rain && i<170+550*heavy){g.strokeStyle='rgba(210,233,255,'+rain*z*(.27+.36*heavy)+')';g.beginPath();let a=((x+10-t*7/60)%1)*W,b=((y+t*Math.round(60*speed)/60)%1)*H;g.moveTo(a,b);g.lineTo(a-2-heavy*6,b+z*(12+heavy*25));g.stroke()}
if(i<460){
 let snow=weight(0),spring=weight(1),autumn=weight(5),leaf=spring+autumn,depth=.24+.74*z
 let py=((y+t*Math.round(4*speed)/60)%1)*H
 if(snow && i<35+425*flurry){g.globalAlpha=snow*depth;g.fillStyle=rare>=.43&&rare<.55&&i%3===0?'#ffdc89':'#f7fbff';g.beginPath();g.arc(x*W,py,1+z*z*(1.3+flurry*1.8),0,7);g.fill()}
 if(leaf&&i<138){
 let gust=.5+.5*Math.sin(t*.77+.9*Math.sin(t*.37)),u=t*(.038+.053*z)-.06*Math.cos(t*.77)+.046*Math.sin(t*1.2+i)
 let px=((x+u+2)%1)*W
 g.globalAlpha=leaf*depth;g.fillStyle=spring>0?['#ffcad7','#fff2ea','#f19bb6'][i%3]:['#ce6634','#ffb653','#ca893a'][i%3]
 g.beginPath();g.ellipse(px,py+Math.sin(i+t*1.5)*H*.014,2+z*z*5,(1+z*2)*(.35+.65*Math.abs(Math.sin(i+t*2))),.7-gust*.8+Math.sin(i+t*2)*.82,0,7);g.fill()
 }
 if(i<234&&weight(2)){g.globalAlpha=weight(2)*depth*.43;g.fillStyle='#ffe398';g.beginPath();g.arc(((x+t/30)%1)*W,py,.6+z*1.7,0,7);g.fill()}
 }}
if(sec>=0&&sec<1.6){g.globalAlpha=(paused?.12:.68)*Math.exp(-sec*3.6);g.fillStyle='#ffe9a3';g.fillRect(0,0,W,H)}
evening(now,S,night,ice,rain,sec);g.globalAlpha=1;c.style.visibility="visible";$("still").style.display="none";crossing(sec,now)}
window.onpointermove=e=>pan=5*(e.clientX/W-.5)

const entry=$('entry'),veil=$('crossing'),ink=veil.getContext('2d')
let entered=0,particles=null,activated=false,started=false,done=false
function clockDate(now){
 if(duration===0)return new Date()
 return new Date(deadline-duration*1000+Math.floor(Math.max(0,now-entered)))
}
function starMap(){
 const S=Math.min(W*.36,H*.32)
 paintYear(S,1)
 const w=yearLayer.width,h=yearLayer.height,mask=yearLayer.getContext('2d').getImageData(0,0,w,h).data
 const points=journey.skyPoints(),stars=[],stride=Math.max(1,Math.ceil(S*D/75))
 let key=764
 const rng=()=>((key=key*16807%2147483647)/2147483647)
 for(let y=0;y<h;y+=stride)for(let x=0;x<w;x+=stride){
  const row=y/D+H*.568-S
  if(row>H*.568||mask[4*(y*w+x)+3]<170||rng()>.44)continue
  const target=points[stars.length]
  stars.push([x/w,row/H,target?target[0]:rng(),target?target[1]:rng()*.62,rng(),rng(),rng(),!!target])
 }
 return stars
}
function complete(){
 if(done)return
 releaseHand()
 done=true
 journey.begin(ac,false)
 if(ac&&master)master.gain.setTargetAtTime(0,ac.currentTime,.1)
 document.documentElement.classList.remove('waiting')
 const stage=document.getElementById('stage')
 stage.inert=false;stage.style.removeProperty('transform');stage.style.removeProperty('opacity')
 const hint=document.getElementById('hint')
 hint.style.removeProperty('visibility')
 if(!paused&&hint.animate)hint.animate([{opacity:0},{opacity:.7}],{duration:1200,easing:'ease-in-out'})
 window.scrollTo(0,0)
 host.style.display='none'
 particles=null;veil.width=1;mirror.width=1;frostSheet=null;flashCopy.width=1
}
function replayShort(){
 releaseHand()
 document.documentElement.classList.add('waiting')
 duration=30
 rare=Math.random();starTaps=[];frostMarks=[]
 host.style.display='block'
 host.style.backgroundColor='#102237'
 surfaceUI.inert=false
 surfaceUI.style.opacity='1'
 c.style.transform='none'
 c.style.opacity='1'
 veil.width=1
 activated=done=started=locked=false
 particles=impact=drag=trail=meteor=wish=streak=null;nextStreak=0
 beat=previous=activeSlot=-1
 t=lift=velocity=previousTime=0
 cracks=[];ripples=[];schedule=makeStorm()
 rockets.forEach(event=>event.fired=false)
 resize()
 if(ac&&master){ac.resume().catch(()=>{});master.gain.setTargetAtTime(on?.65:0,ac.currentTime,.38)}
 entered=performance.now()
 last=entered-60
 frame(entered)
}
function crossing(s,now){
 if(s<0)return

 const stage=document.getElementById('stage')
 if(s>=7.92&&!activated){activated=true;journey.wake(ac,false)}
 if(s>=13){complete();return}
 if(s<2.55)return
 const density=Math.min(D,1.65)
 if(veil.width!==Math.floor(W*density)||veil.height!==Math.floor(H*density)){
 veil.width=Math.floor(W*density);veil.height=Math.floor(H*density);ink.setTransform(density,0,0,density,0,0)
 }
 ink.clearRect(0,0,W,H)
 if(!particles&&!paused)particles=starMap()
 const ascent=ramp(s,3.8,7.8),reveal=ramp(s,7.8,12.85),sky=ascent*(1-reveal)
 surfaceUI.style.opacity=String(1-ramp(s,2.6,5.2))
 host.style.backgroundColor='transparent'
 c.style.opacity=String(1-ramp(s,6.85,7.8))
 if(sky>0){
 const bg=ink.createLinearGradient(0,0,0,H*.69+40)
 bg.addColorStop(0,'#02071b'); bg.addColorStop(1,'#294674')
 ink.fillStyle=bg;ink.globalAlpha=sky;ink.fillRect(0,0,W,H)
 }
 if(!paused){
 ink.fillStyle='#fff6d8'
 const fade=1-ramp(s,6.85,10.25)
 for(let i=0;i<particles.length;i++){
 const [ox,oy,u,v,a,b,z,anchor]=particles[i]
 const age=s-2.6-b*.85
 if(age<0||(!anchor&&fade<=0))continue
 const q=ramp(age,0,anchor?5.85:5.25),arc=q*(1-q)
 let x=W*(ox+(u-ox)*q+arc*.19*Math.sin(z*19+q*4)),y=H*(oy+(v-oy)*q-arc*(.28+.42*a))
 const size=(.55+1.6*z)*(1-.39*q)
 ink.globalAlpha=(anchor?1-ramp(s,9.5,12.8):fade)*ramp(age,0,.85)*(.37+.63*z)*(.85+.15*Math.sin(s*4+a*10))
 ink.fillRect(x-size/2,y-size/2,size,size)
 }}
 const u=ramp(s,4.2,9.35),dash=ramp(s,8.75,12.95)
 const x=W*(.72-.51*u+.62*dash),y=H*(.48-.39*u+.24*dash)
 const strength=ramp(s,3.55,4.65)*(1-ramp(s,12,13))
 if(strength>0&&!paused){
 ink.globalAlpha=strength
 if(dash>0){
 const trailLength=ramp(dash,0,.28)*(1-ramp(dash,.72,1))
 const tx=x-.21*W*trailLength,ty=y-.081*H*trailLength
 const tail=ink.createLinearGradient(tx,ty,x,y)
 tail.addColorStop(0,'#ffc96a00');tail.addColorStop(1,'#ffe3a2')
 ink.strokeStyle=tail;ink.lineWidth=1.6;ink.beginPath();ink.moveTo(tx,ty);ink.lineTo(x,y);ink.stroke()
 }
 const glow=ink.createRadialGradient(x,y,0,x,y,22);glow.addColorStop(0,'#fff8dc');glow.addColorStop(.16,'#ffd598ab');glow.addColorStop(1,'#ffc77400')
 ink.fillStyle=glow;ink.fillRect(x-22,y-22,44,44);ink.fillStyle='white';ink.beginPath();ink.arc(x,y,2,0,Math.PI*2);ink.fill()
 }
 ink.globalAlpha=1
}
surfaceUI.inert=true
if(preview){entry.querySelector('.prompt').textContent='Preview midnight';entry.querySelector('.hint').textContent='30 seconds to 2027 · Sound on'}
const petals=['#ffa1ad','#ffd06a','#b8a1ff','#7ae5db','#ff9878','#f598d8']
const orbit=document.createElement('span')
orbit.className='orbit'
for(let i=0;i<12;i++){
 const bud=document.createElement('i')
 bud.style.setProperty('--a',i*30+'deg')
 bud.style.setProperty('--bud',petals[i%6])
 orbit.append(bud)
}
entry.querySelector('.orb').append(orbit)
function springOpen(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const layer=document.createElement('canvas'),ctx=layer.getContext('2d')
 if(!ctx)return
 layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:20'
 const w=innerWidth,h=innerHeight,d=Math.min(1.5,devicePixelRatio||1)
 layer.width=w*d;layer.height=h*d;ctx.scale(d,d)
 shadow.append(layer)
 const box=orbit.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2
 const size=Math.min(1.3,w/375,h/620),tau=Math.PI*2
 const bits=Array.from({length:84},(_,i)=>{
   const a=i*2.39996,dist=.21+.49*Math.random()
   return {a,dx:Math.cos(a)*w*dist,dy:Math.sin(a)*h*dist,
   wait:Math.random()*.32,life:1.25+Math.random()*.98,r:(4+Math.random()*7)*size,
   tint:petals[i%6],spin:3+Math.random()*6,flower:i%5===0}
 })
 function petal(r,tint){
   const wash=ctx.createLinearGradient(0,0,0,-r)
   wash.addColorStop(0,'#fff4b9');wash.addColorStop(.65,tint);wash.addColorStop(1,'#fff1e9')
   ctx.fillStyle=wash;ctx.beginPath();ctx.moveTo(0,0)
   ctx.bezierCurveTo(-r*.72,-r*.74,-r*.23,-r*1.19,r*.08,-r)
   ctx.bezierCurveTo(r*.59,-r*.89,r*.43,-r*.32,0,0);ctx.fill()
 }
 function butterfly(t,i){
   const u=Math.min(1,Math.max(0,(t-.14-i*.105)/2.32))
   if(!u||u===1)return
   const dir=i%2?1:-1,fly=1-(1-u)**1.65
   ctx.save()
   ctx.globalAlpha=ramp(u,0,.1)*(1-ramp(u,.68,1))
   ctx.translate(x+dir*w*fly*(i<2?.46:.25)+Math.sin(u*8+i)*fly*w*.09,y-h*fly*(i<2?.23:.49)+Math.sin(u*10+i)*fly*18)
   ctx.rotate(dir*.48+.24*Math.sin(8*u+i))
   const s=size*(.35+.86*Math.sin(Math.PI*u))
   ctx.scale(s,s)
   for(const side of [-1,1]){
     ctx.save();ctx.scale(side*(.64+.33*Math.sin(21*t+i)),1)
     ctx.rotate(.94);petal(22,petals[i]);ctx.rotate(1.18);petal(13,petals[i+1]);ctx.restore()
   }
   ctx.fillStyle='#653f46';ctx.beginPath();ctx.ellipse(0,0,1.25,6,0,0,tau);ctx.fill()
   ctx.restore()
 }
 const start=performance.now()
 function bloom(now){
   const t=(now-start)/1000
   ctx.clearRect(0,0,w,h)
   for(const b of bits){
     const u=Math.max(0,(t-b.wait)/b.life)
     if(!u||u>=1)continue
     const k=1-(1-u)**2.35
     ctx.save();ctx.globalAlpha=ramp(u,0,.09)*(1-ramp(u,.47,1))
     ctx.translate(x+Math.cos(b.a)*38+b.dx*k+14*Math.sin(u*6)*k,y+Math.sin(b.a)*38+b.dy*k+u*u*h*.17)
     ctx.rotate(b.a+b.spin*u)
     if(b.flower){
       for(let j=0;j<5;j++){petal(b.r*1.3,b.tint);ctx.rotate(tau/5)}
       ctx.fillStyle='#ffe586';ctx.beginPath();ctx.arc(0,0,b.r*.28,0,tau);ctx.fill()
     }else{ctx.scale(Math.cos(b.a+u*7),1);petal(b.r*1.8,b.tint)}
     ctx.restore()
   }
   for(let i=0;i<4;i++)butterfly(t,i)
   if(t<2.85)requestAnimationFrame(bloom)
   else layer.remove()
 }
 requestAnimationFrame(bloom)
}
entry.onclick=()=>{
 if(entry.disabled)return
 entry.disabled=true;entered=performance.now()

 try{journey.motion()}catch{}
 unlock()
 surfaceUI.inert=false;last=entered;journey.share(ac);
 requestAnimationFrame(frame)
 springOpen()
 entry.classList.add('opening')
 setTimeout(()=>entry.remove(),1650)
}
})()
