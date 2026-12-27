// A software projection stage. No GPU readback or textured stand-ins.
const {sin,cos,PI,min,max,hypot,sqrt,pow,abs}=Math, tau=PI*2
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const times=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i/n)}
const random=(seed=207)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function painter(c) {
 function stops(g,p){p.forEach((v,i)=>g.addColorStop(i/(p.length-1),v));return g}
 const linear=(x,y,u,v,...p)=>stops(c.createLinearGradient(x,y,u,v),p)
 const halo=(x,y,r,...p)=>stops(c.createRadialGradient(x,y,0,x,y,r),p)
 function fill(color,line,size=1){
  if(color){c.fillStyle=color;c.fill()}
  if(line){c.lineWidth=size;c.strokeStyle=line;c.stroke()}
 }
 function dot(x,y,r,color,ry=r,line,size=1,spin=0){
  c.beginPath();c.ellipse(x,y,r,ry,spin,0,tau);fill(color,line,size)
 }
 function line(pts,color,size=1,bg){
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  if(bg)c.closePath()
  fill(bg,color,size)
 }
 function move(x,y,rot,k,fn){c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);fn();c.restore()}
 function star(x,y,r,color){
  const pts=[]
  times(8,(i,f)=>pts.push([x+cos(f*tau)*r*(i%2?.16:.68),y+sin(f*tau)*r*(i%2?.16:1)]))
  line(pts,null,0,color)
 }
 return {c,dot,linear,halo,line,move,fill,star}
}

function shell({c,w,h,m,mode,x,y,effect,dot,line,linear,halo,star,move,fill}) {
 const rand=random(),cx=w*(m?.5:.28),cy=h*(m?.57:.56),s=min(w*(m?.461:.219),h*(m?.358:.39))
 const pearls=[['#fffbf8','#ffd6c8','#ce90ad','#75405a','#ffe5c7'],['#d5fffb','#68d3d6','#5877a3','#204568','#b9ffef'],['#faf3ff','#dabfff','#ab8bd0','#6f497a','#fde7e6']]
 const tint=pearls[mode]
 c.fillStyle=linear(0,0,w*.45,h,'#fbf3ea','#f4d5cf','#fbede0','#fff9ef');c.fillRect(0,0,w,h)
 function bead(a,b,r,p=tint) {
  dot(a+r*.18,b+r*.39,r*1.45,halo(a+r*.18,b+r*.39,r*1.45,'#5e112c72','#86415800'))
  dot(a,b,r,halo(a-r*.3,b-r*.36,r*1.5,'white',...p))
  dot(a-r*.32,b-r*.43,r*.23,'#fffdfae0',r*.14,null,0,-.55)
  if(r>10){
   dot(a-r*.04,b-r*.56,r*.067,'white')
   c.beginPath();c.arc(a,b,r*.8,.26,1.36);fill(null,'#fff7d59c',r*.037)
   dot(a-r*.22,b+r*.55,r*.44,halo(a-r*.22,b+r*.55,r*.44,'#b6f9ff7a','#ffffff00'))
  }
 }
 // Fine silk folds and two strings of graduated pearls.
 times(7,(i,f)=>{
  c.save();c.translate(-.32*w+f*w*1.62,h*.18);c.rotate(.63)
  c.fillStyle=linear(0,0,s,0,'#a2485600','#a5495520','#ffffff32','#ffffff00')
  c.fillRect(0,-h*2,s,h*4);c.restore()
 })
 for(const side of (m?[-1]:[-1,1])){
  const radius=s*(side<0?.89:1.92),u=side<0?-.2*s:w-s*.28,v=side<0?h+.03*s:-1.22*radius
  const ry=side<0?radius:radius*1.55
  dot(u,v,radius,null,ry,'#b67639',1.7)
  for(let a=side<0?-1.62:.55;a<(side<0?.45:2.81);){
   const r=s*(.019+.011*(.5+.5*sin(a*7)))
   bead(u+radius*cos(a),v+ry*sin(a),r,pearls[0])
   a+=2.19*r/hypot(radius*sin(a),ry*cos(a))
  }
 }
 times(78,()=>{const a=rand()*w*.52,b=rand()*h;if(rand()>.86)star(a,b,s*rand()*.07,'#fff8ed');else dot(a,b,rand()*1.5,'#fff')})
 move(cx,cy,-.15+.43*x,s/214,()=>{
  c.save();c.scale(1,.29);dot(0,328,224,halo(0,328,224,'#6e2939ae','#ad5e675e','#b24c5700'));c.restore()
  // Each scallop valve is a ruled fan with a bowed cross section.
  function valve(up) {
   const angle=up?1.59*effect-.45:.45
   const project=(a,t,flute=0)=>{
    let r=(218+10*cos(a*20))*t, z=r*cos(a),depth=(1-t)*t*166+flute
    return [r*sin(a)+x*z*.28, (up?-1:1)*(z*sin(angle)-(up?2*effect-1:1)*depth*cos(angle)) + (up?0:5)]
   }
   times(18,(i,f)=>{
    const a=(f-.5)*PI*.9,b=a+PI*.05
    const left=project(a,.91),right=project(b,.91)
    const ridge=(u,t)=>project(a+(b-a)*u,t,6*t*sin(PI*u))
    const pal=up?['#ae5b65','#ecb3a8','#ffebdc','#fff5dc','#edbabd','#b16976']:['#ad5573','#ffe7d3','#fdf4e9','#dc8ca0','#883c5f']
    const pts=[]
    times(13,(j)=>pts.push(ridge(0,j/12)))
    times(15,j=>pts.push(ridge(j/14,1)))
    times(13,j=>pts.push(ridge(1,1-j/12)))
    line(pts,'#e2a4a1',.65,linear(...left,...right,...pal))
    times(4,(j,v)=>line([ridge(.22+v*.71,.2),ridge(.22+v*.71,.97)],'#fff9ee73',.64))
    const edge=Array.from({length:17},(_,j)=>ridge(j/16,1))
    line(edge,'#aa613f',3);line(edge,'#ffe49d',1.45)
    const tip=project(b,1);bead(...tip,3.5,pearls[0])
   })
  }
  if(effect>.35)valve(true)
  valve(false)
  // Gold setting at the hinge.
  dot(0,59,100,linear(0,20,0,78,'#a46042','#ffda86','#803e39'),24,'#ffe9b3',2)
  times(23,(i,f)=>bead(91*cos(f*tau),53+19*sin(f*tau),6,pearls[0]))
  if(effect>.35){
   const a=28*x,b=6+15*y-20*effect
   bead(a,b,69,tint);star(a-24,b-30,15,'#ffffff')
   star(73,-95,13,'#fff');star(90,-81,6,'white')
  } else valve(true)
 })
}

function pond({c,w,h,m,t,mode,x,y,dot,line,linear,halo,star,move,fill,trail}){
 const rand=random(16),u=min(w,h*1.8)
 c.fillStyle=linear(0,0,w,h,'#031b22','#0e5b57','#195e57','#082132');c.fillRect(0,0,w,h)
 function ripple(a,b,r,v){
  times(4,(i,f)=>{let k=(t*.17+f)%1;dot(a,b,r*k,null,r*k*.32,'rgba(164,249,223,'+v*(1-k)+')',1.35)})
 }
 times(145,()=>{const a=w*rand(),b=h*rand();dot(a,b,rand()*u*.017,'#9afbd215',rand()*1.12)})
 function lily(a,b,r,flower){
  ripple(a,b,r*1.65,.4)
  c.save();c.translate(a,b);c.scale(1,.55);c.rotate(rand()*tau)
  dot(0,13,r,'#001e2bbb')
  c.beginPath();c.moveTo(0,0);c.arc(0,0,r,.35,tau);c.closePath()
  fill(linear(-r,-r,.82*r,r,flower?'#acc866':'#588658','#317651','#104b49','#073640'),'#a2be7880',1)
  times(17,(i,f)=>line([[0,0],[r*.95*cos(.36+f*5.88),r*.95*sin(.36+f*5.88)]],'#a2c4665c',.95))
  times(8,()=>dot(rand()*r*.6,-rand()*r*.75,rand()*2.5,'#e9faffbb'))
  c.restore()
  if(flower)move(a,b,0,r/75,()=>{
   times(3,j=>times(13,(i,f)=>{
    let a=f*tau+j*.6,x=(33-9*j)*cos(a),y=(15-4*j)*sin(a)-12-j*4
    dot(x,y,28-5*j,linear(0,-36,0,8,'#fff8c3','#fd9d86','#ce4162'),9-j,'#ffd3a9',.75,a)
   }))
   dot(0,-20,9,'#fdd56a',6)
  })
 }
 times(19,(i,f)=>{const a=i%2?rand()*.28:1-rand()*.21;lily(w*a,h*(a<.5?.315+.65*rand():rand()),u*(.029+.066*rand()),i%5===0)})
 for(const [a,b,r] of [[.04,.72,.14],[.86,.15,.096],[.96,.8,.151],[.72,.86,.062]])lily(w*a,h*b,r*u,true)
 times(80,()=>{const a=rand()*w,b=h*(.15+.65*rand())+4*sin(rand()*31+t),r=rand()*15;dot(a,b,r,halo(a,b,r,'#e7fda453','#a8fc9400'));dot(a,b,r*.12,'#fffdb3')})
 const a=w*(.53+.33*x),b=h*(.49+.28*y),s=min(w*.4,h*.53)
 for(const p of trail)ripple(w*p[0],h*p[1],s*(.6+p[2]),p[2]*.64)
 ripple(a,b+56,s*.96,.52)
 // Four leaf-shaped wings folded in 3-space, with a vein network.
 move(a,b,-.46+x*.61,s/239,()=>{
  dot(0,48,173,halo(0,48,173,'#001524a1','#00142700'))
  for(let side of [-1,1])for(let rear of [true,false]){
   const phase=.27+.27*sin(10*t+(rear?.6:0))+y*.28
   const point=(f,j)=>{
    const span=rear?218:242,width=pow(max(0,sin(f*PI)),.7)*(rear?34:29)
    return [side*(10+span*f*cos(phase)),(rear?2:-15)+(rear?65:-92)*f+j*width+span*f*sin(phase)*.21]
   }
   const points=[]
   times(41,i=>points.push(point(i/40,-1)));times(41,i=>points.push(point(1-i/40,1)))
   line(points,'#cdfff5',1.5,linear(...point(0,0),...point(1,0),'#f3d077b0','#7ad8bee6','#a6fbff64','#daf3ffc2','#529aa499'))
   times(5,j=>{
    const k=(j-2)/2
    line(Array.from({length:25},(_,i)=>point(i/24,k)),'#95f9fb',1)
    if(j<4)times(21,(i,f)=>line([point(f,k),point(f+.035,k+.5)],'#e7ffdf9e',.85))
   })
   line([point(.76,-1),point(.88,-1)],'#e48d4b',5)
  }
  for(let i=0;i<11;i++){
   const j=i*.057
   dot(0,18+i*13,8-j*5,linear(-7,0,7,0,'#08182d',mode?'#f7a928':'#4da8f8','#092543'),10,'#77ecd6',.7)
   dot(0,12+i*13,6-j*4,'#efb751',2)
  }
  dot(0,-9,19,linear(-20,0,20,0,'#001e23','#b1ffe0','#039874','#063540'),39,'#06343f',1)
  for(let side of [-1,1]){
   const k=side*13
   dot(k,-46,15,halo(k-4,-52,19,'#f9ffec','#23c9b4','#033334'),15,'#84f4ad',1)
   dot(k,-51,6,'#0b1a30');dot(k-2,-54,2,'white')
  }
  dot(0,-80,50,halo(0,-80,50,'#fdff85a6','#faffad00'));star(0,-80,14,'#fff6af')
 })
}

function desert({c,w,h,m,t,mode,x,y,effect,dot,line,linear,halo,move,star,fill}){
 const rand=random(33),night=mode===1
 c.fillStyle=linear(0,0,0,h*.72,...(night?['#24204c','#865588','#fc9672']:['#ef7545','#ffb360','#ffdf91']));c.fillRect(0,0,w,h)
 const sx=w*(m?.72:.744)-x*26,sy=h*.29,r=h*.184
 if(night){
  c.beginPath();c.arc(sx,sy,r,.26,4.57);c.bezierCurveTo(sx-r*.68,sy-r*.08,sx+r*.13,sy+r*.63,sx+r*cos(.26),sy+r*sin(.26))
  fill('#ffeddb')
 }else dot(sx,sy,r,'#fff4bd')
 times(90,()=>{const a=rand()*w,b=rand()*h*.45;if(night)star(a,b,rand()*3,'#fff7d3');else dot(a,b,rand()*w*.052,'#ffdb8d37',rand()*1.9)})
 const tones=night?['#925070','#733952','#453054','#272447','#191c31']:['#ec9662','#da6741','#ac4631','#833538','#572831']
 tones.forEach((tone,i)=>{
  const points=[[w,h],[0,h]]
  for(let j=-1;j<=w+14;j+=9){
   const d=(j+x*i*13)/w,p=.44+i*.098+.057*sin(d*(9+i)+i*4)+.02*sin(d*36)
   points.push([j,h*(p+rand()*.014)])
  }
  line(points,null,0,tone)
 })
 function cactus(px,py,k){
  move(px,py,0,k,()=>{
   c.lineCap='round'
   for(const [col,width] of [['#302d36',21],['#416054',16],['#8b925e',2]]){
    line([[-3,0],[-3,-123]],col,width)
    for(let i of [-1,1]){
     c.beginPath();c.moveTo(0,-49+13*i);c.quadraticCurveTo(i*32,-49+13*i,i*32,-65+13*i);c.lineTo(i*32,-99+13*i);fill(null,col,width*.72)
    }
   }
   dot(-3,0,34,'#3519304a',5)
  })
 }
 for(let [a,b,k] of [[.09,.72,1.53],[.155,.67,.46],[.915,.7,1.12],[.832,.66,.51]])cactus(a*w+x*17,b*h,k*h/485)
 times(270,()=>{let a=rand()*w,b=h*(.77+rand()*.23);dot(a,b,rand()*5,'#ffb57047',rand()*1.75)})
 function agave(px,py,k,angle){
  move(px,py,0,k,()=>{
   dot(0,1,198,'#2e122b70',32)
   const leaves=[],rise=.39+.2*y
   // Folded leaf blades, ordered from the back of each concentric rosette.
   times(44,(i,f)=>{
    const theta=angle+i*2.39996,z=sin(theta),l=213*(1-.53*f),reach=(1-f*.9),height=(.41+f*1.27)
    const point=(u,j)=>{
     const r=l*u*reach,side=pow(max(0,sin(PI*u)),.77)*l*.152*j
     const a=r*cos(theta)-side*z,b=r*z+side*cos(theta),c=l*((u*.82+.18*u*u)*height+.14*sin(PI*u)+.045*abs(j)*sin(PI*u))
     return [a,b*rise-c]
    }
    leaves.push([point,reach*z+f*.32,i])
   })
   leaves.sort((a,b)=>a[1]-b[1]).forEach(([p,d,i])=>{
    for(const side of [-1,1]){
     const points=[]
     times(17,j=>points.push(p(j/16,0)));times(17,j=>points.push(p(1-j/16,side)))
     let colors=side<0?['#14302e','#236151','#599175','#adc378']:['#102c37','#194647','#39716b','#7fada1']
     if(night)colors=side<0?['#1b1934','#27395b','#407486','#88b8b1']:['#0e172a','#1d2c4a','#305579','#699097']
     line(points,'#113e36',.72,linear(...p(0,0),...p(1,0),...colors))
     line(points.slice(17),'#ffe398',1.27)
     times(8,(j,f)=>line([p(.24+.72*f,side),p(.27+.72*f,side*1.108)],'#ffd999',1))
     line([p(.23,side*.66),p(.5,side*.63),p(1,side)],'#d5e79f3b',.83)
    }
   })
   if(effect>0)times(5,i=>{
    const a=i*.41-2.5,p=sin(a)*112*effect,b=cos(a)*105*effect-153
    line([[0,-105],[p,b]],'#abc973',4)
    times(12,(j,f)=>dot(p+cos(f*tau)*13*effect,b+sin(f*tau)*13*effect,12*effect,j%2?'#ff6546':'#ffb228',5*effect,'#ffd686',.5,f*tau))
    dot(p,b,7*effect,'#fcdf62')
   })
  })
 }
 const size=min(w/(m?498:1030),h/390)
 agave(w*.18,h*.86,size*.51,-x);agave(w*.85,h*.94,size*.63,x)
 agave(w*.51,h*(m?.806:.88),size*(m?1.17:1.43),x*3.3+.06*sin(.54*t))
}

function meadow({c,w,h,m,t,mode,x,y,effect,dot,line,linear,halo,move,fill}){
 const rand=random(13)
 c.fillStyle=linear(0,0,0,h,'#9ebfe4','#ffe8d1','#ffedc4','#ffd18b','#995240')
 c.fillRect(0,0,w,h)
 dot(w*.68,h*.75,h*.31,halo(w*.68,h*.75,h*.31,'#fffde1','#fff6d700'))
 dot(w*.68,h*.75,h*.074,'#fff9d5')
 times(125,()=>dot(w*rand(),h*rand()*.7,rand()*66,'#ffffff12',rand()*3))
 times(4,i=>{
  const pts=[[0,h]]
  times(161,(j,f)=>pts.push([f*1.02*w,h*(.74+i*.062+.036*sin(9*f+i*2)+.013*sin(24*f))]))
  pts.push([w,h]);line(pts,null,0,['#da8a6b80','#b57872','#996067','#643a56'][i])
 })
 times(830,()=>{
  let a=rand()*w,b=h*(.84+rand()*.19),d=h*.125*rand()
  let u=d*(.23+.46*x+.08*sin(t+a))
  line([[a,b],[a+u,b-d]],rand()<.5?'#80445285':'#fcdb848c',rand()*1.35)
  dot(a+u,b-d,rand()*1.7,'#ffdb8991',rand()*5,null,0,.56)
 })
 function seed(a,b,r,spin,opacity=1){
  move(a,b,spin,r,()=>{
   c.globalAlpha=opacity
   line([[0,0],[0,1.74]],'#fdf9e2',.071)
   dot(0,1.9,.113,'#8b4d35',.42)
   c.beginPath()
   times(15,(i,f)=>{let q=tau*f;c.moveTo(0,0);c.quadraticCurveTo(.71*cos(q),-.17,cos(q),sin(q)*.36-.74)})
   fill(null,'#fffef2',.056)
  })
 }
 function puff(cx,cy,r,side){
  // Fibonacci sphere, projected stalks and a separate flight for every seed.
  const yaw=.025*t+x*1.27
  c.beginPath();c.moveTo(cx+.37*r*side,h);c.quadraticCurveTo(cx+r*.75*side,.55*h+cy*.45,cx,cy)
  fill(null,linear(cx,cy,cx,h,'#946940','#937241','#6d4351'),r*.061)
  dot(cx,cy,r*1.25,halo(cx,cy,r*1.25,'#fa914254','#feebaf66','#fefbe500'))
  dot(cx,cy,r*.22,halo(cx-r*.04,cy-r*.04,r*.28,'#fff3a7','#be6c3d','#793d33'))
  times(155,(i,f)=>{
   const q=2.39996*i+yaw,ny=f*2-1,left=sqrt(1-ny*ny),nx=left*cos(q),z=left*sin(q)
   const dist=.85+.136*rand(),phase=(i*31%155)/155
   const fly=clamp((effect-phase*.58)*2.34)
   let a=cx+nx*r*dist,b=cy+ny*r*dist
   if(fly===0)line([[cx+nx*r*.18,cy+ny*r*.18],[a,b]],'#fffdf0b8',r*.007)
   else{
    a+=fly*(1.2+phase)*r*(mode===1?-1:1)+x*fly*155
    b+=r*(fly*(.66*y-.85)+.22*sin(i+t*1.5)*fly)
   }
   seed(a,b,r*(.088+.028*z+.027*fly),Math.atan2(nx,-ny)*(1-fly)+fly*(x+.72*sin(q+t)),.78+.22*z)
  })
 }
 if(m){puff(w*.29,h*.51,min(w*.26,h*.267),-1);puff(w*.9,h*.71,h*.118,1)}
 else{puff(w*.107,h*.5,min(w*.128,h*.27),1);puff(w*.9,h*.606,min(w*.103,h*.2),-1)}
 times(27,(i,f)=>{
  const a=((rand()+.015*t+1+x*.13)%1)*w,b=((m?.217:.075)+rand()*.56)*h
  if(!m&&a>w*.26&&a<w*.74&&b>h*.12)return
  seed(a,b,4+f*9,.57*sin(t*.66+i*8)+x,.92)
 })
}

function micro({c,w,h,m,t,mode,x,y,dot,line,linear,halo,star,move}){
 const rand=random(17),cx=w*(m?.5:.724),cy=h*(m?.43:.45),s=min(w*(m?.467:.269),h*(m?.4:.433))
 c.fillStyle=halo(cx,cy,s*1.63,'#205873','#10344e','#0a1730','#070e21')
 c.fillRect(0,0,w,h)
 times(350,()=>{
  const a=w*rand(),b=h*rand(),r=rand()
  if(a<w*.43&&!m)return
  if(r>.92)dot(a,b,r*14,halo(a,b,r*14,'#98d6df3b','#74c8e000'))
  dot(a,b,.33+1.12*rand(),'#a2e5ff69')
 })
 const cut=mode===1
 function cell(a,b,r,alpha){
  // Icosahedral shell subdivided on the sphere. Unique edge midpoints
  // make the meridians and oblique facets share their vertices.
  const yaw=x*2.99+t*.103+alpha,pitch=y*1.5+.48
  const rotate=([i,j,k])=>{
   const u=i*cos(yaw)-k*sin(yaw),v=i*sin(yaw)+k*cos(yaw)
   return [u,j*cos(pitch)-v*sin(pitch),j*sin(pitch)+v*cos(pitch)]
  }
  const points=[[0,1,0],[0,-1,0]],faces=[]
  times(10,i=>points.push([.8944*cos(i*PI/5),.4472*(i%2?-1:1),.8944*sin(i*PI/5)]))
  times(10,i=>{let j=2+(i+1)%10,k=2+(i+2)%10;faces.push([i%2,i+2,k],[i+2,j,k])})
  const mid=(a,b)=>{
   let p=points[a].map((v,i)=>v+points[b][i]),d=hypot(...p)
   return p.map(u=>u/d)
  }
  const ids=new Map()
  function split(a,b){
   const key=min(a,b)*1000+max(a,b)
   if(!ids.has(key)){ids.set(key,points.length);points.push(mid(a,b))}
   return ids.get(key)
  }
  times(alpha===1?2:1,()=>{
   const old=faces.splice(0)
   for(let [i,j,k] of old){
    let u=split(i,j),v=split(j,k),w=split(i,k)
    faces.push([i,u,w],[u,j,v],[v,k,w],[u,v,w])
   }
  })
  const vs=points.map((p,i)=>[...rotate(p),.85+.25*(.5+.5*sin(i*7.46))])
  const at=(p,k=.74)=>[a+r*k*p[0],b+r*k*p[1]]
  const order=vs.slice().sort((a,b)=>a[2]-b[2])
  const mesh=faces.map(f=>[f,f.reduce((s,i)=>s+vs[i][2]/3,0)]).sort((a,b)=>a[1]-b[1])
  c.save();c.globalAlpha=alpha
  dot(a,b,r,halo(a,b,r,'#ec7f9656','#3975ce5a','#38e6f50a','#00000000'))
  const size=r/250
  function layer(front){
   for(let [f,d] of mesh){
    if((d>0)!==front||cut&&front)continue
    let ps=f.map(i=>at(vs[i]))
    line(ps,front?'#75dbf7b9':'#2689c9a3',size*(1.2+d),front?'#41efef0a':'#317cef08')
    if(front){
     let u=ps.reduce((s,p)=>s+p[0]/3,0),v=ps.reduce((s,p)=>s+p[1]/3,0)
     let rr=(.014+.038*abs(d))*r
     dot(u,v,rr,null,rr*(.21+.79*d),'#c0fff59c',.8*size,Math.atan2(v-b,u-a)+PI*.5)
    }
   }
   for(const p of order){
    if((p[2]>0)!==front||cut&&front)continue
    const [u,v]=at(p),[i,j]=at(p,p[3]),r0=(3.2+p[2])*size
    const color=front?'#bdfff5':'#629cde'
    line([[u+(j-v)*.043,v-(i-u)*.043],[i,j],[u-(j-v)*.043,v+(i-u)*.043]],color,.52*size,front?'#9decdc99':'#438cca66')
    dot(u,v,r0,front?'#195475':'#1c3255',r0,color,1.2*size)
    dot(i,j,r0*.44,color)
   }
  }
  layer(false)
  dot(a,b,r*.52,halo(a,b,r*.52,'#fffda9','#ff977b','#ff696c71','#ed367300'))
  for(let i=0;i<12;i++)for(let j=i+1;j<12;j++){
   const p=vs[i],q=vs[j]
   if(hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])>1.2)continue
   line([at(p,.338),at(q,.338)],'#ffe49e',1.9*size)
   dot(...at(p,.338),4*size,'#fff4b6')
  }
  times(47,(i,f)=>{const q=i*2.4+t*.26,d=sqrt(f)*r*.235;dot(a+d*sin(q),b+d*cos(q),size*(1+rand()*3),'#fffbc3')})
  layer(true)
  c.restore()
 }
 cell(cx+s*.97,cy-s*.8,s*.29,.5)
 cell(cx-s*.93,cy+s*.68,s*.215,.68)
 cell(cx,cy,s,1)
 if(cut){
  dot(cx,cy,s*.74,null,s*.74,'#9ff5ffbb',1.5)
  times(64,(i,f)=>line([[cx+s*.72*cos(f*tau),cy+s*.72*sin(f*tau)],[cx+s*.77*cos(f*tau),cy+s*.77*sin(f*tau)]],'#6df0efe0',.85))
 }
}

const studies={
 'nat-shell':[shell,'Drag to tilt the scallop',['Change pearl','Close lid']],
 'nat-dragonfly':[pond,'Guide the dragonfly to a light',['New light','Amber wings']],
 'nat-agave':[desert,'Turn the agaves',['Moonrise','Bloom']],
 'nat-achene':[meadow,'Drag to steer the seeds',['Send a breeze','Gather']],
 'nat-urchin':[micro,'Rotate the radiolarian',['Shell','Section','Reset']]
}
export function mount(host,spec){
 const [draw,label,actions]=studies[spec.id]
 const canvas=document.createElement('canvas'),bar=document.createElement('div')
 canvas.tabIndex=0
 canvas.setAttribute('aria-label',label+'. Drag or use arrow keys. Enter for '+actions[0]+', Home to reset.')
 bar.className='t20-controls'
 const buttons=actions.map(name=>{
  const btn=document.createElement('button');btn.type='button';btn.textContent=name;bar.append(btn);return btn
 })
 host.append(canvas,bar)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const g={...painter(canvas.getContext('2d')),mode:0,t:0,x:0,y:0,trail:[]}
 let active=true,frame,last,dx=0,dy=0,target,down=null,dead=false
 function reset(){
  dx=dy=g.x=g.y=g.t=g.mode=0;g.trail.length=0
  g.effect=target=draw===shell?1:0
  actions.forEach((name,i)=>buttons[i].textContent=name)
 }
 function tick(now){
  frame=0
  if(!active||dead)return
  const dt=reduce.matches?0:min(.058,(now-(last||now))/1000)
  if(!reduce.matches&&last&&dt<.037){wake();return}
  last=now
  g.t+=dt
  const k=reduce.matches?1:min(1,dt*(draw===pond?5:10))
  g.x+=(dx-g.x)*k;g.y+=(dy-g.y)*k
  g.effect+=clamp(target-g.effect,-1,1)*(reduce.matches?1:min(1,dt*(draw===meadow?1.2:6)))
  if(abs(g.effect-target)<.002)g.effect=target
  for(let p of g.trail)p[2]-=dt
  g.trail=g.trail.filter(p=>p[2]>0)
  const w=host.clientWidth,h=host.clientHeight
  if(!w||!h)return
  const d=min(2,window.devicePixelRatio||1,2050/w)
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  }
  g.c.setTransform(d,0,0,d,0,0);g.c.save()
  Object.assign(g,{w,h,m:window.innerWidth<=960});draw(g);g.c.restore()
  if(!reduce.matches&&(draw!==shell||g.effect!==target||abs(dx-g.x)+abs(dy-g.y)>.001))wake()
 }
 function wake(){if(!frame&&active&&!dead)frame=requestAnimationFrame(tick)}
 function guide(x,y){
  dx=clamp(x,-1,1);dy=clamp(y,-1,1)
  if(draw===pond)g.trail=[[.53+.33*dx,.49+.28*dy,1],...g.trail.slice(0,3)]
  if(draw===meadow){target=1;g.mode=dx<0?1:0}
  wake()
 }
 function act(i){
  if(draw===shell){
   if(!i){g.mode=(g.mode+1)%3;target=1}
   else target=1-target
   buttons[1].textContent=target?'Close lid':'Open lid'
  }
  if(draw===pond){
   if(i){g.mode=1-g.mode;buttons[1].textContent=g.mode?'Blue wings':'Amber wings'}
   else guide(dx>.2?-.66:.74,dy>=0?-.6:.67)
  }
  if(draw===desert){
   if(i){target=1-target;buttons[1].textContent=target?'Fold blooms':'Bloom'}
   else{g.mode=1-g.mode;buttons[0].textContent=g.mode?'Sunrise':'Moonrise'}
  }
  if(draw===meadow){
   if(i)reset()
   else {if(!reduce.matches)g.effect=0;guide(dx>.1?-.86:.86,-.5)}
  }
  if(draw===micro){
   if(i===2)reset()
   else g.mode=i
   buttons.slice(0,2).forEach((b,i)=>b.setAttribute('aria-pressed',g.mode===i))
  }
  wake()
 }
 reset()
 if(draw===micro)act(0)
 buttons.forEach((b,i)=>b.onclick=()=>act(i))
 function drag(e){
  const box=canvas.getBoundingClientRect()
  if(draw===pond)guide(((e.clientX-box.left)/box.width-.53)/.33,((e.clientY-box.top)/box.height-.49)/.28)
  else if(down){
   const x=e.clientX-down[0],y=e.clientY-down[1]
   if(hypot(x,y)>3)down[4]=true
   guide(down[2]+x*3/box.width,down[3]+y*2/box.height)
  }
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,dx,dy,false];drag(e)}
 canvas.onpointermove=e=>{if(down)drag(e)}
 canvas.onpointerup=()=>{if(down&&!down[4]&&draw!==pond)act(draw===micro?1-g.mode:draw===shell||draw===desert?1:0);down=null}
 canvas.onlostpointercapture=canvas.onpointercancel=()=>down=null
 canvas.onkeydown=e=>{
  if(e.key==='Home'){reset();if(draw===micro)act(0);wake()}
  else if(e.key==='Enter'||e.key===' ')act(draw===micro?1-g.mode:0)
  else if(e.key.startsWith('Arrow'))guide(dx+(e.key==='ArrowRight'?.24:e.key==='ArrowLeft'?-.24:0),dy+(e.key==='ArrowDown'?.24:e.key==='ArrowUp'?-.24:0))
  else return
  e.preventDefault()
 }
 const resize=new ResizeObserver(wake),view=new IntersectionObserver(([v])=>{active=v.isIntersecting;last=0;wake()})
 resize.observe(host);view.observe(host);reduce.addEventListener('change',wake);wake()
 return ()=>{dead=true;cancelAnimationFrame(frame);view.disconnect();resize.disconnect();reduce.removeEventListener('change',wake);canvas.remove();bar.remove()}
}
