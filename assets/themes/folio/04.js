// Folding paper rotors. Project ridges and valleys independently, shade each
// triangular facet against a fixed light and sort by camera-space depth.
export function mount(host, spec, start) {
    host.innerHTML = `<div class="workshop-stage"><canvas role="button" tabindex="0"
        aria-label="Drag or use the arrows to spin the paper wheels. Press Enter for wind or Home to reset."></canvas></div>
        <div class="workshop-controls">
            <button type="button" data-key="west" aria-label="Blow west">←</button>
            <button type="button" data-key="gust">Send a gust</button>
            <button type="button" data-key="east" aria-label="Blow east">→</button>
            <button type="button" data-key="fold" aria-label="Change blade count">8 blades</button>
        </div>`;
    const canvas=host.querySelector('canvas'),c=canvas.getContext('2d');
    if(!c){host.replaceChildren(); start();return}
    const fold=host.querySelector('[data-key=fold]');
    const abort=new AbortController(),opt={signal:abort.signal},motion=matchMedia('(prefers-reduced-motion: reduce)');
    const {sin,cos,PI,min,max,hypot}=Math;
    let w,h,angle=0,speed=0,last=0,frame=0,visible=true,count=8,drag,tilt=.19;
    function wheel(x,y,r,a,yaw,offset){
        const pieces=[];
        function project(theta,d,z){
            const u=cos(theta)*d,v=sin(theta)*d;
            const q=u*sin(yaw)+z*cos(yaw);
            const scale=r/(1-q*.23);
            return [x+(u*cos(yaw)-z*sin(yaw))*scale,y+v*scale,q];
        }
        function facet(p,q,s,hue,shade){
            const u=q.map((v,i)=>v-p[i]),v=s.map((v,i)=>v-p[i]);
            const nx=(u[1]*v[2]-u[2]*v[1])*r,ny=(u[2]*v[0]-u[0]*v[2])*r,nz=u[0]*v[1]-u[1]*v[0];
            const light=(-nx*.52-ny*.55+nz*.6)/(hypot(nx,ny,nz)||1);
            const lum=shade+18*light;
            const color=c.createLinearGradient(p[0],p[1],s[0],s[1]);
            color.addColorStop(0,'hsl('+hue+' 86% '+(lum-13)+'%)');
            color.addColorStop(1,'hsl('+(hue+9)+' 99% '+(lum+9)+'%)');
            pieces.push({p,q,s,color,z:p[2]+q[2]+s[2]});
        }
        const step=2*PI/count;
        for(let i=0;i<count;i++){
            const k=a+i*step,H=[352,16,41,171,195,224,277,330][(offset+i)%8];
            const root=project(k,.015,.06),tip=project(k,1,-.03);
            const fold=project(k+step*.63,.74,.27),valley=project(k+step*.78,.44,-.06);
            const inner=project(k+step*.07,.36,.36);
            const left=project(k-step*.42,.63,.1);
            facet(root,left,tip,H,49);
            facet(root,tip,inner,H,58);
            facet(inner,tip,fold,H,61);
            facet(inner,fold,valley,H,46);
            facet(root,inner,valley,H,42);
        }
        pieces.sort((a,b)=>a.z-b.z);
        for(const {p,q,s,color} of pieces){
            c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineTo(s[0],s[1]);c.closePath();
            c.fillStyle=color;c.fill();c.strokeStyle='#fff6e373';c.lineWidth=.7;c.stroke();
        }
        c.beginPath();c.arc(x,y,r*.098,0,2*PI);
        const g=c.createRadialGradient(x-r*.03,y-r*.03,0,x,y,r*.1);
        g.addColorStop(0,'#fffde5');g.addColorStop(.42,'#ffe17d');g.addColorStop(.82,'#e98820');g.addColorStop(1,'#843d28');
        c.fillStyle=g;c.fill();c.stroke();
    }
    function paint(now){
        frame=0;
        if(!visible||document.hidden)return;
        const dt=min(.05,(now-last)*.001);last=now;
        if(motion.matches)speed=0;
        angle+=dt*speed;
        speed*=Math.exp(-2.1*dt);
        c.clearRect(0,0,w,h);
        const narrow=innerWidth<920;
        const scene=narrow?[[.12,.28,.15,1],[.86,.57,.18,4],[.48,.39,.34,0]]:
            [[.226,.77,.103,4],[.77,.22,.106,0],[.93,.78,.096,2],[.1,.345,.196,0],[.915,.47,.169,4]];
        for(const [px,py,pr] of scene){
            c.beginPath();c.moveTo(px*w,0);c.lineTo(px*w,py*h);c.strokeStyle='#ffe4b473';c.lineWidth=1;c.stroke();
            for(let j=1;j<py*h/27;j++){
                c.beginPath();c.arc(px*w,py*h-j*27,2.2,0,PI*2);c.fillStyle='#fdcf76';c.fill();
            }
        }
        for(const [px,py,pr,offset] of scene){
            const radius=pr*min(w,h*(narrow?1.05:1.9));
            const phase=angle*(.9+.1*offset)+py*7;
            wheel(px*w,py*h,radius,phase,tilt+.22*cos(phase),offset);
        }
        if(Math.abs(speed)>.025)queue();
    }
    function queue(){
        if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(paint);
    }
    function resize(){
        w=canvas.clientWidth;h=canvas.clientHeight;
        const scale=min(2,devicePixelRatio);
        canvas.width=w*scale;canvas.height=h*scale;
        c.setTransform(scale,0,0,scale,0,0);queue();
    }
    function gust(d){
        if(motion.matches)angle+=d*.68;
        else speed=d*10;
        queue();
    }
    function blades(n){count=n;fold.textContent=n+' blades';queue()}
    host.addEventListener('click',e=>{
        const key=e.target.dataset.key;
        if(key==='fold')blades(count===8?5:count===5?12:8);
        else if(key)gust(key==='west'?-1:1);
    },opt);
    canvas.addEventListener('keydown',e=>{
        if(e.key==='Home'){angle=speed=0;tilt=.19;blades(8)}
        else if(['ArrowLeft','ArrowDown'].includes(e.key))gust(-1);
        else if(['ArrowRight','ArrowUp','Enter',' '].includes(e.key))gust(1);
        else return;
        e.preventDefault();
    },opt);
    canvas.addEventListener('pointerdown',e=>{
        if(e.button||!e.isPrimary)return;
        canvas.setPointerCapture(e.pointerId);speed=0;drag={x:e.clientX,angle,dir:0};
    },opt);
    canvas.addEventListener('pointermove',e=>{
        if(!drag||!e.isPrimary)return;
        const dx=e.clientX-drag.x;
        angle=drag.angle+dx*.018;tilt=.68*sin(dx*.01+.27);drag.dir=Math.sign(dx);queue();
    },opt);
    canvas.addEventListener('pointerup',e=>{if(drag&&e.isPrimary)gust(drag.dir||(e.offsetX>w/2?1:-1))},opt);
    canvas.addEventListener('lostpointercapture',()=>drag=null,opt);
    motion.addEventListener('change',queue,opt);
    document.addEventListener('visibilitychange',queue,opt);
    const size=new ResizeObserver(resize),observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;queue()});
    size.observe(canvas);observer.observe(host);resize();
    return ()=>{abort.abort();size.disconnect();observer.disconnect();cancelAnimationFrame(frame)};
}
