// Both winding radii follow the area of the tape on the hubs. Advancing
// the transport changes their angular motion and the needle deflection.
export const stillLabel='Twin reel cassette mechanism';
export const markup=`
    <div class="tape-well">
        <div class="tape-label" aria-hidden="true"><b>A</b><b>C60</b></div>
        <div class="tape-hubs">
            <canvas class="model" tabindex="0" role="slider" aria-label="Tape position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="36"></canvas>
            <canvas class="backup" aria-hidden="true"></canvas>
        </div>
        <div class="tape-rail">
            <output aria-label="Tape counter">0360</output>
            <input type="range" aria-label="Spool tape" min="0" max="1000" value="360">
        </div>
        <div class="transport">
            <button aria-label="Rewind" type="button">◀◀</button>
            <button aria-label="Stop" type="button">■</button>
            <button aria-label="Run tape" type="button">▶</button>
            <button aria-label="Fast forward" type="button">▶▶</button>
        </div>
    </div>
    <div class="tape-meter left-meter" aria-hidden="true"><canvas></canvas></div>
    <div class="tape-meter right-meter" aria-hidden="true"><canvas></canvas></div>
`;
const TAU=Math.PI*2,black='#101417',cream='#fff1ce',metal='#d7d3c4',oxide='#583428';
function meter({ctx:c,w,h},v,index){
    if(!w||!h)return;
    c.clearRect(0,0,w,h);c.save();c.translate(w/2,.93*h);c.scale(w/192,h/108);
    c.lineWidth=1.8;c.textAlign='center';
    for(let j=0;j<=40;j++){
        const a=(j-20)*.0395;
        c.strokeStyle=c.fillStyle=j<30?'#30251c':'#c63312';
        c.beginPath();
        c.moveTo(Math.sin(a)*78,-Math.cos(a)*78);
        const r=j%5===0?88:82;
        c.lineTo(Math.sin(a)*r,-Math.cos(a)*r);c.stroke();
        if(j%10===0){c.font='bold 11px monospace';c.fillText(['-20','-10','-3','0','+3'][j/10],Math.sin(a)*65,-Math.cos(a)*65+3);}
    }
    c.fillStyle='#3e271c';c.font='bold 15px sans-serif';c.fillText('VU',0,-31);
    c.font='bold 12px monospace';c.fillText(index?'R':'L',-72,-7);
    c.rotate((v-.5)*1.46);
    c.lineWidth=2.2;c.strokeStyle='#a12f13';c.beginPath();c.moveTo(0,4);c.lineTo(0,-91);c.stroke();
    c.fillStyle='#211e1a';c.beginPath();c.arc(0,0,7,0,TAU);c.fill();c.restore();
}
export function setup({on,q,all,canvas,request,reduce,createLayer}){
    const range=q('input'),counter=q('output'),buttons=all('button');
    const meters=[createLayer('.left-meter canvas'),createLayer('.right-meter canvas')];
    const backup=createLayer('.backup');
    let p=.36,rate=0,drag=false;
    const spools=[-1,1].map(s=>({s,r:1,a:0}));
    function seek(v,speed=0){
        p=Math.max(0,Math.min(1,v));rate=speed;
        if((!p&&rate<0)||(p===1&&rate>0))rate=0;
        const k=Math.round(p*1000);
        range.value=k;counter.value=String(k).padStart(4,'0');
        canvas.setAttribute('aria-valuenow',Math.round(p*100));
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',rate===[-1,0,.17,1][i]));
    }
    function set(v,speed=0){seek(v,speed);request()}
    buttons.forEach((b,i)=>on(b,'click',()=>{
        const r=[-1,0,.17,1][i];
        if(reduce.matches)set(i===0?0:i===3?1:i===2?(p+.13)%1:p);
        else set(i===2&&p===1?0:p,r);
    }));
    on(range,'input',()=>set(+range.value/1000));
    on(canvas,'keydown',e=>{
        if(e.key===' '||e.key==='Enter')buttons[rate?1:2].click();
        else if(e.key==='ArrowRight'||e.key==='ArrowUp')set(p+.05);
        else if(e.key==='ArrowLeft'||e.key==='ArrowDown')set(p-.05);
        else if(e.key==='Home')set(0);
        else if(e.key==='End')set(1);
        else return;e.preventDefault();
    });
    function scrub(e){
        const box=canvas.getBoundingClientRect();
        set((e.clientX-box.left)/box.width);
    }
    on(canvas,'pointerdown',e=>{
        if(e.button||!e.isPrimary)return;
        canvas.setPointerCapture(e.pointerId);drag=true;scrub(e);
    });
    on(canvas,'pointermove',e=>{if(drag&&e.isPrimary)scrub(e)});
    on(canvas,'lostpointercapture',()=>{drag=false;});
    seek(p);
    function build({disc,box,ring,group}){
        for(const reel of spools){
            const {s}=reel,x=s*1.67;
            disc([x,0,-.13],1.35,.18,'#242a30');
            ring([x,0,.018],1.28,.035,'#88979b',{m:1});
            group(()=>[0,0,0,0,0,0,reel.r,reel.r,1],()=>{
                disc([x,0,.019],1,.091,oxide);
                for(let i=0;i<12;i++)ring([x,0,.072],.49+i*.044,.01,'#2c2020');
            },[x,0,0]);
            group(()=>[0,0,0,0,0,reel.a],()=>{
                disc([x,0,.081],.649,.143,cream);
                disc([x,0,.159],.398,.084,black);
                ring([x,0,.224],.309,.041,metal,{m:1});
                for(let i=0;i<6;i++){
                    const a=i*TAU/6,pt=r=>[x+r*Math.cos(a),r*Math.sin(a),.233];
                    box(pt(.331),[.253,.106,.066],cream,.009,{rot:[0,0,a]});
                    box(pt(.526),[.095,.119,.027],i?'#ac9475':'#ff5834',.009,{rot:[0,0,a]});
                }
                ring([x,0,.163],.618,.023,'#e2c7a6');
            },[x,0,0]);
        }
        for(let i=0;i<9;i++)box([(i-4)*.107,.005,-.1],[.037,i%4?.18:.36,.048],i===4?'#ff703e':metal,.009);
    }
    function drawStill(){
        const {ctx:c,w,h}=backup;
        if(!w||!h)return;
        c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);
        const unit=Math.min(w/6.37,h/2.79);c.scale(unit,unit);
        function disk(r,color){c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()}
        for(const {s,r,a} of spools){
            c.save();c.translate(1.67*s,0);c.rotate(-a);
            disk(1.33,metal);disk(1.295,black);disk(r,oxide);disk(.645,cream);disk(.412,black);
            for(let i=0;i<6;i++){
                c.rotate(TAU/6);c.fillStyle=cream;c.fillRect(.24,-.06,.21,.12);
                c.fillStyle=i?'#ac9475':'#ff5834';c.fillRect(.495,-.065,.11,.13);
            }
            c.restore();
        }
        c.restore();
    }
    return {
        build,
        fallback(){
            canvas.style.backgroundImage='none';canvas.tabIndex=0;canvas.setAttribute('role','slider');
            canvas.setAttribute('aria-label','Tape position');
        },
        frame(dt,quiet){
            if(rate)seek(p+(quiet?0:dt*rate/4280),quiet?0:rate);
            for(const reel of spools){
                const r=Math.sqrt(.42+(reel.s>0?p:1-p)*1.06);
                reel.r=r;reel.a=99*r*reel.s;
            }
            meters.forEach((m,i)=>meter(m,.48+.32*Math.sin(p*48.2+i*7.4)+.12*Math.sin(p*119),i));
            drawStill();
            return {view:[.024,.066,0],size:[6.55,2.9],run:!!rate};
        }
    };
}
