// Trefoil and cinquefoil knots. A brief arrival and on-demand rotation, with no GPU
// requirement and no animation loop while the visitor reads.
(() => {
    const root = document.documentElement;
    const frame = document.querySelector('.work-sample');
    const canvas = frame.querySelector('canvas');
    const turnButton = frame.querySelector('.model-turn');
    // The cutting plane is measured in camera coordinates so it stays
    // horizontal as the reader turns the knot underneath it.
    const section=document.createElement('label');
    section.className='model-plane';
    section.innerHTML='Slice <input aria-label="Cutaway height" type="range" min="0" max="100" value="34"><output></output>';
    const cut=section.querySelector('input'),readout=section.lastChild;
    const instrument=document.createElement('div');
    instrument.className='model-status';
    instrument.setAttribute('aria-hidden','true');
    instrument.innerHTML='<strong></strong><span></span>';
    frame.append(instrument);
    frame.querySelector('figcaption').prepend(section);
    cut.addEventListener('input',queue);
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
    const braid=document.createElement('button');
    braid.type='button';
    braid.className='model-braid';
    change.before(braid);
    let woven=true;
    let steps=156, sides=16;
    braid.addEventListener('click',()=>{
        woven=!woven;
        points.length=quads.length=0;
        motion=null;
        stopTurn();
        queue();
    });
    const points = [], quads = [];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let yaw, pitch, roll, raf = 0, motion = null, pointer = null;
    function makeKnot() {
        if (points.length) return;
        braid.textContent=woven?'Smooth tube':'Braid';
        braid.setAttribute('aria-label',woven?'Switch to a smooth tube':'Weave a three-strand braid');
        const strands=woven?3:1;
        sides=woven?14:30;
        // Parallel strands wind around the normal plane at each sample.
        // An integral twist count closes the seam on both knots.
        for(let strand=0;strand<strands;strand++){
        const offset=points.length;
        for (let i=0;i<steps;i++) {
            const t = i*2*PI/steps;
            const center = knot(t);
            const along = unit(sub(knot(t+.001),knot(t-.001)));
            const u = unit(cross(along,[0,0,1]));
            const v = cross(along,u);
            for (let j=0;j<sides;j++) {
                const a = j*2*PI/sides;
                const normal = u.map((x,k) => x*cos(a)+v[k]*sin(a));
                const theta=t*(five?10:9)+2*PI*strand/3;
                const radius=five?.49:.66;
                const p = center.map((x,k) => x+radius*(woven?
                    .47*normal[k]+.55*(cos(theta)*u[k]+sin(theta)*v[k]):normal[k]));
                points.push({p,normal});
            }
        }
        for (let i=0;i<steps;i++) for (let j=0;j<sides;j++) {
            const next = offset+((i+1)%steps)*sides;
            const k = (j+1)%sides;
            quads.push({strand,a:points[offset+i*sides+j], b:points[offset+i*sides+k], c:points[next+k], d:points[next+j]});
        }
        }
    }
    // Five stops from deep ultramarine shadow to a porcelain highlight.
    const stops = [[9,21,79],[22,61,186],[44,104,247],[165,213,255],[241,248,255]];
    const colors = Array.from({length:256},(_,i)=>{
        const s=i/64, lo=Math.floor(s);
        return 'rgb('+stops[lo].map((v,k)=>Math.round(v+(s-lo)*(stops[lo+1][k]-v))).join(',')+')';
    });
    // Studio reflections, lowlights and a narrow specular highlight.
    const metals=[
        [[77,18,5],[175,56,18],[255,118,35],[255,214,131],[255,252,229]],
        [[11,33,63],[37,99,141],[113,209,236],[215,251,255],[255,255,255]],
        [[39,33,62],[103,102,144],[187,180,212],[247,240,255],[255,255,255]]
    ].map(stops=>Array.from({length:256},(_,i)=>{
        const f=i/64,k=Math.floor(f);
        return 'rgb('+stops[k].map((v,j)=>Math.round(v+(stops[k+1][j]-v)*(f-k))).join(',')+')';
    }));
    // Two orthographic projections share the rotated vertices of the main view.
    function orthographic(x,y,r,axis,level){
        ctx.save();
        ctx.translate(x,y);
        ctx.strokeStyle='#a9daff8a';ctx.lineWidth=.75;
        ctx.strokeRect(-r,-r,r*2,r*2);
        ctx.beginPath();
        for(let i=-10;i<=10;i++){
            const u=r*i/10;
            ctx.moveTo(u,-r);ctx.lineTo(u,-r+(i%5?3:8));
            ctx.moveTo(-r,u);ctx.lineTo(-r+(i%5?3:8),u);
        }
        ctx.stroke();
        ctx.beginPath();
        const k=r/4.24;
        // Meridians and hoops in plan / side elevation.
        function line(q,first){
            const a=axis?q.z:q.u, b=axis?q.v:q.z;
            if(first)ctx.moveTo(a*k,b*k);else ctx.lineTo(a*k,b*k);
        }
        for(let i=0;i<points.length/sides;i+=woven?7:4)for(let j=0;j<=sides;j+=2)line(points[i*sides+j%sides],j===0);
        for(let n=0;n<points.length;n+=steps*sides)
            for(let i=0;i<sides;i+=woven?6:4)for(let j=0;j<=steps;j+=2)line(points[n+j%steps*sides+i],j===0);
        ctx.strokeStyle='#aeeeffb8';ctx.lineWidth=.68;ctx.stroke();
        if(axis){
            ctx.strokeStyle='#ffcd67';ctx.lineWidth=1.7;
            ctx.beginPath();ctx.moveTo(-r,level*k);ctx.lineTo(r,level*k);ctx.stroke();
        }
        ctx.fillStyle='#d6eaff';
        ctx.font='11px "Geist Mono", monospace';
        ctx.fillText(axis?'02  /  SIDE':'01  /  PLAN',-r,r+20);
        ctx.restore();
    }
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
        const side=w>620;
        const scale=Math.min((h-12)/8.52,w/(side ? 12.8 : 9.6));
        const type=five?'T(2, 5)   Cinquefoil':'T(2, 3)   Trefoil';
        if(instrument.firstChild.textContent!==type)instrument.firstChild.textContent=type;
        const degrees=v=>Math.round(v*180/PI)%360+'°';
        instrument.lastChild.textContent='AZ '+degrees(yaw)+'    EL '+degrees(pitch);
        const level=(cut.valueAsNumber-50)*.076;
        readout.textContent=cut.value+'%';
        for (const q of points) {
            q.z=dot(r3,q.p);
            const s=scale*20/(20-q.z);
            q.u=dot(r1,q.p);q.v=dot(r2,q.p);
            q.x=q.u*s;q.y=q.v*s;
            q.distance=q.v+.185*q.z-level;
            const nx=dot(r1,q.normal),ny=dot(r2,q.normal),nz=dot(r3,q.normal);
            q.front=nz-(nx*q.x+ny*q.y)/(s*(20-q.z));
            const key=-.42*nx-.76*ny+.49*nz;
            const gloss=Math.pow(Math.max(0,-.24*nx-.53*ny+.81*nz),12);
            q.light=woven?.33+.23*key+.46*gloss+.03*q.z+.18*(1-nz)+.16*cos(9*ny+3*nx):.33+.32*key+.3*gloss+.08*q.z+.12*(1-nz);
        }
        const x0=w*(side ? .614 : .5), y0=h*.5;
        const r=Math.min(w*.096,h*.153);
        if(side) {
            orthographic(w*.142,h*.28,r,0,level);
            orthographic(w*.142,h*.714,r,1,level);
        }
        ctx.translate(x0,y0);
        const radius=3.56*scale;
        ctx.beginPath();
        for(let i=0;i<180;i++){
            const t=i*PI/90;
            const len=i%15?i%5?3:6:11;
            ctx.moveTo(cos(t)*radius,sin(t)*radius);
            ctx.lineTo(cos(t)*(radius+len),sin(t)*(radius+len));
        }
        ctx.strokeStyle='#cae9ffaa';ctx.lineWidth=.78;ctx.stroke();
        if(side){
            // Azimuth pointer and graduation numbers share the main camera.
            ctx.fillStyle='#c0deff';ctx.font='11px "Geist Mono", monospace';
            ctx.textAlign='center';ctx.textBaseline='middle';
            for(let i=0;i<12;i++){
                const a=i*PI/6;
                ctx.fillText(String(i*30),cos(a)*(radius+23),sin(a)*(radius+23));
            }
            ctx.save();ctx.rotate(yaw);
            ctx.beginPath();ctx.moveTo(radius-7,0);ctx.lineTo(radius+10,-5);
            ctx.lineTo(radius+10,5);ctx.closePath();ctx.fillStyle='#ffde68';ctx.fill();
            ctx.restore();
        }
        const rim=new Path2D(), cage=new Path2D();
        const faces=[];
        for (const q of quads) {
            const {a,b,c,d}=q;
            const hi=Math.max(a.distance,b.distance,c.distance,d.distance);
            const lo=Math.min(a.distance,b.distance,c.distance,d.distance);
            if(lo<0){
                cage.moveTo(a.x,a.y);cage.lineTo(b.x,b.y);cage.lineTo(c.x,c.y);
            }
            if(hi<0)continue;
            let polygon=[a,b,c,d];
            if(lo<0){
                // Intersect actual tube faces with the plane. Project the
                // resulting 3D points using the same pinhole camera.
                polygon=[];
                let start=true,prev=d;
                for(const next of [a,b,c,d]){
                    if((next.distance<0)!==(prev.distance<0)){
                        const f=prev.distance/(prev.distance-next.distance);
                        const lerp=k=>prev[k]+f*(next[k]-prev[k]);
                        const dpr=scale*20/(20-lerp('z'));
                        const x=lerp('u')*dpr, y=lerp('v')*dpr;
                        polygon.push({x,y});
                        if(start)rim.moveTo(x,y);else rim.lineTo(x,y);
                        start=false;
                    }
                    if(next.distance>=0)polygon.push(next);
                    prev=next;
                }
            }
            q.polygon=polygon;
            q.depth=a.z+b.z+c.z+d.z;
            faces.push(q);
        }
        ctx.strokeStyle='#c5f6ff98';ctx.lineWidth=.62;ctx.stroke(cage);
        if(cut.valueAsNumber>0&&cut.valueAsNumber<100) {
            ctx.beginPath();
            for(const [u,z] of [[-4,-3.5],[4,-3.5],[4,3.5],[-4,3.5]]){
                const s=scale*20/(20-z);
                ctx.lineTo(u*s,(level-.185*z)*s);
            }
            ctx.closePath();ctx.fillStyle='#ffdf7526';ctx.fill();
            ctx.strokeStyle='#ffe195';ctx.lineWidth=1;ctx.stroke();
        }
        faces.sort((a,b)=>a.depth-b.depth);
        ctx.lineJoin='round';
        for(const {a,b,c,d,polygon,strand} of faces) {
            const shade=Math.max(0,Math.min(255,Math.round(64*(a.light+b.light+c.light+d.light))));
            ctx.beginPath();
            for(const p of polygon)ctx.lineTo(p.x,p.y);
            ctx.closePath();ctx.fillStyle=ctx.strokeStyle=woven?metals[strand][shade]:colors[shade];
            ctx.fill();ctx.lineWidth=1;ctx.stroke();
            if(woven)continue;
            ctx.strokeStyle=shade>212?'#2250be7b':'#c2efffb0';
            ctx.lineWidth=w<420 ? .54 : .68;ctx.stroke();
        }
        ctx.strokeStyle='#ff9435';ctx.lineWidth=4;ctx.stroke(rim);
        ctx.strokeStyle='#ffefaa';ctx.lineWidth=1.8;ctx.stroke(rim);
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
        cut.value=25; yaw=-.27; pitch=.36; roll=.33; motion=null;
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
        const height=cut.value; reset(); cut.value=height;
        if(!reduced.matches && !navigator.connection?.saveData)turn(true);
    });
    let pendingIntro = false;
    function openModel() {
        if(!woven){woven=true;points.length=quads.length=0;}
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
