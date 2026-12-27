// Local mechanisms for the five illustrated stages. The shared studio handles
// canvas sizing, WebGL cleanup, visibility and reduced-motion changes.
import {matrix} from '../objects/renderer.js?v=103';
const {cos,sin,PI,abs,min,max}=Math, tau=2*PI;
const rnd=i=>(sin(i*786.3+1)*8768.31%1+1)%1;
const clamp=x=>min(1,max(0,x));
const dot=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
const line=(c,pts,color,l=1)=>{
    c.beginPath();for(let p of pts)c.lineTo(...p);c.strokeStyle=color;c.lineWidth=l;c.stroke()
};
function gradient(c,h,...colors){
    const g=c.createLinearGradient(0,0,0,h);
    colors.forEach((clr,i)=>g.addColorStop(i/(colors.length-1),clr));return g;
}
function stars(c,w,h,n,phase=0){
    for(let i=1;i<=n;i++){
        const x=((rnd(i)+phase)%1+1)%1*w,y=h*rnd(i+800),r=rnd(i+900)**4*1.1+.35;
        dot(c,x,y,r,i%6?'#fffce1ac':'#ffcc86');
        if(i%29===0){
            line(c,[[x-4,y],[x+4,y]],'#fffadaba');line(c,[[x,y-5],[x,y+5]],'#fffadae8')
        }
    }
}
const btn=(label,i)=>'<button type="button" data-key="'+i+'">'+label+'</button>';
const scenes={
    jet:['Jet formation. Drag to bank the aircraft. Press Enter for the next formation.', ['Chevron','Echelon','Split'],flight],
    orbiter:['Satellite and service module. Drag to orbit. Press Enter to dock or release.', ['Dock','Fold arrays'],rendezvous],
    observatory:['Brass telescope. Drag to aim. Press Enter to change the planet.', ['Saturn','Moon','Jupiter'],observatory],
    circuit:['Grand Prix circuit. Drag to scrub through a lap. Press Enter to play or pause.', ['Run lap','1×'],race],
    monitor:['Television carousel. Drag or press the arrow keys to tune the next set.', ['‹','›'],broadcast]
};
export function mount(host,spec,start){
    const key=spec.id.slice(4),[label,buttons,create]=scenes[key];
    const range=key==='circuit'?'<input aria-label="Lap position" type="range" min="0" max="1000" value="0">':'';
    const status=key==='monitor'?'<output aria-live="polite"></output>':'';
    const markup='<div class="diorama"><canvas class="wash" aria-hidden="true"></canvas><canvas tabindex="0" class="model" role="button" aria-label="'+label+'"></canvas></div><div class="console10">'+btn(buttons[0],0)+range+status+buttons.slice(1).map((v,i)=>btn(v,i+1)).join('')+'</div>';
    start({scene:{markup,stillLabel:label.split('.')[0],setup(api){
        const {q,on,all,request,canvas,createLayer,reduce}=api;
        const layer=createLayer('.wash'),keys=all('[data-key]');
        const app=create({...api,keys,layer});
        const surface=key==='circuit'?q('.diorama'):canvas;
        function choose(i){app.choose(i);request()}
        keys.forEach((b,i)=>on(b,'click',()=>choose(i)));
        let drag;
        on(surface,'pointerdown',e=>{
            if(!e.isPrimary||e.button!==0)return;
            drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
            surface.setPointerCapture(e.pointerId)
        });
        on(surface,'pointermove',e=>{
            if(e.pointerId!==drag?.id)return;
            const dx=e.clientX-drag.x;
            if(abs(dx)>3){
                app.turn(dx/layer.w);drag.x=e.clientX;drag.moved=true;request()
            }
        });
        on(surface,'pointerup',e=>{
            if(drag?.id!==e.pointerId)return;
            if(!drag.moved&&abs(e.clientY-drag.y)<6)choose();
            app.release?.();request();drag=null
        });
        on(surface,'lostpointercapture',()=>{drag=null;app.release?.();request()});
        on(canvas,'keydown',e=>{
            if(e.key==='Enter'||e.key===' ')choose();
            else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
                app.turn((e.key==='ArrowLeft'?-1:1)*(key==='monitor'?.29:.06));
                app.release?.();request();
            }else return;
            e.preventDefault()
        });
        let time=0;
        return {...app,fallback(){
            if(key!=='circuit')q('.console10').hidden=true;
        },frame(dt,still){
            if(!still)time+=dt*.001;
            return app.render(time,still?1:1-Math.exp(-dt*.006),dt,reduce.matches)
        }};
    }}});
    return ()=>{};
}
function selected(keys,i){
    keys.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)))
}
function flight({keys,model,layer}){
    let target=0,bank=0,t=0,layout=0;
    const formations=[[[-3.09,1.5,-.7,.62],[1.53,0,1,1],[-3.25,-1.63,.4,.62]],
        [[-3,1.4,-.8,.65],[0,0,0,.88],[3,-1.4,.8,.65]],
        [[2.65,1.7,-1,.63],[-1,0,0,.96],[2.7,-1.76,.4,.63]]];
    let poses=formations[0].map(p=>[...p]);
    selected(keys,0);
    const pose=i=>{
        const [x,y,z,s]=poses[i];
        return [x,y+.12*sin(t*1.45+i),z,.02,1.06+(layout===2?(i-1)*.36:0),.12+.09*sin(t*.63+i)+bank,s,s,s];
    };
    return {
        build(g){
            for(let i=0;i<3;i++)model.build({...g,group:(_,fn)=>g.group(()=>pose(i),fn)});
        },
        choose(i=(layout+1)%3){layout=i;target=0;selected(keys,i)},
        turn(dx){target=max(-.68,min(.68,target+dx*3))},
        render(time,k){
            t=time;bank+=(target-bank)*k;
            poses.forEach((p,i)=>p.forEach((v,j)=>p[j]+=(formations[layout][i][j]-v)*k));
            return {size:[11.4,6.25],view:[0,.48,-.02],run:true}
        },
        project(p){
            const {ctx:c,w,h}=layer;
            c.clearRect(0,0,w,h);
            dot(c,w*.835,h*.29,.224*min(w,h),'#ffe9a2');
            for(let i=0;i<24;i++){
                const x=(((rnd(i)-t*.012)%1+1)%1*1.3-.1)*w,y=h*(rnd(i+234)*.73+.06);
                const s=min(w,h)*(.025+.052*rnd(i+322));
                c.fillStyle='#ffffff68';c.beginPath();c.ellipse(x,y,2.5*s,s*.19,0,0,tau);c.fill();
                dot(c,x,y-s*.31,s*.46,'#ffffff5f');dot(c,x+s*.49,y-s*.23,s*.32,'#ffffff5f');
            }
            for(let i=0;i<3;i++){
                const a=matrix(pose(i));
                const [x,y]=p(a[12]-2.6*a[8],a[13]-2.6*a[9],a[14]-2.6*a[10]);
                const smoke=['#ec422e','#fffdf4','#1b58c4'][i];
                const ribbon=(s,d)=>[x-s*(x+40),y+s*h*(.23+.13*(i-1))+h*.1*s*sin(4*s+t*.48)+d*(4+16*s)];
                c.fillStyle=smoke;c.beginPath();
                for(const d of [-1,1])for(let j=0;j<=48;j++)c.lineTo(...ribbon(d<0?j/48:1-j/48,d));
                c.fill();for(let j=0;j<57;j++){
                    const s=j/57;dot(c,...ribbon(s,.9*sin(j*9+t)),2+s*10,smoke+'60');
                }
            }
        }
    }
}
function rendezvous({model,keys,layer}){
    let dock=false,fold=false,join=0,wings=0,yaw=0;
    return {
        build(g){
            model.build(g);
            const up={axis:'y',m:1};
            g.group(()=>[0,-3.43+join*1.02,0,0,(1-join)*1.25,0],()=>{
                g.disc([0,0,0],1.14,.97,'#c2c8d7',up);
                g.disc([0,.41,0],1.18,.17,'#f18a2c',up);
                g.disc([0,.63,0],.74,.32,'#353d58',up);
                g.ring([0,.82,0],.61,.087,'#cfe4fa',up);
                for(let i=0;i<12;i++){
                    const a=i*PI/6;
                    g.ball([1.14*sin(a),.02,1.14*cos(a)],.09,'#ffe39a',{m:4})
                }
                for(let s of [-1,1]){
                    g.rod([0,0,0],[s*2.2,0,0],.13,'#ce9f6c');
                    g.disc([s*2,0,0],.44,1.13,'#f4eddb',up);
                    g.disc([s*2,.42,0],.45,.11,'#cb5936',up);
                }
            });
        },
        choose(i=0){
            if(i)fold=!fold;
            else dock=!dock;
            keys[0].textContent=dock?'Undock':'Dock';
            keys[1].textContent=fold?'Deploy arrays':'Fold arrays';
        },
        turn(dx){yaw+=dx*4},
        render(t,k){
            join+=(Number(dock)-join)*k*.9;wings+=(Number(fold)-wings)*k;
            if(k===1)join=Number(dock);
            const {ctx:c,w,h}=layer;c.clearRect(0,0,w,h);
            stars(c,w,h,240,t*.001);
            c.save();c.translate(w*.51,h*.51);c.rotate(-.24);
            for(let i=0;i<4;i++){
                c.beginPath();c.ellipse(0,0,w*(.32+i*.064),h*(.27+i*.054),0,0,tau);
                c.strokeStyle=i===2?'#ffe1a888':'#ffebd932';c.stroke();
                const a=t*.17+i*2+.31;dot(c,cos(a)*w*(.32+i*.064),sin(a)*h*(.27+i*.054),i===2?5:2,'#ffe896');
            }
            c.restore();
            const r=min(w*.44,h*.95),x=w*.975,y=h*1.16;
            c.save();c.translate(x,y);c.rotate(.24);
            c.shadowBlur=38;c.shadowColor='#fe924d';dot(c,0,0,r,'#ffc37e');c.shadowBlur=0;c.clip();
            c.translate(0,-r);c.fillStyle=gradient(c,r,'#ffdd92','#e46549','#8c3151','#38143b','#181124');c.fillRect(-r,0,2*r,r*2);
            for(let i=0;i<120;i++){
                c.beginPath();c.ellipse((rnd(i)*2-1)*r,r*rnd(i+18),r*rnd(i+66)*.39,r*rnd(i+14)*.028,0,0,tau);c.fillStyle=i%2?'#ffd09924':'#5718442b';c.fill()
            }
            c.restore();
            return {view:[yaw-.51+.12*sin(t*.4),.28,.35],size:[8.6,6.64],offset:[0,1-.5*join],t:wings,run:true}
        }
    }
}
function observatory({layer,keys}){
    let current=0,aim=0,yaw=0;
    selected(keys,0);
    return {
        turn(dx){yaw=min(.48,max(-.62,yaw+dx*2))},
        choose(i=(current+1)%3){current=i;selected(keys,i)},
        render(t,k){
            aim+=(current*.45-aim)*k;
            const {ctx:c,w,h}=layer;c.clearRect(0,0,w,h);
            stars(c,w,h,250,-t*.0014);
            const x=w*.73,y=h*.43,r=min(w*.202,h*.368);
            c.save();c.translate(x,y);c.rotate(-.24+yaw*.36);
            for(let i=0;i<90;i++){
                c.rotate(tau/90);line(c,[[0,r+4],[0,r+(i%5?8:15)]],'#fddaa979')
            }
            c.rotate(.12);c.shadowBlur=40;c.shadowColor='#8ed1cc';dot(c,0,0,r,'#173e42');c.shadowBlur=0;
            c.strokeStyle='#fae1a6';c.lineWidth=1;c.stroke();c.clip();
            c.translate(-r,-r);stars(c,2*r,2*r,110,yaw*.34);c.translate(r,r);
            const radius=r*[.44,.62,.64][current];
            if(current===0){
                c.beginPath();c.ellipse(0,0,r*.74,r*.154,0,0,tau);
                c.lineWidth=r*.19;c.strokeStyle='#f5d1a1';c.stroke()
            }
            c.save();c.translate(0,-radius);dot(c,0,radius,radius,gradient(c,radius*2,...[
                ['#fff4be','#edac6d','#cc694a','#6e333a'],['#fffde0','#e8dfc3','#b0b398','#69797b'],['#fae6ca','#ad5135','#fcdeb1','#de764c','#82423e']
            ][current]));c.clip();
            for(let j=0;j<60;j++){
                const mx=radius*((rnd(j)*2+t*.03+yaw+2)%2-1),my=radius*2*rnd(j+45);
                if(current===1)dot(c,mx,my,radius*.125*rnd(18+j),'#77745845');
                else {c.fillStyle=j%2?'#76322e2a':'#fff1bc35';c.fillRect(-radius,my,radius*2,radius*.043*rnd(j))}
            }
            if(current===2){c.beginPath();c.ellipse(radius*.35,radius*1.34,.26*radius,.116*radius,0,0,tau);c.fillStyle='#9b3d23';c.fill()}
            c.restore();
            if(!current)for(let i=0;i<12;i++){
                c.beginPath();c.ellipse(0,0,r*(.65+i*.015),r*(.08+i*.013),0,0,PI);c.lineWidth=r*.015;c.strokeStyle=i%3?'#ffdfad':'#c49266';c.stroke()
            }
            c.restore();
            return {view:[1.09+yaw,.03,0],size:[9.6,4.8],offset:[-2.15,-.1],run:true,t:aim}
        }
    }
}
function race({q,keys,on,layer,request,reduce,canvas}){
    const slider=q('input'),path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d','M 118 251 L 556 251 C 721 251 719 110 621 110 L 547 110 C 432 110 488 44 371 44 L 154 44 C 96 44 92 115 183 115 L 307 115 C 381 115 371 175 311 175 L 107 175 C 24 175 33 251 118 251 Z');
    const length=path.getTotalLength();
    const point=f=>path.getPointAtLength(((f%1+1)%1)*length);
    let pos=.11,playing=false,speed=1;
    function sync(){
        const label=reduce.matches?'Step lap':playing?'Pause':'Run lap';
        if(keys[0].textContent!==label)keys[0].textContent=label;
        if(keys[1].textContent!==speed+'×')keys[1].textContent=speed+'×';
        slider.value=Math.round(pos*1000)
    }
    on(slider,'input',()=>{pos=slider.value/1000;playing=false;sync();request()});
    function track(){
        const {w,h,ctx:c}=layer;c.clearRect(0,0,w,h);
        c.save();c.scale(w/740,h/308);
        for(let i=0;i<640;i++){
            const x=rnd(i)*740,y=rnd(i+500)*308;
            dot(c,x,y,rnd(i+68)*1.7,'#daf38640')
        }
        for(const [x,y] of [[18,164],[47,66],[385,142],[526,169],[691,53],[669,285],[187,301]]){
            for(let i=0;i<22;i++){
                const a=x+32*sin(i)*rnd(15+i),b=y+26*cos(i*6.2),r=rnd(i)*7+5;
                dot(c,a+4,b+6,r,'#13221b61');dot(c,a,b,r,'#185840');dot(c,a-2,b-3,r*.76,i%3?'#449b4f':'#8fb844')
            }
        }
        const loop=new Path2D(path.getAttribute('d'));
        for(const [color,size,dash] of [['#c2bf91',61],['#fff7ed',51],['#ed4936',51,[10,10]],['#26303b',42],['#384250',33],['#eff8fa80',1,[8,8]]]){
            c.lineWidth=size;c.setLineDash(dash||[]);c.strokeStyle=color;c.stroke(loop)
        }
        for(let i=0;i<4;i++)for(let j=0;j<10;j++){
            c.fillStyle=(i+j)%2?'#fff':'#222';c.fillRect(483+i*4,231+j*4,4,4)
        }
        for(let i=0;i<6;i++){
            c.fillStyle='#142934';c.fillRect(384+i*32,188,30,31);
            c.fillStyle=i%2?'#e84233':'#f3ebdf';c.fillRect(380+i*32,183,30,24);
            c.fillStyle='#fff8';c.fillRect(380+i*32,183,30,5);
        }
        c.restore()
    }
    sync();
    return {
        resize:track,
        choose(i=0){if(i)speed=speed===1?2:speed===2?.5:1;
            else if(reduce.matches)pos=(pos+.1*speed)%1;else playing=!playing;sync()},
        turn(dx){pos=(pos+dx*.6+1)%1;playing=false;sync()},
        render(t,k,dt,still){
            if(still)playing=false;
            if(playing)pos=(pos+dt*.000071*speed)%1;
            sync();
            const {w,h}=layer,p=point(pos),a=point(pos-.009),b=point(pos+.009);
            canvas.style.left=p.x/7.4+'%';canvas.style.top=p.y/3.08+'%';
            return {view:[Math.atan2((b.x-a.x)*w/740,(b.y-a.y)*h/308),1.13,0],size:[5.4,5.4],run:playing}
        }
    }
}
function broadcast({keys,q,layer}){
    const palette=['#fa7952','#7edcca','#ad95ed','#ffce4e','#f795c9'];
    const titles=['Sunset','Test card','Luna','Valley','Wave'];
    let target=0,angle=0,frame=0;
    const mod=x=>(x%5+5)%5;
    const name=q('output');
    function update(){name.textContent=titles[mod(Math.round(target))]}
    update();
    keys[0].setAttribute('aria-label','Previous channel');keys[1].setAttribute('aria-label','Next channel');
    function screen(c,i){
        c.fillStyle=gradient(c,320,'#1c195d','#924495','#ff8181','#ffdd7b');
        c.fillRect(0,0,320,320);
        if(i===1)['#fcf8db','#ffbd4d','#39cde8','#b9da4b','#eb4199','#dd3b2b','#4744bc'].forEach((color,j)=>{c.fillStyle=color;c.fillRect(j*46,0,46,320)});
        if(i===2){c.fillStyle='#291968';c.fillRect(0,0,320,320);stars(c,320,320,100);dot(c,165,159,89,'#ffea98');dot(c,203,132,76,'#291968')}
        if(i===0||i===3){
            dot(c,156,141,88,'#ffed96');
            for(let j=0;j<5;j++)for(let x=0;x<320;x+=4){
                const y=i===0?180+30*j:155+35*j+30*sin(x*.022+j*4)+12*cos(x*.07+j);
                c.fillStyle=['#ec6662','#b44167','#6d2d78','#39276a','#1f194d'][j];
                c.fillRect(x,y,4,320-y);
                if(!i&&abs(x-155)<95-17*j&&sin(x*.1+j)*cos(x*.062-j)>.03){c.fillStyle='#ffce81';c.fillRect(x,y+7,4,6)}
            }
        }
        if(i===4)for(let j=0;j<16;j++)line(c,Array.from({length:81},(_,x)=>[x*4,131+55*sin(x*.1+j*.35)+j*9]),'#79fff0',4);
        c.fillStyle='#261945';c.fillRect(11,11,89,36);c.fillStyle='white';c.font='bold 23px monospace';c.fillText('CH 0'+(i+1),18,37);
        c.fillStyle='#30183332';for(let y=0;y<320;y+=6)c.fillRect(0,y,320,2)
    }
    return {
        build(g){
            palette.forEach((clr,i)=>g.group(()=>{
                const a=(i-angle)*tau/5;
                return [4.3*sin(a),.49*cos(a)-.2,3.8*cos(a)-1.1,0,-.56*sin(a),-.075*sin(a),.87,.87,.87];
            },()=>{
                const ink='#2e2245';
                g.box([0,0,-.22],[3.59,2.76,1.86],ink,.3);
                g.box([0,0,.26],[3.8,2.94,1.46],clr,.28);
                g.box([-.36,0,1.036],[2.76,2.54,.31],ink,.21);
                g.print([-.36,0,1.207],2.46,2.22,c=>screen(c,i));
                for(let j=0;j<2;j++){
                    g.disc([1.39,.82-j*.68,1.04],.28,.2,ink);
                    g.disc([1.39,.82-j*.68,1.18],.207,.14,'#fff2c9');
                    g.box([1.39,.82-j*.68,1.26],[.06,.32,.04],ink,.01,{rot:[0,0,.65-j]})
                }
                for(let j=0;j<5;j++)g.box([1.39,-.39-j*.147,1.01],[.53,.058,.076],ink,.024);
                for(const s of [-1,1]){
                    g.box([s*1.29,-1.56,0],[.44,.23,.91],ink,.068);
                    g.rod([0,1.43,0],[s*.88,2.16,0],.038,ink);
                    g.ball([s*.88,2.16,0],.087,clr);
                }
            }))
        },
        choose(i=1){target+=i?1:-1;update()},
        turn(dx){target-=dx*3.65;angle=target;update()},
        release(){target=Math.round(target);update()},
        render(t,k){
            angle+=(target-angle)*k;
            frame=Math.abs(target-angle);
            const {ctx:c,w,h}=layer;c.clearRect(0,0,w,h);
            for(let i=0;i<5;i++){
                const a=(i-angle)*tau/5;
                c.beginPath();c.ellipse(w*(.5+.309*sin(a)),h*(.76-.063*cos(a)),w*.128,h*.062,0,0,tau);c.fillStyle='#42296126';c.fill()
            }
            return {view:[0,.22,0],size:[13.4,5.36],offset:[0,-.16],run:frame>.0005}
        }
    }
}
