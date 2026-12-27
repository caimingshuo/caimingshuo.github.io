/* The sky is painted once per size. Only the water and its drifting spray
   need a frame loop. Distances are in CSS pixels, time in seconds. */
window.HomepageTides = function (element) {
    'use strict';
    const sea = document.createElement('canvas');
    sea.tabIndex=0;
    sea.setAttribute('role','slider');
    sea.setAttribute('aria-label','Move the moon across the sky');
    sea.setAttribute('aria-valuemin',15);sea.setAttribute('aria-valuemax',85);
    let orbit=.5,dragging=false;
    function relocate(value) {
        orbit=Math.max(.15,Math.min(.85,value));
        resize();
    }
    sea.onkeydown=e=>{
        if(e.key==='Home') relocate(.5);
        else if(['ArrowLeft','ArrowDown'].includes(e.key))relocate(orbit-.04);
        else if(['ArrowRight','ArrowUp'].includes(e.key))relocate(orbit+.04);
        else return;
        e.preventDefault();
    };
    sea.onpointerdown=e=>{
        if(e.button || !e.isPrimary)return;
        sea.setPointerCapture(e.pointerId);
        dragging=true;move(e);
    };
    sea.onlostpointercapture=()=>{dragging=false;reset();};
    const sky = document.createElement('canvas');
    const ctx = sea.getContext('2d');
    const night = sky.getContext('2d');
    if (!ctx || !night) return () => {};
    const phase = document.createElement('button');
    phase.type = 'button';
    let full = false;
    phase.textContent='○  Full moon';
    phase.onclick=()=>{
        full = !full;
        phase.textContent=full ? '☾  Crescent' : '○  Full moon';
        resize();
    };
    element.append(sky, sea, phase);
    const saveData = navigator.connection?.saveData;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const tau = Math.PI * 2;
    let w, h, moon, compact, columns, rows, mist, colors, influence;
    let visible = true, frame, last = 0, elapsed = 0;
    let x = .6, y = .5, tx = x, ty = y, strength = 0, hover = 0;

    function disc(c, cx, cy, radius, color) {
        c.beginPath();
        c.arc(cx, cy, radius, 0, tau);
        c.fillStyle = color;
        c.fill();
    }

    function glow(c, cx, cy, radius, color) {
        const gradient = c.createRadialGradient(cx, cy, 0, cx, cy, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, 'transparent');
        disc(c, cx, cy, radius, gradient);
    }

    function paintSky() {
        const cy = h*(.28+.94*(orbit-.5)**2);
        const r = Math.min(w * .149, h * .137);
        glow(night, moon, cy + 1.9*r, r * 2.6, '#19e3e629');
        glow(night, moon, cy, r * 5, '#129bb576');
        glow(night, moon, cy, 2.1 * r, '#4fffe870');
        night.lineWidth = .7;
        for (const orbit of [1.36, 2.04, 2.13]) {
            night.beginPath();
            night.arc(moon, cy, r * orbit, 0, tau);
            night.strokeStyle = orbit === 2.13 ? '#8cebf14a' : '#8cebf128';
            night.stroke();
        }
        for (const angle of [-2.65, -.67, .52]) {
            const cx = moon + Math.cos(angle) * r * 2.13;
            const py = cy + Math.sin(angle) * r * 2.13;
            glow(night, cx, py, 12, '#5effdcbc');
            if (angle < 0) {
                night.fillStyle = '#befbff77';
                night.fillRect(cx - 5, py - .4, 10, .8);
                night.fillRect(cx - .4, py - 7, .8, 14);
            }
            disc(night, cx, py, 1.6, '#d1feea');
        }
        // A shaded lunar disc with a fine, brighter rim.
        const light = night.createRadialGradient(moon + .5*r, cy - r*.33, 0, moon + .5*r, cy - r*.33, r*1.63);
        if (full) {
            light.addColorStop(0, '#fffae8');
            light.addColorStop(.65, '#b9fbec');
            light.addColorStop(1, '#48bec7');
        } else {
            light.addColorStop(0, '#052d49');
            light.addColorStop(.65, '#0b667c');
            light.addColorStop(.72, '#44b8bc');
            light.addColorStop(.76, '#baffeb');
            light.addColorStop(.95, '#f6ffec');
        }
        disc(night, moon, cy, r, light);
        night.strokeStyle = '#b1ffe9a6';
        night.stroke();
    }

    function resize() {
        w = element.clientWidth;
        h = element.clientHeight;
        if (!w || !h) return;
        const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(1600000/(w*h)));
        compact = w<690;
        moon=w*orbit;
        sea.setAttribute('aria-valuenow',Math.round(orbit*100));
        for (const c of [ctx, night]) {
            c.canvas.width = Math.round(w * dpr);
            c.canvas.height = Math.round(h * dpr);
            c.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        // The same stars and particles stay put between resizes.
        let seed = 381;
        function random() {
            seed = Math.imul(seed, 16807) >>> 0;
            return seed / 4294967296;
        }
        for (let i = 0; i < w * h / 1450; i++) {
            const px = random()*w, py = random()*h*.57;
            const magnitude = random();
            if (magnitude > .96) glow(night, px, py, 6, '#6bf8e5a6');
            night.globalAlpha = magnitude * .87;
            disc(night, px, py, .3 + magnitude**4, '#b9f7ff');
        }
        night.globalAlpha = 1;
        // Project a broad celestial arc, ruled every five degrees.
        night.strokeStyle='#64c8f744';night.lineWidth=.78;
        for(let i=0;i<=96;i++){
            const p=i/96;
            const y=h*(.28+.94*(p-.5)**2);
            night.beginPath();night.moveTo(p*w,y);
            night.lineTo(p*w,y+(i%8===0?9:3));night.stroke();
        }
        paintSky();
        const band=night.createLinearGradient(0,h*.37,0,h*.65);
        band.addColorStop(0,'#03609400');band.addColorStop(.56,'#19b2d04f');band.addColorStop(1,'#066bad00');
        night.fillStyle=band;night.fillRect(0,h*.37,w,h*.28);
        for(let i=0;i<4;i++){
            night.beginPath();night.moveTo(0,h*.61);
            for(let j=0;j<=w;j+=2){
                const p=j/w;
                const ridge=.14+.078*Math.cos(23*p+2*i)+.044*Math.cos(74*p+i)+.015*Math.sin(197*p)+random()*.01;
                night.lineTo(j,h*(.52+.028*i-ridge*Math.abs(p-.5)*1.63));
            }
            night.lineTo(w,.64*h);night.fillStyle=['#18517673','#0a3656b0','#0a2445','#06172c'][i];night.fill();
        }
        columns = Math.min(285,Math.ceil(w/(compact?1.85:4.9)));
        rows = compact ? 45 : 72;
        mist = Array.from({length: columns}, () => [random(), random(), random()]);
        influence = new Float32Array(columns + 1);
        colors = ['#155eb7', '#4d9dff', '#37e7d4', '#cdffef'].map(shade => {
            const grad = ctx.createLinearGradient(0, 0, w, 0);
            grad.addColorStop(0, '#135aa9');
            grad.addColorStop(.35, shade);
            grad.addColorStop(.5, '#42bfff');
            grad.addColorStop(.78, shade);
            grad.addColorStop(.93, '#4dfef5');
            grad.addColorStop(1, '#338ad7');
            return grad;
        });
        draw();
    }

    function draw() {
        if (!w || !h) return;
        ctx.clearRect(0, 0, w, h);
        const t = elapsed * .43;
        const shift = (x - .6) * .1;
        const lift = (y - .5) * .11;
        const step = w / columns;
        for (let i = 0; i <= columns; i++) {
            influence[i] = Math.exp(-78 * (i/columns - x)**2) * strength;
        }
        ctx.globalCompositeOperation = 'lighter';
        // The swell bends across the rows. Each row is a single path with
        // highlights on the crest and floating points in the sea spray.
        for (let row = 0; row < rows; row++) {
            const d = (row / rows)**1.29;
            const height = .538 + .46*d;
            const focus = Math.exp(-40 * (d - .33)**2);
            const crest = ((full ? .19 : .133) + lift) * Math.sin((full ? 7.4 : 4.4)*d + .5) + .037;
            const drift = (full ? .76 : .81) + .05 * Math.sin(t - d*3) - d*.07 + shift;
            const leftPeak = .17 + .08 * Math.cos(t + 5*d);
            const wake = .035 * Math.cos(t*6 - d*10) - .058;
            const brightness = (1 - d**4) * (.34 + .48 * focus);
            ctx.strokeStyle = colors[focus > .95 ? 3 : focus > .5 ? 2 : d < .72 ? 1 : 0];
            ctx.lineWidth = .75 + .46 * focus;
            ctx.globalAlpha = brightness * (.73 + .27 * Math.sin(row*4));
            ctx.beginPath();
            for (let i = 0; i <= columns; i++) {
                const u = i / columns;
                const east = Math.exp(-54 * (u - drift)**2);
                const west = Math.exp(-65 * (u - leftPeak)**2);
                const ripple = Math.sin(u*17 + 12*d - t*2) * .021 +
                    Math.sin(9*u - 5*d + t) * .039 + Math.sin(u*31 + t*3 - 18*d) * .008;
                const py = h * (height - east*crest - west*.153 + ripple
                    + influence[i] * wake + .018*Math.sin(145*Math.hypot((u-orbit)*1.7,d*.45)-t*9)*Math.exp(-9*(u-orbit)**2));
                const light=Math.exp(-((u-orbit+.013*Math.cos(row*29+t*3))**2)/(.0004+.009*d));
                if(light>.15 && i%2===row%2){
                    ctx.fillStyle=full?'#fffdda':'#9cfff7';
                    ctx.globalAlpha=light*(1-d)*(.43+.28*Math.cos(i*5+row*7+t*3));
                    ctx.fillRect(i*step,py,step*1.65,1.6);
                    ctx.globalAlpha=brightness*(.73+.27*Math.sin(row*4));
                }
                ctx.lineTo(i*step, py);
                if (i < columns && row % 4 === 1) {
                    const [a, b, c] = mist[i];
                    const p = (a + row*.61 + elapsed*.15) % 1;
                    const size = (.55 + b*b*2.15) * (compact ? .74 : 1) * (1 - p**4);
                    ctx.fillStyle = c > .55 ? '#dbfff8' : '#00efd9';
                    ctx.fillRect(i*step + b*step, py - h*.14*p**3*c, size, size);
                }
            }
            ctx.stroke();
        }
    }

    function tick(now) {
        frame = requestAnimationFrame(tick);
        if (now - last < 1000/30 - 1) return;
        elapsed += Math.min(.06, (now - last)/1000);
        last = now;
        x += (tx - x) * .12;
        y += (ty - y) * .12;
        strength += (hover - strength) * .12;
        draw();
    }
    function sync() {
        cancelAnimationFrame(frame);
        if (saveData || reduce.matches || !visible || document.hidden) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
    }
    function move(event) {
        const box = element.getBoundingClientRect();
        tx = Math.max(0, (event.clientX - box.left) / w);
        ty = Math.min(1, Math.max(0, (event.clientY - box.top) / h));
        hover = 1;
        if(dragging)relocate(tx);
    }
    function reset() { tx = .6; ty = .5; hover = 0; }
    const view = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
    });
    const size = new ResizeObserver(resize);
    view.observe(element);
    size.observe(element);
    sea.addEventListener('pointermove', move, { passive: true });
    sea.addEventListener('pointerleave', reset);
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener('change', sync);
    return function cleanup() {
        size.disconnect();
        view.disconnect();
        cancelAnimationFrame(frame);
        sea.removeEventListener('pointermove', move);
        sea.removeEventListener('pointerleave', reset);
        document.removeEventListener('visibilitychange', sync);
        reduce.removeEventListener('change', sync);
        sky.remove();
        sea.remove();
        phase.remove();
    };
};
