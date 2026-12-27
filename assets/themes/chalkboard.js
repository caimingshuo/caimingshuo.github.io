// A pocket shape classifier for the lecture board. No drawing leaves the page.
(function () {
    'use strict';
    const {cos, sin, PI, hypot, min, max} = Math;
    const names = ['Circle', 'Triangle', 'Square'];
    const colors = ['#fff3db', '#ffda69', '#ffaeca', '#8fd9ff'];

    // Trace the convex envelope so separate chalk strokes can form a single shape.
    function outline(points) {
        function chain(sorted) {
            const path = [];
            for (const [x,y] of sorted) {
                while (path.length > 1) {
                    const a = path[path.length-2], b = path[path.length-1];
                    if ((b[0]-a[0])*(y-a[1]) > (b[1]-a[1])*(x-a[0])) break;
                    path.pop();
                }
                path.push([x,y]);
            }
            path.pop();
            return path;
        }
        const sorted = points.slice().sort((a,b) => a[0]-b[0] || a[1]-b[1]);
        return chain(sorted).concat(chain(sorted.reverse()));
    }

    // Fourier amplitudes of the normalized radius, invariant to size and rotation.
    function features(points) {
        const path = outline(points), steps = [0], ring = [];
        if (path.length < 3) return;
        path.push(path[0]);
        let perimeter = 0;
        for (let i=1; i<path.length; i++) {
            perimeter += hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
            steps.push(perimeter);
        }
        if (perimeter < 45) return;
        let cx=0, cy=0;
        for (let i=0, j=1; i<72; i++) {
            const d = i/72*perimeter;
            while (steps[j] < d) j++;
            const a = path[j-1], b = path[j], f = (d-steps[j-1])/(steps[j]-steps[j-1]);
            const x = a[0]+(b[0]-a[0])*f, y = a[1]+(b[1]-a[1])*f;
            ring.push([x,y]);
            cx += x/72;
            cy += y/72;
        }
        const r = ring.map(([x,y]) => hypot(x-cx,y-cy));
        const sum = r.reduce((a,b) => a+b);
        return [2,3,4,6].map((k,i) => {
            let real=0, imag=0;
            r.forEach((v,j) => {
                const angle = k*j*PI/36;
                real += v*cos(angle);
                imag += v*sin(angle);
            });
            return min(1,hypot(real,imag)/sum*[6,7,12,18][i]);
        });
    }

    // A 4 → 5 → 3 network trained offline on 12,000 synthetic, distorted
    // outlines. Last coefficient of each row is the bias. Nodes display these
    // actual activations. This little model only knows the three shapes listed.
    function classify(points) {
        const x = features(points);
        if (!x) return;
        const layer = (values,rows) => rows.map(row => values.reduce((sum,v,i) => sum+v*row[i],row[values.length]));
        const hidden = layer(x,[
            [2.533, 6.475, -5.479, 3.975, -4.027],
            [-1.699, -6.047, -8.496, -5.072, 5.428],
            [-.473, -6.253, -8.46, -3.509, 4.714],
            [-1.97, -2.608, 7.711, -.025, -.816],
            [-1.784, -2.745, 7.844, -.819, -.729]
        ]).map(v => 1/(1+Math.exp(-v)));
        const out = layer(hidden,[
            [-7.959, 10.801, 9.146, -4.565, -4.353, -2.051],
            [9.763, -5.961, -4.285, -8.114, -7.926, 4.22],
            [-8.702, -6.378, -9.212, 7.832, 8.506, -2.122]
        ]).map(Math.exp);
        const total = out.reduce((a,b) => a+b);
        return [x,hidden,out.map(v => v/total)];
    }

    function sample(index) {
        const path = [];
        const sides = [96,3,4][index];
        for (let i=0; i<sides; i++) {
            const a = i*2*PI/sides-PI/2-(index===2?PI/4:0)-.085;
            const radius = [44+1.1*sin(3*a),54,56][index];
            path.push([77+radius*cos(a), (index===1 ? 87 : 77)+radius*sin(a)]);
        }
        return path.concat(path.slice(0,1));
    }

    function surface(canvas,width,height) {
        const ratio = min(3,max(devicePixelRatio,1.5));
        canvas.width = width*ratio;
        canvas.height = height*ratio;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.scale(ratio,ratio);
        ctx.lineCap = ctx.lineJoin = 'round';
        return ctx;
    }

    // A grainy core, soft edge and loose chalk dust. Deterministic flecks
    // avoid shimmer while the network pulses or the drawing is replayed.
    function line(ctx,a,b,color,weight,key) {
        let seed = key+212;
        const random = () => (seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
        const dx=b[0]-a[0], dy=b[1]-a[1], count=Math.ceil(hypot(dx,dy)*2);
        if (!count) return;
        ctx.save();
        ctx.fillStyle = ctx.strokeStyle = color;
        ctx.lineWidth = weight*.76;
        ctx.globalAlpha *= .64;
        ctx.beginPath();
        ctx.moveTo(...a);
        for (let j=4; j<count; j+=4) {
            ctx.lineTo(a[0]+dx*j/count+.85*(random()-.5),a[1]+dy*j/count+.85*(random()-.5));
        }
        ctx.lineTo(...b);
        ctx.stroke();
        ctx.globalAlpha *= .79;
        const dust = new Path2D();
        for (let j=0; j<count*2; j++) {
            const f=random(), scatter=(j%8?1.14:2.3)*weight;
            const x=a[0]+dx*f+scatter*(random()-.5), y=a[1]+dy*f+scatter*(random()-.5);
            dust.rect(x-.45,y-.45,.4+random(),.48+random());
        }
        ctx.fill(dust);
        ctx.restore();
    }

    const nodes = [[38,76,114,152],[17,56,94,132,170],[47,96,144]].map((ys,i) =>
        ys.map(y => [29+i*76,y]));
    const palette = [colors[3],colors[1],colors[2]];
    function network(ctx,values,time=1) {
        ctx.clearRect(0,0,220,190);
        const activation = (i,j) => (values?.[i][j] || 0)*max(0,min(1,(time-i*.31)/.16));
        line(ctx,[0,94],[14,94],colors[0],1.75,76);
        line(ctx,[8,88],[14,94],colors[0],1.75,68);
        line(ctx,[8,100],[14,94],colors[0],1.75,68);
        for (let i=0; i<2; i++) {
            const t = max(0,min(1,(time-i*.31)/.36));
            nodes[i].forEach((a,j) => nodes[i+1].forEach((b,k) => {
                const p = activation(i,j);
                ctx.save();
                ctx.globalAlpha = .34+.56*p;
                line(ctx,a,b,p>.4?palette[i]:colors[0],1.18+p*.52,23*j+k);
                if (t>0 && t<1) {
                    ctx.beginPath();
                    ctx.fillStyle = colors[0];
                    ctx.arc(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,1.1+1.25*p,0,2*PI);
                    ctx.fill();
                }
                ctx.restore();
            }));
        }
        nodes.forEach((layer,i) => layer.forEach(([x,y],j) => {
            const value = activation(i,j);
            const c = palette[i];
            ctx.save();
            ctx.beginPath();
            ctx.arc(x,y,10.6,0,PI*2);
            ctx.fillStyle = '#284139';
            ctx.fill();
            ctx.shadowColor = ctx.fillStyle = ctx.strokeStyle = c;
            ctx.shadowBlur = value*19;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let n=0; n<29; n++) {
                const a=n*.24+j*.5;
                ctx.lineTo(x+(10.65+.6*cos(a*3+j))*cos(a),y+(10.9+.5*sin(a*4+j))*sin(a));
            }
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.globalAlpha = value;
            for (let n=-6; n<=6; n+=3) {
                const dx = Math.sqrt(50-n*n);
                line(ctx,[x-dx+n*.55,y+dx*.55+n],[x+dx+n*.55,y-dx*.55+n],c,2.8,j+n);
            }
            if (i===2 && value>.5) {
                for (let n=-1; n<=1; n++) line(ctx,[199,y+n*6],[208+4*(1-Math.abs(n)),y+n*11],c,2.4,n);
            }
            ctx.restore();
        }));
    }

    window.HomepageChalkboard = function(host) {
        host.innerHTML = `
            <div class="chalk-prompt">Draw a shape
                <svg viewBox="0 0 30 30" aria-hidden="true"><path d="M29 2Q3 -2 5 26M1 18L5 28 12 20"/></svg>
            </div>
            <div class="chalk-examples" role="group" aria-label="Try a sample drawing">
                <button type="button" aria-label="Try a circle"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M13 5C-2 7 2 30 17 28S32 2 13 4Q8 5 6 9"/></svg></button>
                <button type="button" aria-label="Try a triangle"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M15 4Q10 14 3 27L29 26Q22 15 15 3L13 8"/></svg></button>
                <button type="button" aria-label="Try a square"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 4Q6 15 4 28L28 27 27 4Q17 5 4 4L5 10"/></svg></button>
            </div>
            <canvas class="chalk-pad" role="img" aria-label="Sketch a circle, triangle or square here, or try a sample with the buttons above."></canvas>
            <canvas class="chalk-net" aria-hidden="true"></canvas>
            <div class="chalk-tools" role="group" aria-label="Chalk and eraser">
                <button type="button" aria-label="White chalk" aria-pressed="false"></button>
                <button type="button" aria-label="Yellow chalk" aria-pressed="true"></button>
                <button type="button" aria-label="Pink chalk" aria-pressed="false"></button>
                <button type="button" aria-label="Blue chalk" aria-pressed="false"></button>
                <button type="button" aria-label="Erase drawing"></button>
            </div>
            <output aria-label="Network guess"></output>
            <div class="chalk-solid">
                <span>Turn the solid</span>
                <canvas tabindex="0" role="button" aria-label="Drag or use arrows to rotate the extruded outline. Enter turns it, Home resets."></canvas>
                <label>Depth <input type="range" min="0" max="90" value="62" aria-label="Extrusion depth"></label>
            </div>`;
        const [pad,graph] = host.querySelectorAll('canvas');
        const paper = surface(pad,154,154), chart = surface(graph,220,190);
        if (!paper || !chart) { host.replaceChildren(); return; }
        const tools = [...host.querySelectorAll('.chalk-tools button')];
        const result = host.querySelector('output');
        const events = new AbortController(), reduced = matchMedia('(prefers-reduced-motion: reduce)');
        const on = (el,kind,fn) => el.addEventListener(kind,fn,{signal:events.signal});

        const view=host.querySelector('.chalk-solid canvas'), depth=host.querySelector('input');
        const solid=surface(view,220,190);
        let yaw=-.63, pitch=.46, drag, hull=[];
        function rotate(){
            solid.clearRect(0,0,220,190);
            if(!hull.length)return;
            // Orthographic projection of both end caps and the ruled surface.
            const project=([x,y],z)=>{
                x-=77; y-=77;
                const t=z*cos(yaw)-x*sin(yaw);
                return [110+x*cos(yaw)+z*sin(yaw),95+y*cos(pitch)-t*sin(pitch),t*cos(pitch)+y*sin(pitch)];
            };
            const [a,b]=[-1,1].map(k=>hull.map(p=>project(p,k*depth.value/2)));
            const faces=[a,b,...a.map((p,i)=>{
                const j=(i+1)%a.length;
                return [p,b[i],b[j],a[j]];
            })].map((v,i)=>({v,i,z:v.reduce((r,p)=>r+p[2],0)/v.length}));
            for(const {v,i,z} of faces.sort((l,r)=>l.z-r.z)){
                solid.beginPath();
                v.forEach(([x,y])=>solid.lineTo(x,y));
                solid.closePath();
                solid.fillStyle='#1a3938'; solid.fill();
                solid.fillStyle=i<2?colors[selected]:palette[i%3];
                solid.globalAlpha=.18+z*.0016;
                solid.fill(); solid.globalAlpha=1;
                if(i<2){
                    solid.save(); solid.clip();
                    for(let n=-180;n<220;n+=7)line(solid,[n,0],[n+165,190],colors[selected],.58,n);
                    solid.restore();
                }
                solid.strokeStyle=i<2?colors[selected]:'#a9e7f5';
                solid.lineWidth=i<2?2.6:1.05;
                solid.stroke();
            }
        }
        on(depth,'input',rotate);
        on(view,'pointerdown',e=>{
            if(e.button||!e.isPrimary)return;
            view.setPointerCapture(e.pointerId);
            drag=[e.clientX,e.clientY,yaw,pitch];
        });
        on(view,'lostpointercapture',()=>drag=null);
        on(view,'pointermove',e=>{
            if(!drag||!e.isPrimary)return;
            yaw=drag[2]+(e.clientX-drag[0])*.021;
            pitch=drag[3]-(e.clientY-drag[1])*.021;
            rotate();
        });
        on(view,'keydown',e=>{
            if(e.key==='Home'){yaw=-.63; pitch=.46; depth.value=62}
            else if(e.key==='ArrowLeft')yaw-=.2;
            else if(e.key==='ArrowRight')yaw+=.2;
            else if(e.key==='ArrowUp')pitch+=.2;
            else if(e.key==='ArrowDown')pitch-=.2;
            else if(e.key==='Enter'||e.key===' ')yaw+=.77;
            else return;
            e.preventDefault();rotate();
        });
        let raf=0, points=[], previous, pointer, selected=1, values, started=0, isExample=true, visible=true;
        function frame(t) {
            raf=0;
            const progress = reduced.matches || !values ? 1 : min(1,(t-started)/920);
            network(chart,values,progress);
            if (progress<1) raf=requestAnimationFrame(frame);
            else if (values) result.textContent = names[values[2].indexOf(max(...values[2]))]+'!';
        }
        function run() {
            values=classify(points);
            const outlinePoints=values?outline(points):[];
            hull=outlinePoints.filter((_,i)=>i%Math.ceil(outlinePoints.length/30)===0);
            rotate();
            started=performance.now();
            result.textContent = '';
            cancelAnimationFrame(raf);
            if (visible) frame(started);
        }
        function clear() {
            points=[];
            paper.clearRect(0,0,154,154);
            previous=pointer=undefined;
            isExample=false;
            run();
        }
        function draw(p) {
            if (points.length>=2400) return;
            if (previous && hypot(p[0]-previous[0],p[1]-previous[1])<.65) return;
            const from = previous || [p[0]+.65,p[1]+.4];
            line(paper,from,p,colors[selected],4.2,points.length);
            points.push(p);
            previous=p;
        }
        function example(i) {
            clear();
            sample(i).forEach(draw);
            isExample=true;
            run();
        }
        function move(e) {
            if (pointer!==e.pointerId) return;
            const r=pad.getBoundingClientRect();
            draw([max(1,min(153,(e.clientX-r.left)*154/r.width)),max(1,min(153,(e.clientY-r.top)*154/r.height))]);
        }
        on(pad,'pointerdown',e => {
            if (e.button!==0 || !e.isPrimary) return;
            if (isExample || points.length>=2400) clear();
            pad.setPointerCapture(e.pointerId);
            previous=undefined;
            pointer=e.pointerId;
            cancelAnimationFrame(raf);
            result.textContent='';
            network(chart);
            move(e);
        });
        on(pad,'pointermove',move);
        on(pad,'pointerup',move);
        on(pad,'lostpointercapture',e => {
            if (e.pointerId!==pointer) return;
            pointer=undefined;
            run();
        });
        host.querySelectorAll('.chalk-examples button').forEach((el,i) => {
            el.title=el.getAttribute('aria-label');
            on(el,'click',() => example(i));
        });
        tools.forEach((el,i) => {
            el.title=el.getAttribute('aria-label');
            if (i===4) return on(el,'click',clear);
            el.style.setProperty('--chalk',colors[i]);
            on(el,'click',() => {
                tools[selected].setAttribute('aria-pressed','false');
                selected=i;
                el.setAttribute('aria-pressed','true');
            });
        });
        let inView=true;
        function updateVisibility() {
            visible=inView && !document.hidden;
            if (!visible) cancelAnimationFrame(raf);
            else if (pointer===undefined && values && !result.textContent) {
                cancelAnimationFrame(raf);
                frame(performance.now());
            }
        }
        const observer=new IntersectionObserver(([entry]) => {
            inView=entry.isIntersecting;
            updateVisibility();
        });
        on(document,'visibilitychange',updateVisibility);
        observer.observe(host);
        example(1);
        host.classList.add('has-chalk');
        return () => { events.abort(); observer.disconnect(); cancelAnimationFrame(raf); };
    };
})();
