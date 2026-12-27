// Trefoil and cinquefoil knots. A brief arrival and on-demand rotation, with no GPU
// requirement and no animation loop while the visitor reads.
(() => {
    const root = document.documentElement;
    const frame = document.querySelector('.work-sample');
    const canvas = frame.querySelector('canvas');
    const turnButton = frame.querySelector('.model-turn');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const {sin,cos,hypot,PI} = Math;
    const unit = a => a.map(x => x/hypot(...a));
    const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
    const sub = (a,b) => a.map((x,i) => x-b[i]);
    const change = frame.querySelector('.model-knot');
    let five = false;
    const knot = t => five ?
        [(2+.92*cos(5*t))*sin(2*t),(2+.92*cos(5*t))*cos(2*t),.93*sin(5*t)] :
        [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)];
    const steps = 156, sides = 32;
    const points = [], quads = [];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let yaw, pitch, roll, raf = 0, motion = null, pointer = null;
    function makeKnot() {
        if (points.length) return;
        for (let i=0;i<steps;i++) {
            const t = i*2*PI/steps;
            const center = knot(t);
            const along = unit(sub(knot(t+.001),knot(t-.001)));
            const u = unit(cross(along,[0,0,1]));
            const v = cross(along,u);
            for (let j=0;j<sides;j++) {
                const a = j*2*PI/sides;
                const normal = u.map((x,k) => x*cos(a)+v[k]*sin(a));
                const p = center.map((x,k) => x+(five ? .48 : .65)*normal[k]);
                points.push({p,normal});
            }
        }
        for (let i=0;i<steps;i++) for (let j=0;j<sides;j++) {
            const next = ((i+1)%steps)*sides;
            const k = (j+1)%sides;
            quads.push({a:points[i*sides+j], b:points[i*sides+k], c:points[next+k], d:points[next+j]});
        }
    }
    // Five stops from deep ultramarine shadow to a porcelain highlight.
    const stops = [[9,21,79],[22,61,186],[44,104,247],[165,213,255],[241,248,255]];
    const colors = Array.from({length:256},(_,i)=>{
        const s=i/64, lo=Math.floor(s);
        return 'rgb('+stops[lo].map((v,k)=>Math.round(v+(s-lo)*(stops[lo+1][k]-v))).join(',')+')';
    });
    function draw() {
        raf=0;
        if (root.dataset.theme !== 'mesh' || !canvas.clientWidth) return;
        makeKnot();
        const w=canvas.clientWidth, h=canvas.clientHeight;
        const dpr=Math.min(2,window.devicePixelRatio || 1);
        if (canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)) {
            canvas.width=Math.round(w*dpr);
            canvas.height=Math.round(h*dpr);
        }
        ctx.setTransform(dpr,0,0,dpr,0,0);
        ctx.clearRect(0,0,w,h);
        const cx=cos(pitch),sx=sin(pitch),cy=cos(yaw),sy=sin(yaw),cz=cos(roll),sz=sin(roll);
        const r1=[cz*cy-sz*sx*sy,-sz*cx,cz*sy+sz*sx*cy];
        const r2=[sz*cy+cz*sx*sy,cz*cx,sz*sy-cz*sx*cy];
        const r3=[-cx*sy,sx,cx*cy];
        const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
        const scale=h/7.48;
        let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
        for (const q of points) {
            q.z=dot(r3,q.p);
            const s=scale*20/(20-q.z);
            q.x=dot(r1,q.p)*s;
            q.y=dot(r2,q.p)*s;
            xmin=Math.min(xmin,q.x);xmax=Math.max(xmax,q.x);
            ymin=Math.min(ymin,q.y);ymax=Math.max(ymax,q.y);
            const nx=dot(r1,q.normal),ny=dot(r2,q.normal),nz=dot(r3,q.normal);
            q.front=nz-(nx*q.x+ny*q.y)/(s*(20-q.z));
            const key=-.42*nx-.76*ny+.49*nz;
            const gloss=Math.pow(Math.max(0,-.24*nx-.53*ny+.81*nz),12);
            q.light=.33+.32*key+.3*gloss+.08*q.z+.12*(1-nz);
        }
        const x0=(w-xmax-xmin)/2, y0=(h-ymax-ymin)/2;
        const shadow=ctx.createRadialGradient(0,0,0,0,0,1);
        shadow.addColorStop(0,'#142e772f');shadow.addColorStop(1,'#23398700');
        ctx.save();ctx.translate(w/2,Math.min(h*.965,y0+ymax+7));ctx.scale(w*.32,h*.033);
        ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
        ctx.translate(x0,y0);
        const faces=[];
        for (const q of quads) {
            const {a,b,c,d}=q;
            if (a.front+b.front+c.front+d.front<-.12) continue;
            q.depth=a.z+b.z+c.z+d.z;
            faces.push(q);
        }
        faces.sort((a,b)=>a.depth-b.depth);
        ctx.lineJoin='round';
        for (const {a,b,c,d} of faces) {
            const shade=Math.max(0,Math.min(255,Math.round(64*(a.light+b.light+c.light+d.light))));
            ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();
            ctx.fillStyle=ctx.strokeStyle=colors[shade];
            ctx.fill();ctx.lineWidth=1;ctx.stroke();
            ctx.strokeStyle=shade>212?'#3364d766':'#d6ebffaa';
            ctx.lineWidth=w<380?.42:.56;ctx.stroke();
        }
    }
    function queue() {
        if (!raf && root.dataset.theme==='mesh') raf=requestAnimationFrame(draw);
    }
    // A short turn on arrival shows the depth of the crossing. The button
    // traces a complete revolution from the reader's current orientation.
    let turning = 0, spinning = false;
    function stopTurn() {
        cancelAnimationFrame(turning);
        turning = 0;
        spinning = false;
        turnButton.textContent = 'Spin ↻';
        turnButton.setAttribute('aria-label','Spin model once');
    }
    function turn(intro) {
        if (reduced.matches || root.dataset.theme !== 'mesh') return;
        stopTurn();
        motion = null;
        const startYaw = yaw, startPitch = pitch;
        const duration = intro ? 2100 : 3600;
        let start, last = -Infinity;
        if (!intro) {
            spinning = true;
            turnButton.textContent = 'Stop';
            turnButton.setAttribute('aria-label','Stop spinning');
        }
        function step(time) {
            if (start === undefined) start = time;
            const t = Math.min(1,(time-start)/duration);
            if (time-last >= 30 || t === 1) {
                last = time;
                const ease = (1-cos(t*PI))/2;
                yaw = intro ? startYaw - 1.42*(1-ease) : startYaw + 2*PI*ease;
                pitch = startPitch + .26*sin(t*PI);
                if (t === 1) { yaw = startYaw; pitch = startPitch; }
                queue();
            }
            if (t < 1) turning = requestAnimationFrame(step);
            else stopTurn();
        }
        turning = requestAnimationFrame(step);
    }
    function reset() {
        stopTurn();
        yaw=-.27; pitch=.36; roll=.33; motion=null;
        queue();
    }
    function spin() {
        if (!motion || root.dataset.theme!=='mesh') return;
        yaw+=motion.x; pitch+=motion.y; motion.x*=.88;motion.y*=.88;
        queue();
        if (hypot(motion.x,motion.y)>.001) requestAnimationFrame(spin);
        else motion=null;
    }
    canvas.addEventListener('pointerdown',event=>{
        if (event.button!==0 || !event.isPrimary) return;
        stopTurn();
        canvas.setPointerCapture(event.pointerId);
        motion=null;
        pointer={x:event.clientX,y:event.clientY,id:event.pointerId,dx:0,dy:0,time:0};
    });
    canvas.addEventListener('pointermove',event=>{
        if (pointer?.id!==event.pointerId) return;
        const dx=(event.clientX-pointer.x)*.012, dy=(event.clientY-pointer.y)*.012;
        Object.assign(pointer,{dx,dy,x:event.clientX,y:event.clientY,time:event.timeStamp});
        yaw+=dx;pitch-=dy;queue();
    });
    canvas.addEventListener('pointerup',event=>{
        if (pointer?.id!==event.pointerId) return;
        if (!reduced.matches && event.timeStamp-pointer.time<60) {
            const velocity = n=>Math.min(.08,Math.max(-.08,n));
            motion={x:velocity(pointer.dx),y:velocity(-pointer.dy)};
            requestAnimationFrame(spin);
        }
        pointer=null;
    });
    canvas.addEventListener('lostpointercapture',()=>{pointer=null});
    canvas.addEventListener('keydown',event=>{
        const keys={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.16],ArrowDown:[0,-.16]};
        if (event.key==='Home') {event.preventDefault();reset();return}
        const step=keys[event.key];
        if (!step) return;
        event.preventDefault();stopTurn();motion=null;yaw+=step[0];pitch+=step[1];queue();
    });
    turnButton.addEventListener('click',()=>{
        if (spinning) stopTurn();
        else turn(false);
    });
    frame.querySelector('.model-reset').addEventListener('click',reset);
    change.addEventListener('click',()=>{
        five=!five;
        change.textContent = five ? 'Trefoil' : 'Cinquefoil';
        change.setAttribute('aria-label',five?'Switch to a trefoil':'Switch to a cinquefoil');
        canvas.setAttribute('aria-label','Interactive 3D '+(five?'cinquefoil':'trefoil')+' knot. Drag or use the arrow keys to rotate. Press Home to reset.');
        points.length=quads.length=0;
        reset();
        if(!reduced.matches && !navigator.connection?.saveData)turn(true);
    });
    let pendingIntro = false;
    function openModel() {
        reset();
        pendingIntro = root.dataset.theme === 'mesh' && !reduced.matches && !navigator.connection?.saveData;
    }
    new ResizeObserver(queue).observe(canvas);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry])=>{
            if (!entry.isIntersecting) {
                if (turning) reset();
                motion = null;
            } else if (pendingIntro) {
                pendingIntro = false;
                turn(true);
            }
        },{threshold:.15}).observe(canvas);
    }
    reduced.addEventListener('change',()=>{ if (reduced.matches) reset(); });
    new MutationObserver(openModel).observe(root,{attributes:true,attributeFilter:['data-theme']});
    openModel();
})();
