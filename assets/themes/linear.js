// Meridian · a bust constructed from individually deformable 3D section lines.
window.HomepageLinear = function(host) {
    'use strict';
    const {PI,cos,sin,exp,abs,min,max}=Math;
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
    if(!ctx) return;
    const tau=2*PI;
    // y, forehead / chin, occiput, half-width and the central facial ridge.
    // Interpolate the profile before modelling the eyes, cheekbones and mouth.
    const sections=[
        [-1.08,.04,.04,0,0],[-1.06,-.16,.24,.16,0],[-1,-.33,.45,.31,0],
        [-.87,-.506,.622,.462,0],[-.68,-.619,.739,.58,0],[-.505,-.657,.778,.635,0],
        [-.394,-.665,.788,.64,.004],[-.335,-.68,.785,.633,.012],
        [-.26,-.659,.778,.619,.044],[-.189,-.647,.766,.61,.098],
        [-.092,-.661,.747,.604,.175],[-.041,-.674,.728,.598,.209],
        [-.007,-.687,.715,.591,.184],[.022,-.692,.697,.581,.092],
        [.054,-.701,.674,.57,.018],[.092,-.713,.646,.557,.013],
        [.131,-.716,.617,.54,.051],[.157,-.714,.598,.531,.026],
        [.172,-.707,.583,.523,.009],[.197,-.704,.571,.513,.04],
        [.23,-.695,.548,.498,.033],[.268,-.682,.514,.481,0],
        [.324,-.699,.475,.453,.013],[.395,-.689,.441,.415,.018],
        [.445,-.651,.42,.384,.01],[.494,-.515,.416,.346,0],
        [.537,-.371,.424,.316,0],[.604,-.269,.44,.308,0],
        [.75,-.239,.48,.33,0],[.839,-.274,.564,.419,0],
        [.92,-.344,.635,.644,0],[1.03,-.444,.71,1.045,0],
        [1.16,-.505,.776,1.307,0],[1.35,-.582,.835,1.438,0]
    ];
    function profile(y) {
        let i=0;
        while(i<sections.length-2&&sections[i+1][0]<y)i++;
        const a=sections[max(i-1,0)],b=sections[i],c=sections[i+1],d=sections[min(i+2,sections.length-1)];
        const t=(y-b[0])/(c[0]-b[0]);
        return b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k]))));
    }
    const bell=(x,w)=>exp(-x*x/(w*w));
    const rows=115, columns=112, stride=columns+1;
    const vertices=new Float32Array(rows*stride*3), image=new Float32Array(vertices.length);
    let n=0;
    for(let i=0;i<rows;i++){
        const y=-1.08+2.43*i/(rows-1);
        const [,front,back,r,bridge]=profile(y);
        for(let j=0;j<=columns;j++){
            const a=tau*j/columns, u=cos(a),v=sin(a);
            let x=(front+back-(back-front)*u)/2, z=r*v;
            const side=abs(z),left=side-.246;
            if(u>0){
                const lids=y+.217+.011*left;
                const cheek=bell(side-.327,.17);
                // A broader mask below the brow, paired recesses and a convex lid.
                x-=.079*bell(y+.06,.45)*sin(a*2)**2;
                x+=.076*bell(lids,.064)*bell(left,.135);
                x-=.017*bell(lids+.101,.039)*bell(left,.173);
                x-=.039*bell(lids,.024)*bell(left,.089);
                x-=.045*cheek*bell(y+.058,.092);
                x-=bridge*bell(side,.072+.05*bell(y,.09)+.1*bell(y-.16,.1));
                x-=.043*bell(side-.079,.039)*bell(y,.032);
                x+=.034*bell(side-.144,.062)*bell(y-.175,.043);
            }
            const ear=bell(x-.127,.099)*bell(y+.049,.162);
            z+=Math.sign(v)*(.081*ear-.04*bell(x-.126,.054)*bell(y+.033,.091));
            vertices[n++]=x;vertices[n++]=y;vertices[n++]=z;
        }
    }

    // Rotate the complete volume, then project it. Each section retains its
    // depth when peeled away. Hidden spans receive a much dimmer thread.
    let w,h,ink,edge;
    // Three cameras on a common turntable. The outer views peel away
    // into rings whose radii follow the original facial contours.
    function draw(yaw,pitch,t,scan) {
        ctx.clearRect(0,0,w,h);
        ctx.globalCompositeOperation='lighter';
        const wide=w>h*1.58;
        const offset=wide?.302:.368;
        const r=w*offset;
        for (const side of [-1,1]) {
            render(yaw+side*(.95+t*.6),pitch*.4,t,scan,side*r,wide?.74:.39);
        }
        render(yaw,pitch,t,scan,0,1);
        ctx.globalAlpha=1;
        ctx.globalCompositeOperation='destination-in';
        ctx.fillStyle=edge;ctx.fillRect(0,0,w,h);
        ctx.globalCompositeOperation='source-over';
    }
    function render(yaw,pitch,t,scan,offset,weight) {
        const c=cos(yaw),s=sin(yaw),u=cos(pitch),v=sin(pitch);
        const scale=min(h*.388,w*.315)*weight*(1-.195*t);
        const cx=w*.5+offset,cy=h*.47;
        let k=0;
        for(let i=0;i<rows;i++){
            const q=i/(rows-1),a=t*((q-.5)*7.9+sin(q*18));
            const ca=cos(a),sa=sin(a);
            const stretch=1+t*(.32*sin(q*9)+.22),tilt=.54*t*cos(q*11);
            const dx=t*(.41*sin(q*6.7)-.23), dz=t*.43*cos(q*7);
            for(let j=0;j<=columns;j++){
                const x=vertices[k],y=vertices[k+1],z=vertices[k+2];
                const b=(x*ca-z*sa)*stretch+dx,d=z*ca+x*sa+dz;
                const X=b*c+d*s, Z=d*c-b*s;
                const height=y+tilt*z;
                const Y=height*u+Z*v, depth=Z*u-height*v, mag=scale/(1-depth*.145);
                // In the alternate projection each section winds onto a torus.
                const blend=rings?t:0;
                const phi=q*tau+yaw;
                const radius=1.05+.47*x;
                image[k++]=cx+(X*(1-blend)+blend*radius*cos(phi))*mag;
                image[k++]=cy+(Y*(1-blend)+blend*(radius*sin(phi)*cos(pitch)+.58*z*sin(pitch)))*mag;
                image[k++]=depth;
            }
        }
        ctx.strokeStyle=ink;
        const faded=new Path2D(),near=new Path2D(),mesh=new Path2D(),rim=new Path2D(),lights=new Path2D();
        let lastRight,lastLeft;
        for(let i=0;i<rows;i++){
            const p=i*stride*3;
            let left=p,right=p,lastPath;
            for(let j=0;j<columns;j++){
                const m=p+j*3,X=image[m],Y=image[m+1];
                if(X<image[left])left=m;
                if(X>image[right])right=m;
                const forward=image[m+3]>=X;
                const path=forward?near:faded;
                if(path!==lastPath)path.moveTo(X,Y);
                path.lineTo(image[m+3],image[m+4]);
                lastPath=path;
                if(forward && j%4===0 && i){
                    mesh.moveTo(X,Y);
                    mesh.lineTo(image[m-stride*3],image[m-stride*3+1]);
                }
                if(forward && (i*331+j*59)%121===0){
                    const r=.32+max(0,image[m+2])*.63;
                    lights.moveTo(X+r,Y);lights.arc(X,Y,r,0,tau);
                }
            }
            if(i){
                rim.moveTo(image[lastLeft],image[lastLeft+1]);rim.lineTo(image[left],image[left+1]);
                rim.moveTo(image[lastRight],image[lastRight+1]);rim.lineTo(image[right],image[right+1]);
            }
            lastLeft=left;lastRight=right;
        }
        function stroke(path,width,alpha) {ctx.lineWidth=width;ctx.globalAlpha=alpha*weight;ctx.stroke(path);}
        stroke(faded,.67,.14+t*.08);
        stroke(mesh,.72,.17*(1-t));
        stroke(near,1.18,.83);
        stroke(near,4.8,.067);
        stroke(rim,1.4,.88*(1-t));
        stroke(rim,7,.074*(1-t));
        ctx.fillStyle=ink;
        ctx.globalAlpha=.98;
        ctx.fill(lights);
        if(scan>0 && scan<1){
            const y=(scan*1.35-.19)*h;
            const beam=ctx.createLinearGradient(0,y-39,0,y+39);
            beam.addColorStop(0,'#80c5ff00');beam.addColorStop(.5,'#ddf1ff');beam.addColorStop(1,'#80c5ff00');
            ctx.strokeStyle=beam;stroke(near,1.42,.76);stroke(faded,.83,.42);
        }
    }
    const controls=document.createElement('div');
    controls.className='linear-tools';
    controls.innerHTML='<button type="button" aria-label="Rotate left">←</button><button type="button">Unweave</button><button type="button" aria-label="Rotate right">→</button><button type="button" aria-label="Reset profile">↺</button>';
    const [left,mode,right,home]=controls.children;
    const loop=document.createElement('button');
    loop.type='button';loop.textContent='Rings';loop.setAttribute('aria-pressed','false');
    controls.insertBefore(loop,home);
    let rings=false;
    canvas.setAttribute('aria-label','Three-dimensional profile. Drag or use arrow keys to turn. Enter separates the strands. Home resets.');
    canvas.title='Drag to rotate. Click to separate the strands.';
    canvas.setAttribute('role','button');
    canvas.tabIndex=0;
    host.append(canvas,controls);
    host.classList.add('is-ready');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)'), events=new AbortController();
    const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
    const start=.76;
    let x=reduced.matches?start:.94,y=.08,xTo=start,yTo=y,t=0,to=0,last=0,sweep=reduced.matches?1:.01;
    let visible=true,raf=0,drag;
    function wake(){if(visible&&!document.hidden&&!raf) raf=requestAnimationFrame(frame);}
    function frame(now){
        raf=0;
        const dt=last?min(54,now-last):16;
        last=now;
        const move=drag||reduced.matches?1:1-exp(-dt/115);
        x+=(xTo-x)*move;
        y+=(yTo-y)*move;
        t+=(to-t)*(reduced.matches?1:1-exp(-dt/227));
        sweep=reduced.matches?1:min(1,sweep+dt/1290);
        draw(x,y,t,sweep);
        if(sweep<1||abs(xTo-x)+abs(yTo-y)+abs(t-to)>.001)wake();
        else last=0;
    }
    function resize(){
        const ratio=min(devicePixelRatio||1,2,1160/canvas.clientWidth);
        w=canvas.clientWidth;h=canvas.clientHeight;
        if(!w||!h)return;
        canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
        ctx.scale(ratio,ratio);
        ink=ctx.createLinearGradient(w*.04,h*.13,w*.94,h*.59);
        for(const [p,c] of [[0,'#19c5ff'],[.28,'#76caff'],[.43,'#a6a8ff'],[.55,'#9368ff'],[.68,'#ea8edb'],[.83,'#ff9257'],[1,'#ff6c47']])ink.addColorStop(p,c);
        edge=ctx.createLinearGradient(0,h*.75,0,h);
        edge.addColorStop(0,'#fff');edge.addColorStop(1,'#fff0');
        wake();
    }
    function setMode(value,asRings=false){
        rings=asRings;
        loop.setAttribute('aria-pressed',String(rings));
        loop.textContent=rings?'Reform':'Rings';
        to=value;sweep=.01;
        mode.textContent=to&&!rings?'Reform':'Unweave';
        wake();
    }
    function turn(dx,dy){xTo+=dx;yTo=max(-.82,min(.82,yTo+dy));wake();}
    function reset(){xTo=start;yTo=.08;setMode(0);}
    on(mode,'click',()=>setMode(rings?1:1-to));
    on(loop,'click',()=>setMode(rings?0:1,!rings));
    on(home,'click',reset);
    on(left,'click',()=>turn(-.51,0));on(right,'click',()=>turn(.51,0));
    on(canvas,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return;
        canvas.setPointerCapture(e.pointerId);
        drag={x,y,a:e.clientX,b:e.clientY,px:e.clientX,at:e.timeStamp,speed:0,moved:false};
    });
    on(canvas,'pointermove',e=>{
        if(!drag||!e.isPrimary)return;
        const dx=e.clientX-drag.a,dy=e.clientY-drag.b;
        if(abs(dx)+abs(dy)>4)drag.moved=true;
        const speed=(e.clientX-drag.px)*5.6/w/max(12,e.timeStamp-drag.at);
        drag.speed=.65*speed+.35*drag.speed;
        drag.px=e.clientX;drag.at=e.timeStamp;
        xTo=drag.x+dx*5.6/w;
        yTo=max(-.82,min(.82,drag.y+dy*2/h));wake();
    });
    on(canvas,'pointerup',e=>{
        if(!e.isPrimary||!drag)return;
        if(!drag.moved)setMode(1-to);
        else if(!reduced.matches && e.timeStamp-drag.at<90)turn(max(-1.2,min(1.2,drag.speed*115)),0);
    });
    on(canvas,'lostpointercapture',()=>{drag=null;});
    on(canvas,'keydown',e=>{
        if(e.key==='ArrowLeft')turn(-.26,0);
        else if(e.key==='ArrowRight')turn(.26,0);
        else if(e.key==='ArrowUp')turn(0,-.16);
        else if(e.key==='ArrowDown')turn(0,.16);
        else if(e.key==='Home')reset();
        else if(e.key==='Enter'||e.key===' '){if(!e.repeat)setMode(1-to);}
        else return;
        e.preventDefault();e.stopPropagation();
    });
    function resume(){if(visible&&!document.hidden)wake();else{cancelAnimationFrame(raf);last=raf=0;}}
    const view=new IntersectionObserver(([e])=>{visible=e.isIntersecting;resume();});
    const size=new ResizeObserver(resize);
    on(reduced,'change',wake);on(document,'visibilitychange',resume);
    view.observe(host);size.observe(canvas);resize();
    return ()=>{visible=false;events.abort();size.disconnect();view.disconnect();cancelAnimationFrame(raf);};
};
