// Five small software-rendered scenes. All coordinates below are in CSS pixels.
const {cos:C,sin:S,PI,hypot,abs,min,max,pow}=Math, TAU=PI*2
const modes={
 prism:['Aim the beam','White light','Red laser','Blue laser'],
 gyro:['Turn the gems','Brilliant','Marquise','Princess'],
 glider:['Steer the plane','Coast','Alpine','Sunset'],
 stream:['Stir the current','Tide','Eddy','Twin'],
 sponge:['Move the camera','Entrance','Inside','Beyond']
}
const clamp=x=>max(0,min(1,x))
function rotate([x,y,z],a,b,r=0){
 const u=C(a)*x-S(a)*z, v=S(a)*x+C(a)*z, h=C(b)*y-S(b)*v
 return [u*C(r)-h*S(r),u*S(r)+h*C(r),y*S(b)+v*C(b)]
}
function tools(g){
 function line(p,ink,k=1,fill=false){
   g.beginPath()
   for(let i=0;i<p.length;i++)g.lineTo(p[i][0],p[i][1])
   if(fill){g.closePath();g.fillStyle=fill;g.fill()}
   if(ink){g.lineWidth=k;g.strokeStyle=ink;g.stroke()}
 }
 function spot(x,y,r,ink,v=r){
   g.beginPath();g.ellipse(x,y,r,v,0,0,TAU);g.fillStyle=ink;g.fill()
 }
 function grad(x,y,u,v,...inks){
   const a=v===null?g.createRadialGradient(x,y,0,x,y,u):g.createLinearGradient(x,y,u,v)
   inks.forEach((s,i)=>a.addColorStop(i/(inks.length-1),s));return a
 }
 function halo(x,y,r,ink){spot(x,y,r,grad(x,y,r,null,ink,'transparent'))}
 return {g,line,spot,grad,halo}
}
const scenes={
 prism({g,line,spot,grad,halo,w,h,x,y,t,m}){
   const s=min(w*.29,h*.44),X=w*.46,Y=h*.51,a=.46+(x-.5)*.68+.07*S(t),b=.17+(y-.5)*.4
   const project=(u,v,z)=>{const [i,j,k]=rotate([u,v,z],a,b,-.12);return [X+i*s*5/(5+k),Y+j*s*5/(5+k)]}
   const tri=z=>[project(0,-1,z),project(1,.72,z),project(-1,.72,z)]
   const [A,B,D]=tri(-.46),[E,F,G]=tri(.46)
   halo(X,Y,s*1.6,'#384b8073')
   for(let i=1;i<330;i++)spot(w*(.5+.5*S(374*i)),h*(.5+.5*S(79*i)),.25+i%4*.23,'#c5e6ff50')
   const glass=(p,...c)=>line(p,'#caf5ffcc',1.3,grad(...p[0],...p[2],...c))
   glass([E,F,G],'#8aa4d299','#d2e9ff12','#90e6fd88')
   glass([G,F,B,D],'#fffffff0','#151e44ad','#b7b9ef75','#53d0f88a')
   glass([G,E,A,D],'#a5edffb3','#172550aa','#4467a9b3','#ffffff')
   glass([A,E,F,B],'#fff','#4783d877','#10133499','#c4ccff')
   glass([A,D,B],'#e7faffbe','#27366c5a','#12163079','#93e2ff99')
   for(let i=1;i<12;i++){
     const p=tri(.46-i*.076)
     line([p[2],p[0],p[1],p[2]],i===11?'#fff':'#a0ceff28',.7)
   }
   const point=(u,v,f)=>u.map((a,i)=>a*(1-f)+v[i]*f)
   const L=point(E,G,.37+y*.38),R=point(A,B,.53+.18*(y-.5))
   const start=[0,h*(.15+.74*y+.07*S(t*.68))]
   g.globalCompositeOperation='lighter'
   for(const [k,ink] of [[18,'#438dff1a'],[7,'#5dc8ff65'],[2.2,'white']])line([start,L],ink,k)
   for(let i=0;i<88;i++){
     const f=i/87,delta=m?.035:.38+x*.54
     const c=m?(m===1?6:208):f*279
     const edge=[R[0],R[1]+s*.13*(f-.5)],end=[w,h*(.54+(f-.5)*delta+.19*(y-.5))]
     const ink='hsla('+c+',100%,56%,'
     line([L,edge],ink+'.07)',1.6)
     line([edge,end],ink+(m?'.08)':'.19)'),max(2,h*delta/28))
     line([edge,end],ink+(m?'.16)':'.66)'),max(.65,h*delta/84))
     for(let j=0;j<4;j++){
       const p=point(edge,end,(t*.1+abs(S(i*217+j*119)))%1)
       spot(...p,.45+i%5*.23,'#fff8')
     }
   }
   for(const p of [L,R]){halo(...p,39,'#a8e4ffff');halo(...p,13,'white')}
 },
 gyro({g,line,spot,grad,halo,w,h,x,y,t,m}){
   const mid=h*.5,sz=min(h*.42,w*.206)
   function jewel(cx,r,cut,hue,turn){
     const n=[16,12,8][cut], a=t*.19+turn+(x-.5)*3, b=.43+(y-.5)*1.4+.18*S(t*.52+turn)
     const vertex=(i,k,z)=>{
       let u=C(TAU*i/n),v=S(TAU*i/n)
       if(cut===1){v*=1.12;u*=.75*(1-abs(v)*.42)}
       if(cut===2){const f=.77/max(abs(u),abs(v));u*=f;v*=f}
       const [p,q,d]=rotate([u*k,v*k,z],b,.28*C(a),a)
       return [cx+p*r,mid+q*r,d]
     }
     g.save();g.translate(cx,mid+r*.69);g.scale(1,.23);halo(0,0,1.4*r,'#213f3690');g.restore()
     const facets=[]
     const add=(...p)=>facets.push({p,z:p.reduce((v,P)=>v+P[2],0)/p.length})
     const ring=(k,z,shift)=>Array.from({length:n+1},(_,i)=>vertex(i+shift,k,z))
     const rings=[ring(0,.91,0),ring(.55,.41,.5),ring(1,.03,0),ring(1,-.05,0),ring(.72,-.31,.5),ring(.47,-.43,0),ring(.25,-.46,.5),ring(0,-.47,0)]
     for(let j=1;j<rings.length;j++){
       const p=rings[j-1],q=rings[j]
       for(let i=0;i<n;i++){add(p[i],q[i],q[i+1]);add(q[i+1],p[i+1],p[i])}
     }
     facets.sort((a,b)=>b.z-a.z)
     facets.forEach(({p,z},i)=>{
       const [u,v,d]=p,[dx,dy]=[v[0]-u[0],v[1]-u[1]]
       if(abs(dx*(d[1]-u[1])-dy*(d[0]-u[0]))<.08)return
       const theta=Math.atan2(dy,dx), light=pow(abs(C(theta*2+z*4+.23*t)),2)
       const color=(l,shift=0)=>'hsl('+(hue+shift)+',72%,'+l+'%)'
       line(p,'#fff8',.55,grad(u[0],u[1],v[0],v[1],color(8+light*55),color(17+light*81,19),color(10+light*58,-14)))
     })
     for(let i=0;i<3;i++){
       const p=rings[2][(i*4+1)%n],u=p[0],v=p[1],l=r*(.083+.052*C(t*2+i))
       halo(u,v,l,'#fffffff9')
       line([[u,v-l],[u+l*.12,v-l*.1],[u+l*.8,v],[u+l*.12,v+l*.1],[u,v+l],[u-l*.11,v],[u-l*.8,v],[u-l*.12,v-l*.1]],null,0,'white')
     }
   }
   const step=min(w*.323,sz*2.23)
   for(const side of [-1,1]){
     const cx=w*.5+step*side
     g.save();g.translate(cx,mid);g.strokeStyle='#98732c7a';g.lineWidth=.8
     for(let k=0;k<3;k++){g.beginPath();g.ellipse(0,0,sz*.715,sz*(.72+k*.04),.4,0,TAU);g.stroke()}
     g.restore()
     jewel(cx,sz*.58,(m+(side<0?1:2))%3,side<0?30:207,side*.49)
   }
   jewel(w*.5,sz,m,161,-.15)
 },
 glider({g,line,spot,grad,w,h,x,y,t,m}){
   const sunset=m===2, alpine=m===1, off=t*19+x*98
   g.fillStyle=grad(0,0,0,h,sunset?'#e4878a':alpine?'#68b5cd':'#75d0dc',sunset?'#ffd498':'#ffefc5','#fffaed')
   g.fillRect(0,0,w,h)
   spot(w*.79,h*.29,min(h*.19,w*.102),sunset?'#ffef9f':'#ff6545')
   for(let i=0;i<23;i++){
     const cx=((i*317-off*.45)%(w+240)+w+240)%(w+240)-120,cy=h*(.13+.33*abs(S(i*4)))
     spot(cx,cy,26+i%5*11,1+i%4,'#fff9dacc')
   }
   const inks=sunset?['#eeb079','#cf7062','#983f59','#5a3658','#282848']:alpine?['#95bcc5','#6291ac','#3b7898','#165574','#123954']:['#92c5ba','#52a6ac','#218194','#106072','#0e415d']
   for(let layer=0;layer<5;layer++){
     const k=(alpine?.24:.135),step=h*(.31-layer*.026),shift=off*(layer+1)*.64
     const P=i=>[i*step-shift,h*(.58+layer*.103-k*(S(24*i+layer*81)+.3*S(i*23)))]
     for(let i=Math.floor(shift/step);i*step-shift<w;i++){
       const a=P(i),b=P(i+1)
       line([a,b,[b[0],h],[a[0],h]],inks[layer],1,inks[layer])
       line([a,b,[b[0]-step*.28,b[1]+h*.14]],null,0,'#10225922')
       if(alpine&&b[1]<a[1])line([b,[b[0]+step*.17,b[1]+(P(i+2)[1]-b[1])*.17],[b[0]-step*.1,b[1]+h*.075],[b[0]-step*.25,b[1]+(a[1]-b[1])*.25]],null,0,'#fffef1')
     }
   }
   const X=w*(.21+x*.6),Y=h*(.16+y*.57+.028*S(t*1.4)),r=min(w*.225,h*.46)
   g.setLineDash([8,7]);g.lineDashOffset=-t*24
   g.beginPath();g.moveTo(-3,h*.47);g.bezierCurveTo(X*.79,-h*.06,X*.95,h*.96,X*.48,h*.69);g.bezierCurveTo(X*.28,h*.59,X*.45,Y+.18*r,X,Y)
   g.strokeStyle='#c13721';g.lineWidth=2;g.stroke();g.setLineDash([])
   const P=(u,v,z)=>{const [i,j,d]=rotate([u,v,z],.22,.95+(x-.5)*1.25+S(t)*.14,-.35+(y-.5)*.62);return [X+i*r,Y+j*r,d]}
   const tip=P(1,0,0),keel=P(-.58,.38,0),faces=[]
   for(const s of [-1,1]){
     const root=P(-.5,0,.12*s),wing=P(-.92,-.1,s*.85),mark=P(-.82,-.078,.71*s)
     faces.push([[tip,root,keel],s<0?'#8c372b':'#a5b1c0'],[[tip,wing,root],s<0?grad(...wing.slice(0,2),...root.slice(0,2),'#fffcdf','#f1c6a2'):grad(...root.slice(0,2),...wing.slice(0,2),'#ffffff','#fff2d4')],[[tip,mark,wing],s<0?'#cd3527':'#fe542d'])
   }
   const z=([p])=>p[1][2]+p[2][2]
   for(const [p,c] of faces.sort((a,b)=>z(b)-z(a)))line(p,'#882e2217',1,c)
 },
 stream({g,line,spot,grad,halo,w,h,x,y,t,m}){
   const X=w*(.5+(x-.5)*.65),Y=h*(.5+(y-.5)*.7),r=min(h*.403,w*.42)
   const count=w<620?99:154
   g.globalCompositeOperation='lighter'
   for(let i=0;i<count;i++){
     const f=i/count,k=i%3,a=f*TAU*2+t*.12
     const ink=['#199ad0','#f35468','#9242da'][k],p=[]
     for(let j=0;j<=104;j++){
       const u=j/104,theta=TAU*u+.07*a, b=theta*(m===1?5:3)+a*.48+t*.35
       const rad=r*(.97+.24*S(b)+.09*S(theta*8+a)+.15*C(a)+.15*f)
       const [dx,dy,z]=rotate([rad*C(theta)*(m===2?1.76:1.45),rad*S(theta)*(m===2?C(theta)*1.8:1),r*.48*S(theta*2+a+t*.22)],.16*S(t*.31),.46,.16*S(a))
       const d=3*r/(3*r+z)
       p.push([X+dx*d,Y+dy*d])
     }
     line(p,ink+'09',5.6)
     line(p,ink+(i%7?'88':'ee'),i%7?.62:1.4)
     for(let j=i%15;j<100;j+=18)spot(...p[(j+Math.floor(t*10))%104],i%5?.7:1.45,'#ffd1baab')
   }
   g.globalCompositeOperation='source-over'
   g.fillStyle=grad(w/2,h*.5,min(w*.53,h*.63),null,'#070b1d','#070b1dfb','#070b1d00')
   g.fillRect(0,0,w,h)
 },
 sponge({g,line,spot,grad,w,h,x,y,t,m}){
   const X=w*(.5+(x-.5)*.46),Y=h*(.5+(y-.5)*.45)
   const angle=(x-.5)*.72+.105+.036*S(t*.58),size=min(h,w)
   g.fillStyle='#101624';g.fillRect(0,0,w,h)
   const paint=(p,q,c)=>line([p[0],p[1],q[1],q[0]],'#0f182b',.75,c)
   // Nested carpet faces bound a hollow perspective shaft.
   for(let j=8;j>=0;j--){
     const depth=j-.53*m-.14*S(.59*t), scale=size*1.59/pow(2.27,depth)
     const phi=angle+depth*(.14+m*.18)
     const center=[X+.12*size*S(depth*1.7+t*.25),Y+.06*size*C(depth)]
     const project=(u,v,k=1)=>[center[0]+(u*C(phi)-v*S(phi))*scale*k,center[1]+(u*S(phi)+v*C(phi))*scale*k]
     const block=(a,b,d,depth)=>{
       const k=.78, square=k=>[[a,b],[a+d,b],[a+d,b+d],[a,b+d]].map(([u,v])=>project(u,v,k))
       const p=square(1),q=square(k)
       if(p.every(([x])=>x<0)||p.every(([x])=>x>w)||p.every(([,y])=>y<0)||p.every(([,y])=>y>h))return
       if(depth===2)for(const side of [a<0?1:3,b<0?2:0]){
         const e=(side+1)%4
         paint([p[side],p[e]],[q[side],q[e]],['#83b7b2','#3b5c72','#658992','#263b58'][side])
       }
       line(p,'#16233b',.9,j%2?'#cbff42':'#e1f7ed')
       if(depth>0){
         const sub=d/3
         for(let i=0;i<3;i++)for(let l=0;l<3;l++){
           const u=a+i*sub,v=b+l*sub
           if(i===1&&l===1){
             const s=[project(u,v),project(u+sub,v),project(u+sub,v+sub),project(u,v+sub)]
             line(s,null,0,'#131e37')
             line([s[0],s[1],s[2],project(u+sub*.76,v+sub*.76)],null,0,'#527481')
           }else if(depth>1)block(u,v,sub,depth-1)
         }
       }
     }
     for(const u of [-1,0,1])for(const v of [-1,0,1])if(u||v)block((u-.5)/1.5,(v-.5)/1.5,2/3,j<4?2:1)
   }
 }
}
export function mount(host,spec){
 const id=spec.id.slice(5),[title,...items]=modes[id],draw=scenes[id]
 const media=matchMedia('(prefers-reduced-motion: reduce)'),events=new AbortController()
 const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:events.signal})
 host.innerHTML='<canvas tabindex="0" aria-label="'+title+' by dragging or using arrow keys. Home resets the view."></canvas><div class="f7-tools"><span>'+title+'</span>'+items.map(s=>'<button type="button">'+s+'</button>').join('')+'<button type="button" class="f7-run"></button></div>'
 const canvas=host.firstChild,g=canvas.getContext('2d'),buttons=[...host.querySelectorAll('button')],play=buttons.pop()
 const state={...tools(g),x:.5,y:.5,t:0,m:0}
 let playing=!media.matches,shown=true,raf=0,last=0,active=false
 function render(){
   const {w,h}=state
   if(!(w&&h))return
   g.clearRect(0,0,w,h);g.save();draw(state);g.restore()
 }
 function tick(now){
   if(now-last>=33){
     state.t+=min(.06,(now-last)/1000);last=now
     render()
   }
   raf=requestAnimationFrame(tick)
 }
 function update(){
   cancelAnimationFrame(raf)
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state.m)))
   play.textContent=playing?'Ⅱ':'▷'
   play.setAttribute('aria-label',playing?'Pause animation':'Play animation')
   render()
   if(shown&&playing&&!document.hidden)raf=requestAnimationFrame(tick)
 }
 function resize(){
   const ratio=min(1.8,devicePixelRatio),w=canvas.clientWidth,h=canvas.clientHeight
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
   g.setTransform(ratio,0,0,ratio,0,0);state.w=w;state.h=h;render()
 }
 function point(e){
   const b=canvas.getBoundingClientRect()
   state.x=clamp((e.clientX-b.x)/b.width);state.y=clamp((e.clientY-b.y)/b.height);render()
 }
 on(canvas,'pointerdown',e=>{active=true;canvas.setPointerCapture(e.pointerId);point(e)})
 on(canvas,'pointermove',e=>{if(active)point(e)})
 on(canvas,'lostpointercapture',()=>{active=false})
 on(canvas,'keydown',e=>{
   if(e.key==='Home')Object.assign(state,{x:.5,y:.5,m:0,t:0})
   else if(e.key.startsWith('Arrow')){
     state.x=clamp(state.x+({ArrowLeft:-.09,ArrowRight:.09}[e.key]||0))
     state.y=clamp(state.y+({ArrowUp:-.09,ArrowDown:.09}[e.key]||0))
   }else return
   e.preventDefault();update()
 })
 on(play,'click',()=>{playing=!playing;update()})
 buttons.forEach((button,i)=>on(button,'click',()=>{state.m=i;update()}))
 on(media,'change',()=>{playing=!media.matches;update()})
 on(document,'visibilitychange',update)
 const ro=new ResizeObserver(resize), io=new IntersectionObserver(([e])=>{shown=e.isIntersecting;update()})
 ro.observe(canvas);io.observe(canvas);resize();update()
 return ()=>{events.abort();ro.disconnect();io.disconnect();cancelAnimationFrame(raf);host.replaceChildren()}
}
