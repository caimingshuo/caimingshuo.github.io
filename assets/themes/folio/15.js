/* Five interactive plates. The worlds renderer owns the camera, shared
   animation clock, keyboard shortcuts and motion preferences. */
const {PI,cos,sin,abs,min,max,sqrt,floor}=Math, tau=PI*2
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const plates={
    windmill:[lowlands,'Bloom',84,'Gust','Breeze'],
    vault:[cloister,'Sun angle',62,'Twilight','Sunrise'],
    galaxy:[atlas,'Inclination',36,'Fly through','Orbit'],
    parade:[regatta,'Burner',46,'Lift off','Land'],
    redwood:[grove,'Lantern',66,'Gather lights','Release']
}
export function mount(host,spec,start){
    const [render,label,initial,...actions]=plates[spec.id.slice(6)]
    let value=initial/100
    start({actions,draw:g=>render(g,value),bind({canvas,button,effect,draw}){
        const tools=document.createElement('div'), control=document.createElement('label')
        const slider=document.createElement('input')
        tools.className='plate-tools'
        slider.type='range'
        slider.value=initial
        slider.oninput=()=>{value=slider.valueAsNumber/100;draw()}
        canvas.addEventListener('keydown',e=>{
            if(e.key==='Home'){slider.value=initial;slider.oninput()}
        })
        control.append(label,slider)
        tools.append(control,effect,button)
        host.append(tools)
    }})
    return ()=>{}
}

// A Dutch polder. Three scales of windmills share the projection of the
// horizon, while the stems are sampled along perspective-correct furrows.
function lowlands(g,bloom){
    const {w,h,c,pan,lift,t,phase,sky,sun,stroke,poly,oval,rand,haze,shade,view,cone,box,face,wire,sphere,paint,cottage}=g
    const small=w<710, ground=h*(.617+.034*lift),van=w*(.53+.17*pan)
    sky('#73c9e3','#c5ecdc','#fff3bc','#f39b56')
    sun(w*(small?.85:.54)-pan*35,ground-h*.226,h*.087,'#fffbcb','#ffe698df')
    haze(12,.34,.13,h*.139,'#fffceeac')
    for(let j=0;j<3;j++){
        const edge=series(68,i=>[w*((i-7)/52-pan*.05*j),ground-h*((3-j)*.024+.026*cos(i*.4+j)+rand()*.022)])
        poly([...edge,[w*2,h],[-w,h]],['#75b393','#478a71','#315d50'][j])
    }
    for(let i=0;i<8;i++){
        const x=w*.48+cos(i*12+t*.25)*w*.096+sin(i*7)*55,y=ground-h*(.14+i*.019)
        stroke([[x-5,y-2],[x,y+1],[x+6,y+cos(5*t+i)*2]],'#14404c',1.3)
    }
    c.save()
    view(10,6,.026,.13,ground/h,.2)
    for(let i=0;i<9;i++){
        const x=(i-4)*1.75+w/g.unit*(-.13+.03*pan)
        cottage(x,-.08,-.52,.33+.18*rand(),'#fff8ca',i%2?'#a53922':'#27616a')
    }
    paint()
    for(const [offset,s] of [[.12,.43],[.38,.57],[.94,.45],[small?.69:.729,small?.84:1.13]]){
        const x=(offset-.5+.057*pan)*w/g.unit,z=0
        cone(x,-.1,z,.87*s,.54*s,2.59*s,'#ffefbc')
        cone(x,2.45*s,z,.85*s,.24*s,.78*s,'#b22c29')
        for(const j of [0,1,2]){
            const y=.09+j*.82
            box(x,y*s,(.79-j*.097)*s,.36*s,(j?.4:.71)*s,.075*s,'#194249')
            if(j)box(x,y*s,(.86-j*.097)*s,.046*s,.4*s,.05*s,'#ffe8a5')
            cone(x,(y-.07)*s,z,(.89-.09*j)*s,(.89-.09*j)*s,.055*s,'#9d3722')
        }
        paint()
        for(let j=0;j<4;j++){
            const a=t*.48+.52+j*PI/2+phase*1.98+offset*.28
            const p=(u,v)=>[x+s*(u*cos(a)-v*sin(a)),s*(2.56+u*sin(a)+v*cos(a)),.94*s]
            face([p(.46,0),p(2.34,0),p(2.34,.42),p(.46,.23)],'#fff7ce')
            wire([p(0,0),p(2.39,0)],'#253b3a',max(1,s*h*.009),.2)
            wire([p(.45,.22),p(2.34,.42)],'#874531',s*1.4,.15)
            for(let n=0;n<9;n++)wire([p(.5+n*.23,0),p(.5+n*.23,.25+.023*n)],'#804e3c',.8,.1)
        }
        sphere(x,2.56*s,1.13*s,.17*s,'#b63018')
        paint()
    }
    c.restore()
    const colors=['#f14140','#ff901d','#fff0bb','#e62266','#ff5550','#ffcc38','#ab66af','#ffedf4']
    const pos=(i,f)=>van+(i-1.6)*(.04+f)*w*.19+pan*35*f*f
    for(let i=-18;i<20;i++){
        const color=colors[(i+24)%8]
        const points=[[pos(i,0),ground],[pos(i+1,0),ground],[pos(i+1,1),h],[pos(i,1),h]]
        poly(points,shade('#326647',color,bloom*.78), '#46714a')
    }
    for(let i=0;i<1550;i++){
        const f=(i/1550)**1.8,x=w*rand(),y=ground+f*(h-ground),r=(.7+f*f*min(8,w/125))*(.68+rand()*.7)
        const idx=floor((x-pos(0,f))/(pos(1,f)-pos(0,f)))
        const col=colors[(idx+32)%8],sway=sin(t*1.8+x*.012+f*7)*r*(.5+phase)
        const u=x+sway,v=y-r*(1+rand())
        if(f>.26){
            stroke([[x,y+r*2],[u,v]],'#35562a',r*.32)
            oval(x+r*.47,y+r*.6,r*.34,r*1.42,'#8ba331',.6)
        }
        const b=r*(.32+bloom*.8)
        oval(u,v,b,b*1.16,rand()<bloom?col:'#7f9d39',-sway*.04)
        oval(u-b*.46,v-b*.32,b*.41,b*.93,'#ffffaf85',-.3)
    }
    if(phase)for(let i=0;i<68;i++)oval((rand()*w+t*103)%w,ground+rand()*h*.36-h*.37*phase*abs(sin(i+t*.54)),4,2,colors[i%8],i+t)
}

// The rose window and its anamorphic projection use the same tessellation.
function cloister(g,azimuth){
    const {c,w,h,pan,lift,phase,t,sky,shade,glow,poly,stroke,oval,rand,gradient}=g
    const x=w*(.5+.1*pan),y=h*(.47+.045*lift),r=min(w*.298,h*.232)
    sky('#151432',shade('#ffae64','#77ccff'),'#371d33')
    const glass=['#ff527f','#19cfc9','#ffb642','#557bff','#ff8554','#95f6f1','#f9dc78','#ec54b8']
    function rose(cx,cy,radius,flatten,cast){
        c.save()
        c.translate(cx,cy);c.transform(1,0,cast?(azimuth-.5)*.88:0,flatten,0,0)
        if(cast)c.globalAlpha=.46
        else glow(0,0,radius*1.65,shade('#ffe084','#67cbff'))
        oval(0,0,radius*1.06,radius*1.06,'#261e3a')
        const p=(i,d)=>[cos(i*PI/16)*d*radius,sin(i*PI/16)*d*radius]
        for(let j=0;j<16;j++){
            const a=j*2
            const tile=(pts,k)=>poly(pts,glass[(j*2+k+floor(phase*2))%8],'#30203b')
            tile([p(a,.15),p(a+.9,.48),p(a,.73),p(a-.9,.48)],0)
            tile([p(a,.77),p(a+1,.51),p(a+2,.77),p(a+1,.91)],3)
            tile([p(a,.8),p(a+.89,.93),p(a+1,1),p(a-1,1),p(a-.89,.93)],6)
            tile([p(a,.17),p(a+1,.47),p(a+2,.17)],4)
            oval(...p(a,.48),radius*.043,radius*.043,'#fff6b6')
            stroke([p(a,.16),p(a+1,.5),p(a,.76),p(a-1,.5),p(a,.16)],'#ffdd92',1.25)
        }
        oval(0,0,.151*radius,.151*radius,'#ffcf61')
        glow(0,0,.29*radius,'#fffde9')
        c.restore()
    }
    const floorY=y+1.42*r
    poly([[0,floorY],[w,floorY],[w,h],[0,h]],gradient(0,floorY,0,h,'#a16b58','#372443','#150f24'))
    for(let i=-12;i<=12;i++)
        stroke([[x+i*12,floorY],[x+i*r*.66,h]],'#f8c89180',.84)
    for(let i=0;i<9;i++){
        const Y=floorY+(h-floorY)*(i/8)**2
        stroke([[0,Y],[w,Y]],'#361e30',1.2)
    }
    rose(x,y-.16*r,r,1,false)
    rose(x+(azimuth-.5)*w*.7,h*.866,1.4*r,.48,true)
    // Each successive rib is closer to the eye.
    for(let j=0;j<5;j++){
        const scale=(1+.21*j),cx=x-pan*j*w*.051,cy=y+r*.29+j*h*.01,rad=r*1.17*scale
        const base=floorY+h*.055*j
        const pt=(k,i)=>[cx+rad*k*cos(i*PI/32),cy-rad*k*sin(i*PI/32)]
        for(let i=0;i<32;i++){
            poly([pt(1,i),pt(1,i+1),pt(1.26,i+1),pt(1.26,i)],i%2?'#603952':'#432a4e','#1e1734')
            poly([pt(1.03,i),pt(1.03,i+1),pt(1.09,i+1),pt(1.09,i)],i%2?'#e8ad78':'#af7262')
            stroke([pt(1.14,i),pt(1.14,i+1)],'#ffcd89',1.7)
        }
        for(const sign of [-1,1]){
            const X=cx+sign*rad
            for(let i=0;i<6;i++){
                c.fillStyle=['#ffcd87','#a77468','#372138','#875063','#412745','#231733'][i]
                c.fillRect(X+sign*i*rad*.046,cy-1,sign*.047*rad,base-cy+1)
            }
            for(const Y of [cy,base-8]){
                c.fillStyle='#492443';c.fillRect(X-sign*5,Y,sign*.33*rad,9)
                stroke([[X-sign*6,Y],[X+sign*.26*rad,Y]],'#f1ab75',3)
            }
        }
    }
    c.save();c.globalCompositeOperation='lighter'
    for(let i=0;i<20;i++){
        const b=x+(rand()-.5)*1.4*r
        poly([[b,y-.55*r],[b+r*.2,y-.44*r],[b+(azimuth-.5)*w+33,h],[b+(azimuth-.5)*w-12,h]],glass[i%8]+'0e')
    }
    glow(x+r*(azimuth-.5)*1.72,y-r*.18,r*.91,shade('#fff5aa','#765eff').slice(0,7)+'66')
    for(let i=0;i<95;i++)oval(rand()*w,h*rand()+sin(i+t)*6,1,1,'#fff4ccae')
    c.restore()
}

function atlas(g,tilt){
    const {c,w,h,t,phase,pan,lift,glow,sky,stars,stroke,oval,rand,sun,gradient}=g
    const cx=w*(.57+pan*.126),cy=h*(.51+.15*lift),R=min(w*.405,h*.82)
    sky('#040d1e','#15183d','#060e21')
    stars(730)
    c.save()
    c.translate(cx,cy); c.rotate(-.27+pan*.24)
    c.globalCompositeOperation='lighter'
    const inclination=.12+tilt*1.06, s=sin(inclination), co=cos(inclination)
    const point=(v,a,d=0)=>{
        const z=v*sin(a)*co+d*s, scale=R/(1.22-z*.44)
        return [scale*v*cos(a),scale*(v*sin(a)*s-d*co)]
    }
    const track=(v,a=0)=>series(125,i=>point(v,a+i*tau/124))
    c.save()
    c.scale(1,.32+s*.56)
    glow(0,0,R*1.1,'#3732b093');glow(0,0,R*.68,'#761871c5')
    glow(0,0,R*.27,'#ff653889');c.restore()
    for(let i=0;i<3500;i++){
        const v=rand()**.92*1.11, a=v*5.3+i*2.0944+rand()*.76+t*.06
        const [x,y]=point(v,a,(rand()+rand()-1)*(1.11-v)*.22)
        const col=v<.27?'#ffcc8d':i%3?'#89baff':'#ff99cf'
        const k=rand()**5
        c.fillStyle=col;c.globalAlpha=.19+k*.51
        c.fillRect(x,y,.55+1.38*k,.56+1.22*k)
        if(i%37===0)glow(x,y,R*.12,col+'35')
    }
    c.globalAlpha=1
    for(let i=0;i<4;i++){
        const v=.36+i*.28,a=1.7+i*2.22+t*.055/(i+1)+phase*1.13
        stroke(track(v),'#adf4ff55',.9)
        const [x,y]=point(v,a)
        sun(x,y,3,'#fff4ce','#9ce9ff')
        stroke([[x-12,y],[x+12,y]],'#fff6ce',.8)
        stroke([[x,y-12],[x,y+12]],'#fff6ce',.8)
    }
    sun(0,0,R*.033,'#fffdf5','#ffcf70')
    glow(0,0,R*.085,'#ffd593')
    c.restore()
    // Depth wraps per particle so flight can continue indefinitely.
    if(phase){
        c.save();c.globalAlpha=phase
        for(let i=0;i<500;i++){
            const z=.064+(rand()+100-(t*.24)%1)%1
            const x=R*(rand()-.5)*1.67/z,y=R*(rand()-.5)/z
            stroke([[cx+x,cy+y],[cx+x*(1+.09/z),cy+y*(1+.09/z)]],i%2?'#c0f5ffb0':'#f4bbff99',.42/z)
        }
        c.restore()
    }
    // A ringed world cuts across the chart in the foreground.
    const x=w*(.79-.11*pan),y=h*(.27+.08*lift-.1*phase),r=.15*R
    c.save();c.translate(x,y);c.rotate(-.38+tilt*.21)
    const ring=(a,b,k,col)=>stroke(series(65,i=>[k*r*cos(a+(b-a)*i/64),k*r*.31*sin(a+(b-a)*i/64)]),col,1.8)
    for(let i=0;i<10;i++)ring(PI,tau,1.39+i*.073,i%4?'#99e4ff75':'#ffffff')
    glow(0,0,1.6*r,'#6ba9ee9a')
    const body=c.createRadialGradient(-.68*r,.5*r,0,-.65*r,.56*r,1.5*r)
    ;['#fffab5','#55baf8','#213f88','#0b1029','#060923','#193968'].forEach((col,i)=>body.addColorStop(i/5,col))
    oval(0,0,r,r,body)
    for(let i=0;i<10;i++)ring(0,PI,1.39+i*.073,i%4?'#99e4ff75':'#ffffff')
    c.restore()
}

function regatta(g,heat){
    const {w,h,c,t,pan,lift,phase,sky,sun,glow,rand,stroke,oval,poly,shade,gradient,tint}=g
    const S=min(w,h),ground=h*(.65-phase*.18+lift*.06)
    sky('#459ee4','#87e7f1','#eceead','#f68252')
    sun(w*(.31+pan*.08),ground-h*.205,S*.119,'#fff9bd','#ffc455d9')
    for(let j=0;j<6;j++){
        const a=series(85,i=>[(i-12)*w/60-pan*w*j*.028,ground+h*(j*.046+.081*sin(i*.24+j*3)+.028*cos(i*.5+j*2)+rand()*.03)])
        poly([...a,[2*w,h],[-w,h]],['#a0dcb0','#69c0a5','#418f93','#216674','#1f476c','#172851'][j])
    }
    for(let i=0;i<18;i++){
        const x=w*rand()+sin(t*.09+i)*w*.1, y=h*(rand()*.77+.07),r=S*(.012+rand()*.041)
        for(let j=-2;j<=2;j++)oval(x+r*j,y-r*.2,r*1.2,r*(1.15-rand()*.49-abs(j)*.29),'#fff3dd97')
        oval(x,y+r*.24,r*3.43,r*.46,'#fff9e9d5')
    }
    const balloons=[
        [.1,.21,.045,'#f46545','#ffe65c'],[.41,.28,.053,'#164ea1','#ffeeaf'],
        [.86,.22,.07,'#cf2248','#fff4b0'],[.88,.68,.085,'#aa4786','#fbae58'],
        [.24,.59,.114,'#009e9e','#ffde71'],[.585,.44,.198,'#da1251','#ffb637']
    ]
    for(const [k,[a,b,d,primary,second]] of balloons.entries()){
        const lead=k===5,flame=lead?heat:.38
        const x=w*a+S*(d*pan*.66+.021*sin(t*.43+k))
        const y=h*b+S*(.024*cos(t*.68+k)+.053*lift+(lead?(.46-heat)*.26-phase*.115:-phase*.14))
        const r=S*d*(1+phase*.1)
        // Project segmented fabric along a rounded envelope, with a
        // separate woven diamond band and basket suspended below.
        const P=(i,v)=>{
            const width=sin(PI*v)**.59*(1.26-v*.63)+v**4*.185
            return [x+r*width*sin(i*PI/10),y+r*(v*2.38-1+cos(i*PI/10)*.137*sin(PI*v))]
        }
        const quad=(l,u,m,n,col)=>poly([P(l,m),P(u,m),P(u,n),P(l,n)],col,col)
        for(let i=-5;i<5;i++){
            const col=(i+k)%2?primary:second
            for(let j=0;j<16;j++){
                const b=j/16
                quad(i,i+1,b,b+1/16,tint(j===9||j===11?'#ffedba':j===10?'#183662':col,1.15-.39*b-.064*i-.12*abs(i)/5))
            }
            poly([P(i,.66),P(i+.5,.562),P(i+1,.66),P(i+.5,.765)],i%2?second:primary,'#ffe8a6')
            stroke(series(17,j=>P(i,j/16)),'#fff7d667',.72)
        }
        for(const sign of [-1,1])stroke([[x+r*sign*.19,y+1.34*r],[x+r*sign*.136,y+1.72*r]],'#472441',1.16)
        c.fillStyle='#532136';c.fillRect(x-r*.17,y+r*1.68,.34*r,.23*r)
        c.fillStyle='#ffb059';c.fillRect(x-r*.2,y+r*1.68,.4*r,.039*r)
        if(flame>.01){
            glow(x,y+r*1.32,r*flame*1.52,'#ff9812ea')
            oval(x,y+r*1.46,r*.077,r*(.09+.33*flame+.023*cos(t*11)),'#fff891')
            glow(x,y+r*1.4,r*flame*.55,'#ffffca')
        }
    }
}

function grove(g,intensity){
    const {c,w,h,pan,lift,t,phase,sky,sun,rand,glow,stroke,poly,oval,gradient}=g
    const X=w*(.52+pan*.14),Y=h*(.54+lift*.11),S=min(h,w)
    sky('#122e42','#6ac8a8','#fde08d','#183837')
    sun(X,Y-h*.215,S*.073,'#fffcd6','#ffe39ce6')
    for(let j=0;j<5;j++){
        const col=['#61a496','#408c80','#22685e','#103d3e','#092529'][j]
        const edge=h*(.53+.098*j)
        poly([...series(52,i=>[(i-6)*w/40,edge-h*(.058*sin(i*.36+j*2)+rand()*.03)]),[2*w,h],[-w,h]],col)
        for(let i=-1;i<18;i++){
            const x=w*((i+.6*rand())/16+pan*.042*j)
            const r=(.007+rand()*.012)*S*(1+j*.64)
            const y=edge-h*rand()*.073
            if(abs(x-X)<w*(.066+.09*j))continue
            const slope=(x-w*.5)*.1+j*3*cos(i)
            poly([[x-2*r,y+5],[x-r,y-r*2],[x-r*.69+slope,-10],[x+r*.7+slope,-10],[x+r,y-r*2],[x+2.2*r,y+5]],col)
            for(let k=0;k<6;k++){
                const u=x+r*(rand()*1.62-.81)
                stroke([[u+slope,-10],[u,y-4]],'#031b282a',r*.13)
                const z=y-h*(.36+.51*rand()),v=x+slope*(1-z/y),sign=k%2?-1:1
                stroke([[v,z],[v+r*sign*3,z-r*1.6],[v+r*sign*4,z-r*3]],col,r*.39)
                for(let l=0;l<5;l++)oval(v+sign*r*(2+4*rand()),z-r*(2+rand()*2),r*(1+rand()),r*.98,col)
            }
        }
    }
    // A meandering brook with mirrored highlights in perspective.
    const at=(v,k)=>[X+h*(.19*sin(v*7+pan)*v+.31*v*k)-pan*v*S*.27,h*(.535+.56*v*v)]
    for(let i=0;i<42;i++){
        const a=i/42,b=a+1/42
        const color=gradient(0,h*.54,0,h,'#ffefa7','#51b5a1','#16474e','#07272c')
        poly([at(a,-1),at(b,-1),at(b,1),at(a,1)],color,color)
        for(let j=0;j<6;j++){
            const v=rand()*1.8-.9
            stroke([at(a,v),at(a,v+rand()*.19)],'#fff8b553',.57+.34*cos(t+i))
        }
    }
    for(let i=0;i<12;i++){
        const x=X+h*(rand()-.5)*.41
        poly([[x,0],[x+14,0],[x-.41*h,h],[x-.68*h,h]],'#fff6a20b')
    }
    for(let i=0;i<99;i++){
        const x=w*rand(),y=h*(1.042-.18*rand())
        if(abs(x-X)<w*.21)continue
        const r=S*(.06+.15*rand())
        for(let j=-3;j<4;j++)oval(x+r*j*.16,y-r*(.46-.07*abs(j)),r*.065,r*.57,i%2?'#081f25':'#174338',j*.31)
    }
    const px=X+pan*w*.16,py=Y+.074*h
    glow(px,py,S*(.1+intensity*.31),'#e2fe875c')
    for(let i=0;i<179;i++){
        const depth=rand(), angle=i*.24+t*.74,rad=S*(.065+.21*depth)
        const a=w*rand()+sin(i+t*.61)*20,b=h*(.14+rand()*.83)+cos(i+t*.88)*13
        const x=g.mix(a,px+rad*cos(angle),phase),y=g.mix(b,py+rad*sin(angle*2)*.72,phase)
        const r=(.25+depth*intensity*2.44)*(1+.38*sin(t*2+i))
        glow(x,y,8*r,'#e5ff5e99');oval(x,y,r,r,'#fffba8')
    }
    c.fillStyle=gradient(0,h*.57,0,h,'#051e2200','#051e22ea')
    c.fillRect(0,h*.57,w,h*.43)
}
