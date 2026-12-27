/* Orthographic ray casting. The axis maps each camera ray into the ring
   plane and into spherical coordinates. No GPU context or texture files. */
window.HomepageOrrery = function (host) {
    'use strict';
    host.innerHTML = '<canvas class="orbit-sky" aria-hidden="true"></canvas>' +
        '<div class="orbit-stage"><canvas class="orbit-world" tabindex="0" role="img" ' +
        'aria-label="Ringed planet. Drag or use arrow keys to rotate. Press Home to reset."></canvas>' +
        '<label class="orbit-sun">☼ <input aria-label="Sun position" type="range" min="-95" max="95" value="-70"> ◐</label>' +
        '<span class="orbit-guide">↔ Drag to orbit</span><div class="orbit-controls">' +
        '<button type="button" aria-pressed="false">▶ Spin</button><button type="button">↺ Reset</button></div></div>';
    const [sky, planet] = host.querySelectorAll('canvas');
    const sunDial=host.querySelector('input');
    let phase=-70;
    function lightVector() {
        const angle=phase*PI/145;
        return [.921*sin(angle),-.39,.921*cos(angle)];
    }
    const [spin, reset] = host.querySelectorAll('button');
    const ctx = planet.getContext('2d'), stars = sky.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const {sin, cos, sqrt, min, max, PI} = Math;
    const clamp = n => max(0, min(1, n));
    let seed = 7001;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    // Periodic value noise: a seamless longitude seam for the cloud bands.
    const table = Float32Array.from({length: 65536}, rand);
    function noise(x, y) {
        const i = Math.floor(x), j = Math.floor(y);
        const a = i & 255, b = (i+1) & 255, c = (j & 255)*256, d = ((j+1) & 255)*256;
        x -= i; y -= j;
        x = x*x*(3-2*x); y = y*y*(3-2*y);
        return (1-y)*((1-x)*table[c+a] + x*table[c+b]) + y*((1-x)*table[d+a] + x*table[d+b]);
    }
    const clouds = new Float32Array(512*512);
    for (let i=0; i<clouds.length; i++) {
        const lon = .5 - .5*cos((i & 511)*PI/256), y = (i>>9)/512;
        const f = y + .017*noise(lon*16,y*58) + .006*noise(lon*32,y*144) + .002*noise(lon*128,y*300);
        clouds[i] = .34*noise(1,f*25) + .2*noise(9,f*55) + .2*noise(lon*4,f*115) +
            .13*noise(lon*8,f*230) + .07*noise(lon*64,f*385) + .06*rand();
    }
    const rings = Float32Array.from({length: 1024}, (_,i) => {
        const t = i/1024;
        const density = t < .26 ? .24 : t < .68 ? .95 : t < .737 ? .08 : t < .94 ? .68 : .38;
        return density * (.36 + .36*noise(0,i*.08) + .15*noise(23,i*.21) + rand()*.32)
            * (Math.abs(t-.91)<.009 || Math.abs(t-.63)<.003 ? .12 : 1);
    });
    function ring(r) {
        return rings[Math.floor((r - 1.17)*820)] || 0;
    }
    function glow(x,y,r,color) {
        const grad = stars.createRadialGradient(x,y,0,x,y,r);
        grad.addColorStop(0,color);
        grad.addColorStop(1,color.slice(0,7)+'00');
        stars.fillStyle = grad;
        stars.fillRect(x-r,y-r,r*2,r*2);
    }
    const dust = document.createElement('canvas');
    dust.width=0;
    let W,H,R,cy;
    function paintSky() {
        seed = 5191;
        const h = H + host.offsetTop + 50;
        sky.style.height = h+'px';
        const ratio = min(devicePixelRatio,1.5);
        sky.width = W*ratio; sky.height = h*ratio;
        stars.setTransform(ratio,0,0,ratio,0,0);
        if(dust.width!==Math.ceil(W/3)||dust.height!==Math.ceil(h/3)) {
            dust.width = Math.ceil(W/3); dust.height = Math.ceil(h/3);
            const c = dust.getContext('2d'), field = c.createImageData(dust.width,dust.height);
            for (let i=0; i<field.data.length; i+=4) {
                const x = (i/4 % dust.width)/dust.width, y = Math.floor(i/4/dust.width)/dust.height;
                const f = .45*noise(x*6,y*4) + .25*noise(x*19,y*20) + .18*noise(x*58,y*42) + .09*noise(x*108,y*95) + .03*rand();
                const b = f*f*Math.exp(-15*(y-.78+.39*x+.3*(f-.5))**2);
                field.data[i] = 10+b*(104-26*x);
                field.data[i+1] = 9+b*59;
                field.data[i+2] = 17+b*(56+112*x);
                field.data[i+3] = 255;
            }
            c.putImageData(field,0,0);
        }
        seed = 817;
        stars.drawImage(dust,0,0,W,h);
        const center = cy + host.offsetTop;
        const [lx,ly] = lightVector();
        const sx=W*.5+lx*1.16*R,sy=center+ly*1.16*R;
        glow(sx,sy,R*2.2,'#ff865dac');
        glow(sx,sy,R*.65,'#ffcca0db');
        glow(sx,sy,R*.19,'#fffbde');
        glow(sx,sy,R*.092,'#ffffff');
        stars.save(); stars.translate(sx,sy); stars.scale(1,.008);
        glow(0,0,1.67*R,'#ffcf94d0'); stars.restore();
        glow(W*.5+R*.7,center+R*.35,R*2,'#7c67bd26');
        for (let i=0; i<W*h/365; i++) {
            const x = W*rand(), y = h*rand(), b = rand()**8;
            const size = .55 + b*1.1;
            stars.globalAlpha = .27 + .66*rand();
            if (b > .92) glow(x,y,7, i%2 ? '#ffdb9eca' : '#adc5ffd1');
            stars.fillStyle = i%2 ? '#ffe5c6' : '#e3eaff';
            stars.fillRect(x-size/2,y-size/2,size,size);
        }
        stars.globalAlpha = 1;
        for (const [dx,dy,r] of [[-1.63,-.56,.1],[1.68,.55,.19]]) {
            const x = W*.5 + dx*R, y = center + dy*R;
            const light = stars.createRadialGradient(x+r*R*lx,y-r*R*.5,0,x+r*R*lx*.85,y-r*R*.48,r*R*1.4);
            light.addColorStop(0,'#fff2ca');
            light.addColorStop(.2,'#bb8465');
            light.addColorStop(.57,'#2b2230');
            light.addColorStop(1,'#090812');
            stars.beginPath(); stars.arc(x,y,r*R,0,2*PI); stars.fillStyle=light; stars.fill();
        }
        // Layered ridgelines at the edge of the observer's moon.
        const foot=H+host.offsetTop;
        const dustLine=stars.createLinearGradient(0,foot-H*.42,0,foot);
        dustLine.addColorStop(0,'#ec9f7600');dustLine.addColorStop(.74,'#f2a68860');
        dustLine.addColorStop(1,'#0b0b11');
        stars.fillStyle=dustLine;stars.fillRect(0,foot-H*.42,W,H*.42);
        for(let k=0;k<5;k++) {
            stars.beginPath();
            stars.moveTo(0,h);
            for(let x=0;x<=W+2;x+=2) {
                const t=x/H;
                const edge=Math.pow(Math.abs(2*x/W-1),1.24);
                const ridge=.37*noise(t*7,k)+.16*noise(t*21,k)+.08*noise(t*64,k)+.037*noise(t*210,k);
                stars.lineTo(x,foot-H*(.125-.029*k+edge*(.1+.62*ridge)+ridge*.08));
            }
            stars.lineTo(W,h);stars.closePath();
            stars.fillStyle=['#cc928f80','#925f72c9','#50354d','#231d31','#0b0b11'][k];
            stars.fill();
        }
    }

    let azimuth = 0, tilt = .24, roll = .31, frame = 0, last = 0;
    let running = false, visible = false, drag, buffer;
    function render(moving) {
        if (!W || !H) return;
        const ratio = min(devicePixelRatio, (moving ? 156 : 325)/R);
        const width = Math.round(W*ratio), height = Math.round(H*ratio);
        if (!buffer || planet.width !== width || planet.height !== height) {
            planet.width = width;
            planet.height = height;
            buffer = ctx.createImageData(width,height);
        } else buffer.data.fill(0);
        const pixels = buffer.data;
        const sr=sin(roll), cr=cos(roll), st=sin(tilt), ct=cos(tilt);
        // Fit the projected ring ellipse even when the user tips it forward.
        const radius=min(R, (cy-3) / (2.43*sqrt(sr*sr + (st*cr)**2)));
        const inv=1/(radius*ratio), center=cy*ratio;
        const [lx,ly,lz]=lightVector();
        const axisL=(sr*lx + cr*ly)*ct-st*lz;
        const left = max(0,Math.floor(width/2 - 2.45/inv));
        for (let j=0; j<height; j++) {
            const v=(j-center)*inv;
            for (let i=left; i<width-left; i++) {
                const u=(i-width*.5)*inv;
                const X=u*cr - v*sr, Y=u*sr + v*cr;
                const d2=u*u+v*v;
                if (d2>5.94) continue;
                const rr=X*X+(Y/st)**2;
                let red=0,green=0,blue=0,alpha=0;
                if (d2<1) {
                    const z=sqrt(1-d2), lat=Y*ct-z*st;
                    const longitude = Math.atan2(X,Y*st+z*ct) + azimuth;
                    const cloud = clouds[((latitude(lat))<<9) + (Math.floor(longitude*81.487)&511)];
                    const light = u*lx + v*ly + z*lz;
                    // The sun ray can cross the rings before reaching the surface.
                    const depth = -lat/(axisL||.0001);
                    const shadow = depth>0 && depth<4 ? ring(sqrt(1+depth*(2*light+depth))) : 0;
                    const sun = sqrt(max(0,light))*(1-.74*shadow);
                    const rim = (1-z)**4;
                    const air = (1-z)**2 * max(0,light+.13);
                    red=13 + sun*(161+154*cloud) + rim*29 + air*108;
                    green=11 + sun*(57+231*cloud) + rim*24 + air*94;
                    blue=21 + sun*(18+219*cloud) + rim*41 + air*68;
                    alpha=1;
                } else if (d2<1.23) {
                    alpha = Math.exp(-25*(d2-1))*(.22+max(0,u*lx+v*ly)*.77);
                    red=255; green=192; blue=131;
                }
                if (rr>1.36 && rr<5.9 && (Y>0 || d2>1)) {
                    const opacity=clamp(ring(sqrt(rr))*1.17);
                    const t = -(u*lx+v*ly+Y*ct/st*lz);
                    const shadow = t>0 ? clamp((1.03-rr+t*t)*11) : 0;
                    const intensity=(1-shadow*.91)*(.62+.33*opacity-.085*u);
                    // Alpha composite in front of the planet or the sky.
                    alpha += opacity*(1-alpha);
                    const k = alpha ? opacity/alpha : 0;
                    red+=k*(255*intensity+10-red);
                    green+=k*(205*intensity+8-green);
                    blue+=k*(158*intensity+17-blue);
                }
                if (!alpha) continue;
                const p=(j*width+i)*4;
                pixels[p]=red; pixels[p+1]=green; pixels[p+2]=blue; pixels[p+3]=255*alpha;
            }
        }
        ctx.putImageData(buffer,0,0);
    }
    function latitude(value) { return min(511,max(0,Math.floor((value+1)*256))); }
    function resize() {
        W=host.clientWidth; H=host.clientHeight;
        if (!W || !H) return;
        cy=H*.426;
        R=min(W*.198,cy*.91);
        paintSky();
        render(false);
    }
    function tick(now) {
        frame=0;
        if (running && visible && !document.hidden && !reduce.matches) {
            if (now-last>40) {
                azimuth+=min(.07,(now-last)*.001)*.55;
                roll=.25+.12*sin(azimuth);
                last=now;
                render(true);
            }
            frame=requestAnimationFrame(tick);
        }
    }
    function update() {
        cancelAnimationFrame(frame);
        frame=0;
        spin.hidden=reduce.matches;
        if (reduce.matches) running=false;
        spin.textContent=running ? 'Ⅱ Pause' : '▶ Spin';
        spin.setAttribute('aria-pressed',String(running));
        if (running && visible && !document.hidden) {
            last=performance.now();
            frame=requestAnimationFrame(tick);
        } else if (visible && !document.hidden) render(false);
    }
    function rotate(dx,dy) {
        azimuth-=dx;
        tilt=max(.06,min(.43,tilt+dy*.36));
        roll=.28+.17*sin(.18+azimuth);
    }
    sunDial.oninput=()=>{
        phase=sunDial.valueAsNumber;
        if(!frame || running) {
            running=false;spin.textContent='▶ Spin';spin.setAttribute('aria-pressed','false');cancelAnimationFrame(frame);
            frame=requestAnimationFrame(()=>{frame=0;paintSky();render(true);});
        }
    };
    sunDial.onchange=()=>{paintSky();update();};
    function home() {
        sunDial.value=phase=-70;
        if(W)paintSky();
        azimuth=0; tilt=.24; roll=.31;
        running=false;
        update();
    }
    spin.onclick=()=>{ running=!running; update(); };
    reset.onclick=home;
    planet.onpointerdown=e=>{
        if (e.button || drag || !R) return;
        if (running) { running=false; update(); }
        drag={id:e.pointerId,x:e.clientX,y:e.clientY};
        planet.setPointerCapture(e.pointerId);
    };
    planet.onpointermove=e=>{
        if (!drag || drag.id!==e.pointerId) return;
        rotate((e.clientX-drag.x)/R,(e.clientY-drag.y)/R);
        drag.x=e.clientX; drag.y=e.clientY;
        if (!frame) frame=requestAnimationFrame(()=>{ frame=0; render(true); });
    };
    planet.onlostpointercapture=()=>{
        drag=null;
        update();
    };
    planet.onkeydown=e=>{
        const step={ArrowLeft:[-.34,0],ArrowRight:[.34,0],ArrowUp:[0,-.14],ArrowDown:[0,.14]};
        if (e.key==='Home') home();
        else if (step[e.key]) {
            running=false;
            rotate(...step[e.key]);
            update();
        } else return;
        e.preventDefault();
    };
    const size=new ResizeObserver(resize);
    const view=new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; update(); });
    size.observe(host);
    view.observe(host);
    reduce.addEventListener('change',update);
    document.addEventListener('visibilitychange',update);
    return function cleanup() {
        cancelAnimationFrame(frame);
        size.disconnect();
        view.disconnect();
        reduce.removeEventListener('change',update);
        document.removeEventListener('visibilitychange',update);
        host.replaceChildren();
    };
};
