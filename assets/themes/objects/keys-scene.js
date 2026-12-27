// An independent miniature keyboard. Key hits are resolved in projected
// screen space, including the tilt of the case and the height of each key.
export const stillLabel='Mechanical keyboard';
export const markup=`
    <div class="key-slip">
        <input type="text" maxlength="28" placeholder="Type something…" aria-label="Keyboard scratchpad" autocomplete="off" spellcheck="false">
        <button type="button" aria-label="Clear typing">×</button>
    </div>
    <canvas class="model" tabindex="0" role="application" aria-label="Virtual keyboard. Press a letter, tap a key or drag to turn the keyboard."></canvas>
    <div class="key-fallback"></div>
    <div class="key-actions">
        <button type="button" class="key-lift" aria-pressed="false">Lift keycaps</button>
        <button type="button" class="key-turn" aria-label="Reset keyboard view">↺</button>
    </div>
    <span aria-hidden="true" class="spare-key">✳</span><span aria-hidden="true" class="spare-key">⌘</span>
`;
const lines=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];
const ink='#213337',white='#fff6e3',lime='#baf4cc',pink='#ff9474',gold='#ffc64a';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function setup({host,q,on,canvas,request,reduce}){
    const keys=[],input=q('input'),lift=q('.key-lift');
    function entry(value,row,x,width=1,color=white){
        keys.push({value,x:x-5,z:row-1.5,width,color,down:0,lift:0});
    }
    lines.forEach((letters,j)=>Array.from(letters,(v,i)=>entry(v,j,.5+i+[0,.25,1.15][j],1,'WASD'.includes(v)?gold:white)));
    entry('←',1,9.625,.75,pink);
    entry('↑',2,.575,1.15,lime);
    entry('·',2,8.65,1);
    entry('↵',2,9.575,.85,pink);
    entry('!',3,.5,1,lime);entry('?',3,1.5,1,lime);
    entry('SPACE',3,5,6,pink);entry(',',3,8.5);entry('.',3,9.5);
    function build({box,group,disc,label}){
        const up={axis:'y'},face={rot:[-Math.PI/2,0,0],narrow:true};
        box([0,-.389,0],[10.62,.71,4.77],'#173839',.31);
        box([0,-.169,0],[10.66,.68,4.72],'#5eb9a4',.23);
        box([0,.094,0],[10.24,.25,4.28],'#1d4850',.14);
        for(const x of [-5.112,5.112])for(const z of [-2.15,2.15])disc([x,.181,z],.067,.046,ink,up);
        for(const k of keys){
            const {x,z,width,color,value}=k;
            box([x,.28,z],[.503,.12,.563],'#78a09a',.06);
            box([x,.408,z],[.322,.26,.31],pink,.045);
            group(()=>[0,k.lift-.19*k.down,0],()=>{
                box([x,.587,z],[width-.045,.43,.947],color,.123,{bevel:.118});
                box([x,.764,z],[width-.197,.16,.794],color,.091,{bevel:.067});
                label([x,.85,z],value,value==='SPACE'?1.52:.47,.445,ink,face);
            });
        }
        for(let i=0;i<3;i++)box([4.12-i*.368,-.21,2.37],[.226,.082,.024],[white,gold,pink][i],.02);
        label([0,-.248,2.377],'M C   /   4 0',2.37,.235,ink,{narrow:true});
    }
    const fallback=q('.key-fallback');
    const rows=Array.from({length:4},()=>fallback.appendChild(document.createElement('div')));
    let folded=0,pose=0,drag,angle=-.115,pitch=1.015,last='',caps=false,burst=0;
    const resting=()=>{angle=-.115;pitch=1.015;};
    function press(k,write){
        if(!k)return;
        if(write){
            if(k.value==='←')input.value=input.value.slice(0,-1);
            else if(k.value==='↑'){caps=!caps;}
            else if(k.value==='↵')input.value='';
            else {
                const char=k.value==='SPACE'?' ':k.value;
                input.value=(input.value+(caps?char:char.toLowerCase())).slice(0,28);
            }
        }
        last=input.value;
        input.scrollLeft=input.scrollWidth;
        k.down=1;burst=1;
        host.classList.toggle('is-capital',caps);
        request();
    }
    keys.forEach(k=>{
        const el=rows[Math.round(k.z+1.5)].appendChild(document.createElement('button'));
        el.type='button';el.textContent=k.value;el.style.flex=String(k.width);el.style.background=k.color;
        if(k.value==='↵')el.setAttribute('aria-label','Clear');
        if(k.value==='←')el.setAttribute('aria-label','Backspace');
        if(k.value==='↑')el.setAttribute('aria-label','Uppercase');
        on(el,'click',()=>press(k,true));
    });
    const mapped=value=>keys.find(k=>k.value===({' ':'SPACE',Backspace:'←',Shift:'↑',Enter:'↵'}[value]||value.toUpperCase()));
    on(input,'input',()=>{
        const value=input.value;
        press(mapped(value.length<last.length?'Backspace':value.slice(-1)),false);
        last=value;
    });
    on(input,'keydown',e=>{
        if(e.key==='Enter'){e.preventDefault();press(mapped('Enter'),true);}
        e.stopPropagation();
    });
    on(canvas,'keydown',e=>{
        if(e.metaKey||e.altKey||e.ctrlKey)return;
        const k=mapped(e.key);
        if(k){
            if(e.key==='Shift'&&e.repeat)return;
            press(k,true);
        } else if(e.key==='Home')resting();
        else if(e.key==='ArrowLeft')angle-=.12;
        else if(e.key==='ArrowRight')angle+=.12;
        else if(e.key==='ArrowUp')pitch=clamp(pitch+.12,.47,1.4);
        else if(e.key==='ArrowDown')pitch=clamp(pitch-.12,.47,1.4);
        else return;
        request();e.preventDefault();e.stopPropagation();
    });
    on(q('.key-slip button'),'click',()=>{input.value=last='';});
    on(q('.key-turn'),'click',()=>{resting();folded=0;updateLift();});
    function updateLift(){
        lift.textContent=folded?'Seat keycaps':'Lift keycaps';
        lift.setAttribute('aria-pressed',String(!!folded));
        host.classList.toggle('raised',!!folded);
        request();
    }
    on(lift,'click',()=>{folded=1-folded;updateLift();});
    on(canvas,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return;
        canvas.setPointerCapture(e.pointerId);
        drag={x:e.clientX,y:e.clientY,angle,pitch,moved:false};
    });
    on(canvas,'pointermove',e=>{
        if(!drag||!e.isPrimary)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(Math.abs(dx)+Math.abs(dy)<5&&!drag.moved)return;
        drag.moved=true;angle=drag.angle+dx*3/canvas.clientWidth;
        pitch=clamp(drag.pitch+dy*.009,.47,1.4);request();
    });
    on(canvas,'pointerup',e=>{
        if(!drag||!e.isPrimary||drag.moved)return;
        const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
        let best=1,target;
        for(const k of keys){
            if(!k.bounds)continue;
            const [a,b,c]=k.bounds;
            const dx=x-a[0],dy=y-a[1],ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1];
            const det=ux*vy-uy*vx;
            const score=Math.max(Math.abs((dx*vy-dy*vx)/det),Math.abs((dy*ux-dx*uy)/det));
            if(score<best){best=score;target=k;}
        }
        press(target,true);
    });
    on(canvas,'lostpointercapture',()=>{drag=null;});
    return {
        build,
        project(point){
            for(const k of keys){
                const {x,z,width}=k,y=.82+k.lift-.19*k.down;
                k.bounds=[point(x,y,z),point(x+width*.515,y,z),point(x,y,z+.56)];
            }
        },
        frame(dt,quiet){
            pose=quiet?folded:clamp(pose+Math.sign(folded-pose)*dt/820,0,1);
            for(const k of keys){
                k.lift=.9*clamp(pose*1.72-(k.x+5)*.052-(k.z+1.5)*.06,0,1);
                k.down=quiet?0:Math.max(0,k.down-dt/230);
            }
            burst=quiet?0:Math.max(0,burst-dt/260);
            return {view:[angle,pitch,-.02],size:[11.46,5.62],t:pose,run:!!burst||pose!==folded};
        },
        fallback(){canvas.hidden=true;},
    };
}
