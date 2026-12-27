// A miniature landscape in ink. Parallel sections cross a continuous surface
// on the near slope of each ridge. The camera moves through the mountain pass.
window.HomepageContour = function(host) {
    'use strict';
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
    if(!ctx)return;
    const {sin,cos,PI,pow,max,min,exp,abs}=Math, tau=2*PI;
    const clamp=(v,a=0,b=1)=>min(b,max(a,v));
    let seed=512;
    const random=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
    const peaks=[
        [[-.7,.15,.2],[-.19,.114,.23],[.15,.123,.14],[.65,.201,.24],[1.03,.173,.23]],
        [[-.9,.24,.22],[-.33,.134,.24],[.08,.08,.26],[.5,.184,.2],[.84,.205,.15]],
        [[-.85,.145,.22],[-.45,.111,.17],[-.09,.23,.165],[.26,.108,.21],[.72,.184,.21]],
        [[-.65,.194,.33],[-.17,.067,.26],[.156,.108,.25],[.47,.195,.26],[.76,.133,.14]],
        [[-.91,.149,.31],[-.58,.129,.23],[-.1,.036,.15],[.18,.085,.15],[.59,.175,.21]]
    ];
    const steps=207, bands=32;
    const terrain=peaks.map((summits,k)=>{
        const grid=new Float32Array((steps+1)*(bands+1)*3);
        let p=0;
        for(let i=0;i<=bands;i++){
            const t=i/bands;
            for(let j=0;j<=steps;j++){
                const x=(j/steps-.5)*3.2, z=.465*k-1+.39*t;
                const a=x+.09*sin(k*1.5+t*2.3)+.064*t*cos(x*17+k);
                let rise=.026*sin(a*11+k*4)+.012*cos(24*a+k*7)+.007*sin(a*49+4*z);
                for(const [center,height,radius] of summits) {
                    const d=(a-center)/radius;
                    rise+=height*exp(-d*d);
                }
                grid[p++]=x;
                grid[p++]=.12+.14*z+.196*t-rise*pow(1-t,1.16)+.008*sin(z*21+a*17);
                grid[p++]=z;
            }
        }
        return grid;
    });
    const stars=Array.from({length:112},()=>[random(),random()*.68,.42+random()*.89]);
    const rgb=(a,b,t)=>'rgb('+a.map((v,j)=>Math.round(v+(b[j]-v)*t)).join(',')+')';
    const daylight=[[196,211,194],[132,176,161],[76,139,129],[33,94,91],[16,57,59]];
    const midnight=[[121,128,168],[87,96,139],[56,70,111],[37,48,82],[19,27,52]];
    let w,h;
    function sky(dx,altitude,night,flight) {
        const nx=w*(.679-dx*.061-.085*night), ny=h*(.307+altitude*.052-.024*night);
        const radius=min(w*.147,h*.208)*(1-.38*night);
        const paper=ctx.createLinearGradient(0,0,0,h*.7);
        paper.addColorStop(0,rgb([247,245,238],[14,21,50],night));
        paper.addColorStop(.72,rgb([249,246,235],[92,88,136],night));
        paper.addColorStop(1,rgb([250,228,193],[213,142,137],night));
        ctx.fillStyle=paper;
        ctx.fillRect(0,0,w,h);
        if(night>0){
            ctx.globalAlpha=night*.83;ctx.fillStyle='#ffeec5';
            for(const [x,y,s] of stars)ctx.fillRect(x*w,y*h,s,s);
            ctx.globalAlpha=1;
        }
        const glow=ctx.createRadialGradient(nx,ny,0,nx,ny,radius*2.05);
        glow.addColorStop(0,'rgba(242,216,176,.34)');
        glow.addColorStop(1,'#fdecb200');
        ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
        ctx.save();
        ctx.translate(nx,ny);
        ctx.lineWidth=.72;
        ctx.strokeStyle=rgb([53,102,96],[231,219,251],night);
        ctx.globalAlpha=.36;
        for(let n=0;n<2;n++){
            ctx.beginPath();ctx.arc(0,0,radius*(1.35+n*.27),0,tau);
            if(n)ctx.setLineDash([1.1,5.8]);
            ctx.stroke();
        }
        ctx.setLineDash([]);
        for(let a=0;a<4;a++){
            ctx.rotate(PI/2);
            ctx.beginPath();ctx.moveTo(radius*1.26,0);ctx.lineTo(radius*1.58,0);ctx.stroke();
        }
        ctx.globalAlpha=1;
        const disk=ctx.createLinearGradient(0,-radius,0,radius);
        disk.addColorStop(0,rgb([211,61,32],[254,252,216],night));
        disk.addColorStop(1,rgb([255,170,93],[243,214,159],night));
        ctx.fillStyle=disk;
        ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.fill();ctx.clip();
        ctx.fillStyle='#fff2d9';ctx.globalAlpha=.43*(1-night);
        for(let y=-radius;y<radius;y+=3.25)ctx.fillRect(-radius,y,2*radius,.58);
        if(night>0){
            ctx.fillStyle='#bb9b67';ctx.globalAlpha=.11*night;
            for(let i=0;i<26;i++){
                ctx.beginPath();ctx.arc(radius*sin(i*32),radius*cos(i*7),radius*(.06+.045*sin(i)),0,tau);ctx.fill();
            }
        }
        ctx.restore();
        // Individually phased wingbeats; they cross the sky when light changes.
        ctx.strokeStyle=rgb([20,55,58],[180,180,209],night);
        ctx.lineCap='round';
        for(let i=0;i<4;i++){
            const phase=i*1.7+flight*tau*2+dx*6;
            const x=w*(.466-.053*i+.057*sin(i*3.72)-.082*dx-.061*night);
            const y=h*(.165+.041*i-.044*cos(i*3.1)-.029*altitude)+5*sin(phase*.5);
            const r=min(w,h)*(.015+.016*(i%3===1));
            const dy=r*(.47+.38*cos(phase));
            ctx.lineWidth=max(1,r*.124);
            ctx.beginPath();
            ctx.moveTo(x-r,y-dy);ctx.quadraticCurveTo(x-.31*r,y-.2*r-.45*dy,x,y);
            ctx.quadraticCurveTo(x+.31*r,y-.24*r-.67*dy,x+r,y-dy-.17*r);ctx.stroke();
        }
    }
    // Two cabins pass on opposite cables. A perspective divide makes
    // each cabin recede with the slope while the carriage stays on the cable.
    function tram(dx,altitude,night,travel) {
        const dark=rgb([23,51,51],[13,20,42],night);
        const wire=rgb([42,61,58],[218,197,153],night);
        const trace=(pts,color,width,fill)=>{
            ctx.beginPath();
            for(const [x,y] of pts)ctx.lineTo(x,y);
            if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
            ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
        };
        for(let line=1;line>=0;line--){
            const cable=t=>{
                const depth=1/(1+.64*t+.17*line);
                return [w*(1.64*t*depth-.055*dx+.023*line), h*(.02+.59*t+.2*sin(t*2.3)+altitude*.12+line*.088)*depth,depth];
            };
            const path=Array.from({length:121},(_,n)=>cable(n/76-.24));
            trace(path,wire,line?.85:1.55);
            trace(path.map(([x,y])=>[x,y+3]),wire,.6);
            const phase=(travel+(line?.6:.29))%1;
            const t=(line?1-phase:phase)*1.58-.26;
            const [x,y,d]=cable(t),[x2,y2]=cable(t+.005);
            const size=min(h*.00345,w*.00225)*d*(line?.63:1);
            ctx.save();ctx.translate(x,y);ctx.scale(size,size);
            ctx.save();ctx.rotate(Math.atan2(y2-y,x2-x));
            trace([[-13,0],[13,0]],dark,4);ctx.restore();
            ctx.rotate(.033*sin(phase*32));
            trace([[0,0],[-6,11],[-6,23],[1,28]],dark,3.3);
            trace([[-18,24],[17,24],[21,28],[-22,28]],dark,1,dark);
            trace([[-26,29],[13,29],[16,54],[12,64],[-23,64],[-29,53]],dark,1.25,'#d83b1f');
            trace([[13,29],[26,32],[29,54],[23,62],[12,64],[16,54]],dark,1.25,'#882517');
            const glass=rgb([34,61,64],[255,212,121],night);
            for(let i=0;i<3;i++){
                const q=-24+i*12;
                trace([[q,32],[q+10,32],[q+11,50],[q-1,50]],dark,.9,glass);
                trace([[q+6,33],[q,44]],'#fdf5cd66',1.6);
            }
            trace([[16,32],[24,34],[26,51],[18,50]],dark,1,glass);
            trace([[-27,54],[15,54],[28,54]],'#f4d588',1.9);
            trace([[-19,64],[13,64]],dark,3);
            ctx.fillStyle='#fff0c7';ctx.fillRect(-10,57,8,3);
            ctx.restore();
        }
    }
    function paint(dx,altitude,night,flight){
        sky(dx,altitude,night,flight);
        const angle=dx*.22,c=cos(angle),s=sin(angle);
        const pitch=altitude*.142,cc=cos(pitch),ss=sin(pitch);
        const hair=rgb([249,236,199],[175,202,253],night);
        const xScale=min(1.14,w/h*.66);
        ctx.lineJoin='round';
        for(let k=0;k<terrain.length;k++){
            const grid=terrain[k];
            let p=0;
            const fill=rgb(daylight[k],midnight[k],night);
            const gradient=ctx.createLinearGradient(0,h*(.21+k*.093),0,h*(.67+k*.086));
            gradient.addColorStop(0,fill);
            gradient.addColorStop(1,rgb(daylight[k].map(v=>v*.74),midnight[k].map(v=>v*.69),night));
            ctx.fillStyle=gradient;
            ctx.strokeStyle=hair;
            for(let i=0;i<=bands;i++){
                const path=new Path2D();
                for(let j=0;j<=steps;j++){
                    const x=grid[p++]-dx*.415, y=grid[p++], z=grid[p++];
                    const X=x*c+z*s,Z=z*c-x*s;
                    const zoom=1/(1-(Z*cc-y*ss)*.245);
                    const px=w*(.5+X*.96*zoom/xScale);
                    const py=h*(.516+(y*cc+Z*ss)*zoom);
                    if(!j)path.moveTo(px,py);
                    else path.lineTo(px,py);
                }
                // Repaint the material below this section to hide the far side.
                const face=new Path2D(path);
                face.lineTo(w*2,h*1.6);face.lineTo(-w,h*1.6);face.closePath();
                ctx.fill(face);
                ctx.globalAlpha=(i===0?.54:.39)*(1-i/bands*.61);
                ctx.lineWidth=i===0?1.15:.79;
                ctx.stroke(path);
                ctx.globalAlpha=1;
            }
        }
        tram(dx,altitude,night,travel);
    }
    const bar=document.createElement('div');
    bar.className='contour-tools';
    bar.innerHTML='<button type="button"><span aria-hidden="true"></span><span>Moonrise</span></button><button type="button" aria-label="Reset landscape">↺</button><button type="button" aria-pressed="false">Ride →</button>';
    const [toggle,home,ride]=bar.children;
    canvas.tabIndex=0;
    canvas.title='Drag to explore the ridges. Click for day or night.';
    canvas.setAttribute('role','button');
    canvas.setAttribute('aria-label','Ink mountains. Drag or press the arrow keys to move through the pass. Enter changes the light. Home resets the scene.');
    host.append(canvas,bar);
    host.classList.add('is-ready');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)'),events=new AbortController();
    const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
    let x=reduced.matches?0:-.21,y=0,tx=0,ty=0,light=0,night=0,flight=reduced.matches?1:0;
    let raf=0,last=0,visible=true,drag,travel=0,riding=false;
    function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame);}
    function frame(now) {
        raf=0;
        if(riding&&!drag&&now-last<34){wake();return;}
        const dt=last?min(72,now-last):16;
        const ease=drag||reduced.matches?1:1-exp(-dt/153);
        last=now;
        x+=(tx-x)*ease;
        y+=(ty-y)*ease;
        light=reduced.matches?night:clamp(light+(night?1:-1)*dt/1320);
        flight=reduced.matches?1:clamp(flight+dt/1650);
        if(riding)travel=(travel+dt/15500)%1;
        paint(x,y,light*light*(3-2*light),flight);
        if(riding||abs(tx-x)+abs(ty-y)>.001||night!==light||flight<1)wake();
        else last=0;
    }
    function resize(){
        w=canvas.clientWidth;h=canvas.clientHeight;
        if(!w||!h)return;
        const dpr=min(devicePixelRatio||1,2,1320/w);
        canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
        ctx.scale(dpr,dpr);
        wake();
    }
    function change(t){
        night=t;flight=0;
        toggle.lastChild.textContent=t?'Daybreak':'Moonrise';
        host.classList.toggle('is-night',!!t);
        wake();
    }
    function setRide(value){
        riding=value;
        ride.textContent=value?'Pause Ⅱ':'Ride →';
        ride.setAttribute('aria-pressed',String(value));wake();
    }
    function reset(){tx=ty=travel=0;setRide(false);change(0);}
    on(ride,'click',()=>setRide(!riding));
    on(reduced,'change',()=>setRide(false));
    function move(a,b){tx=clamp(a,-1.25,1.25);ty=clamp(b,-.76,.76);wake();}
    on(toggle,'click',()=>change(1-night));
    on(home,'click',reset);
    on(canvas,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return;
        canvas.setPointerCapture(e.pointerId);
        drag={x,y,px:e.clientX,py:e.clientY,moved:false};
    });
    on(canvas,'pointermove',e=>{
        if(!drag||!e.isPrimary)return;
        const a=e.clientX-drag.px,b=e.clientY-drag.py;
        if(abs(a)+abs(b)>5)drag.moved=true;
        move(drag.x-a*2.6/w,drag.y+b*2.9/h);
    });
    on(canvas,'pointerup',e=>{if(drag&&e.isPrimary&&!drag.moved)change(1-night);});
    on(canvas,'lostpointercapture',()=>{drag=null;});
    on(canvas,'keydown',e=>{
        if(e.key==='ArrowLeft')move(tx-.22,ty);
        else if(e.key==='ArrowRight')move(tx+.22,ty);
        else if(e.key==='ArrowUp')move(tx,ty-.17);
        else if(e.key==='ArrowDown')move(tx,ty+.17);
        else if(e.key==='Home')reset();
        else if(e.key===' '||e.key==='Enter'){if(!e.repeat)change(1-night);}
        else return;
        e.preventDefault();e.stopPropagation();
    });
    function resume(){if(visible&&!document.hidden)wake();else{cancelAnimationFrame(raf);last=raf=0;}}
    const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume();});
    const size=new ResizeObserver(resize);
    on(document,'visibilitychange',resume);on(reduced,'change',wake);
    view.observe(host);size.observe(canvas);resize();
    return ()=>{visible=false;events.abort();view.disconnect();size.disconnect();cancelAnimationFrame(raf);};
};
