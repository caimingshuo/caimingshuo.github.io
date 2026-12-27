/* Worlds. Small camera-space models, a depth-sorted canvas renderer, and
   a painted sky for each view. Positions are [east, up, toward viewer]. */
window.HomepageWorlds = function (host, spec) {
    'use strict';
    const name = spec.id.slice(6);
    const canvas = document.createElement('canvas');
    const c = canvas.getContext('2d');
    if (!c) return;
    canvas.tabIndex = 0;
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',spec.note + '. Drag or use arrow keys to change the view. Press Home to reset.');
    const button = document.createElement('button');
    button.type = 'button';
    // Dragging or the arrow keys orbit a scene. A deliberate tap changes a
    // different physical parameter in each world. The return trip is reversible.
    const actions = {
        alpine: ['Ride down','Ascend'], marina: ['Night watch','Sunset'],
        tokyo: ['Neon rain','Clear sky'], atelier: ['Unbuild','Reassemble'],
        dunes: ['Eclipse','Sunlight'], boreal: ['Solar flare','Quiet sky'],
        sakura: ['Petal shower','Gentle breeze'], orbit: ['Warp','Cruise'],
        volcano: ['Erupt','Cool down'], fjord: ['Dive','Surface'],
        windmill: ['Tailwind','Breeze'], vault: ['Walk in','Walk back'],
        galaxy: ['Unwind','Rewind'], parade: ['Take flight','Descend'],
        redwood: ['Fireflies','Daylight'], delta: ['High tide','Low tide'],
        circuit: ['Turbo','Coast'], fort: ['Lift towers','Lower towers'],
        abyss: ['Dive','Surface'], tundra: ['Next signal','Next signal']
    };
    const effect=document.createElement('button');
    const instrument=['tundra','orbit','abyss'].includes(name);
    let channel=0,receiver=0,signal=0,trim=.74;
    const signals=['Lyra','Cassiopeia','Cygnus'];
    let meter,indicator;
    function tune(index) {
        channel=(index+signals.length)%signals.length;
        signal=[-.64,.09,.71][channel];
        if(reduce.matches) receiver=signal;
        host.querySelectorAll('[data-station]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===channel)));
    }

    effect.className='world-action';
    effect.type='button';
    let progress=0, active=false, phase=0;
    function setEffect(on) {
        active=on;
        if(name==='tundra')tune(on ? channel+1 : 0);
        if(name==='abyss'&&meter)meter.value=on?100:0;
        effect.textContent=actions[name][+active];
        canvas.setAttribute('aria-label',spec.note+'. Drag to look around, press Enter to '+effect.textContent.toLowerCase()+', or Home to reset.');
        if (reduce.matches) {progress=+active; draw();}
        else if (!frame && visible && !document.hidden) frame=requestAnimationFrame(animate);
    }
    const trigger=()=>setEffect(name==='tundra'||!active);
    effect.onclick=trigger;
    effect.textContent=actions[name][0];
    canvas.setAttribute('role','button');
    canvas.setAttribute('aria-keyshortcuts','Enter Space ArrowLeft ArrowRight ArrowUp ArrowDown Home');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const {PI,cos,sin,sqrt,min,max,floor,abs,exp,round,hypot} = Math;
    const tau=2*PI;
    let w,h,t=0,pan=0,lift=0,tx=0,ty=0,seed,unit,cx,cy,ca,sa,cp,sp;
    let visible=false,paused=false,frame=0,last=0,drag;
    const queue=[];
    const clamp=(v,a=0,b=1)=>max(a,min(b,v));
    const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const mix=(a,b,k)=>a+(b-a)*k;
    function tint(hex,n) {
        const x=parseInt(hex.slice(1),16);
        return 'rgb('+round((x>>16)*n)+','+round(((x>>8)&255)*n)+','+round((x&255)*n)+')';
    }
    function shade(a,b,v=phase) {
        const A=parseInt(a.slice(1),16), B=parseInt(b.slice(1),16);
        return '#'+[16,8,0].map(n=>round(mix((A>>n)&255,(B>>n)&255,v)).toString(16).padStart(2,'0')).join('');
    }
    function gradient(x0,y0,x1,y1,...colors) {
        const g=c.createLinearGradient(x0,y0,x1,y1);
        colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
        return g;
    }
    function sky(...colors) {
        c.fillStyle=gradient(0,0,0,h,...colors);
        c.fillRect(0,0,w,h);
    }
    function path(points) {
        c.beginPath();
        for (const p of points) c.lineTo(p[0],p[1]);
    }
    function poly(points,color,outline) {
        path(points); c.closePath(); c.fillStyle=color; c.fill();
        if (outline) { c.strokeStyle=outline; c.lineWidth=.55; c.stroke(); }
    }
    function stroke(points,color,width=1) {
        path(points); c.strokeStyle=color; c.lineWidth=width; c.stroke();
    }
    function oval(x,y,rx,ry,color,angle=0) {
        c.beginPath(); c.ellipse(x,y,rx,ry,angle,0,tau); c.fillStyle=color; c.fill();
    }
    function glow(x,y,r,color) {
        const g=c.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
        c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
    }
    function sun(x,y,r,color='#fff5cd',flare='#fff1968a') {
        glow(x,y,4*r,flare); glow(x,y,1.6*r,flare); oval(x,y,r,r,color);
    }
    function stars(count=400) {
        for (let i=0;i<count;i++) {
            const x=rand()*w,y=rand()*h,b=rand()**6;
            c.globalAlpha=.28+.7*rand();
            if (b>.96) glow(x,y,7,'#ffebbcbe');
            c.fillStyle=i%2?'#e2f8ff':'#fff2cb';
            c.fillRect(x,y,.55+b*1.3,.55+b*1.3);
        }
        c.globalAlpha=1;
    }
    function cloud(x,y,r,col) {
        for(let i=0;i<12;i++) {
            const dx=2*rand()-1;
            oval(x+dx*r,y+rand()*r*.09,r*(.24+rand()*.24),r*(.05+(1-abs(dx))*.22),col);
        }
    }
    function haze(n,y,span,r,color) {
        for(let i=0;i<n;i++) cloud((rand()*w+t*(2+i*.43))%(w+3*r)-1.5*r,h*(y+rand()*span),r*(.4+rand()),color);
    }
    function peaks(y,amplitude,col,n=32) {
        const p=[[-w,h]];
        for(let i=-3;i<=n+3;i++) p.push([w*(i/n+pan*.045),y-amplitude*(.4+.24*cos(i*1.42)+rand()*.55)]);
        p.push([w*2,h]); poly(p,col);
    }
    function water(y,far,near,highlight) {
        c.fillStyle=gradient(0,y,0,h,far,near); c.fillRect(0,y,w,h-y);
        for (let i=0;i<w*.68;i++) {
            const k=rand();
            c.fillStyle=highlight;
            c.fillRect(rand()*w+sin(t*.8+i)*9,mix(y,h,k),2+rand()*(7+46*k),.35+k*1.12);
        }
    }

    function view(height,width,pitch=0,turn=0,anchor=.5,range=.28) {
        unit=min(h/height,w/width);
        cx=w*.5; cy=h*anchor;
        ca=cos(turn+range*pan); sa=sin(turn+range*pan);
        cp=cos(pitch+lift*.115); sp=sin(pitch+lift*.115);
    }
    function project([x,y,z]) {
        const dx=x*ca-z*sa, dz=x*sa+z*ca;
        const d=dz*cp+y*sp;
        const scale=unit*29/max(4,29-d);
        return [cx+dx*scale,cy-(y*cp-dz*sp)*scale,d,scale];
    }
    function face(points,color,edge=true,bias=0) {
        const p=points.map(project);
        const z=p.reduce((sum,v)=>sum+v[2],0)/p.length;
        queue.push({p,z:z+bias,color,edge});
    }
    function wire(points,color,width=1,bias=0) {
        const p=points.map(project);
        queue.push({p,color,width,z:p.reduce((sum,v)=>sum+v[2],0)/p.length+bias});
    }
    function sphere(x,y,z,r,col,shine=false,bias=0) {
        const p=project([x,y,z]);
        queue.push({p,z:p[2]+bias,r:r*p[3],color:col,shine});
    }
    function paint() {
        queue.sort((a,b)=>a.z-b.z);
        for(const q of queue) {
            if (q.r) {
                const [x,y]=q.p, r=q.r;
                if (q.shine) {glow(x,y,r*4,q.color); oval(x,y,r,r,q.color);}
                else {
                    const g=c.createRadialGradient(x-r*.45,y-r*.48,0,x,y,r);
                    g.addColorStop(0,tint(q.color,1.4));
                    g.addColorStop(.52,q.color);
                    g.addColorStop(1,tint(q.color,.52));
                    oval(x,y,r,r,g);
                }
            } else if (q.width) stroke(q.p,q.color,q.width);
            else poly(q.p,q.color,q.edge?q.color:null);
        }
        queue.length=0;
    }
    function box(x,y,z,a,b,d,col) {
        const x1=x-a/2,x2=x+a/2,z1=z-d/2,z2=z+d/2,T=y+b;
        const p=[[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]];
        const top=p.map(([u,_,v])=>[u,T,v]);
        for(let i=0;i<4;i++) {
            const j=(i+1)%4;
            face([p[i],p[j],top[j],top[i]],tint(col,[.68,.72,1,.91][i]));
        }
        face(top,tint(col,1.17));
    }
    function cone(x,y,z,rb,rt,H,col,n=12,phase=0) {
        const ring=(r,v)=>Array.from({length:n},(_,i)=>[x+r*cos(i*tau/n+phase),v,z+r*sin(i*tau/n+phase)]);
        const base=ring(rb,y),top=ring(rt,y+H);
        for(let i=0;i<n;i++) {
            const j=(i+1)%n;
            face([base[i],base[j],top[j],top[i]],tint(col,.85-.25*cos((i+.5)*tau/n+phase)));
        }
        if (rt) face(top,tint(col,1.15));
    }
    function pine(x,y,z,u,col,snow) {
        box(x,y,z,.08*u,.7*u,.08*u,'#493932');
        for(let j=0;j<3;j++) {
            cone(x,y+(.25+j*.37)*u,z,(.51-j*.1)*u,0,.97*u,col,7);
            if (snow) cone(x,y+(.5+j*.37)*u,z,(.44-j*.09)*u,0,.78*u,'#e6f5fd',7);
        }
    }
    function cottage(x,y,z,s,col,roof) {
        box(x,y,z,1.6*s,s,1.2*s,col);
        const p=(a,b,d)=>[x+s*a,y+s*b,z+s*d];
        for(const k of [1,-1]) {
            face([p(-.8,1,.6*k),p(.8,1,.6*k),p(0,1.7,.6*k)],col);
            face([p(k*.98,.89,.8),p(k*.98,.89,-.8),p(0,1.75,-.8),p(0,1.75,.8)],tint(roof,k>0?.85:1.18));
            box(x+.43*s*k,y+.34*s,z+.61*s,.29*s,.37*s,.04*s,'#ffcb70');
        }
        box(x-.51*s,y+1.11*s,z-.15*s,.19*s,.64*s,.19*s,col);
    }

    /* Landscapes */
    function alpine() {
        sky('#bbdeef','#ebf7f9','#f8e6d8');
        haze(14,.37,.19,h*.23,'#ffffff73');
        peaks(h*.76,h*.27,'#8aaec8',24);
        view(10,11,.1,0,w<800?.831:.76,.12);
        for (const [x,z,H,r] of [[-9,-2,2.19,7],[8,-1,3.67,7.5],[-2,0,3.25,6],[.8,1,2.4,4]]) {
            // Each radial strip follows a different ridge, with snow on the high faces.
            let lastRing;
            for(let j=0;j<6;j++) {
                const ring=[];
                for(let i=0;i<22;i++) {
                    const u=j/5, a=i*tau/22, d=r*u*(.71+rand()*.5);
                    const y=H-u*(H+1.2)+(rand()-.5)*u*1.34;
                    ring.push([x+d*cos(a),y,z+d*sin(a)]);
                }
                if(lastRing) for(let i=0;i<22;i++) {
                    const k=(i+1)%22;
                    const light=cos((i+.5)*tau/22)<0;
                    for(const p of [[ring[i],ring[k],lastRing[k]],[ring[i],lastRing[i],lastRing[k]]]) {
                        const white=j<3||rand()<.13;
                        face(p,tint(white?(light?'#fffaf4':'#bdd8e8'):(light?'#618bab':'#285577'),.81+.35*rand()));
                    }
                }
                lastRing=ring;
            }
        }
        paint();
        peaks(h*1.14,h*.32,'#164060',34);
        const py=x=>.92-.38*x+.045*sin(x*PI);
        const x=.68+.14*sin(t*.34)+pan*.05-.43*phase;
        stroke([[0,h*.92],[w*.5,h*py(.5)],[w,h*.54]],'#153755',1.25);
        const v=.92-.38*x+.09*min(x,1-x);
        c.save(); c.translate(x*w,v*h); c.scale(1+.38*phase,1+.38*phase); c.rotate(.055*sin(t*1.3)+.14*sin(PI*phase));
        stroke([[0,0],[0,h*.053]],'#153755',3);
        c.fillStyle='#e5402d'; c.fillRect(-h*.06,h*.05,h*.12,h*.092);
        for (let j=0;j<3;j++) {c.fillStyle='#163454'; c.fillRect(h*(-.052+j*.036),h*.062,h*.03,h*.04);}
        c.restore();
    }
    function marina() {
        sky(shade('#d96a4d','#0a1038'),shade('#f9bf87','#1f385a'),shade('#fbe5ae','#9788ab'));
        c.globalAlpha=phase; stars(275); c.globalAlpha=1;
        sun(w*.68,h*(.38-phase*.19),h*(.098-.04*phase),shade('#fff5cd','#edfcff'));
        haze(10,.17,.24,h*.14,'#ffdeb078');
        peaks(h*.61,h*.13,shade('#aa6a5d','#404062'));
        water(.59*h,'#29667a','#102e49','#ffd2a851');
        view(10,7,.14,-.14,.66,.18);
        for(let i=0;i<85;i++) {
            const x=-3.4+rand()*4.7,z=rand()*3-1.5;
            const height=1.83-max(0,x+.4)*.95+rand()*.5;
            cone(x,-1.8,z,.64,.5,height,'#564149',5,i);
        }
        paint();
        cone(-.88,.18,0,.75,.44,2.96,'#fff2d4',16);
        for (const y of [.57,1.88]) cone(-.88,y,0,.83-y*.103,.76-y*.103,.58,'#db3e28',16);
        cone(-.88,3.12,0,.65,.65,.11,'#252941',16);
        cone(-.88,3.23,0,.38,.38,.55,'#fda842',10);
        cone(-.88,3.78,0,.57,0,.46,'#303d4e',16);
        cottage(-2.1,.38,.46,.6,'#fff0dc','#993927');
        paint();
        const p=project([-.88,3.48,0]);
        glow(p[0],p[1],h*(.084+.08*phase),'#fff9bf');
        if(phase>0) {
            c.globalAlpha=phase;
            poly([p,[w,h*(.14+.07*sin(t))],[w,h*(.27+.07*sin(t))]],gradient(p[0],0,w,0,'#fffcc2ef','#fffca527'));
            c.globalAlpha=1;
        }
        poly([p,[w,h*(.16+.07*sin(t))],[w,h*(.24+.07*sin(t))]],'#ffface64');
        const x=w*(.79+.08*cos(t*.31)),y=h*.71;
        poly([[x,y],[x,y-h*.12],[x-.07*h,y]],'#fff4ca');
        poly([[x+.006*h,y],[x+.006*h,y-.08*h],[x+.054*h,y]],'#f2824b');
        stroke([[x-h*.072,y+6],[x+h*.057,y+6]],'#352444',3);
    }
    function dunes() {
        sky(shade('#de8b54','#22153a'),shade('#ffdb93','#ba5960'),shade('#ffe8ab','#f67851'));
        c.globalAlpha=phase;stars(205);c.globalAlpha=1;
        sun(w*.73,h*.28,h*.18,'#fff2bf','#fff8c175');
        if(phase>0) oval(w*(1.32-.59*phase),h*.28,h*.172,h*.172,'#21152a');
        for(let j=0;j<4;j++) peaks(h*(.63+j*.058),h*.17,['#e89b5f','#cf7745','#ad5732','#9c4129'][j],13);
        view(8,14,.13,.12,.64);
        for(const [x,z,R] of [[-5,-1,2.52],[4,-2,2.19],[-.54,0,3.62]]) {
            for(let j=0;j<22;j++) cone(x,j*R/22,z,R*(1-j/22),R*(1-(j+1)/22),R/22,j%3?'#e79848':'#de9143',4,.36);
        }
        paint();
        for(let j=0;j<6;j++) {
            const curve=Array.from({length:99},(_,i)=>[i*w/98,h*(.69+j*.078+.075*sin(i*.076+j*2+pan*.34))]);
            poly([...curve,[w,h],[0,h]],['#f8b867','#f6a751','#cb7038','#ae4521','#81381c','#5c2f1e'][j]);
            stroke(curve,'#ffe3a35e',1.5);
        }
        for(let i=0;i<170;i++) {
            const x=((rand()+t*.06)%1)*w, y=h*(.66+rand()*.34);
            stroke([[x,y],[x+rand()*10,y-1]],'#fff2b874',1);
        }
    }
    function fjord() {
        sky('#91caee','#f5fdff','#d1eddc');
        haze(15,.12,.26,h*.25,'#ffffff95');
        peaks(h*.54,h*.33,'#7baac2');
        peaks(h*.59,h*.24,'#3e769c');
        water(h*(.5-.4*phase),'#268bb5','#073864','#7afcec62');
        view(8.5,14,.09-phase*.32,-.06-.17*phase,.54-.25*phase,.14);
        for(let i=0;i<21;i++) {
            const x=i===0?-1:(rand()-.5)*30,z=i===0?1:rand()*6-2,r=i===0?3.25:.22+rand()*1.16;
            const y=.09*sin(t*.97+x);
            const points=Array.from({length:12},(_,k)=>[x+r*cos(k*tau/12),y,z+r*.73*sin(k*tau/12)]);
            const rim=points.map(([a,b,d])=>[mix(x,a,.68+rand()*.26),y+r*(.38+rand()*.67),d]);
            for(let k=0;k<12;k++) {
                const n=(k+1)%12;
                face([points[k],points[n],rim[k]],tint('#7eeaff',.6+.5*rand()));
                face([points[n],rim[k],rim[n]],tint('#c5ffff',.66+.4*rand()));
                face([rim[k],rim[n],[x,y+r*.89,z]],'#f3ffff');
                face([points[k],points[n],[x,y-r*(.77+phase*.92),z]],shade('#45d9ea','#078aa6',phase*.48)+'b1',false);
            }
        }
        paint();
        if(phase) {
            c.globalAlpha=phase;
            c.fillStyle=gradient(0,0,0,h,'#0e497d20','#0069ac3f','#031644ca');
            c.fillRect(0,0,w,h);
            for(let i=0;i<42;i++){
                const r=1+rand()*3;
                oval(rand()*w,h*((rand()+1-t*.11%1)%1),r,r,'#a4f7ff7e');
            }
            c.globalAlpha=1;
        }
    }
    /* Star fields and perspective flight */
    function galaxy() {
        sky('#140d25','#090818','#030617');
        stars(800);
        view(14,14,.44+phase*.61+.11*sin(t*.31),-.55,.5,.94);
        c.globalCompositeOperation='lighter';
        c.save(); c.translate(w*.5,h*.5); c.rotate(-.42+pan*.37); c.scale(1,.56);
        glow(0,0,w*.5,'#803ccd4d'); glow(0,0,w*.22,'#ff9e8091');
        const palette=['#88b3ff','#c594ff','#fbdcfe','#ffac9e'];
        for(let i=0;i<4800;i++) {
            const r=rand()**(.8+.34*phase)*6.12, a=(i%3)*tau/3+r*(.79-1.45*phase)+t*.14+rand()*.36;
            const th=(rand()+rand()+rand()-1.5)*.96;
            const [x,y,z]=project([r*cos(a)+th,(rand()-.5)*(.92-.095*r),r*sin(a)+th]);
            const k=rand();
            const col=r<1.68?'#ffd8ad':palette[i%4];
            if(k>.981) glow(x-w*.5,(y-h*.5)*1.5,unit*.27,col+'99');
            c.globalAlpha=.18+k*.66;
            c.fillStyle=col;
            const s=.52+k*k*(1.16+.066*z);
            c.fillRect(x-w*.5,(y-h*.5)*1.5,s,s*1.56);
        }
        c.globalAlpha=1;
        glow(0,0,w*.15,'#ffd977'); glow(0,0,w*.078,'#fffcd6');
        c.restore();
        glow(w*.5,h*.5,w*.042,'#ffddb0');
        c.globalCompositeOperation='source-over';
    }
    // Project concentric shells of a twisting tube. A single longitudinal
    // curve is shared by the mirror strips, navigation lights and streamers.
    function orbit() {
        const bank=(trim-.5)*2.25,warp=phase;
        const short=w<680,scale=min(w/1.48,h*.86);
        const ox=w*.5,oy=h*(short?.45:.47);
        const cx=ox+pan*scale*.065,cy=oy+lift*scale*.075;
        const colorA=shade('#55faff','#ffd88b'),colorB=shade('#a78cff','#ff7d39');
        const bevel=shade('#ff5aee','#ff3337');
        const dark='#050619';
        sky(dark,'#121231',dark);
        const point=(v,u)=>{
            const k=1/(1+v),theta=u+bank*(1-k)*3.14+.24*sin(1.6*k+.12*t)+t*.05;
            const r=k*scale*1.57*(1+.055*cos(u*5+v*.53+t*.25));
            return [cx+r*(cos(theta)*(short?.88:1.36)+.26*pan+.11*sin(v*.61+t*.46)),
                cy+r*(sin(theta)+.25*lift+.1*cos(v*.41+t*.29))];
        };
        c.globalCompositeOperation='lighter';
        // Interleave seams and luminous strips to retain a sense of direction.
        const bands=70;
        for(let i=0;i<bands;i++) {
            const u=i*tau/bands;
            const col=i%9===0?bevel:i%5>1?colorA:colorB;
            const side=[],edge=[];
            for(let j=0;j<=27;j++) {
                const v=j*.28;
                side.push(point(v,u));edge.push(point(v,u+tau/bands*(i%4?.32:.94)));
            }
            poly(side.concat(edge.reverse()),col+(i%6?'09':'24'));
            stroke(side,col+(i%3?'37':'77'),i%9?.68:2.25);
        }
        function arc(v,a,len){
            const p=[],n=Math.ceil(len*18);
            for(let j=0;j<=n;j++)p.push(point(v,a+len*j/n));
            return p;
        }
        for(let j=0;j<24;j++){
            const dist=(j-(t*.91)%1)*.33;
            if(dist<.05)continue;
            const a=arc(dist,0,tau);
            stroke(a,colorB+'5a',.85);
            for(let k=0;k<7;k++){
                const col=(j+k)%7===0?bevel:(j+k)%2===0?colorA:colorB;
                const angular=k*tau/7+j*.47, part=arc(dist,angular,k%2?.33:.17);
                stroke(part,col+'38',23/(1+dist));
                stroke(part,col,(k%3?4.7:9.5)/(1+dist));
            }
        }
        for(let i=0;i<300;i++){
            const u=rand()*tau;
            const v=.25+(rand()*7-(t*.94)%7+7)%7;
            const len=rand()*(.41+warp*.9)+.06;
            const points=Array.from({length:6},(_,n)=>point(v+n*len/5,u));
            const col=i%21===0?bevel:i%2?colorA:colorB;
            const width=(rand()**3*6+.95)/(v+1);
            if(i%6===0)stroke(points,col+'36',width*6);
            stroke(points,col+'cc',width);
        }
        glow(ox,oy,scale*.77,colorB+'63');
        c.globalCompositeOperation='source-over';
        // A quiet cockpit aperture keeps the live byline legible at any yaw.
        c.save();c.translate(ox,oy);
        const rx=short?min(w*.47,252):min(w*.3,340),ry=short?113:127;
        c.scale(rx,ry);
        const lens=c.createRadialGradient(0,0,0,0,0,1.25);
        lens.addColorStop(0,'#080c22');lens.addColorStop(.63,'#07091f');
        lens.addColorStop(.81,'#07091fec');lens.addColorStop(1,'#07091f00');
        c.fillStyle=lens;c.fillRect(-1.3,-1.3,2.6,2.6);c.restore();
        if(!short){
            c.lineWidth=1.3;c.strokeStyle=colorA+'94';
            for(let j=0;j<2;j++){
                c.beginPath();c.ellipse(ox,oy,rx,ry,0,j*PI-.46,j*PI+.46);c.stroke();
            }
        }
        for(let i=0;i<96;i++){
            const x=w*(i+.5)/96;
            const h0=i%8?3:11;
            stroke([[x,0],[x,h0]],i%8?'#e0f2ff77':colorA,1.4);
        }
        const value=round(trim*100)+'%';
        if(indicator.textContent!==value)indicator.textContent=value;
    }

    function circuit() {
        sky('#14082c','#451660','#ff5e78','#100831');
        stars(330);
        const cx=w*(.5+.162*pan), horizon=h*(.66+lift*.056);
        const R=min(w*.22,h*(w<=800?.123:.15));
        c.save(); c.beginPath(); c.arc(cx,horizon-R*.51,R,0,tau); c.clip();
        c.fillStyle=gradient(0,horizon-R*1.51,0,horizon,'#ffed8d','#ff9744','#ff1d80');
        for(let j=0;j<18;j++) c.fillRect(cx-R,horizon-R*1.51+j*R*.092,R*2,R*(.104-.003*j));
        c.restore();
        for(let j=0;j<3;j++) {
            const path=[];
            for(let i=0;i<65;i++) {
                const x=w*i/64;
                const d=min(1,abs(x-cx)/(.46*w));
                path.push([x,horizon-h*d*(.11+rand()*.26)*(1-j*.27)]);
            }
            poly([...path,[w,h],[0,h]],['#6b266b','#36114a','#160824'][j]);
            stroke(path,'#ff55bd',1);
            for(let i=1;i<65;i++) stroke([path[i],[path[i][0]+w*.021,horizon]],'#ea42ff76',.75);
        }
        c.fillStyle='#110420'; c.fillRect(0,horizon,w,h-horizon);
        for(let j=-27;j<=27;j++) stroke([[cx,horizon],[w*(.5+j*.09),h]],'#715eff',1.3);
        for(let j=1;j<29;j++) {
            const py=horizon+(h-horizon)/(j-.97*(t*1.77%1));
            stroke([[0,py],[w,py]],'#ee4db9',1.6);
        }
        for(const side of [-1,1]) {
            const x=(w*.5+side*w*.27);
            stroke([[cx,horizon],[x,h]],'#ff2689',6);
            stroke([[cx,horizon],[x,h]],'#ffc1fa',1.6);
        }
        // Sports car, seen from the rear.
        view(13-2*phase,16,.14,.08-.36*phase,.888-.046*phase,.47);
        box(0,-.72,0,4.4,.91,2.68,'#422270');
        box(0,.14,-.34,3.11,.59,1.4,'#163a75');
        box(0,.69,-.28,3.14,.1,1.61,'#8b46ba');
        box(0,.24,1.12,4.78,.12,.51,'#cb3c9e');
        for(const s of [-1,1]) {
            box(s*1.74,-.93,.86,.71,.42,1.01,'#0e081c');
            face([[s*2.07,-.27,1.45],[s*.56,-.27,1.45],[s*.56,-.06,1.45],[s*2.07,-.06,1.45]],'#ff1765',true,2);
        }
        paint();
        for(const s of [-1,1]) {
            const p=project([s*1.32,-.15,1.4]);
            glow(p[0],p[1],unit*(1.14+.7*phase),'#ff306cbd');
            if(phase) {
                c.globalAlpha=phase;
                const edge=w/2+s*w*.34;
                poly([p,[edge,h],[edge-s*unit*2.8,h]],gradient(p[0],p[1],edge,h,'#fff7fc','#ff167e0a'));
                c.globalAlpha=1;
            }
        }
    }
    function parade() {
        sky('#5fb6f6','#d9effe','#ffdfc5');
        haze(17,.18,.64,h*.15,'#fffaf2ad');
        peaks(h*.99,h*.25,'#b4aacb');
        peaks(1.07*h,h*.24,'#786698');
        view(12,11,.06,.04+.68*phase,.55,.55);
        for(const [x,y,z,s,col] of [[3.3,3.6,-3,.58,'#f89b0c'],[-3.44,-1.7,-1,.6,'#139993'],[2.75,-2,2,.52,'#873dce'],[-.92,1.24,0,1.33,'#ed3745']]) {
            const bob=.29*sin(x+t*.78)+phase*(y<0?3.3:.82);
            const P=(j,k)=>{
                const a=k*tau/18+.12*t, r=[.12,.96,1.42,1.52,1.26,.73,.39][j]*s;
                return [x+cos(a)*r,y+bob+(2.02-.57*j)*s,z+sin(a)*r];
            };
            for(let j=0;j<6;j++) for(let k=0;k<18;k++) {
                const light=.87+.17*sin(.12*t+k*tau/18+.9)+.026*(4-j);
                face([P(j,k),P(j+1,k),P(j+1,k+1),P(j,k+1)],tint(k%2?col:'#fff5d8',light));
            }
            for(const k of [-1,1]) wire([[x+.39*s*k,y+bob-1.41*s,z],[x+.2*s*k,y+bob-2.06*s,z]],'#673b3a',1.26);
            box(x,y+bob-2.42*s,z,.56*s,.45*s,.52*s,'#8d4c2e');
            sphere(x,y+bob-1.67*s,z,.11*s,'#ff9a15',true);
        }
        paint();
        haze(8,.86,.16,h*.19,'#fff5eddd');
    }
    // Revolve elliptical sections around a flexible spine. A delayed vertical
    // wave runs from the dorsal fin towards the flukes as the whale swims.
    function humpback(){
        const spine=[
            [-4.7,.31,.04,.06],[-4.49,.38,.23,.32],[-4.1,.48,.28,.42],
            [-3.7,.53,.34,.42],[-3.2,.51,.35,.39],[-2.64,.44,.33,.33],
            [-2.1,.36,.32,.34],[-1.55,.27,.4,.42],[-.94,.17,.5,.54],
            [-.34,.08,.63,.69],[.25,.02,.78,.77],[.96,.01,.95,.87],
            [1.66,.04,1.04,.93],[2.33,.06,1.04,.96],[2.92,.06,.93,.93],
            [3.5,.1,.76,.84],[3.96,.13,.59,.7],[4.38,.17,.43,.56],
            [4.65,.18,.25,.35],[4.78,.19,.08,.14],[4.82,.2,.01,.01]
        ];
        const sway=x=>.57*sin(t*1.74-x*.47)*clamp((.45-x)/4.8)**2;
        const S=(i,a,d=0)=>{
            const [x,y,r,R]=spine[i];
            return [x,y+sin(a)*(r+d)+sway(x),cos(a)*(R+d)];
        };
        const palette=['#03213a','#073952','#188baa','#86e1e2'];
        const N=28;
        for(let i=0;i<spine.length-1;i++)for(let j=0;j<N;j++){
            const a=j*tau/N,b=(j+1)*tau/N;
            const v=sin((a+b)*.5);
            const underside=v<-.24&&i>=10;
            const light=clamp(.12+.85*v+.12*cos(a*4+i*1.6)+.044*sin(j+i*4)+.16*cos(a+.2));
            const band=min(2,floor(3*light));
            const col=underside?shade('#74989e','#d6f9ec',clamp(-v)):
                shade(palette[band],palette[band+1],3*light-band);
            face([S(i,a),S(i,b),S(i+1,b),S(i+1,a)],col);
            if(underside)wire([S(i,a,.02),S(i+1,a,.02)],'#336474',.9,.11);
        }
        // Sickle-shaped dorsal fin, paired flukes and long pectoral fins.
        const lift=sway(-4.49);
        for(const side of [-1,1]){
            const A=[-4.1,.44+lift,.14*side];
            const rim=[[-3.52,.41,.21],[-3.61,.48,1.12],[-3.77,.59,1.72],[-4.12,.84,2.27],
                [-4.55,.98,2.65],[-4.47,.76,1.75],[-4.62,.5,1.21],[-4.66,.37,.29],[-4.5,.28,0]]
                .map(([x,y,z])=>[x,y+lift+.1*z*sin(t*1.74),side*z]);
            const fin=[[2.2,-.14,.95],[1.48,-.25,1.46],[.8,-.62,2.09],[.01,-1.06,2.47],
                [-.68,-1.45,2.93],[-.91,-1.67,3.06],[-.24,-1.58,2.57],[.91,-1.14,1.61],[2.3,-.62,.56]]
                .map(([x,y,z])=>[x,y+(z-.95)*sin(.78*t)*.18,side*z]);
            for(let i=1;i<rim.length;i++){
                face([A,rim[i-1],rim[i]],tint('#17617b',1.5-i*.102));
                face([[1.78,-.55,1.23*side],fin[i-1],fin[i]],i<5?tint('#11627e',1.28-i*.11):'#9dd3ce');
            }
            // White tubercles along the leading edge and snout.
            for(let i=0;i<5;i++)sphere(...fin[i],.034,'#d4f9e9',false,.06);
            sphere(2.83,.03,side*.976,.083,'#040c1a',false,.12);
            sphere(2.85,.049,side*1.029,.021,'#dcfff9',false,.13);
            for(let i=14;i<19;i++){
                const angle=side>0?-.22:PI+.22;
                wire([S(i,angle,.03),S(i+1,angle,.03)],'#051627',1.35,.06);
                sphere(...S(i,side>0?.64:PI-.64,.02),.041,'#84ccc6',false,.05);
            }
        }
        const p=[-1.97,1.13+sway(-1.97),0];
        face([p,S(6,1.57),S(8,1.57)],'#216581');
        face([p,[-1.4,.9+sway(-1.4),0],S(9,1.57),S(8,1.57)],'#2a8c9e');
        paint();
    }
    function abyss() {
        const small=w<640;
        const depth=round(18+phase*842);
        const value=depth+' m';
        if(indicator.textContent!==value)indicator.textContent=value;
        sky(shade('#009ba3','#062850'),shade('#074967','#0a143a'),'#021d34','#011321');
        glow(.28*w,.02*h,.7*h,shade('#86ffef','#2b3f92')+'7d');
        const sea=gradient(0,0,0,h*.87,'#baffff41','#97ffff0c','#8efeff00');
        for(let i=0;i<69;i++){
            const u=rand(),x=u*w+pan*26+7*sin(t*.39+5*u);
            const dx=h*(u*.62-.05);
            poly([[x,0],[x+w*rand()*.035,0],[x+dx+h*.05,h],[x+dx,h]],sea);
        }
        for(let j=0;j<215;j++){
            const x=rand()*w,y=h*rand()**2*.127;
            oval(x,y,2+rand()**2*w*.044,.45+rand()*1.1,'#bcffef48',sin(t+j)*.08);
        }
        const lightX=w*(.77+pan*.091),lightY=h*((small?.57:.51)+lift*.19+.016*cos(t*.92));
        const r=min(w*.027,h*.052);
        poly([[lightX-r,lightY],[lightX-w*.67,lightY-h*(.24-.18*lift)],[lightX-w*.69,lightY+h*(.13+.21*lift)]],
            gradient(lightX,lightY,lightX-w*.62,lightY,'#ffffdc9d','#aafff029','#b0ffff00'));
        // A school over the ledge. Smaller particles move more slowly.
        for(let i=0;i<161;i++){
            const f=rand(),v=rand();
            const x=(f*w*.81+w*.2-t*9*(v+.72)+pan*66+w*36)%w;
            const y=h*(.52+.12*sin(x/w*7+.31*t)+.17*(v-.5)+.21*phase)+lift*h*.08;
            const b=(.19+rand()**3)*min(10,w*.016);
            const colour=i%7?'#041e3da3':'#80d9dcb3';
            oval(x,y,b,b*.29,colour);
            poly([[x+b*.65,y],[x+1.53*b,y-.52*b],[x+1.35*b,y+.52*b]],colour);
        }
        if(phase<.72){
            view(9.25,small?13.2:18.5,-.18,-.22,.375,.7);
            cx=w*((small?.455:.429)+.029*sin(t*.64));
            cy+=h*(.025*cos(t*.78)-.87*phase);
            humpback();
        }
        // Between the two habitats the sub crosses a spiral shoal. Project
        // the tangent of each orbit as well as its position so the fish
        // turn end-on at the edges and flash as they face the surface.
        if(phase>.22 && phase<.84){
            const depth=(phase-.516)*3.32;
            const radius=min(w*.25,h*.33);
            const centerX=w*.413+pan*radius*.54;
            const centerY=h*(.386-.97*depth)+lift*radius*.3;
            c.save();
            c.globalAlpha=clamp(1.45-1.63*abs(depth));
            glow(centerX,centerY,radius*1.25,'#2dc7cf54');
            for(let i=0;i<710;i++){
                const v=rand()*2-1, a=i*2.4+t*(1.05-.31*v)+pan;
                const k=sqrt(1-v*v)*(.66+.48*rand());
                const x=cos(a)*k, z=sin(a)*k;
                const lens=1/(1-.24*z);
                const dx=centerX+(x+v*.31)*radius*lens;
                const dy=centerY+(.65*v+.09*sin(v*12+a)+z*.19)*radius*lens;
                const b=lens*radius*(.016+rand()*.025),u=max(.16,abs(z))*b;
                const glint=clamp(.5+.34*z+.15*sin(a+v*13)+.3*rand());
                const col=shade('#072144',i%8?'#a3faff':'#fff4a2',glint);
                const dir=z<0?-1:1;
                oval(dx,dy,u,.23*b,col,.23*cos(a+v*5));
                const tail=dx+dir*u*1.49;
                poly([[dx+dir*u*.68,dy],[tail,dy-.39*b],[tail,dy+.37*b]],col);
            }
            c.restore();
        }
        if(phase>.19)medusae();
        // The piloted camera, with articulated fins, a lamp and rising bubbles.
        view(23,small?38:46,-.05,-.41,.5,.7);
        unit=r;cx=lightX;cy=lightY;
        box(1,0,.04,.8,.78,.65,'#ff9032');
        sphere(0,0,0,1,'#ffc14e');
        sphere(-.23,0,.59,.59,'#9af5ff',false,1);
        sphere(-.25,.04,.79,.47,'#0b364c',false,1.2);
        sphere(-.39,.19,1.16,.12,'#cdfffa',false,1.31);
        box(.01,.99,0,.17,.45,.14,'#ffad52');
        sphere(.01,1.35,0,.12,'#ff3d39',true);
        wire([[-1,-1,.44],[1,-1,.44]],'#a4dede',2.2);
        paint();
        glow(lightX-r,lightY,r*.84,'#fff7a6');
        for(let j=0;j<19;j++){
            const v=(t*.16+rand())%1;
            c.beginPath();c.arc(lightX+r*(1.1+v*1.8+rand()*.69),lightY-v*h*.33,r*(.022+.077*rand()),0,tau);
            c.strokeStyle='#b3f6ec9d';c.lineWidth=.9;c.stroke();
        }
        for(let i=0;i<320;i++) {
            const z=rand()**4;
            const x=rand()*w+pan*z*58+6*cos(t+i);
            const y=h*((rand()+2-(.02*t)%1-phase)%1);
            if(z>.86)glow(x,y,6,'#91fdf84a');
            oval(x,y,.37+z*1.54,.37+z*1.54,'#a1ffed99');
        }
        for(let i=0;i<=25;i++){
            const y=h*(.14+.021*i);
            stroke([[0,y],[i%5?7:18,y]],'#bbf2f2a3',1);
        }
        c.fillStyle=gradient(0,.57*h,0,h,'#01192900','#011929a6','#011929');
        c.fillRect(0,.57*h,w,.43*h);
    }
    function medusae(){
        view(11,11,.03+.15*phase,.07-.42*phase,.396+1.28*(1-phase),.61);
        // A pulsing translucent bell. Meridians and tendrils share the same
        // angle and attachment point, so they remain connected as it turns.
        c.globalCompositeOperation='lighter';
        for(const [x,y,z,s,col] of [[-3.6,1,-1,.6,'#65fcfd'],[2.8,-2,-1,.52,'#27f0dc'],[-.17,.4,1,.94,'#fe68a8']]) {
            const a=t*1.56+x,b=.38*cos(a),r=2.02+.25*sin(a)+.37*phase;
            const P=(u,v)=>{
                const d=r*sin(v*PI*.5);
                return [x+cos(u)*s*d,y+b+s*(1.62*cos(v*PI*.5)+v*.19*cos(u*9)),z+sin(u)*s*d];
            };
            for(let j=0;j<40;j++) {
                const u=j*tau/40;
                for(let k=0;k<8;k++) face([P(u,k/8),P(u,(k+1)/8),P(u+tau/40,(k+1)/8),P(u+tau/40,k/8)],col+(k>=6?'23':'16'),false);
                if(j%2===0) {
                    wire(Array.from({length:13},(_,i)=>P(u,i/12)),col+'74',s*1.05);
                    const [px,py,pz]=P(u,1);
                    wire(Array.from({length:29},(_,i)=>{
                        const f=i/28;
                        return [px+s*f*(cos(u*4+f*9-a)-.83*cos(u)),py-f*s*(3.47+sin(u*3)),pz+s*f*sin(f*7-a+u)];
                    }),col+'c2',s*(j%3?1.1:2.34));
                }
            }
            paint();
            const p=project([x,y+b+.7*s,z]);
            glow(p[0],p[1],s*unit*(2.47+phase*.73),col+'64');
            if(phase) {
                c.globalAlpha=phase;
                for(let j=0;j<55;j++) {
                    const a=j*tau/55,[u,v]=project(P(a,.86+.08*sin(a*6+t)));
                    glow(u,v,unit*.23*s,'#b2f6ff');
                }
                c.globalAlpha=1;
            }
        }
        c.globalCompositeOperation='source-over';
    }

    /* City and woodland */
    function tokyo() {
        sky('#140d39','#641e72','#f94f90','#241241');
        stars(220);
        sun(w*.685,h*.28,h*.134,'#ffc285','#ff3b9077');
        view(13,15,.05,-.06,.77,.23);
        for(let i=0;i<86;i++) {
            const x=(rand()-.5)*58,z=-6+rand()*9;
            const u=1+rand()*(abs(x)<4?4:8);
            const b=.7+rand()*1.33;
            box(x,0,z,b,u,b*.77,z<-2?'#452263':'#180f38');
            const color=['#45dcff','#ff697d','#9a7cff','#ffd69e'][i%4];
            for(let j=.55;j<u-.15;j+=.39) {
                const p=z+.39*b;
                if (rand()<.47) continue;
                wire([[x-b*.37,j,p],[x+b*.37,j,p]],color+(i%3?'9a':'ed'),1.25);
            }
            if(i%6===1) {
                wire([[x+b*.42,u,z+b*.4],[x+b*.42,0,z+b*.4]],color,2.6);
                wire([[x,u+.85,z],[x,u,z]],'#b96fff',1);
                sphere(x,u+.88,z,.038,'#ff4778',true);
            }
        }
        paint();
        const tower=[-2.34,0,.2];
        const P=(a,b)=>project([tower[0]+a,b,.2]);
        for(const v of [1,-1]) {
            stroke([P(v*1.14,1),P(v*.33,5.65),P(0,8.61)],'#ff925e',4);
            for(let i=0;i<12;i++) stroke([P(v*(1-i*.08),1+i*.47),P(-v*(.91-i*.08),1+(i+1)*.47)],'#ff5472',1.6);
        }
        for (const y of [5.67,6.54]) stroke([P(-.53,y),P(.53,y)],'#ffe492',6);
        const top=P(0,8.6); glow(top[0],top[1],23,'#ff6c7b');
        const rail=[[0,h*.53],[w,h*.69]];
        stroke(rail,'#100d2a',11); stroke(rail,'#14e3f7',2);
        c.save(); c.transform(1,.16*h/w,0,1,0,h*.53);
        const width=h*.26;
        for(let i=0;i<6;i++) {
            const x=(w+6*width)*((.59+t*.08)%1)-i*width;
            c.fillStyle='#ffc2c5'; c.fillRect(x,-width*.24,width*.977,width*.205);
            c.fillStyle='#1c143c'; c.fillRect(x,-width*.09,width*.98,width*.03);
            for(let j=0;j<7;j++) {c.fillStyle='#422664'; c.fillRect(x+(.04+j*.135)*width,-.211*width,width*.102,width*.088);}
        }
        c.restore();
        for(let i=0;i<70+phase*270;i++) {
            const x=w*rand(), y=((rand()+t*.51)%1)*h;
            if(i>70) stroke([[x,y],[x-10,y+30]],i%2?'#ff8bff77':'#3dcff18c',1.4);
            stroke([[x,y],[x-4,y+12]],'#89aaff6f',.75);
        }
    }
    function boreal() {
        sky('#05102e','#0d5e70','#77cac5');
        stars(840);
        c.globalCompositeOperation='lighter';
        for(let j=0;j<3;j++) {
            const gradientColor=shade(['#63ffcc','#5b92fc','#7aff8b'][j],['#ffd27a','#f978f3','#b095ff'][j]);
            for(let i=0;i<w;i+=2) {
                const x=i/w;
                const y=h*(.22+j*.1+.073*sin(7*x+.5*t+pan+j)+.033*cos(20*x+t+j));
                const length=h*(.16+.13*rand()+phase*.144);
                c.fillStyle=gradient(i,y-length,i,y,gradientColor+'00',gradientColor+'29',gradientColor+'92',gradientColor+'00');
                c.fillRect(i,y-length,2.4,length);
            }
        }
        c.globalCompositeOperation='source-over';
        peaks(.58*h,h*.24,'#205470',26);
        peaks(.62*h,h*.18,'#122c45',18);
        water(.56*h,'#145064','#0a172c','#68ebdc4d');
        view(12,15,.13,-.16,.61,.18);
        for(let j=0;j<48;j++) {
            const x=(rand()-.5)*44, z=.8+rand()*2;
            if (abs(x)>5.8) pine(x,-.32,z,.46+rand()*1.5,'#143545',rand()>.51);
        }
        cottage(1.75,.12,.3,1.17,'#a64c2d','#c5edf4');
        box(2,-.21,.5,5,.4,2.7,'#c9e3ee');
        paint();
        const glowPoint=project([1.8,.64,1.1]); glow(glowPoint[0],glowPoint[1],h*.124,'#ff9c45be');
        for(let i=0;i<130;i++) oval(w*rand(),h*((rand()+t*.051)%1),1,1,'#edfffbc4');
    }
    function blossom(x,y,z,S) {
        wire([[x,y,z],[x+.19*S,y+S,z],[x-.29*S,y+S*1.63,z]],'#692e39',S*3.7);
        for(let i=0;i<24;i++) {
            const a=i*2.4,d=rand()*.93*S;
            const px=x+d*cos(a),py=y+S*1.6+sin(a)*d*.66,pz=z+S*(rand()-.5);
            const color=['#ed7297','#ffb2b3','#ffd1d0','#f78da4'][i%4];
            const radius=S*(.18+.2*rand());
            face(Array.from({length:20},(_,j)=>{
                const r=radius*(j%4===0?.58:1),v=a+j*tau/20;
                return [px+r*cos(v),py+r*sin(v),pz];
            }),color);
            sphere(px,py,pz,.037*S,'#fffada',false,.01);
        }
    }
    function sakura() {
        sky('#fae3de','#fff3dd','#ffb4b5');
        sun(w*.68,h*.26,h*.147,'#db4343','#ff958654');
        peaks(h*.63,h*.17,'#c586a0',16);
        const m=w*.29;
        poly([[m-h*.43,h*.65],[m,h*.28],[m+h*.4,h*.65]],'#7f779b');
        poly([[m-h*.14,h*.4],[m,h*.28],[m+h*.128,h*.398],[m+.025*h,.36*h],[m,.407*h],[m-.038*h,.37*h]],'#fff9e8');
        peaks(h*.89,h*.34,'#89546c',20);
        view(10,7,.1,.29,.81,.33);
        box(.27,-2.4,0,3,2.6,2.6,'#70414a');
        for(let j=0;j<5;j++) {
            const y=j*.88+.2, a=2.24-j*.235;
            box(.27,y,0,a,.71,a,'#be3d36');
            for(let i=0;i<4;i++) box(.27+a*(i*.24-.35),y+.15,a*.506,a*.16,.45,.045,'#ffe7af');
            cone(.27,y+.6,0,a*1.14,a*.58,.47,'#37304c',4,PI/4);
            cone(.27,y+.57,0,a*1.17,a*1.14,.085,'#ffae68',4,PI/4);
        }
        cone(.27,4.66,0,.15,0,1.26,'#6f3c38');
        for(let i=0;i<4;i++) sphere(.27,4.87+i*.16,0,.12-i*.017,'#ed9e4a');
        paint();
        for(let j=0;j<15;j++) blossom((j%2?1:-1)*(1.87+rand()*2.1),-.8,1+rand()*2,.53+rand()*1.02);
        paint();
        for(let i=0;i<94+phase*280;i++) {
            const a=rand(),b=rand();
            oval(w*(a+.073*sin(b*14+t)),h*((b+t*.056)%1),3.3+3*phase,1.43+phase,i%3?'#ffc0d1':'#fff4ea',i+t);
        }
    }
    function windmill() {
        sky('#fbe5bc','#fae8c5','#efc679');
        haze(18,.3,.27,h*.21,'#fff9e5a3');
        peaks(h*.66,h*.11,'#809966',15);
        peaks(h*.645,h*.057,'#537d48',28);
        const x=w*(.5+pan*.08-.11*phase);
        // Tulip rows converge on the same vanishing point as the mill field.
        for(let i=-9;i<=9;i++) {
            const col=['#f94b48','#ec8731','#fff2be','#c73647','#e46791'][(i+10)%5];
            const l=x+i*w/8;
            poly([[mix(x,l,.31),h*.66],[mix(x,l+.13*w,.31),h*.66],[l+.13*w,h],[l,h]],col);
            for(let j=0;j<160;j++) {
                const a=.31+.69*rand(),u=mix(x,l+rand()*w/8,a);
                oval(u,h*(.52+a*.48),1+2*a,2.35*a,j%3?'#fff2a46a':'#8a212966');
            }
        }
        view(15,18,.08,.12,.66,.16);
        for(const [x,z,s] of [[-8,-1,.65],[5.1,0,1.07],[8.7,-.7,.49],[-3,-2,.48]]) {
            cone(x,0,z,.81*s,.54*s,2*s,'#fff7de',10);
            cone(x,2*s,z,.81*s,0,.94*s,'#a73b2a',10);
            box(x,.06,z+.75*s,.4*s,.67*s,.12*s,'#315848');
            const a=t*.55+.42+3.74*phase;
            for(let j=0;j<4;j++) {
                const r=a+j*PI/2, P=(d,v)=>[x+s*(cos(r)*d-sin(r)*v),s*(2+sin(r)*d+cos(r)*v),z+s*.92];
                face([P(.28,0),P(2.04,0),P(2.04,.32),P(.28,.14)],'#f7f2ca');
                wire([P(0,0),P(2.07,0)],'#4b4833',2.8,.08);
            }
            sphere(x,2*s,z+s,.15*s,'#97321b');
        }
    }
    function redwood() {
        sky(shade('#314a3c','#090b35'),shade('#ffca82','#204761'),shade('#4c7d50','#1e3a45'));
        sun(.56*w,.35*h,.085*h,'#fff6b8','#ffce6cc2');
        peaks(h*.76,h*.21,'#547044');
        view(13,15,.015,.03,.55,.31);
        for(let j=0;j<56;j++) {
            const x=(rand()-.5)*56;
            if (abs(x)<2) continue;
            const z=-9+rand()*13,S=.24+rand()*.58;
            const shade=z>1?'#271e1a':z>-4?'#594132':'#7d7952';
            cone(x,-4,z,S,S*.6,15,shade,7);
            for(let k=0;k<5;k++) {
                const v=rand()*6+1;
                wire([[x,v,z],[x+(rand()-.5)*6,v+1,z]],shade,3);
                cone(x,v,z,1+rand()*2,0,2+rand()*1.5,z>1?'#172d26':'#344c35',7);
            }
        }
        paint();
        for(let i=0;i<9;i++) {
            const x=w*(.56+.028*i),a=sin(t*.26+i);
            poly([[x,-2],[x+12+7*a,-2],[x-h*.51+28,h],[x-h*.81,h]],'#fff3a515');
        }
        if(phase) {
            c.fillStyle='rgba(4,14,47,'+(.57*phase)+')';c.fillRect(0,0,w,h);
        }
        for(let i=0;i<186;i++) {
            const x=w*rand()+12*cos(t+i), y=h*(.21+.75*rand())+15*sin(t*.71+i);
            const size=1+phase*(1+sin(i+3*t));
            glow(x,y,7*size,'#fff6988c'); oval(x,y,1.21*size,1.21*size,'#fcfc89');
        }
    }
    function delta() {
        sky('#a2e8e9','#ffedb9','#ffbc83');
        haze(16,.41,.19,h*.19,'#fff7dfae');
        sun(.72*w,.48*h,.125*h,'#fff7a8','#fff68681');
        water(h*.57,'#39d0c0','#107788','#d9ffeab9');
        view(12,17,.13,.14+.35*phase,.79,.14);
        cone(.5,-1,0,6.6-phase*2.3,5.69-phase*2.2,.75,'#f6b16f',23);
        cone(.5,-.25,0,5.8-phase*2.2,4.21-phase*1.3,.54,'#fff2b8',24);
        paint();
        for(const [x,z,s,k] of [[3,-.5,1.04,1],[1,.6,.68,-1],[-3,.32,.91,-1],[-3.3,-1,.78,1]]) {
            const P=a=>[x+k*s*a*a*.82,a*s*3.46,z];
            for(let i=0;i<14;i++) wire([P(i/14),P((i+1)/14)],i%2?'#b06639':'#85402d',unit*s*(.32-.01*i));
            const p=P(1);
            for(let j=0;j<11;j++) {
                const a=tau*j/11;
                const leaf=(d,v)=>[p[0]+s*(cos(a)*d-sin(a)*v),p[1]+s*(1.25*d-.8*d*d+.16*sin(t+j)*d),p[2]+s*(sin(a)*d+cos(a)*v)];
                for(let i=0;i<7;i++) {
                    const d=i/4;
                    face([leaf(d,0),leaf(d+.26,.34),leaf(d+.31,0),leaf(d+.26,-.34)],j%2?'#176844':'#369057');
                }
            }
        }
        paint();
        for(let j=0;j<4;j++) {
            const y=.84+.065*j+.02*cos(t+j)-phase*.082;
            stroke(Array.from({length:111},(_,i)=>[w*i/110,h*(y+.009*sin(i*.73+t))]),'#f0ffde95',1.6);
        }
    }
    /* Miniatures and built environments */
    function atelier() {
        view(12.1,12.1,.51,.69+.04*sin(t*.39),.58,.81);
        oval(w*.51,h*.81,w*.41,h*.092,'#d7cbbd');
        box(0,-2.23,0,7.75,.22,7.75,'#151719');
        for(let j=0;j<8;j++) for(let k=0;k<8;k++)
            box((j-3.5)*.94,-2,(k-3.5)*.94,.925,.15,.925,(k+j)%2?'#eae3cf':'#f7f4ed');
        paint();
        box(-2.5,-1.9,-2.4,2.3,4.78,2.38,'#f1321c');
        box(-2.5,2.9+1.32*phase,-2.4,2.45,.18,2.6,'#151719');
        box(-1.45,-1.8,.29,4.4,2.53,1.47,'#ffbd07');
        for(let i=0;i<11;i++) box(-3.46+i*.398,-1.74,1.04,.092,2.38,.066,'#20252c');
        box(-.32,.76+1.2*phase,.22,5.56,.17,1.89,'#17171b');
        for(let i=0;i<11;i++) box(.86+.22*i,-1.85+(10-i)*.2*phase,2+.44*phase, .22,.2*(11-i),1.3,'#eee9d8');
        cone(2.4,-1.85,-2.2,1.2,1.2,3.5,'#174be3',30);
        cone(2.4,1.65+phase,-2.2,.94,.94,.16,'#111329',30);
        sphere(2.4,2.9+1.6*phase+.23*sin(t*1.8),-2.2,.88,'#ff331e');
        sphere(-2.62,-.95,2.77,.84,'#1f5fe1');
        for(let i=0;i<16;i++) {
            const a=t*.46+i*tau/16;
            wire([[.46,1.25,.24],[.46+1.15*cos(a),3.1,.24+1.15*sin(a)]],'#191b23',1.25);
        }
        sphere(.46,3.2,.24,.39,'#fda111');
    }
    function fort() {
        view(13+3*phase,13+2*phase,.29,.54+.14*cos(t*.35)+phase*.62,.52+.065*phase,.8);
        glow(w*.5,h*.46,w*.5,'#ffd7bc');
        haze(10,.49,.46,h*.2,'#ffffffad');
        const y=.14*sin(t*.81);
        cone(0,y-5.1,0,.19,4.48,4.28,'#7970b6',13);
        for(let i=0;i<13;i++) {
            const a=i*tau/13;
            cone(cos(a)*3,y-1.8-rand()*2,sin(a)*3,.095,1.12,2.18,'#8a80c1',6);
        }
        cone(0,y-.93,0,4.48,4.64,.56,'#5ca2a3',13);
        paint();
        for(let i=0;i<4;i++) {
            const k=i%2?1:-1, j=i<2?1:-1;
            box(i<2?k*2.4:0,y-.42,i<2?0:k*2.4,i<2?.49:4.46,1.7,i<2?4.46:.49,'#e2d7ec');
            for(let n=-3;n<=3;n++) box(i<2?k*2.4:n*.58,y+1.25,i<2?n*.58:k*2.4,.39,.36,.39,'#efe7ee');
            const x=k*2.4,z=j*2.4,H=(j===-1?2.85:2.11)+2.3*phase;
            cone(x,y-.36,z,.78,.78,H,'#f5e9dd',12);
            cone(x,y+H-.38,z,1.02,0,1.75,'#2f57b8',12);
            box(x,y+H-1.34,z+.8,.24,.52,.04,'#5d4f82');
        }
        box(0,y,0,2.7,2.52+2.4*phase,2.68,'#ffeacc');
        cone(0,y+2.45+2.4*phase,0,2.27,0,2.29,'#3f49ac',4,PI*.25);
        wire([[0,y+4.66+2.4*phase,0],[0,y+5.77+2.4*phase,0]],'#5f4d79',1.7);
        face([[0,y+5.8+2.4*phase,0],[0,y+5+2.4*phase,0],[1.23,y+5.36+2.4*phase,.41*sin(t*3)]],'#e5486c');
        for(let j=0;j<10;j++) pine(3.88*cos(j*tau/10),y-.3,3.88*sin(j*tau/10),.66,'#166968');
        box(0,y-.41,2.69,.88,1.29,.1,'#63496e');
        paint();
        haze(5,.85,.12,h*.22,'#fffefcd6');
    }
    function volcano() {
        view(12.2,12.2,.33,.07+sin(t*.27)*.13,.47,.76);
        glow(.5*w,.43*h,.5*w,'#a322135e');
        const n=42, rows=[];
        for(let i=0;i<6;i++) rows.push(Array.from({length:n},(_,j)=>{
            const a=tau*j/n,r=(1+i*.8)*(.91+rand()*.18);
            return [r*cos(a),1.55-4.12*sqrt(i/5)+rand()*.36,r*sin(a)];
        }));
        for(let i=0;i<n;i++) {
            const a=i*tau/n;
            const ht=rand()*1.02;
            cone(4.46*cos(a),-3.28,4.46*sin(a),.56,.55,1.05+ht,'#383346',6);
        }
        for(let i=0;i<5;i++) for(let j=0;j<n;j++) {
            const k=(j+1)%n;
            const p=rows[i],q=rows[i+1];
            const magma=[2,10,15,24,31].includes(j);
            face([p[j],q[j],q[k]],magma?'#ff5327':tint('#5a3a41',.42+rand()*.79));
            face([p[j],p[k],q[k]],magma?'#ff9a3c':tint('#362c36',.6+rand()*.8));
            if(magma) wire([p[j],q[k]],'#ffdd6a',2,1);
        }
        face(rows[0],'#ffd653',false,.6);
        paint();
        const [x,y]=project([0,1.84,0]);
        glow(x,y,w*.234,'#ff4104c9'); glow(x,y,w*.128,'#ffcf2fbf');
        for(let i=0;i<129+320*phase;i++) {
            const s=(rand()+t*.29)%1, a=tau*rand();
            const [u,v]=project([cos(a)*s*3.5,1.71+sin(s*3.25)*rand()*(3.2+2.56*phase),sin(a)*s*3.5]);
            glow(u,v,5+phase*5,'#ff7624'); oval(u,v,1,1.36,'#ffde77');
        }
    }
    function vault() {
        sky('#258ab6','#a8e0de','#ffe5b5');
        sun(w*.52,h*.32,h*.093);
        haze(9,.2,.31,h*.16,'#fffbf5a1');
        peaks(h*.59,h*.12,'#7fa7a7');
        water(.56*h,'#1c979a','#0b4168','#aee5e38f');
        view(11-phase*3.1,8-phase*1.6,.03,.09-.12*phase,.71+.075*phase,.17);
        for(let i=0;i<15;i++) {
            const z=i*.47;
            box(0,-.31*i,z,22,.29,1.08,'#efd5a4');
        }
        paint();
        for(let j=0;j<3;j++) {
            const z=-5+j*3.23+4.17*phase;
            for(const k of [-1,1]) {
                box(k*3.35,.06,z,1.34,4.46,1.31,'#ffe1a9');
                for(let m=0;m<3;m++) {
                    box(k*3.35,.1+m*.16,z,1.68-m*.08,.16,1.72,'#e7bc85');
                    box(k*3.35,4.22+m*.16,z,1.52+m*.12,.16,1.7,'#f8cf9d');
                }
            }
            for(let i=0;i<21;i++) {
                const A=(r,a,d)=>[r*cos(PI*a/21),4.56+r*sin(PI*a/21),z+d];
                face([A(2.69,i,.72),A(2.69,i+1,.72),A(2.69,i+1,-.72),A(2.69,i,-.72)],'#ad7551');
                face([A(2.69,i,.72),A(2.69,i+1,.72),A(4.1,i+1,.72),A(4.1,i,.72)],i%2?'#f3d2a4':'#ffe3b2');
            }
            paint();
        }
        for(const k of [-1,1]) {
            box(4.7*k,.08,3,1.48,10,1.62,'#f7d39f');
            cone(k*3.17,-.78,3,.45,.82,1.44,'#bf5629');
            for(let j=0;j<8;j++) cone(k*3.17+rand()*.78-.39,.4,3+rand()*.38,.44,.028,1+rand()*2,'#285d45',8);
        }
        paint();
        for(let i=0;i<7;i++) {
            const x=w*((.27+.06*i+t*.045)%1),y=h*(.36+i*.012+.026*sin(t+i));
            stroke([[x-6,y-sin(t*4+i)*3],[x,y+2],[x+6,y-sin(t*4+i)*3]],'#4c5960',1.34);
        }
    }
    // Three schematic asterisms above a small radio observatory. Pick a
    // station to rotate the feed and move the tracked beam across the sky.
    const patterns=[
        [[-.22,-.38],[.13,-.17],[.38,.16],[.04,.34],[-.21,-.03],[.13,-.17]],
        [[-.6,-.24],[-.27,.17],[.04,-.09],[.38,.2],[.58,-.27]],
        [[-.49,.36],[0,-.02],[.24,-.23],[.4,-.42],[.24,-.23],[0,-.02],[-.39,-.34],[0,-.02],[.46,.29]]
    ];
    function tundra() {
        const small=w<680;
        const S=min(w/3.9,h*.284),base=h*(small?.748:.79);
        const xShift=pan*S*.13;
        sky('#061535','#1b3570','#925885','#ffac72','#1b3158');
        glow(.78*w,.52*h,w*.28,'#ff773d42');
        stars(530);
        const loc=i=>[w*[.18,.52,.84][i]+xShift,h*[.225,.15,.266][i]+lift*S*.09];
        const targets=patterns.map((stars,i)=>{
            const [x,y]=loc(i);
            const line=stars.map(([a,b])=>[x+a*S,y+b*S]);
            const locked=i===channel;
            stroke(line,locked?'#ffdc8e':'#b6d3ff7a',locked?1.4:.88);
            for(const [u,v] of line){
                glow(u,v,locked?11:7,locked?'#ffae3fa3':'#a7e0ff86');
                oval(u,v,locked?2.6:1.8,locked?2.6:1.8,locked?'#fff7cc':'#dcebff');
            }
            if(locked) {
                c.setLineDash([2,6]);c.beginPath();c.arc(x,y,.69*S,0,tau);
                c.strokeStyle='#ffdd9d9f';c.stroke();c.setLineDash([]);
                c.font='11px "Space Mono", monospace';c.fillStyle='#ffdf9e';c.textAlign='center';
                c.fillText(signals[i].toUpperCase(),x,y+.55*S+9);
            }
            return line[1];
        });
        // Layered paper mountains. The distant ridges shift least.
        for(let l=0;l<4;l++){
            const n=min(36,max(14,Math.ceil(w/52))),unit=w/n;
            const row=[];
            for(let i=-2;i<=n+2;i++){
                const x=unit*i+xShift*(.3+l*.45);
                const y=base-h*(.24-l*.087+.064*cos(i*.77-l*.88)+.04*cos(i*1.6)+.095*rand());
                row.push([x,y]);
            }
            const surface=['#ffdec1','#ad99b5','#596496','#2b396b'][l];
            const dark=['#ad728e','#826488','#494f76','#16264f'][l];
            poly([...row,[w,h],[0,h]],surface);
            for(let j=1;j<row.length-1;j++){
                const [x,y]=row[j], next=row[j+1];
                if(y<next[1])poly([[x,y],next,[x+unit*1.76,y+h*.2],[x+.22*unit,y+h*.074],[x+.03*unit,y+h*.088]],dark);
            }
        }
        poly([[0,base],[w*.65,base-.012*h],[w,base-.09*h],[w,h],[0,h]],gradient(0,base-.06*h,0,h,'#f1bec6','#697caa','#12224b'));
        const left=small?.18:.12,right=small?.85:.88;
        function antenna(f,size,tilt,detail){
            view(12,11,.17,.31,base/h,.45);
            unit*=size;
            cx=f*w+xShift*2.3;
            if(detail) unit*=small?.765:.88;
            oval(cx,base,unit*3.5,unit*.28,'#4c427282');
            for(let j=0;j<4;j++) {
                const a=j*PI/2;
                wire([[1.88*cos(a),0,1.88*sin(a)],[0,3,0]],'#253052',size*4.5);
            }
            cone(0,0,0,1.12,.53,3.13,'#9d99ab',12);
            cone(0,2.67,0,.77,.77,.24,'#e95931',12);
            const dish=(r,a)=>{
                const v=r*r*.139;
                return [r*cos(a)*cos(tilt)-v*sin(tilt),3+r*cos(a)*sin(tilt)+v*cos(tilt),r*sin(a)];
            };
            const focus=[-3.91*sin(tilt),3+3.91*cos(tilt),0];
            const N=detail?36:18;
            for(let j=0;j<N;j++) {
                const a=tau*j/N,b=tau*(j+1)/N;
                for(let k=0;k<4;k++) {
                    const v=k*.84;
                    face([dish(v,a),dish(v+.84,a),dish(v+.84,b),dish(v,b)],tint(j%2?'#ffe5c9':'#efedfc',.87+.15*cos(a)-.047*k));
                }
                wire([dish(0,0),dish(1.68,a),dish(3.36,a)],'#424275',size*.93,.075);
                if(j%6===0)wire([dish(3.36,a),focus],'#ab94ac',size*1.7);
            }
            const p=project(focus);
            if(detail){
                const [x,y]=targets[channel];
                const d=clamp(1-abs(receiver-signal)*2);
                c.globalAlpha=d*.77;
                stroke([p,[x,y]],'#ffd27c',1);
                for(let i=0;i<4;i++){
                    const f=(i/4+t*.34)%1;
                    const dx=mix(p[0],x,f),dy=mix(p[1],y,f);
                    glow(dx,dy,14,'#fec14f');oval(dx,dy,2,2,'#fffcdb');
                }
                c.globalAlpha=1;
            }
            paint();
            glow(p[0],p[1],9*size,'#ff420f');
            oval(p[0],p[1],2.7*size,2.7*size,'#ffeadd');
        }
        antenna(left,.46,.56-receiver*.34,false);
        antenna(right,.6,-.74-receiver*.23,false);
        if(!small){
            view(12,11,.09,-.13,base/h);
            cx=w*.715+xShift*2.2;
            cottage(.1,0,0,.85,'#e95327','#fff8e6');
            cottage(-2,.03,0,.54,'#ed9d4d','#fff8e6');paint();
        }
        antenna(.47,1.01,-receiver*1.29+.12*lift+.16*pan,true);
        // Radio trace doubles as the lower edge of the panorama.
        const trace=[];
        for(let i=0;i<=w;i+=1.5) {
            const f=i/w;
            const pow=exp(-((f-[.18,.52,.84][channel])**2)*187);
            const A=1+(2+14*pow)*(1+sin(27*f+t*4));
            trace.push([i,h-9.5-min(25,A)*(.61+.21*cos(f*69+t*5))*(.68+.36*cos(f*4.25))*(1+sin(i*4+t*12))]);
        }
        stroke(trace,'#ffc596c5',1.1);
    }

    const scenes={alpine,marina,dunes,fjord,tokyo,boreal,sakura,windmill,redwood,delta,atelier,fort,volcano,vault,tundra,galaxy,orbit,circuit,parade,abyss};
    function draw() {
        if (!w || !h) return;
        phase=progress*progress*(3-2*progress);
        seed=97;
        c.clearRect(0,0,w,h);
        c.lineJoin='round';
        scenes[name]();
        paint();
    }
    function resize() {
        w=host.clientWidth; h=host.clientHeight;
        if (!w || !h) return;
        const ratio=min(devicePixelRatio,2,sqrt(1400000/(w*h)));
        canvas.width=round(w*ratio); canvas.height=round(h*ratio);
        c.setTransform(ratio,0,0,ratio,0,0);
        draw();
    }
    function animate(now) {
        frame=0;
        if (!visible || document.hidden) return;
        const moving=!paused && !reduce.matches;
        const destination=name==='abyss'?meter.valueAsNumber/100:+active;
        const changing=abs(pan-tx)+abs(lift-ty)+abs(receiver-signal)>.001 || progress!==destination;
        if (now-last>(changing?24:55)) {
            const dt=min(.08,(now-last)*.001);
            if (moving) {
                const boost={circuit:3,orbit:3.5,windmill:3.1,sakura:2,volcano:.75,tokyo:.5};
                t+=dt*(1+phase*(boost[name]||0));
            }
            progress+=clamp(destination-progress,-dt*1.1,dt*1.1);
            receiver=mix(receiver,signal,.13);
            pan=mix(pan,tx,.26); lift=mix(lift,ty,.26);
            last=now;
            draw();
        }
        if (changing || moving) frame=requestAnimationFrame(animate);
    }
    function sync() {
        cancelAnimationFrame(frame);
        frame=0;
        button.hidden=reduce.matches;
        button.textContent=paused?'▶':'Ⅱ';
        button.setAttribute('aria-label',paused?'Play scene':'Pause scene');
        last=performance.now();
        if(reduce.matches){progress=name==='abyss'?meter.valueAsNumber/100:+active;receiver=signal;draw();}
        else if ((!paused || progress!==+active) && visible && !document.hidden) frame=requestAnimationFrame(animate);
    }
    function move(x,y,instant) {
        tx=clamp(x,-1,1); ty=clamp(y,-1,1);
        if (reduce.matches || instant) {
            pan=tx; lift=ty; draw();
        } else if (!frame) frame=requestAnimationFrame(animate);
    }
    canvas.onpointerdown=e=>{
        if (e.button || drag) return;
        drag={x:e.clientX,y:e.clientY,tx,ty,id:e.pointerId};
        canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove=e=>{
        if (drag && drag.id===e.pointerId) {
            if(hypot(e.clientX-drag.x,e.clientY-drag.y)>5) drag.moved=true;
            move(drag.tx+(e.clientX-drag.x)*3/w,drag.ty+(e.clientY-drag.y)*2/h);
        } else if (!drag && !reduce.matches && e.pointerType==='mouse') {
            const r=canvas.getBoundingClientRect();
            move((e.clientX-r.left)/w-.5,(e.clientY-r.top)/h-.5);
        }
    };
    canvas.onpointerup=e=>{
        if (drag && drag.id===e.pointerId && !drag.moved) {
            if(name==='tundra'){
                const r=canvas.getBoundingClientRect();
                channel=clamp(floor(3*(e.clientX-r.left)/r.width),0,2)-1;
            }
            trigger();
        }
    };
    canvas.onlostpointercapture=()=>{ drag=null; };
    canvas.onpointerleave=()=>{if (!drag && !reduce.matches) move(0,0);};
    canvas.onkeydown=e=>{
        const steps={ArrowLeft:[-.26,0],ArrowRight:[.26,0],ArrowDown:[0,.25],ArrowUp:[0,-.25]};
        if (e.key==='Home') {if(name==='orbit'){meter.value=74;trim=.74;}setEffect(false);move(0,0,true);}
        else if(e.key==='Enter'||e.key===' ') {if(!e.repeat)trigger();}
        else if (steps[e.key]) move(tx+steps[e.key][0],ty+steps[e.key][1],true);
        else return;
        e.preventDefault();
    };
    button.onclick=()=>{paused=!paused;sync();};
    host.append(canvas,button,effect);
    if(instrument){
        const control=document.createElement('div');
        control.className='world-panel';
        if(name==='tundra'){
            for(const [i,text] of signals.entries()){
                const station=document.createElement('button');
                station.type='button';
                station.dataset.station=i;
                station.textContent=text;
                station.onclick=()=>{channel=i-1;setEffect(true);};
                control.append(station);
            }
            effect.textContent='Next signal';
        }else{
            const label=document.createElement('label');
            label.textContent=name==='orbit'?'Twist':'Depth';
            meter=document.createElement('input');
            meter.type='range';meter.min=0;meter.max=100;
            meter.value=name==='orbit'?74:0;
            meter.setAttribute('aria-label',name==='orbit'?'Twist tunnel':'Dive depth');
            indicator=document.createElement('output');
            meter.oninput=()=>{
                if(name==='orbit')trim=meter.valueAsNumber/100;
                else {
                    progress=meter.valueAsNumber/100;
                    active=progress>=.5;
                    effect.textContent=actions.abyss[+active];
                    canvas.setAttribute('aria-label',spec.note+'. Press Enter to '+effect.textContent.toLowerCase()+'.');
                }
                draw();
            };
            label.append(meter,indicator);
            control.append(label);
        }
        control.append(effect,button);
        host.append(control);
    }
    setEffect(false);
    const size=new ResizeObserver(resize);
    const viewObserver=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    size.observe(host);
    viewObserver.observe(host);
    reduce.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    return function cleanup() {
        cancelAnimationFrame(frame);
        size.disconnect(); viewObserver.disconnect();
        reduce.removeEventListener('change',sync);
        document.removeEventListener('visibilitychange',sync);
        host.replaceChildren();
    };
};
