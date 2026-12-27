// Local studio for the object studies. All dimensions are in model space.
// Shapes are tessellated once, packed by joint, then only their matrices change.
const PI = Math.PI, TAU = 2 * PI, {sin,cos} = Math;
const zero = [0,0,0];
const clamp = (x,a,b) => Math.max(a, Math.min(b,x));
const rgb = s => [1,3,5].map(i => parseInt(s.slice(i,i+2),16) / 255);

function matrix([x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1], [a,b,c]=zero) {
    const u=cos(rx), v=sin(rx), p=cos(ry), q=sin(ry), m=cos(rz), n=sin(rz);
    // Camera and joints use Y, then X, then Z rotations.
    const t = [p*m-q*v*n,p*n+q*v*m,-u*q,0, -u*n,u*m,v,0,
               q*m+p*v*n,q*n-p*v*m,u*p,0, 0,0,0,1];
    for(let i=0;i<3;i++){t[i]*=sx;t[i+4]*=sy;t[i+8]*=sz;}
    t[12]=x+a-a*t[0]-b*t[4]-c*t[8];
    t[13]=y+b-a*t[1]-b*t[5]-c*t[9];
    t[14]=z+c-a*t[2]-b*t[6]-c*t[10];
    return t;
}

function geometry(build) {
    let vertices=[], indices=[], parts=[];
    let part = { pose: () => zero, pivot:zero, first:0 };
    let firstVertex=0;
    function finish() {
        if(indices.length<=part.first)return;
        // Sparse support points bound the silhouette as the viewer orbits.
        const points=[];
        const stride=12*Math.max(1,Math.floor((vertices.length-firstVertex)/12000));
        for(let i=firstVertex;i<vertices.length;i+=stride)points.push(vertices[i],vertices[i+1],vertices[i+2]);
        parts.push({...part, points:new Float32Array(points),count:indices.length-part.first});
        firstVertex=vertices.length;
    }
    function group(pose,fn,pivot=zero) {
        const parent=part;
        finish(); part={pose,pivot,first:indices.length};
        fn(); finish(); part={...parent,first:indices.length};
    }
    // Each profile has a local XY plane. Extrusions face +Z by default.
    function surface(pos, color, opt, rows, columns, fn) {
        const rot=opt.rot || (opt.axis==='y'?[-PI/2,0,0]:opt.axis==='x'?[0,PI/2,0]:zero);
        const t=matrix([...pos,...rot]), [r,g,b]=rgb(color);
        const start=vertices.length/12;
        for (let i=0;i<=rows;i++) {
            for(let j=0;j<=columns;j++){
                const [x,y,z,a,d,c,u=0,v=0]=fn(i,j);
                vertices.push(
                    t[0]*x+t[4]*y+t[8]*z+t[12], t[1]*x+t[5]*y+t[9]*z+t[13], t[2]*x+t[6]*y+t[10]*z+t[14],
                    t[0]*a+t[4]*d+t[8]*c,t[1]*a+t[5]*d+t[9]*c,t[2]*a+t[6]*d+t[10]*c,
                    r,g,b,opt.m||0,u,v
                );
                if(i && j) {
                    const k=start+i*(columns+1)+j;
                    indices.push(k-columns-2,k-columns-1,k,k,k-1,k-columns-2);
                }
            }
        }
    }
    // Rounded extrusion with a separate radius for the rim and for the silhouette.
    function box(pos,[w,h,d],color,r=.045,opt={}) {
        const a=w/2,b=h/2,c=d/2;
        r=Math.min(a,b,r);
        const edge=Math.min(c,r,opt.bevel??r*.65), circular=a===r&&b===r;
        const steps=opt.steps ?? (r<.035?2:r<.14?4:8);
        const bevels=edge<.024?2:5;
        const rows=2*bevels+3;
        surface(pos,color,opt,rows,4*(steps+1),(i,j)=>{
            if(j===4*(steps+1)) j=0;
            const side=i<=bevels+1?-1:1;
            const end=i===0||i===rows;
            const phi=side*PI/2*(end?1:Math.abs(i-1.5-bevels)-.5)/ (end?1:bevels);
            const quadrant=Math.floor(j/(steps+1)), f=(j%(steps+1))/steps;
            const angle=(quadrant+f)*PI/2;
            const inset=r-edge*(1-cos(phi));
            const x=end?0:(quadrant===1||quadrant===2?-1:1)*(a-r)+cos(angle)*inset;
            const y=end?0:(quadrant>1?-1:1)*(b-r)+sin(angle)*inset;
            return [x,y,side*(c-edge)+sin(phi)*edge,cos(angle)*cos(phi),sin(angle)*cos(phi),sin(phi),
                    circular?x/r:x/a,circular?y/r:y/b];
        });
    }
    function disc(pos,r,d,col,opt={}) {
        box(pos,[2*r,2*r,d],col,r,{steps:r>.38?22:r>.12?12:7,bevel:Math.min(.032,r*.13),...opt});
    }
    function ring(pos,r,wire,col,opt={}) {
        const n=opt.steps||64;
        surface(pos,col,opt,12,n,(i,j)=>{
            const a=TAU*i/12,b=TAU*j/n, k=r+wire*cos(a);
            return [k*cos(b),k*sin(b),wire*sin(a),cos(a)*cos(b),cos(a)*sin(b),sin(a)];
        });
    }
    function ball(pos,r,col,opt={}) {
        const [x,y,z]=typeof r==='number'?[r,r,r]:r;
        const n=opt.steps||24;
        surface(pos,col,opt,n,2*n,(i,j)=>{
            const a=PI*i/n,b=PI*j/n;
            const u=cos(a),v=sin(a)*sin(b),w=sin(a)*cos(b);
            return [x*v,y*u,z*w,v/x,u/y,w/z,v,u];
        });
    }
    function rod(from,to,r,color,opt={}) {
        const [x,y,z]=to.map((a,i)=>a-from[i]),length=Math.hypot(x,y,z);
        disc(from.map((a,i)=>(a+to[i])/2),r,length,color,{...opt,rot:[Math.atan2(-y,z),Math.asin(x/length),0]});
    }
    // Revolve a stepped silhouette around the vertical axis. Profile entries
    // are [radius, height] ordered from base to crown.
    function lathe(pos,profile,color,opt={}) {
        const n=opt.steps||56;
        for(let k=1;k<profile.length;k++){
            const [u,v]=profile[k-1], [r,y]=profile[k];
            surface(pos,color,opt,1,n,(i,j)=>{
                const a=TAU*j/n, radius=i?r:u;
                return [radius*cos(a),i?y:v,radius*sin(a),cos(a)*(y-v),u-r,sin(a)*(y-v),cos(a),sin(a)];
            });
        }
    }
    // Convex XY profiles for wings, pennants and other planar facets.
    function plate(pos,points,d,color,opt={}) {
        const N=points.length;
        for(const side of [-1,1]) {
            surface(pos,color,opt,1,N,(i,j)=>[...(i?points[j%N]:points[0]),d/2*side,0,0,side]);
        }
        points.forEach(([x,y],k)=>{
            const [a,b]=points[(k+1)%N];
            surface(pos,color,opt,1,1,(i,j)=>[i?x:a,i?y:b,(j-.5)*d,b-y,x-a,0]);
        });
    }
    const atlas=document.createElement('canvas');
    atlas.width=1024; atlas.height=1024;
    const ctx=atlas.getContext('2d');
    let row=0;
    function label(pos,text,w,h,color,opt={}) {
        const k=row++;
        // A keyboard atlas fits many short legends. Studio models keep their
        // original 512-pixel strips when narrow glyphs aren't requested.
        const columns=opt.narrow?8:2, cell=1024/columns;
        const x=k%columns*cell, y=Math.floor(k/columns)*80;
        ctx.font=(opt.font||'700 56px Arial');
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='white';
        ctx.save();ctx.translate(x+cell/2,y+40);
        ctx.scale((cell-37)/Math.max(1,ctx.measureText(text).width),1.12);
        ctx.fillText(text,0,0);ctx.restore();
        surface(pos,color,{...opt,m:5},1,1,(i,j)=>[(j-.5)*w,(.5-i)*h,0,0,0,1,(x+4+j*(cell-8))/1024,(y+2+i*76)/1024]);
    }
    // Printed jackets, ceramic cups and TV glass use an independent 3×3
    // texture atlas. Only changed images are repainted and uploaded.
    const pieces=[];
    function print(pos,w,h,paint,opt={}) {
        const cell=340,index=pieces.length;
        const x=index%3*cell+6,y=Math.floor(index/3)*cell+6;
        if(row||index>=9)throw new Error('Independent image atlas required');
        const render=()=>{
            ctx.save();ctx.translate(x,y);ctx.scale(328/320,328/320);
            ctx.clearRect(-2,-2,324,324);
            ctx.beginPath();ctx.rect(0,0,320,320);ctx.clip();paint(ctx);ctx.restore();
        };
        pieces.push(render);render();
        surface(pos,'#ffffff',{...opt,m:6},1,1,(i,j)=>[(j-.5)*w,(.5-i)*h,0,0,0,1,(x+1+j*326)/1024,(y+1+i*326)/1024]);
    }
    build({group,box,disc,ball,ring,rod,label,lathe,plate,print});
    finish();
    return {parts,atlas,pieces,vertices:new Float32Array(vertices),indices:new Uint32Array(indices)};
}

const vertex=`#version 300 es
layout(location=0) in vec3 pt;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 ink;
layout(location=3) in vec2 uv;
uniform mat4 joint, view;
uniform vec2 zoom;
uniform bool depthPass;
out vec3 p, n, shadePos;
out vec4 paint;
out vec2 tex;
void main(){
    mat4 m=view*joint;
    p=(m*vec4(pt,1.)).xyz;
    n=mat3(m)*normal;
    tex=uv; paint=ink;
    // Orthonormal axes looking down from the key softbox.
    shadePos=vec3(dot(p,vec3(.7071,0.,.7071)),dot(p,vec3(.5,.7071,-.5)),dot(p,vec3(.5,-.7071,-.5)))/5.;
    if(depthPass) gl_Position=vec4(shadePos,1.);
    else gl_Position=vec4(p.xy*zoom,-p.z*.125,1.-p.z*.041);
}`;
const fragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
uniform sampler2DShadow shadow;
uniform sampler2D decal;
in vec3 p,n,shadePos;
in vec4 paint;
in vec2 tex;
out vec4 result;
float softBox(float x,float center,float width){
    return 1.-smoothstep(width*.48,width,abs(x-center));
}
void main(){
    vec3 N=normalize(n);
    vec3 V=normalize(vec3(-p.xy,24.-p.z));
    vec3 R=reflect(-V,N);
    vec3 L=vec3(-.5,.7071,.5);
    float m=paint.a;
    vec3 base=paint.rgb;
    if(m==5. && texture(decal,tex).a<.45) discard;
    float ndl=max(0.,dot(N,L));
    float edge=pow(1.-max(dot(N,V),0.),3.);
    vec3 coord=shadePos*.5+.5;
    coord.z-=.0014+.0015*(1.-ndl);
    float vis=0.;
    for(int i=0;i<12;i++){
        float a=float(i)*2.4;
        vec2 offset=vec2(cos(a),sin(a))*.00225*sqrt(float(i)+.4);
        vis+=texture(shadow,coord+vec3(offset,0.));
    }
    vis/=12.;
    vec3 c=base*(vec3(.675,.69,.712)+.15*N.y+.442*ndl*vis-.14*(1.-vis));
    c+=base*vec3(.115,.078,.055)*max(0.,-N.y);
    float window=softBox(R.y+.27*R.x,.69,.24);
    float rail=softBox(R.x-.37*R.y,.81,.1);
    float strip=softBox(R.x+.13*R.y,-.72,.175);
    float spec=pow(max(0.,dot(N,normalize(L+V))),36.)*vis;
    c+=vec3(.085*window+.067*rail+.06*strip+.115*spec+.113*edge);
    if(m==1.||m==2.){
        c=c*(.81+.20*R.y+.38*window+.52*strip+.16*rail);
        c+=.23*window+.175*strip+.24*rail+.19*spec+.1*edge;
        if(m==2.){
            float grooves=atan(tex.y,tex.x)*84.;
            c*=1.-.41*smoothstep(.05,.65,cos(grooves));
        }
    }
    if(m==3.){
        float d=length(tex);
        vec2 p2=tex+.12*V.xy;
        c=mix(vec3(.021,.035,.096),base,smoothstep(.37,.94,d)*.77);
        c+=vec3(.014,.095,.12)*softBox(d,.67,.046)+vec3(.255,.054,.31)*softBox(d,.85,.016);
        c+=vec3(.34,.57,.85)*softBox(length((p2-vec2(-.37,.43))*vec2(.69,1.8)),.0,.22);
        c+=vec3(.47,.84,.93)*softBox(length(p2-vec2(-.15,.25)),0.,.078);
        c+=vec3(.51,.11,.28)*softBox(length((p2+vec2(-.24,.5))*vec2(.6,2.)),0.,.27);
        c+=vec3(.04,.173,.225)*softBox(d,.42,.07)+.145*window+.06*edge;
        c*=1.-smoothstep(.88,1.,d)*.65;
    }
    if(m==4.) c=base+.14*window+.035*rail;
    if(m==6.){
        vec4 artwork=texture(decal,tex);
        if(artwork.a<.5)discard;
        c=artwork.rgb*(.93+.07*ndl)+.055*window+.025*rail;
    }
    // A soft grain keeps matte finishes and dark gradients from banding.
    c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.012;
    result=vec4(c,1.);
}`;

function renderer(gl,model) {
    function program(frag) {
        const p=gl.createProgram();
        for(const [source,type] of [[vertex,gl.VERTEX_SHADER],[frag,gl.FRAGMENT_SHADER]]) {
            const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
            gl.attachShader(p,sh);gl.deleteShader(sh);
        }
        gl.linkProgram(p);
        if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
        const uniforms={};
        for(const key of ['view','joint','depthPass','zoom','decal','shadow'])uniforms[key]=gl.getUniformLocation(p,key);
        return {p,...uniforms};
    }
    const depth=program('#version 300 es\nprecision mediump float;void main(){}');
    const lit=program(fragment);
    const data=geometry(model);
    function buffer(type,array) {
        const b=gl.createBuffer();
        gl.bindBuffer(type,b);gl.bufferData(type,array,gl.STATIC_DRAW);
        return b;
    }
    const mesh=buffer(gl.ARRAY_BUFFER,data.vertices);
    const elements=buffer(gl.ELEMENT_ARRAY_BUFFER,data.indices);
    [3,3,4,2].forEach((size,i)=>{
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,size,gl.FLOAT,false,48,[0,12,24,40][i]);
    });
    const tex=gl.TEXTURE_2D, fb=gl.createFramebuffer();
    const decal=gl.createTexture(), shadow=gl.createTexture();
    gl.bindTexture(tex,decal);
    gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data.atlas);
    gl.generateMipmap(tex);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(tex,shadow);
    gl.texStorage2D(tex,1,gl.DEPTH_COMPONENT24,768,768);
    gl.texParameteri(tex,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(tex,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(tex,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tex,shadow,0);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw new Error('No shadow buffer');
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(lit.p);gl.uniform1i(lit.shadow,1);
    const parts=data.parts;
    return {
        draw(view,zoom,step,repaint=false) {
            if(repaint && data.pieces.length) {
                data.pieces.forEach(paint=>paint());
                gl.activeTexture(gl.TEXTURE0);
                gl.bindTexture(tex,decal);
                gl.texSubImage2D(tex,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,data.atlas);
                gl.generateMipmap(tex);
                gl.activeTexture(gl.TEXTURE1);
            }
            for(const part of parts) part.transform=matrix(part.pose(step),part.pivot);
            let maxX=0,maxY=0;
            for(const {points,transform:t} of parts){
                for(let i=0;i<points.length;i+=3){
                    const u=points[i],v=points[i+1],w=points[i+2];
                    const x=t[0]*u+t[4]*v+t[8]*w+t[12];
                    const y=t[1]*u+t[5]*v+t[9]*w+t[13];
                    const z=t[2]*u+t[6]*v+t[10]*w+t[14];
                    const k=1-.041*(view[2]*x+view[6]*y+view[10]*z);
                    maxX=Math.max(maxX,Math.abs(view[0]*x+view[4]*y+view[8]*z+view[12])/k);
                    maxY=Math.max(maxY,Math.abs(view[1]*x+view[5]*y+view[9]*z+view[13])/k);
                }
            }
            zoom=Math.min(zoom,.473*gl.drawingBufferWidth/maxX,.473*gl.drawingBufferHeight/maxY);
            function pass(prog,layer,w,h) {
                gl.bindFramebuffer(gl.FRAMEBUFFER,layer);
                gl.viewport(0,0,w,h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
                gl.useProgram(prog.p);
                gl.uniformMatrix4fv(prog.view,false,view);
                gl.uniform1i(prog.depthPass,layer?1:0);
                gl.uniform2f(prog.zoom,2*zoom/w,2*zoom/h);
                for(const part of parts) {
                    gl.uniformMatrix4fv(prog.joint,false,part.transform);
                    gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_INT,part.first*4);
                }
            }
            pass(depth,fb,768,768);
            pass(lit,null,gl.drawingBufferWidth,gl.drawingBufferHeight);
            return zoom;
        },
        dispose() {
            gl.deleteFramebuffer(fb);gl.deleteTexture(shadow);gl.deleteTexture(decal);
            gl.deleteBuffer(mesh);gl.deleteBuffer(elements);gl.deleteProgram(depth.p);gl.deleteProgram(lit.p);
        }
    };
}

// No idle loop. Waking is driven by a short entrance, artwork input and resizes.
export function mount(host,spec) {
    const canvas=document.createElement('canvas');
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    function fallback() {
        const still=document.createElement('img');
        still.src=spec.poster;still.alt=spec.title;
        host.replaceChildren(still);
    }
    if(!gl) return fallback();
    let scene;
    try { scene=renderer(gl,spec.build); }
    catch(error) { console.warn(error);return fallback(); }
    canvas.tabIndex=0;
    canvas.setAttribute('aria-label',spec.title+'. Drag or use arrow keys to rotate. Press Home to reset. Press Enter to '+spec.action[0].toLowerCase()+'.');
    canvas.setAttribute('role','button');
    canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Home Enter Space');
    const bar=document.createElement('div');
    bar.className='object-tools';
    bar.innerHTML='<span>Drag to rotate</span><button type="button" class="object-action"></button><button type="button" class="object-home" aria-label="Reset view"><svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7"/></svg></button>';
    const [button,home]=bar.querySelectorAll('button');
    button.textContent=spec.action[0];
    let slider,holding=false;
    if(spec.travel){
        slider=document.createElement('input');
        slider.type='range';
        slider.value=0;
        slider.className='object-travel';
        slider.setAttribute('aria-label',spec.travel);
        slider.title=spec.travel;
        bar.firstChild.replaceWith(slider);
    }
    host.replaceChildren(canvas,bar);
    const mq=matchMedia('(prefers-reduced-motion: reduce)');
    const events=new AbortController();
    const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
    const [baseYaw,basePitch,roll=0]=spec.view;
    let yaw=baseYaw,pitch=basePitch,opening=mq.matches?1:0,goal=0,progress=0;
    let raf=0,last=0,visible=true,drag=null,dirty=true,disposed=false;
    function request() {
        if(!raf && visible && !document.hidden && !disposed) raf=requestAnimationFrame(draw);
    }
    function draw(now) {
        raf=0;
        if(disposed||!visible||document.hidden)return;
        const dt=last?Math.min(65,now-last):16;
        last=now;
        if(mq.matches){opening=1;if(!holding)progress=goal;}
        else {
            opening=Math.min(1,opening+dt/1150);
            if(!holding)progress=clamp(progress+Math.sign(goal-progress)*dt/(spec.duration||940),0,1);
        }
        if(slider && slider.valueAsNumber!==Math.round(progress*100)) slider.value=Math.round(progress*100);
        const t=progress*progress*(3-2*progress), intro=(1-opening)**3;
        const w=canvas.width,h=canvas.height;
        const [x=0,y=0]=spec.offset||[];
        const scale=(1+((spec.scale||1)-1)*t)*(1-.08*intro);
        const zoom=Math.min(w/spec.size[0],h/spec.size[1])*scale;
        const [ry=-.64,rx=.17,rz=0]=spec.enter||[];
        scene.draw(matrix([x,y,0,pitch+rx*intro,yaw+ry*intro+(spec.turn||0)*t,roll+rz*intro]),zoom,t);
        dirty=false;
        if((!holding&&progress!==goal)||opening<1) request();
        else last=0;
    }
    function update() {dirty=true;request();}
    function resize(){
        const w=canvas.clientWidth,h=canvas.clientHeight;
        if(!w||!h)return;
        const dpr=Math.min(devicePixelRatio||1,2,1152/Math.max(w,h));
        canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);
        update();
    }
    function reflect(){
        if(spec.interactive)host.toggleAttribute('data-active',!!goal);
        const word=spec.action[goal];
        button.textContent=word;
        canvas.setAttribute('aria-label',spec.title+'. Drag or use arrow keys to rotate. Press Home to reset. Press Enter to '+word.toLowerCase()+'.');
        update();
    }
    function toggle(){
        holding=false;opening=1;goal=1-goal;
        reflect();
    }
    if(slider) on(slider,'input',()=>{
        // A manual pose stays put until the next explicit command.
        opening=1;
        holding=true;progress=slider.valueAsNumber/100;
        goal=progress>=.5?1:0;
        reflect();
    });
    function reset(){
        holding=false;yaw=baseYaw;pitch=basePitch;opening=1;
        if(goal)toggle();else update();
    }
    function orbit(x,y) {
        yaw=x;pitch=clamp(y,-.94,1.04);opening=1;update();
    }
    on(canvas,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return;
        canvas.setPointerCapture(e.pointerId);
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};
    });
    on(canvas,'pointermove',e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(!drag.moved&&Math.hypot(dx,dy)<5)return;
        drag.moved=true;
        const rate=5.6/canvas.clientWidth;
        orbit(drag.yaw+dx*rate,drag.pitch+dy*rate*.68);
    });
    on(canvas,'lostpointercapture',()=>{drag=null;});
    on(canvas,'pointerup',e=>{
        if(drag&&e.pointerId===drag.id&&!drag.moved)toggle();
        drag=null;
    });
    on(canvas,'click',e=>{if(e.detail===0)toggle();});
    on(canvas,'keydown',e=>{
        if(e.altKey||e.metaKey||e.ctrlKey)return;
        switch(e.key){
            case 'ArrowLeft':orbit(yaw-.22,pitch);break;
            case 'ArrowRight':orbit(yaw+.22,pitch);break;
            case 'ArrowUp':orbit(yaw,pitch-.16);break;
            case 'ArrowDown':orbit(yaw,pitch+.16);break;
            case ' ':case 'Enter':if(!e.repeat)toggle();break;
            case 'Home':reset();break;
            default:return;
        }
        e.preventDefault();e.stopPropagation();
    });
    on(button,'click',toggle);on(home,'click',reset);
    on(mq,'change',update);
    function wake(){
        if(!visible||document.hidden){cancelAnimationFrame(raf);raf=0;last=0;}
        else if(dirty||(!holding&&progress!==goal)||opening<1)request();
    }
    on(document,'visibilitychange',wake);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake();});
    const size=new ResizeObserver(resize);
    observer.observe(host);size.observe(canvas);resize();
    function cleanup(){
        if(disposed)return;
        disposed=true;cancelAnimationFrame(raf);events.abort();observer.disconnect();size.disconnect();
        scene.dispose();
        gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    on(canvas,'webglcontextlost',()=>{cleanup();fallback();});
    return cleanup;
}

// The custom installations provide their own camera and interaction model.
export {matrix,renderer};
