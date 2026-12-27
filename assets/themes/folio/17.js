// Five small natural history studies. Orthographic projection and local perspective
// keep the same artwork on software-only browsers. Units below are CSS pixels.
const {sin,cos,PI,exp,min,max,sqrt,abs}=Math, tau=2*PI;
const mix=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>min(b,max(a,x));
const repeat=(n,f)=>{for(let i=0;i<n;i++) f(i,i/n)};
function stops(gradient,colors){colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v));return gradient}
function grad(c,x,y,x2,y2,...colors){return stops(c.createLinearGradient(x,y,x2,y2),colors)}
function glow(c,x,y,r,...colors){return stops(c.createRadialGradient(x,y,0,x,y,r),colors)}
function dot(c,x,y,r,color,h=r,a=0){c.beginPath();c.ellipse(x,y,r,h,a,0,tau);c.fillStyle=color;c.fill()}
function ring(c,x,y,r,color,width=1,h=r,a=0,b=tau){c.beginPath();c.ellipse(x,y,r,h,0,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function path(c,points,color,width=0){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
 if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 else{c.closePath();c.fillStyle=color;c.fill()}
}
function plot(c,n,f,color,width){path(c,Array.from({length:n+1},(_,i)=>f(i/n)),color,width)}
function point(x,y,r,a){return [x+r*cos(a),y+r*sin(a)]}
function random(seed=17){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function layer(w,h,scale,paint){
 const e=document.createElement('canvas');e.width=w*scale;e.height=h*scale;
 const c=e.getContext('2d');c.scale(scale,scale);paint(c);return e
}
function sprig(c,x,y,height,lean,shade){
 c.save();c.translate(x,y);c.rotate(lean);c.scale(height,height);
 plot(c,30,t=>[.18*t*t,-t],shade,.005);
 repeat(13,(i,t)=>{
   const s=i%2?1:-1,k=.14*sin((t+.04)*2.9);
   c.save();c.translate(.18*t*t,-t);c.rotate(s*(1-.5*t));c.scale(k,k);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.38,-.46,.08,-1.3,0,-1.5);
   c.bezierCurveTo(-.14,-.96,-.34,-.52,0,0);c.fillStyle=shade;c.fill();c.restore()
 });c.restore()
}

// Each half-wing has its own hinge. Elastic veins and small scales are painted once.
function wings(){
 return layer(220,330,2,c=>{
   const rnd=random();c.translate(4,180);
   for(const fore of [false,true]){
     const edge=(t,u=1)=>{
       const a=fore?-1.11+t*1.24:.03+t*1.25;
       const r=(fore?147+91*sin(PI*t)**.66-48*t:126+45*sin(PI*t)-43*t)+4*sin(52*t);
       return point(0,0,r*u,a)
     };
     c.save();c.beginPath();c.moveTo(0,0);repeat(101,i=>c.lineTo(...edge(i/100)));c.closePath();
     c.fillStyle='#070d26';c.fill();c.strokeStyle='#90efff';c.lineWidth=1.8;c.stroke();c.clip();
     repeat(13,(i,t)=>{
       const f=u=>edge(t+u/13,.81+.062*sin(PI*u)+.034*cos(t*20));
       c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(70,fore?-38:38,...f(.01));
       repeat(26,k=>c.lineTo(...f(.01+k/26)));c.lineTo(0,0);
       c.fillStyle=glow(c,0,0,fore?200:160,'#051036','#1953c9','#1cd8ff','#3781ff','#24288f');c.fill();
       c.strokeStyle='#081942a8';c.lineWidth=1.3;c.stroke();
       const [x,y]=edge(t+.034,.928);dot(c,x,y,2.2+rnd()*2.5,i%3?'#e1faff':'#fdbd60',2.6,t);
       dot(c,x*.96,y*.96,1.35,'#6bb1ff')
     });
     repeat(2000,()=>{const [x,y]=edge(rnd(),rnd());dot(c,x,y,.3+rnd(),rnd()>.46?'#dcfaff73':'#09082d4d',.45)});
     c.restore()
   }
 })
}
function morpho(g){
 const {w,h,c,t,p,mobile}=g, x0=w*(mobile?.63:.69),y0=h*(mobile?.6:.43);
 if(!g.tex)g.tex=wings();
 if(!g.back)g.back=layer(w,h,g.dpr,b=>{
   const rnd=random();
   b.fillStyle=glow(b,x0,y0,h*.99,'#429ddb','#184d91','#0a2952','#05132d');b.fillRect(0,0,w,h);
   repeat(58,()=>{const x=rnd()*w;path(b,[[x,-10],[x+rnd()*85,-10],[x-260,h],[x-345,h]],grad(b,x,0,x-210,h,'#75caff12','#8dbbff00'))});
   repeat(320,i=>{const x=rnd()*w,y=rnd()*h,r=rnd()**4;
     if(i%5===0)dot(b,x,y,18*r+3,glow(b,x,y,18*r+3,'#a8edff38','#79cfff00'));
     else dot(b,x,y,1.8*r+.4,'#ccf3ffaa')
   });
   repeat(55,(i,u)=>sprig(b,w*u,h*1.09,h*(.11+.52*abs(2*u-1))*rnd(),rnd()-.58,i<30?'#0826498a':'#061b37cf'));
   repeat(19,()=>sprig(b,w*(.75+rnd()*.35),-15,h*(.04+.38*rnd()),PI+rnd()*.94,'#041833bb'));
   b.fillStyle=grad(b,0,h*.5,0,h,'#04112a00','#061529');b.fillRect(0,h*.5,w,h*.5)
 });
 c.drawImage(g.back,0,0,w,h);
 const X=mix(x0,g.x*w,p),Y=mix(y0,g.y*h,p);
 dot(c,X,Y,150,glow(c,X,Y,150,'#fff5d6aa','#d1eaff25','#e7f7ff00'));
 repeat(92,(i,u)=>{
    const a=i*9.7+t*(i%2?1:-1)*.25,d=18+u*(p?165:390),z=sin(a)*.55+.8;
    const x=X+d*cos(a),y=Y+d*sin(a)*.7;dot(c,x,y,7*z,glow(c,x,y,7*z,'#fffdd9','#ffdd8130','#fff4bf00'));dot(c,x,y,1.3*z,'#fff7be')
 });
 const positions=[[.15,.11,34],[.84,.72,49],[.5,.12,57],[.91,.34,88],[.36,.26,79],[.53,.78,95],[.73,.3,125],[.65,.5,330]];
 positions.forEach(([x,y,size],i)=>{
   const a=i*2.42+.32*t,d=mobile?63:127,z=i===7?0:.45*cos(a);
   const s=size*(mobile?.59:min(1.4,w/1250))/(1+z*.48);
   const cx=mix((mobile?.51+(x-.59)*1.12:x)*w,X+cos(a)*d*(i===7?.24:1),p)+sin(t*.81+i)*9;
   const cy=mix((mobile?.39+y*.57:y)*h,Y+sin(a)*d*(i===7?.24:.86),p)+sin(t*1.18+3*i)*8;
   c.save();c.translate(cx,cy);c.rotate(.34*sin(i*5+t*.66)+(i%2?-.23:.43));
   c.scale(s/413,s/413);
   const angle=.41+.39*sin(t*3.1+i*4),yaw=.36*sin(t*.52+i*1.8);
   for(const side of [-1,1]){
     c.save();c.transform(side*cos(angle+side*yaw),-.34*sin(angle),.07*sin(yaw),.96,0,0);
     c.drawImage(g.tex,-4,-180,220,330);c.restore();
     plot(c,18,u=>[side*(7*u+29*u*u),-35-78*u+16*u*u*u],'#d9edf9',1.5);
     dot(c,side*36,-97,3,'#ffe8ad')
   }
   dot(c,0,8,7,grad(c,-7,0,7,0,'#060e24','#34669d','#030e1a'),61);dot(c,0,-38,9,'#06142c');
   repeat(7,i=>dot(c,0,8+i*8,5-i*.25,'#82a7ca',1));c.restore()
 })
}

function lotus(c,x,y,r,flower,a){
 c.save();c.translate(x,y);c.scale(r,r*.85);c.rotate(a);
 dot(c,.07,.11,1.06,'#1d656323');
 if(!flower){
   c.beginPath();c.moveTo(0,0);c.arc(0,0,1,.19,6.18);
   c.fillStyle=glow(c,-.27,-.21,1.53,'#d5d97f','#6daa77','#237675','#185865');c.fill();
   c.strokeStyle='#f4efc1';c.lineWidth=.012;c.stroke();
   repeat(28,(i,u)=>{const b=.23+u*5.97;plot(c,12,v=>point(0,0,v*.98,b+.073*sin(PI*v)),'#ecf3a972',.009)});
   for(const [x,y,r] of [[.4,.4,.1],[.59,.27,.046],[-.22,.17,.08]]){
     dot(c,x,y,r,glow(c,x,y,r,'#619f9472','#1c706dc9','#fffbd1'));dot(c,x-.026,y-.03,r*.27,'white')
   }
 }else{
   repeat(28,i=>{
     c.save();c.rotate(i*2.4);const s=1-i/40;c.scale(s,s);c.beginPath();c.moveTo(0,0);
     c.bezierCurveTo(-.42,-.28,-.26,-.74,0,-1.06);c.bezierCurveTo(.31,-.66,.39,-.29,0,0);
     c.fillStyle=grad(c,0,0,0,-1,'#ffcc75','#fff7df','#ffb5ac','#e75765');c.fill();
     c.lineWidth=.016;c.strokeStyle='#fffde7';c.stroke();c.restore()
   });dot(c,0,0,.18,'#ffb930');
   repeat(24,i=>dot(c,...point(0,0,.09+.095*sin(i*8),i*2.4),.028,'#fff8b0'))
 }
 c.restore()
}
// Bend the fish in local coordinates along a travelling wave, from nose to tail.
function fish(c,x,y,a,size,t,i){
 c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
 const phase=t*3+i*8;
 const wave=u=>.24*u*u*sin(phase-u*5.7);
 const radius=u=>.147*sqrt(max(0,sin(PI*u**.59)))*(1-.53*u)+.017*u;
 const at=(u,v=0)=>[-u,wave(u)+v*radius(u)];
 const orange=['#e73a13','#ff9011','#282d36','#d5230e'][i];
 const silhouette=()=>{c.beginPath();repeat(50,j=>c.lineTo(...at(j/50,1)));repeat(51,j=>c.lineTo(...at(1-j/50,-1)));c.closePath()};
 c.save();c.translate(-.05,.055);silhouette();c.fillStyle='#1e736b32';c.fill();c.restore();
 for(const side of [-1,1]){
   for(const u of [.31,.59,.98]){
     const r=u>.9?.27:u>.4?.12:.22;
     c.save();c.translate(...at(u,u>.9?0:side*.71));c.rotate((wave(u-.02)-wave(u))/.032+side*(u>.9?.03:.46+.19*sin(phase)));c.scale(-r,r*side);
     c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.32,.45,.76,.72,1,.65);c.quadraticCurveTo(.58,.17,.43,.06);c.lineTo(0,0);
     c.fillStyle=grad(c,0,0,1,.52,orange,'#fff8dfdb','#fffcef99');c.fill();c.lineWidth=.014;c.strokeStyle='#fffaeb';c.stroke();
     repeat(11,(_,q)=>path(c,[[0,0],[.41+q*.51,.125+q*.5]],'#ed957b88',.007));c.restore()
   }
 }
 c.save();silhouette();c.clip();
 c.fillStyle=grad(c,0,-.16,0,.16,'#b3917e','#fff9e9','#fffdf8','#dcae8c');c.fill();
 const rnd=random(i+18);
 repeat(13,j=>{
   const u=.09+rnd()*.9;
   const col=j%4||i===1?orange:i===2?'#fc4e10':'#302d33';
   const v=rnd()*2-1;
   repeat(5,()=>dot(c,...at(u+.05*rnd(),v+.52*rnd()),.025+.031*rnd(),col))
 });
 dot(c,...at(.105),.049,orange);
 repeat(26,j=>repeat(9,k=>{const u=.2+.029*j+.013*(k%2),v=(k-4)*.22;
   ring(c,...at(u,v),.019,'#fff8d979',.003,.014,2.24,4.21)
 }));
 plot(c,23,u=>at(.31+.44*u,.09*sin(u*19)),'#fff2b3b0',.014);c.restore();
 for(const s of [-1,1]){
   dot(c,...at(.086,s*.89),.018,'#ffdb6c');dot(c,...at(.086,s*.89),.012,'#292528');
   dot(c,...at(.083,s*.85),.004,'white');
   plot(c,12,u=>[.015*sin(PI*u)-.045*u,s*(.02+u*.067)],'#a65d3c',.004)
 }
 c.restore()
}
function koi(g){
 const {c,t,w,h,p,mobile:m}=g,s=min(w/1180,h/580),r=m?min(w/410,1)*.76:s;
 if(!g.back)g.back=layer(w,h,g.dpr,b=>{
   const rnd=random();b.fillStyle=glow(b,w*.51,h*.47,w*.65,'#ffffea','#d9eee3','#9ed7ce','#5babb0');b.fillRect(0,0,w,h);
   repeat(450,()=>{const x=w*rnd(),y=h*rnd(),r=8+68*rnd();ring(b,x,y,r,'#fffef478',.3+rnd(),r*.43,rnd()*5,5.3)});
   repeat(240,()=>dot(b,rnd()*w,rnd()*h,rnd()*4,'#ffffe8a0'))
 });
 c.drawImage(g.back,0,0,w,h);
 const X=w*g.x,Y=h*g.y;
 [[.196,.53,-1.2],[.807,.41,1.38],[.11,.35,.54],[.9,.63,-2.52]].forEach(([x,y,a],i)=>{
    if(m){x=[.395,.67,.2,.88][i];y=[.43,.57,.4,.46][i]}
    const cx=x*w+cos(t*.4+i)*r*27,cy=y*h+sin(t*.58+i)*31*r;
    const dx=X-cx,dy=Y-cy,d=Math.atan2(dy,dx);
    const ang=a+Math.atan2(sin(d-a),cos(d-a))*p;
    const fX=mix(cx,X-cos(d)*(12+6*i)*r,p),fY=mix(cy,Y-sin(d)*(12+6*i)*r,p);
    fish(c,fX,fY,ang,(i===0?202:i===1?180:123)*r,t,i);
    ring(c,fX,fY,36*r,'#fffef6bc',1,28*r);ring(c,fX,fY,56*r,'#fffef693',1,45*r)
 });
 if(p>0){repeat(4,(i,u)=>{const q=(t*.48+u)%1;ring(c,X,Y,144*q,'rgba(255,255,235,'+(1-q)*p+')',2,119*q)});
   repeat(12,i=>dot(c,...point(X,Y,7+i*2,i*2.4),2.6,'#9f4c1d'))
 }
 if(!g.top)g.top=layer(w,h,g.dpr,b=>{
   for(const [x,y,rad,flower] of [[.02,.06,134],[.113,.078,70],[.007,.278,55],[.098,.145,64,1],[.247,.021,42],[.94,.93,120],[.995,.716,91],[.815,.98,58],[.917,.838,71,1],[.074,.96,61],[.995,.01,52]]){
      lotus(b,(m&&x<.35?x-.083:x)*w,y*h,rad*r*(m?.8:1),flower,rad*34.76)
   }
   const rnd=random();repeat(33,()=>dot(b,w*rnd(),h*rnd(),r*8,'#ffdad2',3*r,rnd()*PI))
 });
 c.drawImage(g.top,0,0,w,h)
}

// A cutaway whorl. Each septum joins two consecutive turns. Spread the
// chambers along their normals to see the septa and the nacre underneath.
function nautilus(g){
 const {w,h,c,p,t}=g, cx=w*.49,cy=(h-46)*.49,r=min(w*.412,(h-55)*.46),yaw=.17+.48*p;
 const rnd=random();c.save();c.translate(cx,cy);
 for(const k of [.42,.88,1,1.04])ring(c,0,0,r*k,'#85663760',.8);
 repeat(120,(i,u)=>path(c,[point(0,0,r,u*tau),point(0,0,r*(i%5?1.015:1.055),u*tau)],'#80522d92',.95));
 path(c,[[-w/2,0],[w/2,0]],'#6b4f373e',1);path(c,[[0,-cy],[0,cy]],'#6b4f373e',1);
 c.rotate(-.3+p*.55+.025*sin(t*.37));c.scale(r*(1.23-.24*p),r*(1.23-.24*p));c.translate(-.083,-.012);
 const k=.185;
 const spiral=(angle,u=1,depth=0)=>{
    const R=.88*exp(k*angle),b=angle+.89;
    const x=R*(exp(-tau*k)+u*(1-exp(-tau*k)))*cos(b),y=R*(exp(-tau*k)+u*(1-exp(-tau*k)))*sin(b);
    return [x*cos(yaw)+depth*sin(yaw),y+depth*.42]
 };
 const n=54,step=tau/18;
 repeat(n,i=>{
    const a=(i-n)*step,R=.88*exp(k*a),ang=a+1.04,h=R*.22;
    const curve=(u,v,d=0)=>spiral(a+step*(v-.48*sin(PI*u)),u,d);
    const A=curve(.02,.53),B=curve(1,.53);
    c.save();c.translate(p*R*.39*cos(ang),p*R*.39*sin(ang));
    const outline=d=>{c.beginPath();
      repeat(26,j=>c.lineTo(...curve(j/25,0,d)));
      repeat(16,j=>c.lineTo(...curve(1,j/15,d)));
      repeat(26,j=>c.lineTo(...curve(1-j/25,1,d)));
      repeat(10,j=>c.lineTo(...curve(0,1-j/9,d)));c.closePath()
    };
    outline(h);c.fillStyle='#543826';c.fill();
    for(const u of [0,1]){
      plot(c,32,v=>curve(u,v,0),'#b2824d',.003);
      path(c,[curve(u,0,h),curve(u,1,h),curve(u,1),curve(u,0)],grad(c,...A,...B,'#724227','#b25b32','#fbc692'))
    }
    outline(0);
    c.fillStyle=grad(c,...A,...B,'#fff4d4','#9a6148','#6a3524','#c87545','#fbd29b','#fffae0','#964b2d');c.fill();
    c.save();c.clip();
    const mid=curve(.71,.49);
    dot(c,...mid,R*.48,glow(c,...mid,R*.42,'#fffadb','#ffa87459','#fdce9e00'));
    repeat(34,j=>{const b=j/34;plot(c,18,u=>curve(u,b),j%2?'#fff5b958':'#68291331',.0028*R)});
    repeat(30,()=>dot(c,...curve(rnd(),rnd()),R*.004,'#fffae9b3'));
    c.restore();
    plot(c,25,u=>curve(u,1),'#763410',R*.032);
    plot(c,25,u=>curve(u,.982),'#fff2cb',R*.023);
    plot(c,23,u=>curve(1,u),'#fff7de',R*.025);
    plot(c,23,u=>curve(.94,u),'#fff3c7a9',R*.008);c.restore()
 });
 if(p>0){
   plot(c,360,u=>spiral((u-1)*tau*2.5),'rgba(86,50,25,'+p+')',.005);
   repeat(26,(i,u)=>dot(c,...spiral(-i*step),.009,'#914220'))
 }
 c.restore()
}
function medusa(c,x,y,s,a,t,hue){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
 const ink=(l,opacity,shift=0)=>'hsla('+(hue+shift)+',95%,'+l+'%,'+opacity+')';
 const pulse=.93+.08*sin(2.1*t),rot=t*.29;
 const surface=(u,v)=>{
   const d=u*1.73,r=sin(d)*pulse*(1+.023*cos(v*18));
   const x=r*cos(v),z=r*sin(v),y=-cos(d)*.82/pulse+.041*sin(18*v)*u*u;
   return [x/(1-.14*z),(y+.24*z)/(1-.14*z)]
 };
 dot(c,0,0,1.7,glow(c,0,0,1.7,ink(62,.55),ink(45,.22),ink(50,0)));
 repeat(s>70?42:22,(i,u)=>{
   const a=u*tau+rot,[x,y]=surface(1,a),length=1.4+.67*sin(i*1.62)+.42*sin(i*7.5);
   const cord=q=>[x*(1-.42*q)+.14*q*sin(8*q+t)+.057*sin(15*q+t*1.35+i)*q+.37*q*q,y+q*length];
   plot(c,44,cord,grad(c,x,y,x,y+length,ink(88,.91,39),ink(70,.62),ink(65,0,-45)),.004+.003*(sin(a)+1))
 });
 repeat(6,(i,u)=>{
   const f=(q,d=0)=>[.33*sin(i+q*3)+.067*sin(21*q+i+t)+.042*cos(51*q+i+t)+.36*q*q+d*(1-q),.14+q*(1.37+.5*sin(i*4))+.042*cos(14*q+t+i+d*12)];
   repeat(8,j=>plot(c,65,q=>f(q,(j-4)*.024),grad(c,0,0,0,1.8,ink(80,.4,47),ink(59,.33,30),ink(65,0)),.012))
 });
 c.beginPath();repeat(51,j=>c.lineTo(...surface(1-j/50,PI)));
 repeat(51,j=>c.lineTo(...surface(j/50,0)));repeat(91,j=>c.lineTo(...surface(1,j*PI/90)));
 c.closePath();c.fillStyle=glow(c,-.25,-.49,1.24,ink(91,.85),ink(65,.44),ink(33,.42,32),ink(82,.78,15));c.fill();
 repeat(23,(i,u)=>plot(c,80,v=>surface(.5+u*.5,tau*v),ink(79,.14,24),.006));
 repeat(36,(i,u)=>{
   const a=u*tau+rot;
   plot(c,30,q=>surface(q,a+.12*q),ink(87,.29+.23*sin(a),i%2?17:-26),i%2?.006:.012)
 });
 plot(c,160,q=>surface(1,q*tau),ink(91,.9,34),.018);
 const rnd=random();repeat(165,()=>{const u=.19+.8*rnd();dot(c,...surface(u,PI*rnd()),.002+.013*rnd(),ink(94,.8))});
 c.restore()
}
function jelly(g){
 const {c,t,w,h,mobile:m,p}=g;
 if(!g.back)g.back=layer(w,h,g.dpr,b=>{
   const rnd=random();b.fillStyle=glow(b,w*.38,-40,w*.78,'#125581','#091947','#050923');b.fillRect(0,0,w,h);
   repeat(64,()=>{const x=rnd()*w*1.4;
     path(b,[[x,0],[x+rnd()*61,0],[x-h*.79,h],[x-h,h]],grad(b,x,0,x-h*.9,h,'#6fd8ff11','#007bdf00'))})
 });
 c.drawImage(g.back,0,0,w,h);
 const rnd=random();c.globalCompositeOperation='lighter';
 repeat(255,i=>{
   const x=w*rnd()+10*sin(t+i),y=h*((rnd()+1-(.013*t*(i%3))%1)%1),r=rnd()**4*2+.35;
   dot(c,x,y,r,'#a5eeff6e');if(i%8===0)ring(c,x,y,r+3,'#9addff50',.5)
 });
 const locs=m?[[.88,.35,.085,-.3],[.17,.42,.125,.33],[.86,.69,.11,-.5],[.54,.4,.256,.24]]:
 [[.4,.55,.092,-.35],[.1,.64,.109,-.36],[.92,.47,.115,.38],[.24,.39,.156,.33],[.735,.46,.185,-.37],[.514,.355,.273,.19]];
 locs.forEach(([x,y,s,a],i)=>{
    const dx=x-g.x,dy=y-g.y,d=Math.hypot(dx,dy);
    medusa(c,x*w+cos(t*.4+i)*9,y*h+sin(t*.67+i)*11,s*min(w,h)*(1+.09*p*cos(d*18-4*t)),a+.12*sin(t*.32+i),t+i*1.7,180+i*17+p*(g.x*355+65-180-i*17+30*sin(9*d-t*4)))
 });
 if(p>0)repeat(3,i=>{const r=(t*.36+i/3)%1;ring(c,g.x*w,g.y*h,w*.58*r,'rgba(151,240,255,'+(1-r)*p*.39+')',1.2)});
 c.globalCompositeOperation='source-over'
}
function crane(g){
 const {c,t,w,h,p}=g,s=min(w*.46,(h-50)*.55),x=w*.5,y=(h-36)*.54;
 if(!g.back)g.back=layer(w,h,g.dpr,b=>{
   const rnd=random();
   b.fillStyle=grad(b,0,0,0,h,'#badcda','#f4eacb','#ffe9bb');b.fillRect(0,0,w,h);
   dot(b,w*.57,h*.37,s*.56,grad(b,0,0,0,h*.71,'#e8372b','#ff6938','#ffd478'));
   repeat(18,i=>{const x=rnd()*w,y=rnd()*h*.66;b.fillStyle='#fffce186';b.fillRect(x,y,rnd()*w*.4,1+rnd()*3)});
   for(const [k,col] of [[0,'#94b5a8'],[1,'#598c8b'],[2,'#345373'],[3,'#142b4e']]){
     const points=[[0,h]];let n=0;
     repeat(221,j=>{const u=j/220;n=n*.94+(rnd()-.5)*.023;
       points.push([w*u,h*(.66+.093*k+.114*sin(5*u+.42-k*2)+.04*sin(15*u+k*3)+n)])});
     path(b,[...points,[w,h]],col)
   }
   repeat(8500,()=>{b.fillStyle=rnd()>.5?'#fff8d028':'#22274510';b.fillRect(w*rnd(),h*rnd(),1.7,1.25)})
 });
 c.drawImage(g.back,0,0,w,h);
 const yaw=.44+.13*cos(t*.72),pitch=.22+.08*sin(t*.9)+1.24*(1-clamp(p*2.6));
 c.save();c.translate(x,y+sin(t*1.4)*6);c.scale(s,s);
 const project=([X,Y,Z])=>{
   const x=X*cos(yaw)-Z*sin(yaw),z=Z*cos(yaw)+X*sin(yaw);
   const v=Y*cos(pitch)+z*sin(pitch),depth=z*cos(pitch)-Y*sin(pitch);
   return [x/(1-.15*depth),v/(1-.15*depth),depth]
 };
 const facets=[],tile=(color,...pts)=>{const f=pts.map(project);facets.push([f.reduce((a,v)=>a+v[2],0)/f.length,f,color])};
 const rise=clamp(p*2.5),neck=clamp(p*2.25-.59),flap=clamp(p*3-2);
 const apex=[0,-.165*rise,0],base=[0,.26*rise,0];
 // The four corners of the sheet converge along diagonal creases before
 // the neck rises. The near and far wings rotate about the same spine.
 const flat=1-rise;
 for(const side of [-1,1]){
   if(flat>0)for(const end of [-1,1]){
     const corner=[end*(.62*flat),-.26*sin(PI*rise),side*(.62*flat)];
     const top=[0,-.09*rise,side*(.62+.16*rise)];
     const tip=[end*(.62+.27*rise),0,0];
     tile(side*end>0?'#ffe2b5':'#fdf1dc',apex,corner,tip);
     tile(side*end>0?'#fffbed':'#f4c6a5',apex,corner,top)
   }
 }
 const beak=[-.62-.3*rise,-.27*neck,0],head=[-.62-.14*rise,-.53*neck,0],tail=[.62+.32*rise,-.39*neck,0];
 for(const side of [-1,1]){
   const W=side*(.62+.16*rise+.23*flap),fold=sin(flap*(1.13+.21*sin(t*2.4)))*.9;
   const wing=[.11*rise,-W*fold,W*(1-.39*fold)],hinge=[-.05,.14*rise,.17*side];
   const l=[-.3,.08*rise,.05*side],r=[.33,.05*rise,.05*side],joint=[-.59-.095*rise,-.384*neck,.026*side];
   if(p===0)continue;
   tile('#d1a482',l,joint,base);tile('#fff6d8',joint,head,l);tile('#e6cab3',head,joint,beak);
   tile('#fffbed',base,r,tail);tile('#e2b7a5',r,apex,tail);tile('#fff4db',apex,l,hinge);tile('#fffdf1',apex,r,hinge);
   tile('#b56c56',hinge,l,base);tile('#dfb7a0',hinge,r,base);
   tile(side>0?'#fffdf3':'#f7dab4',wing,l,hinge);
   tile(side>0?'#f7d2b9':'#fffcf0',wing,hinge,r)
 }
 for(const [,f,col] of facets.sort((a,b)=>a[0]-b[0])){
   const [a,b,d]=f;path(c,f,grad(c,...a.slice(0,2),...b.slice(0,2),col,col,'#f4ddca'));
   path(c,[a,b,d,a],'#97462955',.0024)
 }
 c.restore()
}

const chapters={
 morpho:[morpho,'Gather butterflies','Release butterflies'],
 koi:[koi,'Feed the koi','Feed again'],
 nautilus:[nautilus,'Separate chambers','Join chambers'],
 jelly:[jelly,'Shift spectrum','Next spectrum'],
 crane:[crane,'Unfold paper','Fold crane']
};
export function mount(host,spec){
 const key=spec.id.slice(4),[render,label,again]=chapters[key],fold=key==='crane',shell=key==='nautilus',spectrum=key==='jelly',pond=key==='koi',range=fold||shell||spectrum;
 const controller=new AbortController(),on=(el,k,f)=>el.addEventListener(k,f,{signal:controller.signal});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 host.innerHTML='<canvas tabindex="0" role="button"></canvas><div class="n17-tools"><button type="button"></button>'+(range?'<input type="range" min="0" max="100" step="1">':'')+'</div>';
 const canvas=host.firstChild,btn=host.querySelector('button'),slider=host.querySelector('input');
 const g={c:canvas.getContext('2d'),t:0,x:pond?.18:.63,y:.47,p:fold?1:0};
 let target=g.p,last=0,raf=0,visible=true,drag=false,elapsed=0,stopped=false,phase=0;
 host.setAttribute('aria-label',label);
 if(slider)slider.setAttribute('aria-label',fold?'Fold progress':shell?'Chamber spacing':'Light spectrum');
 function caption(){
   const text=(fold?target<.5:target>=.5)?again:label;
   btn.textContent=text;
   canvas.setAttribute('aria-label',text+'. Use arrows to adjust, Enter to activate and Home to reset.');
   if(slider)slider.value=Math.round((spectrum?g.x:target)*100)
 }
 function schedule(){if(!stopped&&visible&&!raf)raf=requestAnimationFrame(frame)}
 function frame(now){
   raf=0;if(!g.w||!g.h||stopped||!visible)return;
   if(!reduced.matches&&last&&now-last<31){schedule();return}
   const dt=last?min(.08,(now-last)*.001):.04;last=now;
   if(!reduced.matches){
      g.t+=dt;elapsed+=dt;
      if(pond&&target&&elapsed>4&&!drag){target=0;caption()}
   }
   g.p=reduced.matches?target:mix(g.p,target,1-exp(-dt*(pond?1.45:3.4)));
   if(abs(target-g.p)<.002)g.p=target;
   const c=g.c;c.save();c.clearRect(0,0,g.w,g.h);render(g);c.restore();
   if(!reduced.matches)schedule()
 }
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight,dpr=min(2,devicePixelRatio,Math.sqrt(2300000/max(1,w*h)));
   if(w===g.w&&h===g.h&&dpr===g.dpr)return;
   Object.assign(g,{w,h,dpr,mobile:w<790,back:null,top:null});
   canvas.width=w*dpr;canvas.height=h*dpr;g.c.setTransform(dpr,0,0,dpr,0,0);schedule()
 }
 function set(x,y=g.y){
   g.x=clamp(x);g.y=clamp(y);
   if(pond&&!g.mobile&&g.x>.22&&g.x<.78&&g.y>.12&&g.y<.8)g.x=g.x<.5?.195:.805;
   if(key==='morpho'&&!g.mobile&&g.x<.41&&g.y>.42)g.y=.3;
   target=fold||shell?g.x:1;elapsed=0;caption();schedule()
 }
 function toggle(){
   if(spectrum)set((g.x+.221)%1);
   else if(pond){phase++;set(g.mobile?.25+.12*(phase%5):phase%2?.805:.185,.35+.12*(phase%3))}
   else {target=target>=.5?0:1;caption();schedule()}
 }
 function pointer(e){
   const r=canvas.getBoundingClientRect();set((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
 }
 on(canvas,'pointerdown',e=>{if(e.button!==0||!e.isPrimary)return;drag=true;canvas.setPointerCapture(e.pointerId);pointer(e)});
 on(canvas,'pointermove',e=>{if(drag&&e.isPrimary)pointer(e)});
 on(canvas,'lostpointercapture',()=>drag=false);
 on(canvas,'keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   const left=e.key==='ArrowLeft',up=e.key==='ArrowUp';
   if(e.key==='Enter'||e.key===' ')toggle();
   else if(e.key==='Home'){target=fold?1:0;g.x=pond?.18:.63;g.y=.47;caption();schedule()}
   else if(e.key.startsWith('Arrow')){
     if(shell||fold)set(target+(up||e.key==='ArrowRight'?.1:-.1));
     else set(g.x+(left?-.08:e.key==='ArrowRight'?.08:0),g.y+(up?-.08:e.key==='ArrowDown'?.08:0))
   }else return;e.preventDefault();e.stopPropagation()
 });
 on(btn,'click',toggle);if(slider)on(slider,'input',()=>set(+slider.value/100));
 on(reduced,'change',schedule);
 const size=new ResizeObserver(resize),view=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)schedule()});
 size.observe(canvas);view.observe(host);caption();resize();
 return ()=>{stopped=true;controller.abort();cancelAnimationFrame(raf);size.disconnect();view.disconnect()}
}
