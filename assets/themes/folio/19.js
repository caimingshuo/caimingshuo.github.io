// Project into Canvas so the five studies also work on machines without a GPU.
const {PI,cos,sin,min,max,abs,hypot,sqrt}=Math, tau=2*PI
const clamp=(x,a=0,b=1)=>max(a,min(b,x))
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n))
function ramp(g,colors){
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
}
const gradient=(c,x,y,u,v,...colors)=>ramp(c.createLinearGradient(x,y,u,v),colors)
function glow(c,x,y,r,...colors){
    c.fillStyle=ramp(c.createRadialGradient(x,y,0,x,y,r),colors)
    c.fillRect(x-r,y-r,2*r,2*r)
}
function oval(c,x,y,r,s,color,angle=0,stroke=0){
    c.beginPath()
    c.ellipse(x,y,r,s,angle,0,tau)
    if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}
    else{c.fillStyle=color;c.fill()}
}
function path(c,points,color,width=0){
    c.beginPath()
    for (const [x,y] of points)c.lineTo(x,y)
    if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
    else{c.fillStyle=color;c.fill()}
}
function layer(w,h,paint){
    const image=document.createElement('canvas')
    image.width=Math.round(w);image.height=Math.round(h)
    paint(image.getContext('2d'))
    return image
}
function sparkle(c,x,y,r){
    path(c,[[x-r,y],[x-r*.14,y-r*.14],[x,y-r*1.64],[x+r*.14,y-r*.14],
        [x+r,y],[x+r*.14,y+r*.14],[x,y+r*1.64],[x-r*.14,y+r*.14]],'#fffde6')
}
const studies={
    feather:['Peacock plumage. Drag to turn the two fans.', 'Curl plumes','Unfurl'],
    prism:['Amethyst cavern. Drag across the facets to change the lighting.', 'Grow crystals','Recede'],
    ginkgo:['Autumn vortex. Trace the wind with a finger.', 'Scatter leaves','Gather leaves'],
    reef:['Reef fish. Drag to guide the shoal.', 'Swim in a ring','Swim in a wave'],
    bonsai:['Kumquat bonsai. Drag the planter to turn it.', 'Pick fruit','Water tree']
}
export function mount(host,spec){
    const id=spec.id.slice(4),[label,...actions]=studies[id]
    const canvas=document.createElement('canvas'),bar=document.createElement('div')
    host.setAttribute('aria-label',label)
    canvas.setAttribute('aria-label',label+' Use arrow keys to steer, Enter to switch, Home to reset.')
    canvas.tabIndex=0
    bar.className='field-actions'
    const button=document.createElement('button'),hint=document.createElement('span')
    hint.textContent=({feather:'Drag to turn',prism:'Drag the light',ginkgo:'Trace the wind',reef:'Drag to guide',bonsai:'Drag to turn'})[id]
    button.type='button';button.textContent=actions[0]
    bar.append(hint,button);host.append(canvas,bar)
    const c=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)')
    const events=new AbortController()
    const on=(node,event,fn)=>node.addEventListener(event,fn,{signal:events.signal})
    const draw=({feather:plumes,prism:crystals,ginkgo:leaves,reef:lagoon,bonsai:orchard})[id]()
    let w,h,d,raf,visible=true,then=0,clock=0,drag=null,x=.5,y=.5,spin=0,goal=0,mode=0,state=0
    function schedule(){
        if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick)
    }
    function tick(now){
        raf=0
        if(!visible||!w||!h)return
        const reduced=motion.matches
        if(!reduced&&now-then<32){schedule();return}
        const dt=min(.068,(now-then)*.001)
        then=now
        if(!reduced)clock+=dt
        const ease=reduced?1:1-Math.exp(-8*dt)
        spin+=(goal-spin)*ease
        state+=(mode-state)*(reduced?1:1-Math.exp(-3.8*dt))
        c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
        c.save()
        draw(c,w,h,clock,spin,state,x,y,mode)
        c.restore()
        if(!reduced&&(id!=='bonsai'||abs(mode-state)+abs(goal-spin)>.001))schedule()
    }
    function refresh(){
        w=host.clientWidth;h=host.clientHeight;d=min(2,devicePixelRatio,1900/max(w,h,1))
        canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
        schedule()
    }
    const resize=new ResizeObserver(refresh)
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()})
    resize.observe(host);observer.observe(host)
    function toggle(){mode=1-mode;button.textContent=actions[mode];schedule()}
    function point(e){
        const bounds=canvas.getBoundingClientRect()
        x=clamp((e.clientX-bounds.x)/w);y=clamp((e.clientY-bounds.y)/h)
    }
    on(button,'click',toggle)
    on(canvas,'pointerdown',e=>{
        if(e.button!==0||!e.isPrimary)return
        canvas.setPointerCapture(e.pointerId);point(e)
        drag=[x,y,goal];schedule()
    })
    on(canvas,'pointermove',e=>{
        if(!e.isPrimary||!drag)return
        point(e);goal=drag[2]+(x-drag[0])*tau+(y-drag[1])*.9;schedule()
    })
    on(canvas,'pointerup',e=>{
        if(!drag||!e.isPrimary)return
        if(hypot((drag[0]-x)*w,(drag[1]-y)*h)<5)toggle()
        drag=null
    })
    on(canvas,'lostpointercapture',()=>{drag=null})
    on(canvas,'keydown',e=>{
        if(e.metaKey||e.altKey||e.ctrlKey)return
        if(e.key===' '||e.key==='Enter'){if(!e.repeat)toggle()}
        else if(e.key==='Home'){mode=0;button.textContent=actions[0];x=y=.5;goal=0}
        else if(e.key.startsWith('Arrow')){
            const dx=+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),dy=+(e.key==='ArrowDown')-(e.key==='ArrowUp')
            x=clamp(x+dx*.09);y=clamp(y+dy*.09);goal+=(dx+dy)*.29
        }else return
        e.stopPropagation();e.preventDefault();schedule()
    })
    on(motion,'change',schedule);on(document,'visibilitychange',schedule);refresh()
    return ()=>{visible=false;events.abort();resize.disconnect();observer.disconnect();cancelAnimationFrame(raf)}
}

// A single hand-combed barb texture. The vanes are billboards attached to two
// counter-rotating helices, each with its own radius, pitch and iridescence.
function plumes(){
    const rnd=random(42)
    const vanes=list(4,j=>layer(250,620,c=>{
        c.translate(125,607)
        const hue=[155,174,191,136][j]
        for(const side of [-1,1]){
            c.save();c.scale(side,1)
            for(let k=0;k<202;k++){
                const u=k/202,l=u*414,spread=sin(u*2.7+.08)**.8
                const a=(74+23*rnd())*spread,b=90+u*90+rnd()*25
                c.beginPath();c.moveTo(0,-l)
                c.bezierCurveTo(a*.23,-l-42,a*1.54,-l-b*.75,a*(1-u**5),-l-b)
                const light=22+26*rnd()
                c.strokeStyle=gradient(c,0,-l,a,-l-b,
                    'hsl('+hue+' 85% 13%)','hsl('+(hue-18)+' 74% '+light+'%)',
                    'hsl('+(hue+5)+' 86% '+(light+17)+'% / .64)','#b9e7820a')
                c.lineWidth=.75+rnd()*3.5;c.stroke()
            }
            c.restore()
        }
        path(c,[[-4,0],[1,-497],[4,0]],'#d2b265')
        for(const [rx,ry,col] of [[78,109,'#0b5941'],[70,97,'#b3d535'],[65,92,'#eb9a39'],[54,76,'#027977'],[51,72,'#18dfcf'],[40,54,'#0661ae'],[34,45,'#061953'],[28,38,'#061539']]){
            oval(c,0,-477,rx,ry,gradient(c,-rx,-480,rx,-480,'#0c212c',col,col,rx>52?'#f2dc69':'#075492'))
        }
        for(let i=0;i<76;i++)oval(c,0,-477,44+rnd()*30,55+rnd()*44,'#fff8ab37',0,.52)
        oval(c,9,-488,23,27,'#030f29')
        oval(c,-11,-509,7,3,'#9cffffaa',-.48)
    }))
    return (c,w,h,t,spin,s)=>{
        const small=w<=900,cy=small?h*.5:h*.51
        const r=small?min(w*.62,h*.95):min(w*.237,h*.58)
        const offset=small?w*.5:w*.521
        for(const side of [-1,1]){
            c.save()
            c.translate(w*.5+side*offset,cy)
            if(small)c.rotate(side*PI/2)
            else if(side===1)c.rotate(PI)
            glow(c,0,0,r*1.55,'#015f55','#00625a00')
            for(let j=0;j<4;j++){
                const radius=r*(.96-j*.188)
                oval(c,0,0,radius,radius,'#dbbd6955',0,1)
                const n=29-j*4
                const group=list(n,i=>{
                    const a=tau*i/n+spin*.48+t*.021+.25*j
                    const z=.17*sin(a*3+t*.22+j*1.2+spin)
                    return [a,z]
                }).sort((a,b)=>a[1]-b[1])
                for(const [a,z] of group){
                    const scale=(1+z*.35)*radius
                    c.save();c.rotate(a)
                    c.translate(0,-radius*(.37+s*.18))
                    c.rotate(.26+.09*sin(t*.45+a*2)+s*1.07)
                    c.globalAlpha=.82+z
                    c.drawImage(vanes[(j+(z>.1?1:0))%4],-scale*.148,-scale*.803,scale*.296,scale*.843)
                    c.restore()
                }
            }
            const core=.172*r
            glow(c,0,0,core,'#061c35','#134342','#39896000')
            for(const factor of [.78,.86,.97])oval(c,0,0,core*factor,core*factor,'#fff1acbb',0,.8)
            for(let i=0;i<16;i++){
                c.rotate(tau/16)
                oval(c,0,core*.46,3,core*.22,'#dbbb6f',.19)
            }
            c.restore()
        }
        for(let i=0;i<54;i++){
            const a=i*2.399+t*.013
            const rx=small?w*.45:w*.315,ry=h*(small?.39:.449)
            const x=w*.5+cos(a)*rx,y=h*.5+sin(a)*ry
            if(i%7===0)sparkle(c,x,y,3+1.7*sin(t+i))
            else oval(c,x,y,1,1,'#eac276ac')
        }
    }
}

// Hexagonal quartz pillars. The basal ring and the bevel are projected
// separately so that facets track the viewer as well as the moving light.
function crystals(){
    const rnd=random(57)
    const bed=list(202,(i,u)=>{
        const row=i%4,x=(u*4%1)*2-1
        const v=.13+.19*cos(x*5.2-1.1)+.54*x*x+.55*rnd()
        return {row,x,r:.014+.086*rnd(),height:.15+v*(1-row*.185),a:x*.65+.8*(rnd()-.5),p:rnd()*tau}
    }).sort((a,b)=>a.row-b.row||a.r-b.r)
    return (c,w,h,t,spin,s,lx,ly)=>{
        const light=lx*4-2+t*.12+spin,unit=min(w*.69,h*.78)
        const sky=gradient(c,0,0,0,h,'#140f2700','#9662f724','#541f88','#190e2d')
        c.fillStyle=sky;c.fillRect(0,0,w,h)
        glow(c,w*(.47+.09*sin(light)),h*.84,h*.76,'#ffe8d3','#f884d66b','#7e376600')
        for(let i=0;i<125;i++){
            const x=w*(i*.618%1),y=h*(i*1.831%1)
            c.globalAlpha=.26+.68*sin(4*i+t*.9)**2
            if(i%13===0)sparkle(c,x,y,3.5)
            else oval(c,x,y,.8,.8,'#ffdfff')
        }
        c.globalAlpha=1
        for(const {row,x,r,height,a,p} of bed){
            const rad=unit*r*(w<620?.76:1),b=a+.09*sin(spin+p)
            const len=unit*height*(.76+s*.34)*(1+.08*cos(spin+p))
            if(w<700&&row>0&&r<.05)continue
            const base=w*(.5+.52*x)-sin(b)*len*.63
            const bottom=h*(.96+.058*row+.061*cos(7*x+p))
            const points=list(6,i=>{
                const phi=tau*i/6+p+spin*.49
                return [cos(phi)*rad,sin(phi)*rad*(.28+.25*ly),sin(phi),phi]
            })
            c.save()
            c.translate(base,bottom);c.rotate(b)
            for(let j=0;j<6;j++){
                const [u,v,z,phi]=points[j], [m,n,q]=points[(j+1)%6]
                if(z+q<0)continue
                const hue=253+23*cos(p)+10*row
                const lum=29+31*cos(phi+light+p)**2+row*2
                const col=l=>'hsl('+hue+' 76% '+clamp(l,9,98)+'%)'
                const edge=[[u,v-len],[m,n-len],[m,n],[u,v]]
                path(c,edge,gradient(c,u,-len,m,0,col(lum+22),col(lum),col(lum*.67),'#1d123c'))
                path(c,[edge[0],edge[1],[u,v-len*.3]],'#ec9bff2d')
                path(c,[edge[2],[m,n-len*.79],[u,v-len*.53]],'#1809444b')
                path(c,[edge[0],edge[3]],'#ffdfff78',.74)
                for(let k=0;k<4;k++){
                    const y=-len*(.75+.04*sin(k*p))+k*3
                    path(c,[[u,v+y],[m,n+y]],'#ffd6ff36',.66)
                }
                const peak=[rad*.39*sin(p),-len-rad*1.55]
                path(c,[peak,edge[0],edge[1]],gradient(c,u,peak[1],m,-len,'#fff6ff',col(lum+9+28*cos(phi+p))))
                path(c,[peak,edge[0],edge[1]],'#fff7ffab',.75)
            }
            if(sin(light*1.6+p*10)>.9&&rad>10){
                glow(c,0,-len-rad,rad*1.6,'#ffffffc4','#eea6f400')
                sparkle(c,rad*.39*sin(p),-len-rad*1.55,rad*.34)
            }
            c.restore()
        }
        c.fillStyle=gradient(c,0,h*.72,0,h,'#110c2400','#100d24')
        c.fillRect(0,h*.72,w,h*.28)
    }
}

// A pleated fan with a split apex and slightly different venation on every leaf.
function leaves(){
    const rnd=random(591)
    const fans=list(7,j=>layer(370,350,c=>{
        c.translate(185,213)
        const start=-1.28-rnd()*.18,arc=-2*start
        c.lineCap='round';c.lineWidth=4;c.strokeStyle='#af701a'
        c.beginPath();c.moveTo(0,-6);c.bezierCurveTo(7,23,-6,95,32,132);c.stroke()
        let prev
        for(let i=0;i<=146;i++){
            const a=start+i/146*arc
            const length=164+6*sin(17*a+j)+3*sin(44*a)+rnd()*6-37*abs(a/1.6)**5-52*Math.exp(-abs(a)*18)
            const edge=[sin(a)*length,-cos(a)*length]
            if(prev){
                const hue=34+j*2+9*sin(2*a)
                const light=55+8*cos(a*18)+5*rnd()
                const fill=gradient(c,0,0,...edge,'#ae6a16','hsl('+hue+' 98% '+light+'%)','hsl('+(hue+3)+' 100% '+(light+6)+'%)')
                const panel=[[0,0],edge,prev]
                path(c,panel,fill);path(c,panel,fill,1.45)
                path(c,[[0,0],edge],i%3?'#a2550b38':'#fffbbb99',.71)
            }
            prev=edge
        }
    }))
    return (c,w,h,t,spin,s,x,y)=>{
        const mobile=w<=870
        const cx=w*(mobile?.53:.697)+w*.24*(x-.5)
        const cy=h*.45+h*.28*(y-.5)
        const rx=min(w*.475,h*.78),ry=h*.39
        const phase=t*.19+spin
        for(let i=0;i<11;i++){
            const points=list(140,(_,u)=>{
                const a=u*7.6+phase*.18+i*.05,R=.18+.92*u
                return [cx+rx*R*cos(a),cy+ry*R*sin(a+i*.068)]
            })
            path(c,points,'#b564092c',.85)
        }
        const stack=list(78,(i,u)=>{
            const a=phase+u*11.9+i%3*.147,r=.16+u*.97+.067*sin(i*32)
            const z=.66*sin(i*1.87+a*.84)+.38*cos(i*1.51)
            const k=1+.39*z
            const X=cx+cos(a)*rx*r*(1+.59*s)+sin(i*16)*s*rx*.52
            const Y=cy+sin(a)*ry*r*(1+.55*s)+sin(i*23)*s*ry*.62
            return {X,Y,z,i,a,k}
        }).sort((a,b)=>a.z-b.z)
        for(const {X,Y,z,i,a,k} of stack){
            const size=(.06+.15*(.5+.5*sin(15.1*i)))*k*min(w*.8,h)
            const yaw=a+i*1.84+spin+t*.35
            c.save();c.translate(X,Y)
            c.rotate(a*1.35+i*2.81+.5*sin(yaw)+s*(i%6))
            c.transform(cos(yaw),.24*sin(yaw),-.24*sin(yaw),1,0,0)
            c.globalAlpha=clamp(.82+z*.54)
            c.drawImage(fans[i%7],-size*.56,-size*.61,size*1.12,size*1.05)
            c.restore()
        }
    }
}

function lagoon(){
    let back,front,ow,oh
    const fish=['#ffb40d','#ff6b35','#55e4ed'].map(color=>layer(260,215,c=>{
        c.translate(135,111)
        path(c,[[-59,0],[-123,-51],[-107,-7],[-126,49]],color)
        for(let j=-7;j<=7;j++)path(c,[[-59,0],[-108-abs(j)*1.8,6.8*j]],'#fffee586',1.2)
        c.fillStyle=gradient(c,0,-94,0,91,'#fff3cf',color,color,'#fff8d4')
        c.beginPath();c.moveTo(104,5);c.bezierCurveTo(41,-70,28,-51,-38,-97)
        c.bezierCurveTo(-17,-62,-85,-51,-82,4);c.bezierCurveTo(-80,32,-35,47,-41,86)
        c.bezierCurveTo(18,51,43,71,104,5);c.fill();c.clip()
        for(const [x,width] of [[65,18],[-26,29]]){
            c.strokeStyle='#053453';c.lineWidth=width;c.beginPath();c.moveTo(x+8,-97);c.quadraticCurveTo(x-47,3,x+4,94);c.stroke()
        }
        c.strokeStyle='#ffffd8';c.lineWidth=8;c.beginPath();c.moveTo(19,-99);c.quadraticCurveTo(-21,0,23,101);c.stroke()
        for(let i=0;i<65;i++)oval(c,8+63*cos(i*i),36*sin(i*.74),1.6,1.2,'#fff8ce66')
        oval(c,55,-10,11,11,'#ffebcc');oval(c,55,-10,8,8,'#042039');oval(c,58,-13,2.6,2.6,'white')
        oval(c,-4,11,30,11,'#ffebac99',-.43)
    }))
    function paint(w,h){
        const rnd=random(539)
        const scale=min(1.5,1800/w)
        function coral(c,x,y,length,depth,inks){
            c.lineCap='round'
            function branch(x,y,length,a,d){
                const ex=x+sin(a)*length,ey=y-cos(a)*length
                const r=max(1,length*.34)
                path(c,[[x,y],[ex,ey]],inks[0],r)
                path(c,[[x-.14*r,y],[ex-.14*r,ey]],inks[1],r*.52)
                if(!d){oval(c,ex,ey,r*.59,r*.85,inks[2],a);return}
                branch(ex,ey,length*(.68+.25*rnd()),a*.65+.89*(rnd()-.5),d-1)
                branch(ex,ey,length*(.55+.27*rnd()),a*.55+(rnd()<.5?-1:1)*(.44+.7*rnd()),d-1)
            }
            for(let i=-2;i<=2;i++)branch(x,y,length*(.65+.5*rnd()),i*.61,depth)
        }
        back=layer(w*scale,h*scale,c=>{
            c.scale(scale,scale)
            c.fillStyle=gradient(c,0,0,0,h,'#c0fff0','#51d6d4','#0a9eb9','#007ea7','#05658c')
            c.fillRect(0,0,w,h)
            for(let i=0;i<70;i++){
                const x=rnd()*w*1.3
                path(c,[[x,0],[x+rnd()*w*.075,0],[x-.36*h,h],[x-.56*h,h]],
                    gradient(c,0,0,0,h,'#f1ffff20','#ceffff00'))
            }
            // Compressed caustic ridges at the surface.
            for(let i=0;i<1780;i++){
                const x=rnd()*w,y=h*.26*rnd()**3
                oval(c,x,y,2+rnd()*42,.45+rnd()*2.1,'#efffff37',.09*sin(x*.02+y*.2))
            }
            for(let i=0;i<20;i++)coral(c,rnd()*w,h*1.14,h*(.04+rnd()*.12),5,['#0d7192','#0b7898','#1087a4'])
        })
        front=layer(w*scale,h*scale,c=>{
            c.scale(scale,scale)
            const palettes=[['#b44868','#ff7d70','#ffe4b6'],['#035b7e','#00a7b0','#7ef4cf'],['#604a99','#ac80d7','#e49ded'],['#d75346','#ff9c5a','#ffeea2']]
            for(let i=0;i<16;i++){
                const u=i/15,r=.038+.101*abs(u-.5)*1.85*rnd()
                coral(c,u*w,h*1.021,r*h,6,palettes[i%4])
            }
            for(let i=0;i<180;i++){
                const x=rnd()*w,y=h+rnd()*16
                const l=h*(.04+.19*rnd()*(.3+abs(x/w-.5)))
                c.fillStyle=['#076484','#064669','#083557','#0a827f'][i%4]
                c.beginPath();c.moveTo(x-12,y);c.quadraticCurveTo(x+3,y-l*.61,x-23,y-l)
                c.quadraticCurveTo(x+19,y-l*.42,x+11,y);c.fill()
            }
        })
    }
    return (c,w,h,t,spin,s,x,y)=>{
        if(ow!==w||oh!==h){paint(w,h);ow=w;oh=h}
        c.drawImage(back,0,0,w,h)
        for(let i=1;i<=96;i++){
            const bx=w*(i*.7497%1)+sin(t+i)*5,by=h*(1-((i*.437+t*.034)%1)),r=.6+3.1*(i*.173%1)**3
            oval(c,bx,by,r,r,'#d1ffff85',0,.75);oval(c,bx-r*.26,by-r*.26,r*.24,r*.24,'#fcffff97')
        }
        // Parameterize the two swim paths, project, and orient each fish
        // along the tangent. Passing behind the coral changes its contrast.
        const school=list(27,(i,u)=>{
            const a=u*tau+spin+t*.31
            const z=.88*sin(a+i*.21)+.11*cos(i*4.6)
            const k=1/(1-.3*z)
            const bx=cos(a)*(.38+.082*sin(i*7.1)),by=sin(a*2)*.13+.106*cos(4.65*i)
            const X=w*(.5+.58*(x-.5)+bx*(1-s*.24))
            const Y=h*(.49+.46*(y-.5)+by*(1-s)+(.22+.065*cos(i))*sin(a)*s)
            return {X,Y,k,z,i,a}
        }).sort((a,b)=>a.z-b.z)
        for(const {X,Y,k,z,i,a} of school){
            const size=min(w*.19,h*.255)*(.8+.34*cos(i*5.11))*k
            c.save();c.translate(X,Y)
            c.rotate(.19*cos(2*a)+.08*sin(i+t*2))
            const flip=sin(a)>0?-1:1
            c.scale(flip*(.28+.72*abs(sin(a))+.045*sin(i+t*5)),1)
            c.globalAlpha=clamp(.8+.55*z)
            c.drawImage(fish[i%7<4?0:i%2+1],-size*.5,-size*.41,size,size*.82)
            c.restore()
        }
        c.drawImage(front,0,0,w,h)
    }
}

function orchard(){
    const rnd=random(62)
    // Planter, roots, bent trunk, secondary branches and foliage share one axis.
    const clusters=[
        [-104,-99,6,64],[96,-132,-33,66],[-53,-153,-64,51],[3,-108,57,35],
        [56,-166,42,52],[-79,-206,18,63],[29,-205,-54,39],[12,-241,2,59]
    ]
    const crowns=clusters.map(([,,,r])=>layer(330,210,c=>{
        for(let k=0;k<580;k++){
            const angle=tau*rnd(),l=sqrt(rnd())
            const x=cos(angle)*l,y=sin(angle)*l
            const light=26-y*16-x*7+rnd()*14
            const col='hsl('+(123+y*23+rnd()*24)+' 48% '+light+'%)'
            oval(c,163+128*x,104+77*y,11+rnd()*12,4+7*rnd(),col,rnd()*3)
        }
        for(let k=0;k<r*.13;k++){
            const x=86+rnd()*161,y=50+rnd()*111
            oval(c,x,y,8,8,'#f6e7b3')
            oval(c,x+1,y+1,4,4,'#dd9913')
        }
    }))
    const fruits=list(39,i=>[i%8,rnd()-.5,rnd()-.42,5+rnd()*4,rnd()])
    return (c,w,h,t,spin,s,x,y,mode)=>{
        const radius=min(w/2-8,(h-80)/2)
        const scale=radius/211
        c.translate(w/2,radius+9)
        for(const [extra,width,color] of [[6,1,'#af7843'],[2,4,'#582f24'],[-2,3,'#cca66c'],[-6,5,'#783a25']])
            oval(c,0,0,radius+extra,radius+extra,color,0,width)
        c.beginPath();c.arc(0,0,radius-7,0,tau);c.clip()
        c.fillStyle=gradient(c,0,-radius,0,radius,'#0a2739','#244756','#183241')
        c.fillRect(-radius,-radius,2*radius,2*radius)
        c.scale(scale,scale)
        // Stepped fretwork on either side of the opening.
        for(const side of [-1,1]){
            c.save();c.scale(side,1)
            for(let j=-3;j<3;j++){
                const y=j*54
                const line=[[211,y],[170,y],[170,y+26],[187,y+26],[187,y+13],[202,y+13],[202,y+41],[187,y+41],[187,y+27],[170,y+27],[170,y+54]]
                path(c,line,'#643628',5)
                path(c,line,'#b98451',1.7)
            }
            c.restore()
        }
        c.translate(0,101)
        glow(c,4,-157,241,'#70898964','#0f354500')
        oval(c,62,-212,77,77,'#fce3ac')
        oval(c,62,-212,85,85,'#ffedc0ab',0,.64)
        for(let i=1;i<85;i++){
            const x=194*sin(i*23.1),y=-320*(i*.734%1)
            oval(c,x,y,.82,.82,'#fce4ae77')
        }
        oval(c,0,60,158,18,'#051b2a66')
        oval(c,0,52,119,13,'#071d2b')
        function turn([x,y,z]){
            const depth=z*cos(spin)-x*sin(spin)
            const k=820/(840-depth)
            return [(x*cos(spin)+z*sin(spin))*k,(y+depth*.202)*k,depth]
        }
        const trunk=[[0,0,0],[-23,-28,-4],[-26,-53,-3],[-3,-74,3],[23,-82,3],[28,-108,0],[10,-132,0],[-21,-164,-5],[-24,-183,0],[-2,-206,0],[7,-225,0],[12,-243,0]]
        const pot=gradient(c,-110,0,110,0,'#612f35','#cb694e','#f49065','#c15b40','#6a2631')
        c.lineCap='round'
        path(c,[[-112,0],[112,0],[85,44],[67,53],[-67,53],[-85,44]],pot)
        oval(c,0,43,84,11,pot)
        oval(c,0,4,111,17,pot)
        oval(c,0,-2,111,18,'#eb9f70')
        oval(c,0,-2,104,16,'#322938')
        oval(c,0,-4,98,14,'#41502f')
        oval(c,-22,-11,46,11,'#75863d')
        function branch(p,q,r){
            const a=turn(p),b=turn(q)
            path(c,[a,b],'#402832',2*r)
            path(c,[[a[0]-r*.21,a[1]],[b[0]-r*.21,b[1]]],'#805041',r*1.36)
            path(c,[[a[0]-r*.46,a[1]],[b[0]-r*.46,b[1]]],'#d39961',r*.35)
        }
        for(let i=0;i<12;i++)branch(trunk[0],[47*cos(i*5),-3,43*sin(i*5)],5)
        const stack=clusters.map((p,i)=>[turn(p),i]).sort(([a],[b])=>a[2]-b[2])
        function leafPad([[x,y,z],i]){
            const p=clusters[i],r=p[3]*820/(840-z)
            const fork=[p[0]*.58,p[1]+26,p[2]*.58]
            branch(trunk[[3,5,5,4,6,7,8,9][i]],fork,5)
            branch(fork,p,3)
            c.drawImage(crowns[i],x-r*1.18,y-r*.78,2.36*r,1.49*r)
            for(const [index,u,v,R,q] of fruits){
                if(index!==i||s>.988)continue
                const fx=x+u*r*1.69,fy=y+v*r*.76+7+s*s*64*q
                const k=R*(1-s)
                oval(c,fx,fy+1,k,k*1.07,'#63322488')
                oval(c,fx,fy,k,k,ramp(c.createRadialGradient(fx-.43*k,fy-.39*k,.2*k,fx,fy,k),['#ffe696','#ff9827','#c74e16']))
            }
        }
        stack.filter(([p])=>p[2]<-8).forEach(leafPad)
        for(let i=1;i<trunk.length;i++)branch(trunk[i-1],trunk[i],17-i*1.26)
        stack.filter(([p])=>p[2]>=-8).forEach(leafPad)
        if(s>.002&&s<.998&&mode===0)for(let i=0;i<44;i++){
            const b=(i*.38+s*2)%1
            path(c,[[146*sin(i),-310+b*300],[146*sin(i)+2,-300+b*300]],'#8ddfffaf',1.8)
        }
    }
}
