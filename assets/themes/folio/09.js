// Five silent, tactile studies. All GPU resources and listeners belong to stage.js.
const {sin,cos,PI}=Math, turn=2*PI;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const white='#fff2ce',ink='#16212d',red='#fc4b23',gold='#ffb31f',mint='#49dfca';
const up={axis:'y'},steel={m:1};
function cassette({group,box,disc,ring,label,rod},s){
    const shell='#16434c';
    group(()=>[-s.v*.57,0,-s.v*1.42],()=>{
        box([0,0,0],[4.46,2.87,.24],shell,.14);
        box([0,.2,.115],[4.17,2.09,.057],ink,.095);
        for(const sign of [-1,1]){
            disc([sign*1.87,-1.02,.17],.118,.23,white);
            for(let i=0;i<18;i++)box([sign*2.17,-.91+i*.105,.13],[.064,.055,.045],mint,.012);
        }
    });
    for(const sign of [-1,1]){
        const x=sign*.93;
        group(()=>[0,0,.2,0,0,s.clock*sign],()=>{
            disc([x,.18,.07],.873,.17,'#392422');
            for(let i=0;i<8;i++)ring([x,.18,.153],.52+i*.045,.009,'#75473d');
            disc([x,.18,.19],.494,.097,white);
            disc([x,.18,.25],.333,.07,ink);
            ring([x,.18,.3],.369,.036,gold);
            for(let i=0;i<6;i++){
                const a=turn*i/6;
                box([x+.27*cos(a),.18+.27*sin(a),.29],[.138,.089,.067],white,.016,{rot:[0,0,a]});
            }
        },[x,.18,.25]);
    }
    group(()=>[s.v*.57,0,s.v*1.3],()=>{
        // Four rails leave actual apertures over the reels.
        box([0,1.054,.672],[4.46,.766,.15],white,.08);
        box([0,-.876,.672],[4.46,1.117,.15],red,.08);
        for(const sign of [-1,1])box([sign*1.925,.174,.672],[.61,1.09,.15],white,.06);
        for(let i=0;i<3;i++)box([0,-.429-i*.133,.759],[4.354,.132,.017],[gold,mint,ink][i],.006);
        label([-.11,1.069,.763],'M A G N E T I C    /    S T E R E O',2.58,.244,ink);
        box([-1.717,1.069,.771],[.447,.446,.048],ink,.05);
        label([-1.717,1.07,.804],'A',.21,.31,white);
        label([1.634,1.068,.765],'C60',.57,.348,ink);
        box([0,-1.167,.82],[2.971,.484,.15],shell,.07);
        for(const a of [-1,-.58,.58,1])disc([a*1.17,-1.169,.901],.108,.061,ink);
        for(let i=0;i<12;i++)box([-.39+i*.072,-1.16,.908],[.035,.29,.026],mint,.01);
    });
    for(const x of [-2.026,2.026])for(const y of [-1.237,1.237]){
        group(()=>[s.v*.66,0,2.23*s.v,0,0,s.v*PI*2],()=>{
            rod([x,y,.34],[x,y,.75],.045,'#abc1bd',steel);
            disc([x,y,.769],.083,.057,'#b6c1c5',steel);
            for(let i=0;i<2;i++)box([x,y,.798],[.109,.019,.005],ink,.003,{rot:[0,0,i*PI/2]});
        },[x,y,.72]);
    }
}
function turntable(g,s,model){
    const {disc,ring,box,group}=g;
    let n=0;
    model.build({...g,group(_,fn,pivot){
        if(n++===0)group(()=>[0,0,0,0,s.clock,0],fn,pivot);
        else group(()=>[0,-.167*s.v,0,0,-.52*s.v,0],fn,pivot);
    }});
    // Strobe dots travel around the platter with the hand-spun label.
    group(()=>[0,0,0,0,s.clock,0],()=>{
        for(let i=0;i<54;i++){
            const a=i*turn/54;
            disc([-.46+1.603*cos(a),.311,1.603*sin(a)],.018,.012,i%6?white:red,{...up,steps:3});
        }
        ring([-.46,.318,0],.556,.007,gold,up);
        for(let j=0;j<3;j++)disc([-.74+.091*j,.356,.061],.027,.024,white,up);
    },[-.46,0,0]);
    for(let j=0;j<7;j++)box([1.902,.127,-.319+j*.113],[.23,.041,.051],j<2?red:ink,.006);
    for(let j=0;j<3;j++)disc([-2.047+j*.216,.148,1.555],.082,.091,j?ink:red,up);
}
const patterns=[
    ['0110110','1111111','1111111','0111110','0011100','0001000'],
    ['1000001','0100010','1111111','1011101','0111110','1100011'],
    ['0001000','0011100','1111111','0111110','0010100','0100010']
].map(rows=>rows.join('').split('').map(Number));
function keybed({group,box,disc,label},s){
    box([0,-.33,0],[5.67,.646,4.926],'#6841c5',.324);
    box([0,-.228,0],[5.605,.591,4.836],'#c7aeff',.257);
    box([0,.053,0],[5.292,.119,4.56],'#44395f',.17);
    label([0,-.32,2.48],'P I X E L    /    M C',1.632,.206,white);
    for(let i=0;i<42;i++){
        const x=(i%7-3)*.738,z=(Math.floor(i/7)-2.5)*.739;
        const color=['#fa4e86','#ff6554','#fe9b45','#ffcb40','#88e98d','#66e5e2','#8896ff'][i%7];
        // The moving cap slides into its white surround.
        box([x,.26,z],[.696,.31,.696],'#fff6e9',.104);
        group(()=>[0,s.values[i]*.555,0],()=>{
            box([x,.093,z],[.624,.627,.624],color,.095);
            disc([x,.414,z],.094,.014,white,up);
        });
    }
}
function wavebed({group,box},s){
    const colors=['#ff4512','#ff6214','#ff9628','#ffe830','#b8ff36','#5afdb9','#44bcff','#8172ff','#ce7cff'];
    for(let j=0;j<9;j++)for(let i=0;i<23;i++){
        const x=(i-11)*.377,z=(j-4)*.409;
        group(()=>{
            const h=s.values[i]*1.58*(.48+.48*cos(j*.752-i*.382+s.clock))+.16;
            return [0,-.767,0,0,0,0,1,h,1];
        },()=>box([x,.5,z],[.327,1,.343],colors[j],.036,{steps:2}));
    }
}
function sea({ctx:c,w,h},s){
    if(!w||!h)return;
    c.clearRect(0,0,w,h);
    const t=s.clock,depth=s.v;
    c.fillStyle='rgba(0,9,54,'+depth*.58+')';c.fillRect(0,0,w,h);
    // Successive contours are sampled in world space to vary the parallax.
    for(let k=0;k<4;k++){
        const y=h*(.66+k*.095-depth*.12);
        c.fillStyle=['#096993','#095478','#063958','#04273e'][k];
        c.beginPath();c.moveTo(0,h);
        for(let x=0;x<=w+3;x+=3){
            const u=x*.017+depth*(k+1)+k*7;
            c.lineTo(x,y+sin(u)*22+sin(u*2.4)*7+sin(u*6)*2+sin(x/w*PI)*48);
        }
        c.lineTo(w,h);c.fill();
        for(let j=0;j<60;j++){
            const x=w*((j*.618+k*.38)%1),m=1-Math.sin(x/w*PI);
            if(m<.22||k<1)continue;
            const a=(25+78*m)*(1+.47*sin(j*23+k))+depth*42;
            c.beginPath();c.moveTo(x,h);
            c.bezierCurveTo(x-25,h-a*.51,x+31,h-a*.82,x+11*sin(t+j),h-a-18);
            c.bezierCurveTo(x+9,h-a*.64,x-18,h-a*.45,x+16,h);c.fill();
        }
    }
    for(let i=0;i<64;i++){
        const x=((i*.3791)%1)*w,y=((i*.2941-t*.026*(i%3+1)-depth*.17+1000)%1)*h;
        c.strokeStyle='#c5ffff60';c.beginPath();c.arc(x,y,(i%5)*.77+.8,0,turn);c.stroke();
    }
    for(let i=0;i<29;i++){
        const z=2+(i%6),x=w*((.801+.116*sin(i*8)-t*.018+Math.floor(i/16)*.383+500)%1);
        const y=h*(.37+.085*cos(i*5)+Math.floor(i/16)*.22)+sin(i+t)*7;
        c.fillStyle=i%6?'#b4f0dc9c':'#ffbe55';
        c.beginPath();c.ellipse(x,y,z*1.53,z*.53,.055,0,turn);c.fill();
        c.beginPath();c.moveTo(x+z,y);c.lineTo(x+z*2.38,y-z*.89);c.lineTo(x+z*2.38,y+z*.78);c.fill();
    }
    if(s.pulse>0)for(let i=0;i<3;i++){
        const r=((1-s.pulse)*.63+.14-i*.072)*w;
        if(r<=0)continue;
        c.strokeStyle='rgba(173,255,219,'+s.pulse*.79+')';
        c.beginPath();c.arc(w*.47,h*.51,r,0,turn);c.stroke();
    }
}
const scenes={
    tape:['Drag to turn the cassette · Enter to separate its layers',['Assemble','Explode'],[7.1,5.15]],
    vinyl:['Drag to scratch the record · Enter to lower or raise the arm',['Lift arm','Drop arm'],[5.83,5.13]],
    keys:['Tap a cap or use the arrow keys and Space to draw',['Heart','Alien','Star','Clear'],[6.89,6.36]],
    synth:['Drag across the spectrum to sculpt it · Arrow keys adjust a column',['Ripple','Arch','Shuffle','Freeze'],[9.74,4.46]],
    beacon:['Drag to steer · Enter to send out sonar',['Ping sonar','Dive'],[7.13,5.08]]
};
export function mount(host,spec,start){
    const id=spec.id.slice(4),[title,buttons,size]=scenes[id];
    const sub=id==='beacon',vinyl=id==='vinyl',keys=id==='keys',synth=id==='synth',tape=id==='tape';
    const markup=`<div class="f9-stage">
        ${sub?'<canvas class="f9-sea" aria-hidden="true"></canvas>':''}
        <canvas class="model" tabindex="0" role="application" aria-label="${title}"></canvas>
        ${keys||synth?'<i class="f9-focus"></i>':''}
    </div><div class="f9-panel">
    ${tape?'<label>Layers<input type="range" min="0" max="100" value="66"></label>':''}
    ${vinyl?'<output>33 ⅓ rpm</output>':''}
    ${(tape||vinyl?buttons.slice(0,1):buttons).map(b=>'<button type="button">'+b+'</button>').join('')}
    ${vinyl?'<button type="button">45 rpm</button>':''}
    ${sub?'<output>24 m</output>':''}</div>`;
    function setup({q,all,on,canvas,model,request,createLayer,reduce}){
        const b=all('button'),output=q('output'),layer=sub?createLayer('.f9-sea'):null;
        const s={v:tape?.66:vinyl?1:0,clock:.8,pulse:0,values:keys?patterns[0].slice():Array.from({length:23},(_,i)=>.83+.32*sin(i*.65))};
        let goal=s.v,targets=s.values.slice(),speed=1,drag,index=keys?17:11,points=[],yaw=0,pause=false;
        const focus=q('.f9-focus');
        function setGoal(v){
            goal=v;
            if(tape)q('input').value=Math.round(v*100);
            if(tape||vinyl)b[0].textContent=buttons[+(goal<.5)];
            if(sub)b[1].textContent=goal?'Surface':'Dive';
            request();
        }
        function activate(k=0){
            if(keys){
                if(k<3)targets=patterns[k].slice();else targets.fill(0);
            }else if(synth){
                if(k===3){s.clock+=.5;pause=!pause;b[k].textContent=pause?'Resume':'Freeze'}
                else targets=targets.map((_,i)=>k===0?.88+.4*sin(i*.65):k===1?.15+1.37*sin(i*PI/22):.17+Math.random()*1.37);
            }else if(sub&&k===0){s.pulse=1;s.clock+=.35;}
            else if(vinyl&&k===1){
                speed=speed===1?1.35:1;
                output.value=speed===1?'33 ⅓ rpm':'45 rpm';
                b[1].textContent=speed===1?'45 rpm':'33 ⅓ rpm';
                s.clock+=.43;
            }else setGoal(+(goal<.5));
            request();
        }
        b.forEach((el,k)=>on(el,'click',()=>activate(k)));
        if(tape)on(q('input'),'input',e=>setGoal(+e.target.value/100));
        function drawAt(e,first){
            const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
            if(!points.length)return;
            const dist=([a,b])=>Math.hypot(a-x,keys?b-y:0);
            index=points.reduce((best,p,i)=>dist(p)<dist(points[best])?i:best,0);
            if(keys){
                if(first)drag.ink=1-targets[index];
                targets[index]=drag.ink;
            }else targets[index]=clamp(1.9-1.98*y/r.height,.08,1.75);
            request();
        }
        on(canvas,'pointerdown',e=>{
            if(e.button||!e.isPrimary)return;
            canvas.setPointerCapture(e.pointerId);
            drag={x:e.clientX,a:yaw,t:s.clock};
            if(keys||synth)drawAt(e,true);
        });
        on(canvas,'pointermove',e=>{
            if(!drag||!e.isPrimary)return;
            const dx=(e.clientX-drag.x)/canvas.clientWidth;
            if(keys||synth)drawAt(e,false);
            else if(vinyl)s.clock=drag.t+dx*turn*2;
            else yaw=clamp(drag.a+dx*3,-1.52,1.52);
            request();
        });
        on(canvas,'pointerup',e=>{
            if(!drag)return;
            if(!keys&&!synth&&Math.abs(e.clientX-drag.x)<5)activate();
            drag=null;request();
        });
        on(canvas,'lostpointercapture',()=>{drag=null;request()});
        on(canvas,'keydown',e=>{
            const x=+(e.key==='ArrowRight')-+(e.key==='ArrowLeft'),y=+(e.key==='ArrowDown')-+(e.key==='ArrowUp');
            if(e.key==='Enter'||e.key===' '){
                if(keys)targets[index]=1-targets[index];
                else activate(synth?2:0);
            }else if(x||y){
                if(keys)index=clamp(index+x+7*y,0,41);
                else if(synth){index=clamp(index+x,0,22);targets[index]=clamp(targets[index]-.22*y,.08,1.75)}
                else if(vinyl)s.clock+=(x+y)*.51;
                else yaw=clamp(yaw+(x+y)*.21,-1.52,1.52);
            }else return;
            e.preventDefault();request();
        });
        return {
            build(g){
                if(tape)cassette(g,s);
                if(vinyl)turntable(g,s,model);
                if(keys)keybed(g,s);
                if(synth)wavebed(g,s);
                if(sub){
                    let j=0;
                    model.build({...g,group(_,fn,pivot){
                        if(j++===0)g.group(()=>[0,.42*(1-s.v),0,0,.35+sin(s.clock)*.42,0],fn,pivot);
                        else g.group(()=>[0,0,0,s.clock*6,0,0],fn,pivot);
                    }});
                }
            },
            frame(dt,still){
                let run=false;
                const smooth=(v,to)=>{
                    if(still||Math.abs(v-to)<.002)return to;
                    run=true;return v+(to-v)*(1-Math.exp(-dt/114));
                };
                s.v=smooth(s.v,goal);
                if(keys||synth)s.values=s.values.map((v,k)=>smooth(v,targets[k]));
                if(!still&&!pause&&!drag&&(!vinyl||s.v>.04)&&!keys){
                    s.clock+=dt*(vinyl?.00349*speed:synth?.00173:.0008);
                    run=true;
                }
                if(sub){
                    if(!still)s.pulse=Math.max(0,s.pulse-dt/1250);
                    output.value=Math.round(24+296*s.v)+' m';sea(layer,s);
                }
                const view=tape?[-.3-.39*s.v+yaw,.28,.115]:vinyl?[-.26,1.087,-.135]:keys?[-.35,1.013,-.05]:synth?[-.29,.525,-.026]:[-.39+yaw,.17,.07*sin(s.clock)+.16*s.v];
                return {size,view,run,offset:sub?[0,.17-.61*s.v]:[0,0]};
            },
            project(p){
                if(!focus)return;
                points=s.values.map((v,i)=>keys?p((i%7-3)*.738,.43+v*.555,(Math.floor(i/7)-2.5)*.739):p((i-11)*.377,-.73,1.76));
                focus.style.left=points[index][0]+'px';focus.style.top=points[index][1]+'px';
            },
            fallback(){q('.f9-panel').hidden=true}
        };
    }
    start({scene:{markup,setup,stillLabel:spec.name}});
}
