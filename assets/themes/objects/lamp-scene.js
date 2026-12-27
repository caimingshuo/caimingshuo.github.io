export const stillLabel='Articulated green reading lamp on a walnut desk';
export const markup=`
    <div class="reading-cone" aria-hidden="true"></div>
    <div class="light-stand">
        <canvas class="model" tabindex="0" role="button" aria-label="Switch lamp. Use left and right arrows to aim the shade."></canvas>
    </div>
    <div class="pull-cord" aria-hidden="true"></div>
    <div class="switch-box">
        <button type="button" aria-pressed="true" aria-label="Lamp power">
            <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" fill="none" aria-hidden="true"><path d="M8 5A9 9 0 1 0 16 5M12 1V11"/></svg>
        </button>
        <label>Brightness <input type="range" min="0" max="100" value="86" aria-label="Lamp brightness"></label>
    </div>
    <div class="desk-pen" aria-hidden="true"></div>
    <div class="desk-clip" aria-hidden="true"></div>
`;

export function setup({on,q,host,stage,canvas,request,reduce}){
    const power=q('.switch-box button'),dimmer=q('input');
    // A fixed pool follows the reader below the fold as well. The 3D
    // model itself uses the shared intersection/visibility scheduler.
    const shade=stage.appendChild(document.createElement('div'));
    shade.className='reading-shade';shade.setAttribute('aria-hidden','true');
    let lit=true,aim=.52,tilt=aim,yaw=-.28,rotation=yaw,drag,manual=false,brightness=86;
    let x=innerWidth*.5,y=Math.min(391,innerHeight*.46);
    function paint(){
        shade.style.setProperty('--px',x+'px');shade.style.setProperty('--py',y+'px');
        const b=lit?brightness/100:0;
        shade.style.setProperty('--glow',String(b));
        shade.style.setProperty('--dim',String(.32-b*.1));
        host.style.setProperty('--glow',String(b));
        host.style.setProperty('--beam',Math.max(-48,Math.min(3,-(x/innerWidth)*55))+'deg');
        power.setAttribute('aria-pressed',String(lit));
        request();
    }
    function toggle(){
        lit=!lit;
        dimmer.value=lit?brightness:0;
        paint();
    }
    function point(clientX,clientY){
        manual=true;x=clientX;y=clientY;
        aim=Math.min(1,Math.max(0,1.1-x/innerWidth));
        yaw=-.59+.57*Math.max(0,Math.min(1,y/innerHeight));
        paint();
    }
    on(document,'pointermove',e=>{
        if(e.target.closest?.('.switch-box,.theme-switcher')||e.pointerType==='touch'&&!drag)return;
        point(e.clientX,e.clientY);
    },{passive:true});
    on(stage,'pointerdown',e=>{
        if(e.pointerType==='touch'&&!e.target.closest('a,button,input,canvas,.switch-box'))point(e.clientX,e.clientY);
    },{passive:true});
    on(document,'focusin',e=>{
        if(!stage.contains(e.target)||!e.target.matches('a:focus-visible'))return;
        const box=e.target.getBoundingClientRect();
        point(box.left+box.width/2,box.top+box.height/2);
    });
    on(window,'resize',()=>{
        x=manual?Math.min(x,innerWidth):innerWidth*.5;
        y=manual?Math.min(y,innerHeight):Math.min(391,innerHeight*.46);
        paint();
    });
    on(power,'click',toggle);
    on(dimmer,'input',()=>{
        lit=dimmer.value!=='0';
        if(lit)brightness=+dimmer.value;
        paint();
    });
    on(canvas,'keydown',e=>{
        if(e.key==='Enter'||e.key===' ')toggle();
        else if(e.key.startsWith('Arrow')){
            const along=axis=>e.key==='Arrow'+axis?1:0;
            point(Math.max(0,Math.min(innerWidth,x+58*(along('Right')-along('Left')))),
                  Math.max(0,Math.min(innerHeight,y+44*(along('Down')-along('Up')))));
        } else return;
        e.preventDefault();
    });
    on(canvas,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return;
        drag=[e.clientX,e.clientY];
        canvas.setPointerCapture(e.pointerId);
    });
    on(canvas,'pointerup',e=>{
        if(!drag)return;
        if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<7)toggle();
        drag=null;
    });
    on(canvas,'lostpointercapture',()=>{drag=null;});
    paint();
    return {
        frame(dt,quiet){
            const alpha=quiet?1:1-Math.exp(-dt*.009);
            tilt+=(aim-tilt)*alpha;rotation+=(yaw-rotation)*alpha;
            return {t:tilt,view:[rotation,.23,-.042],size:[4.51,4.98],
                run:Math.abs(tilt-aim)>.001||Math.abs(rotation-yaw)>.001};
        },
        dispose(){shade.remove()}
    };
}
