// Lifecycle shared by the installations. Each scene supplies its own
// camera, interaction surface and foreground/background illustration.
export function mount(host,scene,studio,model,poster) {
    const events=new AbortController();
    const on=(el,event,fn,options={})=>el.addEventListener(event,fn,{...options,signal:events.signal});
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const q=selector=>host.querySelector(selector);
    const all=selector=>Array.from(host.querySelectorAll(selector));
    const stage=host.closest('.page');
    host.classList.add('recast');
    host.innerHTML=scene.markup;
    const canvas=q('.model');
    let gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    let engine=null,raf=0,time=0,visible=true,disposed=false;
    const surfaces=new Map();
    function createLayer(selector) {
        const layer=q(selector),ctx=layer.getContext('2d');
        const data={canvas:layer,ctx,w:0,h:0};
        surfaces.set(layer,data);
        return data;
    }
    function request(){
        if(!disposed && !raf && visible && !document.hidden)raf=requestAnimationFrame(frame);
    }
    const app=scene.setup({host,stage,canvas,q,all,on,createLayer,request,model,reduce});
    function fallback(){
        if(disposed)return;
        gl=engine=null;
        host.classList.add('still');
        canvas.style.backgroundImage='url("'+poster+'")';
        canvas.removeAttribute('tabindex');
        canvas.setAttribute('role','img');
        canvas.setAttribute('aria-label',scene.stillLabel);
        app.fallback?.();
    }
    if(gl) {
        try { engine=studio.renderer(gl,app.build||model.build); }
        catch { fallback(); }
    } else fallback();
    function fit(){
        for(const layer of [canvas,...surfaces.keys()]){
            const w=layer.clientWidth,h=layer.clientHeight;
            if(!w||!h)continue;
            const dpr=Math.min(devicePixelRatio||1,2,(layer===canvas?1320:1700)/Math.max(w,h));
            const x=Math.ceil(w*dpr),y=Math.ceil(h*dpr);
            if(layer.width!==x || layer.height!==y){layer.width=x;layer.height=y;}
            const data=surfaces.get(layer);
            if(data){
                data.w=w;data.h=h;data.ctx.setTransform(x/w,0,0,y/h,0,0);
            }
        }
        app.resize?.();
        request();
    }
    function frame(now){
        raf=0;
        if(disposed||!visible||document.hidden)return;
        const dt=time?Math.min(64,now-time):16;
        time=now;
        const state=app.frame(dt,reduce.matches);
        if(engine){
            const [yaw,pitch,roll=0]=state.view||model.view;
            const [width,height]=state.size||model.size;
            const [x,y]=state.offset||model.offset||[0,0];
            const view=studio.matrix([x,y,0,pitch,yaw,roll]);
            const scale=Math.min(canvas.width/width,canvas.height/height);
            const zoom=engine.draw(view,scale,state.t||0,state.repaint);
            if(app.project){
                app.project((a,b,c)=>{
                    const depth=1-.041*(view[2]*a+view[6]*b+view[10]*c);
                    return [(.5+zoom*(view[0]*a+view[4]*b+view[8]*c+x)/depth/canvas.width)*canvas.clientWidth,
                        (.5-zoom*(view[1]*a+view[5]*b+view[9]*c+y)/depth/canvas.height)*canvas.clientHeight];
                });
            }
        }
        if(state.run&&!reduce.matches)request();else time=0;
    }
    function wake(){
        if(visible&&!document.hidden)request();
        else { cancelAnimationFrame(raf);time=raf=0; }
    }
    on(canvas,'webglcontextlost',fallback);
    const resize=new ResizeObserver(fit);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake();});
    observer.observe(host);
    resize.observe(host);resize.observe(canvas);
    for(const layer of surfaces.keys())resize.observe(layer);
    on(document,'visibilitychange',wake);
    on(reduce,'change',request);
    fit();
    return ()=>{
        disposed=true;events.abort();cancelAnimationFrame(raf);
        resize.disconnect();observer.disconnect();
        app.dispose?.();engine?.dispose();
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
    };
}

// Keep vertical touch scrolling available while rotating a model.
export function orbit({on,canvas,request},activate,{gain=2.5,limit=1.3}={}) {
    const drag={yaw:0};
    let start;
    function turn(yaw){
        drag.yaw=Math.max(-limit,Math.min(limit,yaw));
        request();
    }
    on(canvas,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0||!canvas.hasAttribute('tabindex'))return;
        start={id:e.pointerId,x:e.clientX,y:e.clientY,angle:drag.yaw};
        canvas.setPointerCapture(e.pointerId);
    });
    on(canvas,'pointermove',e=>{
        if(start?.id===e.pointerId && Math.abs(e.clientX-start.x)>3)
            turn(start.angle+(e.clientX-start.x)/canvas.clientWidth*gain);
    });
    on(canvas,'pointerup',e=>{
        if(start?.id!==e.pointerId)return;
        if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<6)activate();
        start=null;
    });
    on(canvas,'lostpointercapture',()=>{start=null});
    on(canvas,'keydown',e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn(drag.yaw+(e.key==='ArrowLeft'?-.16:.16));
        else if(e.key==='Home')turn(0);
        else if(e.key==='Enter'||e.key===' ')activate();
        else return;
        e.preventDefault();
    });
    return drag;
}
