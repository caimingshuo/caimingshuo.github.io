import {orbit} from './stage.js?v=103';

export const markup=`
    <canvas class="river-view" aria-hidden="true"></canvas>
    <canvas class="wish-sky" aria-hidden="true"></canvas>
    <div class="ferry">
        <canvas class="model" tabindex="0" role="button" aria-label="Release a sky lantern. Drag to turn the lantern boat."></canvas>
    </div>
    <div class="fleet"><button type="button" class="light-wish">
        <svg viewBox="0 0 20 24" aria-hidden="true"><path d="M4 2Q10 0 16 2Q18 8 15 18Q10 15 5 18Q2 8 4 2ZM7 20Q10 21 13 20M8 23H12"/></svg>
        Launch a lantern
    </button><button type="button" class="sail">Sail east</button></div>
`;
export const stillLabel='Lantern festival over the river';
const {sin,cos,PI}=Math;
function random(seed){
    return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
}
function halo(c,x,y,r,hex){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,hex+'bb');g.addColorStop(.3,hex+'4e');g.addColorStop(1,hex+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function pavilion(c,x,y,s) {
    c.save();c.translate(x,y);c.scale(s,s);
    c.fillStyle='#1b1528';
    c.fillRect(-1,-133,2,49);
    for(let i=0;i<4;i++)c.fillRect(-2-i*.4,-127+4*i,4+.8*i,1.6);
    for(let i=0;i<5;i++){
        const r=13+i*2.9,Y=-95+i*20;
        c.fillStyle='#24182c';
        c.fillRect(-r*.62,Y,r*1.24,20);
        c.beginPath();
        c.moveTo(-r,Y-3);c.quadraticCurveTo(-r*.72,Y+3,0,Y-16);
        c.quadraticCurveTo(r*.73,Y+3,r,Y-3);c.lineTo(r*.73,Y+3);
        c.quadraticCurveTo(0,Y+6,-r*.73,Y+3);c.fill();
        c.fillStyle='#ffa44c';
        for(let k=-2;k<=2;k++)c.fillRect(r*.23*k-1,Y+5,2.3,3.3);
        for(const k of [-1,1])c.fillRect(k*r*.85,Y+2,1.4,3);
    }
    c.restore();
}
function landscape({ctx:c,w,h}){
    if(!w||!h)return;
    const rnd=random(11071),small=w<680,moonX=w*(small?.827:.86),moonY=h*(small?.16:.228);
    const r=Math.min(h*.125,w*.092),horizon=h*.644;
    const sky=c.createLinearGradient(0,0,0,h);
    for(const [p,color] of [[0,'#11152d'],[.23,'#34233e'],[.44,'#a34551'],[.63,'#fd985b'],[.76,'#e87655'],[.9,'#45223b'],[1,'#151725']])sky.addColorStop(p,color);
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    for(let i=0;i<w*.3;i++){
        c.fillStyle='rgba(255,232,174,'+rnd()*.74+')';
        c.fillRect(rnd()*w,rnd()*h*.56,rnd()*1.55+.45,1.3);
    }
    halo(c,moonX,moonY,r*3.3,'#ffbb68');
    c.save();
    c.beginPath();c.arc(moonX,moonY,r,0,2*PI);c.clip();
    const g=c.createLinearGradient(0,moonY-r,0,moonY+r);
    g.addColorStop(0,'#fffee0');g.addColorStop(.8,'#ffdf9f');g.addColorStop(1,'#ffb16f');
    c.fillStyle=g;c.fillRect(moonX-r,moonY-r,2*r,2*r);
    c.fillStyle='#ca663509';
    for(let i=0;i<640;i++){
        c.beginPath();c.arc(moonX+r*(2*rnd()-1),moonY+r*(2*rnd()-1),r*rnd()*.15,0,PI*2);c.fill();
    }
    c.restore();
    for(let j=0;j<29;j++){
        const x=rnd()*w,y=h*(.29+.345*rnd());
        c.fillStyle='#ffb07c12';
        c.beginPath();c.ellipse(x,y,(.03+rnd()*.17)*w,1+3*rnd(),-.028,0,PI*2);c.fill();
    }
    // Layered ink washes, ending in sharp ridges and a waterside silhouette.
    for(let j=0;j<5;j++){
        c.fillStyle=['#b55558','#82415a','#593052','#342142','#20172f'][j];
        c.beginPath();c.moveTo(0,horizon);
        for(let x=0;x<=w+3;x+=3){
            const u=x/w;
            const height=.07+.22*Math.abs(u-.5)+.042*sin(15*u+j*4)+.014*cos(55*u-j)+.006*cos(139*u+j)+rnd()*.006;
            c.lineTo(x,horizon-h*(.69-j*.078)*height/(j===4?1.6:.8));
        }
        c.lineTo(w,horizon);c.fill();
    }
    const templeX=w*(small?.84:.812);
    pavilion(c,templeX,horizon-h*.025,Math.min(w/635,h/520));
    pavilion(c,w*.128,horizon-h*.03,Math.min(w/755,h/901));
    for(let i=0;i<62;i++){
        const x=rnd()*w;
        if(x>w*.33&&x<w*.66)continue;
        const y=horizon-8-rnd()*11;
        c.fillStyle='#1a172b';c.fillRect(x,y,22,horizon-y);
        c.fillStyle='#f0a666';c.fillRect(x+4,y+2,rnd()*5,1.7);
    }
    // Bridge arches, reflected lantern light, and a scattering of gold leaf.
    c.strokeStyle='#211932';c.lineWidth=5;
    for(let i=0;i<7;i++){
        const a=w*.059,b=w*(.32+.059*i);
        c.beginPath();c.moveTo(b,horizon);c.quadraticCurveTo(b+a*.5,horizon-25,b+a,horizon);c.stroke();
    }
    c.fillStyle='#211932';c.fillRect(.304*w,horizon-18,.452*w,5);
    const river=c.createLinearGradient(0,horizon,0,h);
    river.addColorStop(0,'#934052');river.addColorStop(.47,'#41213e');river.addColorStop(1,'#151725');
    c.fillStyle=river;c.fillRect(0,horizon,w,h-horizon);
    for(let i=0;i<w*1.53;i++){
        const d=rnd(),y=horizon+d*(h-horizon);
        c.fillStyle=rnd()>.42?'#e1815a39':'#17152e6b';
        c.fillRect(w*rnd(),y,1+rnd()*w*.042,.45+rnd()*1.2);
        if(i%3===0){
            const x=moonX+(rnd()+rnd()-1)*r*(.63+d);
            c.fillStyle='rgba(255,195,101,'+(1-d)*rnd()*.8+')';
            c.fillRect(x,y,1+rnd()*r*.42,.55+rnd()*1.35);
        }
    }
}
function wish(c,x,y,s,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
    halo(c,0,0,3.5,'#fa6020');
    const g=c.createLinearGradient(0,-.74,0,.7);
    g.addColorStop(0,'#e73314');g.addColorStop(.66,'#ff9b2b');g.addColorStop(.91,'#fff7a2');g.addColorStop(1,'#f67026');
    c.fillStyle=g;c.beginPath();
    c.moveTo(-.38,.65);c.quadraticCurveTo(-.78,-.15,-.48,-.72);c.quadraticCurveTo(0,-.87,.48,-.72);
    c.quadraticCurveTo(.78,-.15,.38,.65);c.quadraticCurveTo(0,.8,-.38,.65);c.fill();
    c.fillStyle='#fff6b0';c.beginPath();c.ellipse(0,.62,.37,.086,0,0,2*PI);c.fill();
    c.fillRect(-.05,.88,.1,.17);
    c.restore();
}
export function setup(api){
    const {q,on,request,createLayer,reduce,host}=api;
    const valley=createLayer('.river-view'),lights=createLayer('.wish-sky');
    const rnd=random(42),released=[];
    let time=0,pulse=0,port=.61,journey=.61;
    const sail=q('.sail');
    on(sail,'click',()=>{
        port=port===.75?.26:.75;
        sail.textContent=port===.75?'Sail west':'Sail east';
        request();
    });
    const distant=Array.from({length:66},(_,i)=>({x:rnd(),y:rnd(),s:.002+rnd()**3*.024,seed:i*2.7}));
    function launch(){
        const x=.21+rnd()*.58;
        released.push({x,seed:rnd()*30,age:reduce.matches?.42+.54*rnd():0});
        if(released.length>20)released.shift();
        if(reduce.matches)pulse=pulse?0:1;
        else pulse=1;
        request();
    }
    const wind=orbit(api,launch,{gain:2.35,limit:1.55});
    on(q('.light-wish'),'click',launch);
    return {
        build({plate,rod,disc,ball,box,lathe,group}){
            const gold='#ffbf50',red='#cf3524',ink='#372337',teal='#193a49',up={axis:'y'};
            plate([0,-.63,0],[[-3,.28],[-2.28,-.43],[2.28,-.43],[3,.28]],1.46,ink);
            box([0,-.31,0],[5.95,.114,1.57],gold,.032);
            for(const side of [-1,1]){
                for(let i=-8;i<=8;i++) {
                    const x=i*.3;
                    ball([x,-.657,.736*side],.059,gold,{steps:6});
                    if(i%2===0)rod([x,-.25,.677*side],[x,.07,.677*side],.03,red);
                }
                rod([-2.57,.08,.68*side],[2.57,.08,.68*side],.047,gold);
                for(const x of [-1.46,0,1.46])
                    rod([x,-.27,.563*side],[x,1.063,.563*side],.067,red);
                for(const x of [-2.75,2.75]){
                    rod([x,-.28,.498*side],[x*1.11,.081,.498*side],.078,gold);
                }
            }
            box([0,.302,0],[2.71,1.075,.72],'#ff9437',.042);
            for(let i=-9;i<=9;i++)box([i*.146,.316,0],[.026,1.089,.769],red,.008);
            for(let j=0;j<2;j++){
                const width=j?1.28:2.18,y=.916+j*.568;
                box([0,y+.253,0],[width*1.34,.46,.86],red,.043);
                for(let i=-13;i<=13;i++){
                    const x=i*width/13,dy=.265*(i/13)**4;
                    for(const side of [-1,1]){
                        rod([x,y+.436+dy,0],[x,y+dy,side*1.14],width*.051,teal);
                        ball([x,y+dy,side*1.14],width*.04,gold,{steps:5});
                    }
                }
                rod([-width,y+.509,0],[width,y+.509,0],.069,gold);
            }
            for(const side of [-1,1])for(let i=-3;i<=3;i++){
                const x=i*.642,y=.589+.174*(i/3)**4,z=side*1.051;
                group(()=>[0,0,0,0,0,.093*sin(i*.9+time*2)+.31*pulse],()=>{
                    ball([x,y,z],[.249,.288,.249],i%2?'#fa3924':'#ff9620',{steps:12});
                    for(let k=-3;k<=3;k++)disc([x,y+k*.068,z],Math.sqrt(.249**2-(k*.059)**2)+.007,.017,i%2?gold:red,{...up,steps:5});
                    rod([x,y-.47,z],[x,y+.378,z],.035,gold);
                },[x,y+.4,z]);
            }
        },
        resize(){landscape(valley)},
        frame(dt,quiet){
            const {ctx:c,w,h}=lights,small=w<680;
            if(!quiet){time+=dt*.001;pulse=Math.max(0,pulse-dt/1280);}
            journey=quiet?port:journey+(port-journey)*(1-Math.exp(-dt/1080));
            const boatX=.5+(journey-.5)*(w<901?.36:1);
            host.style.setProperty('--mooring',boatX*100+'%');
            c.clearRect(0,0,w,h);
            const rad=Math.min(w*(small?.37:.22),h*.48);
            c.save();c.translate(boatX*w,h*.775);c.scale(1,.132);
            halo(c,0,0,rad*1.12,'#ec5526');
            c.restore();
            for(let i=0;i<72;i++){
                const x=(sin(i*42)+.12*sin(time+i))*rad*.86;
                c.fillStyle=i%2?'#ffc36c8a':'#e257278c';
                c.fillRect(boatX*w+x,h*.771+(i%24)*h*.007,rad*.113,1.59);
            }
            for(const item of distant){
                const y=(item.y+time*(.004+.34*item.s))%1;
                const x=item.x+.014*sin(time*.62+item.seed)+wind.yaw*y*.04;
                if(x<.51&&y>.48)continue;
                if(x>.71&&x<.87&&y>.57&&y<.89)continue;
                const s=h*item.s*(.53+y*.68);
                wish(c,x*w,h*(.638-y*.71),s,.21*sin(time*.6+item.seed));
            }
            for(const p of released){
                p.age+=quiet?0:dt/10500;
                if(p.age>=1)continue;
                const y=p.age,x=p.x+.06*sin(y*7+p.seed)+wind.yaw*y*.119;
                const ease=Math.min(1,y*3.5);
                const px=w*(boatX+(x-boatX)*ease);
                const py=h*(.472-.554*y);
                const size=(31-17*y)*(small?.63:1);
                c.globalAlpha=Math.min(1,.2+y*7);
                wish(c,px,py,size,-.12*sin(7*y));
                c.globalAlpha=1;
                if(y<.35)halo(c,px,h*.823,size*1.6,'#fa7112');
            }
            const roll=.047*sin(time*1.14)+.13*sin(pulse*PI*2)-wind.yaw*.105;
            return {view:[-.31+wind.yaw,.15,.038*sin(time*1.14)+roll*.34],size:[6.9,3.67],offset:[0,-.52],t:.56*(quiet?pulse:sin(PI*pulse)**3),run:!quiet};
        }
    };
}
