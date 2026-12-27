// Individual studies share only a canvas lifecycle and simple drawing primitives.
const {sin,cos,PI,exp,hypot,abs,pow,sqrt}=Math, tau=2*PI
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function gradient(c,x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
}
function path(c,pts,fill,stroke,size=1) {
    c.beginPath()
    for(const [x,y] of pts)c.lineTo(x,y)
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=size;c.strokeStyle=stroke;c.stroke()}
}
function oval(c,x,y,w,h,fill,stroke,size=1) {
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau)
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=size;c.strokeStyle=stroke;c.stroke()}
}
function shadow(c,x,y,w,h,color) {
    c.save();c.translate(x,y);c.scale(w,h)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color);g.addColorStop(1,'transparent')
    oval(c,0,0,1,1,g);c.restore()
}
function bead(c,[x,y],r,color,edge) {
    const g=c.createRadialGradient(x-r*.35,y-r*.44,.4,x,y,r*1.05)
    for(const [p,s] of [[0,'#fff'],[.19,'#fff9ed'],[.38,color],[.84,edge],[1,color]])g.addColorStop(p,s)
    oval(c,x,y,r,r,g)
}
function cadence(c,t,m) {
    const sunX=329+45*sin(t*.31),sunY=150,r=105
    shadow(c,sunX,sunY,333,251,'#ea457484')
    for(let i=0;i<141;i++){
        const x=320+310*sin(373*i),y=8+229*(.5+cos(91*i)*.5)
        oval(c,x,y,i%2?.8:1.5,i%2?.8:1.5,'#e1e7ff95')
    }
    c.save()
    oval(c,sunX,sunY,r,r,gradient(c,0,48,0,255,'#fffab9','#ffb66d','#fa419e','#c335ba'))
    c.clip()
    for(let i=0;i<13;i++){
        c.fillStyle='#321840';c.fillRect(160,122+i*12,340,1+i*.57)
    }
    c.restore()
    for(let k=1;k<=3;k++)oval(c,sunX,sunY,r+14*k,r+14*k,null,'#ffafcb24')
    const stroke=gradient(c,0,0,640,0,'#66f8ff','#a3bbff','#f661eb','#ff997d','#f1b6e3')
    let prev
    for(let i=0;i<=59;i++){
        const z=i/59,k=.73+z*.26
        const pts=seq(141,j=>{
            const x=j/70-1
            const h=m===0?(1.4+sin(x*5+z*6+t)+.5*cos(x*12-z*11-t)+.22*sin(x*31+t*2+z*7))*.29:
                m===1?.56+.2*sin(22*hypot(x-.36*cos(t*.7),z-.5)-t*3)+.19*cos(z*17+t):
                .4+.29*sin(11*x+t+z*6)+.12*sin(z*29+x*24+t)+.18*cos(x*25)
            return [320+310*x*k+(1-z)*25*sin(t*.7),223+212*z-146*h*(1-.5*z)*sin(PI*j/140)**.5+24*x*cos(z*6+t*.4)]
        })
        path(c,[...pts,[pts.at(-1)[0],470],[pts[0][0],470]],'#130e2c')
        c.globalAlpha=.58+i/160
        path(c,pts,null,stroke,i%6===0?2.3:1.25)
        if(prev)for(let j=0;j<141;j+=4)path(c,[prev[j],pts[j]],null,'#9e81ff63',.82)
        if(i%7===0)for(let j=4;j<141;j+=12)oval(c,...pts[j],1.9,1.9,'#ffefff')
        c.globalAlpha=1;prev=pts
    }
    c.globalCompositeOperation='destination-in'
    c.fillStyle=gradient(c,0,379,0,458,'#fff','#fff0');c.fillRect(0,0,640,470)
}
function frame(c,t,m) {
    // Perspective projection of a rotating tesseract, with a material per axis.
    const ink=['#4f4ac8','#05778b','#1f48bf','#da4d25'],A=t*.66+.52,B=t*.39+.33
    const vertices=seq(16,i=>{
        const v=seq(4,j=>i>>j&1?1:-1)
        ;[v[m],v[3]]=[v[m]*cos(A)-v[3]*sin(A),v[m]*sin(A)+v[3]*cos(A)]
        let [x,y,z,w]=v
        ;[x,z]=[x*cos(B)-z*sin(B),x*sin(B)+z*cos(B)]
        ;[y,z]=[y*.9+z*.436,z*.9-y*.436]
        const s=100/(1-w*.248-z*.08)
        return [320+x*s,261+y*s,z+w*.44]
    })
    const edges=[],faces=[]
    for(let i=0;i<16;i++)for(let j=0;j<4;j++){
        const b=1<<j
        if(i&b)continue
        edges.push([vertices[i],vertices[i+b],j])
        for(let k=j+1;k<4;k++){
            const d=1<<k
            if(i&d)continue
            faces.push([[i,i+b,i+b+d,i+d].map(p=>vertices[p]),k])
        }
    }
    for(let j=0;j<4;j++){
        oval(c,320,261,202+19*j,202+19*j,null,'#164daf25')
    }
    for(let i=0;i<120;i++){
        const a=tau*i/120
        path(c,[250,i%5===0?235:245].map(r=>[320+cos(a)*r,261+sin(a)*r]),null,'#17448b87',i%5===0?1.6:1)
    }
    for(let i=0;i<3;i++){
        const x=i===0?55:585,y=[80,78,452][i]
        path(c,[[x, y],[x,261],[320,261]],null,'#164daf37')
        c.fillStyle=ink[i];c.font='bold 15px monospace';c.textAlign='center'
        c.fillText('XYZ'[i],x,y-12)
        oval(c,x,y,4,4,ink[i])
    }
    for(const [f,k] of faces)path(c,f,ink[k]+(k===3?'0c':'14'))
    for(const [a,b,j] of edges.sort(([a,b],[u,v])=>a[2]+b[2]-u[2]-v[2])){
        const d=(a[2]+b[2])/2
        path(c,[a,b],null,'#f3f7ff99',6+d)
        path(c,[a,b],null,ink[j],3+d*.9)
        if(j===3){
            const p=(sin(t*2)+1)/2
            bead(c,[a[0]+p*(b[0]-a[0]),a[1]+p*(b[1]-a[1])],5,'#ffa951','#d33115')
        }
    }
    for(const v of vertices)bead(c,v,7+v[2]*1.5,'#8ba5ff','#122450')
    c.font='bold 18px monospace';c.fillStyle='#9e3719'
    c.fillText('XYZ'[m]+'W',52,455);c.fillText(Math.round((A*180/PI%360+360)%360)+'°',52,478)
}
function mobius(c,t,m) {
    // Two circuits return the stripe and both lane markers to their starting sides.
    const tilt=.49+.09*sin(t*.31),twist=[1,3,5][m]
    function strip(a,b){
        const k=a*twist/2+.7+t*.19,rad=217+b*cos(k)
        const x=rad*cos(a),y=b*sin(k)-66*sin(2*a+.7),z=rad*sin(a)
        return [320+x*.92+(z*sin(tilt)+y*cos(tilt))*.29,202+(z*sin(tilt)+y*cos(tilt))*.96-x*.26,z*cos(tilt)-y*sin(tilt)]
    }
    shadow(c,318,435,291,30,'#170912b0')
    const order=[],n=288
    for(let i=0;i<n;i++){
        const a=tau*i/n,b=tau*(i+1)/n
        order.push([strip(a,0)[2],()=>{
            const poly=(s,e)=>[strip(a,s),strip(b,s),strip(b,e),strip(a,e)]
            const u=strip(a,-68),v=strip(a,68)
            const luminance=35+20*cos(a*2-.1)+9*sin(a*twist+t*.32)
            const f=gradient(c,u[0],u[1],v[0],v[1],
                '#f8d484','hsl(354 75% '+luminance+'%)','hsl(340 90% '+(luminance+5)+'%)','hsl(354 75% '+luminance+'%)','#f8d484')
            path(c,poly(-68,68),f,f,1.4)
            for(const j of [-62,-53,53,62])path(c,[strip(a,j),strip(b,j)],null,'#fff0b1',j===62||j===-62?2:1)
            if(i%6<3)path(c,[strip(a,0),strip(b,0)],null,'#ffe2ad',2)
            if(i%4<1)for(const k of [-1,1])path(c,[strip(a,k*52),strip(a,k*62)],null,'#fff7cb',2)
        }])
    }
    for(let i=0;i<2;i++){
        const a=i?4.42-t*1.2:1.54+t
        const p=strip(a,i?-26:26)
        order.push([p[2]+54,()=>{
            shadow(c,p[0]+3,p[1]+6,25,14,'#330511')
            bead(c,p,16,i?'#ffdd62':'#b5ffff',i?'#944414':'#007b86')
        }])
    }
    order.sort(([a],[b])=>a-b).forEach(([,paint])=>paint())
}
const profiles=[
    [43,30,26,26,33,52,77,93,94,87,73,58,53],
    [44,43,50,73,91,97,90,79,69,60,53,50,52],
    [39,27,25,35,57,61,51,79,94,90,80,60,57]
]
function vase(c,n,x,y,h,t) {
    const profile=profiles[n]
    const [dark,mid,light]=[['#0c254f','#24579e','#f8fcff'],['#053d3b','#0d6965','#c0efda'],['#6d3323','#ac5022','#ffebc1']][n]
    const radius=u=>{
        const k=Math.min(11,Math.max(0,Math.floor(u*12))),v=u*12-k
        const a=profile[Math.max(0,k-1)],b=profile[k],d=profile[k+1],e=profile[Math.min(12,k+2)]
        return b+.5*v*(d-a+v*(2*a-5*b+4*d-e+v*(3*b-3*d+e-a)))
    }
    c.save();c.translate(x,y);c.scale(h/310,h/310);c.translate(0,-310)
    const border=seq(161,i=>[radius(i/160),310*i/160])
    oval(c,0,309,profile[12],8,mid)
    path(c,[...border,...border.reverse().map(([x,y])=>[-x,y])],light,dark,.7)
    c.clip()
    // Horizontal scan lines follow the lathe profile. Motifs use the same surface.
    const glaze=gradient(c,-100,0,100,0,dark,mid,light,light,light,light,light,mid,dark)
    for(let i=0;i<310;i++) {
        const u=i/310,r=radius(u)
        c.save();c.scale(r/100,1);c.globalAlpha=.71
        c.fillStyle=glaze;c.fillRect(-100,i,200,1.2)
        const slope=radius(u+.003)-r
        c.fillStyle=slope>0?'#ffffff':'#0b224e';c.globalAlpha=Math.min(.32,abs(slope)*.15)
        c.fillRect(-100,i,200,1.45);c.restore()
    }
    function point(a,u){const r=radius(u);return [r*sin(a),310*u+r*.105*cos(a)]}
    for(const u of [.018,.054,.068,.19,.205,.32,.333,.834,.849,.895,.952,.964,.99]){
        const g=seq(81,j=>point(PI*(j/80-.5),u))
        path(c,g,null,u===.054||u===.849?'#ba8032':mid,u===.018||u===.895||u===.99?8:2)
    }
    for(let i=0;i<36;i++){
        const a=PI*(i/36-.5)
        path(c,[point(a,.225),point(a+.05,.308)],null,mid,1.2)
        path(c,[point(a,.901),point(a-.06,.947)],null,mid,1.2)
    }
    for(let k=0;k<3;k++){
        const curve=[]
        for(let j=0;j<120;j++){
            const a=PI*(j/119-.5)
            curve.push(point(a,.59+(.09+k*.033)*cos(4*(a-t)+k*2)))
        }
        path(c,curve,null,mid,k===0?2:1)
    }
    for(let j=0;j<14;j++){
        const a=j*tau/14+t,scale=cos(a)
        if(scale<0)continue
        const u=j%2?.457:.708
        c.save();c.translate(...point(a,u));c.scale(scale,.99)
        if(n===1){
            for(let k=0;k<5;k++){
                c.rotate(tau/5)
                path(c,[[0,2],[-9,16],[0,31],[9,16]],k%2?mid:dark,'#bb9c54')
                path(c,[[0,3],[0,29]],null,light,1)
            }
        }else if(n===2){
            for(let k=0;k<3;k++){
                c.rotate(tau/3)
                path(c,seq(78,j=>[13+(16-j*.2)*cos(j*.105),4+(16-j*.2)*sin(j*.105)]),null,mid,2.8)
            }
        }else for(let k=0;k<8;k++){
            c.rotate(PI/4)
            oval(c,0,15,6,14,k%2?mid:dark)
            oval(c,0,13,1,10,'#eeefe48c')
        }
        oval(c,0,0,7,7,'#cf9636',light,1.4)
        c.restore()
    }
    c.globalAlpha=.36
    for(const [a,d] of [[-.57,.18],[-.3,.04],[1.18,.079]]){
        const patch=seq(150,j=>point(a,j/150))
        path(c,[...patch,...seq(150,j=>point(a+d*(.72+.27*sin(j/11)),(149-j)/150))],'white')
    }
    c.restore()
    const r=profile[0]*h/310
    oval(c,x,y-h,r,r*.16,dark,light,1.8)
    oval(c,x,y-h+1,r*.84,r*.083,mid,'#bd9141',1.2)
}
function porcelain(c,t,m) {
    const brass=gradient(c,35,0,605,0,'#6d4822','#f1d9a4','#8a521e','#f1d9a4','#75471b')
    const deep=gradient(c,0,0,640,0,'#0d2d4a','#1c5673','#24556b','#092340')
    for(let i=0;i<3;i++){
        const x=[114,320,526][i],y=i===1?378:409,h=i===1?329:219
        const n=(m+i+2)%3
        shadow(c,x,y+30,134,29,'#041c359e')
        c.fillStyle=deep;c.fillRect(x-99,y,198,24)
        oval(c,x,y+24,99,15,deep,brass,2)
        oval(c,x,y,99,15,'#235976',brass,2)
        shadow(c,x,y+4,95,14,'#001020de')
        vase(c,n,x,y,h,t*(n%2?-.52:.65))
    }
}
function pulse(c,t,m){
    const radius=268,center=339,ratio=.51
    const metal=gradient(c,52,0,588,0,'#37211a','#a46639','#efcb87','#553222','#321d19','#9d683f','#3c2320')
    shadow(c,327,402,327,155,'#602c16b0')
    oval(c,320,center+30,radius,ratio*radius,metal)
    c.fillStyle=metal;c.fillRect(52,center,536,30)
    oval(c,320,center,radius,radius*ratio,metal,'#533127',1.9)
    oval(c,320,center,radius-5,(radius-5)*ratio,'#542d1d','#efcc88',2)
    oval(c,320,center+5,250,126,gradient(c,320,217,320,462,'#c79359','#ffecba','#e4ba7e'),'#582c1b',1.7)
    for(let i=0;i<1350;i++){
        const a=i*2.4, r=sqrt(i/1350)*246
        c.fillStyle=i%2?'#87542c48':'#fffad5d7'
        c.fillRect(320+cos(a)*r,344+sin(a)*r*.5,1.9,.9)
    }
    const p=[8,5,3][m], q=[7,3,2][m]
    function locus(a){
        const r=110*(.87+.13*cos(.34*a)),x=r*(cos(p*a)+cos(q*a)),z=r*(sin(p*a)-sin(q*a))
        return [320+x,344+z*.51]
    }
    const a=t*.44+.33
    const trace=seq(1000,j=>locus(a-(999-j)*tau/1160))
    path(c,trace.map(([x,y])=>[x,y+2]),null,'#fff3ca',4)
    path(c,trace,null,'#c58f4d',3.7)
    path(c,trace,null,'#794124',1.5)
    const [x,y]=trace[999]
    shadow(c,x+17,y-2,54,11,'#783c29ae')
    const top=[318,20],dx=x-318,dy=y-20
    c.save();c.translate(x,y);c.rotate(-Math.atan2(dx,dy))
    const line=hypot(dx,dy)
    path(c,[[0,-line],[0,-61]],null,'#392219',4)
    path(c,[[-1,-line],[-1,-61]],null,'#e6b560',1.3)
    path(c,[[-19,-26],[0,0],[19,-26]],metal,'#462b1c')
    c.fillStyle=metal;c.fillRect(-7,-90,14,40)
    bead(c,[0,-47],36,'#ef6429','#6d1310')
    oval(c,0,-46,36,6,null,'#ffc371',2)
    c.restore()
    path(c,[[206,20],[430,20]],null,'#331d18',6)
    bead(c,top,13,'#f7b954','#62351f')
}
const studies={
    cadence:[cadence,466,['Ridge','Ripple','Surge'],'Sweep the terrain',.66],
    frame:[frame,523,['XW','YW','ZW'],'Rotate the tesseract',.42],
    mobius:[mobius,490,['½ turn','1½ turns','2½ turns'],'Race the beads',.65],
    porcelain:[porcelain,466,['Cobalt','Jade','Amber'],'Turn the pottery',.48],
    pulse:[pulse,535,['8 ∶ 7','5 ∶ 3','3 ∶ 2'],'Swing the pendulum',.74]
}
export function mount(host,spec){
    const id=spec.id.slice(5),[paint,H,choices,action,speed]=studies[id]
    const play=action.split(' ')[0]
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const abort=new AbortController()
    const on=(el,ev,fn)=>el.addEventListener(ev,fn,{signal:abort.signal})
    host.innerHTML='<canvas class="study6" tabindex="0"></canvas><div class="tools6"><button type="button" class="run6"></button>'+choices.map(s=>'<button type="button">'+s+'</button>').join('')+'</div>'
    const canvas=host.firstElementChild,[button,...variants]=host.querySelectorAll('button')
    canvas.style.aspectRatio='640/'+H
    canvas.setAttribute('aria-label',action+'. Drag or use arrow keys. Space toggles motion. Home resets.')
    const c=canvas.getContext('2d')
    let playing=!media.matches,mode=0,t=0,raf=0,last=0,visible=true,grab
    function draw(){
        const width=Math.max(1,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)))
        if(canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*H/640)}
        c.save();c.scale(canvas.width/640,canvas.height/H)
        c.clearRect(0,0,640,H)
        paint(c,t,mode)
        c.restore()
    }
    function tick(now){
        raf=0
        if(!last||now-last>33){
            if(last)t+=(now-last)*.001*speed
            last=now;draw()
        }
        schedule()
    }
    function schedule(){
        if(visible&&playing&&!grab&&!document.hidden){
            if(!raf)raf=requestAnimationFrame(tick)
        }else{cancelAnimationFrame(raf);raf=0;last=0}
    }
    function controls(){
        button.textContent=playing?'Pause':play
        button.setAttribute('aria-label',playing?'Pause motion':action)
        button.title=playing?'Pause motion':action
        variants.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)))
        draw();schedule()
    }
    variants.forEach((b,i)=>on(b,'click',()=>{mode=i;controls()}))
    on(button,'click',()=>{playing=!playing;controls()})
    on(canvas,'pointerdown',e=>{
        if(e.button!==0||grab)return
        grab={x:e.clientX,id:e.pointerId,t}
        canvas.setPointerCapture(e.pointerId);schedule()
    })
    on(canvas,'pointermove',e=>{
        if(grab?.id!==e.pointerId)return
        t=grab.t+(e.clientX-grab.x)*7/canvas.clientWidth
        draw()
    })
    on(canvas,'lostpointercapture',()=>{grab=null;schedule()})
    on(canvas,'keydown',e=>{
        if(e.key==='Home'){mode=0;t=0}
        else if(e.key===' ')playing=!playing
        else if(e.key==='ArrowLeft')t-=.22
        else if(e.key==='ArrowRight')t+=.22
        else if(e.key==='ArrowUp')mode=(mode+1)%3
        else if(e.key==='ArrowDown')mode=(mode+2)%3
        else return
        e.preventDefault();controls()
    })
    on(media,'change',()=>{playing=!media.matches;controls()})
    on(document,'visibilitychange',schedule)
    const size=new ResizeObserver(draw)
    size.observe(canvas)
    const observer=new IntersectionObserver(([v])=>{visible=v.isIntersecting;schedule()})
    observer.observe(host)
    controls()
    return ()=>{abort.abort();size.disconnect();observer.disconnect();cancelAnimationFrame(raf);host.replaceChildren()}
}
