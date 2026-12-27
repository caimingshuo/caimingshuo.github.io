/* Five small landscapes. All meshes use the Worlds camera and depth queue. */
const {PI,sin,cos,abs,min,max,exp}=Math, tau=PI*2;
const line=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,i/(n-1)));

// Take one snapshot before breaking up the reflection into displaced strips.
function reflect(g,level,ink,light){
    const {w,h,c,mirror,t,canvas,rand,gradient}=g;
    const y=Math.round(level), H=h-y;
    if(mirror.width!==w||mirror.height!==H){mirror.width=w;mirror.height=H;}
    mirror.getContext('2d').drawImage(canvas,0,(y-H)*canvas.height/h,canvas.width,H*canvas.height/h,0,0,w,H);
    c.save();
    c.translate(0,y+H);c.scale(1,-1);
    for(let j=0;j<H;j+=3){
        const d=(sin(j*.62+t*2)+rand()-.5)*(1-j/H)*9;
        c.drawImage(mirror,0,j,w,3,d-10,j,w+20,3);
    }
    c.restore();
    c.fillStyle=gradient(0,y,0,h,ink+'42',ink+'da');c.fillRect(0,y,w,H);
    c.fillStyle=light;
    for(let i=0;i<w*.45;i++){
        const r=rand();c.fillRect(w*rand()+5*sin(i+t),y+r*H,2+34*r*rand(),.4+r);
    }
}

function boreal(g){
    const {w,h,c,pan,lift,phase:f,t,sky,glow,rand,poly,stroke,gradient,view,cone,box,paint,project}=g;
    const water=.74*h;
    sky('#030f24','#122a4c',g.shade('#145968','#7b5087'),'#214458');
    g.stars(510);
    glow(w*.75,water,h*.66,'#ffbe9277');
    // Sweeping ribbons. A moving finger pins one fold to a new height.
    c.save();c.globalCompositeOperation='lighter';
    for(let k=0;k<3;k++){
        const point=u=>{
            const x=u*w, a=u*8.6+.35*t+k*1.57;
            const pull=(.16*lift-.11*f+.09*sin(4*pan))*exp(-45*(u-.5-pan*.34)**2);
            const y=h*(.36+k*.064+sin(a)*.083+.038*sin(2.9*a+.7*t)+pull);
            return [x,y];
        };
        const edge=line(161,(_,u)=>point(u)), color=k===0?'#966afa':k===1?'#26e3be':'#53f9a0';
        for(let j=24;j>0;j--){
            const l=j/24;
            poly([...edge,...edge.map(([x,y])=>[x+h*l*.13,y-h*(.02+.42*l)]).reverse()],color+'03');
        }
        for(let i=0;i<w;i+=2){
            const [x,y]=point(i/w),a=h*(.14+.11*sin(i*.098)+rand()*.12);
            stroke([[x,y],[x+a*.32,y-a]],gradient(x,y,x,y-a,color+'2a',color+'00'),1.5);
        }
        stroke(edge,color+'59',1.5);
    }
    for(let i=0;i<Math.round(20*f);i++){
        const p=(t*.31+rand())%1,x=rand()*w-p*.26*w,y=(.35*p+rand()*.34)*h;
        stroke([[x,y],[x+55,y-30]],gradient(x,y,x+55,y-30,'#fff9cc','#ffffff00'),1.1);glow(x,y,5,'#fff8cd');
    }
    c.restore();
    for(let j=0;j<3;j++)g.peaks(water,h*(.154-j*.035),['#285070','#17324e','#082336'][j],48);
    const tower=w*(.68-.042*pan), u=min(w*.18,h*.23);
    poly([[tower-u*1.4,water],[tower-.41*u,water-u*.11],[tower+.6*u,water-u*.14],[tower+1.48*u,water]],'#041827');
    g.view(h/u*2,w/u*2,.025,.3,0);
    c.save();c.translate(tower-w*.5,water-u*.09);
    cone(0,0,0,.29,.18,1.48,'#b4cee3',10);
    cone(0,.62,0,.259,.23,.35,'#ae3f36',10);
    cone(0,1.45,0,.23,.32,.11,'#0b263a');
    cone(0,1.56,0,.18,.18,.35,'#ffcf6e');
    cone(0,1.9,0,.29,0,.24,'#4a1524');
    for(let i=0;i<8;i++)box(.19*cos(i*PI/4),1.5,.19*sin(i*PI/4),.025,.41,.025,'#231627');
    paint(); const [x,y]=project([0,1.74,0]);
    const d=x+u*(2.4*cos(t*.36)+pan);
    poly([[x,y],[d,y-u*.25],[d,y+u*.15]],gradient(x,y,d,y,'#ffd48896','#ffe9b900'));
    glow(x,y,u*.51,'#ffc360c2');g.sun(x,y,.062*u);
    c.restore();
    for(let i=0;i<100;i++){
        const side=i%2, z=rand()**1.6, X=(side?1-z*.22:z*.33)*w, R=h*(.035+rand()*.18)*(1-z*.74);
        for(let a=0;a<5;a++){
            const Y=water-a*.149*R, b=R*(.22-.024*a);
            poly([[X-b,Y],[X+b,Y],[X,Y-R*.42]],'#051523');
        }
    }
    reflect(g,water,'#041627','#b5fef627');
    for(let i=0;i<55;i++)g.oval(tower+(rand()-.5)*u*.45,water+rand()*h*.22,rand()*10,.54,'#ffcc7890');
}

function sakura(g){
    const {w,h,c,t,pan,lift,phase:f,rand,stroke,poly,oval,view,box,wire,paint}=g;
    const level=.74*h, u=min(w*.8,h*1.55);
    g.sky('#f4c3c0','#fff0cd','#fff4dd');
    g.sun(.65*w+pan*14,h*.31,h*.165,'#e55851','#fffabb38');
    for(let i=0;i<3;i++)g.peaks(level-h*(.14-i*.056),h*(.23-i*.05),['#c69499','#976d85','#5c485c'][i],18);
    for(let j=0;j<42;j++)oval(rand()*w,.26*h+rand()*h*.29,rand()*w*.13,rand()*3,'#fff3d84e');
    // A lacquered drum bridge. Front and rear parapets follow the arch.
    c.save();c.translate(w*.01,level);
    view(h/u*10,w/u*10,.09,.19,0,.42);
    const arch=(x,z,y)=>[x,1.4-.067*x*x+y,z];
    for(let k=-20;k<20;k++){
        const a=k/4,b=a+.25;
        g.face([arch(a,-.7,0),arch(a,.7,0),arch(b,.7,0),arch(b,-.7,0)],'#edac86');
        for(const z of [-.7,.7]){
            g.face([arch(a,z,0),arch(a,z,-.33),arch(b,z,-.33),arch(b,z,0)],'#842c37');
            for(const y of [.06,.38,.61])wire([arch(a,z,y),arch(b,z,y)],y===.61?'#7e2025':'#d64938',u*.006,1);
            if(k%2===0){
                wire([arch(a,z,0),arch(a,z,.68)],'#be362b',u*.006,1);
                g.sphere(...arch(a,z,.7),.053,'#ffcf68',false,1);
            }
        }
    }
    for(const x of [-3.5,-2,2,3.5])box(x,-.45,.38,.18,1.52-.067*x*x,.26,'#572738');
    paint();c.restore();
    for(const side of [0,1]){
        const X=side*w, s=side?-1:1;
        poly([[X,level],[X,level-h*.16],[X+s*(w*.5-u*.37),level-h*.088],[X+s*(w*.5-u*.28),level]],'#392338');
        function branch(x,y,len,a,n){
            const b=a+pan*.028*(5-n)+f*.075;
            const x2=x+s*len*cos(b),y2=y+len*sin(b);
            stroke([[x,y],[x2,y2]],'#482135',max(1,len*.15));
            if(n>0){
                branch(x2,y2,len*.76,b+.26+rand()*.32,n-1);
                branch(x2,y2,len*.68,b-.48-rand()*.42,n-1);
                branch(x2,y2,len*.63,b-.09,n-1);
            }else{
                for(let j=0;j<10;j++){
                    const X=x2+(rand()-.5)*len*3,Y=y2+(rand()-.5)*len*2.6;
                    oval(X,Y,len*.59,len*.47,['#dc7081','#ed8397','#ffacbb','#ffc3c7','#ffe4e1'][j%5],rand()*PI);
                }
            }
        }
        branch(X,level,h*.24,-1.26,4);
        branch(X,0,h*.26,.15,4);
    }
    reflect(g,level,'#a66479','#fff1d387');
    const count=90+f*185;
    for(let j=0;j<count;j++){
        const a=rand(),q=(rand()+t*.045*(.5+a))%1;
        const x=(rand()+t*.021+pan*a*.25+f*q*.45+q*sin(q*6+j)*.05+2)%1;
        oval(x*w,q*h+h*lift*a*.08,1.5+a**4*7,.8+a**3*3,j%3?'#ffe3e5':'#e56083',t+j+pan*4);
    }
}

function orbit(g){
    const {w,h,c,pan,lift,phase:f,rand,t,glow,stroke,oval,gradient,face,wire,view,paint}=g;
    const twist=g.meter.valueAsNumber/100;
    const unit=min(w/13,h/13), y=h*.455+lift*unit;
    g.sky('#06061c','#141036','#080921');
    glow(w*.3,h*.34,h*.57,'#8632b489');
    glow(w*.62,h*.57,h*.5,'#144dc1a1');
    g.stars(680);
    c.save();c.translate(w*.5+pan*unit,y);
    const r=unit*(2.5+f*1.4);
    glow(0,0,r*1.8,'#f249bd');
    oval(0,0,r,r,gradient(0,-r,0,r,'#ffddb8','#ff659e','#961fd2','#290e72'));
    for(let i=0;i<80;i++){
        const y=(rand()*2-1)*r,dx=Math.sqrt(r*r-y*y);
        stroke([[-dx,y],[dx,y]],i%2?'#ffdfde48':'#66179843',rand()*4);
    }
    c.rotate(-.43);
    oval(0,0,r*1.39,r*.125,'#ffd6ca77');oval(0,0,r*1.41,r*.018,'#fffce4');
    c.rotate(.43);
    // Receding, separately geared annuli. Each segment has a lit inner bevel.
    c.translate(-w*.5,0);
    view(h/unit,w/unit,lift*.35,-.28,0,.45);
    for(let j=0;j<4;j++){
        const R=4.8-j*.28,z=-2*j+f*12;
        for(let i=0;i<36;i++){
            const a=tau*i/36+(j%2?-1:1)*t*.08+j*twist*.67;
            const p=(d,r=0,l=0)=>[(R+r)*cos(a+d),(R+r)*sin(a+d),z+l];
            const b=.162;
            const color=j%2?'#ff80e5':'#6df9ff';
            face([p(0),p(b),p(b,.65),p(0,.65)],i%4?'#283566':'#9b9adc');
            face([p(0),p(b),p(b,0,-.64),p(0,0,-.64)],'#0a1135');
            wire([p(0),p(b)],color,2.4,.12);
            wire([p(0,.78),p(b,.78)],color,1,.1);
            if(i%3===0){
                face([p(0,.18),p(.13,.18),p(.13,1.13),p(0,1.13)],'#13112d',true,.22);
                wire([p(.067,.35),p(.067,1.01)],'#fde8bc',2,.41);
            }
        }
    }
    paint();c.translate(w*.5,0);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<280;i++){
        const a=rand()*tau,d=(rand()+t*.08)%1;
        const pts=line(5,(_,v)=>{
            const R=unit*(3.1+8*d**2+v*(.45+f*3.8)),A=a+v*.065*twist;
            return [R*cos(A),R*sin(A)];
        });
        stroke(pts,i%2?'#64eaff88':'#ff8cff91',rand()*1.6+.1);
        if(i%14===0)glow(...pts[0],9,'#98ecff7d');
    }
    c.restore();
}

function volcano(g){
    const {w,h,phase:f,t,pan,rand,stroke,glow,poly,view,project,face,wire,paint}=g;
    view(13.6,16.2,.32,0,.54,.44);
    const u=g.unit, X=w/2, Y=h*.54;
    glow(X,Y,u*7,'#cc3e1e85');
    g.oval(X,Y+u*4.1,u*5.7,u*.66,'#09070ba8');
    // Wedge removed from a stratified volcanic cone.
    const cut=(.49+.42*f)*PI, N=44;
    const rings=[[.99,3.1],[1.43,2.65],[2.1,1.11],[3.19,.24],[5.2,-.51],[5.45,-1.37],[5.19,-1.9],[4.8,-3.37]];
    const mesh=rings.map(([radius,H],j)=>line(N+1,(i,v)=>{
        const a=PI*.5+cut*.5+(tau-cut)*v;
        const r=radius*(1+.045*sin(i*4)+.035*rand());
        return [r*cos(a),H+rand()*.17,r*sin(a)];
    }));
    for(let j=0;j<mesh.length-1;j++)for(let i=0;i<N;i++){
        const a=mesh[j][i],b=mesh[j][i+1],d=mesh[j+1][i],e=mesh[j+1][i+1];
        const col=['#9f4840','#593842','#4c3540','#543746','#392a35','#8f5147','#382936'][j];
        face([a,b,d],g.tint(col,.6+rand()*.76));face([b,d,e],g.tint(col,.62+rand()*.66));
        if((i%7===1||i===N-2)&&j<=4){
            wire([a,d],'#fa4113',.126*u,.3);
            wire([a,d],'#ffd254',.05*u,.34);
        }
    }
    const core=y=>[0,y,0];
    for(const i of [0,N]){
        for(let j=0;j<mesh.length-1;j++){
            const a=mesh[j][i],b=mesh[j+1][i];
            face([a,b,core(b[1]),core(a[1])],['#411e24','#291622','#341724','#371521','#521e23','#b34026','#451929'][j],true,.2);
            if(j>2)wire([a,core(a[1])],'#ff7636',.025*u,.38);
        }
    }
    face(mesh[0],'#ff9e35');paint();
    const source=project(core(3.18)), pool=project(core(-1.97));
    glow(...source.slice(0,2),u*3,'#f95405c5');
    glow(...pool.slice(0,2),u*2.31,'#ff3500c9');
    for(let j=0;j<3;j++){
        const color=['#fc4513','#ff9325','#fff29a'][j];
        const radius=(1.4-j*.36)*(1+.21*f);
        poly(line(40,(i,v)=>[pool[0]+cos(v*tau)*radius*u*(1+.085*sin(i*7+t)),pool[1]+u*sin(v*tau)*radius*.57]),color);
        const pipe=line(30,(_,v)=>project([sin(v*12)*.1,3.2-v*5.15,0]));
        stroke(pipe,color,u*(.48-j*.18+.22*f));
        for(const d of [-1,1])stroke(line(15,(i,v)=>project([v*d*1.51,1.18-v*1.82+.09*sin(9*i),v*.82])),color,u*(.15-j*.05));
    }
    for(let i=0;i<198;i++){
        const v=(t*(.23+rand()*.18)+rand())%1;
        const x=source[0]+u*(rand()-.5)*(.85+v*(2.5+4*f)+pan);
        const y=source[1]-u*(.35+rand())*(1.78+1.96*f)*4*v*(1-v);
        g.oval(x,y,u*.024,u*rand()*.07,i%2?'#ff6a18':'#ffdf65');
        if(i%4===0)glow(x,y,u*.174,'#ff7b22aa');
    }
}

function fjord(g){
    const {w,h,phase:f,t,pan,lift,rand,view,face,wire,paint,stroke}=g;
    const horizon=.44*h;
    g.sky('#5ea8d1','#ffebcd','#97d4e9');
    g.sun(w*.39,h*.24,h*.093,'#fffdeb','#fff9d797');
    for(let i=0;i<4;i++){
        const ridge=line(30,(j,v)=>[w*(v*1.2-.1+pan*i*.013),horizon-h*(.03+rand()*.116+abs(v-.5)*(.7-i*.082))]);
        const ink=['#aebed1','#799ec2','#517ea1','#225471'][i];
        g.poly([...ridge,[w*1.1,h],[0,h]],ink);
        for(let j=0;j<ridge.length-1;j++){
            const [x,y]=ridge[j];
            g.poly([ridge[j],ridge[j+1],[x+18,horizon]],'#fffaff2c');
            g.poly([ridge[j],ridge[j+1],[x+2,y+19*rand()]],'#fffefa81');
        }
    }
    g.water(horizon,'#76d6df','#064578','#b6ffff52');
    const U=min(w/11,h/15);
    view(h/U,w/U,.32,-.08,.59,.2);
    for(let i=0;i<22;i++){
        const z=-9+rand()*18, x=(i%2?1:-1)*(2.9+rand()*4+f);
        const s=(i<4?2:rand()*.84);
        const ice=line(9,(_,q)=>[x+s*cos(q*tau),0,z+s*sin(q*tau)]);
        const top=ice.map(([a,y,b])=>[x+.6*(a-x),s*(.16+rand()*.7),z+(b-z)*.65]);
        for(let j=0;j<8;j++){
            face([ice[j],ice[j+1],top[j]],j%3?'#6accdd':'#c5f8ff');
            face([top[j],top[j+1],ice[j+1]],j%2?'#effffb':'#3ba4c7');
            face([top[j],top[j+1],[x,s*.89,z]],'#f0ffff');
        }
    }
    const dx=pan*2.15, dz=lift*2+1+f*1.8;
    const p=(x,y,z=0)=>[dx+x,y+sin(t*1.5)*.065,dz+z];
    for(let i=0;i<18;i++){
        const d=(i/18+t*.28)%1;
        wire([p(-1-d*3,0,-.23-d),p(-1.5-d*3,0,0),p(-1-d*3,0,.23+d)],'#cfffffa6',1.1);
    }
    for(const s of [-1,1]){
        face([p(-1.51,.54),p(1.67,.54),p(.97,0,s*.48),p(-1.11,0,s*.48)],'#132e53');
        wire([p(-1.38,.47,s*.22),p(1.5,.47,s*.22)],'#ffc94f',2,1);
    }
    wire([p(0,0),p(0,4.45)],'#143249',2);
    face([p(.04,4.42),p(.09,.83),p(1.47,.86)],'#ff7958');
    for(let i=0;i<12;i++){
        const q=v=>p(-(1.83+f*.35)*v,.9+.11*v, (.3+f*.67)*sin(v*PI));
        face([p(0,4.2),q(i/12),q((i+1)/12)],i===4?'#ffbc59':g.shade('#ffffff','#cfebf3',i/12));
    }
    paint();
    const [x,y]=g.project(p(0,0));
    for(let i=0;i<85;i++){
        const v=rand(),X=x+(rand()-.5)*U*2*(1-v);
        stroke([[X,y+v*U*2.2],[X+rand()*U*.7,y+v*U*2.2]],X>x?'#ff9f7977':'#eaffff85',1+rand());
    }
    for(let i=0;i<7;i++){
        const x=(rand()*w+t*6)%w,y=rand()*h*.2+19,r=3+rand()*5;
        stroke([[x-r,y-3],[x,y],[x+r,y-4]],'#233654',1.2);
    }
}

const scenes={
    boreal:[boreal,'Meteor shower','Quiet sky'],
    sakura:[sakura,'Fan the petals','Still the breeze'],
    orbit:[orbit,'Jump','Return'],
    volcano:[volcano,'Open crater','Close crater'],
    fjord:[fjord,'Full sail','Reef sail']
};
export function mount(host,spec,start){
    const [render,...actions]=scenes[spec.id.slice(6)];
    const mirror=document.createElement('canvas');
    let meter;
    start({actions,bind(){
        meter=host.querySelector('input');
        if(meter){
            const output=host.querySelector('output');
            const sync=()=>{output.value=meter.value+'%'};
            meter.addEventListener('input',sync);sync();
        }
    },draw(g){
        g.mirror=mirror;g.meter=meter;
        if(meter&&meter.value+'%'!==meter.nextElementSibling.value)meter.nextElementSibling.value=meter.value+'%';
        render(g);
    }});
    return ()=>{mirror.width=mirror.height=0;};
}
