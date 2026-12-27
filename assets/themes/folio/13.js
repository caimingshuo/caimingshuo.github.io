const {sin,cos,PI,min,max,abs,floor}=Math;
const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const tau=2*PI;
function alpine(g){
  const {w,h,t,pan,lift,phase,sky,sun,peaks,haze,poly,stroke,oval,rand,gradient,c}=g;
  sky('#1589ca','#cef3ff','#fff3ec');
  sun(.73*w,.18*h,.088*h,'#fffdd7','#fffaab80');
  haze(9,.14,.15,h*.18,'#ffffff66');
  peaks(h*.51,h*.29,'#7cb5d7',22);
  const horizon=h*(.44+lift*.05);
  for(let i=-2;i<9;i++){
    const x=w*(i*.16+pan*.05),y=horizon-h*(.18+rand()*.21),s=min(h*.375,w*.236)*(.73+.47*rand());
    const apex=[x,y],left=[x-s,horizon],right=[x+s,horizon],knee=[x+s*.08,y+(horizon-y)*.45];
    poly([left,apex,right],'#4886b6');
    poly([left,apex,knee,[x-s*.08,horizon]],'#d7edfa');
    poly([left,[x-s*.34,y+(horizon-y)*.42],[x-s*.44,y+(horizon-y)*.79],[x-s*.13,y+(horizon-y)*.59],[x-s*.37,horizon]],'#78aed1');
    poly([[x-s*.05,y+(horizon-y)*.23],[x-s*.32,horizon],[x-s*.05,horizon],knee],'#aaccdf');
    poly([apex,right,[x+s*.27,horizon],knee],'#265a8d');
    poly([apex,[x-s*.47,y+(horizon-y)*.47],[x-s*.17,y+(horizon-y)*.28],knee,[x+s*.09,y+(horizon-y)*.21],[x+s*.32,y+(horizon-y)*.32]],'#fff');
    for(let j=0;j<9;j++){
      const f=rand()*.67;
      poly([[x+s*f,y+(horizon-y)*f],[x+s*(f+.21),horizon],[x+s*(f+.08),horizon]],'#c5e1f238');
    }
  }
  poly([[0,horizon-12],[.53*w,horizon],[w,horizon-30],[w,h],[0,h]],gradient(0,horizon,0,h,'#a2d6f2','#f5fcff','#cce6fc'));
  const speed=phase*2.26,center=w*(.54+.12*pan);
  // Perspective of the slalom course. A whole gate spacing passes on each turn.
  const P=(x,z)=>[center+x*h*z,horizon+(h-horizon)*z];
  for(const sign of [-1,1]){
    for(let k=0;k<25;k++){
      const x=sign*(.13+k*.063);
      stroke([P(x,0),P(x,1)],k%4?'#ffffff61':'#749ec23b',1+rand()*2);
    }
    for(let i=0;i<52;i++){
      const z=.043+((i/52+speed*.103)%1)**2*1.3;
      const [x,y]=P(sign*(.57+rand()*1.05),z),s=h*z*(.32+rand()*.37);
      if(x<-s||x>w+s)continue;
      poly([[x,y],[x-s*.55,y+s*.09],[x+s*.12,y]],'#376ca552');
      for(let j=0;j<4;j++){
        const b=y-j*.168*s,r=s*(.24-.035*j);
        poly([[x-r,b],[x,b-s*.44],[x+r,b]],'#124c68');
        poly([[x-r,b-s*.085],[x,b-s*.49],[x+r,b-s*.085],[x,b-s*.15]],'#efffff');
        poly([[x,b-s*.49],[x+r,b-s*.085],[x,b-s*.15]],'#94c9df');
      }
    }
  }
  for(let k=8;k>=-3;k--){
    const d=k-speed+.83;if(d<.48)continue;
    const z=.82/d,[x,y]=P(.265*sin(k*2.2+.28),z),s=h*z;
    for(const dir of [-1,1]){
      const u=x+dir*.29*s;
      stroke([[u,y],[u-s*.11,y+.034*s]],'#679cc686',.009*s);
      stroke([[u,y],[u,y-s*.26]],'#173555',max(1,s*.008));
      poly([[u,y-.26*s],[u+dir*.12*s,y-.24*s],[u+dir*.12*s,y-.16*s],[u,y-.18*s]],k%2?'#125ad4':'#ff4023');
      stroke([[u,y-.21*s],[u+dir*.12*s,y-.19*s]],'#fff',s*.009);
    }
  }
  const x=center+h*(.18*sin((speed+.38)*2.2+.28)+pan*.14),y=.82*h,s=h*.111;
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(.15*cos(speed*2.2)+pan*.19);
  oval(-.5,.08,1,.13,'#588ac97f',-.14);
  for(const d of [-1,1]){
    stroke([[d*.18,0],[d*.29,2]],'#ffffffc7',.09);
    stroke([[d*.19,.24],[d*.12,-.25]],'#0c4672',.078);
    stroke([[d*.18,0],[d*.09,-.34],[.14,-.53]],'#102853',.17);
    stroke([[d*.43+.11,-.69],[d*.7,.14]],'#152954',.032);
    stroke([[.12,-.99],[d*.36+.13,-.76],[d*.44+.11,-.7]],'#ed4324',.16);
  }
  poly([[-.23,-1.12],[.32,-1.07],[.4,-.47],[-.08,-.45]],'#fa381d');
  poly([[-.21,-1.07],[0,-.87],[.07,-.46],[-.09,-.47]],'#af1423');
  stroke([[-.15,-.92],[.32,-.86]],'#ffefbf',.1);
  oval(0,-1.27,.236,.237,'#0e2848');
  stroke([[-.19,-1.27],[.2,-1.31]],'#80d0ff',.075);
  for(let i=0;i<70;i++)oval((rand()-.5)*1.38,rand()*.62,.028,.032,'#fff');
  c.restore();
}
function marina(g){
  const {w,h,t,pan,phase,sky,stars,sun,peaks,water,poly,stroke,oval,view,cone,box,cottage,paint,project,glow,gradient,rand,c}=g;
  sky('#091c3b','#385587','#ff8870','#ffdb9c');
  stars(180);sun(.42*w+.03*pan*w,h*.355,h*.082,'#fff4cf','#ffd87d66');
  for(let i=0;i<28;i++){
    const x=w*rand(),y=h*(.28+rand()*.28);
    oval(x,y,rand()*h*.32,rand()*3,'#ffccac48');
  }
  peaks(.69*h,h*.14,'#543d68',30);
  peaks(.69*h,h*.085,'#2c3051',40);
  water(.64*h,'#355482','#071d3b','#c6e7ff33');
  for(let i=0;i<115;i++){
    const z=rand(),x=w*(.42+.03*pan)+h*(rand()-.5)*(.11+.23*z);
    oval(x,(.64+.36*z)*h,rand()*15,rand()*1.6,'#ffc69490');
  }
  view(10,10,.13,-.12,.735,.18);
  const L=min(w/h*2.27,5.8);
  for(let i=0;i<55;i++){
    const x=rand()*5.25-1.9;
    cone(L+x,-1.5,rand()*3-1.4,.77,.55,2.21+rand()*.4-abs(x)*.52,'#302c45',6,i);
  }
  paint();
  cottage(L+1.08,.39,.33,.7,'#ffdeaf','#ac3845');
  for(let i=0;i<5;i++)cone(L,.57+.63*i,0,.70-i*.06,.64-i*.06,.634,i%2?'#e34a41':'#ffebcf',18);
  cone(L,3.72,0,.67,.67,.16,'#1f2541');
  cone(L,3.88,0,.42,.42,.66,'#ffcc75');
  for(let j=0;j<14;j++){
    const angle=tau*j/14;
    const r=(a,y)=>[L+.65*cos(a),y,.65*sin(a)];
    g.wire([r(angle,3.87),r(angle,4.09),r(angle+tau/14,4.09)],'#251e39',1.3);
  }
  for(let j=0;j<3;j++)box(L,1.17+j*.86,.7-.08*j,.133,.215,.04,'#23314b');
  for(let i=0;i<8;i++)box(L+.43*cos(tau*i/8),3.88,.43*sin(tau*i/8),.052,.66,.052,'#262137');
  cone(L,4.54,0,.63,.046,.49,'#963042');
  cone(L,5,0,.044,.018,.45,'#1b253c');
  paint();
  const [lx,ly]=project([L,4.21,0]),x=w*(.20+.29*phase+pan*.064+.016*sin(t)),y=h*(.79-.08*phase+.005*sin(2*t));
  const s=min(w*.25,h*.34)*(1-phase*.38);
  const target=y-s*.39;
  poly([[lx,ly],[x-s*.56,target-s*.43],[x-s*.56,target+s*.48]],gradient(lx,ly,x,target,'#fff8b6cf','#ffe68e87','#ffda7000'));
  glow(lx,ly,h*.147,'#fff5a1');glow(lx,ly,h*.045,'#ffffff');
  glow(x,y,s*.86,'#ffb67a66');
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(.04*sin(t));
  stroke([[-.44,0],[-.69,.025],[-.9,.01]],'#e7f8ff',.009);
  poly([[-.45,-.07],[.51,-.09],[.33,.02],[-.31,.02]],'#182237');
  stroke([[-.39,-.047],[.45,-.063]],'#ffc670',.025);
  stroke([[0,0],[0,-1]],'#372b43',.013);
  poly([[-.028,-.98],[-.406,-.13],[-.028,-.13]],'#fff0c5');
  poly([[.035,-.88],[.4,-.14],[.03,-.14]],'#ff8155');
  poly([[.035,-.88],[.4,-.14],[.28,-.18]],'#b34842');
  poly([[0,-1],[-.21,-.99],[0,-.91]],'#ff675d');
  for(let i=0;i<45;i++)oval(rand()*.62-.31,rand()*.25+.05,rand()*.1,.005,'#fff1cf99');
  c.restore();
  for(let i=0;i<5;i++){
    const x=.52*w+i*17+t%9,y=h*(.35+.04*cos(i));
    stroke([[x-7,y-3],[x,y],[x+6,y-5]],'#263055',1.35);
  }
}
function tokyo(g){
  const {w,h,t,pan,lift,phase,sky,rand,poly,stroke,oval,glow,c,sun,gradient}=g;
  const x0=w*(.69+pan*.11),y0=h*(.55+lift*.067),u=min(w*1.33,h);
  const p=(x,y,z)=>[x0+u*x/z,y0-u*y/z];
  sky('#2c2063','#fd778d','#fca883');
  sun(x0-.04*u,.28*h,.106*u,'#fff4bd','#ff8592aa');
  for(let l=0;l<3;l++)for(let j=0;j<34;j++){
    const x=w*j/33+sin(j)*5,b=w*(.04+rand()*.066),y=y0-h*(.025+rand()*.23+l*.018);
    c.fillStyle=['#a95588','#603e7a','#303061'][l];c.fillRect(x,y,b,h);
    for(let a=0;a<9;a++){
      c.fillStyle=rand()<.43?'#ffbd9280':'#8892ff4d';c.fillRect(x+2,y+a*12+4,b*.75,2);
    }
  }
  poly([[0,y0],[w,y0],[w,h],[0,h]],gradient(0,y0,0,h,'#504078','#130e26','#282644'));
  for(const d of [-1,1]){
    for(let i=12;i>0;i--){
      const z=1.7+i*.83,top=1.2+rand()*3.1;
      const a=d*(d<0?2.27:1.07);
      const Q=(y,v)=>p(a,y,z+v);
      poly([Q(-.45,0),Q(top,0),Q(top,.86),Q(-.45,.86)],i%2?'#202243':'#111830');
      const col=['#ff578f','#59fffb','#ffae69','#858bff'][i%4];
      for(let j=0;j<13;j++)stroke([Q(.05+j*.204,.06),Q(.05+j*.204,.64)],rand()>.53?col:'#504779',max(1,8/z));
      const [x,y]=Q(.5+i%3*.3,0),s=u*.174/z;
      glow(x,y,s*3,col+'76');
      c.fillStyle='#18152f';c.fillRect(x-s/2,y-s*2,s,s*4);
      c.strokeStyle=col;c.lineWidth=1.5;c.strokeRect(x-s/2,y-s*2,s,s*4);
      c.fillStyle=col;c.font='bold '+s*.79+'px sans-serif';c.textAlign='center';
      [...['新宿駅','東京線','横丁','夜行'][i%4]].forEach((k,j)=>c.fillText(k,x,y+s*(j-1+.27)));
      for(let j=0;j<12;j++)oval(x+rand()*10,y0+rand()*(h-y0),rand()*6,1,col+'65');
    }
    for(const a of [-.27,.27])stroke([p(d*.7+a,-.48,.72),p(d*.7+a,-.48,45)],'#a795bc',3);
    for(let j=0;j<5;j++)stroke([p(d*(.26+j*.3),1+j*.06,1.38),p(d*(.26+j*.3),1+j*.06,35)],'#1b1837',1.7);
  }
  for(let j=1;j<9;j++){
    const z=1.5+j*1.8;
    stroke([p(-2,-.48,z),p(-2,1.53,z),p(1.1,1.53,z),p(1.1,-.48,z)],'#111329',max(2,20/z));
    stroke([p(-2,1.41,z),p(1.1,1.41,z)],'#22182e',1.5);
  }
  for(let j=0;j<39;j++)for(const d of [-1,1]){
    const z=.93+.335*j;
    stroke([p(d*.7-.35,-.493,z),p(d*.7+.35,-.493,z)],'#100e21b0',8/z);
  }
  const near=max(1.80,1.97*u/w)+phase*7.4;
  for(let i=4;i>=0;i--){
    const z=near+i*2.34;
    const side=(a,b,f,s,color)=>poly([p(-.17,a,z+f),p(-.17,b,z+f),p(-.17,b,z+s),p(-.17,a,z+s)],color);
    side(-.41,.56,0,2.29,'#bab7cc');side(-.27,-.18,0,2.29,'#ed4054');
    side(.49,.56,0,2.29,'#53476f');
    for(let j=0;j<8;j++){
      const f=.058+j*.28;
      side(.024,.369,f,f+.21,j%3?'#342c57':'#ffbc79');
      side(.31,.35,f,f+.21,'#ffe1ba');
    }
  }
  const [x,y]=p(-.7,-.41,near),s=u/near;
  c.save();c.translate(x,y);c.scale(s,s);
  const rect=(x,y,w,h,r,col)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()};
  rect(-.43,-.052,.86,.126,.02,'#100f23');
  rect(-.39,-1,.78,.09,.022,'#675b7d');
  rect(-.53,-.97,1.06,.97,.085,'#d8d5e9');
  rect(-.501,-.94,1,.69,.067,'#191e37');
  rect(-.53,-.23,1.06,.1,0,'#f94554');
  for(const d of [-1,1]){
    const a=d>0?.02:-.465;
    rect(a,-.76,.445,.342,.018,'#445072');
    rect(a,-.76,.445,.028,0,'#86fffb');
    poly([[a,-.738],[a+.22,-.738],[a+.43,-.43],[a+.31,-.43]],'#8194ab55');
    stroke([[a+.02,-.47],[a+.21,-.482],[a+.27,-.422]],'#191c33',.012);
    rect(a+.017,-.178,.12,.045,.01,'#f49e8c');
    rect(d*.36-.08,-.372,.16,.062,.014,'#fff9db');
    glow(d*.36,-.34,.27,'#ffcc77aa');
    rect(d*.36-.092,.005,.184,.052,.01,'#14142b');
  }
  rect(-.11,-.091,.22,.074,.013,'#52506c');
  rect(-.076,-.075,.152,.045,.009,'#14162c');
  c.fillStyle='#ffdb94';c.font='bold .085px sans-serif';c.textAlign='center';c.fillText('新宿  SHINJUKU',0,-.818);
  c.restore();
  for(let i=0;i<99;i++){
    const a=x+(rand()-.5)*s,b=y+.056*s+rand()*s*.24;
    stroke([[a,b],[a+rand()*16,b]],i%3?'#fff1ac90':'#f2508088',1.7);
  }
  for(let i=0;i<139;i++){
    const a=w*rand(),b=(rand()+t*.74)%1*h;
    stroke([[a,b],[a-3,b+12]],'#97c9fd4d',.75);
  }
}
function atelier(g) {
  const {w,h,t,phase,pan,view,face,wire,box,cone,oval,project,paint,sphere,sky,shade,tint}=g;
  const red='#ed3a1a',blue='#1f40bc',gold='#ffbc04',ink='#181820',ivory='#f5eee1';
  sky('#f9f7f3','#f9f7f3','#e5dfd4');
  view(10.85,13,.29,-.32+phase*.8,.68,.58);
  for(let i=-15;i<=15;i++) {
    wire([[i,-.83,-7],[i,-.83,10]],'#52473528',.8);
    wire([[-18,-.83,i],[18,-.83,i]],'#52473528',.8);
  }
  paint();
  const [a,b]=project([.35,-.78,.3]);
  oval(a,b,g.unit*5.36,g.unit*1.32,'#44351f23',.07);
  cone(0,-.78,0,5.03,5.03,.19,ink,52);
  cone(0,-.59,0,5,5,.39,ivory,52);
  paint();
  const ring=(x,y,z,r,cut,color,az)=>{
    const v=(i,d,f)=>[x+cos(az)*d*cos(tau*i/40)-sin(az)*f,y+d*sin(tau*i/40),z+sin(az)*d*cos(tau*i/40)+cos(az)*f];
    for(let i=0;i<40;i++){
      for(const d of [r,cut]){
        face([v(i,d,-.23),v(i,d,.23),v(i+1,d,.23),v(i+1,d,-.23)],tint(color,.67+.25*sin(tau*i/40)));
      }
      for(const f of [-.23,.23])face([v(i,r,f),v(i,cut,f),v(i+1,cut,f),v(i+1,r,f)],color);
    }
  };
  for(let i=0;i<9;i++)box(-3.4+i*.32,-.17,1.13,.322,.27*(i+1),1.58,ivory);
  box(-2.63,-.17,-.89,1.17,3.03+phase,1.14,blue);
  sphere(-2.63,3.56+phase,-.89,.71,red);
  box(1.45,-.17,-1.32,2.83,4.74-phase*2,.38,red);
  for(let i=0;i<6;i++)box(2.77,.045+.41*i,-.94,1.03,.15,.22,ink);
  cone(1.34,-.16,1.24,.86,.86,1.06+phase*1.3,gold,24);
  sphere(1.34,1.65+phase*1.3,1.24,.75,blue);
  cone(3.52,-.15,.39,.58,.04,2.37+phase*.9,ink,24);
  box(-.48,-.16,-.33,.11,5.26,.14,ink);
  ring(-.34,3.13,-.05,1.91,1.26,shade(gold,blue),.23*sin(.7*t)+phase*1.64);
  sphere(-.36,3.16+.12*cos(t),.21,.52,shade(blue,gold));
  const f=phase*2+.41*sin(.44*t);
  const end=(k,y)=>[-.48+k*cos(f),y,-.33+k*sin(f)];
  wire([end(-2.16,5.17),end(2.15,5.17)],ink,3,4);
  for(const d of [-1,1]){
    wire([end(d*2.15,5.17),end(d*2.15,4.6)],ink,1.3,4);
    sphere(...end(d*2.15,4.54),.25,d>0?ink:gold,false,4);
  }
  for(let i=0;i<10;i++)box(-2.17+i*.33,-.16,2.58,.17,.14,.53,i%2?red:ink);
}
function dunes(g){
  const {w,h,t,phase,pan,sky,haze,sun,peaks,poly,gradient,stroke,rand,oval,view,project,face,cone,wire,tint,paint,glow}=g;
  sky('#177b88','#f0c18c','#ffce69','#b65232');
  sun(.727*w,h*.288,.098*min(h,w),'#fff5c4','#ffcd7d91');
  haze(7,.29,.16,h*.1,'#fff1d248');
  for(let i=0;i<3;i++)peaks(h*(.612+.038*i),.136*h,['#cb7857','#b05943','#964434'][i],14);
  for(let j=0;j<7;j++){
    const y=(x,v)=>h*(.588+j*.075+(.043+j*.003)*sin(x*6+j*2+pan*(.16+j*.08)+v)+.017*cos(13*x+j));
    const curve=v=>row(90,i=>[i*w/89,y(i/89,v)]);
    const edge=curve(0);
    poly([...edge,[w,h],[0,h]],gradient(0,y(.6,0)-.04*h,0,y(.6,0)+.11*h,['#f5b96c','#f8a354','#ec8139','#faad57','#e86e38','#c55232','#9f3926'][j],'#752337'));
    stroke(edge,'#ffdc899c',1.6);
    for(let i=1;i<9;i++)stroke(curve(.014*i).map(([x,v])=>[x,v+i*3]),'#ffe5a533',.7);
    for(let i=0;i<55;i++){
      const f=rand();oval(f*w,y(f,0)+rand()*h*.06,rand()*2,.55,'#ffe5ad70');
    }
  }
  view(10,8,.04,0,.58,.085);
  // Lobed envelopes built in bands, with tapered necks and suspended wicker baskets.
  function balloon(x,y,z,r,palette){
    const bands=[[.14,-1.19],[.27,-1.04],[.52,-.78],[.84,-.43],[.99,-.08],[1,.26],[.86,.63],[.61,.86],[.33,.99],[.04,1.03]];
    const point=(i,j)=>{
      const a=tau*i/32+.18*pan+.16*sin(t*.25),b=bands[j],d=b[0]*r*(i%2?1:.947);
      return [x+cos(a)*d,y+b[1]*r,z+sin(a)*d];
    };
    for(let i=0;i<32;i++)for(let j=0;j<9;j++){
      const A=tau*i/32;
      const col=j===0||j===7?palette[2]:palette[floor(i/2)%2];
      face([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],tint(col,.84+.28*cos(A)+(i%2?.08:0)));
    }
    for(let i=0;i<4;i++)wire([point(i*8,0),[x+r*.085*cos(i*PI/2),y-1.53*r,z+r*.085*sin(i*PI/2)]],'#592820',1);
    cone(x,y-1.66*r,z,.118*r,.148*r,.2*r,'#79432a',8);
    cone(x,y-1.49*r,z,.149*r,.149*r,.05*r,'#f8bc5a',8);
    paint();
    const q=project([x,y-1.24*r,z]);
    glow(q[0],q[1],r*q[3]*(.16+.12*phase),'#ffc455dc');
  }
  balloon(2.27-phase*.85,-.19+phase*1.13+.11*sin(t),-2,.55,['#236a76','#ffe9bd','#c63f22']);
  balloon(-2.73,-.47+phase*.97,-1,.38,['#fdac31','#c13029','#ffe2be']);
  balloon(-.72+phase*.59,1.74+phase*1.36+.095*sin(.8*t),.7,1.26-phase*.28,['#f54822','#ffedac','#174353']);
}
const scenes={alpine,marina,tokyo,atelier,dunes};
const labels={
  alpine:['Run slalom','Back uphill'],marina:['Guide sailboat','Sail out'],
  tokyo:['Send train','Call train'],atelier:['Rearrange','Restore'],dunes:['Burner on','Descend']
};
export function mount(host,spec,start){
  const id=spec.id.slice(6);
  start({draw:scenes[id],actions:labels[id]});
}
