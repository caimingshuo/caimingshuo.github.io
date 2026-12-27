// Five local broadcast patterns. The same hand-drawn pixels are mapped
// to the WebGL glass and used to draw the fallback control-room wall.
const names=['Afterglow','Test card','Orbit','City lights','Alpine'];
const TAU=Math.PI*2;
export const stillLabel='A wall of five retro colour televisions';
export const markup=`
    <div class="studio-wall">
        <canvas class="model" tabindex="0" role="button" aria-label="Change channel. Swipe or use left and right arrows to tune the TV."></canvas>
        <canvas class="backup" aria-hidden="true"></canvas>
    </div>
    <div class="channel-keys">
        ${names.map((name,k)=>`<button type="button" aria-label="Channel ${k+1} · ${name}" aria-pressed="${!k}">0${k+1}</button>`).join('')}
    </div>
    <div class="channel-name" aria-live="polite">Afterglow</div>
`;
function signal(c,id,primary){
    c.fillStyle='#150f30';c.beginPath();c.roundRect(0,0,320,320,26);c.fill();c.clip();
    const sky=c.createLinearGradient(0,0,0,320);
    const palette=[['#22154f','#a82c8a','#ff784f'],['#1459a0','#202039','#131838'],['#130f32','#173b68','#242759'],['#31205c','#c64080','#efa170'],['#034762','#1eb3b4','#f8d688']][id];
    palette.forEach((color,k)=>sky.addColorStop(k*.47,color));
    c.fillStyle=sky;c.fillRect(0,0,320,320);
    function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
    function stars(){
        for(let i=0;i<79;i++){
            c.fillStyle=i%2?'#f8ffffb8':'#fea0e3ad';
            c.fillRect(i*91%321,Math.floor((.5+.5*Math.sin(4.41*i))*175),1+i%3,2);
        }
    }
    function mountains(base,color,separation){
        c.fillStyle=color;c.beginPath();c.moveTo(0,320);
        for(let x=0;x<=320;x+=4){
            const y=base-51*Math.abs(Math.sin(x*.026+separation))-18*Math.sin(x*.052+separation*2)-Math.sin(x*2.3)*4;
            c.lineTo(x,Math.round(y/5)*5);
        }
        c.lineTo(320,320);c.fill();
    }
    if(id===1){
        ['#fff8e7','#f4d743','#56ebdb','#8ce755','#f66fc7','#ff575e','#4767f9'].forEach((hex,k)=>{
            c.fillStyle=hex;c.fillRect(k*46,0,46,270);
            c.fillStyle=k%2?'#1b2038':'#fff8e3';c.fillRect(k*46,270,46,50);
        });
        c.fillStyle='#111125';c.fillRect(0,128,320,56);
        if(!primary){c.fillStyle='#fff';c.font='900 33px monospace';c.textAlign='center';c.fillText('ON AIR',160,167)}
    }else if(id===2){
        stars();
        c.save();c.translate(153,167);c.rotate(-.37);c.scale(1,1.35);
        const g=c.createLinearGradient(0,-80,0,80);g.addColorStop(0,'#ffe48e');g.addColorStop(.53,'#ef6290');g.addColorStop(1,'#623f9a');
        dot(0,0,79,g);c.lineWidth=11;c.strokeStyle='#c9a5fd';c.beginPath();c.ellipse(0,0,141,25,0,0,Math.PI);c.stroke();c.restore();
        dot(268,75,13,'#fff6b7');
    }else if(id===4){
        dot(236,100,54,'#ffe4a4');mountains(179,'#fff1d4',3);mountains(196,'#8779a3',3);
        mountains(227,'#504e89',4);mountains(274,'#262b54',5);
        for(let i=0;i<32;i++){
            c.fillStyle='#0e2940';const h=12+42*Math.abs(sinHash(i));c.fillRect(i*10,320-h,9,h);
        }
    }else if(id===3){
        stars();dot(146,170,56,'#f4a267');
        for(let i=0;i<23;i++){
            const y=Math.floor(158+84*sinHash(i));
            c.fillStyle=i%2?'#2a1d54':'#291945';c.fillRect(16*i,y,18,320-y);
            for(let j=y+8;j<310;j+=11){c.fillStyle=(i+j)%7?'#fead71':'#44edf3';c.fillRect(16*i+6,j,5,4);}
        }
    }else{
        stars();dot(257,72,38,'#ffe684');
        mountains(236,'#7f3682',2);mountains(267,'#402365',1);mountains(300,'#23183e',3);
        c.fillStyle='#152041';c.fillRect(0,278,320,42);
        for(let i=0;i<34;i++){c.fillStyle=i%3?'#f783ed':'#ffbd84';c.fillRect(40+60*Math.sin(i*1.7)+i*6,280+i,14,2)}
    }
    if(primary){
        const band=c.createLinearGradient(0,52,0,248);
        ['#13132c00','#13132cdc','#0f1226ef','#12132bca','#15173000'].forEach((v,i)=>band.addColorStop(i/4,v));
        c.fillStyle=band;c.fillRect(0,52,320,197);
    }
    c.font='bold 18px monospace';c.fillStyle='#edffff';c.fillText('CH 0'+(id+1),17,39);
    c.fillStyle='#18122a32';for(let j=0;j<320;j+=4)c.fillRect(0,j,320,1.5);
    const glare=c.createLinearGradient(0,0,64,320);glare.addColorStop(0,'#ffe7ff33');glare.addColorStop(.31,'#fff0');glare.addColorStop(1,'#3016351c');
    c.fillStyle=glare;c.fillRect(0,0,320,320);
}
const sinHash=n=>Math.sin(n*2.92+.77);
const tvs=[
    [0,0,6.63,4.09,'#e68bb1'],
    [-4.913,.994,2.89,1.94,'#8574c6'],[-4.913,-1.013,2.89,1.94,'#5dcabd'],
    [4.913,.994,2.89,1.94,'#e7904e'],[4.913,-1.013,2.89,1.94,'#648eee']
];
export function setup({q,all,on,canvas,createLayer,request}){
    const keys=all('button'),backup=createLayer('.backup');
    let channel=0,dirty=false,flash=0,origin,small,still=false;
    function tune(k){
        channel=(k+5)%5;
        q('.channel-name').textContent=names[channel];
        keys.forEach((b,i)=>b.setAttribute('aria-pressed',i===channel));
        flash=1;dirty=true;request();
    }
    keys.forEach((b,i)=>on(b,'click',()=>tune(i)));
    on(canvas,'keydown',e=>{
        if(e.key==='ArrowLeft')tune(channel-1);
        else if(e.key==='ArrowRight'||e.key==='Enter'||e.key===' ')tune(channel+1);
        else if(/^[1-5]$/.test(e.key))tune(+e.key-1);
        else return;e.preventDefault();
    });
    on(canvas,'pointerdown',e=>{if(e.button||!e.isPrimary)return;origin=e.clientX;canvas.setPointerCapture(e.pointerId)});
    on(canvas,'pointerup',e=>{
        if(origin==null)return;
        const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.x)/rect.width,y=(e.clientY-rect.y)/rect.height;
        if(Math.abs(e.clientX-origin)>16)tune(channel+(e.clientX<origin?1:-1));
        else if(!small&&(x<.24||x>.76))tune(channel+(x<.24?1:3)+(y>.5?1:0));
        else tune(channel+1);
        origin=null;
    });
    on(canvas,'lostpointercapture',()=>{origin=null});
    function build({group,box,disc,print}){
        tvs.forEach(([x,y,w,h,color],i)=>{
            const outer=!!i,ink='#231c36';
            group(()=>{
                const scale=outer&&small?.001:1;
                return [x*scale,y*scale,outer?-.73:.16,0,outer?-Math.sign(x)*.25:0,0,scale,scale,scale];
            },()=>{
                box([0,0,-.308],[w*.89,h*.95,.88],ink,.149);
                box([0,0,.025],[w,h,.602],color,.177);
                box([0,.033,.309],[w*.942,h*.895,.201],ink,.123);
                box([0,.078,.412],[w*.906,h*.793,.048],'#1e223d',.065);
                print([0,.078,.441],w*.887,h*.77,c=>signal(c,(channel+i)%5,!i));
                for(let j=-5;j<=5;j++)box([j*.043*w,-h*.469,.347],[.023*w,.048,.036],ink,.012);
                for(let j=0;j<3;j++)disc([w*(.342+j*.047),-h*.461,.366],w*.013,.056,['#fefe8b','#ff494c','#60ffc6'][j],{m:4});
                for(const edge of [-1,1])box([w*.39*edge,-h*.49,-.061],[w*.099,.16,.562],ink,.036);
            });
        });
    }
    function backupView(){
        const {ctx:c,w,h}=backup;
        if(!w||!h)return;
        c.clearRect(0,0,w,h);
        const unit=Math.min(w/(small?6.93:13.31),h/4.58);
        tvs.forEach(([x,y,a,b,col],i)=>{
            if(i&&small)return;
            c.save();c.translate(w*.5+x*unit,h*.5-y*unit);c.scale(unit,unit);
            c.fillStyle=col;c.beginPath();c.roundRect(-a*.5,-b*.5,a,b,.14);c.fill();
            c.fillStyle='#231936';c.beginPath();c.roundRect(-a*.47,-b*.456,a*.94,b*.89,.12);c.fill();
            c.translate(-a*.44,-b*.404);c.scale(a*.88/320,b*.77/320);signal(c,(channel+i)%5,!i);c.restore();
        });
    }
    return {
        build,
        fallback(){canvas.style.backgroundImage='none';canvas.tabIndex=0;canvas.setAttribute('role','button');canvas.setAttribute('aria-label','Change TV channel');still=true},
        resize(){small=canvas.clientWidth<874},
        frame(dt,quiet){
            const repaint=dirty;dirty=false;
            flash=quiet?0:Math.max(0,flash-dt/365);
            if(still)backupView();
            return {run:flash>0,repaint,view:[.055*Math.sin(Math.PI*flash),.038,0],size:[small?7.09:13.42,4.59]};
        }
    };
}
