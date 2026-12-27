// A painted texture on a genuinely three-dimensional cup. The input
// surface is derived from the four projected edges of the coffee plane.
export const stillLabel='Cappuccino with hand-drawn milk foam';
export const markup=`
    <div class="coffee-tray">
        <canvas class="model" role="button" tabindex="0" aria-label="Design the milk foam. Choose Draw and drag across the coffee. Arrow keys switch patterns."></canvas>
        <canvas class="backup" aria-hidden="true"></canvas>
        <div class="milk-pad" aria-hidden="true"></div>
    </div>
    <div class="latte-tools">
        <button type="button" aria-pressed="true">Rosetta</button>
        <button type="button" aria-pressed="false">Hearts</button>
        <button type="button" aria-pressed="false">Draw</button>
    </div>
`;
const {PI,sin,cos}=Math,tau=PI*2;
const cream='#fffae2',green='#175945',brass='#d79d48',steel='#b9c3c1';
function foam(c,mode,strokes){
    c.save();c.translate(160,160);
    c.beginPath();c.arc(0,0,159,0,tau);c.clip();
    const coffee=c.createRadialGradient(19,23,1,0,0,161);
    for(const [p,col] of [[0,'#b36129'],[.63,'#ab5825'],[.88,'#c17436'],[.94,'#dda55e'],[.982,'#763715'],[1,'#55260d']])coffee.addColorStop(p,col);
    c.fillStyle=coffee;c.fillRect(-160,-160,320,320);
    for(let i=0;i<2300;i++){
        const a=i*8.297,r=159*(1-.97*((i*.084671)%1)**4.7);
        c.fillStyle=i%3?'#ffecca46':'#69380f3d';c.beginPath();c.arc(r*cos(a),r*sin(a),i%6*.27,0,tau);c.fill();
    }
    function heart(y,r,color){
        c.fillStyle=color;c.beginPath();
        c.moveTo(0,y+r*.97);c.bezierCurveTo(-r*.28,y+r*.57,-r,y+r*.31,-r,y-r*.31);
        c.bezierCurveTo(-r,y-r*.86,-r*.4,y-r*1.03,0,y-r*.47);
        c.bezierCurveTo(r*.4,y-r*1.03,r,y-r*.86,r,y-r*.31);
        c.bezierCurveTo(r,y+r*.31,r*.28,y+r*.57,0,y+r*.97);c.fill();
    }
    if(mode===0){
        c.rotate(.25);
        for(let i=0;i<12;i++){
            const y=102-i*15,L=33+77*Math.sin((i+.65)*.237);
            for(const s of [-1,1]){
                c.save();c.translate(0,y);c.scale(s,1);
                c.fillStyle=i%2?'#fff4d3':'#fff9e9';c.beginPath();c.moveTo(0,0);
                c.bezierCurveTo(L*.2,-7,L*.85,3,L,-43);
                c.bezierCurveTo(L*.91,-9,L*.84,13,0,7);c.fill();c.restore();
            }
        }
        heart(-91,40,cream);
        c.fillStyle=cream;c.beginPath();c.moveTo(-6,-91);c.quadraticCurveTo(-8,0,1,133);c.quadraticCurveTo(7,21,5,-91);c.fill();
    }else if(mode===1){
        c.rotate(-.258);
        for(let i=0;i<7;i++)heart(5-i*7,127-i*14,i%2?'#bc6e36':cream);
        c.beginPath();c.moveTo(-3,-72);c.lineTo(0,132);c.lineTo(4,-72);c.fillStyle=cream;c.fill();
    }else{
        c.strokeStyle=cream;c.lineCap=c.lineJoin='round';c.lineWidth=13;
        for(const path of strokes){
            c.beginPath();c.moveTo(path[0][0],path[0][1]);
            for(let i=1;i<path.length;i++)c.lineTo(...path[i]);
            c.lineTo(path.at(-1)[0]+.03,path.at(-1)[1]);c.stroke();
        }
    }
    c.restore();
}
function porcelain({group,lathe,ring,box,disc,ball,rod,print},paint,scale){
    const up={axis:'y'};
    // Foot ring, gilded rim and a shallow stepped saucer.
    lathe([0,-.423,0],[[0,0],[1.03,0],[1.81,.16],[1.85,.235],[1.812,.302],[1.15,.133],[0,.148]],cream);
    ring([0,-.127,0],1.768,.021,brass,up);
    ring([0,-.159,0],1.641,.03,green,up);
    lathe([0,0,0],[[0,-.31],[.66,-.31],[.825,-.234],[1.064,-.047],[1.22,.302],[1.297,.747],[1.30,.811],[1.266,.851],[1.198,.825],[1.19,.701],[0,.694]],cream);
    ring([0,.851,0],1.264,.027,brass,up);
    ring([1.458,.453,.233],.378,.091,cream,up);
    disc([0,.738,0],1.20,.064,'#73361b',up);
    print([0,.791,0],2.415,2.415,paint,{rot:[-PI/2,0,0]});
    group(()=>[0,0,0,0,0,0,scale.v,scale.v,scale.v],()=>{
        // A steel milk jug and its loop handle.
        const x=2.91,z=-.942;
        lathe([x,-.414,z],[[0,0],[.702,0],[.801,.173],[.735,.74],[.606,1.201],[.534,1.22],[.511,1.064],[.643,.323],[0,.26]],steel,{m:1});
        ring([x,.801,z],.573,.043,'#f4dbb0',{...up,m:1});
        disc([x,.592,z],.537,.036,cream,up);
        ring([x+.71,.222,z],.321,.075,steel,{...up,m:1});
        // Teaspoon and sugar cubes.
        rod([1.97,-.308,1.525],[3.5,-.308,.49],.063,steel,{m:1});
        ball([3.56,-.29,.46],[.26,.092,.221],'#dadcd1',{m:1});
        box([2.94,-.204,1.43],[.332,.337,.352],cream,.04,{rot:[0,.26,0]});
        box([3.4,-.196,1.36],[.351,.353,.355],'#e5b878',.051,{rot:[0,-.385,0]});
        // Flaky croissant on a second plate.
        const px=-3.09,pz=.235;
        disc([px,-.329,pz],1.128,.12,green,{...up,bevel:.061});
        ring([px,-.239,pz],1.063,.046,cream,up);
        ring([px,-.225,pz],.952,.021,brass,up);
        for(let j=-9;j<=9;j++){
            const t=j*.21,r=.88-.045*Math.abs(j);
            ball([px+.674*sin(t),-.086,pz-.536*cos(t)],[.32*r,.243*r,.524*r],'#b7541d',{rot:[0,-t,0],steps:10});
        }
        for(let i=-5;i<=5;i++){
            const t=i*.391,rx=px+.684*sin(t),rz=pz-.543*cos(t),r=1-.093*Math.abs(i);
            ball([rx,.041*r,rz],[.294*r,.312*r,.573*r],Math.abs(i)%2?'#d37229':'#f1a445',{rot:[0,-t,0]});
            ball([rx,.215*r,rz],[.058*r,.106*r,.324*r],'#ffb04b',{rot:[0,-t,0]});
        }
        for(const [x,z] of [[-2.33,-1.27],[-2.05,-1.18],[-2.68,-1.456],[-2.37,1.526],[-2.073,1.361],[2.12,.385],[1.997,.101]]){
            const a=x+z;
            ball([x,-.34,z],[.112,.083,.19],'#53261b',{rot:[0,a,0]});
            rod([x-.103*sin(a),-.26,z-.103*cos(a)],[x+.103*sin(a),-.26,z+.103*cos(a)],.017,'#9e593b');
        }
    });
}
export function setup({host,canvas,q,all,on,request,createLayer}){
    const controls=all('button'),pad=q('.milk-pad'),backup=createLayer('.backup');
    const strokes=[],scale={v:1};
    let mode=0,dirty=false,line,still=false,pulse=0;
    function choose(k){
        mode=k;dirty=true;pulse=1;strokes.length=0;line=null;
        controls.forEach((b,i)=>b.setAttribute('aria-pressed',i===k));
        controls[2].textContent=mode===2?'Clear':'Draw';
        host.classList.toggle('free-pour',mode===2);request();
    }
    controls.forEach((b,i)=>on(b,'click',()=>choose(i)));
    on(canvas,'keydown',e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight')choose((mode+(e.key==='ArrowLeft'?2:1))%3);
        else if(e.key==='Enter'||e.key===' ')choose(mode===0?1:0);
        else return;e.preventDefault();
    });
    function pour(e){
        const r=pad.getBoundingClientRect();
        line.push([(e.clientX-r.left)/r.width*320-160,(e.clientY-r.top)/r.height*320-160]);
        dirty=true;request();
    }
    on(pad,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return;
        if(mode!==2)return;
        line=[];strokes.push(line);
        if(strokes.length>64)strokes.shift();
        pad.setPointerCapture(e.pointerId);pour(e);
    });
    on(pad,'click',()=>{if(mode!==2)choose(1-mode)});
    on(pad,'pointermove',e=>{if(line&&e.isPrimary&&line.length<2000)pour(e)});
    on(pad,'lostpointercapture',()=>{line=null});
    function bounds(x,y,w,h){Object.assign(pad.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})}
    function paint(c){foam(c,mode,strokes)}
    function backupView(){
        const {ctx:c,w,h}=backup;
        if(!w||!h)return;
        // The still is a transparent render of the same camera at 1320×536.
        // Match its projected coffee ellipse and keep the paint layer live.
        c.clearRect(0,0,w,h);
        const k=w<670?h:Math.min(h,w*536/1320);
        canvas.style.backgroundSize='auto '+k+'px';
        const width=.601*k,height=.567*k,x=(w-width)/2,y=(h-k)/2+.159*k;
        c.save();c.translate(x,y);c.scale(width/320,height/320);paint(c);c.restore();
        bounds(x,y,width,height);
    }
    return {
        build(parts){porcelain(parts,paint,scale)},
        fallback(){
            still=true;canvas.tabIndex=0;canvas.setAttribute('role','button');
            canvas.setAttribute('aria-label','Switch latte designs');
        },
        resize(){scale.v=canvas.clientWidth<670?.001:1},
        project(point){
            const [x]=point(-1.206,.791,0),[,y]=point(0,.791,-1.206);
            bounds(x,y,point(1.206,.791,0)[0]-x,point(0,.791,1.206)[1]-y);
        },
        frame(dt,quiet){
            const repaint=dirty;dirty=false;
            pulse=quiet?0:Math.max(0,pulse-dt/355);
            if(still)backupView();
            return {run:pulse>0,repaint,view:[0,1.249+.066*sin(pulse*PI),0],size:[scale.v===1?8.82:4.29,4.15]};
        }
    };
}
