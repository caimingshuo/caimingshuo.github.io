// Dusk patrol. The sky and city use integral screen pixels on every display.
window.HomepagePixel = function (host) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'button');
    canvas.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowUp ArrowDown Enter Space Home');
    const fly = document.createElement('button');
    fly.type = 'button';
    fly.className = 'pixel-fly';
    const status = document.createElement('span');
    status.className = 'pixel-status';
    status.setAttribute('role','status');
    const warp=document.createElement('button');
    warp.type='button';
    warp.className='pixel-warp';
    warp.textContent='Warp';
    warp.setAttribute('aria-pressed','false');
    let tunnel=false;
    host.append(canvas,fly,status,warp);
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const on = (el,key,fn) => el.addEventListener(key,fn,{signal:events.signal});
    const {sin,cos,PI,abs,max,min,round} = Math;
    const clamp = (x,a=0,b=1) => max(a,min(b,x));
    const stops = [[.35,.28],[.47,.45],[.57,.23],[.66,.34],[.88,.41]];
    const start = [.203,.37], palette = {
        o:'#241c41',a:'#7b263a',r:'#f44356',p:'#ff8d5a',c:'#fff9d0',
        w:'#fad88d',d:'#82617c',b:'#34559a',l:'#65edff',g:'#267699'
    };
    const plane = [
        '                           ',
        '   ooo                     ',
        '  orpro     ooooo          ',
        '  orrrao   olcllgo     d   ',
        '  owwwao  olllgggo     d   ',
        '  orrraoooooooogoooo   d   ',
        ' occcccccccccccccccro  d   ',
        'orrrrroccwccccccrrrrao o   ',
        ' oaaaaaoowwwrrrrrprroooo   ',
        '  oddddddooooaaaaaao   d   ',
        '     ooorccccooood     d   ',
        '       orwwdo oco      d   ',
        '      orrao   ooo          ',
        '      oooo                 '
    ];
    const star=['   o   ','  oyo  ','ooycyoo','oyccyyo',' oyyyo ',' oyoyo ',' oo oo '];
    const gem={o:'#803758',y:'#ffcc37',c:'#fffbd1'};
    let w=0,h=0,frame=0,last=0,visible=true,disposed=false;
    let point=start,from=start,goal=start,flight=1,trip=0,scroll=0,pop=0;
    let intro=mq.matches?1:0,elapsed=0,heading=1;
    const caught=new Set();
    function setStatus(){
        const n=caught.size;
        fly.textContent=n===5?'Replay':'Fly  '+n+'/5';
        canvas.setAttribute('aria-label','Fly the plane. Choose a star or use the arrow keys to steer. Enter flies to the next star. Home starts over. '+n+' of 5 stars.');
        status.textContent=n===5?'Flight complete. Five stars collected.':n+' of 5 stars collected';
    }
    function rect(x,y,width,height,color) {
        ctx.fillStyle=color;ctx.fillRect(round(x),round(y),round(width),round(height));
    }
    function sprite(rows,x,y,colors,scale=1,dir=1){
        for(let j=0;j<rows.length;j++){
            const row=rows[j];
            for(let i=0;i<row.length;i++)if(colors[row[i]])
                rect(x+(i-(row.length>>1))*dir*scale,y+(j-(rows.length>>1))*scale,scale,scale,colors[row[i]]);
        }
    }
    // Parallax tile indices hash to stable windows and rooflines as the camera moves.
    function hash(i) {const v=sin(i*132.391+2.13)*13579.841;return v-Math.floor(v);}
    function sparkle(x,y,r,color) {
        rect(x-r,y,2*r+1,1,color);rect(x,y-r,1,r*2+1,color);
    }
    function skyline(layer,color,width,base,offset) {
        const step=width+1;
        for(let j=Math.floor(offset/step)-1;j<Math.ceil((w+offset)/step)+1;j++){
            const seed=j+layer*361;
            const x=round(j*step-offset), bw=round(width*(.8+.47*hash(seed)));
            const height=round((.07+.24*hash(seed+3))*h),top=round(base-height);
            rect(x,top,bw,h-top,color);
            if(hash(seed*9)>.5)rect(x+2,top-3,bw-5,4,color);
            if(hash(seed+17)>.82){
                rect(x+4,top-10,1,10,color);rect(x+3,top-3,3,4,color);
                rect(x+4,top-11,1,1,'#ff859d');
            }
            if(layer===0)continue;
            const side=layer===1?'#574382':'#282754';
            rect(x,top,2,height,side);
            if(layer===2)rect(x+1,top,bw-2,1,'#7d4775');
            for(let r=0;r<height-3;r+=4)for(let k=3;k<bw-2;k+=4){
                const lum=hash(seed*30+r*173+k*3);
                if(lum>.43)rect(x+k,top+r+2,2,1,lum>.86?'#ffda91':lum>.65?'#fc8b87':side);
            }
        }
    }
    // Perspective projection of octagonal gates with the plane steering the vanishing point.
    function gates(){
        const vx=w*(.45+.12*point[0]),vy=h*(.5+.15*point[1]);
        const near=1+(scroll*.024)%1;
        const radius=max(w,h)*.74;
        const rim=(i,z)=>{
            const a=(i+.5)*PI/4+sin(z*.42+scroll*.008)*.34;
            return [vx+(radius*cos(a)+12*sin(z*.5))/z,vy+radius*sin(a)/z];
        };
        function beam(a,b,col,n=1){
            const steps=max(abs(a[0]-b[0]),abs(a[1]-b[1]));
            for(let i=0;i<=steps;i++)rect(a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps,n,n,col);
        }
        if(tunnel){
            rect(0,0,w,h,'#121432');
            for(let i=0;i<w;i++)rect(hash(i)*w,hash(i*9)*h,1,1,i%5?'#665590':'#fff0ac');
            for(let j=13;j>=0;j--){
                const z=j+2.45-near;
                for(let i=0;i<8;i++){
                    beam(rim(i,z),rim(i,z+1),'#8c50b9');
                    beam(rim(i,z),rim(i+1,z),z>6?'#383479':z>4?'#6855c4':i%2?'#f76cc2':'#6de2f2',z<2?2:1);
                }
            }
        }else{
            const base=.74*h;
            rect(0,base,w,h,'#2b2459');
            for(let i=-15;i<=15;i++){
                beam([vx+i*w*.017,base],[vx+i*w*.115,h],'#a153b2');
            }
            for(let i=0;i<10;i++)rect(0,base+(h-base)/(i+2-near),w,1,i>3?'#a8529b':'#fd76bf');
            rect(0,base,w,1,'#ffc88a');
        }
    }
    function draw(){
        const sky=['#232254','#3e3479','#684398','#9457a9','#c86ca5','#f38292','#ff9a72','#ffc676','#f9b567'];
        for(let i=0;i<sky.length;i++)rect(0,round(i*h/10),w,round(h/10)+2,sky[i]);
        const shift=scroll+intro*15,night=star=>star%2?'#f7c2c2':'#ffe7c4';
        for(let i=0;i<w/8;i++){
            const x=round(hash(i)*w),y=round(hash(i*8+15)*h*.3);
            if(i%9===1)sparkle(x,y,1,night(i));else rect(x,y,1,1,night(i));
        }
        const sx=w*.72,sy=h*.48,r=round(h*.265);
        for(let j=-r;j<=r;j++){
            const width=round(Math.sqrt(r*r-j*j));
            if(j>0&&j%4===0)continue;
            rect(sx-width,sy+j,width*2,1,j<-r*.43?'#fff9be':j<1?'#ffe991':'#ffcd78');
        }
        for(let i=0;i<w/23;i++){
            const x=(hash(i+492)*(w+35)-shift*.07+w+35)%(w+35)-12;
            const y=h*(.18+.415*hash(i*39+4));
            const c=i%3?'#ffc297':'#f69f9e';
            rect(x,y,12+hash(i)*19,1,c);
            rect(x+3,y-1,3+hash(i)*10,1,c);
            if(i%2===0)rect(x+12,y+2,8,1,c);
        }
        skyline(0,'#ab5d92',10,h*.85,shift*.23);
        skyline(1,'#584280',14,h*.94,shift*.51);
        skyline(2,'#252249',17,h*1.035,shift);
        gates();
        // A foreground rail, rooftop antennas and sagging wires.
        const pitch=round(h*.92);
        for(let i=-1;!tunnel&&i<w/pitch+2;i++){
            const x=round(i*pitch-shift*1.2%pitch);
            rect(x,h*.77,2,h*.26,'#161a39');
            rect(x-3,h*.805,8,1,'#161a39');
            for(let p=0;p<pitch;p+=2)rect(x+p,h*.82+sin(p*PI/pitch)*4,2,1,'#191c3b');
        }
        rect(0,h-4,w,4,'#191c39');
        for(let i=0;i<stops.length;i++){
            if(caught.has(i))continue;
            const a=w*stops[i][0],b=h*stops[i][1];
            sprite(star,a,b,gem);
            if((Math.floor(elapsed*5)+i)%5===0)sparkle(a+4,b-4,1,'#fff7dc');
        }
        const sceneX=point[0]*w-22*(1-intro)**2;
        const sceneY=point[1]*h-3*sin(PI*intro);
        for(let i=0;i<6;i++){
            const d=14+i*4+round((elapsed*19)%4);
            rect(sceneX-d*heading,sceneY+1+round(sin(i*4+elapsed*10)),max(1,5-i),1,i<2?'#fff0b4':'#ffc99d');
        }
        sprite(plane,sceneX,sceneY,palette,1,heading);
        if(Math.floor(elapsed*14)%2===0)rect(sceneX+10*heading,sceneY-2,1,5,'#fff9d0');
        if(pop>0){
            const all=caught.size===stops.length;
            for(let i=0;i<(all?55:10);i++){
                const angle=i*2.4,d=(1-pop)*(9+18*hash(i));
                const x=(all?w*hash(i*7):sceneX)+cos(angle)*d;
                const y=(all?h*(.19+.37*hash(i+3)):sceneY)+sin(angle)*d;
                sparkle(x,y,pop>.54?1:0,['#fff2bc','#ffb42b','#99fff4'][i%3]);
            }
        }
    }
    function schedule(){
        if(!frame&&!disposed&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
    }
    function tick(now){
        frame=0;
        if(disposed||!visible||document.hidden)return;
        const dt=last?min(.075,(now-last)/1000):.016;
        last=now;
        if(!mq.matches)elapsed+=dt;
        intro=mq.matches?1:min(1,intro+dt/1.25);
        pop=mq.matches?0:max(0,pop-dt/(caught.size===5?1.45:.46));
        if(flight<1){
            flight=mq.matches?1:min(1,flight+dt/trip);
            const p=flight*flight*(3-2*flight);
            point=[from[0]+p*(goal[0]-from[0]), from[1]+p*(goal[1]-from[1])-.054*sin(p*PI)];
            if(!mq.matches)scroll+=dt*30;
            for(let i=0;i<stops.length;i++){
                if(caught.has(i))continue;
                if(abs(stops[i][0]-point[0])*w<10&&abs(stops[i][1]-point[1])*h<8){
                    caught.add(i);setStatus();
                    if(!mq.matches)pop=1;
                }
            }
        }
        draw();
        if(flight<1||intro<1||pop>0)schedule();else last=0;
    }
    function resize(){
        w=canvas.width=max(110,round(canvas.clientWidth/(canvas.clientWidth<620?2:3)));
        h=canvas.height=max(52,round(canvas.clientHeight/(canvas.clientWidth<620?2:3)));
        schedule();
    }
    function travel(target){
        from=point;goal=target;flight=0;
        if(abs(goal[0]-point[0])>.007)heading=goal[0]<point[0]?-1:1;
        trip=.32+Math.hypot(goal[0]-point[0],goal[1]-point[1])*.86;
        schedule();
    }
    function reset(){
        caught.clear();point=from=goal=start;flight=1;heading=1;scroll=pop=0;
        setStatus();schedule();
    }
    function next(){
        const index=stops.findIndex((_,i)=>!caught.has(i));
        if(index<0)reset();else travel(stops[index]);
    }
    on(fly,'click',next);
    on(warp,'click',()=>{
        tunnel=!tunnel;
        warp.textContent=tunnel?'City':'Warp';
        warp.setAttribute('aria-pressed',String(tunnel));
        schedule();
    });
    on(canvas,'click',e=>{
        if(!e.detail){next();return;}
        const x=e.offsetX/canvas.clientWidth,y=e.offsetY/canvas.clientHeight;
        const near=stops.find((s,i)=>!caught.has(i)&&Math.hypot((x-s[0])*w,(y-s[1])*h)<12);
        travel(near||[clamp(x,.095,.91),clamp(y,.13,.64)]);
    });
    on(canvas,'keydown',e=>{
        if(e.altKey||e.ctrlKey||e.metaKey)return;
        if(e.key==='Home')reset();
        else if(e.key==='Enter'||e.key===' '){if(!e.repeat)next();}
        else if(e.key.startsWith('Arrow')){
            const dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
            const dy=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;
            travel([clamp(goal[0]+dx*min(.08,13/w),.095,.91),clamp(goal[1]+dy*.09,.13,.64)]);
        }else return;
        e.preventDefault();e.stopPropagation();
    });
    function wake(){
        if(visible&&!document.hidden)schedule();
        else{cancelAnimationFrame(frame);frame=last=0;}
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake();});
    const size=new ResizeObserver(resize);
    observer.observe(host);size.observe(canvas);
    on(document,'visibilitychange',wake);on(mq,'change',wake);
    setStatus();resize();
    return ()=>{
        disposed=true;cancelAnimationFrame(frame);
        size.disconnect();observer.disconnect();events.abort();
    };
};
