import {orbit} from './stage.js?v=103';

const TAU=Math.PI*2;
const dial=(label,v)=>`<label class="synth-dial">
    <span>${label}</span>
    <i><input type="range" min="0" max="100" value="${v}" aria-label="${label}"></i>
    <output></output>
</label>`;
export const markup=`
    <canvas class="scope" aria-hidden="true"></canvas>
    <canvas class="model" tabindex="0" role="button" aria-label="Move mixer faders. Drag or use left and right arrows to rotate."></canvas>
    ${dial('Rate',42)}${dial('Depth',73)}
    <div class="wave-bank">
        <button type="button" aria-pressed="true"><svg viewBox="0 0 32 20" aria-hidden="true"><path d="M1 10C7 -15 10 35 16 10S25 35 31 10"/></svg>Sine</button>
        <button type="button" aria-pressed="false"><svg viewBox="0 0 32 20" aria-hidden="true"><path d="M1 16V4H9V16H17V4H25V16H31"/></svg>Pulse</button>
        <button type="button" aria-pressed="false"><svg viewBox="0 0 32 20" aria-hidden="true"><path d="M1 16 9 4 16 16 24 4 31 16"/></svg>Tri</button>
        <button type="button" class="sweep">Sweep</button>
    </div>
`;
export const stillLabel='Black ten-channel mixer in a ring of light';

export function setup(api) {
    const {q,all,on,createLayer,request,reduce}=api;
    const scope=createLayer('.scope');
    const pads=all('.wave-bank button');
    const dials=all('.synth-dial');
    let phase=1.4,mode=0,rate,depth,change=0,fader=.18,target=.18,burst=0;
    function sweep(){
        target=target>.5?.08:.94;
        phase+=.73;
        burst=1;
        request();
    }
    const mixer=orbit(api,sweep,{limit:1.16});
    pads.forEach((pad,i)=>on(pad,'click',()=>{
        if(i<3){
            mode=i;
            pads.slice(0,3).forEach((el,k)=>el.setAttribute('aria-pressed',i===k));
        }
        sweep();
    }));
    function tune(){
        [rate,depth]=dials.map(el=>{
            const input=el.querySelector('input');
            const v=+input.value;
            el.style.setProperty('--angle',2.7*v-135+'deg');
            el.querySelector('output').textContent=String(v).padStart(2,'0')+'%';
            return v/100;
        });
        change=depth*.23;
        request();
    }
    dials.forEach(el=>on(el,'input',tune));
    tune();

    function wave(a){
        const s=Math.sin(a);
        return mode===0?s:mode===1?(s<0?-1:1):Math.asin(s)*2/Math.PI;
    }
    function draw(){
        const {ctx:c,w,h}=scope;
        if(!w||!h)return;
        c.clearRect(0,0,w,h);
        const compact=w<720;
        const cx=w/2,cy=h*(compact?.43:.48),rx=Math.min(w*.385,h*.94),ry=h*(compact?.254:.296);
        const bars=compact?116:232;
        const energy=.36+depth*.73+burst*.48;
        // Spokes on a tilted circular display. The same phase drives the
        // surrounding travelling trace and the display's three echo trails.
        const trace=c.createLinearGradient(0,0,w,0);
        ['#b092ff','#66edff','#bfff56','#53e8df','#9b7dff'].forEach((hex,i)=>trace.addColorStop(i/4,hex));
        c.strokeStyle=trace;
        c.lineWidth=1;
        for(let j=0;j<15;j++){
            c.beginPath();
            for(let i=0;i<=240;i++){
                const u=i/240,a=u*(32+54*rate)+phase*2-j*.15;
                const y=cy+ry*(.27*Math.sin(u*15-phase+j*.083)+.22*wave(a)*energy+.094*Math.sin(a*2.7)+.023*j);
                c.lineTo(u*w,y);
            }
            c.globalAlpha=j===0?.91:.22-j*.01;
            c.stroke();
        }
        c.globalAlpha=.42;
        c.setLineDash([1,5]);
        for(const ratio of [.76,.98,1.04,1.24]){
            c.beginPath();c.ellipse(cx,cy,rx*ratio,ry*ratio,0,0,TAU);c.stroke();
        }
        c.setLineDash([]);
        c.lineWidth=Math.max(2,Math.min(6,rx*.013));
        for(let i=0;i<bars;i++){
            const a=TAU*i/bars,x=Math.cos(a),y=Math.sin(a);
            const pulse=.5+.5*wave(a*(4+Math.round(rate*9))+phase*1.7);
            const value=energy*(.09+.46*pulse+.17*Math.sin(33*a+phase*3)+.21*Math.sin(5*a+phase));
            const length=.09+Math.max(0,value)*.35;
            c.globalAlpha=.78+.21*Math.sin(a*6+phase);
            c.beginPath();c.moveTo(cx+rx*x*.84,cy+ry*y*.84);
            c.lineTo(cx+rx*x*(.84+length),cy+ry*y*(.84+length));c.stroke();
            c.globalAlpha=.72;
            c.fillStyle=i%7===0?'#fff':'#c3fb77';
            c.fillRect(cx+rx*x*(.893+length),cy+ry*y*(.893+length),2,2);
        }
        c.globalAlpha=1;
    }
    return {
        frame(dt,quiet){
            if(!quiet)phase+=dt*(.00035+.0025*rate);
            draw();
            if(!quiet)burst*=Math.exp(-dt*.004);
            fader+=(target-fader)*(quiet?1:1-Math.exp(-dt*.007));
            const t=Math.max(0,Math.min(1,fader+.22*wave(phase)*depth+change-.1));
            return {run:!quiet,t,view:[-.32+mixer.yaw,.705+.044*Math.cos(phase*.6),-.049],size:[5.87,4.66]};
        }
    };
}
