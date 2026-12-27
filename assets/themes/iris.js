// A twisted glass ring. One static geometry, shaded against a procedural studio.
// Move the light and the object for a short entrance and in response to input.
window.HomepageIris = function (host) {
    'use strict';
    const canvas = document.createElement('canvas');
    const gl = navigator.connection?.saveData ? null :
        canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
    function fallback() {
        host.replaceChildren();
        host.classList.add('is-static');
    }
    if (!gl) return fallback();

    const vertex = `
        attribute vec2 uv;
        uniform float shape;
        uniform vec2 tilt;
        varying vec3 position;
        varying vec3 normal;
        mat2 rot(float a) {
            float c = cos(a), s = sin(a);
            return mat2(c,s,-s,c);
        }
        // Vary the radius, twist and height of the elliptical cross-section.
        vec3 surface(vec2 p) {
            float u = p.x, v = p.y;
            vec2 tube = rot(2.5*u+.5+shape*1.57) *
                vec2((.336-.115*shape)*cos(v),(.215-.085*shape)*sin(v));
            float radius = mix(.542 + .08*cos(5.*u-.72), .535+.19*cos(3.*u+.48), shape);
            float height = mix(.174*sin(3.*u+.4), .28*sin(3.*u+.48), shape);
            return vec3((radius+tube.x)*vec2(cos(u),sin(u)),height + tube.y);
        }
        void main() {
            vec2 d = vec2(.001,0.);
            vec3 p = surface(uv);
            vec3 n = normalize(cross(surface(uv+d)-surface(uv-d),
                                     surface(uv+d.yx)-surface(uv-d.yx)));
            mat2 x = rot(.23+tilt.y), y = rot(-.13+tilt.x), z = rot(.16+tilt.x*.55);
            p.xz = y*p.xz; p.yz = x*p.yz; p.xy = z*p.xy;
            n.xz = y*n.xz; n.yz = x*n.yz; n.xy = z*n.xy;
            normal = n;
            position = p;
            gl_Position = vec4(p.xy, -p.z, 1.-.105*p.z);
        }`;
    const fragment = `
        precision highp float;
        varying vec3 position;
        varying vec3 normal;
        uniform vec2 tilt;
        float band(float x, float width, float blur) {
            return 1. - smoothstep(width, width + blur, abs(x));
        }
        // Coloured softboxes, with a small channel separation at their edges.
        vec3 studio(vec3 r, vec3 p) {
            float t = .65*r.y+.3*r.x-.32*r.z+.16*p.x;
            vec3 sky = mix(vec3(.35,.28,.86),vec3(.78,.88,1.),smoothstep(-.97,.08,t));
            sky = mix(sky,vec3(1.,.69,.86),smoothstep(.12,.75,t));
            sky = mix(sky,vec3(.36,.27,.79),band(t-.22,.009,.155)*.85);
            sky = mix(sky,vec3(.29,.8,1.),band(t+.36,.035,.28)*.93);
            sky = mix(sky,vec3(1.,.81,.54),band(t-.43,.015,.13)*.84);
            float u = r.x*.74+r.z*.55+.24*p.y+.3*tilt.x;
            sky = mix(sky,vec3(.23,.14,.62),band(u-.28,.01,.225)*.8);
            sky += vec3(.38,.34,.28)*band(u+.3,.048,.32);
            sky += .65*vec3(band(t-.037,.032,.075),band(t-.015,.034,.08),band(t+.01,.035,.1));
            return sky;
        }
        void main() {
            vec3 p = position;
            vec3 n = normalize(normal);
            vec3 eye = normalize(vec3(-p.xy*.105,1.));
            float f = clamp(dot(eye,n),0.,1.);
            vec3 r = reflect(-eye,n);
            vec3 through = refract(-eye,n,.68);
            vec3 exitRay = normalize(through + .86*vec3(p.xy,.18) + n*.31);
            vec3 light = studio(r,p);
            vec3 glass = studio(exitRay,p);
            float edge = pow(1.-f, 2.);
            vec3 c = mix(light,glass,.29+.22*edge);
            // Internal bands follow the thickness of the glass.
            float l = f+.085*sin(6.*p.x+4.*p.y)+.09*r.x;
            c = mix(c,vec3(.25,.13,.67), .62*band(l-.33,.018,.14));
            c += vec3(.58,.49,.23)*band(l-.42,.003,.042);
            c += vec3(.08,.37,.57)*band(l-.27,.005,.031);
            c += vec3(.45,.21,.1)*band(l-.51,.014,.092);
            c = mix(c,vec3(.25,.18,.63), .6*edge);
            c += vec3(.94,.99,1.)*band(f-.122,.015,.046);
            c += .38*band(f-.072,.002,.016);
            float stripe = r.y + .4*r.x-.38*r.z;
            c += .56*band(stripe-.83,.045,.027)*smoothstep(-.6,.3,r.x);
            c += .7*band(stripe+.31,.004,.018)*smoothstep(-.5,.55,r.z);
            c += .68*band(r.x-.76*r.z-.58,.012,.04)*smoothstep(-.28,.45,r.y);
            c += .37*pow(max(0.,dot(r,normalize(vec3(-.6,.7,-.22)))),14.);
            c -= max(0.,.14-p.z)*vec3(.31,.34,.14);
            gl_FragColor = vec4(c,1.);
        }`;

    const program = gl.createProgram();
    function attach(type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER, vertex);
    attach(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return fallback();
    }
    gl.useProgram(program);
    const tilt = gl.getUniformLocation(program, 'tilt');
    const sides = 96, slices = 320, tau = Math.PI * 2;
    const coords = [], triangles = [];
    for (let i = 0; i <= slices; i++) {
        for (let j = 0; j <= sides; j++) {
            coords.push(tau*i/slices, tau*j/sides);
            if (i === slices || j === sides) continue;
            const a = i*(sides+1)+j, b = a+sides+1;
            triangles.push(a,b,b+1,a,b+1,a+1);
        }
    }
    const vertices = gl.createBuffer(), indices = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(coords), gl.STATIC_DRAW);
    const uv = gl.getAttribLocation(program, 'uv');
    gl.enableVertexAttribArray(uv);
    gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    const shape = gl.getUniformLocation(program, 'shape');
    const button = document.createElement('button');
    button.type='button';
    button.textContent='✧  Reshape';
    button.className='iris-turn';
    canvas.tabIndex=0;
    canvas.setAttribute('aria-label','Glass ring. Drag or use arrow keys to rotate. Home resets.');
    host.append(canvas,button);
    let mode=0, morph=0, hand=null, yaw=0, pitch=0;
    button.onclick=()=>{
        mode=1-mode;
        button.textContent=mode ? '✧  Restore' : '✧  Reshape';
        queue();
    };
    canvas.onpointerdown=e=>{
        if(!e.isPrimary||e.button)return;
        hand={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId};
        canvas.setPointerCapture(e.pointerId);
    };
    canvas.onlostpointercapture=()=>{hand=null;};
    canvas.onkeydown=e=>{
        const step={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.2],ArrowDown:[0,-.2],Home:[-yaw,-pitch]}[e.key];
        if(!step)return;
        e.preventDefault();
        yaw+=step[0];pitch+=step[1];
        reset();
    };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let x = reduced.matches ? 0 : -.45, y = reduced.matches ? 0 : .23;
    let tx = 0, ty = 0, frame, last = 0, visible = true;
    function paint(time) {
        frame = 0;
        const blend = reduced.matches ? 1 : 1 - Math.exp(-Math.min(64, time-last)/134);
        last = time;
        morph += (mode-morph)*blend*.8;
        if(reduced.matches)morph=mode;
        x += (tx-x)*blend;
        y += (ty-y)*blend;
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform1f(shape, morph);
        gl.uniform2f(tilt, x, y);
        gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
        if (Math.hypot(tx-x,ty-y,mode-morph) > .0008) queue();
    }
    function queue() {
        if (!frame && visible) frame = requestAnimationFrame(paint);
    }
    function aim(e) {
        if (hand) {
            if(hand.id===e.pointerId) {
                yaw=hand.yaw+(e.clientX-hand.x)*.012;
                pitch=hand.pitch-(e.clientY-hand.y)*.012;
                reset();
            }
            return;
        }
        if (!visible || reduced.matches || e.pointerType === 'touch') return;
        const box = host.getBoundingClientRect();
        tx = yaw + .75 * Math.tanh((e.clientX-box.left)/box.width-.5);
        ty = pitch + .55 * Math.tanh((e.clientY-box.top)/box.height-.5);
        queue();
    }
    function reset() { tx = yaw; ty = pitch; queue(); }
    function resize() {
        const size = Math.min(1200, Math.round(host.clientWidth * Math.min(2, devicePixelRatio * 1.55)));
        if (!size) return;
        canvas.width = canvas.height = size;
        gl.viewport(0, 0, size, size);
        queue();
    }
    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) queue();
    });
    const dimensions = new ResizeObserver(resize);
    dimensions.observe(host);
    observer.observe(host);
    const hero = host.parentElement;
    hero.addEventListener('pointermove', aim, { passive: true });
    hero.addEventListener('pointerleave', reset);
    reduced.addEventListener('change', reset);
    canvas.addEventListener('webglcontextlost', fallback);
    return function () {
        observer.disconnect();
        dimensions.disconnect();
        hero.removeEventListener('pointermove', aim);
        hero.removeEventListener('pointerleave', reset);
        reduced.removeEventListener('change', reset);
        cancelAnimationFrame(frame);
        gl.deleteBuffer(vertices);
        gl.deleteBuffer(indices);
        gl.deleteProgram(program);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
};
