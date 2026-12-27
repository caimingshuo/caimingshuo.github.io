// A tiny character-cell renderer. Sample surfaces once and project them into
// a 42 by 22 depth buffer on demand. Even a fully static page supports dragging.
window.HomepageTerminal = function (host) {
    'use strict';
    const {sin, cos, PI, hypot, floor} = Math;
    const cols = 64, rows = 33, tau = PI * 2;
    const ramp = '.,:;=+x#%@@', shapes = ['bloom', 'knot', 'orbit', 'shell'];
    const depth = new Float32Array(cols * rows);
    const pixels = new Array(cols * rows);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const controller = new AbortController(), opts = {signal: controller.signal};
    host.innerHTML = '<button type="button" aria-label="Show next ASCII model"></button>' +
        '<button type="button" class="ascii" aria-label="Drag to rotate. Click or press Enter for the next shape."></button>';
    const command = host.firstChild, art = host.lastChild;
    host.insertAdjacentHTML('beforeend','<div class="modes"><button type="button">Surface</button><button type="button">Depth</button><button type="button">Slice</button></div>');
    let mode=0;
    const modes=[...host.querySelectorAll('.modes button')];
    function shade(i) {
        mode=i;
        modes.forEach((btn,k)=>btn.setAttribute('aria-pressed',String(i===k)));
        queue();
    }
    modes.forEach((btn,i)=>btn.addEventListener('click',()=>shade(i),opts));
    let frame, last = 0, dragging, index = 0, visible = true, yaw, pitch, turn = 0, points;

    function build() {
        const cloud = [];
        for (let i = 0; i < 200; i++) {
            const a = tau * i / 200;
            for (let j = 0; j < 50; j++) {
                const b = tau * j / 50;
                let x, y, z;
                if(index===0){
                    // A rippled spindle torus, sampled in its own tangent frame.
                    const f=b+3*a, r=.55+.11*cos(7*a)+.22*cos(f);
                    const h=.19*sin(7*a)+.22*sin(f);
                    cloud.push(r*cos(a),r*sin(a),h,cos(f)*cos(a),cos(f)*sin(a),sin(f));
                } else if (index === 1) {
                    const r = .158;
                    x = (sin(a) + 2 * sin(2*a)) * .278;
                    y = (cos(a) - 2 * cos(2*a)) * .25 - .073;
                    z = -.30 * sin(3*a);
                    // Sweep a circle through the normal plane of the knot.
                    const dx = .278*(cos(a)+4*cos(2*a));
                    const dy = .25*(4*sin(2*a)-sin(a));
                    const dz = -.90*cos(3*a);
                    const h = hypot(dx,dy), len = hypot(dx,dy,dz);
                    const u = (-dy*cos(b) - dx*dz/len*sin(b))/h;
                    const v = (dx*cos(b) - dy*dz/len*sin(b))/h;
                    const w = h/len*sin(b);
                    cloud.push(x+r*u,y+r*v,z+r*w,u,v,w);
                } else if (index === 2) {
                    const r = .49 + .022*sin(b*15);
                    const u = cos(a)*sin(b), v = cos(b), w = sin(a)*sin(b);
                    cloud.push(r*u,r*v,r*w,u,v,w);
                    const ring = .66 + j*.006;
                    if (j<30 || j>36) cloud.push(ring*cos(a),0,ring*sin(a),0,1,0);
                } else {
                    const t = (i+1) / 200, angle = 3.5*a;
                    const radius = .45*t + .24*t*cos(b);
                    cloud.push(radius*cos(angle),.91-1.5*t+.24*t*sin(b),radius*sin(angle),
                        cos(b)*cos(angle),sin(b),cos(b)*sin(angle));
                }
            }
        }
        return new Float32Array(cloud);
    }

    function draw() {
        frame = 0;
        if (!visible || document.hidden) return;
        const now = performance.now();
        if (turn>0) {
            const dt = Math.min(.065, (now-last)/1000);
            last = now;
            turn = Math.max(0,turn-dt);
        }
        const a = yaw - .95*turn*turn, b = pitch + .21*turn;
        const c = cos(a), s = sin(a), v = sin(b), w = cos(b);
        pixels.fill(' '); depth.fill(-3);
        for (let i=0; i<points.length; i+=6) {
            const u = points[i], h = points[i+1], q = points[i+2];
            const x = c*u - s*q, k = s*u + c*q, y = w*h - v*k, z = v*h + w*k;
            const scale = index === 2 ? 1 : .97 / (1 - .07*z);
            const col = floor(32 + x*31*scale), row = floor(16.5 - y*16.2*scale);
            const pos = row*cols + col;
            if (col<0 || col>=cols || row<0 || row>=rows || depth[pos]>=z) continue;
            if(mode===2 && z>.01)continue;
            depth[pos] = z;
            const nx = points[i+3], ny = points[i+4], nz = points[i+5];
            const light = -.52*(c*nx-s*nz) + (.65*w+.55*v)*ny + (.55*w-.65*v)*(s*nx+c*nz);
            pixels[pos] = ramp[Math.max(0,Math.min(10,floor(mode===1?5+7*z:4.1 + 5*light + 2*z)))];
        }
        const lines = [];
        for (let i=0; i<rows; i++) lines.push(pixels.slice(i*cols,(i+1)*cols).join(''));
        art.textContent = lines.join('\n');
        if (turn>0) queue();
    }

    function queue() {
        if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function reset() {
        yaw = index===2 ? -.3 : .14;
        pitch = [.39,.08,.43,-.32][index];
        turn = 0;
        queue();
    }
    function select(n) {
        index = n % shapes.length;
        points = build();
        command.textContent = '$ view ' + shapes[index] + '.asc  ↻';
        command.setAttribute('aria-label', shapes[index] + '. Switch to ' + shapes[(index+1)%shapes.length]);
        reset();
        if (!reduced.matches) { last=performance.now(); turn=1.2; }
    }
    const advance = () => select(index+1);
    command.addEventListener('click', advance, opts);
    art.addEventListener('click', event => { if (!event.detail || !dragging?.moved) advance(); }, opts);
    art.addEventListener('pointerdown', e => {
        if (!e.isPrimary || e.button!==0) return;
        art.setPointerCapture(e.pointerId);
        dragging = {x:e.clientX,y:e.clientY,id:e.pointerId,active:true};
        turn=0;
    },opts);
    art.addEventListener('pointermove', e => {
        if (!dragging?.active || dragging.id!==e.pointerId) return;
        const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;
        if (!dragging.moved && hypot(dx,dy)<4) return;
        dragging.moved=true;
        yaw-=dx*.021; pitch+=dy*.021;
        dragging.x=e.clientX; dragging.y=e.clientY;
        queue();
    },opts);
    art.addEventListener('lostpointercapture',()=>{ if (dragging) dragging.active=false; },opts);
    art.addEventListener('keydown', e => {
        if (e.key==='Home') reset();
        else if (e.key==='ArrowRight') yaw-=.18;
        else if (e.key==='ArrowLeft') yaw+=.18;
        else if (e.key==='ArrowDown') pitch+=.18;
        else if (e.key==='ArrowUp') pitch-=.18;
        else return;
        turn=0;
        e.preventDefault();
        queue();
    },opts);
    reduced.addEventListener('change',()=>{turn=0;queue();},opts);
    document.addEventListener('visibilitychange',queue,opts);
    const observer = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;queue();});
    observer.observe(host);
    select(0);shade(0);
    return () => { controller.abort(); observer.disconnect(); cancelAnimationFrame(frame); };
};
