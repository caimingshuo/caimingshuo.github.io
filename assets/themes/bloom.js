// A peony grown on a golden-angle spiral. The same indexed patches are
// projected toward the light for soft contact shadows and toward the reader.
window.HomepageBloom = function (host) {
    'use strict';
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
    const fallback = () => {
        host.replaceChildren();
        host.classList.add('is-static');
    };
    if (!gl) return fallback();

    const vertex = `
        attribute vec4 patchUV;
        uniform vec2 rotation;
        uniform float opening;
        uniform bool lightPass;
        uniform float cultivar;
        varying vec3 uv, normal, shadowPos;
        varying float variety;

        mat2 turn(float a) {
            float c=cos(a), s=sin(a);
            return mat2(c,s,-s,c);
        }
        vec3 petal(vec2 grid, float layer, float seed) {
            float t=grid.x, v=grid.y;
            float reach=pow(1.-layer,.78);
            float phase=seed*12.7;
            float stagger=smoothstep(.0,1.,opening*1.12-.12*layer);
            float angle=seed+.32*t+.16*sin(phase);
            float base=.30+.7*stagger;
            float spread=(.50+.41*layer)*(.68+.32*stagger);
            float width=pow(max(.0001,sin(3.14159*pow(t,1.33))),.5);
            // Narrow the blade and twist its axis as the cultivar changes.
            width=pow(width,1.+cultivar*1.7);
            angle+=cultivar*(.62*t+.11*sin(seed));
            float lateral=v*spread*width*(1.-cultivar*.58);
            float ripple=(sin(v*8.+phase+.9*t)+.52*cos(v*15.+1.4*phase))*smoothstep(0.,.5,width);
            float fold=sin(lateral*6.+phase+.52*t);
            float edge=smoothstep(.68,1.,t);
            float rim=smoothstep(.88,1.,t);
            float size=.04+.88*reach+.036*reach*sin(phase*2.4);
            float radius=base*size*(.03+.93*pow(t,1.32)+.04*edge);
            radius+=.13*reach*(1.-stagger)*sin(t*3.14159);
            radius+=reach*(.013*ripple*edge+.015*v*v*t*width-.001*rim);
            float tip=.46-.50*reach+.045*sin(phase)*reach+.50*(1.-stagger)*reach;
            float height=mix(-.44+.20*layer,tip,1.-pow(1.-t,1.55));
            height+=.08*reach*width*v*v+.048*v*width;
            height+=.018*fold*t+.017*ripple*t*t-.028*rim*(.2+reach);
            height+=cultivar*reach*(.21*edge-.13*width+.12*width*v*v);
            angle+=lateral+.048*edge+(.025+.024*layer)*fold;
            return vec3(radius*cos(angle),radius*sin(angle),height);
        }
        vec3 rotate(vec3 p) {
            p.xy=turn(rotation.x)*p.xy;
            p.yz=turn(rotation.y)*p.yz;
            return p;
        }
        vec3 towardLight(vec3 p) {
            p.xz=turn(-.51)*p.xz;
            p.yz=turn(.47)*p.yz;
            return p*.94;
        }
        void main() {
            float layer=patchUV.z, seed=patchUV.w;
            vec2 p=patchUV.xy;
            vec3 point=petal(p,layer,seed);
            vec3 position=rotate(point);
            vec3 light=towardLight(position);
            if(lightPass) {
                gl_Position=vec4(light.xy,-light.z,1.);
            } else {
                vec2 stepU=vec2(.001,0.);
                vec2 stepV=vec2(0.,.002);
                vec3 along=petal(min(p+stepU,vec2(1.)),layer,seed)-petal(max(p-stepU,vec2(.0,-1.)),layer,seed);
                vec3 across=petal(p+stepV,layer,seed)-petal(p-stepV,layer,seed);
                normal=rotate(normalize(cross(along,across)));
                uv=patchUV.xyz;
                variety=sin(seed*12.7);
                shadowPos=vec3(light.xy,-light.z)*.5+.5;
                gl_Position=vec4(position.xy*1.02,-position.z,1.-position.z*.10);
            }
        }`;
    const fragment = `
        precision highp float;
        uniform sampler2D shadows;
        uniform bool lightPass;
        uniform float cultivar;
        varying vec3 uv, normal, shadowPos;
        varying float variety;
        float shade() {
            float blocked=.0;
            for(int i=0;i<9;i++){
                float a=float(i)*2.4;
                vec2 off=vec2(cos(a),sin(a))*sqrt(float(i))*.0017;
                float depth=texture2D(shadows,shadowPos.xy+off).r;
                blocked+=smoothstep(.004,.035,shadowPos.z-depth);
            }
            return blocked/9.;
        }
        void main() {
            if(lightPass) { gl_FragColor=vec4(vec3(gl_FragCoord.z),1.); return; }
            vec3 n=normalize(normal);
            if(n.z<0.) n=-n;
            vec3 light=normalize(vec3(-.45,.46,.79));
            float t=uv.x,v=uv.y,layer=uv.z;
            float diffuse=.5+.5*dot(light,n);
            float edge=smoothstep(.82,1.,max(t,abs(v)));
            float veins=v*(.3+.7*sin(3.14159*pow(t,1.33)))+.22*t+.027*sin(11.*v+variety);
            float stria=sin(veins*141.)+.6*cos(veins*208.+.44*t);
            float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
            float rim=pow(1.-clamp(n.z,0.,1.),3.);
            float occlusion=shade();
            float tone=.52*t+.24*edge+.31*diffuse-.29*occlusion-.17*layer+.044*variety;
            vec3 dark=vec3(.55,.072,.16);
            vec3 mid=vec3(.98,.35,.43);
            vec3 high=vec3(1.,.84,.78);
            dark=mix(dark,vec3(.21,.08,.47),cultivar);
            mid=mix(mid,vec3(.61,.46,.98),cultivar);
            high=mix(high,vec3(.94,.98,1.),cultivar);
            vec3 col=mix(dark,mid,smoothstep(.14,.6,tone));
            col=mix(col,high,smoothstep(.55,1.,tone));
            col+=.072*rim+.032*pow(diffuse,8.)+.016*stria+.021*(grain-.5);
            col+=.07*smoothstep(.975,1.,max(abs(v),t));
            gl_FragColor=vec4(col,1.);
        }`;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return fallback();
    }
    gl.useProgram(program);
    const lightPass = gl.getUniformLocation(program, 'lightPass');
    const rotation = gl.getUniformLocation(program, 'rotation');
    const opening = gl.getUniformLocation(program, 'opening');
    const cultivar = gl.getUniformLocation(program, 'cultivar');
    const petals = 53, length = 31, width = 34;
    const coords = [], faces = [];
    for (let i = 0; i < petals; i++) {
        const seed = i * Math.PI * (3 - Math.sqrt(5));
        for (let y = 0; y <= length; y++) {
            for (let x = 0; x <= width; x++) {
                const a = coords.length / 4, b = a + width + 1;
                coords.push(.5 - .5*Math.cos(y*Math.PI/length), x * 2 / width - 1, i / petals, seed);
                if (x < width && y < length) faces.push(a, b, b+1, a, b+1, a+1);
            }
        }
    }
    const count = faces.length;
    const vertices = gl.createBuffer(), indices = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(coords), gl.STATIC_DRAW);
    const patch = gl.getAttribLocation(program, 'patchUV');
    gl.enableVertexAttribArray(patch);
    gl.vertexAttribPointer(patch, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);

    const mapSize = 640;
    const shadowMap = gl.createTexture(), framebuffer = gl.createFramebuffer(), depth = gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D, shadowMap);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, mapSize, mapSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shadowMap, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, mapSize, mapSize);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    function release() {
        gl.deleteFramebuffer(framebuffer);
        gl.deleteTexture(shadowMap);
        gl.deleteRenderbuffer(depth);
        gl.deleteBuffer(vertices);
        gl.deleteBuffer(indices);
        gl.deleteProgram(program);
    }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        release();
        return fallback();
    }
    function paint(spin, pitch, open) {
        gl.uniform2f(rotation, spin, pitch);
        gl.uniform1f(opening, open);
        gl.uniform1f(cultivar, kind);
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
        gl.viewport(0, 0, mapSize, mapSize);
        gl.uniform1i(lightPass, 1);
        gl.clearColor(1, 1, 1, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.bindTexture(gl.TEXTURE_2D, shadowMap);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform1i(lightPass, 0);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    }

    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'slider');
    canvas.setAttribute('aria-label', 'Peony rotation');
    canvas.setAttribute('aria-valuemin', '0');
    canvas.setAttribute('aria-valuemax', '360');
    canvas.title = 'Drag or use arrow keys to rotate. Tap to open or close.';
    const controls = document.createElement('div');
    controls.className = 'bloom-controls';
    controls.innerHTML = '<button type="button" aria-label="Rotate peony 45 degrees" title="Rotate peony">↻</button>' +
        '<span>Bud</span><input aria-label="Flower opening" type="range" min="0" max="100" value="91"><span>Bloom</span>';
    const switcher=document.createElement('button');
    switcher.type='button';
    switcher.className='graft';
    switcher.title='Switch petal shape and color';
    switcher.dataset.kind='coral';
    switcher.textContent='Violet';
    controls.append(switcher);
    // Botanical engraving. Reuse a single veined blade at different scales.
    const sprig=document.createElementNS('http://www.w3.org/2000/svg','svg');
    sprig.setAttribute('viewBox','-500 -230 1000 460');
    sprig.setAttribute('aria-hidden','true');
    const veins=Array.from({length:19},(_,i)=>{
        const u=(i+1)/21, x=158*u, h=24*Math.sin(Math.PI*u);
        return `M${x} ${-h*.45} q12 -2 17 ${-h-.5} M${x} ${-h*.45} q7 9 17 ${h*.85}`;
    }).join(' ');
    sprig.innerHTML=`<defs>
        <path id="bloom-blade" d="M0 0 Q64 -67 168 0 Q69 35 0 0"/>
        <clipPath id="bloom-clip"><use href="#bloom-blade"/></clipPath>
        <g id="bloom-leaf" fill="#718161">
            <use href="#bloom-blade"/>
            <path d="M0 0 Q64 -67 168 0 Q89 -21 0 0" fill="#9aab81"/>
            <path d="M0 0 Q89 -21 168 0 ${veins}" clip-path="url(#bloom-clip)" stroke="#f2eac5" fill="none" stroke-width=".8"/>
        </g>
        <g id="bloom-branch">
            <path d="M0 0 Q170 110 340 0 M174 54 Q270 52 327 102" fill="none" stroke="#687352" stroke-width="3"/>
            <use href="#bloom-leaf" transform="translate(312 16) rotate(-40)"/>
            <use href="#bloom-leaf" transform="translate(216 47) rotate(-60) scale(.82)"/>
            <use href="#bloom-leaf" transform="translate(274 32) rotate(1) scale(1.2)"/>
            <use href="#bloom-leaf" transform="translate(245 60) rotate(28)"/>
            <use href="#bloom-leaf" transform="translate(163 53) rotate(54) scale(.85)"/>
            <use href="#bloom-leaf" transform="translate(195 50) rotate(-28) scale(.7)"/>
        </g>
        </defs>
        <use href="#bloom-branch" transform="rotate(-13)"/>
        <use href="#bloom-branch" transform="rotate(170)"/>`;
    host.append(sprig,canvas, controls);
    const slider = controls.querySelector('input');
    const button = controls.querySelector('button');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const listen = (target, name, fn) => target.addEventListener(name, fn, { signal: events.signal });
    const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
    const tau = Math.PI * 2;
    let raf = 0, visible = true, drag, last = 0;
    let spin = .13, target = spin, pitch = -.485, tilt = pitch;
    let amount = reduce.matches ? .91 : .29, goal = .91;
    let kind=0, wanted=0;
    listen(switcher,'click',()=>{
        intro=false;
        wanted=1-wanted;
        switcher.textContent=wanted?'Coral':'Violet';
        switcher.dataset.kind=wanted?'violet':'coral';
        target+=tau/5;
        updateAngle();
        schedule();
    });
    let intro = !reduce.matches;
    const updateAngle = () => canvas.setAttribute('aria-valuenow', target === tau ? 360 : Math.round(((target % tau) + tau) % tau / tau * 360));
    function schedule() {
        if (visible && !document.hidden && !raf) raf = requestAnimationFrame(frame);
    }
    function frame(time) {
        raf = 0;
        const dt = Math.min(65, time - last);
        last = time;
        const ease = reduce.matches || drag ? 1 : 1 - Math.exp(-dt / (intro ? 370 : 115));
        spin += (target - spin) * ease;
        pitch += (tilt - pitch) * ease;
        amount += (goal - amount) * ease;
        kind+=(wanted-kind)*ease;
        sprig.style.transform='translate(-50%,-50%) rotate('+4*Math.sin(spin)+'deg) scale('+(.8+amount*.2)+')';
        const moving = Math.abs(wanted-kind)+Math.abs(target-spin) + Math.abs(tilt-pitch) + Math.abs(goal-amount) > .002;
        if (!moving) {
            intro = false;
            spin = target;
            pitch = tilt;
            amount = goal;
        }
        slider.value = Math.round(100 * amount);
        host.style.setProperty('--blossom-size', (.34 + .66 * amount).toFixed(3));
        paint(spin + (intro ? .7*(goal-amount) : 0), pitch, amount);
        if (moving) schedule();
    }
    function refresh() {
        if (!visible || document.hidden) {
            cancelAnimationFrame(raf);
            raf = 0;
            return;
        }
        const size = Math.max(1, Math.min(880, Math.round(canvas.clientWidth * Math.max(1.4, devicePixelRatio))));
        if (canvas.width !== size) canvas.width = canvas.height = size;
        schedule();
    }
    const resize = new ResizeObserver(refresh);
    resize.observe(canvas);
    const observe = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        refresh();
    });
    observe.observe(host);
    listen(document, 'visibilitychange', refresh);
    listen(reduce, 'change', refresh);
    listen(slider, 'input', () => {
        intro = false;
        amount = goal = slider.valueAsNumber / 100;
        schedule();
    });
    listen(button, 'click', () => {
        intro = false;
        target += tau / 8;
        updateAngle();
        schedule();
    });
    listen(canvas, 'pointerdown', e => {
        if (!e.isPrimary || e.button !== 0) return;
        intro = false;
        drag = { x: e.clientX, y: e.clientY, spin, pitch, moved: false };
        canvas.setPointerCapture(e.pointerId);
    });
    listen(canvas, 'pointermove', e => {
        if (!e.isPrimary || !drag) return;
        const x = e.clientX - drag.x, y = e.clientY - drag.y;
        if (Math.abs(x) + Math.abs(y) > 4) drag.moved = true;
        target = drag.spin - x / canvas.clientWidth * tau;
        tilt = clamp(drag.pitch + y * .006, -1.26, .88);
        updateAngle();
        schedule();
    });
    listen(canvas, 'pointerup', e => {
        if (!drag || !e.isPrimary) return;
        if (!drag.moved) goal = goal > .5 ? .12 : .96;
        drag = null;
        schedule();
    });
    listen(canvas, 'lostpointercapture', () => { drag = null; });
    listen(canvas, 'keydown', e => {
        const step = e.shiftKey ? tau / 8 : tau / 36;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') target += step;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') target -= step;
        else if (e.key === 'Home') { target = 0; tilt = -.485; }
        else if (e.key === 'End') target = tau;
        else if (e.key === ' ' || e.key === 'Enter') goal = goal > .5 ? .12 : .96;
        else return;
        e.preventDefault();
        intro = false;
        updateAngle();
        schedule();
    });
    function stop() {
        visible = false;
        cancelAnimationFrame(raf);
        events.abort();
        resize.disconnect();
        observe.disconnect();
        release();
    }
    listen(canvas, 'webglcontextlost', () => { stop(); fallback(); });
    updateAngle();
    refresh();
    return stop;
};
