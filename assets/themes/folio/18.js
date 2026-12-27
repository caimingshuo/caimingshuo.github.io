import {random,clamp,mix,surface,gradient,fill,disc,halo,shape,ring,stamp,buttons} from '../nature/landscapes.js?v=103'
const {PI,sin,cos,min,max,sqrt,pow,exp,abs}=Math, tau=2*PI
const prev=k=>k==='ArrowLeft'||k==='ArrowUp'
const act=k=>k==='Enter'||k===' '
const ease=(g,x,y,s=6)=>g.still?y:mix(x,y,1-exp(-s*g.dt))
function button(g,text,fn){
    const b=document.createElement('button')
    b.type='button'
    b.textContent=text
    b.onclick=()=>{fn();g.invalidate()}
    g.tools.append(b)
    return b
}
function back(g,paint){
    const {w,h,d}=g, bg=surface(w,h,d)
    paint(bg,w,h)
    const r=random(234)
    for(let i=0;i<w*h*.024;i++)fill(bg,w*r(),h*r(),1,1,i%2?'#fff1dc23':'#01041818')
    return ()=>g.c.drawImage(bg.canvas,0,0,w,h)
}
const linear=(c,x,y,...colors)=>gradient(c.createLinearGradient(0,0,x,y),...colors)
function gem(c,x,y,r,colors=['#ffffe5','#a86916','#fee79b']){
    const paint=gradient(c.createRadialGradient(x-r*.34,y-r*.52,0,x,y,r),...colors)
    disc(c,x,y,r,paint)
}
function sparkle(c,x,y,r,color){
    c.save();c.translate(x,y)
    shape(c,[[0,-r],[-r*.13,-r*.16],[-r*.7,0],[-r*.13,r*.16],[0,r],[r*.13,r*.16],[r*.7,0],[r*.13,-r*.16]],color)
    c.restore()
}
function fern(g){
    const {pointer:p,c}=g
    let sky, weather=0,x=.155,y=.55,px=x,py=y,leaves,waiting,manual=false
    const select=buttons(g.tools,['Dew','Shower','Sunlight'],'Conservatory weather',change)
    function change(i){select(weather=i);g.invalidate()}
    change(0)
    return {
        label:'Drag the dewdrop over a fern to magnify its leaves. Press Enter to change the weather.',
        repaint:'pigment.rgb *= vec3(.72,1.06,1.08);',
        deform:'float f=(p.y+1.)*.5;p.z+=.36*f*f*sin(4.*cycle+p.x);p.x+=.2*f*f*cos(cycle);',
        resize(){
            sky=back(g,(b,w,h)=>{
                const r=random(27),wide=w>960
                fill(b,0,0,w,h,gradient(b.createRadialGradient(.5*w,.46*h,10,.5*w,.46*h,.68*max(w,h)),'#fffef0','#eef4d6','#98bc8c','#286655'))
                for(let i=0;i<200;i++){
                    const x=w*r(),y=h*r()
                    disc(b,x,y,3+r()**3*28,'#fffed930')
                }
                for(let i=-5;i<=5;i++)if(i)shape(b,[[w/2+i*w*.078,0],[w/2+i*w*.16,h]],'','#39773d25',3)
                for(let i=0;i<3;i++){
                    b.beginPath()
                    b.ellipse(w/2,h*.65,w*(.313+i*.035),h*(.598+i*.028),0,0,tau)
                    b.strokeStyle='#496e3e66';b.lineWidth=i===1?2:.7;b.stroke()
                }
                halo(b,w/2,h*.51,(wide?.355:.59)*w,'#fffefa')
            })
            leaves=null
        },
        draw(){
            const {w,h,t,model,d}=g,wide=w>960
            sky()
            if(!leaves||waiting){
                const layer=surface(w,h,d),f=model(.18,-.22,.05,.4)
                waiting=!f
                if(f){
                    const side=wide?min(h,w*.52):min(w*.72,h*.46)
                    for(let s of [-1,1]){
                        layer.save()
                        if(s===1){layer.translate(w,0);layer.scale(-1,1)}
                        for(const [u,v,a,sz,o] of [[.03,.22,1.7,.95,.29],[.11,.45,-.08,1.14,.48],[.14,.97,.91,.83,.77],[.07,.72,-.44,1.24,1],[.09,.1,2.85,.82,1],[.08,.94,.35,1.02,1]]){
                            stamp(layer,f,wide?u*w:((v>.12&&v<.9)?-.075:.053)*w,v*h,sz*side,a+(s===1?.16:0),o)
                        }
                        layer.restore()
                    }
                    if(!wide)stamp(layer,f,w*.39,-.03*h,w*.7,1.05)
                }
                leaves=layer.canvas
            }
            c.drawImage(leaves,0,0,w,h)
            if(weather===2)halo(c,w*.22,h*.06,min(h,w)*.55,'#ffef8ccc')
            if(weather===1){
                const r=random(7)
                for(let i=0;i<132;i++){const u=r()*w,v=(r()+t*.84)%1*h;shape(c,[[u,v],[u-4,v+19]],'','#ffffffae',1.4)}
            }
            if(!wide){
                fill(c,0,0,w,h,gradient(c.createLinearGradient(0,0,w,0),'#ffffea00','#fbffebdd','#fcffedee','#fbffebdd','#ffffea00'))
            }
            function drop(x,y,r,glass){
                c.save()
                if(glass){
                    c.beginPath();c.arc(x,y,r,0,tau);c.clip()
                    c.translate(x,y);c.scale(1.75,1.75)
                    c.drawImage(leaves,-x,-y,w,h)
                    c.restore();c.save()
                }
                c.shadowColor='#042f32a6';c.shadowBlur=r*.2;c.shadowOffsetY=.19*r
                gem(c,x,y,r,['#ffffffad','#9ddbb420','#24463c39','#d6ffdc9a'])
                c.shadowBlur=0;c.shadowOffsetY=0
                ring(c,x,y,r,'#ffffe8cd',max(1,r*.025))
                disc(c,x-.35*r,y-.62*r,r*.24,'#fffff6db',r*.087,-.52)
                disc(c,x+.34*r,y+.68*r,r*.13,'#fff')
                c.restore()
            }
            const r=random(67)
            for(let i=0;i<(weather===1?100:35);i++){
                const u=(wide?.19:.09)*r()**2,v=(r()+t*(weather===1?.11:0))%1
                drop(w*(i%2?u:1-u),h*v,1.7+r()**3*9)
            }
            x=ease(g,x,px,15);y=ease(g,y,py,15)
            drop(w*x,h*(wide||manual?y:.08),min(57,w*.068),true)
        },
        down(){px=p.x;py=p.y;manual=true},
        move(){if(p.pressed){px=p.x;py=p.y}},
        key(k){
            if(!manual&&g.w<=960&&!act(k)){manual=true;py=.08}
            if(k==='Home'){px=.155;py=.55;manual=false;change(0)}
            else if(act(k))change((weather+1)%3)
            else if(k==='ArrowLeft'||k==='ArrowRight')px=clamp(px+(prev(k)?-.06:.06))
            else py=clamp(py+(prev(k)?-.06:.06))
        }
    }
}
// Broad folded leaves and a rosette of trumpet petals
function leaf(c,x,y,l,a,b,tip,width=.22){
    c.save();c.translate(x,y);c.rotate(a)
    const w=l*width
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-l*.26,-w*1.5,-l*.75,0,-l)
    c.bezierCurveTo(w*1.4,-l*.64,w,-l*.25,0,0)
    c.fillStyle=linear(c,0,-l,b,tip);c.fill()
    c.clip();shape(c,[[0,0],[0,-l],[w,-l],[w,0]],'#05254430')
    for(let i=0;i<13;i++)shape(c,[[0,-l*i/13],[w,-l*i/13-w]],'','#ffefa538',.8)
    c.restore()
}
function bloom(c,x,y,s,r){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,s)
    for(let i=0;i<10;i++)leaf(c,0,0,54+16*sin(i*4),tau*i/10,'#970437',i%2?'#ff8145':'#ff3853',.32)
    for(let i=0;i<6;i++)leaf(c,0,0,32+8*sin(i*4),tau*i/6,'#b10c52','#ffb321',.29)
    gem(c,0,0,10)
    for(let i=0;i<15;i++)disc(c,sin(2.4*i)*sqrt(i)*3,cos(2.4*i)*sqrt(i)*3,1.7,'#ffef87')
    c.restore()
}
function hummer(g){
    const {c,pointer:p}=g
    let sky,route,dist,x,y,flight=0
    function reset(){
        route=Array.from({length:110},(_,i)=>[.71-i*.005,.52-.13*sin(i*.072)])
        x=route[0][0];y=route[0][1];dist=0;flight=0
    }
    const replay=button(g,'Fly the trail',()=>{if(flight===1&&!g.still)dist=0;flight=1;if(g.still)dist=(dist+.31)%1})
    button(g,'Reset',()=>{reset();replay.textContent='Fly the trail'})
    function add(){
        route.push([p.x,p.y])
        if(route.length>400)route.shift()
        x=p.x;y=p.y
    }
    reset()
    return {
        label:'Drag to draw a flight path. Press Enter to fly it again.',
        repaint:'if(part!=0.)pigment.rgb+=vec3(.03,.12,.28)*smoothstep(.05,.86,p.y);',
        deform:'if(part!=0.){mat2 r=rot(part*(.39+.61*sin(26.*cycle)));p.yz=r*p.yz;n.yz=r*n.yz;}',
        resize(){
            sky=back(g,(b,w,h)=>{
                const r=random(48),unit=min(w,h)
                fill(b,0,0,w,h,linear(b,0,h,'#ffd1af','#ffdf9e','#ff946f','#692d56'))
                disc(b,w*.628,h*.47,unit*.32,'#fff8b4')
                for(let i=1;i<5;i++)ring(b,w*.628,h*.47,unit*(.32+.018*i),'#fffcd788',1)
                for(let j=0;j<4;j++){
                    const pts=[[0,h]]
                    for(let i=0;i<=400;i++){
                        const u=i/400
                        pts.push([u*w,h*(.55+j*.108+.102*sin(u*8+j*.75)+.047*sin(u*23+j*3)+.015*sin(u*70+j)+r()*.01)])
                    }
                    shape(b,[...pts,[w,h]],['#f88971','#af4960','#69305a','#2c2247'][j])
                }
                for(let i=0;i<65;i++)disc(b,r()*w,.35*h+r()*.5*h,r()**3*6+1,'#ffed9b74')
                for(let i=0;i<44;i++){
                    const u=r()
                    leaf(b,u*w,h*1.05,(.09+r()*.28+abs(u-.45)**2*.66)*unit,r()*1.9-.93,'#261839',i%3?'#125764':'#1e3956')
                }
                for(let i=0;i<7;i++)bloom(b,[.04,.14,.26,.75,.9,.984,.975][i]*w,h*[.68,.8,.96,.97,.82,.9,.53][i],unit*(i%3+.95)*.00125,i*2)
            })
        },
        down(){route=[];flight=0;dist=0;add()},
        move(){if(p.pressed)add()},
        up(){if(route.length<2)route.push([clamp(x-.16),clamp(y+.07)]);flight=1;if(g.still)dist=1;replay.textContent='Replay flight'},
        key(k){
            if(k==='Home')reset()
            else if(act(k))replay.click()
            else {x=clamp(x+((k==='ArrowRight')-(k==='ArrowLeft'))*.08);y=clamp(y+((k==='ArrowDown')-(k==='ArrowUp'))*.08);flight=0;route.push([x,y])}
        },
        draw(){
            const {w,h,t}=g,sz=min(h*.69,w*.58)
            sky()
            c.setLineDash([2,8]);c.lineCap='round'
            shape(c,route.map(([u,v])=>[u*w,v*h]),'','#942844ae',2)
            c.setLineDash([])
            if(flight){
                dist=min(1,dist+g.dt*.25)
                const k=(route.length-1)*dist,j=Math.floor(k),a=route[j],b=route[min(route.length-1,j+1)]
                x=mix(a[0],b[0],k-j);y=mix(a[1],b[1],k-j)
                if(dist>=1){flight=0;dist=0;replay.textContent='Replay flight'}
            }
            const u=x*w,v=y*h+sin(t*3)*6
            for(let i=0;i<20;i++){
                const a=(i/20+t*.62)%1
                sparkle(c,u+a*sz*.7,v+sz*(.12*sin(38*i+a)+a*.23),6*(1-a),'#fff8c9')
            }
            c.shadowColor='#70142e66';c.shadowBlur=16;c.shadowOffsetY=9
            stamp(c,g.model(sin(t*2)*.17,.1,.09,t),u,v,sz,-.23+.04*cos(t*3))
        }
    }
}
function fungi(g){
    const {c,pointer:p}=g
    let forest,tx=0,rotation=0,burst=-1,ox=.3,oy=.43,blue=false,px,moved
    const light=button(g,'Moonlight',()=>{blue=!blue;light.textContent=blue?'Ember light':'Moonlight'})
    function scatter(x,y){ox=x;oy=y;burst=g.t}
    button(g,'Release spores',()=>scatter(g.w>960?.27:.5,.38))
    return {
        label:'Tap to release a glowing cloud of spores. Drag to turn the mushrooms.',
        filter:()=>blue?'hue-rotate(186deg)':'none',
        repaint:`if (part>0.) {
            float cap=1.-smoothstep(.1,.67,ink.g);
            pigment.rgb=mix(vec3(.99,.74,.42),vec3(.94,.26,.08),cap)*vec3(1.,.9,.85);
            if (ink.g>.94) pigment.rgb=vec3(1.,.97,.78);
            pigment.rgb=mix(pigment.rgb,pigment.bgr*vec3(.52,1.8,1.23),palette.x);
            pigment.a=-.52;
        }else{pigment.rgb=ink.rgb*vec3(.18,.43,.95);}`,
        deform:'if (part>0.) {p.x+=.05*(p.y+.65)*sin(1.2*cycle+part);p.y+=.07*part*k;}',
        resize(){
            forest=back(g,(b,w,h)=>{
                const r=random(123),u=w>960?.27:.5
                fill(b,0,0,w,h,'#07162a')
                halo(b,u*w,h*.39,min(w,h)*.75,'#197282')
                for(let i=0;i<74;i++){
                    const x=r()*w,l=r()**2*(.04*h)+2,y=h*(.69+.15*r()),z=x+h*(.12-r()*.24)
                    shape(b,[[x-l,y],[z-l*.8,0],[z+l*.6,0],[x+l,y]],i%3?'#06112b49':'#67c89d0c')
                    for(let j=0;j<22;j++)disc(b,z+(r()-.5)*l*5,r()**2*h*.24,l*r()+1,'#0615264d')
                }
                for(let i=0;i<9;i++){
                    const x=w*r()
                    shape(b,[[x,0],[x+.06*w,0],[x-.16*w,h],[x-w*.33,h]],'',null)
                    b.fillStyle=linear(b,0,h,'#69ded921','#4875fd00');b.fill()
                }
                for(let i=0;i<290;i++){
                    const x=r()*w,y=h*(.78+.038*sin(x*.018)+r()*.24)
                    disc(b,x,y,r()**3*h*.13+2,'#06162d')
                    leaf(b,x,y,r()**2*h*.16,(r()-.5)*2,'#04172e',i%3?'#135260':'#144367')
                }
                if(w>960)fill(b,0,0,w,h,gradient(b.createLinearGradient(w*.36,0,w*.98,0),'#07162a00','#07162add','#07162af7'))
                for(let i=0;i<76;i++){
                    const x=w*r(),y=h*r()
                    if(w>960&&x>w*.48)continue
                    halo(b,x,y,7+17*r(),'#6df9dd33');disc(b,x,y,r()*2,'#d1eff1bd')
                }
            })
        },
        down(){px=p.x;moved=false},
        move(){if(p.pressed){tx+=(p.x-px)*8;moved=moved||abs(p.x-px)>.002;px=p.x}},
        up(){if(!moved)scatter(p.x,p.y)},
        key(k){if(k==='Home'){tx=0;burst=-1;if(blue)light.click()}else if(act(k))scatter(g.w>960?.27:.5,.37);else tx+=prev(k)?-.33:.33},
        draw(){
            const {w,h,t}=g,u=w>960?.27:.5,s=min(h*.83,w*(w>960?.475:.83)),a=u*w,b=h*.45,col=blue?'#56edff':'#ff9845'
            forest()
            rotation=ease(g,rotation,tx,10)
            halo(c,a,b,s*.63,col+'66')
            const f=g.model(rotation+.12*sin(t*.46),-.21,.08,t,[+blue,0,0])
            stamp(c,f,a,b,s,g.host.classList.contains('is-static')?.18*sin(rotation):0)
            const grass=random(484)
            for(let i=0;i<51;i++){
                const u=grass()-.5
                leaf(c,a+u*s*1.1,b+s*(.446-.047*abs(2*u)),s*(.05+grass()*.111),grass()*1.9-.95,'#07162a',i%3?'#145260':'#154a44')
            }
            c.globalCompositeOperation='lighter'
            halo(c,a-s*.08,b-s*.044,s*.34,col+'64')
            const r=random(204)
            for(let i=0;i<95;i++){
                const l=(r()+t*.09)%1,x=a+(r()-.5)*s*1.25+sin(i+t)*s*.034,y=h*(.85-l*.84)
                const radius=r()**2*2.4+.7
                c.globalAlpha=sin(PI*l)
                halo(c,x,y,radius*5,col+'98')
                disc(c,x,y,radius,'#fffac6')
            }
            if(burst>=0){
                let q=g.still?.47:(t-burst)*.37
                if(q>=1)burst=-1
                else for(let i=0;i<160;i++){
                    const z=cos(i*4.1),d=s*sqrt(q)*r()*.53,x=ox*w+d*sin(i*2.4),y=oy*h+d*cos(i*2.4)-q*h*.17
                    c.globalAlpha=1-q
                    halo(c,x,y,10+6*z,col+'bb');disc(c,x,y,2.2+z,'#fffede')
                }
            }
        }
    }
}
function coral(g){
    const {c,pointer:p}=g
    let plate,tx=0,turn=0,px,moved=false,age=1,growth=1,auto=false
    const sprout=button(g,'Regrow',()=>{
        if(g.still)age=age>.85?.41:1
        else {auto=true;age=growth=0}
        sprout.textContent=age===1||auto?'Regrow':'Grow'
    })
    const slider=document.createElement('input')
    slider.type='range';slider.min=0;slider.max=100;slider.value=100;slider.setAttribute('aria-label','Coral growth')
    slider.oninput=()=>{age=slider.value/100;auto=false;sprout.textContent=age>.85?'Regrow':'Grow';g.invalidate()}
    g.tools.append(slider)
    return {
        label:'Scrub growth with the slider. Drag the reef to turn it, or tap to regrow.',
        repaint:'pigment.rgb=mix(vec3(.48,.025,.15),vec3(1.,.36,.18),smoothstep(-.66,.76,point.y));',
        deform:`float u=(p.y+.82);
            float a=smoothstep(-.1,1.3,u);float growth=.1+.9*palette.x;
            p.x*=growth;p.z*=growth;p.y=(min(u,2.15*growth)+u*.16*growth)*.86-.82;
            p.z+=.16*a*sin(6.*p.x+cycle)*growth;`,
        resize(){
            plate=back(g,(b,w,h)=>{
                const s=min(w,h-50),x=w/2,y=(h-45)/2
                fill(b,0,0,w,h,'#fff9f4')
                disc(b,x,y,s*.462,linear(b,0,h,'#fefaf4','#ffb6a1','#fff1d6'))
                for(const a of [.405,.46,.47])ring(b,x,y,s*a,'#a4301955',.7)
                const r=random(716)
                for(let i=0;i<500;i++){
                    const t=tau*r(),v=s*.46*sqrt(r())
                    disc(b,x+v*sin(t),y+v*cos(t),r()*1.4,'#fff9dcbd')
                }
                for(let i=0;i<120;i++){
                    const a=i*PI/60
                    shape(b,[.474,i%10?.481:.494].map(d=>[x+cos(a)*d*s,y+sin(a)*d*s]),'','#85210c99',.7)
                }
            })
        },
        down(){px=p.x;moved=false},
        move(){if(p.pressed){moved=moved||abs(p.x-px)>.002;tx+=(p.x-px)*6;px=p.x}},
        up(){if(!moved)sprout.click()},
        key(k){
            if(k==='Home'){age=1;tx=0;auto=false}
            else if(act(k))sprout.click()
            else if(k==='ArrowUp'||k==='ArrowDown'){age=clamp(age+(prev(k)?.1:-.1));auto=false}
            else tx+=prev(k)?-.23:.23
        },
        draw(){
            const {w,h,t}=g,x=w/2,y=(h-45)/2,s=min(w,h-50)
            if(auto){age=g.still?1:min(1,age+g.dt*.34);if(age===1)auto=false}
            slider.value=Math.round(age*100)
            turn=ease(g,turn,tx,10);growth=ease(g,growth,age,15)
            plate()
            const fallback=g.host.classList.contains('is-static')
            const f=g.model(turn+.22*sin(.51*t),.07,.01,t,[growth,0,0])
            c.save();c.translate(x,y+s*.32);c.scale(fallback?(.4+.6*growth)*(.2+.8*abs(cos(turn))):1,fallback?.4+.6*growth:1)
            for(const a of [-1,1])stamp(c,f,a*s*.088,-s*.144,s*.53,a*.5,.68)
            c.shadowColor='#7a07163a';c.shadowBlur=4;c.shadowOffsetY=4
            stamp(c,f,0,-s*.32,s*1.02)
            c.shadowBlur=0;c.shadowOffsetY=0
            const pearl=['#fff','#fcebc1','#d77e68','#ffedcd']
            for(let i=0;i<39;i++){
                const d=s*.0024*sqrt(i)*5,angle=i*2.4
                gem(c,d*cos(angle),s*(-.049+i*.0009)+d*.42*sin(angle),s*(.014+.006*cos(angle)),pearl)
            }
            c.restore()
            for(let i=0;i<19;i++){
                const v=(i*.483+t*.026)%1,d=s*(.2+.19*sin(i*74)),u=sin(i*13.7907+t*.3)*d
                const r=s*(.004+.011*(sin(i*.55)+1))
                gem(c,x+u,y+s*(.33-v*.66),r,['#fff','#ffe3bc','#cc7060','#ffffeb'])
            }
        }
    }
}
function beetle(g){
    const {c,pointer:p}=g
    let casework,material=0,open=true,k=1,tx=0,ty=0,turn=0,pitch=0,moved=false,px
    const palette=['#16e5bc','#e16fff','#ff9345']
    function metal(i){material=i;select(i);g.invalidate()}
    const select=buttons(g.tools,['Jade','Opal','Amber'],'Change beetle inlay',metal)
    const flap=button(g,'Fold wings',()=>{open=!open;flap.textContent=open?'Fold wings':'Spread wings'})
    metal(0)
    return {
        label:'Tap the jewel to unfold its wings. Drag for a different reflection.',
        repaint:`if(part!=0. && ink.g>ink.r) {
            float mark=sin(22.*point.y+6.*cos(8.*point.x))+cos(28.*point.x+1.5*sin(17.*point.y));
            pigment.rgb=mix(palette*(.44+.53*ink.g+.25*abs(n.x)),vec3(1.,.74,.24),smoothstep(1.14,1.28,mark));pigment.a=.91;
        }`,
        deform:'if(part!=0.){mat2 w=rot(part*k*.91);p.xy=w*(p.xy-vec2(.0,.23))+vec2(.0,.23);n.xy=w*n.xy;p.z+=.14*k;}',
        filter:()=>['none','hue-rotate(135deg)','hue-rotate(-105deg)'][material],
        resize(){
            casework=back(g,(b,w,h)=>{
                const s=min(h*.83,w*.86),x=w/2,y=(h-48)*.5
                fill(b,0,0,w,h,linear(b,0,h,'#111733','#1b3165','#0b1126'))
                halo(b,x,y,s*.71,'#5c89cf')
                const brass=linear(b,0,h,'#9a7335','#fce895','#ba8b39','#fcdf97','#a07b41')
                for(let i=0;i<72;i++){
                    const a=i*PI/36
                    shape(b,[.465,1.92].map(d=>[x+cos(a)*s*d,y+sin(a)*s*d]),'','#ccacf52b',.8)
                }
                for(let d of [.364,.448,.459,.486])ring(b,x,y,s*d,brass,1)
                for(let i=0;i<96;i++){
                    const a=tau*i/96
                    gem(b,x+cos(a)*s*.472,y+sin(a)*s*.472,(i%4===0?.007:.003)*s)
                }
                for(let side of [-1,1]){
                    b.save();b.translate(x,y);b.scale(side,1)
                    for(let j=0;j<11;j++){
                        const v=j/10,dx=min(w*.485,s*1.58)*(1-(w<s*1.7?.25:.48)*v)
                        const poly=[[.24*s,0],[dx,s*(v*.72-.31)],[dx-s*.065,s*(v*.72-.241)],[s*.22,s*.055]]
                        shape(b,poly,['#17527b','#0c798a','#102850'][j%3],brass,1.4)
                        const t=.65
                        shape(b,[1,2].map(i=>poly[i].map((n,j)=>mix(poly[0][j],n,t))),'',brass,3)
                    }
                    b.restore()
                }
                disc(b,x,y,.345*s,'#091426');ring(b,x,y,.346*s,brass,4)
                for(const a of [-1,1])gem(b,x+a*s*.354,y,.024*s)
            })
        },
        down(){px=p.x;moved=false},
        move(){if(p.pressed){moved=moved||abs(p.x-px)>.002;tx+=(p.x-px)*6;ty=(p.y-.5)*2;px=p.x}},
        up(){if(!moved)flap.click()},
        key(key){
            if(key==='Home'){tx=ty=0;metal(0);if(!open)flap.click()}
            else if(act(key))flap.click()
            else if(key==='ArrowUp'||key==='ArrowDown')metal((material+(prev(key)?2:1))%3)
            else tx+=prev(key)?-.2:.2
        },
        draw(){
            const {w,h,t}=g,s=min(h*.83,w*.86),x=w/2,y=(h-48)*.5
            casework()
            turn=ease(g,turn,tx,10);pitch=ease(g,pitch,ty)
            k=ease(g,k,+open,7)
            halo(c,x,y,s*.43,palette[material]+'70')
            for(let side of [-1,1]){
                c.save()
                c.translate(x,y-.07*s);c.scale(side*(.18+.82*abs(cos(turn))),1)
                c.rotate((1-k)*.86)
                for(let j=0;j<11;j++){
                    const a=(.36+j*.081)*k
                    const xy=(d,u)=>[sin(u)*d*s,cos(u)*d*s]
                    const r=.43-.13*(j/11)**2
                    shape(c,[[0,0],xy(r,a),xy(r-.01,a+.077*k)],palette[material]+'48','#ffe99a99',.65)
                }
                c.restore()
            }
            const rgb=[[.04,.94,.62],[.72,.19,1],[1,.46,.075]][material]
            c.shadowColor='#020422';c.shadowOffsetY=7;c.shadowBlur=10
            stamp(c,g.model(turn+.12*sin(t),pitch,k,t,rgb),x,y,s*1.035,-.21+(g.host.classList.contains('is-static')?.12*sin(turn):0))
            for(let i=0;i<12;i++){
                const a=tau*i/12
                sparkle(c,x+cos(a)*s*.47,y+sin(a)*s*.47,s*(.017+.014*sin(i*9+t*2)),'#fff4bc')
            }
        }
    }
}
export function mount(host,spec,start){
    start({view:({fern,hummer,fungi,coral,beetle})[spec.id.slice(4)]})
}
