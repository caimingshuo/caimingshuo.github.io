// An original coastal circuit. Each verge sample follows a perspective
// projection so the kerbs, markers and palm trees travel at the same rate.
export const stillLabel='Scarlet open-wheel racing car';
export const markup=`
    <canvas class="coast" aria-hidden="true"></canvas>
    <div class="grid-car"><canvas class="model" role="button" tabindex="0" aria-label="Drive the coastal circuit. Drag to steer, use the arrow keys or press Enter to drive."></canvas></div>
    <div class="dash">
        <div class="speed"><strong>000</strong> km/h</div>
        <div class="track-progress" aria-hidden="true"><i></i></div>
    </div>
    <div class="wheel">
        <button type="button" aria-label="Steer left">←</button>
        <button type="button" class="drive">Drive</button>
        <button type="button" aria-label="Steer right">→</button>
    </div>
`;
const {PI,cos,sin}=Math;
function scene(c,w,h,km,lane,speed){
    const small=w<710,skyline=h*(small?.458:.407),sunX=w*.77;
    let seed=3231;
    const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
    function poly(color,...points){
        c.fillStyle=color;c.beginPath();
        for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
        c.closePath();c.fill();
    }
    function rect(color,x,y,a,b){c.fillStyle=color;c.fillRect(x,y,a,b)}
    function line(color,width,...points){
        c.strokeStyle=color;c.lineWidth=width;c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.stroke();
    }
    const sky=c.createLinearGradient(0,0,0,skyline);
    sky.addColorStop(0,'#73d9df');sky.addColorStop(1,'#fff4c1');
    rect(sky,0,0,w,skyline+1);
    c.fillStyle='#fff8da';c.beginPath();c.arc(sunX,h*.204,Math.min(w*.101,h*.128),0,PI*2);c.fill();
    for(let i=0;i<26;i++){
        const x=(rnd()*w+km*2.7)%(w*1.25)-w*.125,y=h*(.12+.235*rnd());
        c.beginPath();c.ellipse(x,y,w*(.018+rnd()*.08),h*(.003+rnd()*.007),-.028,0,Math.PI*2);c.fillStyle='#fffce48a';c.fill();
    }
    for(let j=0;j<3;j++){
        c.fillStyle=['#8cc6bd','#569e9b','#2f8888'][j];c.beginPath();c.moveTo(0,skyline);
        for(let i=0;i<=100;i++){
            const a=i/100,v=a+.04*sin(km*.15);
            const size=(.084+.057*sin(v*9+1)+.021*sin(v*25+j)+.012*cos(v*60+j*4)+.016*rnd())*(1-j*.33);
            c.lineTo(a*w,skyline-h*size);
        }
        c.lineTo(w,skyline);c.fill();
    }
    const water=c.createLinearGradient(0,skyline,0,h);
    water.addColorStop(0,'#08afaf');water.addColorStop(.5,'#65efcf');water.addColorStop(1,'#4fbbb1');
    rect(water,0,skyline,w,h);
    for(let i=0;i<160;i++){
        const x=w*rnd(),d=rnd()*.47;
        rect(i%4?'#e2ffee61':'#0565794f',x,h*d+skyline,2+w*rnd()*.035,.6+rnd()*1.7);
    }
    for(let i=0;i<5;i++){
        const x=w*(.612+i*.094+.018*sin(i+km*.29)),y=skyline+h*(.015+.055*rnd()),s=Math.min(h,w)*(.012+rnd()*.033);
        poly('#194660',x-s*.69,y,x+s*.8,y,x+s*.51,y+s*.19,x-s*.5,y+s*.19);
        poly('#fff7db',x,y-2,x+s*.66,y-2,x,y-s*1.68);
        poly(i===3?'#fe6439':'#fbd38c',x-1,y-2,x-s*.58,y-2,x-1,y-s*1.33);
    }
    // Terraced apartments along the hillside.
    for(let j=0;j<2;j++)for(let i=0;i<19;i++){
        const x=(i/20)*w*.52,bw=(.017+rnd()*.04)*w;
        const bh=(.039+rnd()*.135)*h*(1-i*.027),y=skyline+(.003*i+j*.105)*h-bh;
        const color=['#fbce89','#fff3d9','#f4855f','#f6b57b','#f3e1ac'][i%5];
        rect(color,x,y,bw,bh+2);rect('#ae634a',x-1,y-2,bw+3,3);
        rect('#80383c3b',x+bw*.74,y,bw*.26,bh);
        for(let k=0;k<3;k++)for(let a=0;a<3;a++)rect('#33505293',x+bw*(.094+.27*k),y+bh*(.14+a*.291),bw*.125,bh*.17);
    }
    const curve=.13*sin(km*.454+.78)+.044*cos(km*.78);
    function point(u,s=0){
        const rw=(u*.794+.035)*w;
        return [w*(.5+curve*(1-u)**2-lane*.041*u)+rw*s,skyline+(h-skyline)*u];
    }
    function strip(color,a,b,edgeA,edgeB){
        poly(color,...point(a,edgeA),...point(a,edgeB),...point(b,edgeB),...point(b,edgeA));
    }
    const asphalt=c.createLinearGradient(0,skyline,0,h);
    asphalt.addColorStop(0,'#89929a');asphalt.addColorStop(1,'#363c49');
    const shift=(km*13)%1;
    for(let i=0;i<55;i++){
        const a=(i/55)**2,b=((i+1.18)/55)**2;
        strip(asphalt,a,b,-1.01,1.01);
        for(let s of [-1,1]){
            strip('#efeabb',a,b,.922*s,.947*s);
            strip('#080b1822',a,b,.753*s,.77*s);
        }
    }
    const u=j=>Math.min(1.49,.055*j/(1-j*.054));
    for(let j=0;j<15;j++){
        const a=u(Math.max(0,j-1+shift)),b=u(j+shift+.012),segment=Math.floor(km*13)-j;
        for(const s of [-1,1]){
            const x=(k)=>point(k,s)[0],y=(k)=>point(k,s)[1],wall=k=>h*(.011+k*.132);
            const ink=segment%2?'#ea4029':'#fff9e8';
            strip(ink,a,b,.951*s,s);
            poly(ink,x(a),y(a),x(b),y(b),x(b),y(b)-wall(b),x(a),y(a)-wall(a));
            line('#392e36',1.75,x(a),y(a)-wall(a),x(b),y(b)-wall(b));
        }
    }
    // Moving dashed lane markings and perspective guideposts.
    for(let j=1;j<31;j++){
        const a=((j+shift)/30)**2,b=((j+shift+.56)/30)**2;
        if(j%2)for(const s of [-1,1])strip('#f8f5de',a,b,.327*s,.346*s);
        if(j%5===0){
            const [x,y]=point(a,1.04),z=h*(.024+.31*a);
            rect('#1d3440',x,y-z,Math.max(1,z*.035),z*.79);
            poly(j%10?'#ff522a':'#fcdf61',x,y-z,x+z*.43,y-z*.92,x,y-z*.74);
        }
    }
    for(let j=0;j<5;j++){
        const p=(j+(km*.67)%1)/5,u=p*p*.56;
        const [x,y]=point(u,-1.18),z=h*(.068+u*.43),base=y-h*(.012+u*.133);
        const tx=x+.1*z,ty=base-z;
        poly('#71412d',x,base,x+z*.061,base,tx+z*.028,ty,tx,ty);
        for(let k=0;k<9;k++){
            const a=k/8*PI*1.88-.17,r=z*(.37+.074*sin(k));
            const dx=cos(a)*r,dy=sin(a)*r*.61;
            poly(k%2?'#105849':'#247655',tx,ty,tx+dx*.53+z*.026,ty+dy*.65-z*.096,tx+dx,ty+dy,tx+dx*.52,ty+dy*.58);
        }
    }
    if(speed>103)for(let j=0;j<23;j++){
        const k=rnd(),s=(j%2?1:-1)*(.5+.64*rnd());
        line('#fff4cd88',.5+1.5*rnd(),...point(k,s),...point(k+.072,s));
    }
}
export function setup({host,q,on,all,canvas,model,request,reduce,createLayer}){
    const coast=createLayer('.coast'),buttons=all('button'),number=q('.speed strong'),bar=q('.track-progress i');
    let driving=false,distance=.08,velocity=0,lane=0,target=0,drag,still=false;
    function update(){
        buttons[1].textContent=reduce.matches?'Advance':driving?'Brake':'Drive';
        buttons[1].setAttribute('aria-pressed',driving);request();
    }
    function drive(){
        if(reduce.matches){distance+=1.32;velocity=(velocity+59)%215;}
        else driving=!driving;
        update();
    }
    function steer(value){
        target=Math.max(-1,Math.min(1,value));request();
    }
    buttons.forEach((b,i)=>on(b,'click',()=>i===1?drive():steer(target+(i-1)*.5)));
    on(reduce,'change',()=>{driving=false;velocity=0;update()});
    on(canvas,'keydown',e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight')steer(target+(e.key==='ArrowLeft'?-.5:.5));
        else if(e.key==='Enter'||e.key===' ')drive();
        else if(e.key==='Home'){steer(0);distance=.08;velocity=0;driving=false;update()}
        else return;e.preventDefault();
    });
    on(canvas,'pointerdown',e=>{if(e.button||!e.isPrimary)return;drag=[e.clientX,lane];canvas.setPointerCapture(e.pointerId)});
    on(canvas,'pointermove',e=>{if(drag)steer(drag[1]+(e.clientX-drag[0])*3.1/host.clientWidth)});
    on(canvas,'pointerup',e=>{if(drag&&Math.abs(e.clientX-drag[0])<6)drive();drag=null;});
    on(canvas,'lostpointercapture',()=>{drag=null});
    update();
    return {
        build(parts){
            // Spin each wheel about its own axle, keeping the chassis rigid.
            model.build({...parts,label:(pos,text,w,h,color,opt)=>{
                if(text==='R A C I N G')opt={rot:[PI/2,PI,0]};
                parts.label(pos,text,w,h,color,opt);
            },group:(_,fn,pivot)=>parts.group(()=>[0,0,0,distance*-111.4,0,0],fn,pivot)});
        },
        fallback(){still=true;canvas.tabIndex=0;canvas.setAttribute('role','button');canvas.setAttribute('aria-label','Drive and steer')},
        frame(dt,quiet){
            if(!quiet){
                const limit=driving?158+48*sin(distance*1.8)+17*cos(distance*3.1):0;
                velocity+=(limit-velocity)*(1-Math.exp(-dt/(driving?1020:377)));
                distance+=dt*velocity/195000;
            }
            lane+=(target-lane)*(quiet?1:1-Math.exp(-dt/174));
            const shift=lane*(coast.w<710?14:21);
            const bend=.14*sin(distance*.454+.78);
            const angle=-2.8-bend-.31*lane;
            host.style.setProperty('--lane',shift+'%');
            if(still)canvas.style.rotate=lane*6+'deg';
            bar.style.width=(distance%4)*25+'%';number.textContent=String(Math.round(velocity)).padStart(3,'0');
            scene(coast.ctx,coast.w,coast.h,distance,lane,velocity);
            return {run:driving||velocity>.2||Math.abs(target-lane)>.002,view:[angle,.357+.043*cos(distance*3),-.021*lane],size:[4.51,3.71]};
        }
    };
}
