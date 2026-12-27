/* A small, working image-processing demonstration. Every intermediate view
   is calculated from the same local illustration, independent of the papers. */
window.HomepageArchify = function (host) {
    'use strict';
    const stages = [
        ['Input', '#ffe1a1', 'The original colour illustration supplies the red, green and blue channels.'],
        ['Luma',  '#c7fa78', 'A weighted sum of red, green and blue gives each pixel a brightness value.'],
        ['Edges', '#68dcff', 'Two Sobel filters measure horizontal and vertical changes in brightness.'],
        ['Ink',   '#ff86d6', 'Brightness sets the dot size. Strong edges add ink to keep the contours sharp.'],
        ['Print', '#ff976c', 'Five colours replace the original tones, with dark ink layered over the result.']
    ];
    host.innerHTML = `
        <div class="arch-top">
            <span class="arch-legend"><i aria-hidden="true"></i>Image processing demo</span>
            <span class="arch-tip">↔ Drag to rotate</span>
            <div class="arch-actions">
                <label>Spread <input type="range" min="0" max="4" value="4" step=".1" aria-label="Separate the image layers"></label>
                <button type="button" class="arch-toggle">Stack</button>
                <button type="button" class="arch-reset">↺ Reset</button>
            </div>
        </div>
        <div class="arch-view" role="group" tabindex="0"
             aria-label="Five image layers. Drag or use arrow keys to rotate. Home resets the view.">
            <canvas aria-hidden="true" class="arch-rays"></canvas>
        </div>
        <div class="arch-stage-list" role="group" aria-label="Select a processing stage"></div>
        <div class="arch-description">
            <p role="status"></p>
            <button class="arch-inspect" type="button" aria-haspopup="dialog">Enlarge ↗</button>
        </div>
        <dialog class="arch-zoom" aria-labelledby="arch-zoom-title">
            <header><h2 id="arch-zoom-title"></h2><button type="button">Close ×</button></header>
            <canvas role="img"></canvas>
            <p></p>
        </dialog>`;
    const query = s => host.querySelector(s);
    const view = query('.arch-view'), rays = query('.arch-rays'), actions = query('.arch-stage-list');
    const slider = query('input'), toggle = query('.arch-toggle'), zoom = query('dialog');
    const status = query('.arch-description p');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const plates = [], buttons = [], maps = [];
    const size = 640, ctx = rays.getContext('2d');
    const {sin, cos, min, max, abs, floor, PI} = Math;
    const clamp = (v,a=0,b=1) => max(a,min(v,b));
    let width, height, frame = 0, visible = false, removed = false;
    let active = 2, drag, phase = 4, startTime = 0, fromPhase = 4;
    let yaw = 49, pitch = -8, targetYaw = yaw, targetPitch = pitch;

    stages.forEach(([title,color],i) => {
        const layer = document.createElement('div');
        layer.className = 'arch-layer';
        layer.setAttribute('aria-hidden','true');
        layer.dataset.index = i;
        layer.style.setProperty('--beam',color);
        layer.innerHTML = '<div class="arch-back"></div><b class="arch-side"></b><b class="arch-side"></b>' +
            '<i class="arch-lip"></i><i class="arch-lip"></i><div class="arch-plate"><canvas></canvas></div>';
        const map = layer.querySelector('canvas');
        map.width = map.height = size;
        view.append(layer);
        plates.push(layer);
        maps.push(map);
        const button = document.createElement('button');
        button.type = 'button';
        button.style.setProperty('--beam',color);
        button.innerHTML = '<span>0'+(i+1)+'</span>'+title;
        button.onclick = () => select(i);
        buttons.push(button);
        actions.append(button);
    });

    function textures(photo) {
        const base = maps[0].getContext('2d');
        if (photo) base.drawImage(photo,0,0,size,size);
        else {
            // A procedural test chart also works offline or without image access.
            for (let j=0; j<9; j++) {
                base.fillStyle = ['#ffd8ab','#e96651','#444780','#17383d','#74c1bc'][j%5];
                base.fillRect(j*size/9,0,size/9+1,size);
            }
            for(let i=12; i>0; i--) {
                base.beginPath(); base.arc(size/2,size/2,size*i/27,0,2*PI);
                base.fillStyle = i%2 ? '#bededa' : '#131439';
                base.fill();
            }
        }
        const rgb = base.getImageData(0,0,size,size).data;
        const values = new Float32Array(size*size);
        const images = maps.slice(1).map(()=>base.createImageData(size,size));
        const [gray,edge,ink,output] = images.map(im=>im.data);
        for (let i=0,j=0; i<values.length; i++,j+=4) {
            const v = .2126*rgb[j] + .7152*rgb[j+1] + .0722*rgb[j+2];
            values[i] = v;
            gray[j] = gray[j+1] = gray[j+2] = v;
            gray[j+3] = 255;
        }
        const colors = [[15,23,65],[63,99,178],[82,200,199],[255,127,72],[255,224,153]];
        const s = size, v = values;
        for (let i=0,j=0; i<v.length; i++,j+=4) {
            const x = i%s, y = floor(i/s);
            let line = 0;
            if (x && y && x<s-1 && y<s-1) {
                const gx = v[i-s+1]+2*v[i+1]+v[i+s+1] - v[i-s-1]-2*v[i-1]-v[i+s-1];
                const gy = v[i+s-1]+2*v[i+s]+v[i+s+1] - v[i-s-1]-2*v[i-s]-v[i-s+1];
                line = clamp((Math.sqrt(gx*gx+gy*gy)-18)/167);
            }
            edge[j] = 6+84*line;
            edge[j+1] = 24+215*line;
            edge[j+2] = 53+202*line;
            edge[j+3] = 255;
            const tone = v[i]/255;
            const dot = clamp(1.1 - ((x%9-4)**2+(y%9-4)**2)/max(.1,35*(1-tone)**2));
            const coverage = max(line,dot);
            ink[j] = 251-225*coverage;
            ink[j+1] = 139-127*coverage;
            ink[j+2] = 198-155*coverage;
            ink[j+3] = 255;
            const color = colors[min(4,floor(tone*5))];
            for (let k=0; k<3; k++) output[j+k] = color[k]*(1-.86*coverage);
            output[j+3] = 255;
        }
        images.forEach((im,i)=>maps[i+1].getContext('2d').putImageData(im,0,0));
        if (zoom.open) showZoom();
    }

    // The glass panels share one optical axis. Distances are measured in
    // plate widths. Project all corner rays to keep the rig inside the view.
    function render() {
        if (!width || !height) return;
        const small = width<640;
        const xAngle = pitch*PI/180, yAngle = yaw*PI/180;
        const sx=sin(xAngle), cx=cos(xAngle), sy=sin(yAngle), cy=cos(yAngle);
        const depth=17;
        const distances = [0];
        for (let i=0; i<4; i++) distances.push(distances[i]+.077+clamp(phase-i)*(small ? .83 : 1.15));
        const project = (x,y,z) => {
            const vz=z*cy-x*sy, d=vz*cx+y*sx;
            const scale=depth/(depth-d);
            return [(x*cy+z*sy)*scale,(y*cx-vz*sx)*scale,d];
        };
        const models = distances.map((d,i)=>{
            const z=d-distances[4]/2;
            const lift=i===active ? -.065 : 0;
            const polygon=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,y])=>project(x,y+lift,z));
            return {z,lift,polygon,center:project(0,lift,z)};
        });
        const pts=models.flatMap(model=>model.polygon);
        const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
        const size=min(width*.924/(max(...xs)-min(...xs)),height*.89/(max(...ys)-min(...ys)),height*.79);
        const dx=-(max(...xs)+min(...xs))*size/2;
        const dy=-(max(...ys)+min(...ys))*size/2;
        const pixel = p=>[width/2+dx+p[0]*size,height/2+dy+p[1]*size];
        ctx.clearRect(0,0,width,height);
        const point = p=>ctx.lineTo(...pixel(p));
        for (let k=0; k<4; k++) {
            ctx.beginPath();
            for (const m of models) point(m.polygon[k]);
            ctx.lineWidth=.9;
            ctx.setLineDash([4,6]);
            ctx.strokeStyle='#ccdeff61';
            ctx.stroke();
        }
        ctx.setLineDash([]);
        // Small registration marks are projected from the same optical axis.
        if (width>660 && phase>1) {
            ctx.strokeStyle='#b8c6d64d';
            ctx.lineWidth=1;
            for (let i=0; i<2; i++) {
                const x=i?width-26:26;
                for (let j=-6; j<=6; j++) {
                    const y=height/2+j*11, len=j%3===0?12:5;
                    ctx.beginPath();
                    ctx.moveTo(x,y);
                    ctx.lineTo(x+len*(i?-1:1),y);
                    ctx.stroke();
                }
            }
        }
        for (let i=0; i<models.length; i++) {
            const {z,lift,center,polygon} = models[i];
            const layer=plates[i];
            const color=stages[i][1];
            const [px,py]=pixel(center);
            const g=ctx.createRadialGradient(px,py,0,px,py,size*.81);
            g.addColorStop(0,color+(i===active?'69':'38'));
            g.addColorStop(1,color+'00');
            ctx.fillStyle=g;
            ctx.fillRect(px-size,py-size,size*2,size*2);
            for(const p of polygon) {
                ctx.beginPath(); ctx.arc(...pixel(p),1.9,0,2*PI);
                ctx.fillStyle=color;ctx.fill();
            }
            layer.style.width=layer.style.height=size+'px';
            layer.style.margin=-size/2+'px';
            layer.style.setProperty('--thickness',max(2,size*.031)+'px');
            layer.style.zIndex=200+Math.round(center[2]*24);
            layer.style.transform='translate('+dx+'px,'+dy+'px) perspective('+(depth*size)+'px) '+
                'rotateX('+pitch+'deg) rotateY('+yaw+'deg) translate3d(0,'+(lift*size)+'px,'+(z*size)+'px)';
        }
    }
    function resize() {
        width=view.clientWidth; height=view.clientHeight;
        const ratio=min(devicePixelRatio,2);
        rays.width=width*ratio; rays.height=height*ratio;
        ctx.setTransform(ratio,0,0,ratio,0,0);
        render();
    }
    function select(i) {
        active=i;
        buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
        status.textContent=stages[i][2];
        render();
    }
    function showZoom() {
        const image=zoom.querySelector('canvas');
        image.width=image.height=size;
        image.setAttribute('aria-label',stages[active][0]+' layer');
        image.getContext('2d').drawImage(maps[active],0,0);
        zoom.querySelector('h2').textContent=stages[active][0];
        zoom.querySelector('p').textContent=stages[active][2];
        if (!zoom.open) zoom.showModal();
    }
    query('.arch-inspect').onclick=showZoom;
    zoom.querySelector('button').onclick=()=>zoom.close();
    zoom.onclick=e=>{if (e.target===zoom) zoom.close();};

    function controls() {
        const amount=Number(slider.value);
        toggle.textContent=amount<2 ? 'Expand' : 'Stack';
        slider.setAttribute('aria-valuetext',amount===4?'All layers separated':amount===0?'All layers stacked':Math.round(amount*25)+'% separated');
    }
    function update(now) {
        frame=0;
        if (removed || !visible || document.hidden) return;
        const p=reduce.matches ? 1 : clamp((now-startTime)/760);
        const target=Number(slider.value);
        phase=target+(fromPhase-target)*(1-p)**3;
        const k=reduce.matches?1:.24;
        yaw+=(targetYaw-yaw)*k;
        pitch+=(targetPitch-pitch)*k;
        render();
        if (phase!==target || abs(targetPitch-pitch)+abs(targetYaw-yaw)>.01) schedule();
    }
    function schedule() {
        if (!frame && visible && !removed && !document.hidden) frame=requestAnimationFrame(update);
    }
    function spread(amount,instant=false) {
        fromPhase=phase;
        startTime=instant ? -1000 : performance.now();
        slider.value=amount;
        controls();
        schedule();
    }
    function reset() {
        targetYaw=49; targetPitch=-8;
        select(2);
        spread(4);
    }
    function sync() {
        cancelAnimationFrame(frame);
        frame=0;
        schedule();
    }
    slider.oninput=()=>spread(slider.value,true);
    toggle.onclick=()=>spread(Number(slider.value)<2?4:0);
    query('.arch-reset').onclick=reset;
    view.onpointerdown=e=>{
        if (drag || e.button) return;
        const layer=e.target.closest('.arch-layer');
        drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId,layer,moved:false};
        view.setPointerCapture(e.pointerId);
    };
    view.onpointermove=e=>{
        if (!drag || drag.id!==e.pointerId) return;
        const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
        if (!drag.moved && abs(dx)+abs(dy)<4) return;
        drag.moved=true;
        targetYaw=drag.yaw+dx*200/width;
        targetPitch=clamp(drag.pitch-dy*84/height,-52,52);
        schedule();
    };
    view.onpointerup=e=>{
        if (!drag || drag.id!==e.pointerId) return;
        if (!drag.moved && drag.layer) select(Number(drag.layer.dataset.index));
        drag=null;
    };
    view.onlostpointercapture=()=>{drag=null;};
    view.onkeydown=e=>{
        switch(e.key) {
            case 'ArrowLeft': targetYaw-=10; break;
            case 'ArrowRight': targetYaw+=10; break;
            case 'ArrowUp': targetPitch=min(52,targetPitch+7); break;
            case 'ArrowDown': targetPitch=max(-52,targetPitch-7); break;
            case 'Home': reset(); break;
            default: return;
        }
        e.preventDefault();
        schedule();
    };
    select(active);
    controls();
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    observer.observe(view);
    const ro=new ResizeObserver(resize);
    ro.observe(view);
    document.addEventListener('visibilitychange',sync);
    reduce.addEventListener('change',sync);

    const source=new Image();
    source.onload=()=>{
        if (removed) return;
        try { textures(source); }
        catch (error) {
            // A file:// preview may not allow pixel reads of the image.
            maps[0].width=size;
            textures(null);
        }
        if (!reduce.matches && !drag && Number(slider.value)===4 && visible) {
            phase=.65;
            spread(4);
        }
        render();
    };
    source.onerror=()=>{ if (!removed) textures(null); };
    source.src='assets/themes/archify.webp';
    return function cleanup() {
        removed=true;
        source.onload=source.onerror=null;
        cancelAnimationFrame(frame);
        observer.disconnect();
        ro.disconnect();
        reduce.removeEventListener('change',sync);
        document.removeEventListener('visibilitychange',sync);
        if (zoom.open) zoom.close();
        host.replaceChildren();
    };
};
