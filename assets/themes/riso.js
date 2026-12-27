// Two passes through a small print shop. A strip of each sheet wraps around
// the roller. Project successive paper fibres onto the cylinder to lift the
// edges and compress the artwork towards the light.
window.HomepageRiso = function(host){
    'use strict';
    const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
    const controls=document.createElement('div'),print=document.createElement('button'),ink=document.createElement('button');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const proof=document.createElement('button');
    proof.type='button';
    host.append(canvas,controls);controls.append(proof,print,ink);
    let folded=true,angle=.48;
    canvas.tabIndex=0;canvas.setAttribute('role','slider');
    canvas.setAttribute('aria-label','Drag the roller to overprint, or use the arrow keys.');
    canvas.setAttribute('aria-valuemin',0);canvas.setAttribute('aria-valuemax',100);
    print.type=ink.type='button';
    const palettes=[['#10359e','#fc4320','#ffc527'],['#113d3c','#f52b81','#95d54a'],['#441772','#0679e6','#f6a018']];
    const tau=Math.PI*2,{sin,cos,min,max}=Math;
    let plates=[],position=1,color=0,frame,drag,w,h;
    const clamp=x=>max(0,min(1,x));
    function plate(index,overprint){
        const sheet=document.createElement('canvas'),g=sheet.getContext('2d');
        sheet.width=840;sheet.height=900;g.scale(2,2);
        const paper='#fff8e2',[dark,hot,warm]=palettes[color];
        const red=overprint?hot:paper,ochre=overprint?warm:paper;
        const rect=(x,y,a,b,fill)=>{g.fillStyle=fill;g.fillRect(x,y,a,b);};
        function disc(x,y,r,fill){g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=fill;g.fill();}
        function line(points,col,width=1){
            g.beginPath();for(const p of points)g.lineTo(...p);
            g.strokeStyle=col;g.lineWidth=width;g.stroke();
        }
        rect(0,0,420,450,paper);
        g.save();g.beginPath();g.rect(17,17,386,372);g.clip();
        if(index===0){
            // Tidal lines. A displaced screen of dots makes up the sky.
            for(let x=15;x<420;x+=5)for(let y=14;y<378;y+=5)disc(x,y,1.9-.004*y,dark);
            disc(222,171,131,red);disc(222,171,93,ochre);disc(222,171,80,red);
            for(let j=0;j<34;j++){
                const points=Array.from({length:122},(_,i)=>{
                    const x=i*3.5;
                    return [x,205+7.6*j+32*cos(x*.017+j*.093)+17*sin(x*.041-j*.04)];
                });
                line(points,paper,13);line(points,j%7===6?red:dark,4.9);
            }
            for(const [x,y] of [[120,118],[161,106],[99,136]])line([[x-12,y-4],[x,y+1],[x+8,y-10]],dark,3);
        }else if(index===1){
            rect(0,0,420,412,dark);
            g.translate(210,195);
            for(let j=0;j<32;j++){
                g.rotate(tau/32);
                g.beginPath();g.moveTo(0,0);g.bezierCurveTo(135,-73,210,-10,169,32);
                g.bezierCurveTo(150,-14,118,8,0,0);
                g.fillStyle=[paper,red,ochre,red][j%4];g.fill();
            }
            for(let i=0;i<12;i++)disc(0,0,85-i*6,[dark,red,paper][i%3]);
            disc(0,0,18,ochre);
        }else{
            rect(0,0,420,270,ochre);
            for(let y=26;y<400;y+=7)line([[0,y],[420,y]],paper,3.5);
            disc(310,106,59,red);
            for(let j=0;j<6;j++){
                const points=Array.from({length:140},(_,i)=>{
                    const x=i*3.1;
                    return [x,176+38*j+36*cos(.017*x+.91*j)+18*cos(x*.052+.56*j)+4*cos(.22*x+j)];
                });
                const path=new Path2D();for(const [x,y] of points)path.lineTo(x,y);
                path.lineTo(420,413);path.lineTo(0,413);path.closePath();
                g.fillStyle=[dark,red,dark,paper,red,dark][j];g.fill(path);
                g.save();g.clip(path);
                for(let x=10;x<491;x+=4)line([[x-95,147],[x,390]],j===3?dark:paper,1.12);
                g.restore();
            }
        }
        g.restore();g.fillStyle=dark;g.font='bold 13px monospace';
        g.fillText(['01   /   TIDE','02   /   IRIS','03   /   RIDGE'][index],19,426);
        for(let j=0;j<3;j++)disc(351+j*20,421,7,[dark,red,ochre][j]);
        return sheet;
    }
    function press(){
        plates=Array.from({length:3},(_,i)=>[plate(i,false),plate(i,true)]);
        ink.textContent='Swap inks  ↻';
        draw();
    }
    // The accordion has two vertical creases, changing the depth
    // gradient. Project strips onto the same camera for all three prints.
    function display(){
        const slim=w<590, size=min(w/(slim?2.5:2.81),h/1.24);
        const a=(slim?.4:.18)+.91*angle, middle=angle-.5;
        const screens=[];
        for(let j=0;j<3;j++){
            const side=j-1, yaw=-side*a+middle*.57;
            const hinge=side*.505;
            const offset=slim?.921:1;
            const column=u=>{
                const distance=u-(side<0?1:side>0?0:.5);
                const z=-.09+distance*sin(yaw)-(side?0:.03);
                const scale=size*3.2/(3.2-z);
                const x=w/2+scale*(hinge+distance*cos(yaw))*offset;
                return [x,h/2-.535*scale,scale*1.07];
            };
            const [x,y,H]=column(0),[r,t,R]=column(1);
            c.save();
            c.beginPath();c.moveTo(x,y);c.lineTo(r,t);c.lineTo(r,t+R);c.lineTo(x,y+H);c.closePath();
            c.shadowColor='#210526a6';c.shadowBlur=size*.06;c.shadowOffsetY=size*.056;
            c.fillStyle='#fff8e2';c.fill();c.restore();
            screens.push({column,j,side});
        }
        for(const {column,j,side} of screens){
            const n=150;
            for(let i=0;i<n;i++){
                const u=i/n;
                const [x,y,H]=column(u), [next]=column((i+1)/n);
                const width=next-x+.58;
                const k=(j+u)/3<=position?1:0;
                c.drawImage(plates[j][k],u*840,0,840/n+1,900,x,y,width,H);
                const d=side<0?1-u:u;
                c.fillStyle=side?'rgba(33,10,54,'+(.18*a*(1-d)+.05)+')':'rgba(255,255,255,'+(.14*u)+')';
                c.fillRect(x,y,width,H);
            }
        }
    }
    function draw(){
        if(!w||!h)return;
        const unit=min(w/1360,h/498),x=-10+position*(w+20);
        const radius=max(11,unit*26);
        print.textContent=folded?'Print  →':position>=.999?'Lift ink  ←':'Print  →';
        proof.textContent=folded?'Flatten':'Fold';
        proof.setAttribute('aria-pressed',String(folded));
        canvas.setAttribute('aria-label',folded?'Drag to open or close the folded proof. Enter to print.':'Drag the ink roller. Enter to print.');
        canvas.setAttribute('aria-valuenow',Math.round(100*(folded?angle:position)));
        c.clearRect(0,0,w,h);
        if(folded){display();return;}
        const gradient=(l,r,colors)=>{
            const g=c.createLinearGradient(l,0,r,0);
            colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
        };
        // The two screens bend out of the same tangent, on opposite sides.
        for(let i=0;i<3;i++){
            const L=w/2+(i-1)*451*unit-210*unit,T=(h-450*unit)*.5,W=420*unit,H=450*unit;
            c.save();c.translate(L,T);c.scale(unit,unit);
            c.shadowColor='#411b2775';c.shadowBlur=unit*14;c.shadowOffsetY=unit*7;
            c.fillStyle='#fff8df';c.fillRect(0,0,420,450);c.restore();
            const cut=clamp((x-L)/W),R=radius*1.67;
            for(let k=0;k<2;k++){
                const A=k?0:cut,B=k?cut:1;
                if(A!==B)c.drawImage(plates[i][k],840*A,0,840*(B-A),900,L+W*A,T,W*(B-A),H);
                const sign=k?-1:1;
                for(let j=0;j<27;j++){
                    const a=j/27,b=(j+1)/27;
                    const s=x+sign*R*sin(a*Math.PI/2),end=x+sign*R*sin(b*Math.PI/2);
                    const X=min(s,end),u=(X-L)/W;
                    if(u<0||u>1)continue;
                    const lift=unit*17*(1-a)*(1-a);
                    const width=Math.abs(end-s)+.58;
                    c.drawImage(plates[i][k],840*u,0,840*width/W,900,X,T-lift,width,H+lift*2);
                    c.fillStyle='rgba(31,8,28,'+(.6*(1-a)**2)+')';
                    c.fillRect(X,T-lift,width,H+lift*2);
                }
            }
            // Registration crosses just beyond the trim.
            c.fillStyle='#102769';
            for(const a of [-8,428])for(const b of [-9,459]){
                c.fillRect(L+(a-6)*unit,T+b*unit,12*unit,1);
                c.fillRect(L+a*unit,T+(b-6)*unit,1,12*unit);
            }
        }
        const left=x-radius,right=x+radius;
        function roll(y,H,colors,r=radius){
            c.fillStyle=gradient(x-r,x+r,colors);
            c.beginPath();c.roundRect(x-r,y,r*2,H,min(5,r*.2));c.fill();
        }
        const chrome=['#202032','#7c7f90','#fffffa','#b1b2be','#434958','#dad8d4','#393540'];
        roll(0,h,chrome,radius*.56);
        roll(h*.025,h*.95,chrome,radius*1.14);
        const col=palettes[color][1];
        roll(h*.047,h*.906,['#240e29',col,'#ffdee1',col,'#511124','#231e36']);
        c.fillStyle='#fff7db';
        for(let j=-1;j<=1;j++)c.fillRect(left+radius*.69,h*.5+j*6,radius*.54,2);
    }
    function run(){
        cancelAnimationFrame(frame);
        if(folded && position>=.999)position=0;
        folded=false;
        const start=position,to=start>.999?0:1,begin=performance.now();
        function roll(now){
            const q=reduce.matches?1:clamp((now-begin)/1100);
            position=start+(to-start)*(.5-.5*cos(q*Math.PI));draw();
            if(q<1)frame=requestAnimationFrame(roll);
        }
        roll(begin);
    }
    function slide(p){cancelAnimationFrame(frame);if(folded)angle=clamp(p);else position=clamp(p);draw();}
    function grab(e){
        const r=canvas.getBoundingClientRect();slide((e.clientX-r.left)/r.width);
    }
    canvas.onpointerdown=e=>{if(!e.button){drag=e.pointerId;canvas.setPointerCapture(drag);grab(e);}};
    canvas.onpointermove=e=>{if(drag===e.pointerId)grab(e);};
    canvas.onlostpointercapture=()=>{drag=null;};
    canvas.onkeydown=e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowDown')slide((folded?angle:position)-.055);
        else if(e.key==='ArrowRight'||e.key==='ArrowUp')slide((folded?angle:position)+.055);
        else if(e.key==='Home')slide(0);
        else if(e.key==='End')slide(1);
        else if(e.key==='Enter'||e.key===' ')run();
        else return;
        e.preventDefault();
    };
    proof.onclick=()=>{cancelAnimationFrame(frame);folded=!folded;draw();};
    print.onclick=run;
    ink.onclick=()=>{color=(color+1)%palettes.length;press();};
    const observer=new ResizeObserver(()=>{
        w=canvas.clientWidth;h=canvas.clientHeight;
        const scale=min(devicePixelRatio,2);
        canvas.width=w*scale;canvas.height=h*scale;
        c.setTransform(scale,0,0,scale,0,0);draw();
    });
    observer.observe(canvas);press();
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);};
};
