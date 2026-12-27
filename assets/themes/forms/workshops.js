// Five independent, software-projected installations. Geometry and painted
// finishes are generated locally. No WebGL, textures, fonts or libraries load
// from a third party. Angles are in radians and positive z faces the viewer.
const {sin,cos,PI,min,max,pow,sqrt,exp,abs,hypot,floor,round}=Math;
const tau=2*PI,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(x,y,t)=>x+(y-x)*t;
const at=(a,b,t)=>a.map((x,i)=>x+b[i]*t);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const unit=a=>{const m=hypot(...a)||1;return a.map(x=>x/m)};
function seed(n){return ()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)}
function sheet(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    return c.getContext('2d');
}
function path(c,p,fill,stroke,width=1){
    c.beginPath();for(const point of p)c.lineTo(point[0],point[1]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function ellipse(c,x,y,a,b,fill,stroke,width=1,angle=0){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function shade(g,colors){
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
}
function gradient(c,x,y,u,v,...colors){return shade(c.createLinearGradient(x,y,u,v),colors)}
function halo(c,x,y,rx,ry,...colors){
    c.save();c.translate(x,y);c.scale(rx,ry);
    c.fillStyle=shade(c.createRadialGradient(0,0,0,0,0,1),colors);c.fillRect(-1,-1,2,2);
    c.restore();
}
function tile(s,paint){
    const c=sheet(s.canvas.width,s.canvas.height);
    c.setTransform(s.dpr,0,0,s.dpr,0,0);paint(c);
    return c.canvas;
}
const choices=(titles,current=0)=>titles.map((label,i)=>`<button type="button" data-mode="${i}" aria-pressed="${i===current}">${label}</button>`).join('');
const button=(name,key,attributes='')=>`<button type="button" data-key="${key}" ${attributes}>${name}</button>`;
const play=name=>button(name,'play','class="form-play" aria-pressed="false"');
const reset=button('↺','reset','class="form-reset" aria-label="Reset scene"');
const descriptions={
    pinwheel:'A hillside pinwheel garden. Drag to send a gust across the field.',
    loom:'A hand loom. Drag the shuttle, or tap the loom to weave a row.',
    mobius:'A two-sided journey over a single continuous surface. Drag to move the walker.',
    porcelain:'A blue and white vase. Drag a contour in or out to reshape it. Tap to change the painted motif.',
    halo:'Twin golden star clusters. Drag the nearer cluster or tap to merge the pair.'
};

// The player sleeps between gestures, when off screen and when the document
// is hidden. A reduced-motion gesture jumps to the completed physical state.
export function mount(host,id){
    const funcs={pinwheel,loom,mobius,porcelain,halo:binary};
    host.innerHTML=`<div class="workshop-stage"><canvas tabindex="0" aria-label="${descriptions[id]} Use the arrow keys, Enter or Home."></canvas></div><div class="workshop-controls"></div>`;
    const canvas=host.querySelector('canvas'),c=canvas.getContext('2d');
    if(!c){host.replaceChildren();return}
    const controls=host.querySelector('.workshop-controls');
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const abort=new AbortController(),opt={signal:abort.signal};
    let raf=0,last=0,visible=true,drag;
    const s={c,canvas,controls,t:0,playing:false,mode:0,fast:motion.matches};
    const scene=funcs[id](s);
    const buttons=[...controls.querySelectorAll('[data-mode]')],toggle=controls.querySelector('[data-key="play"]');
    const label=toggle?.textContent;
    function play(on){
        s.playing=on;
        if(toggle){toggle.textContent=on?'Pause':label;toggle.setAttribute('aria-pressed',String(on))}
        request();
    }
    function select(mode){
        s.mode=mode;
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
        scene.choose?.(mode);request();
    }
    function action(key){
        if(key==='play')play(!s.playing);
        else if(key==='reset'){play(false);s.t=0;select(0);scene.reset?.()}
        else scene.action?.(key);
        request();
    }
    function request(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw)}
    function draw(now){
        raf=0;if(!visible||document.hidden||!s.w)return;
        if((s.playing||scene.active?.())&&!drag&&now-last<31){request();return}
        const dt=min(.056,(now-last)/1000);last=now;
        if(s.playing)s.t+=dt;
        c.save();c.clearRect(0,0,s.w,s.h);scene.draw(dt);c.restore();
        if(s.playing||scene.active?.())request();
    }
    function resize(){
        const w=canvas.clientWidth,h=canvas.clientHeight;
        if(!w||!h)return;
        s.w=w;s.h=h;s.small=innerWidth<=800;s.unit=min(w,h);
        s.dpr=min(2.25,max(1.45,devicePixelRatio),2048/w,1270/h);
        canvas.width=round(w*s.dpr);canvas.height=round(h*s.dpr);
        c.setTransform(s.dpr,0,0,s.dpr,0,0);
        scene.resize?.();request();
    }
    const coords=e=>{
        const box=canvas.getBoundingClientRect();
        return [(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height];
    };
    function tap(x,y){
        if(scene.tap)scene.tap(x,y);
        else if(buttons.length)select((s.mode+1)%buttons.length);
        else play(!s.playing);
        request();
    }
    canvas.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return;
        const [x,y]=coords(e);
        canvas.setPointerCapture(e.pointerId);
        drag={x,y,u:x,v:y,dist:0,id:e.pointerId};scene.start?.(x,y);
    },opt);
    canvas.addEventListener('pointermove',e=>{
        if(!drag||e.pointerId!==drag.id)return;
        const [x,y]=coords(e);
        drag.dist+=hypot(x-drag.x,y-drag.y);
        if(drag.dist>.012){
            scene.drag?.(x,y,x-drag.x,y-drag.y,drag.u,drag.v);
            request();
        }
        drag.x=x;drag.y=y;
    },opt);
    canvas.addEventListener('pointerup',e=>{
        if(drag?.id!==e.pointerId)return;
        if(drag.dist<=.012)tap(drag.x,drag.y);else scene.end?.(drag);
        drag=null;request();
    },opt);
    canvas.addEventListener('lostpointercapture',()=>{drag=null},opt);
    canvas.addEventListener('keydown',e=>{
        if(e.key==='Home')action('reset');
        else if(e.key==='Enter')tap(.5,.5);
        else if(e.key===' '&&toggle)action('play');
        else if(e.key.startsWith('Arrow')){
            const n=['ArrowRight','ArrowUp'].includes(e.key)?1:-1;
            if(scene.key)scene.key(n);else select((s.mode+n+buttons.length)%buttons.length);
        }else return;
        e.preventDefault();request();
    },opt);
    controls.addEventListener('click',e=>{
        const b=e.target.closest('button');if(!b)return;
        if(b.hasAttribute('data-mode'))select(+b.dataset.mode);
        else action(b.dataset.key);
    },opt);
    motion.addEventListener('change',()=>{s.fast=motion.matches;if(s.fast)play(false);request()},opt);
    document.addEventListener('visibilitychange',request,opt);
    const size=new ResizeObserver(resize),observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;request()});
    size.observe(canvas);observer.observe(canvas);resize();
    return ()=>{abort.abort();cancelAnimationFrame(raf);size.disconnect();observer.disconnect()};
}

// A garden of six-bladed wheels. Each curled leaf is a pair of adjoining
// quadratic surfaces. The wind front reaches each spindle at a different time.
function pinwheel(s){
    const {controls,c}=s;
    controls.innerHTML=button('←','west','aria-label="Blow west"')+button('Send a gust','gust')+button('→','east','aria-label="Blow east"');
    let backdrop,wheels,wind=1,pulse=4;
    const colors=[['#ffa236','#ef471d','#982030'],['#ffde66','#ffb709','#ef5421'],['#76dfc6','#13aa96','#095564'],['#78bfff','#3975d7','#343582'],['#ffa3b2','#ff647c','#ba154e'],['#b4a1f7','#805dc7','#573875']];
    function landscape(g){
        const {w,h}=s,r=seed(44);
        g.fillStyle=gradient(g,0,0,0,h,'#8ddde1','#c5f3ed','#ffe7a3');g.fillRect(0,0,w,h);
        const sunX=.81*w,sunY=.29*h;
        halo(g,sunX,sunY,.36*h,.36*h,'#fff9ce','#ffe89a75','#fff4a500');
        ellipse(g,sunX,sunY,h*.14,h*.14,'#fff8cf');
        for(let i=0;i<14;i++){
            const x=w*r(),y=h*(.11+.44*r()),l=h*(.02+.026*r());
            if(y<h*.32&&abs(x-w/2)<.25*w)continue;
            for(let j=-2;j<=2;j++)ellipse(g,x+j*l,y-l*.35*cos(j),l*1.5,l*(1-.13*abs(j)),'#fffdf0c7');
        }
        for(let layer=0;layer<4;layer++){
            const points=[[0,h]];
            for(let i=0;i<=96;i++){
                const u=i/96;
                points.push([u*w,h*(.55+.083*layer+.086*sin(6*u+layer*1.8)+.024*cos(15*u+layer))]);
            }
            points.push([w,h]);path(g,points,['#70c8b5','#298f86','#abe088','#5cbc80'][layer]);
            if(layer===3)for(let i=0;i<440;i++){
                const x=r()*w,y=h*(.85+r()*.15);
                if(y<h*(.818+.086*sin(6*x/w+5.4)))continue;
                const size=.65+2*r();
                ellipse(g,x,y,size,size*.75,i%3?'#fff6c7':'#ffba35');
            }
        }
        for(const d of [-1,1]){
            const p=t=>[w*(.5+d*(.5-.268*t)),h*(-.025+.12*sin(PI*t)+.02*t)];
            const strand=[];
            for(let i=0;i<=120;i++)strand.push(p(i/120));
            path(g,strand,null,'#243f55',1.2);
            for(let j=0;j<12;j++){
                const a=p(j/12),b=p((j+.86)/12);
                path(g,[a,b,[(a[0]+b[0])/2,(a[1]+b[1])/2+min(w*.031,h*.068)]],colors[(j+2)%6][1]);
            }
        }
    }
    function wheel(item){
        const {x,y,size,phase,shift}=item;
        const yaw=.28*sin(phase*.2+x*.04)+wind*.12;
        const project=(a,b,z)=>{
            const u=a*cos(yaw)-z*sin(yaw),k=size/(1-.22*(a*sin(yaw)+z*cos(yaw)));
            return [x+u*k,y+b*k];
        };
        const thickness=size*.04;
        path(c,[[x,y],[x+size*.06,y+size*1.6]],null,'#443147',thickness);
        path(c,[[x-thickness*.2,y],[x+size*.06-thickness*.2,y+size*1.6]],null,'#ffc16d',thickness*.3);
        for(let j=0;j<6;j++){
            const a=phase+j*tau/6;
            const p=(u,v,z)=>project(cos(a)*u-sin(a)*v,sin(a)*u+cos(a)*v,z);
            const o=p(0,0,.12),b=p(.91,.427,.015),e=p(.89,-.386,0),f=p(.31,-.32,.31);
            const palette=colors[(j+shift)%6];
            const g=gradient(c,...f,...b,palette[2],palette[1],palette[0]);
            c.beginPath();c.moveTo(...o);c.lineTo(...b);c.lineTo(...e);c.quadraticCurveTo(...p(.33,-.31,.27),...o);
            c.fillStyle=g;c.fill();
            c.beginPath();c.moveTo(...e);c.quadraticCurveTo(...p(.48,.4,.43),...o);c.quadraticCurveTo(...p(.31,-.33,.35),...e);
            c.fillStyle=gradient(c,...o,...e,palette[2],palette[0],palette[1]);c.fill();
            c.strokeStyle='#fffdd188';c.lineWidth=max(.4,size*.005);c.stroke();
            path(c,[b,o],null,'#fff3bd96',max(.4,size*.006));
        }
        ellipse(c,x,y,size*.104,size*.104,'#1f274a');
        ellipse(c,x,y,size*.069,size*.069,'#ffda71');
        ellipse(c,x-size*.02,y-size*.021,size*.027,size*.027,'#fff');
    }
    function gust(d){
        wind=d;
        if(s.fast){for(const item of wheels)item.phase+=d*.78;return}
        pulse=0;
    }
    return {
        resize(){
            const {w,h,small}=s;backdrop=tile(s,landscape);
            const dims=small?[[.08,.54,.115],[.88,.69,.14],[.38,.6,.265],[.1,.86,.127],[.93,.9,.11]]:
                [[.062,.59,.113],[.93,.56,.108],[.58,.7,.184],[.69,.72,.112],[.805,.628,.254],[.373,.679,.286],[.183,.583,.313]];
            const prev=wheels;
            wheels=dims.sort((a,b)=>a[2]-b[2]).map(([x,y,r],i)=>({x:x*w,y:y*h,size:r*min(w,h),phase:prev?.[i]?.phase??(.13+i*1.33),shift:(i*5)%6}));
        },
        reset(){wind=1;pulse=4;wheels.forEach((item,i)=>item.phase=.13+i*1.33)},
        tap(x){gust(x>.5?1:-1)},key:gust,
        drag(x,y,dx){gust(dx<0?-1:1)},
        action(key){gust(key==='west'?-1:key==='east'?1:-wind)},
        active:()=>!s.fast&&pulse<2.9,
        draw(dt){
            c.drawImage(backdrop,0,0,s.w,s.h);
            pulse+=dt;
            for(const item of wheels){
                const delay=wind>0?item.x/s.w:1-item.x/s.w;
                const age=pulse-delay*.48;
                if(age>0&&age<2.4&&!s.fast)item.phase+=wind*dt*17*exp(-age*1.89)*(.85+item.shift*.072);
                wheel(item);
            }
            if(pulse<1.45&&!s.fast)for(let i=0;i<15;i++){
                const p=(pulse-.05*i)*1.4;
                if(p<0||p>1.37)continue;
                const x=s.w*(wind>0?p:1-p),y=s.h*(.32+(i*37%10)*.05);
                c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-wind*105,y+sin(i)*42,x-wind*230,y+15);
                c.strokeStyle='#fffcdbbc';c.lineWidth=1.6;c.stroke();
            }
        }
    };
}

// Perspective loom. Each warp rises or falls over the weft according to
// parity. Every pass of the shuttle adds the chosen yarn to the cloth.
function loom(s){
    const {controls,c}=s;
    const yarn=['#c52e58','#154759','#ea7936','#edb159','#956893'];
    controls.innerHTML=choices(['Rose','Ink','Clay','Gold','Iris'])+button('Pass shuttle','pass')+reset;
    const state=[0,1,3,2,0,0,1,3,0,4,3,0,2,4,0,0,1,1,3,0,2,1];
    let swatch=[...state],cloth,travel=0,from=0,to=0,phase=1;
    function build(g){
        const {w,h,small}=s;
        const beam=(x,y,u,v,depth)=>{
            path(g,[[x+5,y+depth*.3],[u+5,v+depth*.3]],null,'#532615',depth*1.02);
            path(g,[[x,y],[u,v]],null,'#99512b',depth);
            path(g,[[x,y-depth*.18],[u,v-depth*.18]],null,'#ca8353',depth*.64);
            for(let j=-2;j<=2;j++){
                const t=j*depth*.16;
                path(g,[[x,y+t],[u*.44+x*.56,v*.44+y*.56+t+sin(j)*1.8],[u,v+t]],null,j%2?'#74391f70':'#ffe19a90',.93);
            }
        };
        const corner=(u,v,z=0)=>{
            const k=1/(1-.28*v-.06*z);
            return [w*(.5+(u-.5)*.72*k),h*(.095+v*.68*k-z*.075*k)];
        };
        const d=clamp(w*.023,11,32),n=small?33:59,m=24;
        g.fillStyle=gradient(g,0,0,0,h,'#331c24','#542b2c','#eeb28c');g.fillRect(0,0,w,h);
        const r=seed(45);
        for(let i=0;i<650;i++){
            const x=r()*w;
            path(g,[[x,0],[x+sin(i)*4,h]],null,'#f9b46910',1.1);
        }
        for(let i=0;i<2;i++){
            const u=i===0?-.055:1.055;
            beam(...corner(u,-.1),...corner(u,1),d*1.22);
        }
        beam(...corner(-.12,.01),...corner(1.12,.01),d*1.6);
        beam(...corner(-.08,.49),...corner(1.08,.49),d*1.34);
        const palette=[1,3,0,0,2,4,3,1,0,2,2,0,1,4,0,3];
        for(let i=0;i<n;i++){
            const x=(i+.5)/n,shade=yarn[palette[i%16]],a=corner(x,-.12),b=corner(x,.54);
            const size=w*.52/n;
            path(g,[a,b],null,'#3c1926',size);
            path(g,[a,b],null,shade,size*.77);
            path(g,[a,b],null,'#fffcdf9e',size*.17);
        }
        // Curved draw-in at the beat line, then a perspective cloth panel.
        for(let j=0;j<m;j++){
            const v=.41+(j/m)*.59,dy=.59/m;
            for(let i=0;i<n;i++){
                const u=i/n,u1=(i+1)/n;
                const up=(i+j)%2,thread=up?yarn[palette[i%16]]:yarn[swatch[(j+swatch.length-2)%swatch.length]];
                const a=corner(u,v),b=corner(u1,v),f=corner(u1,v+dy),e=corner(u,v+dy);
                path(g,[a,b,f,e],thread,'#4615265e',.65);
                const lx=mix(a[0],b[0],.42),ly=mix(a[1],e[1],.41);
                if(up){
                    path(g,[[lx,a[1]],[mix(e[0],f[0],.42),e[1]]],null,'#fff7db7d',1.25);
                    path(g,[a,e],null,'#2a132641',1.9);
                }else{
                    path(g,[[a[0],ly],[b[0],ly]],null,'#ffe8a77e',1.32);
                    path(g,[a,b],null,'#2b142b48',2.1);
                }
            }
        }
        for(const v of [.055,.208]){
            beam(...corner(-.09,v,1),...corner(1.09,v,1),d*.86);
            for(const u of [-.035,1.035]){
                const [x,y]=corner(u,v,1);
                ellipse(g,x,y,d*.33,d*.33,'#402229');
                ellipse(g,x-1,y-2,d*.225,d*.225,'#efbc6c');
            }
        }
        for(let i=0;i<=n;i++){
            path(g,[corner((i+.5)/n,.068,1),corner((i+.5)/n,.194,1)],null,'#fedcaa88',1.1);
        }
    }
    function pass(){
        if(phase<1)finish();
        from=travel;to=travel>.5?0:1;phase=0;
        if(s.fast)finish();
    }
    function finish(){
        phase=1;travel=to;swatch.pop();swatch.unshift(s.mode);
        cloth=tile(s,build);
    }
    return {
        resize(){cloth=tile(s,build)},
        action:pass,tap:pass,key:pass,
        reset(){swatch=[...state];travel=0;phase=1;cloth=tile(s,build)},
        drag(x){phase=1;travel=clamp((x-.24)/.52)},
        end(){from=travel;to=travel>.5?1:0;phase=.36;if(s.fast)finish()},
        active:()=>phase<1,
        draw(dt){
            if(phase<1){
                phase+=dt*1.29;
                if(phase>=1||s.fast)finish();else travel=mix(from,to,(1-cos(PI*phase))/2);
            }
            const {w,h,small}=s;
            c.drawImage(cloth,0,0,w,h);
            const x=w*mix(.28,.72,travel),y=h*.315;
            path(c,[[w*(to? .09:.91),h*.406],[x,y]],null,yarn[s.mode],3.5);
            const u=min(w*.205,h*.36),v=u*.288;
            c.save();c.translate(x,y);c.rotate(-.05+.1*travel);
            halo(c,0,.35*v,1.2*u,1.2*v,'#210b27ed','#3c12249b','transparent');
            const shuttle=[[u,0],[.67*u,v*.69],[-.67*u,v*.69],[-u,0],[-u*.67,-v*.69],[u*.67,-v*.69]];
            path(c,shuttle,gradient(c,0,-v,0,v,'#fff0be','#c98d4a','#753312'),'#6d3522',2);
            path(c,[[.76*u,0],[.46*u,v*.5],[-.46*u,v*.5],[-.76*u,0],[-.46*u,-v*.5],[.46*u,-v*.5]],'#3c1821','#ffe69e',1.3);
            c.fillStyle='#d39c5b';c.fillRect(-.68*u,-3,1.36*u,6);
            c.fillStyle=yarn[s.mode];c.fillRect(-.45*u,-v*.42,.9*u,v*.84);
            for(let i=-21;i<21;i++){
                const dx=i*u*.021;
                path(c,[[dx,-v*.42],[dx+3,v*.42]],null,i%2?'#ffddac9a':'#17072259',1.1);
            }
            c.restore();
        }
    };
}

// An immersed Möbius band. Transport a local orthonormal frame along the
// centreline. Its transverse vector reverses after one complete circuit.
function mobius(s){
    const {c,controls}=s;
    controls.innerHTML=play('Walk the loop')+button('Half turn','turn')+'<output aria-live="off"></output>'+reset;
    const meter=controls.querySelector('output');
    const start=3.89;
    let progress=start,goal=start;
    const center=t=>[1.85*sin(t),.685*sin(2*t),.75*cos(t)];
    function frame(t){
        const tangent=unit([1.85*cos(t),1.37*cos(2*t),-.75*sin(t)]);
        const perpendicular=unit(cross([0,0,1],tangent)),binormal=cross(tangent,perpendicular);
        const a=t*.5+.46;
        const across=perpendicular.map((v,i)=>v*cos(a)+binormal[i]*sin(a));
        return [center(t),across,cross(across,tangent),tangent];
    }
    function move(d){goal+=d;if(s.fast)progress=goal}
    return {
        reset(){goal=progress=start},action(){move(PI)},key(n){move(n*PI*.22)},
        drag(x,y,dx){progress+=dx*tau*1.35;goal=progress},
        tap(){move(PI*.68)},
        active:()=>abs(goal-progress)>.002,
        draw(dt){
            if(s.playing){progress+=dt*.85;goal+=dt*.85}
            if(s.fast||abs(goal-progress)<.003)progress=goal;
            else progress+=(goal-progress)*(1-exp(-dt*5));
            const {w,h,small}=s,scale=min(w/4.56,h/2.57),angle=small?-.2:-.095;
            const view=p=>{
                const [x,y,z]=p,k=scale/(1-.134*z);
                return [w*.5+(x*cos(angle)-y*sin(angle))*k,h*.505+(x*sin(angle)+y*cos(angle))*k];
            };
            halo(c,w*.5,h*.87,scale*1.98,scale*.12,'#9124474f','#94355027','transparent');
            const stack=[],rows=176;
            const section=t=>{
                const [p,d]=frame(t);
                return v=>at(p,d,v);
            };
            const ab=[-.32,-.297,-.276,-.245,.242,.275,.297,.32];
            for(let i=0;i<rows;i++){
                const t=i*tau/rows,q=section(t),r=section(t+tau/rows);
                const n=frame(t)[2],lighting=clamp(.26+.86*abs(n[0]*-.45+n[1]*-.58+n[2]*.65));
                const glint=pow(max(0,cos(3*t+.24)),14);
                const tone=round(14+33*lighting+5*sin(3*t)+18*glint);
                const silk=d=>'hsl('+(346+11*cos(t))+' 83% '+(tone+d)+'%)';
                const red=gradient(c,...view(q(-.3)),...view(q(.3)),silk(-8),silk(5),silk(9),silk(5),silk(-8));
                stack.push([q(0)[2],()=>{
                    for(let j=0;j<ab.length-1;j++){
                        const a=ab[j],b=ab[j+1],paint=j===1||j===5?'#f2cf89':j===0||j===6?'#68112c':red;
                        path(c,[view(q(a)),view(q(b)),view(r(b)),view(r(a))],paint,paint,.68);
                    }
                    if(i%3===0)path(c,[view(q(0)),view(r(0))],null,'#ffe4ac',max(1,scale*.012));
                }]);
            }
            const [p,,up,tangent]=frame(progress);
            stack.push([p[2]+.33,()=>{
                const foot=(u,v)=>view(at(at(p,tangent,u*1.16),up,v*1.21));
                halo(c,...foot(0,.15),scale*.28,scale*.27,'#ffc555b4','#ffde7e29','transparent');
                const gold='#ffb528',shadow='#462032',swing=sin(progress*13+.94)*.092;
                const draw=(p,q,bold)=>path(c,[p,q],null,shadow,scale*bold);
                c.lineCap='round';
                draw(foot(0,.157),foot(swing,0),.042);
                draw(foot(0,.157),foot(-swing,0),.04);
                draw(foot(.01,.29),foot(swing*1.4,.19),.035);
                draw(foot(.01,.29),foot(-swing*1.4,.19),.035);
                path(c,[foot(0,.315),foot(0,.166)],null,gold,scale*.123);
                const [x,y]=foot(.01,.416),r=scale*.088;
                ellipse(c,x,y,r,r,shade(c.createRadialGradient(x-r*.36,y-r*.34,.1,x,y,r),['#fff5cf','#ffb944','#a25212']),shadow,.8);
            }]);
            for(const [,paint] of stack.sort((a,b)=>a[0]-b[0]))paint();
            const label=floor(((((progress-start)/tau+.00001)%2)+2)%2)+1;
            const mark='Lap '+label+' / 2';
            if(meter.textContent!==mark)meter.textContent=mark;
        }
    };
}

// Paint a complete cylindrical glaze before wrapping it around the wheel.
// No raster assets are used. The scene samples these brush strokes at the
// inverse cylindrical longitude of each visible point.
function glaze(mode){
    const g=sheet(1400,700);
    const blue='#124087',deep='#123667',light='#417bb3',r=seed(907);
    g.fillStyle='#f6fbff';g.fillRect(0,0,1400,700);
    for(const [y,h] of [[4,5],[15,14],[37,2],[58,3],[135,4],[160,7],[560,9],[576,2],[637,4],[662,15],[686,7]]){
        g.fillStyle=y%2?deep:blue;g.fillRect(0,y,1400,h);
    }
    function brush(x,y,a,length,width,ink){
        g.save();g.translate(x,y);g.rotate(a);
        g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(length*.53,-width,length,0);g.quadraticCurveTo(length*.55,width*.68,0,0);
        g.fillStyle=ink;g.fill();
        path(g,[[0,0],[length*.92,-width*.06]],null,'#edf9ff66',1.5);g.restore();
    }
    for(let j=0;j<56;j++){
        const x=j*25;
        path(g,[[x,64],[x+12,126],[x+25,64]],null,blue,3);
        ellipse(g,x+12,79,4,4,blue);
        brush(x+12,630,-PI/2,43,16,blue);
        ellipse(g,x,609,3.5,3.5,light);
    }
    for(let i=0;i<7;i++){
        const x=i*200+94,y=356+56*cos(i*2.7);
        if(mode===0){
            for(let j=0;j<5;j++){
                const t=j*2.4+.7;
                const u=x+112*cos(t),v=y+109*sin(t);
                g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-34*sin(t),y+36*cos(t),u,v);
                g.strokeStyle=blue;g.lineWidth=4;g.stroke();
                brush(u,v,t+.13,58,27,blue);
                brush(u,v,t-1.12,47,22,light);
                brush(u,v,t+1.08,39,21,deep);
            }
            for(let j=0;j<31;j++){
                const angle=j*2.4,len=96-j*2.4;
                brush(x,y,angle,len,48-j*.78,j%2?light:blue);
            }
            ellipse(g,x,y,9,9,'#d9af66');
            for(let j=0;j<12;j++)ellipse(g,x+18*sin(j*.524),y+18*cos(j*.524),2.8,2.8,'#fffce7');
        }else if(mode===1){
            g.save();g.translate(x,y);g.rotate(-.67+.55*sin(i*4));
            brush(-65,0,0,151,89,blue);
            brush(-33,-13,-2.47,54,40,light);brush(-33,13,2.47,54,37,light);
            brush(-61,0,-2.43,62,46,blue);brush(-61,0,2.43,64,43,blue);
            for(let j=-3;j<3;j++)for(let k=-1;k<=1;k++){
                g.strokeStyle='#a4c5e4';g.lineWidth=2;g.beginPath();g.arc(j*12,k*15,8,-1.1,1.1);g.stroke();
            }
            ellipse(g,56,0,8,8,'white');ellipse(g,57,0,5,5,deep);g.restore();
            for(let j=0;j<11;j++)ellipse(g,x+88*r(),y-85-46*r(),r()*7,r()*5,null,light,2);
        }else{
            for(let j=0;j<6;j++){
                const p=[];
                for(let k=0;k<97;k++){
                    const a=k*.113,h=.72*k;
                    p.push([x+h*cos(a),y+20*(j-3)+h*sin(a)]);
                }
                path(g,p,null,j%2?light:blue,4);
                brush(x+36,y+66,1.09,86,25,light);
            }
        }
    }
    for(let i=0;i<1270;i++)ellipse(g,r()*1400,r()*700,1.35,1.35,'#14488527');
    return g.getImageData(0,0,1400,700).data;
}
function porcelain(s){
    const {controls,c}=s;
    controls.innerHTML='<div class="glaze-tray">'+choices(['Peony','Koi','Cloud'])+'</div><div class="wheel-actions">'+play('Turn wheel')+reset+'</div>';
    const glazes=[],levels=164;
    const edit=new Float32Array(levels);
    let backdrop,clay,image,rotation=0,section=.54;
    const deformation=v=>{
        const x=clamp(v*(levels-1),0,levels-1),j=floor(x);
        const pressure=mix(edit[j],edit[min(levels-1,j+1)],x-j);
        const limit=pressure>0?.1:.058;
        return limit*Math.tanh(pressure/limit);
    };
    const profile=v=>.142-.067*sin(PI*v)+.211*pow(sin(PI*pow(v,1.34)),2.5)+.022*cos(PI*8*v)*exp(-24*v)+.028*exp(-1700*(v-.97)**2)+deformation(v);
    function adjust(v,amount){
        for(let i=3;i<levels-5;i++){
            const d=i/levels-v;
            edit[i]=clamp(edit[i]+amount*exp(-48*d*d),-.12,.2);
        }
    }
    function studio(g){
        const {w,h}=s;
        const size=min(w,h);
        g.fillStyle=gradient(g,0,0,0,h,'#123055','#4d85aa','#cce8ee');
        g.fillRect(0,0,w,h);
        for(const side of [-1,1]){
            g.beginPath();g.rect(0,0,w,h);g.arc(w*.5,h*.465,size*.416,0,tau,true);
            g.save();g.clip();g.strokeStyle='#c6eeff55';g.lineWidth=.8;
            for(let i=-1;i<14;i++)for(let j=-2;j<16;j++){
                const step=size*.09,u=w*.5+i*step*side,v=j*step;
                path(g,[[u,v+step*.5],[u+step*.5*side,v],[u+step*side,v+step*.5],[u+step*.5*side,v+step],[u,v+step*.5]],null,'#dfedff44',1);
                ellipse(g,u+step*.5*side,v+step*.5,step*.09,step*.09,null,'#dbedff66');
            }
            g.restore();
        }
        ellipse(g,w*.5,h*.465,size*.412,size*.412,gradient(g,0,0,0,h,'#b7dcf6','#e7f3ff','#8db9d9'),'#e5ca87',2);
        for(let j=0;j<2;j++)ellipse(g,w*.5,h*.465,size*(.429+j*.013),size*(.429+j*.013),null,'#fff1cbb0',1);
        const random=seed(68);
        for(let i=0;i<118;i++){
            const x=w*random(),y=h*random()*.8;
            if(abs(x-w*.5)<size*.42)continue;
            ellipse(g,x,y,1.3,1.3,'#e7ffffb0');
        }
        g.fillStyle=gradient(g,0,h*.83,0,h,'#aeccdc','#dcebf4');
        g.fillRect(0,h*.83,w,h*.17);
        halo(g,w*.5,h*.916,size*.54,h*.076,'#152d53b3','#32567d66','transparent');
        const radius=size*.322;
        g.fillStyle='#113159';g.fillRect(w*.5-radius,h*.848,radius*2,h*.056);
        ellipse(g,w*.5,h*.904,radius,h*.048,'#113159');
        ellipse(g,w*.5,h*.891,radius,h*.047,null,'#c6a46c',2);
        ellipse(g,w*.5,h*.848,radius,h*.048,'#6793b6','#dec386',3);
        halo(g,w*.5,h*.846,radius*.93,h*.039,'#00214b','#17355a99','transparent');
    }
    function render(){
        const tex=glazes[s.mode]??=glaze(s.mode);
        const W=image.width,H=image.height,data=image.data;
        const spin=floor((rotation+s.t*.134)*1400);
        for(let j=0;j<H;j++){
            const v=j/H,radius=profile(v)*H;
            const slope=(profile(min(1,v+.009))-profile(max(0,v-.009)))/.018;
            const norm=1/sqrt(1+slope*slope);
            let i0=max(0,Math.ceil(W*.5-radius)),i1=min(W,floor(W*.5+radius));
            data.fill(0,j*W*4,(j*W+i0)*4);data.fill(0,(j*W+i1)*4,(j+1)*W*4);
            for(let i=i0;i<i1;i++){
                const x=(i-W*.5)/radius,z=sqrt(max(0,1-x*x));
                const u=((floor(1400*(.5+Math.asin(x)/tau))+spin)%1400+1400)%1400;
                const vv=clamp(floor((v-.015*z)*700),0,699);
                const src=(vv*1400+u)*4,index=(j*W+i)*4;
                const shine=pow(max(0,(z*.954-.3*x+.05*slope)*norm),46)*64;
                const glow=76*exp(-780*(x+.51+.066*sin(7*v))**2)*(.6+.33*cos(6*v));
                const light=.54+.48*max(0,(.8*z-.42*x+.26*slope)*norm)+.125*z;
                for(let n=0;n<3;n++)data[index+n]=tex[src+n]*light+shine+glow+(1-z)*n*13;
                data[index+3]=255;
            }
        }
        clay.putImageData(image,0,0);
    }
    return {
        resize(){
            backdrop=tile(s,studio);
            const height=round(min(710,s.h*s.dpr*.77)),width=round(.89*height);
            clay=sheet(width,height);image=clay.createImageData(width,height);
        },
        reset(){rotation=0;edit.fill(0)},key(n){adjust(section,n*.025)},
        start(x,y){section=clamp((y-.08)/.77)},
        drag(x,y,dx,dy,u){adjust(section,dx*(u>.5?1:-1)*1.4);rotation+=dx*.25},
        draw(){
            const {w,h}=s;
            c.drawImage(backdrop,0,0,w,h);
            const height=h*.77,width=height*.89;
            render();c.drawImage(clay.canvas,w*.5-width*.5,h*.078,width,height);
            const rim=profile(0)*height;
            ellipse(c,w*.5,h*.078,rim,height*.022,'#f3f6ff','#c29d55',1.8);
            ellipse(c,w*.5,h*.078,rim*.89,height*.015,gradient(c,0,h*.06,0,h*.09,'#0a2360','#6697be'));
        }
    };
}

// Binary jewel clouds. Inclined orbital planes, depth sorting and perspective
// maintain the front/back relationship during a pull or a merger.
function binary(s){
    const {c,controls}=s;
    controls.innerHTML=button('Collide','fuse','aria-pressed="false"')+play('Orbit')+reset;
    const merge=controls.querySelector('[data-key="fuse"]');
    const points=[],sprites=[],random=seed(140);
    for(let i=0;i<3100;i++){
        const r=pow(random(),.85);
        points.push({
            d:i%2?1:-1,r:.14+r*.87,a:random()*tau,y:(random()-.5)*(.25+.11*sin(i)),
            size:.45+pow(random(),6)*4.1,tone:floor(random()*4),drift:random()*.24
        });
    }
    for(let i=0;i<4;i++){
        const g=sheet(56,56);
        const gold=[['#fffec8','#ffe599','#b13112'],['#fffaf1','#ff9d6e','#901227'],['#ffffe9','#f9c044','#ac4518'],['#fffbe8','#fce7bc','#c78051']][i];
        ellipse(g,28,28,26,26,shade(g.createRadialGradient(22,14,1,29,25,29),[gold[0],gold[1],gold[2],'#6e1f28',gold[1]]));
        ellipse(g,19,13,7,4,'#fff9ecce',null,1,-.51);sprites.push(g.canvas);
    }
    let stars,target=0,combine=0,offset=[0,0],chosen=1,energy=0;
    function sky(g){
        const {w,h,unit}=s;
        const r=seed(44);
        g.fillStyle=gradient(g,0,0,w,h,'#140b23','#470d24','#27102b','#120a22');
        g.fillRect(0,0,w,h);
        halo(g,w*.48,h*.46,.49*w,.7*h,'#d7422848','#75253025','transparent');
        for(let i=0;i<1850;i++){
            const x=r()*w,y=r()*h,a=r()**9*1.1+.23;
            ellipse(g,x,y,a,a,'#ffedc5'+(32+floor(r()*165)).toString(16));
            if(i%58===0){
                const l=r()*5+3;
                halo(g,x,y,l*2.5,l*2.5,'#ffcd7b99','transparent');
                path(g,[[x-l,y],[x+l,y]],null,'#f8d590',.62);
                path(g,[[x,y-l],[x,y+l]],null,'#f8d590',.62);
            }
        }
        for(let j=0;j<9;j++)ellipse(g,w*.5,h*.5,w*(.48-.01*j),unit*(.23+.018*j),null,'#f6ca9024',.65,-.23);
    }
    function stage(aim){
        target=aim;offset=[0,0];
        merge.textContent=aim?'Separate':'Collide';merge.setAttribute('aria-pressed',String(!!aim));
        if(s.fast)combine=aim;else energy=1;
    }
    return {
        resize(){stars=tile(s,sky)},
        action(){stage(1-target)},tap(){stage(1-target)},reset(){stage(0);energy=0;combine=0},
        start(x){chosen=x>.5?1:-1},
        drag(x,y){if(target)stage(0);offset=[clamp(x-.5,-.44,.44)-chosen*.227,clamp(y-.5,-.36,.36)+chosen*.113]},
        key(n){if(target)stage(0);offset[0]=clamp(offset[0]+n*.058,-.3,.3)},
        active:()=>abs(target-combine)>.0008||energy>.001,
        draw(dt){
            const {w,h,t,unit,small}=s;
            c.drawImage(stars,0,0,w,h);
            combine+=(target-combine)*(s.fast?1:1-exp(-3.8*dt));energy=s.fast?0:energy*exp(-3.15*dt);
            const burst=sin(combine*PI)*energy*1.8;
            const scale=unit*(small?.283:.415)*(1-combine*.238);
            const nuclei={};
            for(const d of [-1,1]){
                const x=w*(.5+(.227*d+(d===chosen?offset[0]:0))*(1-combine));
                const y=h*(.5+(-.113*d+(d===chosen?offset[1]:0))*(1-combine));
                nuclei[d]=[x,y];
                halo(c,x,y,scale,scale,'#ffb2519c','#e535222a','transparent');
                halo(c,x,y,scale*.29,scale*.29,'#fff9b6','#ffa12ea8','transparent');
                for(let i=0;i<3;i++){
                    const r=scale*(1+i*.062+combine*.42);
                    ellipse(c,x,y,r,r*(.4+.035*i),null,'#ffdc9c54',.72,.49*d-.34+combine*.74);
                }
            }
            const queue=[];
            for(const p of points){
                const angle=p.a+t*(.15+p.drift)/sqrt(p.r)+combine*(2.75+p.drift)*p.d;
                const phi=p.d*(.38+.09*sin(2*angle+.4*p.a))-.22*combine;
                const radius=p.r*(1+.52*combine)+burst*sin(p.a*19)*.33;
                const u=radius*cos(angle),v=radius*sin(angle),a=.49*p.d-.34+combine*.74;
                const z=sin(phi)*p.y+cos(phi)*v;
                const b=cos(phi)*p.y-sin(phi)*v;
                const k=scale/(1-.213*z);
                const x=nuclei[p.d][0]+(u*cos(a)-b*sin(a))*k;
                const y=nuclei[p.d][1]+(u*sin(a)+b*cos(a))*k;
                const r=(.87+p.size)*max(.6,k/150);
                queue.push([x,y,r,z,p.tone]);
            }
            for(const d of [-1,1])queue.push([...nuclei[d],scale*(.131+.065*combine),0,d>0?1:2]);
            queue.sort((a,b)=>a[3]-b[3]);
            for(const [x,y,r,z,tone] of queue){
                // Let far particles fade behind the type and the brass controls.
                const band=.274+abs(x/w-.5)*.52;
                const fade=clamp((band-abs(y/h-.49))*14,.04,1);
                c.globalAlpha=clamp(.82+z*.51,.39,1)*fade;
                c.drawImage(sprites[tone],x-r,y-r,2*r,2*r);
            }
            c.globalAlpha=1;
            halo(c,w*.5,h*.13,w*.32,h*.129,'#28081f58','transparent');
        }
    };
}
