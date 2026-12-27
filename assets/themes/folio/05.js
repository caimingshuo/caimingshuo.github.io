// Five optical studies. Geometry stays in the shared WebGL renderer, so its
// orbit gestures, motion preferences, pausing and context teardown apply here.
const {sin,cos,PI,min,abs,hypot}=Math, tau=2*PI
const tilt=([x,y,z],a)=>[x,cos(a)*y-sin(a)*z,sin(a)*y+cos(a)*z]
const spin=([x,y,z],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z]
const gold=0xe89841,cream=0xffe6ac

function planet(t,{surface,tube,ball,rod},mode){
    const colors=[[0xf5a34f,0x95422b,0xfbe8b0],[0x67cddb,0x115a75,0xe3fff9],[0xfd9472,0x872740,0xfdb469]][mode]
    // Rings of longitude sit inside an inclined, engraved brass ecliptic.
    const axis=p=>spin(tilt(p,.35),.36)
    const globe=(lon,lat,r=.786)=>axis([r*cos(lon)*cos(lat),r*sin(lat),r*sin(lon)*cos(lat)])
    for(let i=0;i<9;i++){
        const lon=t*PI+i*PI/9
        tube(72,u=>globe(lon,tau*u),i%3?.007:.021,i%3?colors[0]:colors[2],.79,6)
    }
    for(let i=-3;i<=3;i++){
        tube(80,u=>globe(u*tau,i*PI/8),i?.009:.023,i?colors[0]:colors[2],.73)
    }
    rod(axis([0,-1,0]),axis([0,1,0]),.017,colors[2],.64)
    for(const sign of [-1,1]){
        ball(axis([0,.791*sign,0]),.074,colors[0],.76,10)
        ball(axis([0,.97*sign,0]),.041,colors[2],.8,8)
    }
    ball([0,0,0],.263,colors[2],.35,26)
    for(let j=0;j<3;j++){
        const path=(u,r)=>spin(tilt([r*cos(tau*u),0,r*sin(tau*u)],.51+j*.51),.35-j*1.13)
        const r=1.19-j*.124
        tube(100,u=>path(u,r),j?.019:.03,colors[0],.78,8)
        if(j===0)tube(100,u=>path(u,r+.114),.009,colors[2],.65)
        for(let i=0;i<(j?12:96);i++){
            const u=i/(j?12:96)
            rod(path(u,r),path(u,r+(i%4?.066:.115)),i%4?.006:.012,colors[2],.69,5)
            if(i%12===0)ball(path(t+u,r),.037,colors[0],.76,7)
        }
    }
    for(let j=0;j<5;j++){
        const r=1.5+j*.301, angle=.23-j*.106
        const path=u=>spin(tilt([r*cos(u*tau),0,r*sin(u*tau)],.28-.032*j),angle)
        tube(136,path,.0036,j%2?gold:cream,.25,4)
        const u=t*(j%2?1:-1)*(.76-j*.07)+.316*j+.24
        const p=path(u)
        ball(p,.077+.046*(j%3),j===1?0x96d3d8:j%2?cream:gold,.48,13)
        for(let k=0;k<60;k++){
            const a=path(k/60)
            rod(a,[a[0],a[1]+(k%5?.023:.054),a[2]],.0038,cream,.24,3)
        }
    }
}

// A single hinge controls the guard sticks, paper ridges, metallic inlays and cord.
function fan(t,{face,ball,rod,tube},mode){
    const [ink,paper,trim]=[[0x124838,0x42987c,0xdcc37d],[0x802022,0xef5e41,0xffbb62],[0x283968,0x687ec2,0xffe3bf]][mode]
    const n=48, hinge=[0,-.51,0]
    const panel=(i,r,z=0)=>{
        const a=(2*i/n-1)*(.105+1.49*t)
        return [r*sin(a),r*cos(a)-.51,((i%2?.063:-.062)+.048*cos(2*a))*r+z]
    }
    for(let i=0;i<n;i++){
        const band=(a,b,c,m=.06)=>face([panel(i,a),panel(i+1,a),panel(i+1,b),panel(i,b)],c,m)
        band(.43,.48,ink)
        band(.48,.505,trim,.58)
        band(.505,.81,paper)
        band(.81,.822,trim,.5)
        band(.822,.98,ink)
        band(.98,.99,trim,.55)
        band(.99,1.07,paper)
        band(1.07,1.097,trim,.6)
        if(i%2===0)rod(hinge,panel(i,.48),.0085,0xa36133,.25)
        const d=.62+.103*cos(i*PI/6)
        face([panel(i,d,.004),panel(i+1,.72+.085*cos((i+1)*PI/6),.004),panel(i,.77,.004)],trim,.36)
        if(i%4===0)ball(panel(i+1,.906,.008),.015,cream,.58,5)
    }
    for(const i of [0,n])rod(hinge,panel(i,1.105,.038),.018,0x6e3724,.32)
    ball([0,-.51,.024],.049,gold,.77,14)
    const cord=u=>[.05*sin(u*3.2+t*3),-.51-u*.163,.02]
    tube(11,cord,.009,0x9b191d)
    ball(cord(1),.031,trim,.49,8)
    for(let i=0;i<13;i++)rod(cord(1),[cord(1)[0]+.061*sin(i*5)+.04,-.85+.026*cos(i),.02+.035*sin(i)],.009,i%3?0xb02221:gold)
}

function helix(t,{tube,box,rod,ball},split,mode){
    const turns=2.4+t*2.1
    const rails=(u,s)=>{
        const a=tau*turns*(u-.5)+t
        const r=s*(.396+split*.28*sin(PI*u)**2)
        return [r*cos(a),(u-.5)*2.72,r*sin(a)]
    }
    for(const s of [-1,1]){
        tube(180,u=>rails(u,s),.016,s<0?0x91ebff:0xffa96b,.57)
        for(const u of [0,1])ball(rails(u,s),.053,cream,.69)
    }
    for(let i=0;i<=66;i++){
        const u=i/66,a=tau*turns*(u-.5)+t
        const rotate=([x,y,z])=>[x*cos(a)-z*sin(a),y,x*sin(a)+z*cos(a)]
        for(const s of [-1,1]){
            const p=rails(u,s)
            const point=d=>[p[0]-s*d*cos(a),p[1],p[2]-s*d*sin(a)]
            const c=s>0?0xff7235:0x62c8ff
            if(mode!==1)box(point(.192),.38,.023,.119,c,.46,rotate)
            else rod(p,point(.39),.006,c,.16)
            if(mode!==2||i%4===0)ball(p,i%6?.038:.066,i%6?c:0xfaf5d9,.47,5)
            if(mode===2)box(point(.207),.405,.017,.251,i%2?0xfae6a1:c,.27,rotate)
        }
    }
}

function textile(t,{surface,tube},mode){
    const dyes=[[0x172644,0xf05835,0xf6c259,0xfbe6c5,0x17685f],[0x322041,0xb7245e,0xf07e8e,0xffe2cd,0x674191],[0x092045,0x2265b6,0x6bb9c4,0xfff9d7,0xf18540]][mode]
    const shade=(i,j)=>{
        const dx=abs((i+4)%16-8),dy=abs(j%16-8),d=dx+dy
        return dyes[d<2?2:d<4?1:d===4?3:d===5?0:d<9?4:d===9?2:d<12?0:3]
    }
    const pos=(u,v,h=0)=>{
        const x=u-.5,y=v-.5
        return [x*4.72,y*1.21+.226*sin(10*x+2*y+t*5),.397*sin(14*x+4*y+t*5)+.22*cos(6*y+t*8)+h]
    }
    // A moving textile, with alternating warp / weft heights at intersections.
    const n=80,m=24
    for(let j=0;j<m;j++){
        surface(n*2,4,(u,v)=>pos(u,(j+.025+.95*v)/m,.017*sin(u*n*PI+j*PI)+.009*sin(v*PI)),(u)=>shade(Math.floor(u*n),j),.08)
    }
    for(let i=0;i<n;i++){
        surface(m*2,3,(v,u)=>pos((i+.12+.76*u)/n,v,-.017*sin(v*m*PI+i*PI)+.008*sin(u*PI)),v=>shade(i,Math.floor(v*m)),.18)
        for(const edge of [0,1])tube(3,w=>pos((i+.4+.36*sin(w*4+i))/n,edge+(edge?1:-1)*w*(.06+.04*sin(i*4)**2)),.007,dyes[(i%3)+1],.16,4)
    }
}

function silver(t,{tube,ball}){
    const trace=u=>{
        const a=tau*u
        return [(.49+.24*sin(3*a))*cos(2*a),(.49+.24*sin(3*a))*sin(2*a),(.18+t*.37)*cos(3*a)]
    }
    tube(184,trace,u=>.103+.084*(.5+.5*cos(6*u*tau+t*8)),0xbdd9ff,1,22)
    for(let i=0;i<9;i++){
        const a=i*tau/9+t*PI,r=.86+.095*sin(i)
        ball([r*sin(a),r*cos(a),.4*sin(3*a)],.034+.06*(i%3),i%2?0xfdb5ff:0xd8faff,.998,10)
    }
}

const studies={
    orbits:{choices:['Brass','Steel','Copper'],model:planet,
        views:({az,el,ratio})=>[[0,0,min(.862,ratio/2.91,.95/(.8+2.2*abs(sin(el+.23)))),az-.24,el+.23,0,1.11]]},
    pleat:{choices:['Jade','Coral','Indigo'],model:fan,
        views:({az,el,ratio})=>[[-.5,.29,.56,az-.48,el+.24,.55,.92],[.51,.19,.6,az+.21,el,-.74,.88],[0,-.09,min(1.1,ratio*.82),az-.23,el-.08,-.08,1.18]]},
    helix:{choices:['Rungs','Wire','Fins'],model:helix,
        views:({az,el,ratio})=>[[0,0,min(.687,.718*ratio),az,el,-.57,1.17]]},
    loom:{choices:['Saffron','Mulberry','Cobalt'],model:textile,
        views:({az,el,ratio})=>[[0,0,min(.974,ratio*.399),az+.41,el-.54,.04,1.09]]},
    mirror:{choices:['6 mirrors','4 mirrors','8 mirrors'],model:silver,
        views:({az,el,phase,ratio},mode)=>{
            const count=[6,4,8][mode],r=.89*min(1,ratio)
            const views=[]
            for(let i=0;i<count;i++){
                const a=tau*i/count+.27*phase
                views.push([.72*r*sin(a)/ratio,.72*r*cos(a),r*(count===8?.28:.34),az,el,-a+phase,1,-5,5,i%2?-1:1])
            }
            return [...views,[0,0,r*.64,az,el,phase,1.12]]
        }}
}

function sky(){
    let points=''
    for(let i=1;i<=480;i++){
        const x=(sin(i*32)*.5+.5)*1200,y=(cos(i*354)*.5+.5)*420
        points+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(i%19?.76:1.8)+'"/>'
    }
    return '<svg class="f5-sky" aria-hidden="true" viewBox="0 0 1200 420" preserveAspectRatio="none" fill="#ffeec2">'+points+'</svg>'
}

export function mount(host,spec,start){
    const id=spec.id.slice(5),study=studies[id]
    let mode=0,redraw
    start({
        bind(invalidate){redraw=invalidate},
        model(t,tools,split){study.model(t,tools,id==='helix'?split:mode,mode)},
        views(view){return study.views(view,mode)}
    })
    const canvas=host.querySelector('canvas')
    if(!canvas||!redraw)return
    const ac=new AbortController(),on=(node,type,fn)=>node.addEventListener(type,fn,{signal:ac.signal})
    if(id==='orbits')canvas.insertAdjacentHTML('beforebegin',sky())
    if(id==='pleat'||id==='loom'){
        const text=id==='pleat'?['Fold','Half','Open']:['Crest','Roll','Dip']
        host.querySelectorAll('[data-step]').forEach((b,i)=>b.textContent=text[i])
    }
    const bar=document.createElement('div')
    bar.className='f5-modes'
    const buttons=study.choices.map((title,i)=>{
        const button=document.createElement('button')
        button.type='button'
        button.textContent=title
        button.setAttribute('aria-pressed',String(i===0))
        on(button,'click',()=>choose(i))
        bar.append(button)
        return button
    })
    function choose(i){
        mode=i
        buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===mode)))
        redraw()
    }
    host.append(bar)
    on(host.querySelector('.form-reset'),'click',()=>choose(0))
    on(canvas,'keydown',e=>{
        if(e.key==='Home')choose(0)
        if(e.key==='Enter'&&id!=='helix')choose((mode+1)%3)
    })
    if(id!=='helix'){
        let down
        canvas.title='Drag to rotate · Tap to switch'
        canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' Tap or press Enter to switch styles.')
        on(canvas,'pointerdown',e=>{if(e.isPrimary)down=e})
        on(canvas,'pointerup',e=>{
            if(down?.pointerId===e.pointerId&&hypot(down.clientX-e.clientX,down.clientY-e.clientY)<5)choose((mode+1)%3)
            down=null
        })
    }
    return ()=>ac.abort()
}
