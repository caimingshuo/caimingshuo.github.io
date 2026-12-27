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

function studio(canvas) {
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
        varying vec3 n, p;
        varying vec4 paint;
        mat2 turn(float t) { float c=cos(t),s=sin(t); return mat2(c,s,-s,c); }
        void main(){
            p=point; n=normal; paint=material;
            mat2 yaw=turn(view.x),pitch=turn(view.y);
            p.xz=yaw*p.xz; n.xz=yaw*n.xz;
            p.yz=pitch*p.yz; n.yz=pitch*n.yz;
            gl_Position=vec4(p.xy*view.zw,-p.z*.25,1.-.105*p.z);
        }`);
    shader(gl.FRAGMENT_SHADER,`
        precision highp float;
        uniform float cut;
        varying vec3 n,p;
        varying vec4 paint;
        void main(){
            if(p.z>cut)discard;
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
        update(model,phase){
            offset=0;
            model(phase,{surface,ball,rod,box,tube,face});
            gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,offset),gl.DYNAMIC_DRAW);
        },
        clip(z){gl.uniform1f(cut,z)},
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
    helix: [.02,.02,1.03,.5,'Helix',(t,{tube,ball,rod})=>{
        const coil=(q,k)=>{
            const a=(q-.5)*(.68+1.22*t)*tau+PI*k+t;
            return rz([.4*cos(a),q*1.76-.88,.4*sin(a)],-.49);
        };
        for(let i=0;i<2;i++){
            tube(88,u=>coil(u,i),.039,i?0xb9ff60:0x63ebef,.33,12);
        }
        for(let j=0;j<=20;j++){
            const a=coil(j/20,0),b=coil(j/20,1),mid=mix(a,b,.5);
            rod(a,mid,.019,0x5fa5d4,.4);
            rod(mid,b,.019,0x61c9b8,.4);
            ball(a,.067,j%2?0xb8fdff:0x81ccf8,.33,7);
            ball(b,.067,j%2?0xdeff86:0xd0fbde,.31,7);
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
    frame: [-.53,-.4,.87,.39,'Fourth axis',(t,{rod,ball})=>{
        const nodes=[];
        for(let i=0;i<16;i++){
            const v=[0,1,2,3].map(k=>(i&(1<<k))?.55:-.55);
            const [x,w]=rz([v[0],v[3],0],t*1.53);
            nodes.push(scale([x,v[1],v[2]],1/(1-.61*w)));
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
    gyro: [-.45,-.36,1,.13,'Gyroid',(t,{face})=>{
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
    sponge: [-.54,-.48,.93,.13,'Menger',(t,{box})=>{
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
    kite: [.25,.25,.82,.57,'Kaleidoscope',(t,{face})=>{
        const colors=[0xff7050,0xffb614,0x266adc,0x16364f,0x2ea493,0xe14684];
        for(let i=0;i<12;i++)for(let j=0;j<5;j++){
            const a=tau*i/12,r=.14+.17*j,b=a+.44*j*t;
            const A=add([r*cos(b),r*sin(b),.19*sin(5*b+j)], [0,0,.1*(j-2)]);
            const point=(x,y,z)=>add(A,rz(ry([x,y,z],.35+t*.8),b-.4*t));
            const p=point(-.14,-.1,0),q=point(-.11,.137,0),d=point(.35+j*.016,0,0),e=point(.12,0,.235);
            face([p,q,e],colors[(i+j)%6],.21);
            face([p,d,e],colors[(i+2*j+1)%6],.2);
            face([q,d,e],colors[(i+3*j+2)%6],.16);
            face([p,q,d],white,.23);
        }
    }]
};

// Control geometry mirrors the object. All retain a native range for fine
// adjustments, keyboard access and a continuous readout for assistive tech.
const motions={
    pinwheel: ['Spin', 'wheel', 2.8, t=>Math.round(360*t)+'°'],
    orbits: ['Orbit', 'wheel', 13], pleat: ['Spread','stops',7,null,['Fold','Half','Open']],
    helix: ['Twist','meter',8,t=>(.68+1.22*t).toFixed(2)+' turns'],
    loom: ['Weave','stops',6,null,['Loose','Ripple','Tight']],
    mirror: ['Flow','glass',10], cadence: ['Phase','rhythm',4.2],
    frame: ['XW','meter',9,t=>Math.round(t*1.53*180/PI)+'°'],
    mobius: ['Twist','wheel',11,t=>Math.round(t*180)+'°'],
    porcelain: ['Profile','stops',14,null,['Slim','Ovoid','Round']],
    pulse: ['Swing','rhythm',6.3], prism: ['Spread','light',8.6],
    gyro: ['Cut','meter',8.5], glider: ['Bank','wheel',9,t=>Math.round((.22-.46*t)*180/PI)+'°'],
    stream: ['Drift','light',12], sponge: ['Cells','stops',6.6,null,['Join','Split','Expand']],
    chord: ['Wind','light',10.4], halo: ['Angle','meter',17,t=>((2.39996+.24*(t-.5))*180/PI).toFixed(1)+'°'],
    fin: ['Pitch','meter',8,t=>((.012+.094*t)*180/PI).toFixed(1)+'°'],
    wave: ['Phase','rhythm',7.1], kite: ['Fold','stops',7.8,null,['Bloom','Vortex','Fold']]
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
window.HomepageForms=function(host,spec) {
    const id=spec.id.slice(5);
    const [azimuth,altitude,zoom,rest,label,model]=studies[id];
    const [action,mode,period,measure,steps]=motions[id];
    const [turn,tilt,duration]=entrances[id];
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
    const canvas=host.querySelector('canvas'), range=host.querySelector('input'), play=host.querySelector('.form-play');
    const dial=host.querySelector('.form-track');
    const value=dial.querySelector('b');
    const stops=[...dial.querySelectorAll('[data-step]')];
    let previous=-1;
    function showPosition(t) {
        const percent=Math.round(t*100);
        if(previous===percent)return;
        previous=percent;
        range.value=percent;
        const text=measure?measure(percent/100):percent+'%';
        range.setAttribute('aria-valuetext',text);
        value.textContent=text;
        dial.style.setProperty('--progress',percent+'%');
        dial.style.setProperty('--turn',percent*3.6+'deg');
        for(const stop of stops)stop.setAttribute('aria-pressed',Math.abs(+stop.dataset.step-percent)<1);
    }
    showPosition(rest);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const abort=new AbortController(), options={signal:abort.signal};
    const renderer=studio(canvas);
    function still() {
        canvas.remove();
        host.classList.add('is-static');
        const img=new Image();
        img.src='assets/themes/forms/stills/'+id+'.webp';
        img.alt=spec.note;
        host.firstElementChild.appendChild(img);
    }
    if(!renderer){still();return}
    let yaw=azimuth,pitch=altitude,x=yaw,y=pitch,pointer,phase=rest,playing=false,frame=0;
    let visible=true,dirty=true,last=0,clock=0,entry=0,target=null;
    const intro=!reduced.matches && !navigator.connection?.saveData;
    function queue(){
        if(!frame && visible && !document.hidden)frame=requestAnimationFrame(render);
    }
    function render(now) {
        frame=0;
        if(!visible||document.hidden)return;
        // CPU-tessellated meshes need only 30 uploads per second. Dragging and
        // the GPU-only cut plane remain at the native display refresh rate.
        if(playing&&!pointer&&id!=='gyro'&&now-last<30){queue();return}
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
        if(dirty){
            renderer.update(model,phase);
            dirty=false;
        }
        entry=max(0,entry-dt/(1000*duration));
        if(id==='gyro')renderer.clip(1.28-1.74*phase);
        renderer.draw(x+entry*entry*turn,y+entry*entry*tilt,zoom*(1-.09*entry*entry));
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
    function reset(){
        run(false);yaw=azimuth;pitch=altitude;phase=rest;entry=0;
        showPosition(phase);dirty=true;queue();
    }
    canvas.addEventListener('pointerdown',event=>{
        if(!event.isPrimary||event.button!==0)return;
        canvas.setPointerCapture(event.pointerId);
        pointer={id:event.pointerId,x:event.clientX,y:event.clientY};
        entry=0;
    },options);
    canvas.addEventListener('pointermove',event=>{
        if(!pointer||pointer.id!==event.pointerId)return;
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
