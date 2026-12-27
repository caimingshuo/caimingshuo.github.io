// A typographic relief in three states: the monogram, an equal-armed
// cross and a wave. All three are built from the same 19 x 11 pin bed.
window.HomepageSwiss = function(host) {
    'use strict';
    const presets = ['MC','Cross','Wave'];
    host.innerHTML='<canvas tabindex="0" aria-label="Relief. Drag or use the arrows to turn. Enter changes the pattern. Home resets."></canvas><div role="group" aria-label="Relief pattern"></div>';
    const canvas=host.firstChild;
    const ctx=canvas.getContext('2d');
    if (!ctx) {host.remove();return;}
    const { sin, cos, min, max, exp, abs, hypot } = Math;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const mc=[
        '1100001100111110','1110011101100011','1111111101100000',
        '1101101101100000','1100001101100000','1100001101100011','1100001100111110'
    ];
    const pins=[];
    for(let v=0;v<11;v++)for(let u=0;u<19;u++) {
        const x=u-9,z=v-5;
        const ink=mc[v-2]?.[u-1]==='1';
        pins.push({x,z,values:[ink?3.85:0,min(abs(x),abs(z))<=1&&max(abs(x),abs(z))<=4?4.2:0,
            2.05+1.9*cos(hypot(x,z)*.93)],h:ink?3.85:0});
    }
    const buttons=presets.map((text,i)=>{
        const button=document.createElement('button');
        button.type='button';button.textContent=text;
        button.onclick=()=>choose(i);
        host.lastChild.appendChild(button);
        return button;
    });
    const sides=['#9f0714','#c90b20','#b00412','#df1120'];
    const paper=['#b7b2ac','#d3d0ca','#c7c3ba','#dddcd6'];
    const clamp=(t,lo,hi)=>max(lo,min(t,hi));
    let angle=-.29,pitch=.86,yaw=angle,tilt=pitch,hand,mode=0,raf=0,last=0,visible=true;
    function draw(now) {
        raf=0;
        if(!visible || document.hidden)return;
        const ease=reduce.matches||hand?1:1-exp(-min(64,now-last)/92);
        last=now;
        angle+=(yaw-angle)*ease;pitch+=(tilt-pitch)*ease;
        let busy=abs(yaw-angle)+abs(tilt-pitch)>.001;
        const ca=cos(angle),sa=sin(angle),ct=cos(pitch),st=sin(pitch);
        const unit=min(canvas.width/(19.5*abs(ca)+11.8*abs(sa)),canvas.height/((11.3*abs(ca)+19.6*abs(sa))*st+5.4*ct));
        const cx=canvas.width*.5,cy=canvas.height*.5+1.65*unit*ct;
        ctx.clearRect(0,0,canvas.width,canvas.height);
        function project(x,h,z){return [cx+(x*ca+z*sa)*unit,cy+((z*ca-x*sa)*st-h*ct)*unit];}
        function fill(points,col){
            ctx.beginPath();ctx.moveTo(...points[0]);
            for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
            ctx.closePath();ctx.fillStyle=col;ctx.fill();
        }
        for(const pin of pins){
            const diff=pin.values[mode]-pin.h;
            pin.h+=diff*ease;
            if(abs(diff)>.001)busy=true;
            pin.d=pin.z*ca-pin.x*sa;
        }
        pins.sort((a,b)=>a.d-b.d);
        for(const {x,z,h} of pins) {
            const r=.456;
            const top=[],base=[];
            for(const [u,v] of [[-r,-r],[r,-r],[r,r],[-r,r]]) {
                top.push(project(x+u,h,z+v));base.push(project(x+u,-.55,z+v));
            }
            const red=h>.23;
            const inks=red?sides:paper;
            for(const i of [ca>0?2:0,sa<0?1:3]){
                const j=(i+1)%4;
                fill([base[i],base[j],top[j],top[i]],inks[i]);
            }
            fill(top,red?(h<1?'#fa6546':h<3?'#ff3f22':'#ee1520'):'#f0eee8');
        }
        if(busy)queue();
    }
    function queue(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw);}
    function choose(n){
        mode=n;
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
        queue();
    }
    canvas.onpointerdown=e=>{
        if(e.button||!e.isPrimary)return;
        canvas.setPointerCapture(e.pointerId);
        hand={x:e.clientX,y:e.clientY,yaw,tilt,id:e.pointerId};
    };
    canvas.onpointermove=e=>{
        if(!hand || hand.id!==e.pointerId)return;
        const dx=e.clientX-hand.x,dy=e.clientY-hand.y;
        hand.moved ||= hypot(dx,dy)>5;
        yaw=hand.yaw+dx/canvas.clientWidth*4;
        tilt=clamp(hand.tilt-dy/canvas.clientHeight*1.7,.25,1.57);queue();
    };
    canvas.onpointerup=()=>{if(hand && !hand.moved)choose((mode+1)%3);};
    canvas.onlostpointercapture=()=>{hand=null;};
    canvas.onkeydown=e=>{
        if(e.key==='ArrowLeft')yaw-=.15;
        else if(e.key==='ArrowRight')yaw+=.15;
        else if(e.key==='ArrowUp')tilt=min(1.57,tilt+.14);
        else if(e.key==='ArrowDown')tilt=max(.25,tilt-.14);
        else if(e.key==='Home'){yaw=-.29;tilt=.86;choose(0);}
        else if(e.key==='Enter'||e.key===' ')choose((mode+1)%3);
        else return;
        e.preventDefault();queue();
    };
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;queue();});
    const ro=new ResizeObserver(()=>{
        const dpr=min(2,devicePixelRatio*1.5);
        canvas.width=Math.round(canvas.clientWidth*dpr);
        canvas.height=Math.round(canvas.clientHeight*dpr);
        queue();
    });
    ro.observe(canvas);io.observe(host);choose(0);
    document.addEventListener('visibilitychange',queue);
    return ()=>{cancelAnimationFrame(raf);io.disconnect();ro.disconnect();document.removeEventListener('visibilitychange',queue);};
};
