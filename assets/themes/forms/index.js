// Forms · 21 kinetic studies. Each sculpture is a function of a phase in [0,1].
// Only geometry changes upload a new buffer. Orbiting updates two uniforms.
(() => {
'use strict';
const {abs,sin,cos,PI,pow,min,max,sqrt,hypot,exp} = Math;
const tau=2*PI;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const scale=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const unit=a=>scale(a,1/(hypot(...a)||1));
const rx=([x,y,z],a)=>[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];
const ry=([x,y,z],a)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)];
const rz=([x,y,z],a)=>[x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),z];
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const ink=0x182131, white=0xfffaf1, gold=0xdca754;

function studio(canvas, gallery) {
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl)return;
    const program=gl.createProgram();
    function shader(type,source) {
        const s=gl.createShader(type);
        gl.shaderSource(s,source);
        gl.compileShader(s);
        gl.attachShader(program,s);
        gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,`
        attribute vec3 point, normal;
        attribute vec4 material;
        uniform vec4 view;
        ${gallery?'uniform vec4 placement; varying float section;':''}
        varying vec3 n, p;
        varying vec4 paint;
        mat2 turn(float t) { float c=cos(t),s=sin(t); return mat2(c,s,-s,c); }
        void main(){
            p=point; n=normal; paint=material;
            ${gallery?'section=p.x;':''}
            mat2 yaw=turn(view.x),pitch=turn(view.y);
            p.xz=yaw*p.xz; n.xz=yaw*n.xz;
            p.yz=pitch*p.yz; n.yz=pitch*n.yz;
            ${gallery?'p.xy=turn(placement.z)*p.xy; n.xy=turn(placement.z)*n.xy;':''}
            gl_Position=vec4(p.xy*view.zw,-p.z*.25,1.-.105*p.z);
            ${gallery?'gl_Position.xy+=placement.xy*gl_Position.w;':''}
        }`);
    shader(gl.FRAGMENT_SHADER,`
        precision highp float;
        uniform float cut;
        ${gallery?'uniform vec4 placement; uniform vec2 limits; varying float section;':''}
        varying vec3 n,p;
        varying vec4 paint;
        void main(){
            if(p.z>cut)discard;
            ${gallery?'if(section<limits.x||section>limits.y)discard;':''}
            vec3 eye=normalize(vec3(-.105*p.xy,1.));
            vec3 N=normalize(n);
            if(dot(eye,N)<0.) N=-N;
            vec3 R=reflect(-eye,N);
            vec3 L=normalize(vec3(-.5,.78,.65));
            float gloss=paint.w;
            float key=max(0.,dot(N,L));
            float fres=pow(1.-max(0.,dot(eye,N)),3.);
            float spec=pow(max(0.,dot(R,L)),26.+gloss*74.);
            vec3 albedo=paint.rgb;
            vec3 light=albedo*(.48+.55*key+.16*N.y+.07*p.z)+.055*fres;
            light+=vec3(.18,.22,.29)*max(0.,dot(N,normalize(vec3(.75,.3,-.66))));
            if(gloss>1.5) {
                light=albedo*(.91+.23*key)+.32*fres;
            }else{
                float s=.6*R.x+.93*R.y-.27*R.z;
                float line=1.-smoothstep(.0,.08,abs(s-.36));
                float strip=1.-smoothstep(.1,.65,abs(s+.35));
                vec3 room=mix(vec3(.22,.19,.3),vec3(.94,.96,1.1),smoothstep(-.05,.29,R.y));
                room+=.64*line+.72*strip;
                room-=.53*(1.-smoothstep(.0,.28,abs(R.x-.5*R.z-.45)));
                room+=vec3(.58,.45,.23)*max(0.,-.5-R.y);
                light=mix(light,room*albedo,gloss);
                light+=.72*spec*(.17+gloss)+gloss*(.18*line+.45*fres);
            }
            ${gallery?`
            light*=placement.w;
            float rim=min(section-limits.x,limits.y-section);
            if(rim<.015)light=mix(light,vec3(1.,.84,.55),.92);`:''}
            gl_FragColor=vec4(light,1.);
        }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) { gl.deleteProgram(program); return; }
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(const [key,width,offset] of [['point',3,0],['normal',3,12],['material',4,24]]) {
        const loc=gl.getAttribLocation(program,key);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc,width,gl.FLOAT,false,40,offset);
    }
    const view=gl.getUniformLocation(program,'view');
    const cut=gl.getUniformLocation(program,'cut');
    const placement=gallery&&gl.getUniformLocation(program,'placement');
    const limits=gallery&&gl.getUniformLocation(program,'limits');
    gl.uniform1f(cut,10);
    gl.enable(gl.DEPTH_TEST);

    let data=new Float32Array(180000),offset=0;
    function vertex(p,n,col,material) {
        if(offset>=data.length) {
            const next=new Float32Array(data.length*2);
            next.set(data);data=next;
        }
        data[offset++]=p[0];data[offset++]=p[1];data[offset++]=p[2];
        data[offset++]=n[0];data[offset++]=n[1];data[offset++]=n[2];
        data[offset++]=col[0];data[offset++]=col[1];data[offset++]=col[2];data[offset++]=material;
    }
    function face(points,color,material=.08) {
        const n=unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
        const col=rgb(color);
        for(let i=2;i<points.length;i++){
            vertex(points[0],n,col,material);
            vertex(points[i-1],n,col,material);
            vertex(points[i],n,col,material);
        }
    }
    // Finite differences produce smooth normals even on an open strip.
    function surface(w,h,point,color,material=.15) {
        const grid=[],normals=[],stride=w+1;
        for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)grid.push(point(i/w,j/h));
        for(let j=0,k=0;j<=h;j++)for(let i=0;i<=w;i++,k++) {
            const a=sub(grid[i===w?k:k+1],grid[i===0?k:k-1]);
            const b=sub(grid[j===h?k:k+stride],grid[j===0?k:k-stride]);
            normals.push(unit(cross(a,b)));
        }
        const flat=typeof color==='number'?rgb(color):null;
        for(let j=0;j<h;j++)for(let i=0;i<w;i++) {
            const a=j*stride+i,b=a+1,c=b+stride,d=a+stride;
            const col=flat||rgb(color(i/w,j/h,i,j));
            for(const k of [a,b,c,c,d,a])vertex(grid[k],normals[k],col,material);
        }
    }
    function ball(p,r,c,m=.35,n=12) {
        surface(2*n,n,(u,v)=>{
            const b=(v-.5)*3.14,t=tau*u;
            return add(p,[r*cos(t)*cos(b),r*sin(b),r*sin(t)*cos(b)]);
        },c,m);
    }
    function tube(count,curve,radius,color,m=.12,sides=7) {
        const frames=[];
        let prev;
        for(let i=0;i<=count;i++){
            const t=i/count;
            const a=unit(sub(curve(min(1,t+.001)),curve(max(0,t-.001))));
            const b=unit(cross(a,prev || (abs(a[2])<.95?[0,0,1]:[0,1,0])));
            prev=cross(b,a);
            frames.push([curve(t),b,prev,typeof radius==='number'?radius:radius(t)]);
        }
        surface(count,sides,(u,v)=>{
            const [p,b,c,r]=frames[Math.round(u*count)];
            return add(p,add(scale(b,r*cos(v*tau)),scale(c,r*sin(v*tau))));
        },color,m);
    }
    function rod(a,b,r,c,m,sides){tube(1,t=>mix(a,b,t),r,c,m,sides)}
    function box(center,w,h,d,c,m=.05,turn=p=>p) {
        const p=Array.from({length:8},(_,i)=>add(center,turn([(i&1?w:-w)*.5,(i&2?h:-h)*.5,(i&4?d:-d)*.5])));
        for(const ids of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])face(ids.map(i=>p[i]),c,m);
    }
    return {
        update(model,phase,mode){
            offset=0;
            model(phase,{surface,ball,rod,box,tube,face},mode);
            gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,offset),gl.DYNAMIC_DRAW);
        },
        // Each projection reuses a single geometry upload. The first two
        // components are screen offsets, and scale is in half-height units.
        arrange(views){
            gl.viewport(0,0,canvas.width,canvas.height);
            gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
            const aspect=canvas.height/canvas.width;
            for(const [x,y,scale,yaw,pitch,roll=0,light=1,from=-5,to=5,flip=1] of views){
                gl.clear(gl.DEPTH_BUFFER_BIT);
                gl.uniform4f(view,yaw,pitch,scale*aspect*flip,scale);
                gl.uniform4f(placement,x,y,roll,light);
                gl.uniform2f(limits,from,to);
                gl.drawArrays(gl.TRIANGLES,0,offset/10);
            }
        },
        draw(yaw,pitch,zoom) {
            gl.viewport(0,0,canvas.width,canvas.height);
            gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
            // Fit the perspective projection, including the tips of a rotating
            // sculpture. In the wide layouts a quarter turn can double its height.
            const ratio=canvas.height/canvas.width;
            const c=cos(yaw),s=sin(yaw),u=cos(pitch),v=sin(pitch);
            let bound=0;
            for(let i=0;i<offset;i+=10) {
                const x=data[i],y=data[i+1],z=data[i+2];
                const depth=x*s+z*c;
                const w=1-.105*(y*v+depth*u);
                bound=max(bound,abs(x*c-z*s)*ratio/w,abs(y*u-depth*v)/w);
            }
            zoom=min(zoom,.944/bound);
            gl.uniform4f(view,yaw,pitch,zoom*ratio,zoom);
            gl.drawArrays(gl.TRIANGLES,0,offset/10);
        },
        dispose() {
            gl.deleteBuffer(buffer);gl.deleteProgram(program);
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
    };
}

// Camera pose, framing scale, rest phase, control caption and construction.
const studies={
    pinwheel: [-.22,-.12,.93,.61,'Pinwheel', (t,{surface,ball,rod})=>{
        const colors=[0xf64624,0xffbd0b,0x126ace,0x32ab72,0xf067a1,0x362475];
        for(let i=0;i<6;i++){
            const a=i*tau/6+tau*t;
            surface(20,14,(u,v)=>{
                const w=(.13+.49*u)*(v-.5)*2;
                return rz([u*.978,.25*sin(u*PI)+w*(1-.53*v),.23*sin(u*PI)+.36*w*v+.18*u*v],a+.46*u);
            },colors[i],.16);
        }
        ball([0,0,.18],.113,ink,.4);
        ball([0,0,.263],.046,white);
        rod([0,0,-.12],[0,-.99,-.12],.026,ink);
    }],
    orbits: [.24,-.23,.96,.33,'Gimbals',(t,{tube,ball,rod})=>{
        for(let i=0;i<7;i++){
            const r=.95-i*.092;
            const turn=p=>ry(rx(p,.45*i+t*(i%2?2:-2)),i*.83+t*PI);
            const ring=a=>turn([r*cos(a*tau),r*sin(a*tau),0]);
            tube(100,ring,i===0?.018:.011,i%2?0xffd793:0xeeba74,.83);
            const p=ring(t+i*.17);
            ball(p,.045+(i%3)*.016,i%2?white:gold,.53);
            for(const d of [-1,1])rod(turn([0,d*(r-.035),0]),turn([0,d*(r+.035),0]),.017,gold,.75);
        }
        ball([0,0,0],.267,0xffead7,.19,28);
    }],
    pleat: [.26,.08,.97,.72,'Pleats',(t,{face,rod,ball})=>{
        const N=56, spread=.2+2.53*t;
        function blade(i,r) {
            const a=(i/N*2-1)*spread;
            return [sin(a)*r,cos(a)*r-.13,(i%2?.085:-.085)*r+.162*cos(2*a)];
        }
        for(let i=0;i<N;i++){
            for(const [a,b,c] of [[.32,.68,0xea4b38],[.68,.76,0xffb38a],[.76,.94,0xfd7d65],[.94,.974,0xfbb543]]) {
                face([blade(i,a),blade(i,b),blade(i+1,b),blade(i+1,a)],c,.12);
            }
            if(i%2===0)rod([0,-.13,0],blade(i,.47),.011,0x873a2c);
        }
        ball([0,-.13,.01],.056,gold,.76);
    }],
    helix: [.03,-.23,1,.49,'Double helix',(t,{tube,ball,rod},open)=>{
        const coil=(q,k)=>{
            const gap=open*Math.pow(sin(PI*q),2),a=(q-.5)*tau*(2.4+2.1*t)+PI*k+t;
            return [(q-.5)*5.46,.51*cos(a)+.59*(q-.5)+.095*sin(q*tau)+(k?1:-1)*gap*.57,.5*sin(a)];
        };
        for(let i=0;i<2;i++){
            tube(162,u=>coil(u,i),.036,i?0xafff56:0x44dff2,.28,9);
            tube(162,u=>add(coil(u,i),[0,.028,.026]),.007,i?0xf5ffac:0xcbfcff,2,5);
        }
        for(let j=0;j<=48;j++){
            const q=j/48,a=coil(q,0),b=coil(q,1);
            const f=.5-.34*open*pow(sin(q*PI),2);
            rod(a,mix(a,b,f),.016,0x59c7f4,.43,6);
            rod(b,mix(b,a,f),.016,0x87d887,.37,6);
            ball(a,.064,j%2?0x9bfff6:0x71c7ed,.35,5);
            ball(b,.064,j%2?0xebff8c:0x9eeac6,.31,5);
        }
    }],
    loom: [-.36,.32,1,.74,'Weave',(t,{surface})=>{
        const colors=[0x85487d,0xe66948,0xfb9f72,0xfce0b8,0x5743b5,0xc63e62];
        for(const k of [0,1])for(let j=0;j<12;j++){
            const o=(j-5.5)*.137;
            surface(98,6,(u,v)=>{
                const x=(u-.5)*1.78,y=o+(v-.5)*.114;
                const z=(k?1:-1)*.049*cos((x/.137+5.5+j)*PI)*t+.2*sin(4*x+2*y)*(1-t);
                return rz(k?[x,y,z]:[y,x,z],-.32);
            },(u,v,i,h)=>h===1?0xffd7ad:colors[(j+k*3)%6],.09);
        }
    }],
    mirror: [-.05,.2,.92,.4,'Alloy',(t,{surface,ball})=>{
        const swirl=(u,v)=>{
            const a=tau*u,b=(v-.5)*3.14;
            const vec=[cos(b)*cos(a),sin(b),cos(b)*sin(a)];
            const [x,y,z]=vec;
            const r=.67+.115*sin(x*6+t*6)*cos(z*6+t*3)+.13*cos(y*5+x*3+t*6)+.059*sin(7*(x-y)+t*3);
            return scale(vec,r);
        };
        surface(128,72,swirl,0xcfdef5,.99);
        for(let i=0;i<10;i++){
            const a=t*PI*1.3+i*2.4,r=.92+sin(i)*.09;
            ball([cos(a)*r,sin(a)*r,.41*sin(2*a)],.053+.09*(1+sin(i*13))*.5,0xd5e6ff,.97,10);
        }
    }],
    cadence: [.32,-.38,1,.46,'Spectrum',(t,{box})=>{
        const cols=[0x51f1f6,0x02aed4,0x6070ff,0xa65afe,0xe156c3,0xff8698,0xffce62];
        for(let i=0;i<42;i++)for(let j=0;j<10;j++){
            const a=i*.325-t*tau*1.5,b=j*.36+t*tau;
            const h=.18+(.48+.36*cos(a+b)+.14*sin(a*2.5-b))*(.36+.7*pow(cos(a*.54+b*.71),2));
            const x=(i-20.5)*.084,z=(j-4.5)*.112;
            box([x,h/2-.48,z],.069,h,.096,cols[Math.floor(i/6)],.27);
            box([x,h-.46,z],.067,.012,.092,0xeafffd,2);
        }
    }],
    frame: [-.53,-.4,.87,.39,'Fourth axis',(t,{rod,ball},axis)=>{
        const nodes=[];
        for(let i=0;i<16;i++){
            const v=[0,1,2,3].map(k=>(i&(1<<k))?.55:-.55);
            const [x,w]=rz([v[axis],v[3],0],t*1.53);
            v[axis]=x;
            nodes.push(scale(v.slice(0,3),1/(1-.61*w)));
        }
        for(let i=0;i<16;i++){
            ball(nodes[i],.041,white,2,6);
            for(let j=0;j<4;j++)if(!(i&(1<<j)))rod(nodes[i],nodes[i+(1<<j)],.013,[0x8a79ff,0x5de7ff,0x8678ff,0xf7bc6b][j],2);
        }
    }],
    mobius: [-.06,-.65,.96,.41,'Ribbon',(t,{surface})=>{
        surface(188,48,(u,v)=>{
            const a=u*tau, q=(v-.5)*.669, b=a*1.5+t*PI;
            const r=.663+q*cos(b);
            return [r*cos(a),.15*sin(3*a)+q*sin(b),r*sin(a)];
        },(u,v,i,j)=>[1,4,23,43,46].includes(j)?0xfad2ae:0xcf1f37,.3);
    }],
    porcelain: [.24,-.17,.97,.49,'Porcelain',(t,{surface,ball})=>{
        const profile=(u,v)=>{
            const a=tau*u;
            const r=.33+.05*cos(18*a+v*4)+(.22+.28*t)*pow(sin(PI*pow(v,.85)),3)-.136*sin(PI*v);
            return [r*cos(a),v*1.72-.86,r*sin(a)];
        };
        surface(144,60,profile,(u,v,i,j)=> j===59||j===2?gold:j===50||j===52||j===9?0x154bb8:j>9&&j<50&&cos(PI*u*18+v*6)>.64?0x2a5ec2:white,.14);
        surface(144,4,(u,v)=>{
            const p=profile(u,1);
            return [p[0]*(1-.17*v),p[1]-.057*v*v,p[2]*(1-.17*v)];
        },0xe1e3e7,.21);
        ball([0,.54,0],.264,0x49669c,.18);
    }],
    pulse: [-.2,-.1,1,.45,'Pendulums',(t,{rod,ball})=>{
        const c=[0xc62122,0xf47422,0xeaa51a,0x267653,0x1746b8,0x3a2a7c];
        for(let i=0;i<12;i++){
            const x=(i-5.5)*.267,y=.85;
            const angle=cos(t*PI*(2.2+i*.29)+i*.11)*.74;
            const p=[x,y-1.41*cos(angle),1.41*sin(angle)];
            for(const d of [-1,1])rod([x+.081*d,y,0],p,.0037,ink);
            ball(p,.132,c[i>>1],.3,12);
            ball([x,y,0],.035,ink,.2,6);
        }
        rod([-1.65,.85,0],[1.65,.85,0],.014,ink);
    }],
    prism: [-.25,-.18,1,.51,'Spectrum',(t,{rod,face,tube})=>{
        const v=[[0,.81],[-.73,-.56],[.73,-.56]], color=[0xf65f57,0xff9833,0xffdf45,0x88ff62,0x4bfce3,0x309dff,0x9776ff,0xc579ff];
        const turn=p=>rz(p,.08*(t-.5));
        for(let i=0;i<3;i++){
            const a=v[i],b=v[(i+1)%3];
            for(const z of [-.44,.44])rod(turn([...a,z]),turn([...b,z]),.012,0xe3f6ff,2);
            rod(turn([...a,-.44]),turn([...a,.44]),.012,0x80bdff,2);
            face([turn([...a,-.44]),turn([...b,-.44]),turn([...b,.44]),turn([...a,.44])],i===1?0x75b9d8:0x566597,.86);
        }
        face(v.map(p=>turn([...p,-.44])),0x6d8fa9,.92);
        for(let j=0;j<8;j++){
            const h=(j-3.5)*.041;
            const a=[-1.73,-.63+t*.85+.12*h,.49],b=[-.38,.05+.1*h,.49];
            const d=[1.9,(.5-j/7)*(.6+2.1*t),.43];
            rod(a,b,.007,white,2);
            rod(b,[.36,.04-h*.57,.51],.01,color[j],2);
            tube(48,u=>[.36+1.54*u,.04-h*.57+u*d[1],.51+.2*sin(PI*u+t*j*.33)*u],u=>.012+.018*u,color[j],2);
        }
    }],
    gyro: [-.28,-.39,1,.45,'Gyroid',(t,{face})=>{
        // March tetrahedra on a periodic level surface. Slicing is done on
        // the GPU, so dragging the clipping plane never rebuilds the volume.
        const N=25, D=N+1, P=[],F=[];
        for(let k=0;k<D;k++)for(let j=0;j<D;j++)for(let i=0;i<D;i++){
            const x=(i/N-.5)*7.2, y=(j/N-.5)*7.2, z=(k/N-.5)*7.2;
            P.push(scale([x,y,z],.247));
            const sheet=sin(x)*cos(y)+sin(y)*cos(z)+sin(z)*cos(x);
            // Thicken the sheet and trim it to a sphere for a closed shell.
            F.push(max(abs(sheet)-.34,hypot(x,y,z)-3.54));
        }
        const tiles=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]];
        function edge(a,b){return mix(P[a],P[b],F[a]/(F[a]-F[b]))}
        for(let k=0;k<N;k++)for(let j=0;j<N;j++)for(let i=0;i<N;i++){
            const o=i+j*D+k*D*D;
            const corners=[o,o+1,o+D,o+D+1,o+D*D,o+D*D+1,o+D*D+D,o+D*D+D+1];
            for(const tile of tiles){
                const up=[],down=[];
                for(const q of tile){const v=corners[q];(F[v]>0?up:down).push(v)}
                if(!up.length||!down.length)continue;
                const [a,b]=up,[c,d]=down;
                const points=up.length===2?[edge(a,c),edge(a,d),edge(b,d),edge(b,c)]:up.length===1?down.map(n=>edge(a,n)):up.map(n=>edge(c,n));
                face(points,j<7?0x624db3:j<15?0x8672d8:0xbda4ff,.43);
            }
        }
    }],
    glider: [.51,-.58,1,.4,'Glider',(t,{face,tube})=>{
        const turn=p=>rz(rx(ry(p,(t-.45)*.66),.17),.22-.46*t);
        const tip=turn([-1.03,.05,.04]),back=turn([.69,-.23,0]);
        for(const d of [-1,1]){
            const crease=turn([.65,.16,.22*d]),corner=turn([.99,.18,.98*d]);
            face([tip,crease,corner],d>0?0xffffff:0xf0eee5,.04);
            face([tip,crease,back],d>0?0xbcd5ea:0x749ccb,.08);
            face([tip,corner,turn([.55,.265,.808*d])],d>0?0xe74728:0x125bb9,.08);
            face([tip,crease,turn([.94,.147,.54*d])],0xdce5eb,.0);
        }
        const trail=a=>turn([.79+.31*sin(a*PI*1.46),-.11-.58*a,-.32+.52*cos(a*PI*1.5)]);
        for(let i=0;i<34;i+=2)tube(3,u=>trail((i+u)/34),.007,0x12498a,.02);
    }],
    stream: [.03,-.18,1,.24,'Current',(t,{tube})=>{
        const palette=[0xff7840,0xffb132,0xc8552b,0xffefcd,0xfd6861,0xeca880];
        for(let i=0;i<103;i++){
            const a=i*2.4,r=.09+.685*(i/103)**.7;
            tube(76,u=>{
                const s=u*4.5+4*t,a1=a+s*1.37+1.4*cos(2*s*.6+t);
                return [(u-.5)*3.44,.67*r*sin(a1)+.28*cos(s*2),r*cos(a1)+.31*sin(s)];
            },u=>.001+(.0038+.0032*(i%6===1))*sin(u*PI),palette[i%6],2,4);
        }
    }],
    sponge: [-.41,-.31,.93,.24,'Menger',(t,{box})=>{
        const step=(p,r,n)=>{
            if(!n){box(p,r*.986,r*.986,r*.986,0xff682c,.11);return}
            for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
                if(x*x+y*y+z*z<2)continue;
                step(add(p,scale([x,y,z],r*(1+t*.39)/3)),r/3,n-1);
            }
        };
        step([0,0,0],1.31-.28*t,2);
    }],
    chord: [.12,-.23,.98,.48,'Tension',(t,{tube,rod})=>{
        const ring=(s,k)=>{
            const a=s*tau+k*(t*1.85+.27);
            return [.76*cos(a),.63*k+.14*cos(3*a),.76*sin(a)];
        };
        for(const k of [-1,1])tube(112,u=>ring(u,k),.017,0xb06624,.42);
        for(let i=0;i<152;i++)rod(ring(i/152,-1),ring(i/152,1),.0045,i%3?0x993f26:0xcf7123,.18,5);
    }],
    halo: [.14,-.08,.97,.5,'Sunburst',(t,{ball,rod})=>{
        for(let i=0;i<331;i++){
            const r=.89*sqrt(i/331),a=i*(2.39996+.24*(t-.5));
            const p=[r*sin(a),r*cos(a),.33*cos(r*3.57)+.037*sin(a*3)];
            ball(p,.026+r*.013,i%5?0xffca62:0xf28a32,.72,5);
            rod([0,0,-.3],p,.0026,0xd19439,.35,4);
        }
    }],
    fin: [-.24,-.35,.96,.47,'Fins',(t,{box,rod})=>{
        for(let i=0;i<51;i++){
            const y=(i-25)/31,a=i*(.012+.094*t);
            const width=1.23+.35*cos(3.8*y);
            box([0,y,0],width,.019,.51,i%9===0?0xcc4225:0xe0dbca,.12,p=>ry(p,a));
        }
        rod([0,-.9,0],[0,.9,0],.058,0xc03a22,.25,12);
    }],
    wave: [.12,-.57,1,.47,'Wavelength',(t,{tube})=>{
        for(let j=0;j<58;j++){
            const z=(j/57-.5)*1.62;
            tube(96,u=>{
                const x=(u-.5)*3.41;
                const env=.82*exp(-.61*(x*x+z*z));
                return [x,env*(.59*cos(6*x+3*z+tau*t)+.4*sin(z*5-x*3-t*4)),z];
            },j%8===1?.008:.0049,j%8===1?0xefca65:j<22?0x48b5d4:j<42?0x83e8ff:0xe9faff,2,5);
        }
    }],
    kite: [.05,-.08,1,.31,'Paper wings',(t,{face},spread)=>{
        // One pleated wing, mirrored in the projection pass. Successive
        // ridges share a hinge and open away from the central binding.
        const colors=[0x124989,0x2975eb,0x23afa0,0xffc32c,0xf76b44,0xc32758,0x6331a7];
        for(let i=0;i<17;i++){
            const f=i/16,theta=(f-.48)*2.28;
            const radius=(.79+.48*abs(sin(f*PI*2.1))+.09*cos(f*35))*(.91+.066*cos(5*f+t*5));
            const tip=[radius*cos(theta),radius*sin(theta),.21*sin(4*f+2*t)];
            const root=[.06+.07*sin(PI*f),.22*(f-.5),.06*cos(f*7)];
            const fold=(u,v,z)=>{
                const p=mix(root,tip,u);
                p[0]+=spread*(.18+.32*abs(sin(i*24)))-v*sin(theta);
                p[1]+=v*cos(theta)+spread*.46*sin(i*9);
                p[2]+=z+spread*.61*sin(i*5);
                return ry(p,(t-.32)*(.81+.52*sin(i*13)));
            };
            const a=fold(0,0,0),b=fold(.58,.156,.036),c=fold(.54,-.12,-.06);
            const d=fold(1,0,0),e=fold(.47,0,.18+.18*t);
            face([a,b,e],colors[(i+3)%7],.11);
            face([a,e,c],colors[(i+4)%7],.19);
            face([b,d,e],colors[i%7],.08);
            face([c,e,d],colors[(i+1)%7],.15);
        }
    }]
};

// Control geometry mirrors the object. All retain a native range for fine
// adjustments, keyboard access and a continuous readout for assistive tech.
const motions={
    pinwheel: ['Spin', 'wheel', 2.8, t=>Math.round(360*t)+'°'],
    orbits: ['Orbit', 'wheel', 13], pleat: ['Spread','stops',7,null,['Fold','Half','Open']],
    helix: ['Twist','meter',8,t=>(2.4+2.1*t).toFixed(2)+' turns'],
    loom: ['Weave','stops',6,null,['Loose','Ripple','Tight']],
    mirror: ['Flow','glass',10], cadence: ['Phase','rhythm',4.2],
    frame: ['XW','meter',9,t=>Math.round(t*1.53*180/PI)+'°'],
    mobius: ['Twist','wheel',11,t=>Math.round(t*180)+'°'],
    porcelain: ['Profile','stops',14,null,['Slim','Ovoid','Round']],
    pulse: ['Swing','rhythm',6.3], prism: ['Spread','light',8.6],
    gyro: ['Separation','meter',8.5], glider: ['Bank','wheel',9,t=>Math.round((.22-.46*t)*180/PI)+'°'],
    stream: ['Drift','light',12], sponge: ['Cells','meter',6.6],
    chord: ['Wind','light',10.4], halo: ['Angle','meter',17,t=>((2.39996+.24*(t-.5))*180/PI).toFixed(1)+'°'],
    fin: ['Pitch','meter',8,t=>((.012+.094*t)*180/PI).toFixed(1)+'°'],
    wave: ['Phase','rhythm',7.1], kite: ['Fold','wheel',7.8]
};
// Start from a pose that reveals the construction of the object, then settle
// into its measured view. This uses camera uniforms only, not another mesh.
const entrances={
    pinwheel:[.7,.06,.75], orbits:[-1.1,.5,1.5], pleat:[-.15,-.68,.84],
    helix:[1.45,0,1.3], loom:[.12,-.91,.94], mirror:[-.9,.28,1.16],
    cadence:[-.21,-.45,.7], frame:[.94,.75,1.2], mobius:[-.43,1.09,1.26],
    porcelain:[1.21,.07,1.42], pulse:[-.04,-.58,.78], prism:[.48,.14,.89],
    gyro:[.85,-.84,1.18], glider:[-.82,-.53,.87], stream:[-.05,.8,1.33],
    sponge:[-.86,.27,.71], chord:[1.2,.52,1.31], halo:[.03,-.86,1.44],
    fin:[-.95,-.13,.98], wave:[.16,.48,.93], kite:[-.69,.83,.95]
};
// These studies use multiple views of the same sculpture, or independent
// cuts of one mesh, in a single WebGL context. Values stay in scene units
// when the camera changes from a landscape to a portrait composition.
const galleries={
    helix:['Pair','Unzip'],frame:['XW','YW','ZW'],gyro:['Triptych','Five cuts','Whole'],
    sponge:['Arcade','Float','Enter'],fin:['Street','Plan','Elevation'],kite:['Gather','Scatter']
};
function projections(id,ratio,x,y,t,mode,focus,compact){
    const rows=[],wide=ratio>1.72;
    const add=(...args)=>rows.push(args);
    if(id==='helix'){
        const roll=compact ? .35 : .053;
        const zoom=(compact ? .82 : min(.965,ratio*.414))/(1+.29*mode);
        add(0,0,zoom,.27*sin(x),y,roll+.076*sin(x),1.05);
    }
    if(id==='frame'){
        const zoom=min(1,ratio/2.4);
        if(wide){
            add(-.703,0,zoom*.395,x-.98,y-.75,0,.81);
            add(.703,0,zoom*.395,x+1.22,y+.56,0,.81);
            add(0,0,.596*zoom,x,y);
        }else{
            add(0,.235,min(.455,ratio*.49),x,y);
            add(-.59,-.635,min(.22,ratio*.275),x-.98,y-.75,0,.9);
            add(.59,-.635,min(.22,ratio*.275),x+1.22,y+.56,0,.9);
        }
    }
    if(id==='gyro'){
        const count=[3,5,1][focus];
        const zoom=min(.92,ratio/(1.08+1.16*t));
        if(count===1){add(0,0,min(1,ratio),x+tau*t,y,.12,1.05);return rows}
        const gap=.65*t*zoom;
        for(let i=0;i<count;i++){
            const a=(i/count-.5)*1.85,b=((i+1)/count-.5)*1.85;
            const shift=(i-(count-1)/2)*2/count;
            add(shift*gap*2/ratio,shift*gap*.56,zoom,x+shift*t*.69,y+shift*t*.54,.12,1.05,a,b);
        }
    }
    if(id==='sponge'){
        const scale=min(.89,ratio*.71),front=max(0,mode-1);
        const lift=1-abs(1-mode);
        // A recursive corridor stays visible through the opening of the cube.
        for(const d of [-1,1]){
            for(let i=1;i<=3;i++){
                const u=i/3;
                const size=scale*(.12+.52*u);
                const along=d*(.29+.68*u);
                for(const v of [-1,1]){
                    add(along,v*(.21+.53*u+lift*.38),size,x*.37-.14*d,y*.25-.13*v,0,.45+.45*u);
                }
                add(along,0,size,x*.37-.14*d,y*.25,0,.51+.42*u);
            }
        }
        if(front>.33){
            for(let i=0;i<3;i++){
                add(0,0,scale*pow(.34,3-i)*(1+front*3.4),.08*sin(x),.07*sin(y),i*.18,.57+.17*i);
            }
        }
        add(0,.02,scale*(1+front*3.4),x*(1-front)+.12*sin(x)*front,y*(1-front)+.1*sin(y)*front,lift*PI*.25,1.15);
    }
    if(id==='fin'){
        const plan=1-abs(1-mode),elevation=max(0,mode-1);
        const tilt=y*(1-elevation)*(1-plan)+plan*PI*.5;
        const buildings=wide?
            [[-.825,.48],[-.48,.68],[.025,.96],[.55,.72],[.89,.39]]:
            [[-.647,.48],[.647,.49],[.015,.77]];
        for(const [where,mass] of buildings){
            const floor=wide?-.73:-.68;
            const z=min(mass,ratio*(wide ? .34 : .64)*mass);
            const height=floor+z*.87;
            add(where,height*(1-plan),z,x+where*(.87+2*t),tilt,0,1.02-abs(where)*.09);
        }
    }
    if(id==='kite'){
        for(const d of [-1,1]){
            const z=(compact?min(.85,ratio*.72):min(.94,ratio*.434))*(1-.29*mode);
            const off=compact ? .022 : .385;
            add(off*d,0,z,(compact ? .48 : .21)*sin(x)+.12*d,.79*sin(y)+sin(t*PI)*.2,.02,1,-5,5,d);
        }
    }
    return rows;
}

// A non-interactive line drawing lives behind the transparent sculpture and
// remains present when a static poster is substituted for the WebGL layer.
function plate(id) {
    let seed=147;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const path=(d,c,a=1,w=1,extra='')=>'<path fill="none" d="'+d+'" stroke="'+c+'" opacity="'+a+'" stroke-width="'+w+'" '+extra+'/>';
    const dots=(n,colors,opacity)=>Array.from({length:n},()=>'<circle cx="'+(1200*random()|0)+'" cy="'+(500*random()|0)+'" r="'+(.3+2.6*random()**4).toFixed(2)+'" fill="'+colors[Math.floor(random()*colors.length)]+'" opacity="'+(opacity*random()).toFixed(2)+'"/>').join('');
    let ink='';
    if(id==='helix'){
        ink+=dots(630,['#52fdff','#ccff89','#ace5ff'],.94);
        for(let i=0;i<38;i++){
            const theta=i*2.3999;
            ink+=path('M-60 '+(382+180*cos(theta))+' Q300 '+(164+138*cos(theta+.4))+' 565 267 T1290 '+(110+130*sin(theta)),'#66eeff',.11,.8,'stroke-dasharray="1 7"');
        }
    }
    if(id==='frame'){
        for(let d of [-1,1]){
            const v=d===1?1018:182;
            for(let r of [131,141])ink+='<ellipse cx="'+v+'" cy="250" rx="'+r+'" ry="'+r+'" stroke="#73dbff" stroke-dasharray="'+(r===131?'3 10':'1 3')+'" stroke-width=".8" opacity=".53" fill="none"/>';
            ink+=path('M'+v+' 42 V450 M'+(v-158)+' 250 h316','#5d87fa',.58,.7);
            for(const h of [-1,1])ink+=path('M'+v+' '+(250+128*h)+' L600 '+(250+213*h),'#84a6ff',.64,.8,'stroke-dasharray="5 6"');
        }
        ink+=dots(97,['#8cc5ff'],.53);
    }
    if(id==='gyro'){
        for(let j=0;j<5;j++){
            const k=120+3*j;
            ink+='<ellipse cx="600" cy="250" rx="'+(563-20*j)+'" ry="'+k+'" fill="none" stroke="#632ccb" opacity="'+(j===0?.5:.12)+'" stroke-width=".9" transform="rotate(-10 600 250)"/>';
        }
        for(let i=0;i<38;i++){
            const phi=i*2.4,u=560*cos(phi),v=120*sin(phi),r=2+12*random()**4;
            ink+='<circle cx="'+(600+u*.985+v*.17)+'" cy="'+(250-u*.17+v*.985)+'" r="'+r+'" fill="'+['#4f218f','#9653ff','#ebb0fc'][i%3]+'"/>';
        }
    }
    if(id==='sponge'){
        for(let i=0;i<44;i++)ink+=path('M600 250 L'+(600+930*cos(i*PI/22))+' '+(250+414*sin(i*PI/22)),'#eb622c',.25,.8);
        for(let i=0;i<10;i++){
            const w=40*pow(1.38,i),h=w*.67;
            ink+=path('M'+(600-w)+' '+(250-h)+' h'+(2*w)+' v'+(2*h)+' h'+(-2*w)+' Z','#ff784a',.26,.72);
        }
        ink+=dots(160,['#ff7430','#ffd587'],1);
    }
    if(id==='fin'){
        for(let i=0;i<35;i++)ink+=path('M'+(i*64-515)+' 500 l320 -160 M'+(i*64-515)+' 500 l-320 -160','#534945',.18,.8);
        for(let i=0;i<6;i++)ink+=path('M0 '+(340+32*i)+' H1200','#534945',.17,.8);
        for(let start of [84,308,610,931,1132])ink+=path('M'+start+' 36 V462','#85564d',.51,.65,'stroke-dasharray="4 7"');
    }
    if(id==='kite'){
        for(let i=0;i<147;i++){
            const x=random()*1200,y=random()*500,r=2+23*random()**5;
            if(abs(x-600)<239&&abs(y-250)<160)continue;
            ink+='<path transform="translate('+x+' '+y+') rotate('+(i*54)+')" d="M0 0 L'+r+' '+(-r*.3)+' L'+r*.4+' '+r+'Z" fill="'+['#d8583a','#feb929','#2368af','#09a897','#be3763'][i%5]+'" opacity=".84"/>';
        }
    }
    return '<svg class="form-plate" viewBox="0 0 1200 500" preserveAspectRatio="none" aria-hidden="true">'+ink+'</svg>';
}

// Load the interactive workshops only for their five themes. The original
// sculpture and poster still work if the optional module is unavailable.
window.HomepageForms=function(host,spec,settings={}){
    if(settings.views||settings.model||!['form-pinwheel','form-loom','form-mobius','form-porcelain','form-halo'].includes(spec.id)){
        return sculpture(host,spec,settings);
    }
    let closed=false,dispose;
    import('./workshops.js?v=103').then(({mount})=>{
        if(!closed)dispose=mount(host,spec.id.slice(5))??sculpture(host,spec);
    },()=>{if(!closed)dispose=sculpture(host,spec)});
    return ()=>{closed=true;dispose?.()};
};
function sculpture(host,spec,settings={}) {
    const id=spec.id.slice(5);
    const [azimuth,altitude,zoom,rest,label,model]=studies[id];
    const [action,mode,period,measure,steps]=motions[id];
    const [turn,tilt,duration]=entrances[id];
    const gallery=galleries[id];
    host.dataset.control=mode;
    host.innerHTML=`<div class="form-stage"><canvas tabindex="0" aria-label="${label}. Drag or use the arrow keys to rotate. Press Home to reset."></canvas></div>
    <div class="form-console">
      <button type="button" class="form-play" aria-label="Animate ${label}" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M7 4L20 12 7 20Z"/></svg></button>
      <div class="form-track">
        ${steps?'<div class="form-steps">'+steps.map((name,i)=>'<button type="button" data-step="'+i*50+'">'+name+'</button>').join('')+'</div>':''}
        <label><span>${action}</span><input type="range" min="0" max="100" value="${Math.round(rest*100)}" aria-label="${label} · ${action}"><b aria-hidden="true"></b></label>
      </div>
      <button type="button" class="form-reset" aria-label="Reset ${label}"><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 2 8M4 4v6h6"/></svg></button>
    </div>`;
    if(gallery){
        host.dataset.gallery=id;
        host.querySelector('.form-stage').insertAdjacentHTML('afterbegin',plate(id));
        const keys=gallery.map((name,index)=>`<button type="button" data-variant="${index}" aria-pressed="${index===0}">${name}</button>`).join('');
        host.querySelector('.form-console').insertAdjacentHTML('beforeend',`<div class="form-variants">${keys}</div>`);
    }
    const canvas=host.querySelector('canvas'), range=host.querySelector('input'), play=host.querySelector('.form-play');
    const dial=host.querySelector('.form-track');
    const value=dial.querySelector('b');
    const stops=[...dial.querySelectorAll('[data-step]')];
    let previous=-1,variant=0,amount=0,dx=0,dy=0,px=0,py=0;
    function showPosition(t) {
        const percent=Math.round(t*100);
        if(previous===percent)return;
        previous=percent;
        range.value=percent;
        const text=id==='gyro'&&variant===2?Math.round(t*360)+'°':measure?measure(percent/100):percent+'%';
        range.setAttribute('aria-valuetext',text);
        value.textContent=text;
        dial.style.setProperty('--progress',percent+'%');
        dial.style.setProperty('--turn',percent*3.6+'deg');
        for(const stop of stops)stop.setAttribute('aria-pressed',Math.abs(+stop.dataset.step-percent)<1);
    }
    showPosition(rest);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const abort=new AbortController(), options={signal:abort.signal};
    const renderer=studio(canvas,!!settings.views||gallery);
    const switches=[...host.querySelectorAll('[data-variant]')];
    function still() {
        canvas.remove();
        host.classList.add('is-static');
        const img=new Image();
        img.src='assets/themes/forms/stills/'+id+'.webp?v=104';
        img.alt=spec.note;
        if(gallery){
            const picture=document.createElement('picture'),portrait=document.createElement('source');
            portrait.media='(max-width:800px)';
            portrait.srcset='assets/themes/forms/stills/'+id+'-mobile.webp?v=104';
            picture.append(portrait,img);
            host.firstElementChild.appendChild(picture);
        }else host.firstElementChild.appendChild(img);
    }
    if(!renderer){still();return}
    let yaw=azimuth,pitch=altitude,x=yaw,y=pitch,pointer,phase=rest,playing=false,frame=0;
    let visible=true,dirty=true,last=0,clock=0,entry=0,target=null;
    if(settings.bind)settings.bind(()=>{dirty=true;queue()});
    const intro=!reduced.matches && !navigator.connection?.saveData;
    function queue(){
        if(!frame && visible && !document.hidden)frame=requestAnimationFrame(render);
    }
    function render(now) {
        frame=0;
        if(!visible||document.hidden)return;
        // Limit continuous playback to 30 frames per second while retaining
        // immediate feedback on direct manipulation.
        if(playing&&!pointer&&now-last<30){queue();return}
        const dt=min(66,now-last);
        last=now;
        if(playing||target!==null) {
            if(target!==null) {
                phase+=(target-phase)*(reduced.matches?1:1-exp(-dt/100));
                if(abs(phase-target)<.002){phase=target;target=null}
            } else {
                clock+=dt*.001/period;
                phase=id==='pinwheel'?clock%1:.5+.5*sin(clock*tau);
                // The potter's wheel turns continuously while the profile changes.
                if(id==='porcelain')yaw+=dt*.00076;
                if(id==='orbits')yaw-=dt*.0002;
            }
            showPosition(phase);
            dirty=id!=='gyro'||dirty;
        }
        const k=reduced.matches?1:1-exp(-dt/94);
        x+=(yaw-x)*k; y+=(pitch-y)*k;
        if(gallery){
            dx+=(px-dx)*k;dy+=(py-dy)*k;
            if(amount!==variant){
                amount+=(variant-amount)*(reduced.matches?1:1-exp(-dt/216));
                if(abs(variant-amount)<.001)amount=variant;
                if(id==='helix'||id==='kite')dirty=true;
            }
        }
        if(dirty){
            const shape=settings.model ? (t,tools,k)=>settings.model(t,tools,k,model) : model;
            renderer.update(shape,phase,id==='frame'?variant:amount);
            dirty=false;
        }
        entry=max(0,entry-dt/(1000*duration));
        const az=x+entry*entry*turn,el=y+entry*entry*tilt;
        if(settings.views){
            const ratio=canvas.width/canvas.height;
            renderer.arrange(settings.views({ratio,az:az+dx,el:el+dy,phase,amount,variant,zoom}));
            if(gallery&&(amount!==variant||abs(dx-px)+abs(dy-py)>.001))queue();
        }else if(gallery){
            const ratio=canvas.width/canvas.height;
            const views=projections(id,ratio,az+dx,el+dy,phase,amount,variant,window.innerWidth<=800);
            renderer.arrange(views);
            if(amount!==variant||abs(dx-px)+abs(dy-py)>.001)queue();
        }else renderer.draw(az,el,zoom*(1-.09*entry*entry));
        if(playing||target!==null||entry>0||abs(x-yaw)+abs(y-pitch)>.0004)queue();
    }
    function resize(){
        const size=canvas.getBoundingClientRect();
        if(!size.height||!size.width)return;
        const ratio=min(2.4,devicePixelRatio*1.55,1500/size.width,1110/size.height);
        canvas.width=Math.round(size.width*ratio);canvas.height=Math.round(size.height*ratio);
        queue();
    }
    function run(on){
        playing=on;target=null;
        play.setAttribute('aria-pressed',String(playing));
        play.setAttribute('aria-label',(on?'Pause ':'Animate ')+label);
        play.querySelector('path').setAttribute('d',on?'M6 4h4v16H6z M14 4h4v16h-4z':'M7 4L20 12 7 20Z');
        if(on){clock=id==='pinwheel'?phase:Math.asin(phase*2-1)/tau;entry=0;queue()}
    }
    function modeAt(index){
        variant=index;
        switches.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===variant)));
        if(id==='gyro'){
            const title=index===2?'Revolve':'Separation';
            dial.querySelector('span').textContent=title;
            range.setAttribute('aria-label',label+' · '+title);
            previous=-1;showPosition(phase);
        }
        if(id==='frame'){
            dial.querySelector('span').textContent=gallery[variant];
            range.setAttribute('aria-label',label+' · '+gallery[variant]);
            dirty=true;
        }
        host.dataset.variant=String(variant);
    }
    for(const button of switches)button.addEventListener('click',()=>{
        run(false);entry=0;
        modeAt(+button.dataset.variant);
        if(id==='gyro'||id==='frame'){yaw=azimuth+.13*variant;pitch=altitude-.1*variant}
        if(id==='sponge'){yaw=azimuth;pitch=altitude;target=variant===1?.92:rest}
        queue();
    },options);
    function reset(){
        run(false);yaw=azimuth;pitch=altitude;phase=rest;entry=0;
        if(gallery){
            modeAt(0);px=0;py=0;
            host.style.removeProperty('--drift-x');host.style.removeProperty('--drift-y');
        }
        showPosition(phase);dirty=true;queue();
    }
    if(gallery){
        // A tap on the object advances its study. Leave a small movement
        // threshold so a drag never accidentally changes the current mode.
        canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' Tap or press Enter to change views.');
        canvas.title='Drag to rotate · Tap to change view';
        function advance(){
            const next=(variant+1)%switches.length;
            switches[next].click();
        }
        canvas.addEventListener('pointerup',e=>{
            if(pointer&&pointer.id===e.pointerId&&pointer.travel<6)advance();
        },options);
        canvas.addEventListener('keydown',e=>{
            if(e.key==='Enter'&&!e.repeat){e.preventDefault();advance()}
        },options);
        function drift(u,v){
            px=u;py=v;
            host.style.setProperty('--drift-x',-u*100+'px');
            host.style.setProperty('--drift-y',-v*90+'px');
            queue();
        }
        canvas.addEventListener('pointermove',e=>{
            if(pointer||e.pointerType!=='mouse'||reduced.matches)return;
            const box=canvas.getBoundingClientRect();
            drift(((e.clientX-box.left)/box.width-.5)*.36,((e.clientY-box.top)/box.height-.5)*.25);
        },options);
        canvas.addEventListener('pointerleave',()=>drift(0,0),options);
    }
    canvas.addEventListener('pointerdown',event=>{
        if(!event.isPrimary||event.button!==0)return;
        canvas.setPointerCapture(event.pointerId);
        pointer={id:event.pointerId,x:event.clientX,y:event.clientY,travel:0};
        entry=0;
    },options);
    canvas.addEventListener('pointermove',event=>{
        if(!pointer||pointer.id!==event.pointerId)return;
        if(gallery)pointer.travel+=hypot(event.clientX-pointer.x,event.clientY-pointer.y);
        yaw-=(event.clientX-pointer.x)*5/canvas.clientWidth;
        pitch+=(event.clientY-pointer.y)*4/canvas.clientHeight;
        pointer.x=event.clientX;pointer.y=event.clientY;
        queue();
    },options);
    canvas.addEventListener('lostpointercapture',()=>{pointer=null},options);
    canvas.addEventListener('keydown',e=>{
        if(e.key==='Home')reset();
        else if(e.key==='ArrowLeft')yaw+=.19;
        else if(e.key==='ArrowRight')yaw-=.19;
        else if(e.key==='ArrowDown')pitch+=.19;
        else if(e.key==='ArrowUp')pitch-=.19;
        else return;
        e.preventDefault();entry=0;queue();
    },options);
    for(const stop of stops)stop.addEventListener('click',()=>{
        run(false);target=+stop.dataset.step/100;entry=0;queue();
    },options);
    range.addEventListener('input',()=>{run(false);entry=0;phase=range.valueAsNumber/100;showPosition(phase);dirty=id!=='gyro'||dirty;queue()},options);
    play.addEventListener('click',()=>run(!playing),options);
    host.querySelector('.form-reset').addEventListener('click',reset,options);
    reduced.addEventListener('change',()=>{if(reduced.matches){entry=0;run(false);queue()}},options);
    document.addEventListener('visibilitychange',queue,options);
    const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;queue()});
    const size=new ResizeObserver(resize);
    observer.observe(canvas); size.observe(canvas);
    if(intro)entry=1;
    resize();
    function clean(){
        if(abort.signal.aborted)return;
        abort.abort();cancelAnimationFrame(frame);size.disconnect();observer.disconnect();renderer.dispose();
    }
    canvas.addEventListener('webglcontextlost',()=>{clean();still()},options);
    return clean;
};
})();
