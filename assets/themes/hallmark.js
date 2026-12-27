// Newsprint • engraved, orthographic globe on the broadsheet.
// Shoreline crossings for 126 latitude bands, quantized to one byte per
// longitude. Derived from Natural Earth public-domain 1:110m land polygons.
// https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson
(() => {
'use strict';
const coasts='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';
const {PI,cos,sin,min,max,abs}=Math, rad=PI/180;
const points=[];
for(let row=0,offset=0,bytes=atob(coasts);row<126;row++){
    const latitude=((row+.5)*180/126-90)*rad;
    const count=Math.round(252*cos(latitude));
    const end=bytes.charCodeAt(offset)+offset+1;
    offset++;
    while(offset<end){
        const start=bytes.charCodeAt(offset++)*count/255;
        const finish=bytes.charCodeAt(offset++)*count/255;
        for(let dot=Math.ceil(start);dot<finish;dot++){
            const longitude=(dot/count-.5)*PI*2;
            points.push(sin(longitude)*cos(latitude),sin(latitude),cos(longitude)*cos(latitude));
        }
    }
}
window.HomepageHallmark=function(host){
    host.innerHTML=`<canvas tabindex="0" aria-label="Globe with Nanjing marked in red. Drag or use arrow keys to rotate. Enter selects the next air route. Home returns to Nanjing."></canvas>
      <div class="edition-caption"><button type="button" aria-label="Return to Nanjing">Nanjing</button>
      <span aria-hidden="true" title="Centre of view"></span><button type="button" aria-label="Spin globe" aria-pressed="false">Spin ↻</button></div>
      <div class="dispatch" role="group" aria-label="Trace a route from Nanjing"></div>`;
    const canvas=host.querySelector('canvas'),ctx=canvas.getContext('2d');
    if(!ctx){host.remove();return}
    const [home,spin]=host.querySelectorAll('button');
    const coords=host.querySelector('span'),motion=matchMedia('(prefers-reduced-motion: reduce)');
    const stop=new AbortController(),opts={signal:stop.signal};
    const ink='#24221e',red='#b42b18',stock='#eee9dd';
    const center=118.8,tilt=32.06;
    const routes=[['Paris',2.35,48.86],['Cairo',31.24,30.05],['Tokyo',139.69,35.68],['Sydney',151.21,-33.87]];
    let chosen=0,elapsed=1;
    const vector=(u,v)=>[sin(u*rad)*cos(v*rad),sin(v*rad),cos(u*rad)*cos(v*rad)];
    const source=vector(center,tilt);
    const lines=routes.map(([,lon,lat])=>{
        const end=vector(lon,lat);
        // Spherical interpolation along the shorter arc, lifted above the surface.
        const span=Math.acos(end.reduce((sum,p,i)=>sum+p*source[i],0));
        return Array.from({length:101},(_,n)=>{
            const t=n*.01,lift=1+.22*sin(t*PI);
            return end.map((p,i)=>lift*(source[i]*sin((1-t)*span)+p*sin(t*span))/sin(span));
        });
    });
    const buttons=routes.map(([name],i)=>{
        const button=document.createElement('button');
        button.type='button';button.textContent=name;
        button.addEventListener('click',()=>flight(i),opts);
        host.querySelector('.dispatch').append(button);return button;
    });
    let x=70,y=38,yaw=x,pitch=y,playing=false,grab=null,width=0,height=0,frame=0,last=0,on=true;
    const clamp=t=>max(-82,min(82,t));
    function schedule(){
        if(!frame&&on&&!document.hidden)frame=requestAnimationFrame(render);
    }
    function play(value){
        playing=value;
        spin.setAttribute('aria-pressed',String(value));
        spin.setAttribute('aria-label',value?'Pause globe':'Spin globe');
        spin.textContent=value?'Pause Ⅱ':'Spin ↻';
        schedule();
    }
    function flight(index){
        chosen=index;elapsed=motion.matches?1:0;
        buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===chosen)));
        const [,dest,lat]=routes[index];
        const middle=center*.58+dest*.42;
        x=middle+360*Math.round((yaw-middle)/360);y=tilt*.62+lat*.38;
        play(false);
    }
    function reset(){
        play(false);
        x=center+Math.round((yaw-center)/360)*360;y=tilt;
    }
    function render(now){
        frame=0;
        if(!on||document.hidden||!width)return;
        if(playing&&now-last<32){schedule();return}
        const dt=min(now-last,64);
        last=now;
        if(playing)x+=dt*.012;
        elapsed=motion.matches?1:min(1,elapsed+dt/1560);
        if(elapsed<1)schedule();
        const smoothing=motion.matches?1:1-Math.exp(-dt/91);
        yaw+=(x-yaw)*smoothing;pitch+=(y-pitch)*smoothing;
        if(playing||abs(yaw-x)+abs(pitch-y)>.01)schedule();
        const longitude=Math.round(((yaw+180)%360+360)%360-180);
        const location=Math.round(abs(pitch))+'°'+(pitch<0?'S':'N')+' · '+abs(longitude)+'°'+(longitude<0?'W':'E');
        if(coords.textContent!==location)coords.textContent=location;
        const r=min(width*.404,height*.426),cy=height*.496;
        const c=cos(yaw*rad),s=sin(yaw*rad),a=cos(pitch*rad),b=sin(pitch*rad);
        ctx.clearRect(0,0,width,height);
        ctx.save();ctx.translate(width*.5,cy);

        function circle(radius,weight,color){
            ctx.beginPath();ctx.arc(0,0,radius,0,PI*2);
            ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();
        }
        function segment(x1,y1,x2,y2){
            ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
        }
        // Outer degree wheel and engraved ticks.
        circle(r*1.09,.65,ink);
        circle(r*1.074,.55,ink);
        ctx.beginPath();
        for(let i=0;i<360;i+=2){
            const u=cos(i*rad)*r,v=sin(i*rad)*r;
            const f=i%10?1.052:1.019;
            segment(u*f,v*f,u*1.074,v*1.074);
        }
        ctx.strokeStyle=ink;ctx.lineWidth=.65;ctx.stroke();
        ctx.save();
        circle(r,1.6,ink);ctx.clip();
        const shade=ctx.createRadialGradient(-.32*r,-.46*r,.14*r,-.27*r,-.34*r,1.43*r);
        shade.addColorStop(0,'#fffdf6');shade.addColorStop(.58,stock);shade.addColorStop(.86,'#cdc3a9');shade.addColorStop(1,'#766c57');
        ctx.fillStyle=shade;ctx.fillRect(-r,-r,2*r,2*r);
        // Parallel hatch marks deepen towards the shadowed limb.
        ctx.beginPath();
        for(let i=-r*2;i<2*r;i+=3.5)segment(-r,i+r,r,i-r);
        const hatch=ctx.createLinearGradient(0,0,r*.74,r*.76);
        hatch.addColorStop(0,'#3a2c1612');hatch.addColorStop(1,'#1a1713af');
        ctx.strokeStyle=hatch;ctx.lineWidth=.65;ctx.stroke();
        // Front-facing segments of the latitude and longitude graticule.
        function line(fixed,meridian){
            let visible=false;
            for(let j=meridian?-90:-180;j<=180;j+=2){
                if(meridian&&j>90)break;
                const u=((meridian?fixed:j)-yaw)*rad,v=(meridian?j:fixed)*rad;
                const z=cos(u)*cos(v),h=sin(v);
                if(z*a+h*b<0){visible=false;continue}
                const px=sin(u)*cos(v)*r,py=(z*b-h*a)*r;
                if(visible)ctx.lineTo(px,py);else ctx.moveTo(px,py);
                visible=true;
            }
        }
        ctx.beginPath();
        for(let i=-180;i<180;i+=15)line(i,true);
        for(let i=-75;i<=75;i+=15)line(i,false);
        ctx.strokeStyle='#40372575';ctx.lineWidth=.57;ctx.stroke();

        // Halftone dots are attached to the sphere, so they rotate with the
        // land masses. Culling hides the far hemisphere.
        ctx.fillStyle=ink;ctx.beginPath();
        for(let i=0;i<points.length;i+=3){
            const depth=points[i]*s+points[i+2]*c;
            const z=depth*a+points[i+1]*b;
            if(z<=0)continue;
            const px=points[i]*c-points[i+2]*s,py=depth*b-points[i+1]*a;
            const size=r*(.0113+.0029*(px+py));
            ctx.moveTo(px*r+size,py*r);
            ctx.arc(px*r,py*r,size,0,2*PI);
        }
        ctx.fill();
        ctx.restore();circle(r,1.1,ink);
        // The globe occludes the back of the route until the arc clears the limb.
        const project=([x,y,z])=>{
            const d=x*s+z*c,u=x*c-z*s,v=d*b-y*a;
            return [u*r,v*r,d*a+y*b>0||u*u+v*v>1];
        };
        lines.forEach((line,index)=>{
            const active=chosen===index;
            ctx.beginPath();let opened=false;
            for(const p of line){
                const [u,v,front]=project(p);
                if(!front){opened=false;continue;}
                if(opened)ctx.lineTo(u,v);else ctx.moveTo(u,v);
                opened=true;
            }
            ctx.setLineDash(active?[]:[2,3]);
            ctx.lineWidth=active?2.4:1.35;
            ctx.strokeStyle=active?red:'#ad3226bb';ctx.stroke();ctx.setLineDash([]);
            const [u,v,front]=project(line[100]);
            if(front){
                ctx.save();ctx.translate(u,v);
                circle(4,1.5,stock);ctx.fillStyle=active?red:ink;ctx.fill();
                if(active)circle(7,1.4,red);
                ctx.restore();
            }
        });
        const trace=lines[chosen];
        const n=Math.min(99,Math.floor(64*elapsed*(2-elapsed)));
        const [u0,v0,front]=project(trace[n]),[u1,v1]=project(trace[n+1]);
        if(front){
            ctx.save();ctx.translate(u0,v0);ctx.rotate(Math.atan2(v1-v0,u1-u0));
            ctx.beginPath();
            for(const [x,y] of [[13,0],[10,-2],[3,-2],[-4,-11],[-6,-11],[-2,-2],[-9,-1],[-12,-4],[-13,-4],[-12,0],[-13,4],[-12,4],[-9,1],[-2,2],[-6,11],[-4,11],[3,2],[10,2]])ctx.lineTo(x,y);
            ctx.closePath();ctx.lineWidth=2;ctx.strokeStyle='#fff8eb';ctx.stroke();ctx.fillStyle=red;ctx.fill();
            ctx.restore();
        }
        const lon=(center-yaw)*rad,lat=tilt*rad,z=cos(lon)*cos(lat);
        if(z*a+sin(lat)*b>.07){
            const u=sin(lon)*cos(lat)*r,v=(z*b-sin(lat)*a)*r;
            ctx.save();ctx.translate(u,v);
            circle(7,3.5,'#fff8e7');circle(8.1,1.35,red);
            ctx.beginPath();ctx.arc(0,0,5.7,0,2*PI);ctx.fillStyle=red;ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }
    function resize(){
        width=canvas.clientWidth;height=canvas.clientHeight;
        const ratio=min(2.5,devicePixelRatio*1.55);
        canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
        ctx.setTransform(ratio,0,0,ratio,0,0);schedule();
    }
    home.addEventListener('click',reset,opts);
    spin.addEventListener('click',()=>play(!playing),opts);
    canvas.addEventListener('pointerdown',e=>{
        if(e.button!==0||!e.isPrimary)return;
        play(false);canvas.setPointerCapture(e.pointerId);
        grab={id:e.pointerId,x:e.clientX,y:e.clientY};
    },opts);
    canvas.addEventListener('pointermove',e=>{
        if(!grab||grab.id!==e.pointerId)return;
        x-=(e.clientX-grab.x)*190/width;y=clamp(y+(e.clientY-grab.y)*160/height);
        grab.x=e.clientX;grab.y=e.clientY;schedule();
    },opts);
    canvas.addEventListener('lostpointercapture',()=>{grab=null},opts);
    canvas.addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' ')flight((chosen+1)%routes.length);
        else if(e.key==='Home')reset();
        else if(e.key==='ArrowRight')x+=15;
        else if(e.key==='ArrowLeft')x-=15;
        else if(e.key==='ArrowUp')y=clamp(y+10);
        else if(e.key==='ArrowDown')y=clamp(y-10);
        else return;
        e.preventDefault();play(false);
    },opts);
    motion.addEventListener('change',()=>play(false),opts);
    document.addEventListener('visibilitychange',schedule,opts);
    const size=new ResizeObserver(resize),view=new IntersectionObserver(([e])=>{on=e.isIntersecting;schedule()});
    size.observe(canvas);view.observe(canvas);flight(0);resize();
    return ()=>{stop.abort();cancelAnimationFrame(frame);size.disconnect();view.disconnect()};
};
})();
