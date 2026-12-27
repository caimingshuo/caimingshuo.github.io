// A 19 × 11 relief with three presets and a user-editable impression.
window.HomepageSwiss = function(host) {
    'use strict';
    const presets = ['MC','Cross','Wave','Draw'];
    host.innerHTML='<canvas tabindex="0" aria-label="Relief. Drag or use the arrows to turn. Enter changes the pattern. In Draw mode tap a tile, or move with arrows and press Enter to stamp. Press Turn to inspect the impression. Home resets."></canvas><div role="group" aria-label="Relief pattern"></div>';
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
            2.05+1.9*cos(hypot(x,z)*.93),ink?3.85:0],h:ink?3.85:0});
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
    let editing=false,custom=false,cursor={x:0,z:0},angle=-.24,pitch=.96,yaw=angle,tilt=pitch,hand,mode=0,raf=0,last=0,visible=true;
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
            const u=mode===2&&!reduce.matches?2.05+1.9*cos(hypot(pin.x,pin.z)*.93-now*.0027):pin.values[mode];
            const diff=u-pin.h;
            pin.h+=diff*ease;
            if(abs(diff)>.001)busy=true;
            pin.d=pin.z*ca-pin.x*sa;
        }
        pins.sort((a,b)=>a.d-b.d);
        for(const pin of pins) {
            const {x,z,h}=pin;
            const r=.456;
            const top=[],base=[];
            for(const [u,v] of [[-r,-r],[r,-r],[r,r],[-r,r]]) {
                top.push(project(x+u,h,z+v));base.push(project(x+u,-.55,z+v));
            }
            pin.face=top;
            const red=h>.23;
            const inks=red?sides:paper;
            for(const i of [ca>0?2:0,sa<0?1:3]){
                const j=(i+1)%4;
                fill([base[i],base[j],top[j],top[i]],inks[i]);
            }
            const active=editing&&cursor.x===x&&cursor.z===z;
            fill(top,red?(h<1?'#ff9267':h<3?'#ff4d27':'#fa231e'):'#fffdf8');
            if(active){ctx.lineWidth=3;ctx.strokeStyle='#191617';ctx.stroke();}

        }
        if(busy||mode===2&&!reduce.matches)queue();
    }
    function queue(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw);}
    function choose(n){
        const prev=editing;
        editing=n===3&&!editing;
        if(editing){
            if(!custom)for(const pin of pins)pin.values[3]=pin.values[mode]>2.5?3.85:0;
            custom=true;yaw=0;tilt=1.54;
        }else if(prev){yaw=-.24;tilt=.96;}
        mode=n;
        buttons[3].textContent=editing?'Turn':'Draw';
        canvas.style.touchAction=editing?'none':'pan-y';
        host.lastChild.dataset.label=['19 × 11','Cross','Wave',editing?'Tap to ink':'Relief'][mode];
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
        queue();
    }
    function stamp(e){
        const box=canvas.getBoundingClientRect();
        const mx=(e.clientX-box.left)*canvas.width/box.width,my=(e.clientY-box.top)*canvas.height/box.height;
        // Pick the nearest projected cap, testing in reverse depth order.
        const pin=pins.findLast(p=>{
            if(!p.face)return false;
            const [a,,b]=p.face;
            return abs(mx-(a[0]+b[0])/2)<abs(a[0]-b[0])*.56&&abs(my-(a[1]+b[1])/2)<abs(a[1]-b[1])*.56;
        });
        if(!pin)return;
        hand.value??=pin.values[3]?0:3.85;
        pin.values[3]=hand.value;cursor={x:pin.x,z:pin.z};queue();
    }
    canvas.onpointerdown=e=>{
        if(e.button||!e.isPrimary)return;
        canvas.setPointerCapture(e.pointerId);
        hand={x:e.clientX,y:e.clientY,yaw,tilt,id:e.pointerId};
        if(editing)stamp(e);
    };
    canvas.onpointermove=e=>{
        if(!hand || hand.id!==e.pointerId)return;
        if(editing)return stamp(e);
        const dx=e.clientX-hand.x,dy=e.clientY-hand.y;
        hand.moved ||= hypot(dx,dy)>5;
        yaw=hand.yaw+dx/canvas.clientWidth*4;
        tilt=clamp(hand.tilt-dy/canvas.clientHeight*1.7,.25,1.57);queue();
    };
    canvas.onpointerup=()=>{if(!editing && hand && !hand.moved)choose((mode+1)%3);};
    canvas.onlostpointercapture=()=>{hand=null;};
    canvas.onkeydown=e=>{
        if(editing&&e.key!=='Home'){
            if(e.key==='ArrowLeft')cursor.x=max(-9,cursor.x-1);
            else if(e.key==='ArrowRight')cursor.x=min(9,cursor.x+1);
            else if(e.key==='ArrowUp')cursor.z=max(-5,cursor.z-1);
            else if(e.key==='ArrowDown')cursor.z=min(5,cursor.z+1);
            else if(e.key==='Enter'||e.key===' '){
                const pin=pins.find(p=>p.x===cursor.x&&p.z===cursor.z);
                pin.values[3]=pin.values[3]?0:3.85;
            }else return;
        }else if(e.key==='ArrowLeft')yaw-=.15;
        else if(e.key==='ArrowRight')yaw+=.15;
        else if(e.key==='ArrowUp')tilt=min(1.57,tilt+.14);
        else if(e.key==='ArrowDown')tilt=max(.25,tilt-.14);
        else if(e.key==='Home'){custom=false;yaw=-.24;tilt=.96;choose(0);}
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
    reduce.addEventListener('change',queue);
    return ()=>{cancelAnimationFrame(raf);io.disconnect();ro.disconnect();document.removeEventListener('visibilitychange',queue);reduce.removeEventListener('change',queue);};
};
