/* Five movable landscapes. Camera, input, visibility and timing are owned by Worlds. */
const {sin,cos,PI,abs,max,min,hypot}=Math, TAU=2*PI
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function flight(g,x,y,s,color){
    for(let i=0;i<6;i++){
        const X=x+sin(i*1.4)*s*4+i*2,Y=y+cos(i*3)*s*i*.49
        const k=s*(.4+.45*abs(sin(i)))*(1+.25*sin(g.t*3+i))
        g.stroke([[X-k,Y-k*.37],[X-k*.3,Y-k*.28],[X,Y],[X+k*.32,Y-k*.34],[X+k,Y-k*.46]],color,max(.8,k*.15))
    }
}

function delta(g,state){
    const {w,h,t,sky,rand,view,project,stroke,water,face,oval,wire,poly,box,cone,sphere,sun,glow,phase,mix}=g
    sky('#94dcca','#ffe9a0','#f7bc71')
    const horizon=h*.218
    sun(w*.64,h*.151,h*.087,'#fffadd','#fffbb8b0')
    for(let i=0;i<3;i++){
        const path=seq(195,j=>{
            const x=j/176-.055+g.pan*.02,b=sin(x*27+3.9*i)+sin(x*12+i)+.4*cos(x*53)
            return [x*w,horizon-h*(.018+(.165-.05*i)*max(0,b*.4+.27)**.52+.016*rand())]
        })
        poly([[0,horizon],...path,[w,horizon]],['#9bc598','#59ab8d','#237c70'][i])
    }
    flight(g,w*.39,h*.099,h*.019,'#15665c')
    water(horizon,'#b4dfac','#128a85','#fff69955')
    view(8.4,16,.34,0,.54,.113)
    const U=g.unit, spread=max(10,w/U*.58)
    for(let i=0;i<380;i++){
        const x=rand()*w, y=horizon+(h-horizon)*rand()
        oval(x+sin(t+i)*4,y,rand()*U*.25+.5,.4+rand(),i%3?'#fff2a445':'#00766854')
    }
    function palm(x,z,s){
        const lean=.48*cos(x)
        const top=[x+lean,s*2.8,z]
        wire([[x,0,z],[x+lean*.18,s*1.6,z],top],'#704532',U*.094)
        for(let j=0;j<9;j++){
            const a=j*2.4
            const leaf=(v,b)=>[top[0]+s*(v*cos(a)-b*sin(a)),top[1]+s*(v*(1.9+.32*sin(a*3))-1.6*v*v),z+s*(v*sin(a)+b*cos(a))]
            const col=['#135741','#2d8146','#659930','#428f39'][j%4]
            face([top,leaf(.42,.17),leaf(.81,.14),leaf(1.22,0),leaf(.86,-.13),leaf(.42,-.17)],col)
            wire([top,leaf(.48,0),leaf(.9,0),leaf(1.22,0)],'#b4c54d',.75,.04)
        }
    }
    function stall(x,z,s,j){
        const roof=['#ce4526','#df7330','#147b76','#c23529'][j%4]
        for(let k of [-1,1])box(x+k*s*.69,0,z+.43*s,.085,.86*s,.085,'#543a2e')
        box(x,.37*s,z,1.65*s,1.17*s,1.19*s,j%2?'#f4ca69':'#ffe7ad')
        box(x,.31*s,z+.51*s,1.92*s,.12*s,.92*s,'#784233')
        box(x,.45*s,z+.64*s,1.21*s,.68*s,.06*s,'#155752')
        for(let i=-2;i<=2;i++)box(x+.27*s*i,.55*s,z+.71*s,.036, .57*s,.04,'#cca75d')
        for(let sign of [-1,1]) {
            face([[x-1.03*s,1.42*s,z+sign*s*.87],[x-s*.72,2*s,z],[x+s*.72,2*s,z],[x+1.03*s,1.42*s,z+sign*s*.87]],sign>0?roof:g.tint(roof,.83))
        }
        for(let i=0;i<10;i++){
            const a=x+(i-5)*s*.18,b=a+.18*s
            face([[a,1.27*s,z+.66*s],[b,1.27*s,z+.66*s],[b,1.02*s,z+1.15*s],[a,1.02*s,z+1.15*s]],i%2?'#ffefc3':roof)
        }
        sphere(x+.73*s,.88*s,z+1.12*s,.125*s,'#f73514')
    }
    for(let i=0;i<18;i++){
        const x=(i-8.5)*spread/7
        if(abs(x)<1.3)continue
        const z=-6.35+.79*sin(i*.8)+abs(x)*.16
        palm(x,z-1,.68+rand()*.46)
        stall(x,z,.79+rand()*.28,i)
        const [X,Y]=project([x,0,z])
        for(let j=0;j<19;j++)oval(X+U*(rand()-.5)*1.6,Y+rand()*U*.55,U*rand()*.41,1,j%3?'#1a695f48':'#ffc65970')
    }
    function sampan(x,z,s,color,visitor){
        const p=(a,b,d)=>[x+a*s,(b+.03*sin(t*2+x))*s,z+d*s]
        const [X,Y,R,S]=project(p(0,0,0))
        oval(X,Y,S*s*1.47,S*s*.217,'#0f5f575e',.02)
        for(const sign of [-1,1]){
            const rim=seq(11,k=>{const a=k*.2-1;return p(a*1.5,.22+.23*a**4,sign*.34*(1-a*a))})
            face([...rim,p(1,0,0),p(-1,0,0)],sign>0?color:'#4c2b1e')
            wire(rim,'#ffce73',.047*S*s,.08)
        }
        for(let i=0;i<12;i++) sphere(...p(i%4*.19-.18,.32+Math.floor(i/4)*.12,.13*sin(i)),.107*s,['#ff9e12','#e5d634','#76b832'][i%3])
        cone(...p(-.72,.19,0),s*.22,s*.16,.47*s,'#093f48',8)
        sphere(...p(-.72,.74,0),.107*s,'#ad5927')
        cone(...p(-.72,.77,0),s*.34,0,.24*s,'#ffdc7a',10)
        wire([p(-.42,.69,.22),p(-1.11+.2*sin(t),.02,.74)],'#542f23',s*U*.04,.33)
        if(visitor){
            wire([p(.82,.24,0),p(.82,1.45,0)],'#772520',.04*S)
            face([p(.82,1.45,0),p(1.23,1.32,.02),p(.82,1.13,0)],'#eb3514')
            glow(X,Y-S*s*.43,S*s,'#fffaa32e')
        }
    }
    const docks=[[-5.1,-1.5],[5.5,-.74],[.1,3]]
    const next=['Beacon','Coral Bay','Palm Key'].findIndex(s=>state.effect.textContent.endsWith(s))
    if(next!==state.to){state.from=state.pos;state.to=next}
    if(!g.active)state.from=docks[2]
    const dst=docks[next]||docks[2], bend=sin(phase*PI)
    state.pos=[mix(state.from[0],dst[0],phase)+bend*.32,mix(state.from[1],dst[1],phase)+bend*1.27]
    for(const [x,z,s] of [[-6,1.6,.76],[3.4,-2.48,.72],[-2.42,-2.85,.61],[5.59,3.2,.81],[-3.24,5.95,.89],[1.66,.04,.52]]){
        sampan(x+.14*sin(t+x),z,s,'#8f321d')
    }
    for(let side of [-1,1]){
        for(let j=0;j<5;j++){
            const x=side*(8.1+j*2.35),z=j%2+.45
            if(abs(x)>spread+1)continue
            stall(x,z,1.24,j);palm(x-side,z-1,1.35)
        }
        const x=side*w*.53/U
        if(abs(x)>7)palm(x,4.9,1.4)
    }
    for(let i=0;i<46;i++){
        const x=(i%2?1:-1)*(4.7+rand()*5)
        const [X,Y,,S]=project([x,0,4.7+rand()*3.84])
        const R=S*(.086+rand()*.19)
        oval(X,Y,R*1.05,R*.41,'#146658')
        oval(X,Y-1.9,R,R*.38,i%2?'#87bd40':'#56a332')
        if(i%5===3){
            for(let j=-2;j<=2;j++)oval(X+j*R*.16,Y-R*.31-3,R*.15,R*.34,'#f9b6bc',j*.43)
            oval(X,Y-R*.18-3,R*.17,R*.12,'#ffbe47')
        }
    }
    sampan(...state.pos,1.18,'#fa4224',true)
    g.paint()
    for(const [i,[x,z]] of docks.entries()){
        if(i===state.to)continue
        const [X,Y]=project([x,.12,z])
        oval(X,Y,15,6,'#fffbd5cc');oval(X,Y,12,4.5,'#227c6d')
        oval(X,Y-4,5.5,5.5,'#ff4b1f');oval(X,Y-5,2,2,'#ffdc83')
    }
}

function circuit(g){
    const {c,w,h,view,t,phase,sky,stroke,wire,face,project,sphere,glow,rand,box}=g
    sky('#0c1920','#182836','#0a1319')
    view(10.8,22,.55+.23*phase,.03,.48,.72)
    glow(w*.53,h*.52,h*.66,'#1a82924f')
    for(let i=-15;i<=15;i++){
        stroke([project([-25,-2.2,i]),project([25,-2.2,i])],'#88faff16')
        stroke([project([i,-2.2,-18]),project([i,-2.2,12])],'#88faff16')
    }
    for(let i=0;i<105;i++){
        const x=(rand()-.5)*w,y=rand()*h
        c.fillStyle=i%3?'#afffff75':'#dcff2b';c.fillRect(x+w*.5,y,1.3,1.3)
    }
    // A banked ribbon with a flyover that folds into a figure eight.
    function road(a,b=0,d=0){
        const X=8.5*cos(a),Z=3.76*sin(a)*(1-phase)+4.3*phase*sin(a*2)
        const u=-8.5*sin(a),v=3.76*cos(a)*(1-phase)+8.6*phase*cos(a*2)
        const l=max(.001,hypot(u,v))
        return [X+v*b/l,1.33*sin(2*a+.37)+phase*1.55*sin(a)+b*.28*sin(3*a)+d,Z-u*b/l]
    }
    const N=136
    for(let i=0;i<N;i++){
        const a=TAU*i/N,e=TAU*(i+1)/N
        const [x,y,z]=road(a)
        if(i%8===0){
            box(x,-2.18,z,.31,y+2.04,.36,'#538297')
            box(x,y-.46,z,.58,.22,.46,'#ccf637')
        }
        for(const k of [-1,1]){
            face([road(a,k),road(e,k),road(e,k,-.26),road(a,k,-.26)],i%9===0?'#91ffff':'#476479')
            face([road(a,k),road(e,k),road(e,k*.8),road(a,k*.8)],i%6===0?'#202e3f':'#e1e8dd',true,.05)
            wire([road(a,k,-.18),road(e,k,-.18)],'#53f6ff',2,.29)
            wire([road(a,k*.74),road(e,k*.74)],'#d6ff2b',1.25,.3)
        }
        face([road(a,-.805),road(a,.805),road(e,.805),road(e,-.805)],g.tint('#253b48',.89+.13*cos(a*5)))
        if(i%3===0)wire([road(a,0),road(e,0)],'#809598',1,.16)
        if(i%17===6){
            const marker=j=>road(a,cos(PI*j/12)*1.05,1.02*sin(PI*j/12))
            for(let j=0;j<12;j++)wire([marker(j),marker(j+1)],'#d6fc4b',g.unit*.08,.28)
        }
    }
    for(let i=0;i<4;i++){
        const a=t*(.55+i*.03)+i*1.47+.59,b=.37*(i%2?1:-1),C=i%2?'#57edff':'#e4ff13'
        for(let j=0;j<20;j++)wire([road(a-j*.024,b,.17),road(a-(j+1)*.024,b,.17)],C+(255-12*j).toString(16).padStart(2,'0'),g.unit*(.12-.005*j),.45)
        const p=(v,u,d)=>road(a+v,b+u,.22+d)
        for(let k of [-1,1]){
            face([p(.14,0,0),p(-.08,k*.34,.1),p(-.04,0,.15)],C,true,.66)
            face([p(-.06,0,.1),p(-.095,k*.31,.11),p(-.14,k*.35,.4)],'#fcffed',true,.8)
            sphere(...p(-.11,k*.16,.08),.055,C,true,1)
        }
        face([p(.04,0,.1),p(-.04,.14,.18),p(-.06,0,.27),p(-.04,-.14,.18)],'#10222b',true,.88)
    }
}

function fort(g){
    const {t,w,h,phase,sky,view,water,haze,peaks,face,wire,box,cone,pine,sphere,project,stroke,poly,sun}=g
    const gold='#ffba46',wall='#ffe4bb',cap='#1e5373'
    sky('#379bbd','#ffdcaf','#efba98')
    sun(w*(w>h*1.38?.72:.52),h*.247,min(w,h)*.225,'#ffefb0','#ffeaac62')
    haze(10,.2,.25,.16*min(w,h),'#fff6da')
    peaks(.58*h,.2*h,'#92afac',19);peaks(.59*h,.13*h,'#467d77',24)
    water(.58*h,'#6bbdb4','#104b66','#ffebca55')
    view(14.2,11,.32,.16,.605,.57)
    const U=g.unit
    flight(g,.3*w,.24*h,U*.16,'#995939')
    // Flanking islands are visible when the scroll opens in landscape.
    if(w>h*1.18){
        flight(g,.77*w,.32*h,U*.21,'#5e3846')
        for(const side of [-1,1]){
            const cx=side*(5.4+min(10,w/h*2.8))
            cone(cx,-1.6,-.4,5.4,4.8,1.42,'#406759',12)
            cone(cx,-.18,-.4,4.81,4.42,.3,'#709344',12)
            for(let i=0;i<29;i++){
                const u=i*2.39,r=4.4*Math.sqrt((i+.5)/29)
                pine(cx+r*cos(u),.08,-.4+r*sin(u),.61+1.38*abs(sin(i*192)),['#24564b','#367656','#163e38'][i%3])
            }
        }
    }
    for(let i=0;i<48;i++){
        const x=(g.rand()-.5)*7
        const p=project([x,-g.rand()*3.8,0])
        stroke([[p[0]-U*.14,p[1]],[p[0]+U*.29,p[1]]],i%2?'#edbf8070':'#19596766',1.7)
    }
    function tower(x,z,R,H,flag){
        cone(x,-.5,z,R*1.16,R*.95,H+.5,wall,12)
        for(let y of [H-.19,H-.54,.14])cone(x,y,z,R*1.03,R*1.08,.12,'#db9b66')
        for(let i=0;i<10;i++){
            const a=TAU*i/10
            const point=y=>[x+R*cos(a),y,z+R*sin(a)]
            wire([point(H-.78),point(H-1.25)],'#36475e',U*R*.16,.18)
        }
        cone(x,H,z,R*1.32,R*.99,.31,cap)
        cone(x,H+.28,z,R*.99,.055,R*2.25,'#286381')
        const tip=H+R*2.25+.28
        sphere(x,tip,z,.093,gold)
        if(flag){
            wire([[x,tip,z],[x,tip+1,z]],'#774037',1.5)
            const p=(i,d)=>[x+i*.2,tip+.96-d+.08*sin(i*.92-t*3),z+sin(i*.81-t*3)*.13]
            for(let i=0;i<5;i++)face([p(i,0),p(i+1,0),p(i+1,.43-.057*(i+1)),p(i,.43-.057*i)],i%3?'#dc3444':'#fc4d39')
        }
    }
    cone(0,-.63,-.53,4.07,3.69,.9,'#51615d',11)
    cone(0,.2,-.53,3.69,3.65,.14,'#729847',11)
    tower(-.34,-1,1.11,4.24,true)
    for(let k of [-1,1]){
        tower(k*1.85,-1.35,.69,k===1?3.65:3.22,true)
        box(k*1.43,.21,.74,1.36,1.82,1.3,wall)
        for(let i=0;i<4;i++)box(k*(.88+i*.35),2.02,1.29,.21,.26,.28,wall)
        tower(k*2.12,1.27,.68,2.47,false)
        pine(k*3.27,.21,.66,1.05,'#236457')
        pine(k*2.84,.22,1.95,.65,'#11443f')
    }
    box(0,.3,1.64,2.27,2.55,1.19,wall)
    box(0,2.64,1.64,2.49,.2,1.4,'#cf8c61')
    for(let i=-2;i<=2;i++)box(i*.49,2.84,2.16,.28,.37,.35,wall)
    for(let i=0;i<16;i++){
        const edge=(j,y)=>[.76*cos(j*PI/16),y?1.27+.76*sin(j*PI/16):.28,2.31]
        face([edge(i,0),edge(i,1),edge(i+1,1),edge(i+1,0)],'#252746',true,.32)
        wire([edge(i,1),edge(i+1,1)],'#b16e4b',U*.1,.54)
    }
    const theta=.055+phase*1.43
    const p=(x,d)=>[x,.32+sin(theta)*d,2.41+cos(theta)*d]
    for(let i=0;i<12;i++){
        const j=i*.24
        face([p(-.77,j),p(.77,j),p(.77,j+.24),p(-.77,j+.24)],i%2?'#c47a46':'#eca05a',true,.48)
    }
    for(let k of [-1,1]){
        wire([[k*.89,2.42,2.49],p(k*.73,2.65)],'#5a3433',U*.046,.67)
        wire([p(k*.72,0),p(k*.72,2.88)],'#794039',U*.096,.57)
        sphere(k*.88,2.39,2.52,.082,gold,true,.81)

    }
    g.paint()
    cone(0,-.76,8.49,3.68,3.39,1.13,'#588253')
    g.paint()
    for(let i=0;i<10;i++)box(0,.4,5.35+i*.34,1.66,.055,.313,'#d2ac86')
    for(let k of [-1,1]){
        for(let j=0;j<4;j++)pine(k*(1.43+.37*j),.36,6.68+j*.68,.55+g.rand()*.75,'#205944')
        for(let j=0;j<24;j++)sphere(k*(.95+.97*g.rand()),.43,6.4+2.52*g.rand(),.023+.05*g.rand(),j%3?'#ffe39d':'#e43a42')
    }
    g.paint()
    if(phase>.2)for(let i=0;i<32;i++){
        const [x,y]=project([sin(i*3.8)*2,.66+3.5*((t*.31+i*.243)%1),3+sin(i)])
        g.glow(x,y,U*.14*phase,'#ffe366')
    }
}

function abyss(g,state){
    const {w,h,c,t,pan,lift,phase,shade,sky,rand,poly,oval,glow,stroke,view,project,wire,face}=g
    sky(shade('#067387','#130f39'),shade('#002c49','#080924'),shade('#001622','#060d1c'))
    const depth=25+Math.round(g.progress*875)
    if(state.output.value!==depth+' m')state.output.value=depth+' m'
    for(let i=0;i<36;i++){
        const x=rand()*w,b=rand()*w*.065,d=(x/w-.5)*w*.43
        poly([[x,0],[x+b,0],[x+d+b*2.5,h],[x+d,h]],g.gradient(0,0,0,h,phase>.5?'#c097ff0a':'#80f8ff0f','#417fee00'))
    }
    for(let i=0;i<465;i++){
        const r=rand(),x=(w*(rand()+1)+t*r*2+pan*28)%w,y=(h*(rand()+5)-t*r*2+phase*h*2) % h
        oval(x,y,.45+r,.45+r,'#bafaff66')
        if(r>.945)glow(x,y,7,'#4fdcfd92')
    }
    view(10,20,.16,.01,.5,.37)
    const U=g.unit
    // Manta wings are a chordwise loft with a travelling vertical wave.
    function ray(x,y,z,s,dir,roll){
        const local=(u,v,d)=>[x+dir*s*(u*cos(roll)-v*sin(roll)),y+s*(v*cos(roll)+u*sin(roll)),z+s*d]
        const pt=(j,k)=>{
            const v=j/16,u=k/8,m=abs(v),f=1-m**1.56
            const a=1.68*f-.64-m*.32-2.41*f*u
            const b=v*2.14+.51*m**1.8*sin(t*1.64+u*1.17+x)+.32*f*sin(PI*u)
            return local(a,b,v*2.77+.48*f*(1-u))
        }
        for(let j=-16;j<16;j++){
            for(let k=0;k<8;k++){
                const color=shade('#053557','#3fcfd7',g.clamp(.14+.47*(1-k/8)+.19*cos(j*.28+t*.58)+.08*(j/16)))
                face([pt(j,k),pt(j+1,k),pt(j+1,k+1),pt(j,k+1)],color)
            }
            wire([pt(j,0),pt(j+1,0)],'#9bfff4',s*U*.037,.32)
            for(let i=0;i<3;i++){
                const dot=pt(j,1+((j*7+i*3+132)%11)*.48)
                g.sphere(...dot,.012*s*(1+abs(sin(j))),i?'#84fafa':'#ffffff',true,.54)
            }
        }
        for(let k of [-1,1]){
            const p=(d,r)=>local(d,.39*k+r,.31*k)
            face([p(.75,-.19),p(1.82,.16*k),p(1.42,-.02),p(.91,.21)],'#59d1d0',true,.55)
            g.sphere(...p(.87,0),.056*s,'#c9ffff',true,.82)
        }
        wire(seq(34,i=>local(-1.23-.088*i,.17*sin(i*.19+t)*i*.04,0)),'#70cfde',U*s*.038)
    }
    const thin=w<740
    const X=w/U
    ray(-X*(thin?.2:.306)+sin(t*.53)*.46,(thin?6.26:.84)+phase*(thin?26:12),0,thin?1.49:1.32,1,-.43)
    ray(X*(thin?.19:.318),-(thin?5.99:.85)+phase*(thin?26:11),.6,thin?1.28:1.17,-1,.42)
    if(!thin)ray(X*.263,2.66+phase*13,-2,.59,-1,.64)
    g.paint()
    // Each descending lantern has twelve undulating filaments in camera space.
    for(let i=0;i<13;i++){
        const z=sin(i*13)*2.15,x=(i%2?1:-1)*X*(.248+.224*rand())
        const [X0,Y0,,S]=project([x,(i<2?1.45+sin(i*4)*2.4:rand()*10-5)+sin(t+i)*.35-10*(1-phase),z])
        const r=S*(i<2?1.41:.19+.5*rand())*(1+.09*sin(t*2+i))
        if(Y0>h+r*1.6)continue
        const col=i%2?'#fd97d2':'#6cfaff'
        glow(X0,Y0,r*2.3,col+'55')
        for(let j=0;j<14;j++){
            const path=seq(37,k=>[X0+r*(.86*cos(j*1.9)+.15*sin(t+j+k*.29)+.018*k*sin(t*.5+j*.2)),Y0+r*k*(.055+.035*cos(j))])
            stroke(path,col+'99',.6+r*.009)
        }
        const cap=seq(49,j=>[X0+r*cos(PI*j/48),Y0-r*(sin(PI*j/48)**.76)])
        poly(cap,g.gradient(0,Y0-r,0,Y0,col+'ea',col+'66',col+'24'))
        stroke(cap,col,1.3)
        for(let j=-4;j<=4;j++)stroke(seq(16,k=>[X0+r*j*.24*sin(k*.104),Y0-r*cos(k*.104)]),col+'98',1)
        oval(X0,Y0,r,.14*r,col+'84')
    }
    if(thin)glow(w*.5,h*.49,w*.46,'#00182bce')
}

const constellations=[
    [[-.35,-.92],[-.18,-.34],[.66,.04],[.41,.8],[-.42,.39],[-.18,-.34]],
    [[-1,-.24],[-.58,.4],[-.03,-.06],[.41,.49],[.91,-.53]],
    [[-.8,-.57],[-.05,-.05],[.47,.28],[.91,.6],[.47,.28],[-.05,-.05],[-.54,.63],[-.05,-.05],[.4,-.78]]
]
function tundra(g,state){
    const {w,h,t,c,sky,view,stroke,poly,glow,oval,rand,stars,wire,project,box,face,cone,sphere}=g
    const channel=state.station.findIndex(el=>el.ariaPressed==='true')
    const signal=max(0,channel)-1
    state.bearing=g.reduce?signal:g.mix(state.bearing,signal,.17)
    const aim=state.bearing
    const C=['#7fffd3','#ffafdc','#9ae9ff'][signal+1]
    sky('#041832','#0c4767','#f2b1ad','#e7f7fc')
    stars(208)
    for(let layer=0;layer<2;layer++){
        for(let i=0;i<155;i++){
            const x=i/151*w, y=h*(.28+.086*sin(x/w*9.8+t*.27+layer)+.034*sin(x/w*16+t*.5)+.014*cos(i*.4+t))
            const s=h*(.09+.23*(.5-.5*cos(x/w*11+layer)))
            const L=g.gradient(x,y,x,y-s,C+'07',C+'3f',C+'00')
            poly([[x,y],[x+w/145,y],[x+w/145+s*.33,y-s],[x+s*.33,y-s]],L)
        }
    }
    for(let i=0;i<3;i++){
        const path=constellations[i].map(([u,v])=>[w*((i+.5)/3)+u*min(w*.094,h*.19),h*(.157+v*.105)])
        stroke(path,i===signal+1?'#fff2ce':'#bfddf990',i===signal+1?1.55:1)
        for(let [x,y] of path){glow(x,y,i===signal+1?14:5,i===signal+1?'#ffd782cc':'#aef2f39c');oval(x,y,2,2,'#fff8d9')}
    }
    for(let j=0;j<2;j++){
        const base=h*(.605+.08*j)
        for(let i=0;i<17;i++){
            const x=w*((i-1)/14+.036*g.pan),y=h*(.325+.15*rand()+.135*j),s=w*(.068+.096*rand())
            const top=[x,y],mid=[x+s*.18,base],ridge=[x+s*.38,y+(base-y)*.49]
            poly([[x-s,base],top,mid],j?'#477e9d':'#9bc4d6')
            poly([top,mid,[x+s,base]],j?'#2a5575':'#5586a4')
            poly([top,[x-.58*s,y+(base-y)*.58],[x-.22*s,y+(base-y)*.35],[x-.15*s,y+(base-y)*.43],[x+.07*s,y+(base-y)*.22],ridge],j?'#b9d8ec':'#ffdfcd')
        }
    }
    c.fillStyle=g.gradient(0,h*.63,0,h,'#8bb5d3','#e7f6f9','#f4fafc');c.fillRect(0,h*.635,w,h*.37)
    for(let i=0;i<42;i++){
        const x=w*rand(),y=h*(.65+rand()*.21)
        poly([[x,y],[x+.31*w,y+.025*h],[x+.035*w,y+.013*h]],i%2?'#ffffff66':'#6592bd40')
    }
    view(11.9,18,.19,.07,.732,.33)
    const U=g.unit
    for(const [x,z,r] of [[-3.74,0,1],[2.48,-2,.64],[5.2,.48,.56]]){
        const [X,Y]=project([x,0,z])
        oval(X,Y,U*r*2,U*r*.26,'#25517569',.06)
        cone(x,0,z,.82*r,.49*r,.27*r,'#305064')
        cone(x,.24*r,z,.42*r,.22*r,1.67*r,'#516880')
        const a=aim*.91+.17+sin(x)*.1,axis=[sin(a),cos(a)*.81,.586*cos(a)],R=1.81*r
        const p=(u,v,d)=>[x+R*(u*cos(a)+d*axis[0]),2.03*r+R*(-.81*u*sin(a)+.586*v+d*axis[1]),z+R*(-.586*u*sin(a)-.81*v+d*axis[2])]
        for(let i=0;i<24;i++){
            const q=(j,k)=>p(k*cos(j*TAU/24),k*sin(j*TAU/24),k*k*.44)
            for(let j=0;j<3;j++)face([q(i,j/3),q(i+1,j/3),q(i+1,(j+1)/3),q(i,(j+1)/3)],g.tint(i%6?'#d7e9f2':'#98b7cd',.92+.13*sin(i*.26)))
            wire([q(i,1),q(i+1,1)],'#edfaff',1.4,.12)
            if(i%6===0)wire([q(i,1),p(0,0,1.07)],'#3f5371',1.15,.77)
        }
        sphere(...p(0,0,1.08),r*.115,'#ff683d',true,1)
        for(let i=0;i<3;i++){
            const k=(t*.71+i/3)%1
            wire(seq(21,j=>p((j/10-1)*(.25+k),0,1.27+1.52*k-.21*(j/10-1)**2)),C+(245-Math.floor(k*215)).toString(16),1.53,.3)
        }
    }
    for(const [x,z,s] of [[-.57,1,1],[1.78,2,.69]]){
        box(x,0,z,2.47*s,1.03*s,1.58*s,'#db3d22')
        box(x,s,z,2.7*s,.2*s,1.79*s,'#d5e8f4')
        for(let i=-2;i<=2;i++)box(x+i*.43*s,.45*s,z+.81*s,.27*s,.35*s,.06,'#ffd282')
    }
    for(let i=0;i<12;i++)box(-1.42,1.15+i*.22,1,.067,.22,.067,i%2?'#fc5533':'#ffffff')
    sphere(-1.42,3.79,1,.072,'#ff4620',true)
    g.paint()
    const x=w*.055,y=h*(w<650?.789:.833)
    stroke(seq(170,i=>[x+i*w*.0053,y-h*(.001+.031*Math.exp(-(((i-85-aim*54)/24)**2)))*sin(i*1.14+t*5)*cos(i*.66)]),'#316a8e',1.3)
}

export function mount(host,spec,start){
    const name=spec.id.slice(6)
    const scenes={delta,circuit,fort,abyss,tundra}
    const actions={circuit:['Fold track','Open oval'],fort:['Raise bridge','Lower bridge'],abyss:['Dive','Ascend']}
    const state={pos:[.1,3],from:[.1,3],to:2,bearing:-1}
    start({actions:actions[name],draw:g=>scenes[name](g,state),bind({effect}){
        state.effect=effect
        state.station=[...host.querySelectorAll('[data-station]')]
        state.output=host.querySelector('output')
    }})
}
