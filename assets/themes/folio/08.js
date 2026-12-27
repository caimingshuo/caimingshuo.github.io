// Five small, self-contained projection studies. All dimensions are in CSS pixels.
const {sin, cos, PI, pow, exp, sqrt, hypot, max, min, floor, abs}=Math, tau=2*PI;
const unit=x=>max(0,min(1,x));
function random(seed){
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function line(c,a,b,color,width=1){
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function disk(c,x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}
function polygon(c,pts,color,edge){
    c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();
    c.fillStyle=color;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=.65;c.stroke()}
}
function gradient(g,...colors){
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
}
function glow(c,x,y,r,...colors){
    disk(c,x,y,r,gradient(c.createRadialGradient(x,y,0,x,y,r),...colors));
}

// Strings wind around a tapered tube. Depth changes both the foreshortening
// and the line weight. Plucking introduces two travelling pulses.
function chord({c,w,h,u,v,mode,t,active}){
    const cx=w*.5,cy=h*.49,am=h*.41, turns=[1.24,2.35,3.15][mode], count=w>600?70:48;
    const shades=['#124353','#018579','#639c75','#f3ac32','#ef5b32','#9f2237'];
    for(let k=0;k<3;k++){
        const ink=gradient(c.createLinearGradient(0,0,w,0),...shades.slice(k),...shades.slice(0,k));
        for(let j=0;j<count;j++){
            const a=j/count-.5;
            c.beginPath();
            for(let i=0;i<=144;i++){
                const s=i/144, pulse=active?exp(-t*3-38*(abs(s-u)-t*.6)**2)*cos(16*t):0;
                const angle=tau*(s*turns+u*.72+k/3)+a*(2.2+sin(tau*s)*.8)+pulse*2;
                const R=(.62+.31*sin(3*PI*s)**2)*pow(max(0,sin(PI*s)),.55);
                const Y=R*sin(angle), Z=R*cos(angle);
                const d=1/(1-.11*Z);
                c.lineTo(cx+(s-.5)*w*.97*d,cy+am*(Y*d+(v-.5)*.26+sin(tau*s)*.09));
            }
            c.strokeStyle=ink;c.lineWidth=(.58+.4*sin(a*PI+u*6))*(w<500?.74:1);c.globalAlpha=.82;c.stroke();
        }
    }
    c.globalAlpha=1;
    for(const x of [w*.015,w*.985]){
        const y=cy+am*(v-.5)*.26;
        line(c,[x,y-25],[x,y+25],'#955332',.8);
        disk(c,x,y,4,'#953831');disk(c,x,y,1.5,'#fff9ec');
    }
}

// Binary lens. Project spiralling accretion bands onto an inclined plane,
// bend the star field, and lift the far arc above the occluding core.
function halo({c,w,h,u,v,mode,t,active}){
    const rand=random(702),size=min(w,h*1.45),angle=(v-.45)*.92-.29;
    const sep=(.11+.195*u)*size, drift=active?sin(t*5)*exp(-2*t)*.08:0;
    const stars=[[-1,.128,'#ff9b56'],[1,.074,'#77caff']].map(([side,r,col])=>({
        x:w*.5+side*sep*cos(angle+drift),y:h*.5+side*sep*sin(angle+drift),r:r*size,col,side
    }));
    c.globalCompositeOperation='lighter';
    for(let i=0;i<1200;i++){
        let x=rand()*w,y=rand()*h;
        for(const star of stars){
            const dx=x-star.x,dy=y-star.y;
            const d=sqrt(1+star.r**2*1.3/(dx*dx+dy*dy+.01));
            x=star.x+dx*d;y=star.y+dy*d;
        }
        c.globalAlpha=.14+.8*rand();
        c.fillStyle='#bbd6ff';c.fillRect(x,y,.4+rand()**4*1.5,.9);
        if(i%57===0)glow(c,x,y,5,'#cbd4ff95','#a69aff00');
    }
    c.globalAlpha=1;
    for(const {x,y,r,col,side} of stars){
        glow(c,x,y,r*3.4,col+'98',col+'38',col+'0b',col+'00');
        c.save();c.translate(x,y);c.rotate(side*(.2+v*.37));
        const front=[];
        for(let i=0;i<7200;i++){
            const R=1.01+rand()**2*1.65,theta=mode ? R*3.3+floor(rand()*3)*tau/3+rand()*.78 : rand()*tau+R*4;
            const X=R*cos(theta),Z=sin(theta)*R;
            const Y=(.16+.23*v)*Z+(rand()-.5)*.077;
            const bend=exp(-1.45*X*X)*min(1,abs(Z)*2.2);
            const py=Z<0?Y-.81*bend:Y+.08*bend;
            const a=.53*(1-(R-1)*.51)*(.48+rand())*(mode===1?.26+sin(theta*3-R*8)**2:1);
            if(Z>=0)front.push([X,py,a]);
            else {c.globalAlpha=a;c.fillStyle=col;c.fillRect(X*r,py*r,.013*r,.01*r)}
        }
        c.globalAlpha=1;
        glow(c,0,0,r*1.35,col+'00',col+'02',col+'35',col+'72',col+'00');
        c.globalCompositeOperation='source-over';
        disk(c,0,0,r*1.015,'#060614');
        c.globalCompositeOperation='lighter';
        for(let i=0;i<8;i++){
            c.beginPath();c.arc(0,0,r*(1.016+.009*i),0,tau);c.strokeStyle=col;c.globalAlpha=.92*exp(-i*.58);c.lineWidth=r*.013;c.stroke();
        }
        for(const [X,Y,a] of front){
            c.globalAlpha=a;c.fillStyle=a>.51?'#ffedd4':col;c.fillRect(X*r,Y*r,.017*r,.012*r);
        }
        c.globalAlpha=1;
        glow(c,-r*side,r*.02,r*.42,'#fff9e9',col+'87',col+'30',col+'00');
        c.restore();
    }
    c.globalCompositeOperation='source-over';
}

// A pavilion with a twisting canopy. Each timber fin turns on its vertical
// axis. The same corners are projected on the ground to cast the shadows.
function fin({c,w,h,u,v,mode}){
    const size=min(w/4.7,h/3.22), yaw=-.44+(v-.5)*.48, ct=cos(yaw),st=sin(yaw);
    const p=([x,y,z])=>[w*.485+size*(x*ct+z*st),h*.72+size*((z*ct-x*st)*.31-y*.95)];
    const ground=([x,y,z])=>p([x+y*.58,0,z-.51*y]);
    const panels=[];
    for(let row=0;row<2;row++){
        for(let i=0;i<=30;i++){
            const k=i/30,x=(k-.5)*3.52, z=(row-.5)*.96+.25*sin(k*tau);
            const H=1.48+.36*cos(k*tau-.3+row*1.1)+.22*sin(k*PI);
            const a=.10+u*1.52+.31*sin(k*tau+(mode?3:0));
            const dx=.116*cos(a),dz=.116*sin(a);
            const lift=mode?(.18+.27*sin(PI*k))*(1-cos(k*tau)):.01;
            const corners=[[x-dx,lift,z-dz],[x+dx,lift,z+dz],[x+dx,H,z+dz],[x-dx,H,z-dz]];
            panels.push({corners,a,k,z});
        }
    }
    for(const {corners} of panels)polygon(c,corners.map(ground),'#40332121');
    const top=[],bottom=[];
    for(let i=0;i<=30;i++){
        const points=[panels[i],panels[i+31]].map(({corners:[,,a,b]})=>p(a.map((x,j)=>(x+b[j])/2)));
        top.push(points[0]);bottom.unshift(points[1]);
    }
    polygon(c,[...top,...bottom],'#bb552c');
    for(const {corners,a,k,z} of panels){
        const [A,B,C,D]=corners.map(p),shift=corners.map(([x,y,z])=>p([x+.019,y+.023,z-.026]));
        const tone=34+15*cos(a*1.95-1.5)+6*z+5*sin(k*5);
        const paint=gradient(c.createLinearGradient(...A,...D),'hsl(10 64% '+(tone-17)+'%)','hsl(16 85% '+tone+'%)','hsl(23 88% '+(tone+11)+'%)');
        polygon(c,shift,'#51281b');
        polygon(c,[A,B,C,D],paint,'#5422178a');
        polygon(c,[D,C,shift[2],shift[3]],'#ffd594');
        line(c,A,D,'#ffdfae',.85);
        line(c,B,C,'#572112',1.4);
    }
    for(let j=0;j<30;j++)polygon(c,[top[j],top[j+1],bottom[29-j],bottom[30-j]],j%2?'#ffcc8c':'#ffe0ac','#874328');
}

// Height field seen from a low camera. Perspective rays sample the water and
// its two slopes for a tinted sky reflection and a concentrated sun streak.
function wave({c,w,h,u,v,mode,t,active,buffer}){
    const rand=random(844),sun=w*.7,horizon=h*.30;
    c.fillStyle=gradient(c.createLinearGradient(0,0,0,horizon),'#193264','#736da1','#fb9f88','#ffce8a');
    c.fillRect(0,0,w,horizon+1);
    glow(c,sun,horizon*.68,h*.38,'#fff9bddd','#ffb95058','#ffc45700');
    disk(c,sun,horizon*.78,h*.056,'#fff9d4');
    for(let j=0;j<39;j++){
        const x=w*rand(),y=rand()*horizon;
        line(c,[x,y],[x+w*.11*rand(),y],'#ffe7b955',rand()*1.3);
    }
    const W=min(1040,Math.ceil(w*1.28)),H=Math.ceil((h-horizon)*1.12);
    if(buffer.width!==W||buffer.height!==H){buffer.width=W;buffer.height=H}
    const g=buffer.getContext('2d'),img=g.createImageData(W,H),d=img.data;
    const ox=u,oy=max(.13,(v-.30)/.7);
    for(let j=0,k=0;j<H;j++){
        const y=j/H,z=1/(.17+y), b=mode?1.56:.73,fade=(1-y)**2;
        const f=18*z+t*2.7,ct=cos(76*z-t*4),s=sin(34*z+t*2);
        const dy=(z-1/(.17+oy))*.5;
        for(let i=0;i<W;i++){
            const x=i/W,X=(x-.5)*z*2,dx=(x-ox)*z;
            const dist=sqrt(dx*dx+dy*dy);
            const ripple=sin(74*dist-t*12)*exp(-((dist-(t>0?.1+t*.31:.22))**2)*41)*.67*(exp(-t*.97));
            const n=sin(f+X*7+ct*.32)+.61*sin(29*X+f*2.36+s)+.4*sin(47*X-39*z+ct*2)+.22*ct;
            const slope=(n*.25+rand()*.065)*b+ripple;
            const highlight=max(0,1-abs(x-.7+slope*.18)*12)*(.45+slope*.6);
            const foam=unit((slope-.32)*2)*.85;
            const light=unit(highlight*1.6+fade*.35+foam*.39);
            d[k++]=9+light*171+highlight*145+fade*39;
            d[k++]=38+(1-y)*36+light*96+highlight*104+foam*49;
            d[k++]=73+(1-y)*30+light*69+foam*50;
            d[k++]=255;
        }
    }
    g.putImageData(img,0,0);c.drawImage(buffer,0,horizon,w,h-horizon);
    // A little folded sailboat rocks in the wake.
    const r=min(w*.088,h*.125);
    c.save();c.translate(w*.32,h*.55+r*.05*sin(t*5));c.scale(r,r);c.rotate(-.05+(active?.12*sin(t*7)*exp(-t*1.5):0));
    polygon(c,[[-.9,0],[.95,0],[.52,.3],[-.5,.3]],'#ff9762');
    polygon(c,[[0,-1.32],[0,-.05],[-.76,-.05]],'#fff5dc');
    polygon(c,[[.07,-1.02],[.6,-.08],[.07,-.08]],'#ffd69d');
    for(let i=0;i<18;i++){
        const x=rand()-.5,y=.35+i*.045;
        line(c,[x,y],[x+rand()*.44,y],'#ffcfa677',.036);
    }
    c.restore();
}

// Angular pleats on a radial crease pattern. Triangles are face shaded and
// back-to-front sorted in camera space.
function kite({c,w,h,u,v,mode}){
    const num=[8,12,5][mode],fold=.25+.74*u,size=min(w,h)*.39,faces=[];
    const ang=(v-.5)*1.9-.26, twist=u*2.5;
    const point=(i,r,z,offset)=>{
        const a=tau*i/num+twist+offset, X=r*cos(a),Y=r*sin(a);
        const Z=z*cos(ang)-Y*sin(ang),d=size/(1-.23*Z);
        return [w*.5+X*d,h*.49+(Y*cos(ang)+z*sin(ang))*d,Z];
    };
    const colors=['#e93447','#ec6339','#f7ad25','#109f85','#006f81','#293c70'];
    function face(a,b,d,index,L){
        faces.push({pts:[a,b,d],depth:a[2]+b[2]+d[2],color:colors[index%6],L});
    }
    for(let ring=0;ring<3;ring++)for(let i=0;i<num;i++){
        const r=(1-ring*.28),z=ring*.27,offset=ring*PI/num;
        const tip=point(i,r*(1.24-.27*fold),z+.32*fold,offset+.4*fold);
        const base=point(i-.5,r*.58,z-.23,offset),next=point(i+.5,r*.58,z-.23,offset);
        const core=point(i,.08,z-.25,offset),rib=point(i,r*.65,z+.15,offset-.16);
        const n=floor(i*6/num)+ring;
        face(tip,rib,base,n,.22);face(tip,next,rib,n,-.14);
        face(base,rib,core,n,-.35);face(rib,next,core,n,-.04);
    }
    faces.sort((a,b)=>a.depth-b.depth);
    for(const {pts,color,L} of faces){
        const g=c.createLinearGradient(...pts[0].slice(0,2),...pts[2].slice(0,2));
        const mix=(value)=>value>=0?'rgba(255,246,216,'+value+')':'rgba(13,8,47,'+(-value)+')';
        polygon(c,pts,color);polygon(c,pts,gradient(g,mix(L+.16),mix(L-.21)),'#fff8dc55');
    }
}

const studies={
    chord:[chord,'Pluck the strings',['Silk','Braid','Spiral'],.52,.43],
    halo:[halo,'Drag the stars apart',['Orbit','Spiral'],.55,.46],
    fin:[fin,'Drag to tilt the fins',['Pavilion','Arch'],.36,.4],
    wave:[wave,'Tap the water',['Calm','Swell'],.68,.74],
    kite:[kite,'Drag to fold',['8 folds','12 folds','5 folds'],.42,.51]
};
export function mount(host,spec){
    const key=spec.id.slice(5),[draw,hint,choices,x,y]=studies[key];
    host.innerHTML='<canvas tabindex="0" aria-label="'+hint+'. Arrow keys adjust the scene. Press Enter to interact or Home to reset."></canvas>'+
        '<div class="f8-tools"><span>'+hint+'</span>'+choices.map((name,i)=>'<button type="button" aria-pressed="'+(i===0)+'">'+name+'</button>').join('')+'</div>';
    const canvas=host.firstElementChild,c=canvas.getContext('2d'),buttons=host.querySelectorAll('button');
    const motion=matchMedia('(prefers-reduced-motion: reduce)'),abort=new AbortController(),opts={signal:abort.signal};
    const state={c,u:x,v:y,mode:0,t:0,active:false,buffer:document.createElement('canvas')};
    let pending=0,visible=true,last=0,drag=null,painted=0;
    function queue(){
        if(visible&&!document.hidden&&!pending)pending=requestAnimationFrame(render);
    }
    function render(now){
        pending=0;
        if(!visible||document.hidden||!state.w)return;
        if(state.active&&state.t&&now-painted<30){queue();return}
        painted=now;
        state.t+=state.active?min(65,now-last)*.001:0;last=now;
        if(motion.matches||state.t>(key==='wave'?2.2:.95))state.active=false;
        c.clearRect(0,0,state.w,state.h);
        draw(state);
        if(state.active)queue();
    }
    function resize(){
        const w=canvas.clientWidth,h=canvas.clientHeight,scale=min(2,devicePixelRatio*1.3,1750/w);
        if(!w||!h)return;
        canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
        c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
        Object.assign(state,{w,h});queue();
    }
    function set(u,v,mode=state.mode){
        Object.assign(state,{u:unit(u),v:unit(v),mode,active:!motion.matches&&['chord','wave','halo'].includes(key),t:0});
        last=performance.now();queue();
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>set(state.u,state.v,i),opts));
    function move(e){
        const box=canvas.getBoundingClientRect(),a=(e.clientX-box.left)/box.width,b=(e.clientY-box.top)/box.height;
        set(key==='halo'?unit(abs(a-.5)*3.1):a,b);
    }
    canvas.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button)return;
        canvas.setPointerCapture(e.pointerId);drag=e.pointerId;move(e);
    },opts);
    canvas.addEventListener('pointermove',e=>{if(drag===e.pointerId)move(e)},opts);
    canvas.addEventListener('lostpointercapture',()=>drag=null,opts);
    canvas.addEventListener('keydown',e=>{
        const {u,v}=state;
        if(e.key==='Home')set(x,y,0);
        else if(e.key==='Enter'||e.key===' ')set((u+.3)%1,v);
        else if(e.key==='ArrowRight')set(u+.06,v);
        else if(e.key==='ArrowLeft')set(u-.06,v);
        else if(e.key==='ArrowUp')set(u,v-.06);
        else if(e.key==='ArrowDown')set(u,v+.06);
        else return;
        e.preventDefault();
    },opts);
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;queue()});
    const ro=new ResizeObserver(resize);io.observe(canvas);ro.observe(canvas);
    document.addEventListener('visibilitychange',queue,opts);resize();
    return ()=>{abort.abort();cancelAnimationFrame(pending);ro.disconnect();io.disconnect()};
}
