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
            <span class="arch-legend"><i aria-hidden="true"></i>Prism gallery</span>
            <span class="arch-tip">↔ Drag to browse</span>
            <div class="arch-actions">
                <label>Spread <input type="range" min="0" max="4" value="4" step=".1" aria-label="Separate the image layers"></label>
                <button type="button" class="arch-toggle">Stack</button>
                <button type="button" class="arch-reset">↺ Reset</button>
            </div>
        </div>
        <div class="arch-view" role="group" tabindex="0"
             aria-label="Five image layers. Drag or use arrow keys to browse and tilt. Enter to enlarge. Home resets the view.">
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
            <label class="arch-compare">
                <span>Input</span><input aria-label="Compare the original with the selected print" type="range" min="0" max="100" value="50"><span></span>
            </label>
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
    let active = 0, drag, phase = 4, startTime = 0, fromPhase = 4;
    let yaw = 0, pitch = -4, targetYaw = yaw, targetPitch = pitch;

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
        const reflection = document.createElement('canvas');
        reflection.width = reflection.height = 320;
        reflection.className = 'arch-mirror';
        layer.append(reflection);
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
        plates.forEach((layer,i)=>layer.lastChild.getContext('2d').drawImage(maps[i],0,0,320,320));
        if (zoom.open) showZoom();
    }

    // Five easels follow a curved track. Recycle the farthest panel behind
    // the outer wings as the visitor moves through the collection.
    function render() {
        if (!width || !height) return;
        const size = min(height*.77,width*.61), span = phase/4;
        const step = min(1.04, width / size * .268 + .08);
        const fade = width/size < 2.6;
        const shift = width*.5;
        ctx.clearRect(0,0,width,height);
        const ground = height*.87;
        const colour = stages[active][1];
        const glow=ctx.createRadialGradient(shift,ground,0,shift,ground,width*.62);
        glow.addColorStop(0,colour+'64');
        glow.addColorStop(1,colour+'00');
        ctx.fillStyle=glow;
        ctx.fillRect(0,0,width,height);
        // Perspective ticks on the turntable below the photographs.
        for(let i=0;i<4;i++) {
            ctx.beginPath();
            ctx.ellipse(shift,ground,size*(1.38+i*.42),size*(.095+i*.032),0,0,2*PI);
            ctx.strokeStyle=i===1?colour+'8e':colour+'33';
            ctx.lineWidth=.83;ctx.stroke();
        }
        for(let i=0;i<122;i++){
            const t=i*2*PI/122, r=i%4 ? .044 : .12;
            ctx.beginPath();
            ctx.moveTo(shift+1.8*size*cos(t),ground+.127*size*sin(t));
            ctx.lineTo(shift+(1.8+r)*size*cos(t),ground+(.127+r*.075)*size*sin(t));
            ctx.strokeStyle=colour+'8b';ctx.stroke();
        }
        for(let i=0;i<5;i++){
            const layer=plates[i];
            const d=i-yaw-5*Math.round((i-yaw)/5), f=abs(d);
            const pos=d*step*(1-.127*f)*span;
            const z=-size*f*(1.02*span+.066);
            const angle=-(d<0?-1:1)*(55-8*f)*min(1,f)*span;
            layer.style.width=layer.style.height=size+'px';
            layer.style.margin=-size/2+'px';
            layer.style.setProperty('--thickness',max(2,size*.022)+'px');
            layer.style.zIndex=200-Math.round(f*40);
            layer.style.opacity=clamp((2.5-f)*2)*(fade ? 1-.15*f:1);
            layer.style.transform='perspective('+(4*size)+'px) translate3d('+(size*pos)+'px,'+
                (size*(.048*f*span-.035))+'px,'+z+'px) rotateY('+angle+'deg) rotateX('+pitch+'deg)';
        }
    }
    function resize() {
        width=view.clientWidth; height=view.clientHeight;
        const ratio=min(devicePixelRatio,2);
        rays.width=width*ratio; rays.height=height*ratio;
        ctx.setTransform(ratio,0,0,ratio,0,0);
        render();
    }
    function select(index) {
        const i=(index%5+5)%5;
        targetYaw=i+5*Math.round((yaw-i)/5);
        active=i;
        host.style.setProperty('--spot',stages[i][1]);
        buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
        status.textContent=stages[i][2];
        schedule();
    }
    const compare=query('.arch-compare input');
    function paintSplit(){
        const preview=zoom.querySelector('canvas').getContext('2d');
        const position=Math.round(size*compare.valueAsNumber/100);
        preview.drawImage(maps[active],0,0);
        if(!active)return;
        if(position){
            preview.drawImage(maps[0],0,0,position,size,0,0,position,size);
            if(position<size){
                preview.fillStyle='#ffffff';preview.fillRect(position-1,0,2,size);
                preview.fillStyle='#070d22';preview.fillRect(position+1,0,1,size);
            }
        }
        compare.setAttribute('aria-valuetext',compare.value+'% original');
    }
    compare.oninput=paintSplit;
    function showZoom() {
        const image=zoom.querySelector('canvas');
        image.width=image.height=size;
        image.setAttribute('aria-label',stages[active][0]+' layer');
        compare.parentElement.hidden=active===0;
        compare.nextElementSibling.textContent=stages[active][0];
        compare.value=50;
        paintSplit();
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
        targetPitch=-4;
        select(0);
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
        targetYaw=drag.yaw-dx*max(3.2,width/height*1.85)/width;
        targetPitch=clamp(drag.pitch-dy*64/height,-28,28);
        schedule();
    };
    view.onpointerup=e=>{
        if (!drag || drag.id!==e.pointerId) return;
        if(!drag.moved && drag.layer) {
            const i=Number(drag.layer.dataset.index);
            if(i===active)showZoom();else select(i);
        }else if(drag.moved) {
            const delta=targetYaw-drag.yaw;
            select(Math.round(drag.yaw)+Math.sign(delta)*(abs(delta)>.17?max(1,Math.round(abs(delta))):0));
        }
        drag=null;
    };
    view.onlostpointercapture=()=>{if(drag)select(Math.round(targetYaw));drag=null;};
    view.onkeydown=e=>{
        switch(e.key) {
            case 'ArrowLeft': select(active-1); break;
            case 'ArrowRight': select(active+1); break;
            case 'ArrowUp': targetPitch=min(28,targetPitch+7); break;
            case 'ArrowDown': targetPitch=max(-28,targetPitch-7); break;
            case 'Enter': showZoom(); break;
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
