import {orbit} from './stage.js?v=102';

export const markup=`
    <canvas class="river-view" aria-hidden="true"></canvas>
    <canvas class="wish-sky" aria-hidden="true"></canvas>
    <div class="hanging-lamp">
        <canvas class="model" tabindex="0" role="button" aria-label="Release a sky lantern. Drag the red lantern to guide the breeze."></canvas>
    </div>
    <button type="button" class="light-wish">
        <svg viewBox="0 0 20 24" aria-hidden="true"><path d="M4 2Q10 0 16 2Q18 8 15 18Q10 15 5 18Q2 8 4 2ZM7 20Q10 21 13 20M8 23H12"/></svg>
        Release a lantern
    </button>
`;
export const stillLabel='Pleated red lantern under a moonlit sky';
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
    const rnd=random(11071),small=w<680,moonX=w*(small?.764:.79),moonY=h*(small?.191:.277);
    const r=Math.min(h*.125,w*.092),horizon=h*.758;
    const sky=c.createLinearGradient(0,0,0,h);
    for(const [p,color] of [[0,'#11152d'],[.26,'#292145'],[.49,'#753653'],[.73,'#f18456'],[.76,'#e87655'],[.9,'#45223b'],[1,'#181225']])sky.addColorStop(p,color);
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
    river.addColorStop(0,'#934052');river.addColorStop(.47,'#41213e');river.addColorStop(1,'#181225');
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
    let time=0,pulse=0;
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
        resize(){landscape(valley)},
        frame(dt,quiet){
            const {ctx:c,w,h}=lights,small=w<680;
            if(!quiet){time+=dt*.001;pulse=Math.max(0,pulse-dt/1280);}
            c.clearRect(0,0,w,h);
            for(const item of distant){
                const y=(item.y+time*(.004+.34*item.s))%1;
                const x=item.x+.014*sin(time*.62+item.seed)+wind.yaw*y*.04;
                if(x>.29&&x<.71&&y>.28&&y<.85)continue;
                if(x>.71&&x<.87&&y>.57&&y<.89)continue;
                const s=h*item.s*(.53+y*.68);
                wish(c,x*w,h*(.739-y*.755),s,.21*sin(time*.6+item.seed));
            }
            for(const p of released){
                p.age+=quiet?0:dt/10500;
                if(p.age>=1)continue;
                const y=p.age,x=p.x+.06*sin(y*7+p.seed)+wind.yaw*y*.119;
                const ease=Math.min(1,y*3.5);
                const px=w*(.5+(x-.5)*ease);
                const py=h*(.816-.915*y);
                const size=(31-17*y)*(small?.63:1);
                c.globalAlpha=Math.min(1,.2+y*7);
                wish(c,px,py,size,-.12*sin(7*y));
                c.globalAlpha=1;
                if(y<.35)halo(c,px,h*.823,size*1.6,'#fa7112');
            }
            const roll=.047*sin(time*1.14)+.13*sin(pulse*PI*2)-wind.yaw*.105;
            host.style.setProperty('--swing',roll+'rad');
            return {view:[-.31+wind.yaw,.07,0],t:.56*(quiet?pulse:sin(PI*pulse)**3),run:!quiet};
        }
    };
}
