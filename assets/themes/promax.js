// A small brass orrery set into the arch. Rings, axis and planets all share
// one 3D coordinate system. Paint short metal segments in camera depth order.
window.HomepagePromax = function (host) {
    const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
    if(!c)return;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const events=new AbortController();
    const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:events.signal});
    const {sin,cos,max,min,PI,abs,hypot}=Math, tau=2*PI;
    const clamp=(v,a,b)=>max(a,min(v,b));
    const w=378,h=276;
    canvas.tabIndex=0;
    canvas.title='Drag or use the arrow keys to turn the sphere. Enter winds the orbits. Home resets.';
    canvas.setAttribute('role','button');
    canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Enter Space Home');
    canvas.setAttribute('aria-label','Brass armillary sphere. '+canvas.title);
    const wind=document.createElement('button');
    wind.type='button';
    wind.className='wind-orbits';
    wind.setAttribute('aria-label','Wind the orrery');
    wind.innerHTML='<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M19 4v6h-6m6 0a8 8 0 1 0 0 6"/><circle cx="11" cy="12" r="2.5"/></svg><span>Wind</span>';
    const open=document.createElement('button');
    open.type='button';
    open.className='wind-orbits map-mode';
    open.textContent='Unfold';
    open.setAttribute('aria-pressed','false');
    host.append(canvas,wind,open);
    let spread=0,flat=false;
    function mapMode(state){
        flat=state;
        open.setAttribute('aria-pressed',String(state));
        open.textContent=state?'Fold':'Unfold';
        schedule();
    }
    on(open,'click',()=>mapMode(!flat));
    let yaw=0,tilt=0,angle=0,from=0,goal=0,step=1,last=0,raf=0;
    let opening=motion.matches?1:0,visible=true,disposed=false,drag=null;
    const brass=['#72401e','#ae7338','#efd394','#a86932','#704420','#ffdb85','#885022'];
    const planetColors=[
        ['#ffffdf','#ffe594','#f7ad39','#b9580f','#5a2708'],
        ['#eeffff','#81d2de','#397790','#193955','#061727'],
        ['#fff7c7','#f6aa70','#cb6036','#713527','#3d1920'],
        ['#fffbee','#cccbd6','#838294','#433b46','#231d24'],
        ['#fff8d7','#ffcf80','#c59752','#8e4824','#512612']
    ];
    const turn=([x,y,z],a)=>[x*cos(a)-z*sin(a),y,x*sin(a)+z*cos(a)];
    const pitch=([x,y,z],a)=>[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];
    const roll=([x,y,z],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
    const add=([x,y,z],[a,b,d])=>[x+a,y+b,z+d];
    function palette(g,colors){
        colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
        return g;
    }
    function circle(x,y,r,fill,width=0){
        c.beginPath();c.arc(x,y,r,0,tau);
        if(width){c.strokeStyle=fill;c.lineWidth=width;c.stroke();}
        else{c.fillStyle=fill;c.fill();}
    }
    function line(x,y,a,b,color,width=1){
        c.beginPath();c.moveTo(x,y);c.lineTo(a,b);
        c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    function glow(x,y,r,color){
        const g=c.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,color);g.addColorStop(1,'#e6891d00');
        circle(x,y,r,g);
    }
    function sphere(x,y,r,index){
        const light=c.createRadialGradient(x-r*.48,y-r*.47,.2,x-r*.15,y-r*.13,r*1.19);
        circle(x,y,r+.55,'#291608');
        circle(x,y,r,palette(light,planetColors[index]));
        circle(x,y,r-.1,'#fff1b880',.67);
        if(index===0){
            c.save();
            c.clip();
            for(let i=0;i<220;i++){
                const d=1+r*((i*.683)%1);
                circle(x+d*cos(i*3.88),y+d*sin(i*3.88),.25+abs(cos(i))*.46,i%3?'#fff8c959':'#e178372e');
            }
            c.restore();
        }else circle(x-r*.34,y-r*.5,r*.16,'#fff8de94');
    }
    function star(x,y,r,color){
        c.beginPath();c.moveTo(x,y-r);
        c.lineTo(x+r*.21,y-r*.21);c.lineTo(x+r,y);c.lineTo(x+r*.21,y+r*.21);
        c.lineTo(x,y+r);c.lineTo(x-r*.21,y+r*.21);c.lineTo(x-r,y);c.lineTo(x-r*.21,y-r*.21);
        c.closePath();c.fillStyle=color;c.fill();
    }
    function draw(){
        c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
        c.clearRect(0,0,w,h);c.translate(w*.5,117);
        const intro=(1-opening)**3;
        const axis=p=>pitch(turn(p,(yaw-.52*intro)*(1-spread)),(tilt+.09*intro)*(1-spread));
        // The two lateral scales counter-rotate with the spindle.
        for (const sign of [-1,1]) {
            const x=sign*143;
            circle(x,0,33,'#0c2434');
            for(const r of [20,28,32])circle(x,0,r,'#bc9157',.55);
            for(let i=0;i<32;i++) {
                const a=tau*i/32+sign*(yaw+angle)/4;
                line(x+cos(a)*21,sin(a)*21,x+cos(a)*(i%4?24:28),sin(a)*(i%4?24:28),'#cfac72',.75);
                if(i%8===0)star(x+cos(a)*28,sin(a)*28,2.6,'#fff0b4');
            }
            const a=sign*(yaw+angle)*.55;
            glow(x,0,19,'#ffa857a0');
            sphere(x+9*cos(a),9*sin(a),6,sign===1?1:2);
            sphere(x-6*cos(a),-6*sin(a),3,3);
            for(const k of [-1,1]){
                line(x,k*38,x,k*74,'#956f46',.65);
                star(x,k*78,5,'#efc78c');
                star(x,k*50,2,'#efc78c');
            }
        }
        const gold=palette(c.createLinearGradient(-92,-92,93,93),brass);
        const base=palette(c.createLinearGradient(-37,0,42,0),brass);
        const deep=c.createRadialGradient(-25,-43,10,0,0,111);
        deep.addColorStop(0,'#283849');deep.addColorStop(.68,'#16212c');deep.addColorStop(1,'#080c17');
        // Fixed housing, back plate and engraved scale.
        c.save();c.scale(1,.16);circle(0,898,67,'#0c080556');c.restore();
        c.fillStyle=base;c.fillRect(-9,90,18,49);
        for(const [width,y,height] of [[58,137,7],[48,133,6],[25,128,6],[14,123,7],[11,113,8]]){
            c.fillStyle=base;c.fillRect(-width,y,width*2,height);
            line(-width,y,width,y,'#eac378',1);
            line(-width,y+height,width,y+height,'#512d0f',1.2);
        }
        for(const s of [-1,1]){
            line(s*119,0,s*99,0,'#945632',9);
            line(s*119,-2,s*99,-2,'#f9dfa2',2);
            sphere(s*119,0,5,4);
        }
        circle(0,0,109,'#231805');
        circle(0,0,108,gold,1.5);
        circle(0,0,106,deep);
        for(let i=0;i<144;i++){
            const a=i*PI/72;
            const radius=i%6?101:98;
            line(radius*cos(a),radius*sin(a),105*cos(a),105*sin(a),i%6?'#ac8046':'#ebd197',i%6?.67:1.33);
        }
        circle(0,0,96,gold,.96);
        for(let i=0;i<127;i++){
            const a=i*2.39996,r=95*Math.sqrt(i/129);
            if(i%17===0)star(cos(a)*r,sin(a)*r,2.4,'#ffe3a8');
            else circle(cos(a)*r,sin(a)*r,i%7?.44:.77,'#cda469b0');
        }
        glow(0,0,69,'#ef91196b');
        for(let i=0;i<40;i++){
            const a=i*tau/40+angle*.075,r=26+(i%4===0?9:i%2?1:4);
            line(22*cos(a),22*sin(a),r*cos(a),r*sin(a),'#ffb44974',.81);
        }
        const segments=[];
        function arc(fn,width,luster,ticks=0,n=112){
            let p=fn(0);
            for(let i=1;i<=n;i++){
                const a=i*tau/n,q=fn(a);
                const tone=clamp(.52+.36*cos(a*2.02-.8)+.31*sin(a*4.05+2.5)+.1*sin(a*14)+p[2]*.0015,.03,1);
                segments.push({z:(p[2]+q[2])/2,p,q,width,luster,tone,tick:ticks&&i%ticks===0});
                p=q;
            }
        }
        function ball(p,r,index){
            segments.push({z:p[2],p,r,index});
        }
        const plane=(a,r,lean,pole)=>axis(roll(pitch([(r+(r>82?spread*(r-95)*.65:0))*cos(a),0,r*sin(a)],lean*(1-spread)+PI*.5*spread),pole+yaw*spread));
        // Brass meridians. The wide belt carries individual graduation cuts.
        arc(a=>plane(a,91,1.17,-.44),2.3,1);
        arc(a=>plane(a,93,.50,-.46),6.6,1,2,160);
        arc(a=>plane(a,90,-.27,.65),2.2,1);
        arc(a=>plane(a,84,.41,1.12),1.9,1);
        const axle=u=>axis(roll([0,u*(1-spread),0],-.46));
        for(let i=-24;i<24;i++){
            const p=axle(i*4),q=axle((i+1)*4);
            segments.push({p,q,z:(p[2]+q[2])*.5,width:3.6,luster:1,tone:.64});
        }
        if(spread<.85){ball(axle(96),4,4);ball(axle(-96),4,4);}
        ball([0,0,0],20,0);
        const worlds=[
            [45,.87,.36,angle*1.43+3.65,6.8,2],
            [68,-.65,-.23,angle*.92-.67,10,1],
            [79,.59,.64,angle*.49+.49,8.8,4]
        ];
        for(const [r,lean,pole,a,size,index] of worlds){
            const path=t=>plane(t,r,lean,pole),p=path(a);
            arc(path,.96,0);
            ball(p,size,index);
            if(index===1){
                const around=t=>add(p,plane(t,18,.58,-.6));
                arc(around,.68,0,0,52);
                ball(around(1.7-angle*2.18),3.2,3);
            }
            if(index===4)arc(t=>add(p,plane(t,12,.2,-.31)),1.5,1,0,60);
        }
        c.lineCap='round';
        segments.sort((a,b)=>a.z-b.z);
        for(const piece of segments){
            const {p:[x,y],q,width,tick,r,index,tone:t,luster}=piece;
            if(r){sphere(x,y,r,index);continue;}
            const [u,v]=q;
            if(!luster){line(x,y,u,v,'#cfac72a8',width);continue;}
            const d=hypot(u-x,v-y)||1,nx=(v-y)/d,ny=(x-u)/d;
            const bright=~~(108+146*t);
            const sd=width*.25;
            const color='rgb('+bright+','+~~(54+t*164)+','+~~(14+t*132)+')';
            line(x,y,u,v,'#422309',width+.86);
            line(x,y,u,v,color,width);
            line(x+nx*sd,y+ny*sd,u+nx*sd,v+ny*sd,'#fff6c9aa',width*.21);
            if(tick)line(x+nx*2,y+ny*2,x-nx*.85,y-ny*.85,'#542c12b8',.83);
        }
        c.lineCap='butt';
        for(const i of [-1,1]){
            star(0,i*106,8,'#edce88');
            star(i*108,0,6,'#fddda3');
            star(i*135,0,3.6,'#edc679');
        }
    }
    function schedule(){if(!raf&&!disposed&&visible&&!document.hidden)raf=requestAnimationFrame(tick);}
    function tick(now){
        raf=0;
        if(disposed||!visible||document.hidden)return;
        const dt=last?min(.08,(now-last)/1000):.016;last=now;
        opening=motion.matches?1:min(1,opening+dt/1.55);
        spread+=(Number(flat)-spread)*(motion.matches?1:min(1,dt*7));
        if(abs(spread-Number(flat))<.002)spread=Number(flat);
        step=motion.matches?1:min(1,step+dt/3.35);
        angle=from+(goal-from)*(1-(1-step)**3);
        draw();
        if(step<1||opening<1||spread!==Number(flat))schedule();else last=0;
    }
    function resize(){
        const ratio=min(devicePixelRatio||1,2.5);
        canvas.width=max(1,Math.round(canvas.clientWidth*ratio));
        canvas.height=max(1,Math.round(canvas.clientWidth*ratio*h/w));
        schedule();
    }
    function advance(){
        opening=1;from=angle;goal=angle+PI*1.36;step=0;schedule();
    }
    function move(a,b){
        yaw=a;tilt=clamp(b,-1.32,1.32);opening=1;schedule();
    }
    on(wind,'click',advance);
    on(canvas,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return;
        drag={x:e.clientX,y:e.clientY,yaw,tilt,moved:false};
        canvas.setPointerCapture(e.pointerId);
    });
    on(canvas,'pointermove',e=>{
        if(!drag||!e.isPrimary)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(!drag.moved&&hypot(dx,dy)<5)return;
        drag.moved=true;
        const factor=5.6/canvas.clientWidth;
        move(drag.yaw-dx*factor,drag.tilt-dy*factor*.75);
    });
    on(canvas,'pointerup',e=>{if(e.isPrimary&&drag&&!drag.moved)advance();drag=null;});
    on(canvas,'lostpointercapture',()=>{drag=null;});
    on(canvas,'click',e=>{if(!e.detail)advance();});
    on(canvas,'keydown',e=>{
        if(e.metaKey||e.altKey||e.ctrlKey)return;
        switch(e.key){
            case 'ArrowRight': move(yaw-.21,tilt);break;
            case 'ArrowLeft': move(yaw+.21,tilt);break;
            case 'ArrowUp': move(yaw,tilt+.16);break;
            case 'ArrowDown': move(yaw,tilt-.16);break;
            case 'Enter':case ' ': if(!e.repeat)advance();break;
            case 'Home': mapMode(false);step=1;angle=goal=from=0;move(0,0);break;
            default:return;
        }
        e.preventDefault();e.stopPropagation();
    });
    function wake(){
        if(visible&&!document.hidden)schedule();
        else{cancelAnimationFrame(raf);raf=last=0;}
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake();});
    const size=new ResizeObserver(resize);
    observer.observe(host);size.observe(canvas);
    on(document,'visibilitychange',wake);on(motion,'change',wake);
    resize();
    return ()=>{
        disposed=true;cancelAnimationFrame(raf);
        size.disconnect();observer.disconnect();events.abort();
    };
};
