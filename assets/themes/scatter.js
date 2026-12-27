// A point-cloud study of the Stanford Bunny. Uniform area sampling with
// interpolated vertex normals, then a small depth buffer for the soft points.
window.HomepageScatter = function (host) {
    'use strict';
    const N = 36000;
    host.innerHTML = `<div class="cloud">
        <canvas tabindex="0" aria-label="Stanford Bunny. Drag to rotate or use the arrow keys. Press Home to restore."></canvas>
        <a href="https://graphics.stanford.edu/data/3Dscanrep/#bunny" class="credit" title="Stanford Bunny · Stanford University Computer Graphics Laboratory">Stanford Bunny ↗</a>
        <span class="orbit-hint">Drag to orbit</span>
    </div>
    <div class="scatter-controls"><label>Scatter <input type="range" min="0" max="100" value="0"></label>
    <button type="button">Reset ↺</button></div>`;
    const canvas = host.querySelector('canvas');
    const slider = host.querySelector('input');
    const ctx = canvas.getContext('2d');
    if (!ctx) { host.classList.add('is-static'); return; }
    const controller = new AbortController();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let pos, normals, speed, image, depth, size, frame = 0, visible = true;
    let yaw, pitch, rotation, elevation, scatter, target, brush, radius, mx, my, pointer, last = 0;
    const {sin, cos, sqrt, max, min} = Math;
    function sample({points,faces}) {
        let seed=412;
        const random = () => ((seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        const vertexNormals = points.map(()=>[0,0,0]);
        let total = 0;
        const areas = faces.map(face=>{
            const [a,b,c] = face.map(i=>points[i]);
            const [x,y,z] = b.map((v,i)=>v-a[i]);
            const [u,v,w] = c.map((v,i)=>v-a[i]);
            const n = [y*w-z*v,z*u-x*w,x*v-y*u];
            for (const j of face) for(let k=0;k<3;k++) vertexNormals[j][k] += n[k];
            total += Math.hypot(...n);
            return total;
        });
        for(const n of vertexNormals) {
            const l=Math.hypot(...n)||1;
            for(let k=0;k<3;k++) n[k]/=l;
        }
        pos=new Float32Array(N*3);
        normals=new Float32Array(N*3);
        speed=new Float32Array(N*3);
        for(let i=0, t=0; i<N;i++) {
            while(areas[t]<i/N*total)t++;
            const [a,b,c]=faces[t];
            const u = sqrt(random()), v = random()*u;
            for(let k=0;k<3;k++) {
                const read = arr=>arr[a][k]*(1-u)+arr[b][k]*(u-v)+arr[c][k]*v;
                pos[i*3+k]=read(points)*.001;
                normals[i*3+k]=read(vertexNormals);
                speed[i*3+k]=(random()-.5)*(.45+random()*1.5);
            }
        }
    }
    function draw(time) {
        frame=0;
        if(!pos || !size || !visible)return;
        const k = reduced.matches ? 1 : 1-Math.exp(-min(65,time-last)/90);
        last=time;
        yaw+=(rotation-yaw)*k;
        pitch+=(elevation-pitch)*k;
        scatter+=(target-scatter)*k*.9;
        if(reduced.matches)scatter=target;
        radius+=(brush-radius)*k;
        const c=cos(yaw),s=sin(yaw),u=cos(pitch),v=sin(pitch);
        const scale=size*.408;
        const pixels=image.data;
        pixels.fill(0);
        depth.fill(-10);
        for(let j=0;j<N*3;j+=3) {
            let x=pos[j], y=pos[j+1], z=pos[j+2];
            const f=1+.8*scatter*speed[j+1];
            const a=(x*c+z*s)*f, b=(z*c-x*s)*f;
            const d=(y*v+b*u)+speed[j+2]*scatter;
            let px=a+speed[j]*scatter*1.6, py=y*u-b*v+speed[j+1]*scatter*1.7;
            if(radius>.001) {
                const dx=px-mx,dy=py-my;
                const impulse=max(0,1-(dx*dx+dy*dy)/.16)*radius;
                px+=impulse*(dx+.21*speed[j]); py+=impulse*(dy+.23*speed[j+1]);
            }
            const w=scale/(1-.105*d);
            const sx=size*.5+px*w,sy=size*.5-py*w;
            if(sx<1||sx>=size-2||sy<1||sy>=size-2)continue;
            const nx=normals[j]*c+normals[j+2]*s;
            const nz=normals[j+2]*c-normals[j]*s;
            const ny=normals[j+1]*u-nz*v;
            const front=normals[j+1]*v+nz*u;
            const rim=1-Math.abs(front);
            const light=max(0,.42*front-.61*nx+.67*ny);
            const l=min(1, .14+.70*light+.24*rim+.10*d+.14*speed[j]);
            const highlight=max(0,l-.62)*2.95;
            const red=38+l*189,green=48+l*202,blue=28+highlight*166;
            const X=sx|0,Y=sy|0;
            const offset=Y*size+X;
            const dot=(.83+.63*l)*size/800;
            for(let iy=-1;iy<=1;iy++)for(let ix=-1;ix<=1;ix++){
                const i=offset+iy*size+ix;
                if(depth[i]>d)continue;
                const dx=X+ix+.5-sx,dy=Y+iy+.5-sy;
                const opacity=min(1,dot+.55-sqrt(dx*dx+dy*dy));
                if(opacity<=.04)continue;
                const m=4*i;
                if(pixels[m+3]>255*opacity && depth[i]>d-.06)continue;
                depth[i]=d;
                pixels[m]=red;pixels[m+1]=green;pixels[m+2]=blue;pixels[m+3]=255*opacity;
            }
        }
        ctx.putImageData(image,0,0);
        if(Math.abs(yaw-rotation)+Math.abs(pitch-elevation)+Math.abs(scatter-target)+Math.abs(brush-radius)>.001) queue();
    }
    function queue() {
        if(!frame && visible && pos)frame=requestAnimationFrame(draw);
    }
    function resize() {
        const next=min(960,Math.ceil(canvas.clientWidth*min(2.4,devicePixelRatio*1.8)));
        if(!next||next===size)return;
        size=next;
        canvas.width=canvas.height=size;
        image=ctx.createImageData(size,size);
        depth=new Float32Array(size*size);
        queue();
    }
    function reset() {
        rotation=-.12;elevation=.12;target=0;brush=0;slider.value=0;queue();
    }
    reset();
    yaw=rotation;pitch=elevation;radius=0;
    scatter=0;mx=my=0;
    const area = new ResizeObserver(resize);
    area.observe(canvas);
    const watch = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;queue();});
    watch.observe(host);
    const listener = {signal:controller.signal};
    slider.addEventListener('input',()=>{target=slider.valueAsNumber/100;queue();},listener);
    host.querySelector('button').addEventListener('click',reset,listener);
    canvas.addEventListener('pointerdown',e=>{
        if(e.button!==0||!e.isPrimary)return;
        canvas.setPointerCapture(e.pointerId);
        pointer={x:e.clientX,y:e.clientY,id:e.pointerId};brush=0;
    },listener);
    canvas.addEventListener('pointermove',e=>{
        const r=canvas.getBoundingClientRect();
        if(pointer && pointer.id===e.pointerId) {
            rotation+=(e.clientX-pointer.x)*4/r.width;
            elevation+= (e.clientY-pointer.y)*3/r.width;
            pointer.x=e.clientX;pointer.y=e.clientY;
            elevation=max(-1.25,min(1.25,elevation));
        }else if(!reduced.matches && e.pointerType==='mouse') {
            mx=((e.clientX-r.x)/r.width-.5)/.408;
            my=(.5-(e.clientY-r.y)/r.width)/.408;
            brush=1;
        }
        queue();
    },listener);
    canvas.addEventListener('lostpointercapture',()=>{pointer=null;},listener);
    canvas.addEventListener('pointerleave',()=>{brush=0;queue();},listener);
    canvas.addEventListener('keydown',e=>{
        if(e.key==='Home')reset();
        else if(e.key==='ArrowRight') rotation+=.18;
        else if(e.key==='ArrowLeft') rotation-=.18;
        else if(e.key==='ArrowUp') elevation-=.14;
        else if(e.key==='ArrowDown') elevation+=.14;
        else return;
        e.preventDefault();
        queue();
    },listener);
    reduced.addEventListener('change',()=>{brush=0;queue();},listener);
    fetch('assets/themes/scatter.json',listener).then(r=>r.json()).then(data=>{
        if(!host.isConnected)return;
        sample(data);
        if(!reduced.matches && !navigator.connection?.saveData) {scatter=.58; yaw-=.33;}
        resize();queue();
    }).catch(()=>{if(host.isConnected)host.classList.add('is-static');});
    return ()=>{
        watch.disconnect();area.disconnect();controller.abort();cancelAnimationFrame(frame);
    };
};
