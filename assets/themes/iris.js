// An optical bench. The signed distance and its analytic gradient travel
// together so the normal stays continuous when two drops fuse.
window.HomepageIris = function (host) {
    'use strict';
    const canvas=document.createElement('canvas');
    const gl=navigator.connection?.saveData?null:canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
    const fragment=`
        precision highp float;
        uniform vec2 resolution,drag;
        uniform float mode, time;
        const vec3 white=vec3(1.);
        // A folded silk backdrop in studio coordinates.
        vec3 silk(vec2 p) {
            float t=time*.45;
            float f=.55*p.x+.86*p.y+.22*sin(2.6*p.x+1.4*p.y+t)+.16*sin(4.5*p.y-2.2*p.x-t);
            float band=f+.18*sin(p.x*1.7+f*2.7);
            vec3 col=.77+.25*cos(vec3(1.9,3.7,4.9)+band*6.4);
            col=mix(col,vec3(.26,.24,.89),.8*pow(.5+.5*sin(9.*band+1.1),4.));
            col+=vec3(.28,.35,.25)*pow(.5+.5*sin(band*9.+3.),11.);
            col+=.24*pow(.5+.5*sin(band*18.-.24),18.);
            col+=.07*sin(182.*f+1.)*pow(.5+.5*cos(f*10.),5.);
            return col;
        }
        vec3 drop(vec2 p,float r){
            float m=length(p);
            return vec3(p/max(.0001,m),m-r);
        }
        vec3 join(vec3 a,vec3 b,float k){
            float u=clamp(.5+.5*(b.z-a.z)/k,0.,1.);
            return mix(b,a,u)-vec3(0.,0.,k*u*(1.-u));
        }
        void main(){
            float ratio=resolution.x/resolution.y;
            float wide=smoothstep(.86,1.8,ratio);
            vec2 p=(gl_FragCoord.xy-.5*resolution)/resolution.y;
            // Two interleaved rings of droplets in a rotating, tilted plane.
            // A free lens can gather the drops into a single continuous surface.
            vec2 center=vec2(0.,.045)+drag;
            vec2 q=p-vec2(0.,.045);
            float radius=min(.307,ratio*.301);
            float units=radius/.307;
            vec3 g=drop(p-center,.129*units);
            for(int j=0;j<10;j++){
                float a=float(j)*.6283185+.38*time;
                float z=sin(3.*a-time*.87);
                vec2 bead=vec2(cos(a),sin(a))*(radius+.036*z*units);
                bead.x*=1.+wide*.44;
                bead.y*=.87;
                bead.y+=bead.x*.11;
                g=join(g,drop(q-bead,(.095+.036*z)*units),.10*units);
                vec2 outer=bead*1.39;
                outer.x*=1.+.28*wide;
                g=join(g,drop(q-outer,(.022-.008*z)*units),.037*units);
            }
            vec2 ripple=p-center;
            float range=length(ripple);
            float wave=sin(61.*range-6.*time)*exp(-3.3*range);
            p+=ripple*.12*wave;
            vec3 color=vec3(.054,.044,.145)+vec3(.22,.15,.43)*exp(-1.7*length(q));
            float line=sin(87.*length(p-vec2(.07,.1))+.72*sin(p.x*14.+time*.4));
            color+=vec3(.24,.20,.49)*pow(.5+.5*line,12.)*.51;
            color+=vec3(.16,.11,.24)*wave;
            float a=g.z;
            if(a>0.){
                color*=1.-.38*exp(-a*14.)*clamp(.5-.42*g.y+.2*g.x,0.,1.);
                color+=.19*exp(-a*30.);
            }else{
                float depth=1.-exp(a*13.);
                float slope=1.-depth;
                vec2 v=g.xy*slope;
                if(mode==1.) {
                    // Fold the normal around each of twelve facet boundaries.
                    float theta=floor(atan(v.y,v.x)*1.90986+.5)*.523599;
                    v=mix(v,vec2(cos(theta),sin(theta))*floor(slope*5.+1.)*.19,.83);
                }
                if(mode==2.)v.x+=.27*sin(116.*p.x+time)*smoothstep(.0,.06,-a);
                v+=.14*wave*ripple;
                vec3 N=normalize(vec3(v,sqrt(max(.01,1.-dot(v,v)))));
                vec3 ray=refract(vec3(0.,0.,-1.),N,.659);
                vec3 R=reflect(vec3(0.,0.,-1.),N);
                vec2 uv=p+ray.xy*(.76+.44*depth)+.08*R.xy;
                vec2 split=.062*N.xy;
                color=vec3(silk(uv+split).r,silk(uv).g,silk(uv-split).b);
                float rim=pow(1.-N.z,2.);
                vec3 iridescence=.52+.48*cos(vec3(0.,2.,4.)+R.y*5.+a*44.);
                color=mix(color,iridescence,.52*slope);
                color*=vec3(.93,.88,1.16)*(.62+.39*sin(24.*a+1.3));
                // A dark horizon, the softbox above it, a strip light and the
                // focused caustic opposite the light source.
                color*=.49+.51*smoothstep(-.91,-.23,R.y);
                color=mix(color,vec3(.13,.08,.34),.81*exp(-abs(R.z+.49)*7.));
                color+=.85*pow(max(0.,dot(R,normalize(vec3(-.46,.75,.5)))),15.);
                color+=.86*pow(max(0.,dot(R,normalize(vec3(.35,-.74,-.58)))),10.);
                color+=.8*exp(-28.*abs(R.y+.18*R.x-.84));
                color+=.92*exp(-80.*abs(R.z+.24))+.64*exp(-53.*abs(R.z+.82));
                color=mix(color,white,.89*rim);
                color+=.36*pow(max(dot(N,normalize(vec3(.37,-.5,.26))),0.),14.);
            }
            gl_FragColor=vec4(color,1.);
        }`;
    let program,buffer;
    function release(){
        if(!gl)return;
        if(buffer)gl.deleteBuffer(buffer);
        if(program)gl.deleteProgram(program);
    }
    function fallback(){
        release();host.classList.add('is-static');host.replaceChildren();
    }
    function shader(type,src){
        const part=gl.createShader(type);
        gl.shaderSource(part,src);gl.compileShader(part);
        gl.attachShader(program,part);gl.deleteShader(part);
    }
    if(!gl)return fallback();
    program=gl.createProgram();
    shader(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
    shader(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return fallback();
    gl.useProgram(program);
    buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,'p');
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    const uniform=k=>gl.getUniformLocation(program,k);
    const size=uniform('resolution'),drag=uniform('drag'),time=uniform('time'),mode=uniform('mode');
    const reduce=matchMedia('(prefers-reduced-motion:reduce)');
    let x=0,y=0,t=0,current=0,frame=0,last=0,visible=false,paused=false;
    const buttons=document.createElement('div');
    const switches=['Liquid','Prism','Fluted','Ⅱ'].map((s,i)=>{
        const button=document.createElement('button');
        button.type='button';button.textContent=s;
        button.onclick=()=>{
            if(i===3)paused=!paused;
            else current=i;
            sync();
        };
        buttons.append(button);return button;
    });
    const recenter=document.createElement('button');
    recenter.type='button';
    recenter.textContent='↺';
    recenter.setAttribute('aria-label','Center lens');
    recenter.onclick=()=>{x=y=t=0;sync();};
    buttons.append(recenter);
    canvas.tabIndex=0;
    canvas.setAttribute('role','button');
    canvas.setAttribute('aria-label','Drag to merge the glass drops. Arrows move the lens. Enter switches finish. Home resets.');
    host.append(canvas,buttons);
    function paint(){
        gl.uniform2f(size,canvas.width,canvas.height);
        gl.uniform2f(drag,x,y);
        gl.uniform1f(mode,current);gl.uniform1f(time,t);
        gl.drawArrays(gl.TRIANGLES,0,3);
    }
    function animate(now){
        if(now-last>=46){
            t+=Math.min(now-last,80)*.00064;
            last=now;paint();
        }
        frame=requestAnimationFrame(animate);
    }
    function sync(){
        cancelAnimationFrame(frame);
        switches.slice(0,3).forEach((b,i)=>b.setAttribute('aria-pressed',i===current));
        switches[3].hidden=reduce.matches;
        switches[3].textContent=paused?'▶':'Ⅱ';
        switches[3].setAttribute('aria-label',paused?'Animate glass':'Pause glass');
        if(!visible||document.hidden)return;
        paint();
        if(!paused&&!reduce.matches)frame=requestAnimationFrame(animate);
    }
    const resize=new ResizeObserver(()=>{
        const w=canvas.clientWidth,h=canvas.clientHeight;
        if(!w||!h)return;
        const scale=Math.min(devicePixelRatio,2,Math.sqrt(960000/(w*h)));
        canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
        gl.viewport(0,0,canvas.width,canvas.height);paint();
    });
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    function move(X,Y){
        const aspect=canvas.clientWidth/canvas.clientHeight;
        x=Math.min(.45*aspect,Math.max(-.45*aspect,X));
        y=Math.min(.39,Math.max(-.43,Y));paint();
    }
    function grab(e){
        const r=canvas.getBoundingClientRect();
        move((e.clientX-r.left-.5*r.width)/r.height,.455-(e.clientY-r.top)/r.height);
    }
    canvas.onpointerdown=e=>{if(!e.button){canvas.setPointerCapture(e.pointerId);grab(e);}};
    canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))grab(e);};
    canvas.onkeydown=e=>{
        const steps={ArrowLeft:[-.07,0],ArrowRight:[.07,0],ArrowDown:[0,-.07],ArrowUp:[0,.07]};
        if(steps[e.key])move(x+steps[e.key][0],y+steps[e.key][1]);
        else if(e.key==='Home'){x=y=t=current=0;sync();}
        else if(e.key==='Enter'||e.key===' '){current=(current+1)%3;sync();}
        else return;
        e.preventDefault();
    };
    function cleanup(){
        cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();
        document.removeEventListener('visibilitychange',sync);
        reduce.removeEventListener('change',sync);release();
    }
    canvas.onwebglcontextlost=()=>{cleanup();host.classList.add('is-static');host.replaceChildren();};
    document.addEventListener('visibilitychange',sync);
    reduce.addEventListener('change',sync);
    resize.observe(canvas);observer.observe(host);sync();
    return cleanup;
};
