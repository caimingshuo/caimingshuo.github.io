// A perspective road, palms, lane lights and a faceted coupe. The skyline is
// painted once per resize. Only objects within the camera frustum move.
window.HomepageScrollworld=function(host){
    'use strict';
    host.innerHTML=`<canvas tabindex="0" aria-label="Sunset highway. Collect five blue diamonds. Drag to steer or use left and right arrows. Space starts and pauses the drive. Home resets the scene."></canvas>
      <div class="drive-controls">
        <button type="button" aria-label="Steer left"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
        <button type="button" aria-label="Drive" aria-pressed="false">Drive</button>
        <button type="button" aria-label="Steer right"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>
        <button type="button" aria-label="Restart drive">↺</button>
      </div><output class="drive-score" aria-label="Diamonds collected">0 / 5</output>`;
    const canvas=host.querySelector('canvas'),ctx=canvas.getContext('2d');
    const sky=document.createElement('canvas'),bg=sky.getContext('2d');
    if(!ctx||!bg){host.remove();return}
    const {PI,sin,cos,min,max,abs,exp}=Math;
    const [left,drive,right,restart]=host.querySelectorAll('button');
    const abort=new AbortController(),opts={signal:abort.signal};
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const compact=matchMedia('(max-width:860px)');
    let w,h,dpr,horizon,vanish,focal,frame=0,last=0;
    let route=0,steer=0,target=0,progress=0,playing=false,visible=true,pointer;
    let intro=reduced.matches||navigator.connection?.saveData?0:1;
    const clamp=x=>max(-1,min(1,x));
    const tau=PI*2;
    function gradient(c,y0,y1,stops){
        const g=c.createLinearGradient(0,y0,0,y1);
        for(const [at,color] of stops)g.addColorStop(at,color);
        return g;
    }
    function poly(c,points,color,edge,line=1){
        c.beginPath();
        for(let i=0;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);
        c.closePath();c.fillStyle=color;c.fill();
        if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
    }
    function line(c,p,q,tint,width){
        c.strokeStyle=tint;c.lineWidth=width;
        c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke();
    }
    function glow(c,x,y,rx,ry,color){
        c.save();c.translate(x,y);c.scale(rx,ry);
        const g=c.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,color);g.addColorStop(1,'transparent');
        c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    function skyline(){
        // Stable silhouettes and individual windows across frames and resizes.
        let seed=1187;
        function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
        const small=compact.matches,unit=min(h,w*.76);
        const sx=vanish,sy=horizon-unit*.19,r=unit*.17;
        bg.fillStyle=gradient(bg,0,horizon,[[0,'#100d34'],[.26,'#42134e'],[.51,'#913569'],[.76,'#dc556d'],[.94,'#ffa672'],[1,'#ffd095']]);
        bg.fillRect(0,0,w,horizon+2);
        glow(bg,sx,sy,unit*.68,unit*.41,'#ff736dcb');
        for(let i=0;i<w*.35;i++){
            const x=random()*w,y=random()*horizon*.79,sz=random()**4*1.4+.4;
            bg.fillStyle='rgba(255,238,202,'+(.1+random()*.8)+')';bg.fillRect(x,y,sz,sz);
            if(i%22===0) {
                glow(bg,x,y,7,7,'#ffecd6ad');
                line(bg,[x,y-4],[x,y+4],'#ffe4db',.7);line(bg,[x-4,y],[x+4,y],'#ffddd8',.7);
            }
        }
        glow(bg,sx,sy,r*1.7,r*1.7,'#ffb844');
        bg.save();bg.beginPath();bg.arc(sx,sy,r,0,tau);bg.clip();
        bg.fillStyle=gradient(bg,sy-r,sy+r,[[0,'#fff9b4'],[.25,'#ffe682'],[.53,'#ffad52'],[.83,'#ff6266'],[1,'#f8378d']]);
        bg.fillRect(sx-r,sy-r,2*r,r*.83);
        for(let i=0;i<10;i++){
            bg.fillRect(sx-r,sy-r*.15+i*r*.119,2*r,r*(.109-.008*i));
        }
        bg.restore();
        // Horizontal cloud filaments catch the top edge of the sun.
        for(let i=0;i<58;i++){
            const x=random()*w,y=horizon*(.35+.64*random());
            const width=unit*(.05+.27*random()),dy=unit*.004*random();
            poly(bg,[[x,y],[x+width*.37,y-dy],[x+width,y],[x+width*.74,y+dy]],i%3?'#ffd89825':'#72457542');
        }
        for(let j=0;j<3;j++){
            const ridge=[[0,horizon+1]];
            for(let x=0;x<w+unit*.05;x+=unit*.023){
                const u=(x-sx)/unit;
                const height=(.065+.045*cos(u*21+1.6*j)+.021*sin(u*54+j)+random()*.04)*min(1.7,.29+abs(u)*2.7);
                ridge.push([x,horizon-unit*height*(1-j*.18)]);
            }
            ridge.push([w+20,horizon+1]);
            poly(bg,ridge,['#ab3d70','#70245c','#371948'][j]);
        }
        // Windows and the second facade give each tower a small depth cue.
        for(let level=0;level<3;level++){
            for(let x=-unit*.04;x<w;){
                const distance=min(1,abs(x-sx)/(unit*.31));
                const bw=unit*(.008+random()*.022)*(1+.42*level);
                const bh=unit*(.027+distance*(.055+random()**3*.21))*(.75+.13*level);
                const y=horizon-bh;
                const wall=['#702554','#451b4d','#251338'][level];
                bg.fillStyle=wall;
                bg.fillRect(x,y,bw,bh+1);
                if(random()>.63)bg.fillRect(x+bw*.25,y-unit*.012,bw*.48,unit*.015);
                if(random()>.81){
                    const mast=unit*(.02+random()*.047);
                    bg.fillRect(x+bw*.5,y-mast,1.2,mast);
                    glow(bg,x+bw*.5,y-mast,5,5,'#ff4874');
                    bg.fillStyle='#ffb7ac';bg.fillRect(x+bw*.5,y-mast,1.6,1.6);
                }
                const face=x<sx?x+bw*.77:x;
                bg.fillStyle=level===2?'#532057':'#cb428251';bg.fillRect(face,y,bw*.23,bh);
                if(level>0){
                    const grid=max(3,unit*.0073);
                    for(let u=2;u<bw-1;u+=grid)for(let v=4;v<bh;v+=grid*1.16){
                        if(random()>.66){
                            bg.fillStyle=['#f79e729e','#e8568cca','#78b4e889'][Math.floor(random()*3)];
                            bg.fillRect(x+u,y+v,grid*.47,grid*.29);
                        }
                    }
                }
                x+=bw+random()*unit*.003;
            }
        }
        bg.fillStyle=gradient(bg,horizon,h,[[0,'#aa477e'],[.06,'#582157'],[.23,'#381747'],[1,'#110d28']]);
        bg.fillRect(0,horizon,w,h-horizon);
        glow(bg,sx,horizon,unit*.61,unit*.084,'#ffae68c4');
        if(!small){
            const edge=bg.createLinearGradient(w*.81,0,w,0);
            edge.addColorStop(0,'transparent');edge.addColorStop(1,'#190d33a1');
            bg.fillStyle=edge;bg.fillRect(w*.81,0,w*.19,horizon);
        }
    }

    // Camera in road coordinates. Travel is measured in world units. A
    // bend moves the centerline, while the car moves relative to the lanes.
    const rear=6.2,eye=1.96;
    let bend=0,camera=0;
    function point(x,y,z){
        const k=focal/z;
        const curve=bend*(z-rear)*(z-rear)/(1+z*.06);
        return [vanish+(x+curve-camera)*k,horizon+(eye-y)*k];
    }
    function strip(side0,side1,z0,z1,y,tint){
        poly(ctx,[point(side0,y,z0),point(side1,y,z0),point(side1,y,z1),point(side0,y,z1)],tint);
    }
    function palm(x,z,dir){
        const [u,v]=point(x,0,z),scale=focal/z;
        if(u<-scale*2.5||u>w+scale*2.5)return;
        ctx.save();
        ctx.translate(u,v);ctx.scale(dir*scale,scale);
        ctx.fillStyle='#1e1035';
        ctx.beginPath();ctx.moveTo(-.1,0);ctx.quadraticCurveTo(.09,-2,-.25,-4.27);ctx.lineTo(-.14,-4.27);
        ctx.quadraticCurveTo(.22,-2,.11,0);ctx.fill();
        ctx.translate(-.2,-4.23);
        for(let i=0;i<10;i++){
            ctx.save();
            ctx.scale(i%2===0?1:-1,1);
            const len=.95+.91*sin(.2+i*1.28)**2;
            ctx.rotate((i/10-.58)*2.51);
            ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.56,-.91,len,.27);
            for(let j=11;j>=1;j--){
                const f=j/12;
                const y=-1.23*f*(1-f)+.25*f*f;
                ctx.lineTo(f*len,y+.1);ctx.lineTo((f-.023)*len,y-.025);
            }
            ctx.closePath();ctx.fill();ctx.restore();
        }
        ctx.restore();
    }
    function road(){
        const near=1.45,far=164;
        // The wire grid continues the vanishing point of the page backdrop.
        for(let x=-72;x<=72;x+=3.2)line(ctx,point(x,0,near),point(x,0,far),'#f567ae4f',.86);
        for(let n=0;n<24;n++){
            const z=near+(n+1)*4-route%4;
            line(ctx,point(-180,0,z),point(180,0,z),'#eb6abb59',1);
        }
        const ground=gradient(ctx,horizon,h,[[0,'#a94473'],[.05,'#66305f'],[.23,'#341944'],[.61,'#241437'],[1,'#170e2e']]);
        const segments=38;
        for(let i=segments-1;i>=0;i--){
            const z0=near+(far-near)*(i/segments)**2,z1=near+(far-near)*((i+1)/segments)**2;
            strip(-3.96,3.96,z0,z1+.06,0,ground);
        }
        for(let i=segments-1;i>=0;i--){
            const z0=near+(far-near)*(i/segments)**2,z1=near+(far-near)*((i+1)/segments)**2;
            for(const dir of [-1,1]){
                strip(dir*3.6,dir*3.68,z0,z1+.08,.006,'#ffc191');
                strip(dir*3.94,dir*4.07,z0,z1+.08,.017,dir<0?'#ff649b':'#7fcffd');
                strip(dir*3.87,dir*4.3,z0,z1+.09,0,'#fb599359');
                strip(dir*3.98,dir*4.13,z0,z1+.12,.17,'#e871a2');
            }
        }
        glow(ctx,vanish,horizon+21,focal*.26,85,'#ff818761');
        for(let i=20;i>=0;i--){
            const z=near+6.7*(i+1)-route%6.7;
            for(const dir of [-1,1]){
                strip(dir*1.24,dir*1.31,z,z+2.6,.01,'#ffeac7d7');
                strip(dir*4,dir*4.14,z,z+3.1,.172,'#ffe7ac');
                const v=point(dir*4.08,0,z),u=point(dir*4.08,.35,z),k=focal/z;
                line(ctx,v,u,'#311135',max(1,.053*k));
                line(ctx,u,point(dir*4.08,.45,z),'#ffecbe',max(1,.045*k));
                glow(ctx,...u,k*.12,k*.12,'#ff6f8bc4');
            }
        }
        for(let i=4;i>=0;i--){
            const z=8+(i+1)*21-route%21;
            for(const dir of [-1,1])palm(5.65*dir,z+dir*3.8,dir);
        }
        for(let i=6;i>=0;i--){
            const z=6.6+(i+1)*13.4-(route+6.8)%13.4;
            for(const dir of [-1,1]){
                const k=focal/z;
                const u=point(dir*4.55,0,z),v=point(dir*4.55,2.91,z),q=point(dir*4.08,3.15,z);
                if(u[0]<-k||u[0]>w+k)continue;
                line(ctx,u,v,'#281035',.055*k);
                line(ctx,v,q,'#30163e',.053*k);
                const bulb=point(dir*3.69,3.15,z);
                line(ctx,q,bulb,'#ffefb6',.046*k);
                glow(ctx,...bulb,.4*k,.24*k,'#ff947fc9');
                glow(ctx,...q,.27*k,.1*k,'#ffe197');
            }
        }
    }
    // A spinning octahedron sits in the next lane. Its facets and its road
    // reflection use the same perspective projection as the wheels.
    const score=host.querySelector('output');
    let collected=0,gate=0,flash=0;
    function diamonds(){
        if(collected===5)return;
        const lanes=[-1,1,0,1,-1,0];
        const z=24+gate*34-progress, x=lanes[gate%lanes.length]*1.65;
        if(z<rear+2.7){
            gate++;
            if(abs(steer*1.52-x)<.94){
                collected++;flash=1;
                score.textContent=collected===5?'5 / 5  ★':collected+' / 5';
            }
            return;
        }
        const k=focal/z,level=.98+.105*sin(progress*.35);
        const top=point(x,level+.63,z),base=point(x,level-.63,z);
        glow(ctx,...point(x,level,z),1.43*k,1.43*k,'#42eeffbd');
        glow(ctx,...point(x,.01,z),1.12*k,.22*k,'#42eeffbc');
        const ring=[];
        for(let i=0;i<4;i++){
            const a=progress*.14+i*PI*.5+.39;
            ring.push([point(x+.56*cos(a),level,z+.56*sin(a)),sin(a)]);
        }
        for(let i=0;i<4;i++){
            const [a,d]=ring[i],[b,e]=ring[(i+1)%4];
            if(d+e>0)continue;
            poly(ctx,[a,top,b],d<e?'#41e1ff':'#ebfffe','#faffff',1);
            poly(ctx,[a,base,b],d<e?'#007cdb':'#13ceff','#c7f9ff',1);
        }
    }
    function trails(){
        if(!flash)return;
        const k=focal/rear;
        for(let i=0;i<20;i++){
            const a=i*2.4,r=(1-flash)*1.8+.9;
            const part=t=>point(1.52*steer+cos(a)*t,.74+sin(a)*t*.56,rear);
            line(ctx,part(r),part(r+.32),'rgba(135,255,251,'+flash+')',k*.023);
        }
    }
    function coupe(){
        const k=focal/rear,angle=.145*(target-steer)+.086*steer;
        const x=1.52*steer;
        const car=(u,v,z=0)=>point(x+u*cos(angle)+z*sin(angle),v,rear+z*cos(angle)-u*sin(angle));
        const face=(coords,color,edge,thickness=.009)=>poly(ctx,coords.map(p=>car(...p)),color,edge,k*thickness);
        const bar=(a,b,color,t)=>line(ctx,car(...a),car(...b),color,k*t);
        const [cx,cy]=car(0,0);
        glow(ctx,cx,cy,k*1.82,k*.55,'#ff238288');
        glow(ctx,cx,cy-k*.05,k*1.53,k*.24,'#100721');
        const shadow=gradient(ctx,cy,cy+k*1.25,[[0,'#ff304f88'],[1,'#f9185d00']]);
        const paint=gradient(ctx,cy-.78*k,cy-.1*k,[[0,'#fc7672'],[.28,'#ec3053'],[.77,'#9c153e'],[1,'#581c47']]);
        for(const d of [-1,1]){
            face([[.29*d,.02,0],[1.05*d,.02,0],[1.04*d,.02,-2.8],[.3*d,.02,-2.8]],shadow);
            // Rear tires, flared arches, side skirts and mirror stalks.
            face([[.75*d,.03,-.06],[1.04*d,.03,-.06],[1.04*d,.43,-.08],[.75*d,.45,-.06]],'#110b22');
            face([[1.01*d,.09,0],[1.1*d,.51,0],[1.04*d,.64,2.64],[.92*d,.13,3.21]],'#c63a61','#fe865d');
            bar([.75*d,.79,1.4],[1.18*d,.86,1.8],'#241032',.068);
            bar([.75*d,.804,1.4],[1.18*d,.874,1.8],'#ff846d',.026);
            face([[1.08*d,.79,1.7],[1.28*d,.8,1.74],[1.25*d,.92,1.73],[1.06*d,.91,1.72]],'#ed4e66','#ffe49e');
        }
        // Roof and solar louvers, rendered in the same camera as the road.
        face([[-.74,1.1,1.27],[-.63,1.12,2.14],[.63,1.12,2.14],[.74,1.1,1.27]],'#eb626c','#ffddb1');
        face([[-1.04,.67,.2],[-.72,1.11,1.29],[.72,1.11,1.29],[1.04,.67,.2]],'#ff6a65','#ffbb7e');
        face([[-.89,.704,.29],[-.63,1.06,1.29],[.63,1.06,1.29],[.89,.704,.29]],'#21133e','#ffaf7f');
        for(let i=1;i<8;i++){
            const p=i/8,u=.89-.26*p,v=.704+.356*p,z=.29+p;
            bar([-u,v,z],[u,v,z],i<4?'#744377':'#ad638d',.017);
        }
        face([[-1.05,.66,.2],[1.05,.66,.2],[1.08,.58,-.08],[-1.08,.58,-.08]],'#f64662','#ffae72');
        face([[-1.08,.61,-.08],[1.08,.61,-.08],[.99,.13,-.04],[-.99,.13,-.04]],paint,'#fb425d');
        face([[-1.03,.566,-.09],[1.03,.566,-.09],[.976,.337,-.09],[-.976,.337,-.09]],'#310e2d');
        face([[-.985,.311,-.06],[.985,.311,-.06],[.87,.099,-.04],[-.87,.099,-.04]],'#25112d','#ec4272');
        // Lip spoiler.
        bar([-.84,.62,.02],[-.84,.73,.02],'#6c1c44',.05);
        bar([.84,.62,.02],[.84,.73,.02],'#6c1c44',.05);
        face([[-1.11,.735,-.04],[1.11,.735,-.04],[1.085,.69,-.05],[-1.085,.69,-.05]],'#ba204d','#ffb681');
        for(const d of [-1,1]){
            for(let i=0;i<3;i++){
                const start=.31+.232*i;
                bar([start*d,.464,-.1],[(start+.19)*d,.464,-.1],'#f43945',.138);
                bar([start*d,.479,-.11],[(start+.19)*d,.479,-.11],'#ffdfb0',.056);
            }
            glow(ctx,...car(.69*d,.48,-.16),.64*k,.22*k,'#ff435b95');
            face([[.22*d,.562,-.102],[.25*d,.562,-.102],[.25*d,.37,-.102],[.22*d,.37,-.102]],'#ab1d48');
            for(let i=0;i<3;i++)bar([(.295+i*.066)*d,.154,-.118],[(.33+i*.066)*d,.236,-.118],'#af4163',.014);
            bar([.64*d,.18,-.08],[.81*d,.18,-.08],'#fff0b8',.061);
            bar([.652*d,.18,-.091],[.801*d,.18,-.091],'#120e2e',.04);
        }
        face([[-.18,.24,-.12],[.18,.24,-.12],[.18,.39,-.12],[-.18,.39,-.12]],'#ffe5b7');
        ctx.font='bold '+max(5,k*.104)+'px monospace';ctx.textAlign='center';ctx.fillStyle='#3b143e';
        ctx.fillText('MC',...car(0,.274,-.122));
    }
    function schedule(){
        if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(render);
    }
    function render(now){
        frame=0;
        if(!visible||document.hidden||!w)return;
        if(playing&&!pointer&&now-last<30){schedule();return}
        const dt=min(54,now-last);last=now;
        if(playing)progress+=dt*.014;
        intro=max(0,intro-dt*.0008);
        steer+=(target-steer)*(reduced.matches?1:1-exp(-dt/130));
        if(abs(target-steer)<.001)steer=target;
        route=progress+(reduced.matches?0:window.scrollY*.024)-8*intro*intro+8;
        camera=steer*.82;
        bend=.0023*sin(route*.036);
        ctx.drawImage(sky,0,0,w,h);
        road();diamonds();coupe();trails();
        flash=reduced.matches?0:max(0,flash-dt*.002);
        if(flash)schedule();
        if(playing||steer!==target||intro>0)schedule();
    }
    function resize(){
        w=canvas.clientWidth;h=canvas.clientHeight;
        if(!w||!h)return;
        dpr=min(2,devicePixelRatio,2100/w);
        canvas.width=sky.width=Math.round(w*dpr);canvas.height=sky.height=Math.round(h*dpr);
        ctx.setTransform(dpr,0,0,dpr,0,0);bg.setTransform(dpr,0,0,dpr,0,0);
        vanish=w*.5;
        horizon=h*(compact.matches?.448:.49);
        focal=min(h*.92,w*.88);
        skyline();schedule();
    }
    function play(value){
        playing=value;intro=0;
        drive.setAttribute('aria-pressed',String(value));
        drive.setAttribute('aria-label',value?'Pause drive':'Drive');
        drive.textContent=value?'Pause':'Drive';schedule();
    }
    function move(dir){
        intro=0;target=clamp(target+dir*.5);schedule();
    }
    function reset(){
        progress=gate=collected=flash=0;
        score.textContent='0 / 5';target=0;play(false);
    }
    restart.addEventListener('click',reset,opts);
    drive.addEventListener('click',()=>play(!playing),opts);
    left.addEventListener('click',()=>move(-1),opts);
    right.addEventListener('click',()=>move(1),opts);
    canvas.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return;
        canvas.setPointerCapture(e.pointerId);
        pointer={id:e.pointerId,x:e.clientX,start:target};
    },opts);
    canvas.addEventListener('pointermove',e=>{
        if(!pointer||pointer.id!==e.pointerId)return;
        target=clamp(pointer.start+(e.clientX-pointer.x)*5.1/w);schedule();
    },opts);
    canvas.addEventListener('lostpointercapture',()=>{pointer=null},opts);
    host.addEventListener('keydown',e=>{
        if(e.key==='ArrowLeft')move(-1);
        else if(e.key==='ArrowRight')move(1);
        else if(e.key==='Home')reset();
        else if(e.target===canvas&&(e.key===' '||e.key==='Enter'))play(!playing);
        else return;
        // Keep the site's up/down scene navigation, intercept driving keys only.
        e.preventDefault();e.stopPropagation();
    },opts);
    document.addEventListener('visibilitychange',schedule,opts);
    window.addEventListener('scroll',()=>{if(!reduced.matches)schedule()},{passive:true,signal:opts.signal});
    reduced.addEventListener('change',()=>play(false),opts);
    const size=new ResizeObserver(resize),view=new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()});
    size.observe(canvas);view.observe(canvas);resize();
    return ()=>{abort.abort();cancelAnimationFrame(frame);size.disconnect();view.disconnect()};
};
