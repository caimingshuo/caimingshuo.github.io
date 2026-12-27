// Full-bleed environments. The WebGL surface is private, so the same model can
// appear at several depths without keeping a context for every individual.
const {sin,cos,PI,min,max,abs,pow,sqrt}=Math, TAU=2*PI
const clamp=(n,a=0,b=1)=>min(b,max(a,n)), mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>t*t*(3-2*t)
function random(seed){
    return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function surface(w,h,d=1){
    const canvas=document.createElement('canvas')
    canvas.width=Math.round(w*d)
    canvas.height=Math.round(h*d)
    const c=canvas.getContext('2d')
    c.scale(d,d)
    return c
}
function gradient(g,...stops){
    stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color))
    return g
}
function fill(c,x,y,w,h,color){
    c.fillStyle=color
    c.fillRect(x,y,w,h)
}
function disc(c,x,y,r,color,v=r,angle=0) {
    c.beginPath()
    c.ellipse(x,y,r,v,angle,0,TAU)
    c.fillStyle=color
    c.fill()
}
function halo(c,x,y,r,color){
    fill(c,x-r,y-r,r*2,r*2,gradient(c.createRadialGradient(x,y,0,x,y,r),color,color.slice(0,7)+'00'))
}
function shape(c,pts,color,stroke='',weight=1){
    c.beginPath()
    pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
    if(color){c.closePath();c.fillStyle=color;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()}
}
function ring(c,x,y,r,col,lw=1){
    c.beginPath()
    c.arc(x,y,r,0,TAU)
    c.lineWidth=lw
    c.strokeStyle=col
    c.stroke()
}
function stamp(c,img,x,y,size,rot=0,alpha=1){
    if(!img)return
    c.save()
    c.translate(x,y)
    c.rotate(rot)
    c.globalAlpha*=alpha
    c.drawImage(img,-size/2,-size/2,size,size)
    c.restore()
}
function buttons(el,labels,group,click){
    el.setAttribute('role','group')
    el.setAttribute('aria-label',group)
    labels.forEach((label,i)=>{
        const b=document.createElement('button')
        b.setAttribute('type','button')
        b.textContent=label
        b.onclick=()=>click(i)
        el.append(b)
    })
    return index=>[...el.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
}

export {random,clamp,mix,smooth,surface,gradient,fill,disc,halo,shape,ring,stamp,buttons}

export function mount(host,id,sculpt,render,createView){
    const reduce=matchMedia('(prefers-reduced-motion: reduce)')
    const controller=new AbortController()
    const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:controller.signal})
    const canvas=document.createElement('canvas'), tools=document.createElement('div')
    const c=canvas.getContext('2d',{alpha:false})
    tools.className='landscape-controls'
    host.append(canvas,tools)
    canvas.tabIndex=0
    canvas.setAttribute('role','button')
    canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Enter Space Home')
    const off=document.createElement('canvas')
    const gl=id!=='crane'&&off.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'})
    let gpu, still, cached, playing=true, raf=0, time=0, last=0, dirty=true, alive=true
    const pointer={x:.5,y:.5,active:false,pressed:false}
    const g={host,c,tools,pointer,w:0,h:0,d:1,t:0,dt:0,mobile:false,still:reduce.matches,invalidate,model,poseCache:[]}
    const view=(createView||({morpho,jelly,crane,reef,bonsai})[id])(g)
    canvas.setAttribute('aria-label',view.label+' Use the arrow keys or Enter. Home resets the scene.')
    canvas.title=view.label
    if(gl){
        const scene=sculpt(id)
        if(view.scale)scene.scale*=view.scale
        if(view.lens)scene.lens=true
        if(view.repaint)scene.repaint=view.repaint
        if(view.deform)scene.deform=view.deform
        gpu=render(gl,scene)
        on(off,'webglcontextlost',fallback)
        if(gpu&&view.cache){
            off.width=off.height=210
            view.cache.forEach(pose=>{
                gpu.draw(...pose)
                const snapshot=surface(210,210)
                snapshot.drawImage(off,0,0)
                g.poseCache.push(snapshot.canvas)
            })
        }
    }
    if(id!=='crane'&&!gpu)fallback()
    function fallback(){
        if(still)return
        gpu?.dispose()
        gpu=null
        g.poseCache.length=0
        still=new Image()
        still.alt=''
        still.setAttribute('aria-hidden','true')
        still.onload=()=>{cached=null;invalidate()}
        still.src=new URL(id+'.webp',import.meta.url).href
        host.prepend(still)
        host.classList.add('is-static')
    }
    function model(x,y,k,cycle,color){
        if(gpu){gpu.draw(x,y,k,cycle,color);return off}
        if(!still?.naturalWidth)return null
        if(view.filter){
            const filter=view.filter()
            if(cached?.filter!==filter){
                const fallback=surface(600,600)
                fallback.filter=filter
                fallback.drawImage(still,0,0,600,600)
                cached=fallback
            }
            return cached.canvas
        }
        return still
    }
    function resize(){
        const w=host.clientWidth,h=host.clientHeight
        if(!alive||!w||!h)return
        const d=min(window.devicePixelRatio||1,1.65,2048/w)
        if(g.w===w&&g.h===h&&g.d===d)return
        Object.assign(g,{w,h,d,mobile:w<=(id==='crane'?960:760)})
        canvas.width=Math.round(w*d)
        canvas.height=Math.round(h*d)
        c.setTransform(d,0,0,d,0,0)
        if(gpu)off.width=off.height=Math.round(clamp(min(h,w)*d,view.minPixels||320,768))
        view.resize()
        invalidate()
    }
    function schedule(){
        if(!raf&&alive&&playing&&!document.hidden)raf=requestAnimationFrame(frame)
    }
    function invalidate(){dirty=true;schedule()}
    function frame(now){
        raf=0
        if(!alive||!playing||document.hidden||!g.w)return
        const elapsed=now-last
        if(dirty||elapsed>=1000/30-1){
            g.dt=reduce.matches?0:min(.07,elapsed*.001)
            time+=g.dt
            last=now
            g.t=time
            dirty=false
            c.save()
            view.draw()
            c.restore()
        }
        if(!reduce.matches)schedule()
    }
    function setPointer(e){
        const rect=canvas.getBoundingClientRect()
        Object.assign(pointer,{x:clamp((e.clientX-rect.x)/rect.width),y:clamp((e.clientY-rect.y)/rect.height),active:true})
    }
    on(canvas,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return
        setPointer(e)
        pointer.pressed=true
        canvas.setPointerCapture(e.pointerId)
        view.down?.()
        invalidate()
    })
    on(canvas,'pointermove',e=>{
        if(!e.isPrimary)return
        setPointer(e)
        view.move?.()
        invalidate()
    })
    on(canvas,'pointerup',e=>{
        if(!pointer.pressed||!e.isPrimary)return
        pointer.pressed=false
        view.up?.()
        if(e.pointerType!=='mouse')pointer.active=false
        invalidate()
    })
    for(const event of ['pointerleave','pointercancel'])on(canvas,event,()=>{
        if(event==='pointercancel')pointer.pressed=false
        pointer.active=false
        invalidate()
    })
    on(canvas,'keydown',e=>{
        if(!['Enter',' ','ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home'].includes(e.key))return
        e.preventDefault()
        view.key(e.key)
        invalidate()
    })
    on(canvas,'click',e=>{if(!e.detail){view.key('Enter');invalidate()}})
    on(reduce,'change',()=>{g.still=reduce.matches;invalidate()})
    on(document,'visibilitychange',invalidate)
    const sizeObserver=new ResizeObserver(resize)
    sizeObserver.observe(host)
    const screenObserver=new IntersectionObserver(entries=>{playing=entries[0].isIntersecting;if(playing)invalidate()})
    screenObserver.observe(host)
    resize()
    return ()=>{
        alive=false
        cancelAnimationFrame(raf)
        controller.abort()
        sizeObserver.disconnect()
        screenObserver.disconnect()
        if(still)still.onload=null
        gpu?.dispose()
        if(gl)gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
}

// Moon garden. Each small butterfly picks a different phase of a cached
// wingbeat. The large foreground butterfly continuously articulates both wings.
function morpho(g){
    const {c,pointer:p,tools}=g
    let sky,garden,x=.805,y=.47,gather=false,gathering=0
    const fireflies=random(7)
    const swarm=Array.from({length:21},(_,i)=>({u:i/21,seed:fireflies()*20,r:fireflies()**2}))
    function toggle(){
        gather=!gather
        tools.firstChild.textContent=gather?'Release the swarm':'Gather the swarm'
        g.invalidate()
    }
    tools.innerHTML='<button type="button">Gather the swarm</button>'
    tools.firstChild.onclick=toggle
    function resize(){
        const {w,h,d,mobile:m}=g,R=random(126)
        sky=surface(w,h,d)
        garden=surface(w,h,d)
        fill(sky,0,0,w,h,gradient(sky.createLinearGradient(0,0,w,h),'#08112c','#193977','#081a42','#172b5a','#074569'))
        const moonX=w*(m?.79:.19),moonY=h*(m?.59:.41),r=min(w*.117,h*.265)
        halo(sky,moonX,moonY,r*2.5,'#6cdfffad')
        disc(sky,moonX,moonY,r,gradient(sky.createLinearGradient(0,moonY-r,0,moonY+r),'#ffffe3','#fff5d5','#f2c7a1'))
        sky.save()
        sky.clip()
        for(let i=0;i<720;i++){
            disc(sky,moonX+r*(2*R()-1),moonY+r*(2*R()-1),r*R()**4*.13,'#b07f5313')
        }
        sky.restore()
        for(let i=0;i<4;i++)ring(sky,moonX,moonY,r*(1.08+.115*i),'#d3fbff45',i===0?1:.4)
        for(let i=0;i<660;i++)disc(sky,w*R(),h*R(),R()**7*1.5+.24,'#ceebff81')
        for(let j=0;j<3;j++){
            const pts=[]
            for(let i=0;i<=220;i++){
                const f=i/220
                pts.push([w*f,h*(.77-.15*sin(f*7+.33*j)-.3*f)])
            }
            shape(sky,pts,null,'#abdcff33',.85)
        }
        for(let i=0;i<(m?52:146);i++){
            const t=i/(m?52:146),side=i%2===0?1:-1
            const x=side===1?w*(1-R()**1.3*.58):w*R()**1.3*.58
            const f=1-sin(PI*x/w), height=h*(.095+(m?.36:.58)*f*f)*(.23+R())
            const dark=t>.7
            garden.save()
            garden.translate(x,h+18)
            garden.rotate(-side*R()*.75)
            shape(garden,[[0,0],[0,-height]],null,dark?'#041626':'#3d7194',1.4)
            const b=height*.18
            for(let j=0;j<14;j++){
                const s=j%2?-1:1, at=-height*j/14
                const blade=gradient(garden.createLinearGradient(0,at,b*s,at-b),dark?'#030e20':'#0c2655',dark?'#0b344a':R()<.5?'#638aba':'#2992ac')
                disc(garden,b*.33*s,at,b*(.28+R()*.7),blade,b*(.075+R()*.093),-s*.82)
            }
            if(R()<.33&&height>45){
                const hue=R()<.65
                garden.translate(0,-height)
                halo(garden,0,0,52,hue?'#a9a9ff7d':'#e5b8694d')
                for(let j=0;j<8;j++){
                    garden.rotate(PI/4)
                    disc(garden,0,-6,5,hue?'#91bfff6e':'#ffdc938a',10)
                }
                disc(garden,0,0,3,'#ffefce')
            }
            garden.restore()
        }
        fill(garden,0,h*.77,w,h*.23,gradient(garden.createLinearGradient(0,h*.77,0,h),'#08172b00','#08172b'))
        x=m?.33:.805;y=m?.603:.47
    }
    function draw(){
        const {w,h,t,dt,still,mobile:m}=g
        c.drawImage(sky.canvas,0,0,w,h)
        const restX=m?.33:.805,restY=m?.603:.47
        const targetX=p.active?clamp(p.x,.14,.86):restX+.03*sin(t)
        const targetY=p.active?clamp(p.y,.26,.76):restY+.045*sin(t*1.53)
        const speed=still?1:1-Math.exp(-4*dt)
        x=mix(x,targetX,speed);y=mix(y,targetY,speed)
        gathering=mix(gathering,+gather,speed)
        const mainSize=min(w*(m?.54:.28),h*.81)
        halo(c,w*x,h*y,mainSize*.8,'#2bbfff85')
        const main=g.model((targetX-x)*1.25+.12*cos(t),.1*sin(t),.45,.197*t+.073)
        for(const [i,b] of swarm.entries()){
            const alt=i%2===0,depth=.4+b.r*.6
            let vx=m?b.u:(alt?.01+.31*b.u:.66+.34*b.u)
            let vy=m?.597+.17*sin(b.u*8+b.seed):.17+.68*(.5+.5*cos(b.seed))
            if(i===0){vx=m?.769:.178;vy=m?.565:.39}
            const a=b.seed+t*.54
            const attraction=max(gathering,p.active&&i%3===0?.78:0)
            vx=mix(vx+.031*sin(a),x+.165*cos(t+i*2.4)*depth,attraction)
            vy=mix(vy+.067*cos(a),y+.34*sin(t+i*2.4)*depth,attraction)
            const size=i===0?mainSize*.61:mainSize*(.056+.29*b.r)
            const wing=g.poseCache[Math.round((1+sin(7*t+b.seed))*2)]||main
            stamp(c,wing,vx*w,vy*h,size,(i===0?-.84:.96*sin(b.seed))+.34*cos(a),i===0?1:depth)
        }
        c.drawImage(garden.canvas,0,0,w,h)
        stamp(c,main,x*w,y*h,mainSize,.2*sin(t)+(targetX-x)*1.3)
        const r=random(265)
        c.globalCompositeOperation='lighter'
        for(let i=0;i<112;i++){
            const u=w*r()+12*sin(t+i),v=h*r()+12*cos(t*.47+i),size=1.4+.92*sin(i*25+t*2)
            halo(c,u,v,size*4,'#ffd08056')
            disc(c,u,v,size*.62,'#fed78a')
        }
    }
    return {label:'Move through the garden to guide the butterflies. Tap to gather or release them.',resize,draw,
        cache:[0,.22,.46,.68,.88].map((k,i)=>[.35*sin(i),.3*cos(i),k,0]),
        up:toggle,key(k){
            if(k==='Home'){p.active=false;gather=true;toggle()}
            else if(k.startsWith('Arrow')){p.active=true;p.x=clamp(p.x+(k==='ArrowRight'?.14:k==='ArrowLeft'?-.14:0));p.y=clamp(p.y+(k==='ArrowUp'?-.14:k==='ArrowDown'?.14:0))}
            else toggle()
        }}
}

// Bioelectric bloom. A travelling wave contracts each bell when its front
// reaches that animal. Colour and intensity propagate down the tentacles.
function jelly(g){
    const {c,tools,pointer:p}=g
    const hues=['#87ceff','#ff87dd','#64ffd7','#ffb666'], angles=[0,1.62,-.84,2.94]
    const drifters=[[.78,.036,.45],[.575,.18,.25],[.945,.17,.39],[.075,.83,.29],[.36,.88,.28],[.015,.31,.52],[.435,.627,.32],[.267,.514,1.02]]
    const compact=[[.87,.15,.34],[.11,.42,.23],[.91,.66,.42],[.19,.74,.28],[.9,.36,.18],[.17,.06,.48],[.48,.88,.22],[.49,.442,.93]]
    let ocean,accent=0,pulse={x:.33,y:.4,t:-6},pressed=0
    function flash(x,y){
        pulse={x,y,t:g.t}
        g.invalidate()
    }
    const cycle=buttons(tools,['Azure','Orchid','Mint','Amber'],'Bioluminescence colour',i=>setColour(i))
    function setColour(i){
        accent=(i+4)%4
        cycle(accent)
        flash(g.mobile?.49:.29,g.mobile?.31:.43)
    }
    cycle(0)
    ;[...tools.children].forEach((b,i)=>b.style.setProperty('--tone',hues[i]))
    function resize(){
        const {w,h,d}=g,R=random(81)
        ocean=surface(w,h,d)
        fill(ocean,0,0,w,h,gradient(ocean.createLinearGradient(0,0,0,h),'#143981','#101452','#0b0d31','#090d2a'))
        halo(ocean,.4*w,-.25*h,h,'#2869bbda')
        for(let i=0;i<68;i++){
            const x=w*(R()-.1),a=(x/w-.3)*.73,hue=R()<.6?'#86d4ff0d':'#7a6cff13'
            shape(ocean,[[x,-1],[x+R()**3*90,-1],[x+a*h+125,h],[x+a*h,h]],
                gradient(ocean.createLinearGradient(0,0,0,h),hue,'#5932ff00'))
        }
        for(let i=0;i<350;i++){
            const a=w*R(),b=h*R(),r=R()**5*6+.4
            disc(ocean,a,b,r,'#b0f5ff14')
            if(i%5===0)ring(ocean,a,b,r,'#a3ffff37',.65)
        }
    }
    function draw(){
        const {w,h,t,mobile:m}=g,r=random(87),age=t-pulse.t,glow=hues[accent]
        c.drawImage(ocean.canvas,0,0,w,h)
        const size=min(w*(m?.81:.54),h*.942)
        const pulseRadius=(g.still?.13:age*.58)*size
        halo(c,.3*w,.37*h,h*.6,glow+'30')
        if(age<2){
            c.save()
            c.globalAlpha=1-age/2
            halo(c,pulse.x*w,pulse.y*h,size*.51,glow+'63')
            for(let i=0;i<3;i++)ring(c,pulse.x*w,pulse.y*h,pulseRadius+i*6,glow+'87',1-.24*i)
            c.restore()
        }
        for(const [i,[u,v,d]] of (m?compact:drifters).entries()){
            const x=w*u+size*.037*sin(i+t*.46),y=h*v+size*.066*sin(i*3.15+t*.73)
            const arrival=age-Math.hypot(x-pulse.x*w,y-size*d*.18-pulse.y*h)/size/.58
            const impulse=g.still&&age===0?.8:arrival>0&&arrival<1?sin(arrival*PI):0
            const a=i===7?accent:(accent+i)%4
            const col=hues[a],s=size*d
            const k=.29+.168*sin(2.9*t+i)+impulse*.48
            const tilt=(i===7?-.14:.56*cos(i*2))+.10*sin(i+t*.76)
            const animal=i===7?g.model(.18*sin(t*.76),.12*cos(t*.57),k,t*.29,[angles[a],impulse,t]):
                g.poseCache[a]||g.model(0,0,0,t)
            c.save()
            c.globalAlpha=i===7?1:.22+d*.94
            c.translate(x,y)
            c.rotate(tilt)
            halo(c,s*.065,-s*.177,s*.53,col+'73')
            c.globalCompositeOperation='lighter'
            for(let j=0;j<18;j++){
                const path=[]
                for(let n=0;n<=21;n++){
                    const f=n/21, waver=sin(7*f+t*2+j*.7)*.065+sin(j+t)*.04
                    path.push([s*(.18*cos(j*3.3)*(1-.83*f)+f*waver-f*.20),s*(-.115+f*(.52+.21*sin(j+1)))])
                }
                shape(c,path,null,j%3?col+'52':'#ffb6ed73',s*.00135)
            }
            c.globalCompositeOperation='source-over'
            stamp(c,animal,0,0,s*(1-.055*k),0,.96)
            c.globalCompositeOperation='lighter'
            halo(c,s*.065,-s*.155,s*.276,col+(impulse>.3?'8a':'2e'))
            c.restore()
        }
        c.globalCompositeOperation='lighter'
        for(let i=0;i<186;i++){
            const x=r()*w+8*cos(i+t),y=(r()*h+h-(t*17)%h)%h,s=r()**3*3+.25
            halo(c,x,y,3*s,glow+'49')
            disc(c,x,y,s*.55,'#dbfdffee')
        }
    }
    return {resize,draw,label:'Tap the water to send a pulse through the jellyfish.',
        cache:angles.map((h,i)=>[.31*sin(i),.18*cos(i),.25,i*.33,[h,.16,i]]),
        repaint:`vec3 axis=vec3(.57735);
            float hue=palette.x+.14*sin(6.*point.y+2.*palette.z);
            pigment.rgb=ink.rgb*cos(hue)+cross(axis,ink.rgb)*sin(hue)+axis*dot(axis,ink.rgb)*(1.-cos(hue));
            pigment.rgb*=.88+palette.y*.45;`,
        filter:()=>'hue-rotate('+Math.round(angles[accent]*57)+'deg)',
        down(){pressed=g.t;flash(p.x,p.y)},
        move(){if(p.pressed&&g.t-pressed>.35){pressed=g.t;flash(p.x,p.y)}},
        key(k){setColour(k==='Home'?0:accent+(['ArrowLeft','ArrowDown'].includes(k)?-1:1))}
    }
}

// Fold study. Four hand-keyed sets of 3D crease vertices share a common
// topology. Interpolate in space, project, then sort facets by camera depth.
function paperBird(c,x,y,size,stage,tilt,bank,palette){
    const shade=[['#ab2915','#ea4321','#fa7934','#ffb340','#ffdc89','#fff6c6','#812016'],
        ['#142c67','#185486','#2e88ad','#74b8bf','#ace1d8','#e0fff4','#0d2356']][palette]
    const i=min(2,Math.floor(stage)),f=smooth(stage-i),faces=[]
    c.save()
    c.translate(x,y)
    c.rotate(bank)
    function point(...poses){
        const [u,v,z]=poses[i].map((v,j)=>mix(v,poses[i+1][j],f))
        const a=tilt,b=-.245
        const Y=v*cos(a)+z*sin(a),Z=z*cos(a)-v*sin(a),X=u*cos(b)+Z*sin(b)
        const depth=Z*cos(b)-u*sin(b)
        const d=size/(1-depth*.1)
        return [X*d,-Y*d,depth]
    }
    const face=(a,b,c,s)=>faces.push({pts:[a,b,c],z:a[2]+b[2]+c[2],s})
    for(const side of [-1,1]){
        const top=point([0,0,0],[0,.96,0],[0,.52,0],[0,.21,0])
        const bottom=point([0,-1.05,0],[0,-1,0],[0,-.77,0],[0,-.39,0])
        const a=point([-.48,-.57,0],[-.49,.02,side*.03],[-.27,.02,.24*side],[-.37,-.12,.18*side])
        const b=point([.48,-.57,0],[.49,.02,side*.03],[.27,.02,.24*side],[.33,-.1,.18*side])
        const head=point([-1.05,0,0],[-.98,.08,0],[-.58,.87,0],[-.66,.53,0])
        const beak=point([-.85,.2,0],[-.8,.22,0],[-.4,.69,.065*side],[-1.03,.31,0])
        const tail=point([1.05,0,0],[.95,.10,0],[.56,.9,0],[1.10,.61,0])
        const tip=point([0,1.05,0],[.04,.94,side*.08],[.03,1.02,.15*side],[.22,.92,1.07*side])
        const ridge=point([0,.32,0],[0,-.2,side*.08],[0,.13,side*.26],[.03,.28,.5*side])
        const wingL=point([-.51,.54,0],[-.36,.32,side*.08],[-.24,.41,side*.18],[-.14,.44,.6*side])
        const wingR=point([.51,.54,0],[.36,.32,side*.08],[.24,.41,side*.18],[.33,.41,.55*side])
        const neck=point([-.51,0,0],[-.54,.23,side*.03],[-.34,.38,side*.13],[-.49,.42,.028*side])
        const knee=point([.51,0,0],[.54,.23,side*.03],[.34,.38,side*.13],[.57,.26,.05*side])
        face(a,b,bottom,0)
        face(a,top,b,3)
        face(a,head,neck,2)
        face(neck,head,beak,6)
        face(a,neck,top,1)
        face(b,tail,knee,1)
        face(top,b,knee,2)
        face(tail,top,knee,4)
        face(ridge,a,b,side<0?4:1)
        face(a,ridge,wingL,side<0?3:4)
        face(ridge,wingL,tip,side<0?2:5)
        face(wingR,tip,ridge,3)
        face(wingR,ridge,b,side<0?2:0)
        if(stage<.5){
            face(beak,neck,wingL,3)
            face(wingL,neck,ridge,4)
            face(tail,knee,wingR,3)
            face(wingR,knee,ridge,4)
        }
    }
    if(stage<1){
        // In the flat state the uncut reverse side closes all the folds.
        const scale=1.05*(1-stage)
        const sheet=[[0,scale,0],[scale,0,0],[0,-scale,0],[-scale,0,0]].map(pt=>point(pt,pt,pt,pt))
        shape(c,sheet,shade[3])
    }
    faces.sort((a,b)=>a.z-b.z)
    for(const {pts,s} of faces)shape(c,pts,shade[s],shade[s],.75)
    c.restore()
}
function crane(g){
    const {c,tools,pointer:p}=g
    let desk,stage=3,target=3,tx=0,start=0,drag=false,bank=0
    const names=['Sheet','Crease','Lift','Crane']
    const select=buttons(tools,names,'Fold the paper crane',set)
    select(3)
    function set(val){
        target=clamp(val,0,3)
        select(Math.round(target))
        g.invalidate()
    }
    function resize(){
        const {w,h,d,mobile:m}=g,R=random(337)
        desk=surface(w,h,d)
        fill(desk,0,0,w,h,'#f6edcf')
        for(let x=8;x<w;x+=14)for(let y=8;y<h;y+=14)disc(desk,x,y,.8,'#642f2338')
        const X=w*(m?.5:.451),Y=h*(m?.502:.44),rad=min(w*.34,h*(m?.312:.374))
        disc(desk,X,Y,rad,gradient(desk.createLinearGradient(X,Y-rad,X,Y+rad),'#ffbc28','#f89317','#e94711'))
        for(let i=0;i<20;i++)fill(desk,X-rad,Y+.4*rad+i*rad*.033,2*rad,max(.5,i*.28),'#ffefbd82')
        desk.setLineDash([5,6])
        ring(desk,X,Y,rad+10,'#952e1688')
        shape(desk,[[0,Y],[w,Y]],null,'#69311f60')
        shape(desk,[[X,0],[X,h]],null,'#69311f60')
        desk.setLineDash([])
        if(!m){
            shape(desk,[[0,0],[.265*w,0],[.135*w,h],[0,h]],'#143b56')
            shape(desk,[[w*.135,h],[.265*w,0],[.279*w,0],[w*.149,h]],'#1c6990')
            shape(desk,[[w*.722,h],[w,.48*h],[w,h]],'#d87020')
            shape(desk,[[w*.862,h],[w,.48*h],[w,h]],'#ffb41a')
            shape(desk,[[w*.862,h],[w,.48*h],[w*.935,h]],'#ffde68')
        }
        for(let i=0;i<w*h/52;i++)fill(desk,w*R(),h*R(),2,1,R()<.5?'#823c1a17':'#fffffa24')
        desk.font='600 11px monospace'
        desk.fillStyle='#7b351d'
        desk.fillText('05  /  ORIGAMI',m?16:w*.3,m?h*.245:30)
        desk.fillText('十',m?w-24:w*.65,26)
    }
    function draw(){
        const {w,h,mobile:m,t,dt,still}=g
        c.drawImage(desk.canvas,0,0,w,h)
        const x=w*(m?.5:.451), y=h*mix(m?.53:.451,m?.605:.557,smooth(clamp(stage-2)))+5*sin(t*.92)
        const r=min(w*(m?.378:.187),h*(m?.28:.333))*(1+.08*clamp(stage-2))
        stage=mix(stage,target,still||drag?1:1-Math.exp(-6.6*dt))
        bank=mix(bank,p.active?(p.x-.5)*.24:0,still?1:dt*3)
        const tilt=mix(.16,.46,stage/3)+.1*sin(.84*t)
        disc(c,x,y+.59*r,r*.71,gradient(c.createRadialGradient(x,y+.59*r,0,x,y+.59*r,r*.65),'#84330f57','#84330f00'),r*.046)
        if(!m){
            paperBird(c,w*.70,h*.655+9*sin(t*.71),r*.25,3,.26,-.43,1)
            paperBird(c,w*.248,h*.225+6*sin(t*1.13),r*.248,3,.53,.45,0)
            paperBird(c,w*.818,h*.77+7*cos(t*.86),r*.12,3,.34,.22,1)
        }else{
            paperBird(c,w*.894,h*.304+6*sin(t),r*.17,3,.26,-.43,1)
            paperBird(c,w*.086,h*.69+7*cos(t),r*.135,3,.34,.22,1)
        }
        paperBird(c,x,y,r,stage,tilt,.014*sin(t)+bank,0)
    }
    return {label:'Drag left to unfold the paper, right to fold. Tap to change the fold.',resize,draw,
        down(){tx=p.x;start=stage;drag=false},
        move(){if(p.pressed&&abs(tx-p.x)>.012){drag=true;set(start+(p.x-tx)*(g.mobile?4:6.5))}},
        up(){set(drag?Math.round(target):target>=2.99?0:Math.ceil(target+.01));drag=false},
        key(k){set(k==='Home'?3:(Math.round(target)+(['ArrowDown','ArrowLeft'].includes(k)?3:1))%4)}
    }
}

// A shoal folds around the wake of the manta. Reef fans are grown in
// perspective from tapered, recursively branching stalks.
function reef(g){
    const {c,pointer:p,tools}=g
    let bed,reefFront,water,x=.51,y=.42,tx=.51,ty=.42,bearing=0,waypoint=-20
    function steer(u,v){
        tx=clamp(u,.12,.88)
        ty=clamp(v,.22,.72)
        waypoint=g.t
    }
    tools.innerHTML='<button type="button">Call the ray</button>'
    tools.firstChild.onclick=()=>{steer(tx>.5?.26:.74,.33+Math.random()*.27);g.invalidate()}
    function resize(){
        const {w,h,d,mobile:m}=g,R=random(119)
        bed=surface(w,h,d)
        reefFront=surface(w,h,d)
        water=surface(w+48,h+48,d)
        fill(bed,0,0,w,h,gradient(bed.createLinearGradient(.12*w,0,.93*w,h),'#045476','#188da1','#64ede0','#0d9ebb','#053e58'))
        halo(bed,w*.51,h*.19,h,'#ceffde94')
        for(let i=0;i<5600;i++)disc(bed,w*R(),h*R(),R()**4*5+.25,'#f2ffde23')
        function warp(x,y){
            return [
                x+15*sin(.042*y+.01*x)+10*sin(.027*x+.04*y),
                y+18*sin(.025*x-.017*y)+7*sin(.035*x+.041*y)
            ]
        }
        for(let i=-1;i<(w+98)/67;i++)for(let j=-1;j<(h+98)/48;j++){
            const X=i*67+33*(j%2),Y=j*48
            for(let n=0;n<4;n++){
                const a=TAU*(n+.5)/6,b=a+TAU/6
                const pts=[]
                for(let l=0;l<=14;l++)pts.push(warp(X+38*mix(cos(a),cos(b),l/14),Y+32*mix(sin(a),sin(b),l/14)))
                shape(water,pts,null,'#efffe43a',R()*3+.3)
            }
        }
        function fan(C,x,y,ang,len,level,color,thickness){
            const x2=x+len*sin(ang),y2=y-len*cos(ang)
            C.lineCap='round'
            shape(C,[[x,y],[x2,y2]],null,color,thickness)
            shape(C,[[x-1,y-1],[x2-1,y2-1]],null,'#ffeae343',thickness*.34)
            if(!level){disc(C,x2,y2,thickness*.85,'#fff4d678');return}
            fan(C,x2,y2,ang-R()*.77,len*(.55+.34*R()),level-1,color,thickness*.73)
            fan(C,x2,y2,ang+R()*.83,len*(.55+.34*R()),level-1,color,thickness*.68)
            if(R()<.27)fan(C,x2,y2,ang+.5-R(),len*.69,level-1,color,thickness*.71)
        }
        for(let n=0;n<4;n++){
            const s=n%2?-1:1,depth=n>1?.66:1,scale=min(h*.59,w*.34)*depth
            const Y=n<2?h*1.03:-h*.024
            reefFront.save()
            reefFront.translate(s<0?w:0,Y)
            reefFront.scale(s,n<2?1:-1)
            for(let k=0;k<34;k++){
                const a=R()*PI*.5,r=scale*(.38+.53*R()),sz=scale*(.07+.26*R())
                const X=r*sin(a),y=-r*cos(a)
                const hue=k<20?'#05596d':k<30?'#066c6e':'#084152'
                disc(reefFront,X,y,sz,gradient(reefFront.createRadialGradient(X,y,2,X,y,sz),hue,'#153b55'))
                for(let i=0;i<70;i++){
                    const f=R()*TAU,m=sz*sqrt(R())
                    disc(reefFront,X+m*cos(f),y+m*sin(f),R()*sz*.13,i%2?'#13787092':'#c5ed862d')
                }
            }
            for(let k=0;k<24;k++){
                const a=R()*PI*.5,r=scale*R()*.74
                fan(reefFront,r*sin(a),-r*cos(a),a,scale*(.085+R()*.11),5,
                    ['#40a99c','#fe9384','#f65d49','#ffd380','#bb415b','#8f86c5'][k%6],scale*(.03+.031*R()))
            }
            reefFront.restore()
        }
        x=tx=m?.49:.535;y=ty=m?.45:.444
    }
    function key(k){
        if(k==='Home')steer(.5,.44)
        else if(k.startsWith('Arrow'))steer(tx+(k==='ArrowRight'?.16:k==='ArrowLeft'?-.16:0),ty+(k==='ArrowDown'?.13:k==='ArrowUp'?-.13:0))
        else steer(tx>.5?.22:.78,.54)
    }
    function draw(){
        const {w,h,mobile:m,t,dt,still}=g,R=random(974)
        c.drawImage(bed.canvas,0,0,w,h)
        c.drawImage(water.canvas,-24+17*sin(.43*t),-24+14*sin(.46*t),w+48,h+48)
        const near=t-waypoint<4.5
        const u=near?tx:(m?.49:.535)+.117*sin(t*.41)
        const v=near?ty:(m?.45:.444)+.068*sin(t*.61)
        const k=still?1:1-Math.exp(-2.45*dt)
        bearing=mix(bearing,clamp((u-x)*3,-1.22,.96),k)
        x=mix(x,u,k);y=mix(y,v,k)
        for(let i=0;i<(m?29:80);i++){
            const a=i*2.48+t*.33
            let dx=cos(a)*w*(.26+R()*.22),dy=sin(a)*h*(.39+R()*.18)
            const fx=w*.5+dx,fy=h*.44+dy
            const dist=max(.1,Math.hypot(fx-w*x,fy-h*y))
            c.save()
            c.translate(fx+(fx-w*x)/dist*max(0,143-dist),fy+(fy-h*y)/dist*max(0,143-dist))
            c.rotate(Math.atan2(dx,-dy)+.19*sin(i+t*6))
            const s=(m?3:5)+R()*9
            const col=i%8===0?'#ffba42':i%3?'#045069b2':'#faffdfa4'
            shape(c,[[-s*.49,0],[-s*1.45,-.44*s],[-s*1.14,.44*s]],col)
            disc(c,0,0,s,col,.29*s)
            c.restore()
        }
        const size=min(h*1.09,w*(m?.918:.56))
        const ray=g.model(.26*sin(t)+bearing*.39,.12*cos(t*.62),.78,t*.24)
        c.save()
        c.translate(w*x+17,h*y+13)
        c.rotate(.32+bearing)
        c.scale(1,.46)
        halo(c,0,0,size*.43,'#00374a58')
        c.restore()
        stamp(c,ray,w*x-size*.39,h*y+size*.24,size*.31,bearing+.34,.64)
        stamp(c,ray,w*x,h*y,size,bearing+.08*sin(t*.85))
        c.globalAlpha=.4
        c.drawImage(water.canvas,-24+18*cos(t*.63),-24+14*cos(t*.5),w+48,h+48)
        c.globalAlpha=1
        c.drawImage(reefFront.canvas,0,0,w,h)
        if(t-waypoint<2){
            const f=(t-waypoint)*.5
            c.globalAlpha=1-f
            for(let i=0;i<3;i++)ring(c,w*tx,h*ty,16+f*93+i*9,'#fffde4e0',1.1)
            disc(c,w*tx,h*ty,4,'#fffbe3')
        }
    }
    return {scale:.86,label:'Tap or drag in the lagoon to guide the ray.',resize,draw,key,down(){steer(p.x,p.y)},move(){if(p.pressed)steer(p.x,p.y)}}
}

// A scroll in four seasons. Distant ridges are shaded with dry-brush strokes,
// then reflected across the lake. Only foliage receives the seasonal palette.
function bonsai(g){
    const {c,pointer:p,tools}=g
    let season=2,land,stone,origin=.5,turn=0,angle=0,gust=-4
    const colors=[
        ['#fbebda','#f3b3a7','#67796c','#f4acc6','#ff9694'],
        ['#e0f2db','#9abdaf','#315841','#70a65b','#f8d490'],
        ['#fff1cd','#deb991','#884327','#db5318','#e83c14'],
        ['#f1fafb','#ccdeeb','#355063','#cfe7f9','#c8654a']
    ]
    function change(value){
        season=(value+4)%4
        current(season)
        gust=g.t
        if(g.w)resize()
        g.invalidate()
    }
    const current=buttons(tools,['Spring','Summer','Autumn','Winter'],'Season',change)
    current(season)
    function resize(){
        const {w,h,d,mobile:m}=g,R=random(148),cols=colors[season]
        land=surface(w,h,d)
        stone=surface(w,h,d)
        fill(land,0,0,w,h,gradient(land.createLinearGradient(0,0,0,h),cols[1],cols[0],cols[0]))
        const sunX=w*(m?.25:.34),sunY=h*(m?.38:.33),sunRadius=min(w*.151,h*.22)
        halo(land,sunX,sunY,sunRadius*1.74,'#fff7cbbe')
        disc(land,sunX,sunY,sunRadius,gradient(land.createLinearGradient(0,sunY-sunRadius,0,sunY+sunRadius),cols[4],cols[4]+'92'))
        const shore=h*.768
        for(let layer=0;layer<6;layer++){
            const pts=[]
            let rough=0
            const offset=layer*.64+6.41
            for(let i=-1;i<w+4;i+=2){
                const f=i/w
                rough=.83*rough+(R()-.5)*6
                const slope=.083*sin(f*12+offset*6)+.031*cos(f*31+offset)+.015*cos(i*.074+layer)
                const y=h*(.395+layer*.068+slope+.113*sin(PI*f))+rough
                pts.push([i,y])
            }
            land.save()
            land.globalAlpha=.19+layer*.096
            shape(land,[...pts,[w,shore+5],[0,shore+5]],gradient(land.createLinearGradient(0,h*.38+layer*h*.07,0,shore+5),cols[2],cols[0]))
            land.restore()
            for(const [x,y] of pts){
                const brush=R()**2*48
                shape(land,[[x,y],[x+3,y+brush*.42],[x-3,y+brush]],null,cols[2]+'28',.8)
                if(layer>2&&R()>.79){
                    const size=(layer-1)*R()**2*7
                    shape(land,[[x,y-size],[x-.21*size,y+2],[x+.19*size,y+3]],cols[2]+'7a')
                }
            }
        }
        for(let i=0;i<300;i++){
            const x=w*R(),y=h*(.28+.48*R()),r=R()*w*.15
            disc(land,x,y,r,cols[0]+'36',.42+R()*3,.022)
        }
        const mirror=surface(w,shore,d)
        mirror.drawImage(land.canvas,0,0,w,h)
        for(let y=0;y<h-shore;y++){
            land.globalAlpha=.53-.31*y/(h-shore)
            const shift=13*R()
            land.drawImage(mirror.canvas,0,max(0,(shore-y*1.73-1)*d),mirror.canvas.width,d,-shift,shore+y,w+shift*2,1.1)
        }
        land.globalAlpha=1
        for(let i=0;i<380;i++)fill(land,w*R(),shore+R()*(h-shore),2+R()**2*88,1,cols[0]+'a3')
        for(let i=0;i<w*h/24;i++)fill(land,w*R(),h*R(),1,1,R()<.5?'#46311f24':'#fffffe38')
        const X=w*(m?.51:.464),Y=h*(m?.791:.882),width=min(w*.43,h*.47)
        for(let j=0;j<12;j++){
            const q=j/12
            const col=season===3&&j===0?'#f4fcff':'#36392c'
            const points=[]
            for(let i=-76;i<=76;i++){
                const u=i/76
                points.push([X+u*width*(.94+.51*q)-q*.03*w,Y+q*.27*h+h*.083*pow(u,4)+R()*8+6*sin(u*5)])
            }
            shape(stone,[...points,[w*.67,h*1.4],[w*.27,h*1.4]],col)
            shape(stone,points,null,j===0?'#6c7840':'#f0e4b62b',R()*4)
        }
        for(let i=0;i<390;i++){
            const u=2*R()-1
            disc(stone,X+u*width*.87,Y+h*.12*pow(u,4)+R()*17,2+R()*6,season===3?'#f6fcf9':R()<.45?'#514d28':'#777335',1+R()*2.9)
        }
    }
    function draw(){
        const {w,h,t,mobile:m,still,dt}=g,col=colors[season]
        c.drawImage(land.canvas,0,0,w,h)
        for(let i=0;i<9;i++){
            const x=w*(m?.12:.15)+i*13+22*sin(t*.31),y=h*(m?.42:.27)+11*sin(13.4*i)
            const offset=sin(4*t+i)*4
            shape(c,[[x-6,y-offset],[x,y+2],[x+6,y-offset]],null,'#362719b0',1.2)
        }
        c.drawImage(stone.canvas,0,0,w,h)
        angle=mix(angle,turn,still?1:dt*5)
        const gustiness=clamp(1-(t-gust)/2.5)
        const pine=g.model(angle+.048*sin(t*.42),0,.16+gustiness*.68,t*.47,[season,0,0])
        const size=min(w*(m?.78:.49),h*(m?.695:.893))
        const x=w*(m?.51:.464),y=h*(m?.791:.882)-size*.425
        disc(c,x,y+.412*size,size*.354,'#22150779',size*.03)
        stamp(c,pine,x,y,size)
        const R=random(62)
        for(let i=0;i<(m?68:145);i++){
            const a=R()*w,b=R()*h,depth=R(),speed=(season===3?49:27)*(1+depth)
            const xx=(a+24*sin(t*.89+i)+w+t*speed*.34+76*gustiness)%w
            const yy=(b+t*speed*.6)%h
            c.globalAlpha=.23+depth*.66
            if(season===3)disc(c,xx,yy,depth*2.6+.34,'#ffffff')
            else if(season===1)halo(c,xx,yy,3+depth*4,'#fcff917f')
            else disc(c,xx,yy,1+depth*5,season===2&&i%2?'#c47722':col[3],.7+depth*1.67,t*2+i)
        }
    }
    return {resize,draw,label:'Drag the bonsai to turn it. Tap to change season.',
        repaint:`if(part>.5) {
            float v=clamp(ink.g*1.95-.35,0.,1.);
            if(palette.x<.5)pigment.rgb=mix(vec3(.62,.12,.22),vec3(1.,.85,.86),v);
            else if(palette.x<1.5)pigment.rgb*=vec3(.85,1.14,.88);
            else if(palette.x<2.5)pigment.rgb=mix(vec3(.46,.043,.012),vec3(1.21,.58,.055),v);
            else pigment.rgb=mix(vec3(.055,.19,.17),vec3(.96,1.,1.),smoothstep(.08,.84,v+.22*normal.y));
        }`,
        filter:()=>['sepia(.83) hue-rotate(280deg) saturate(2)','none','sepia(1) saturate(3) hue-rotate(325deg)','grayscale(.72) brightness(1.45)'][season],
        down(){origin=p.x;gust=g.t},
        move(){if(p.pressed)turn=clamp((p.x-origin)*4,-1.6,1.6)},
        up(){if(abs(origin-p.x)<.024)change(season+1)},
        key(k){if(k==='Home'){turn=0;change(2)}else if(k==='ArrowLeft'||k==='ArrowRight')turn+=(k==='ArrowLeft'?-1:1)*.4;else change(season+(k==='ArrowDown'?-1:1))}
    }
}
