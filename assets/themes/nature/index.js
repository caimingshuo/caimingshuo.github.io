// Natural history plates. Every specimen is assembled from parametric surfaces
// on demand. No prebuilt model, remote texture or third-party runtime is used.
(function () {
    'use strict';
    const tau = 2 * Math.PI, { sin, cos, abs, sqrt, pow, exp, max, min, PI } = Math;
    const clamp = (x, a=0, b=1) => min(b, max(a, x));
    const mix = (a,b,t) => a+(b-a)*t;
    const range = (n, f) => { for (let i=0; i<n; i++) f(i, i/n); };
    const rgb = hex => Array.isArray(hex) ? hex : [hex>>16, (hex>>8)&255, hex&255];
    const tint = (a,b,t) => { const end=rgb(b); return rgb(a).map((c,i) => mix(c,end[i],clamp(t))); };
    const add = (a,b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
    const scale = (a,t) => [a[0]*t,a[1]*t,a[2]*t];
    const delta = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
    const unit = a => scale(a,1/(Math.hypot(...a)||1));
    const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
    const polar = (r,a,z) => [r*cos(a),r*sin(a),z];
    const spin = ([x,y,z],a) => [x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
    const tilt = ([x,y,z],a) => [x,y*cos(a)-z*sin(a),z*cos(a)+y*sin(a)];
    const arc = (a,b,c) => t => a.map((v,i)=>mix(mix(v,b[i],t),mix(b[i],c[i],t),t));

    function sculpt(id) {
        let seed = 303;
        const rnd = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296;
        // Keep the indices within the WebGL 1 limit even for intricate filigree.
        let vertices=[], indices=[], part=0;
        const batches=[], low=[Infinity,Infinity,Infinity], high=low.map(x=>-x);
        function flush() {
            if (!indices.length) return;
            batches.push([new Float32Array(vertices),new Uint16Array(indices)]);
            vertices=[]; indices=[];
        }
        function vertex(p, n, c, metal) {
            const [r,g,b]=rgb(c);
            vertices.push(...p,part,...n,r/255,g/255,b/255,metal);
            for (let d=0;d<3;d++) { low[d]=min(low[d],p[d]); high[d]=max(high[d],p[d]); }
        }
        function triangle(a,b,c,pigment,metal=.08) {
            if (vertices.length/11 > 65530) flush();
            const start=vertices.length/11, n=unit(cross(delta(b,a),delta(c,a)));
            for (const p of [a,b,c]) vertex(p,n,pigment,metal);
            indices.push(start,start+1,start+2);
        }
        function patch(U,V,surface,metal=.08) {
            if (vertices.length/11+(U+1)*(V+1)>65535) flush();
            const start=vertices.length/11, stride=V+1, pos=[], colors=[];
            for(let u=0;u<=U;u++) for(let v=0;v<=V;v++) {
                const [p,c]=surface(u/U,v/V);
                pos.push(p); colors.push(c);
            }
            for(let u=0;u<=U;u++) for(let v=0;v<=V;v++) {
                const i=u*stride+v, a=start+i, b=a+stride;
                const du=delta(pos[i+(u<U?stride:0)],pos[i-(u?stride:0)]);
                const dv=delta(pos[i+(v<V?1:0)],pos[i-(v?1:0)]);
                vertex(pos[i],unit(cross(du,dv)),colors[i],metal);
                if(u<U && v<V) indices.push(a,b,b+1,a,b+1,a+1);
            }
        }
        function ell(origin,axes,paint,metal=.08,segments=16,shape=p=>p) {
            patch(max(5, Math.floor(segments*.6)),segments,(u,v)=>{
                const a=(u-.5)*3.14, b=v*tau;
                const p=shape([axes[0]*cos(a)*cos(b),axes[1]*sin(a),axes[2]*cos(a)*sin(b)]);
                return [add(origin,p),typeof paint==='function'?paint(u,v,p):paint];
            },metal);
        }
        function tube(path,r,paint,segments=14,sides=6,metal=.1) {
            const start=unit(delta(path(.01),path(0)));
            let axis=unit(cross(start,abs(start[2])<.88?[0,0,1]:[1,0,0])), binormal, center;
            patch(segments,sides,(u,v)=>{
                if(v===0) {
                    center=path(u);
                    const tangent=unit(delta(path(min(1,u+.001)),path(max(0,u-.001))));
                    binormal=unit(cross(tangent,axis));
                    axis=unit(cross(binormal,tangent));
                }
                const rad=typeof r==='function'?r(u):r;
                const p=add(center,add(scale(axis,rad*cos(v*tau)),scale(binormal,rad*sin(v*tau))));
                return [p,typeof paint==='function'?paint(u,v):paint];
            },metal);
        }
        function stem(a,b,c,r,paint,segments=16,metal=.12) {
            tube(arc(a,b,c),t=>r*(1-.9*t),paint,segments,6,metal);
        }
        function dot(p,r,paint,metal=.3) { ell(p,[r,r,r],paint,metal,8); }
        let verb, deform='', view=[0,0,0], size=.94, shine=1;

        if(id==='morpho') {
            verb='Flutter'; view=[-.13,-.24,-.2]; size=1.02;
            deform=`if(part!=0.) {mat2 wing=rot(part*k*(.64+.49*cos(32.*cycle)));p.xz=wing*p.xz;n.xz=wing*n.xz;}`;
            ell([0,0,0],[.064,.41,.075],0x14152c,.38);
            range(9,i=>ell([0,.02-i*.046,.01],[.045-i*.002,.039,.073-i*.003],0x194783,.42,10));
            ell([0,.29,.05],[.074,.085,.074],0x20192b,.35);
            for(const s of [-1,1]){
                stem([s*.03,.32,.06],[s*.06,.60,.14],[s*.27,.74,.05],.012,0x302945);
                dot([s*.27,.74,.05],.013,0xe4cc91);
                part=s;
                for (const upper of [false,true]) {
                    function wing(u,v){
                        const a=upper?mix(-.06,1.19,v):mix(-1.34,.05,v);
                        const r=(upper?.67+.54*sin(PI*pow(1-v,1.54))**.7:.48+.28*sin(v*PI)**.6)+.019*sin(v*tau*8);
                        const d=r*u;
                        return [s*(.025+d*cos(a)),(upper?.045:-.025)+d*sin(a),d*(upper?.19:.06)+.11*sin(u*PI)+.008*sin(16*PI*v)];
                    }
                    patch(54,84,(u,v)=>{
                        const edge=upper?.8+.07*cos(v*9.)+.024*cos(50*v):.84+.035*sin(48*v);
                        const c=tint(0x243585,0x32d8ff,sin(u*PI)*(.75+.18*sin(62*v)+.07*sin(161*v)));
                        return [wing(u,v),u>edge||v<.015||v>.985?0x101326:tint(0x08152b,c,u*4)];
                    },.39);
                    range(10,i=>tube(t=>add(wing(t,(i+.24)/10),[0,0,.004]),.004,0x101c49,13,4));
                    range(8,i=>{const p=wing(.935,(i+.5)/8);ell(add(p,[0,0,.007]),[.015,.022,.009],i%3===0?0xffbc76:0xf9eddd,.15,8);});
                }
            }
        } else if(id==='koi') {
            verb='Swim'; view=[.07,.16,.41]; size=.99;
            deform=`p.x+=.20*k*sin(5.*p.y+13.*cycle)*(.82-.49*p.y);p.z+=.09*k*cos(p.y*3.+k);`;
            const path=t=>[.18*sin((t-.25)*tau),.88-1.6*t,.04*sin(t*PI)];
            const width=t=>.238*pow(max(.001,sin(PI*pow(t,.61))),.5)*(1-.46*t)+.026;
            patch(94,60,(u,v)=>{
                const a=v*tau, w=width(u), x=w*cos(a), z=w*sin(a);
                const marking=sin(u*23+sin(a*3))+cos(a*4+u*13)*.45+sin(a*11+u*44)*.18;
                const scaleEdge=sin(u*160+1.4*cos(18*a));
                let c=marking>.22&&z>-.09?0xf33714:marking<-.99&&u>.29?0x282533:0xffebcd;
                if(u<.12)c=(abs(x)<.07&&u>.052&&z>.04)?0xe43a19:0xffeedf;
                return [add(path(u),[x,0,z]),tint(c,0xffbda1,u>.18?max(0,scaleEdge)*.23:0)];
            },.25);
            for(const s of [-1,1]){
                const e=add(path(.086),[s*.153,0,.137]);
                dot(e,.036,0xf2b64a);dot(add(e,[0,.009,.013]),.027,0x24191a);dot(add(e,[.007,.018,.035]),.008,0xffffff);
                stem(add(path(.018),[s*.045,0,.04]),add(path(.018),[s*.21,.045,.08]),[-.16+s*.21,.76,.05],.011,0xe59a61);
                for(const i of [0,1,2])patch(20,32,(u,v)=>{
                    const a=i===2?1:i?.55:.29;
                    const tail=i===2, r=(tail?.36:i?.21:.32)*(1+.01*cos(v*40))*u;
                    const phi=mix(tail?.05:.48,tail?.92:1.65,v);
                    const p=add(path(a),[s*(r*sin(phi)+(tail?.015:.1)),-r*cos(phi),-.032+.038*sin(v*PI)+r*.09*sin(v*16)]);
                    return [p,tint(0xff5f32,0xfff3d9,.15+u*.68+.13*cos(v*58))];
                },.21);
            }
            patch(42,9,(u,v)=>{
                const t=.32+.43*u;
                return [add(path(t),[.02*sin(u*32)*v,-.04*v,width(t)+v*.115*sin(PI*u)]),tint(0xec532b,0xffc8a0,v)];
            });
        } else if(id==='nautilus') {
            verb='Trace spiral'; view=[.36,.27,.35]; size=.99;
            deform=`p-=center;p.xy=rot(k*1.34)*p.xy;n.xy=rot(k*1.34)*n.xy;p.xz=rot(-k*.42)*p.xz;n.xz=rot(-k*.42)*n.xz;p+=center;`;
            const shell=(u,v,r=1)=>{
                const a=5.85*PI*(u-1)-1.25, R=exp(3.9*(u-1)), b=v*tau;
                const tubeR=.56*r*R*(1+.016*sin(167*u));
                const p=polar(R+tubeR*cos(b),a,tubeR*1.16*sin(b));
                return p;
            };
            patch(510,78,(u,v)=>{
                const band=sin(167*u+4*cos(tau*v)+.53*sin(30*v)+.2*sin(75*v));
                const color=tint(0xffe6cc,0x92331f,clamp((band-.24)*6)*(.54+.4*cos(tau*v)));
                return [shell(u,v),tint(color,0xffdec3,pow(u,50))];
            },.27);
            patch(26,80,(u,v)=>{
                const p=shell(1-u*.013,v,.98*(1-u));
                return [p,tint(0x9f5c57,0x211924,sqrt(u))];
            },.35);
            tube(t=>shell(1,t),.024,0xffedcf,74,7,.37);
        } else if(id==='jelly') {
            verb='Pulse'; view=[.09,.18,-.32]; size=1.05;
            deform=`float a=smoothstep(.0,1.3,-p.y);p.x+=a*.18*k*sin(p.y*5.+cycle*9.);p.y+=k*.024;p.xz*=1.-.26*k*(.76+.24*cos(13.*cycle))*(1.-a);p.y+=.055*k*sin(p.y*3.);`;
            const bell=(u,v)=>{
                const a=v*tau, r=.65*sin(u*1.87)*(.984+.016*cos(26*a));
                return polar(r,a,.67*cos(u*1.6)+.036*cos(18*a)*u*u);
            };
            const dome=(u,v)=>tilt(bell(u,v),-PI/2);
            patch(46,144,(u,v)=>{
                const bands=pow(.5+.5*cos(v*18*tau),2);
                const c=tint(0x45459d,0x85eafb,.28+.5*bands+.21*cos(16*u));
                return [dome(u,v),tint(c,0xffacd9,pow(u,8))];
            },.39);
            range(18,i=>{
                const a=i/18;
                tube(t=>scale(dome(t,a),1.008),.006,0xb5f7ff,22,5,-.84);
                const p=dome(1,a), phase=rnd()*tau, l=.7+rnd()*.63;
                tube(t=>[p[0]*(1-.47*t)+t*.14*cos(9*t+phase),p[1]-t*l,p[2]*.83+t*.12*sin(10*t+phase)],
                    t=>.01*(1-.86*t),t=>tint(0xffc0eb,0x5ac2ff,t),39,5,-.84);
            });
            range(110,()=>{
                const p=scale(dome(.19+rnd()*.78,rnd()),1.012);
                dot(p,.004+.014*rnd(),0xeeefff,-.9);
            });
            range(7,i=>patch(58,9,(t,v)=>{
                const a=tau*i/7+3*t+v*.4, r=.21+.09*cos(t*16+i)+.063*sin(t*40+v*3);
                return [[r*cos(a)+.17*t*sin(8*t),-.04-t*(.72+.12*sin(i))+.06*sin(v*5+t*27),r*sin(a)],tint(0x8952c4,0xf596d5,v*.85)];
            },.16));
        } else if(id==='crane') {
            verb='Fold wings'; view=[.37,-.29,.04]; size=1.04;
            deform=`if(part!=0.){p.yz=rot(-part*k*.92)*p.yz;n.yz=rot(-part*k*.92)*n.yz;}`;
            const center=[.03,-.34,0],crown=[.04,.2,0],head=[-.66,.49,0],beak=[-.97,.28,.04];
            for(const s of [-1,1]) {
                part=0;
                const shoulder=[-.3,-.1,.17*s],hip=[.35,-.085,.17*s],throat=[-.51,.42,.06*s],neck=[-.25,-.25,.08*s],tail=[1,.58,0];
                triangle(center,shoulder,hip,0xd95435);
                triangle(crown,shoulder,hip,0xffb262);
                triangle(shoulder,neck,center,0xce3516);
                triangle(shoulder,throat,neck,0xf05031);
                triangle(neck,head,throat,0xfe9458);
                triangle(throat,head,beak,0xad2a15);
                triangle(crown,hip,tail,0xff5f36);
                triangle(center,tail,hip,0xb32d17);
                part=s;
                const tip=[.27,.95,s*.83],ridge=[.018,.30,s*.50],fold=[.39,.28,s*.42];
                triangle(shoulder,ridge,hip,0xd78739);
                triangle(shoulder,ridge,tip,0xffedba);
                triangle(ridge,fold,hip,0xf28a3e);
                triangle(tip,fold,ridge,0xfdb863);
                triangle(shoulder,tip,[-.19,.39,s*.41],0xff8754);
            }
        } else if(id==='fern') {
            verb='Curl frond'; view=[.31,.12,-.52]; size=.99;
            deform=`float t=smoothstep(-.6,1.,p.y);p.x+=k*t*.12;p.z+=k*t*.52;p.y-=k*t*t*.49;`;
            const spine=t=>[.26*sin(4.1*t),-1+2*t,.21*cos(t*5)];
            tube(spine,t=>.018*(1-.9*t),0x81732c,56,7);
            for(const s of [-1,1])range(16,(i,h)=>{
                const u=.14+.84*h+.012*s,root=spine(u);
                const length=.48*pow(1-u,.5)*(.87+.13*sin(8*u));
                const rib=t=>add(root,[s*length*t,length*(.43*t+.13*sin(PI*t)),.09*sin(5*t+i)*t]);
                tube(rib,.0045,0x477835,15,4);
                for(const side of [-1,1])range(10,(_,v)=>{
                    const start=rib(v),l=length*(.27-.19*v);
                    const leaf=t=>add(start,[s*l*t*(.54-side*.27),l*t*(side*.7+.28),.015*sin(PI*t)]);
                    patch(8,4,(t,w)=>{
                        const f=sin(PI*t)**.66*(2*w-1)*length*.048;
                        return [add(leaf(t),[s*f,-f*side*.8,f*.14]),tint(0x154527,0x92b44d,.19+.44*t+.18*cos(i*4)+.2*(w>.5))];
                    });
                });
            });
        }
        else if(id==='hummer') {
            verb='Hover'; view=[.12,.08,-.025]; size=1.02;
            deform=`if(part!=0.){mat2 r=rot(part*k*(.49+.36*sin(51.*cycle)));p.yz=r*p.yz;n.yz=r*n.yz;}p.y+=.085*k;`;
            function plume(root,tip,r,c1,c2,bend=.1) {
                const dir=delta(tip,root),normal=unit(cross(dir,[0,0,1]));
                patch(15,6,(u,v)=>{
                    const width=pow(sin(PI*u),.63)*(v*2-1)*r;
                    const p=add(add(root,scale(dir,u)),scale(normal,width+bend*sin(PI*u)));
                    p[2]+=.012*sin(v*PI)+.025*sin(u*PI);
                    return [p,tint(c1,c2,clamp(.8*u+.17*v+.07*sin(66*u)))];
                },.29);
            }
            range(8,(i,t)=>{
                plume([.18,-.14,-.03],[.60+.36*t,-.83+.21*t,.038*i],.068,0x0b9680,0x102750,-.054);
            });
            ell([0,-.05,0],[.43,.185,.186],(u,v,p)=>tint(0xeee2ae,0x087364,.57+p[1]*4),.31,36,p=>spin(p,-.52));
            ell([-.31,.16,.03],[.193,.184,.168],(u,v,p)=>tint(0x081931,0x13a57f,.39+3.7*p[1]),.38,32);
            for(const s of [-1,1]) {
                const eye=[-.395,.19,.03+s*.155];
                dot(eye,.039,0xfecc7b);dot(add(eye,[0,0,.014*s]),.034,0x041225);dot(add(eye,[-.006,.012,.049*s]),.008,0xffffff);
                part=s;
                range(14,(i,t)=>{
                    const a=.25+t*1.12+(s===1?.18:-.25), r=.77+.29*sin(1.6*t);
                    const p=[r*cos(a),r*sin(a)-.07,s*(.25+.18*t)];
                    plume([.01,.025,s*.114],p,.086,tint(0x208075,0x094657,t),s===1?0x23425b:0x61b6ae,-.066);
                });
                range(12,(i,t)=>plume([.012,.02,s*.16],[.38*cos(.53+t),.43*sin(.53+t),s*.38],.063,0x0f5c47,0x38b598,-.035));
                part=0;
            }
            range(6,i=>range(8,(j,t)=>{
                const p=[-.369+.025*i+.10*t,.074-.024*i-.005*j,.127+.035*sin(t*PI)];
                ell(p,[.035,.041,.021],tint(0xbb1250,0xff8143,t*.5+i*.07),.43,9);
            }));
            stem([-.438,.174,.036],[-.73,.21,.06],[-1.11,.131,.071],.039,0x1c2134);
        } else if(id==='fungi') {
            verb='Sprout'; view=[-.29,.24,.02]; size=.98;
            deform=`if(part>0.){float s=1.-k*(.27+.17*part);p.y=-.68+(p.y+.68)*s;p.x+=.038*k*sin(3.*part);}`;
            ell([0,-.65,0],[.92,.195,.63],0x505928,.01,36);
            range(270,()=>{
                const t=rnd()*tau, r=sqrt(rnd()), p=[.88*r*cos(t),-.655+.16*sqrt(1-r*r),.61*r*sin(t)];
                ell(p,[.07,.055+.05*rnd(),.067],tint(0x334119,0xafb440,rnd()),.02,6);
                if(rnd()<.25)stem(p,add(p,[.04,.11,0]),add(p,[.019,.21,.01]),.013,0xbacf50,4);
            });
            function mushroom(x,z,lean,sz,index) {
                part=index;
                const pos=(a,b,c)=>add([x,-.62,z],scale(spin([a,b,c],lean),sz));
                patch(22,30,(u,v)=>{
                    const w=.105+.065*(1-u)**5+.026*cos(7*u)+.018*sin(60*v);
                    return [pos(w*cos(tau*v),u,w*sin(tau*v)),tint(0xf9d6a4,0xfff7e0,u+.16*sin(62*v))];
                });
                function cap(t,a) {
                    const r=.56*sin(1.65*t)*(1+.016*sin(7*a));
                    return pos(r*cos(a),.955+.451*cos(1.65*t)+.018*t*sin(4*a),r*sin(a));
                }
                patch(30,68,(u,v)=>[cap(u,tau*v),tint(0xa51111,0xff5823,.17+.72*u+.06*sin(57*v))],.21);
                patch(12,128,(u,v)=>[pos(.556*u*cos(tau*v),.94-.071*sin(PI*u)+.014*cos(64*tau*v),.556*u*sin(tau*v)),tint(0xe7bd83,0xffecd1,.58+.4*cos(tau*64*v))]);
                range(64,i=>{
                    const a=i*2.4,t=.04+.89*sqrt(i/64),r=sz*(.012+.027*rnd());
                    dot(cap(t,a),r,0xfff9e7,.04);
                });
                patch(9,30,(u,v)=>{
                    const r=.09+u*.118;
                    return [pos(r*cos(tau*v),.72-.13*u+.016*cos(55*v),r*sin(tau*v)),0xffeed0];
                });
            }
            mushroom(-.22,-.07,.13,1.11,1);
            mushroom(.39,.09,-.19,.74,2);
            mushroom(-.19,.395,-.21,.52,3);
        } else if(id==='coral') {
            verb='Sway'; view=[.06,.09,-.05]; size=.99;
            deform=`float t=clamp((p.y+.82)*.65,0.,1.);p.x+=.18*t*t*k*cos(7.*cycle);p.z+=.2*k*t*sin(p.x*5.+k*3.);`;
            function branch(origin,angle,r,level) {
                const a=angle+.29*(rnd()-.5);
                const dir=[sin(a)*r,cos(a)*r,r*(rnd()-.5)*.75];
                const end=add(origin,dir), mid=add(add(origin,scale(dir,.48)),[(rnd()-.5)*.21*r,0,0]);
                const radius=.0032+.00041*level*level;
                const pigment=tint(0x8f1525,0xff6844,.93-level*.093+rnd()*.22);
                tube(arc(origin,mid,end),t=>radius*(1-.20*t),pigment,level>4?7:3,5,.13);
                if(level===0) {
                    dot(end,.0075,0xff9a67);
                    return;
                }
                for(const s of [-1,1]){
                    const g=angle*(level>4?.94:.73)+s*(.18+.59*rnd());
                    branch(end,g,r*(.65+.19*rnd()),level-1);
                }
            }
            for(let j=-2;j<=2;j++)branch([0,-.82,0],j*.60,.47-.04*abs(j),7);
            ell([0,-.84,0],[.152,.056,.111],0xad231c);
        } else if(id==='beetle') {
            verb='Open wings'; view=[-.04,-.12,-.21]; size=1.025;
            deform=`if(part!=0.){mat2 w=rot(part*k*.62);p.xy=w*(p.xy-vec2(.0,.23))+vec2(.0,.23);n.xy=w*n.xy;p.z+=.08*k;}`;
            ell([0,-.16,0],[.361,.615,.19],0x28162a,.65,28);
            range(9,i=>ell([0,.14-i*.10,.02],[.32*sqrt(1-i*.09),.056,.183],0x592614,.4,20));
            ell([0,.426,0],[.29,.22,.175],0x136d5d,.86,34);
            ell([0,.647,0],[.173,.144,.144],0x164c45,.79,26);
            for(const s of [-1,1]){
                dot([s*.127,.69,.078],.064,0xcc8b44,.85);
                dot([s*.135,.697,.1],.051,0x131529,.9);
                stem([s*.08,.712,0],[s*.17,.92,.08],[s*.442,.953,0],.021,0xd09632,12,.42);
                range(4,i=>ell([s*(.395+i*.027),.94-i*.004,.012],[.027,.045,.022],0x995516,.63,9));
                range(3,i=>{
                    const a=[s*.20,.35-.28*i,-.11], b=[s*(.53+.08*i),.54-.47*i,-.05], c=[s*(.60+i*.044),.75-.715*i,.12], d=[s*(.71+.05*i),.83-.78*i,.15];
                    tube(arc(a,add(b,[-.13*s,-.04,.019]),b),t=>.031+.018*sin(PI*t),0xb56c19,8,8,.58);
                    tube(arc(b,add(c,[-.06*s,.028,0]),c),t=>.023*(1.2-.65*t),0x3d2b20,10,8,.52);
                    stem(c,add(c,[.07*s,.016,0]),d,.019,0xb67729);
                    dot(b,.038,0xf4ad51,.78);
                });
                part=s;
                const caseAt=(u,v)=>{
                    const width=.39*pow(sin(PI*(.23+u*.77)),.54);
                    const a=.035+1.63*v;
                    return [s*width*sin(a),.275-u*1.10,.26*cos(a)*pow(sin(PI*(.28+u*.72)),.41)+.033+.004*sin(v*tau*12)];
                };
                patch(47,68,(u,v)=>{
                    const hue=.65+.25*sin(v*11+u*2)+.10*sin(v*71);
                    const c=tint(0x103363,0x02aa76,hue);
                    return [caseAt(u,v),tint(c,0xf9bd48,clamp((v-.63)*3)+.19*sin(u*8+v*22))];
                },.83);
                tube(t=>caseAt(t,0),.009,0xe5a935,28,6,.67);
                range(42,(_,t)=>dot(add(caseAt(t,.68),[0,0,.006]),.007,0xf9d481,.63));
                part=0;
            }
            triangle([-.095,.305,.245],[0,.108,.28],[.095,.305,.245],0xe4b659,.8);
        } else if(id==='feather') {
            verb='Ruffle'; view=[-.12,-.07,-.41]; size=1.03;
            deform=`p.z+=k*.16*sin(6.*p.y+8.*cycle);p.x+=k*.066*sin(4.*p.y);`;
            const quill=t=>[.11*sin(t*4),-1.06+1.76*t,.074*cos(t*4)];
            tube(quill,t=>.02*(1-.90*t),0xdebd72,42,7,.45);
            for(const s of [-1,1])range(112,(i,t)=>{
                const p=quill(.19+t*.74), l=(.13+.30*sin(PI*t)**1.42)*(.92+.12*rnd());
                const end=add(p,[s*l,.32+.136*t+.064*rnd(),.07*sin(i*.18)]);
                const ctrl=add(p,[s*l,.087,.055]);
                tube(arc(p,ctrl,end),u=>.009*(1-.76*u),u=>tint(tint(0x1c6256,0x42b896,.2+t*.78),0xc3b255,.33+.31*cos(u*14+i*.3)),13,4,.64);
            });
            patch(54,68,(u,v)=>{
                const a=v*tau, x=.305*u*cos(a)*(1-.24*sin(a)),y=.422*u*sin(a);
                const eye=sqrt(x*x+(y+.064)**2);
                let c=eye<.12?0x151855:eye<.179?0x099cd6:u<.66?0x08bcaa:u<.81?0xc48b2a:u<.93?0x27a178:0x94ac58;
                return [[.008+x,.55+y,.051+.081*(1-u*u)+.006*cos(140*a)],tint(c,0x133d48,.14+.12*cos(75*a))];
            },.66);
        } else if(id==='prism') {
            verb='Catch light'; view=[-.22,.26,.10]; size=1.03;
            deform=`p.xz=rot(2.25*k)*p.xz;n.xz=rot(2.25*k)*n.xz;`;
            const crystal=(root,axis,r,a)=>{
                const d=unit(axis), e=unit(cross(d,[0,0,1])), f=unit(cross(d,e));
                const tip=add(root,axis);
                const ring=(i,s)=>add(add(root,scale(axis,s)),add(scale(e,r*cos(a+i*PI/3)),scale(f,r*sin(a+i*PI/3))));
                for(let j=0;j<6;j++) {
                    const base=ring(j,0),next=ring(j+1,0),h=.72+.105*rnd(),b=ring(j,h),c=ring(j+1,h);
                    const p=ring(j,.28+.26*rnd()),q=ring(j+1,.24+.14*rnd());
                    const color=tint(0x422182,0xdbb9ff,.12+.73*rnd());
                    triangle(base,next,p,tint(color,0x32116d,.23),.61);
                    triangle(next,p,q,tint(color,0x593174,.41),.68);
                    triangle(p,q,b,tint(color,0xad78fc,.3),.64);
                    triangle(q,b,c,color,.63);
                    triangle(b,c,tip,tint(color,0xe7deff,.55*rnd()),.76);
                    tube(t=>add(base,scale(delta(b,base),t)),.0028,0xc9b7f5,2,3,.56);
                }
            };
            crystal([-.08,-.77,0],[.17,1.87,-.056],.278,.45);
            range(10,(_,t)=>{
                const p=polar(.27,t*tau,0);
                crystal([p[0],-.74,p[1]],[p[0]*2,.54+.73*rnd(),p[1]*1.63],.13+.095*rnd(),rnd()*PI);
            });
            range(39,(_,t)=>{
                const p=polar(.53+.1*rnd(),t*tau,0);
                crystal([p[0],-.76,p[1]],[p[0]*.45,.15+.33*rnd(),p[1]*.47],.07+.067*rnd(),rnd()*PI);
            });
        } else if(id==='ginkgo') {
            verb='Rustle'; view=[-.12,-.29,-.19]; size=.98;
            deform=`float a=.18*k*sin(2.2*part+10.*cycle);p.xy=rot(a)*(p.xy+vec2(0.,.87))-vec2(0.,.87);n.xy=rot(a)*n.xy;`;
            for(let i=-1;i<=1;i++) {
                part=i;
                const angle=i*.94,root=[.02,-.86,-.12],start=[.33*i,-.14-.26*abs(i),-.18*abs(i)];
                tube(arc(root,[.1*i,-.57,-.06],start),t=>.009+.006*t,0xac6217,17,6);
                const blade=(t,v)=>{
                    const a=(v-.5)*2.25+angle;
                    const r=t*(1.04-.32*abs(i))*(1-.23*exp(-450*(v-.5)**2)+.022*sin(46*v)+.008*cos(99*v));
                    return add(start,[r*sin(a),r*cos(a),r*(.038*sin(v*92)+.096*sin(11*v))+.11*sin(t*PI)]);
                };
                patch(20,138,(u,v)=>[blade(u,v),tint(0xb14f10,0xffdb37,.24+.67*u+.1*sin(96*v)+.17*i)],.21);
                range(45,j=>tube(t=>add(blade(t,(j+.5)/45),[0,0,.004]),.0018,0xf1a31b,14,3));
            }
        }
        else if(id==='reef') {
            verb='Glide'; view=[-.18,-.12,-.39]; size=1.04;
            deform=`p.z+=.59*k*p.x*p.x*cos(12.*cycle);p.y+=.1*k*cos(p.x*5.)*sin(k*4.);p.x+=.08*k*sin(p.y*5.)*max(.0,-p.y);`;
            const manta=(u,v,s)=>{
                const stretch=pow(1-u,.75);
                const center=.245-.085*cos(u*PI)+.064*sin(u*5);
                const thickness=.41*stretch*(1-.16*sin(PI*u));
                const y=center+thickness*(2*v-1);
                return [u*s*1.18,y,.18*sin(PI*v)*exp(-5*u)-.26*sin(u*PI)+.12*u*u];
            };
            for(const s of [-1,1]){
                patch(72,38,(u,v)=>{
                    const p=manta(u,v,s);
                    let c=tint(0x102744,0x195375,.5+.38*cos(u*6+v*7));
                    if(v>.79+u*.18&&u>.12)c=tint(c,0xb4e6d9,.84);
                    if(v<.025||v>.975)c=0xc8e7db;
                    return [p,c];
                },.24);
                stem([s*.098,.48,0],[s*.27,.74,.15],[s*.08,.76,.148],.063,0x1c3858);
                dot([s*.195,.53,.036],.042,0x143542);
                dot([s*.198,.538,.068],.022,0x051827);
                dot([s*.197,.545,.088],.006,0xffdf9a);
                range(93,()=>{
                    const u=rnd()*.78,v=rnd()*.65+.10;
                    const p=manta(u,v,s);
                    dot(add(p,[0,0,.004]),.004+rnd()*.011,0x86dcca,.22);
                });
            }
            tube(t=>[.155*t*sin(5*t),-.16-1.04*t,.08*sin(PI*t)],t=>.042*(1-.94*t),0x123759,27,8);
        } else if(id==='bonsai') {
            verb='Breeze'; view=[-.13,.18,-.025]; size=.99;
            deform=`p.x+=.116*k*cos(cycle*8.)*smoothstep(-.28,.72,p.y);if(part>0.)p.y+=.044*k*sin(part*3.5+11.*cycle);`;
            patch(20,74,(u,v)=>{
                const r=.61+.105*u+.043*exp(-1300*(u-.90)**2);
                return [[r*cos(v*tau),-.94+.29*u,r*.63*sin(v*tau)],u>.84?0xbc8a48:0x2c4645];
            },.45);
            ell([0,-.67,0],[.70,.102,.44],0x343928,.12,30);
            range(95,()=>{
                const r=rnd()**.5*.59,a=rnd()*tau;
                ell([r*cos(a),-.60+.03*rnd(),r*.59*sin(a)],[.08,.05,.073],tint(0x355125,0x98a342,rnd()),.04,7);
            });
            const trunk=t=>[-.28+.49*t+.21*sin(7.3*t-.02),-.63+1.38*t,.064*sin(t*10)];
            tube(trunk,t=>.041+.115*(1-t)**2,t=>tint(0x4b2616,0x88522e,t),46,12);
            range(14,(_,v)=>tube(t=>add(trunk(t),polar(.04+.116*(1-t)**2,0,0).map((r,j)=>j===0?r*cos(v*tau+3*t):j===1?.02*sin(t*20+v):(.04+.116*(1-t)**2)*sin(v*tau+3*t))),.008,0x422910,28,4));
            range(5,(i,t)=>stem(trunk(.04),[-.30+.32*cos(t*tau),-.49,.21*sin(t*tau)],[-.26+.39*cos(t*tau),-.63,.28*sin(t*tau)],.069,0x5d311e));
            range(8,(i,t)=>{
                const a=trunk(.22+t*.81), s=i%2===0?-1:1;
                const end=[s*(.72-.50*t),a[1]+.2,.084*cos(i*6)];
                tube(arc(a,[mix(a[0],end[0],.6),a[1]-.016,.11],end),u=>.06*(1-.83*u),0x583421,14,8);
                const w=.35-.12*t;
                for (const j of [-1,1]) stem(add(end,[-.10*s,-.06,0]),end,add(end,[.24*j,.055,0]),.027,0x674026);
                part=i+1;
                range(28,()=>{
                    const r=rnd()**.55, q=rnd()*tau, y=.13*(1-r*r);
                    const p=add(end,[w*.78*r*cos(q),y,.13*r*sin(q)]);
                    ell(p,[w*.37,.056+rnd()*.047,.12],tint(0x164235,0x7c9c4f,rnd()*.58+y*3),.025,8);
                });
                part=0;
            });
        } else if(id==='shell') {
            verb='Close shell'; view=[-.24,.29,-.05]; size=1.04;
            deform=`if(part>0.){mat2 r=rot(k*1.16);p.yz=r*(p.yz-vec2(-.27,-.38))+vec2(-.27,-.38);n.yz=r*n.yz;}`;
            for(const s of [-1,1]) {
                part=s;
                const valve=(u,v)=>{
                    const a=(v-.5)*2.22, ridge=cos(v*17*tau);
                    const r=u*(1.26+.052*ridge-.31*(v-.5)**2);
                    const radial=r*cos(a);
                    const z=radial*.73-.15*sin(PI*u);
                    const p=[r*sin(a)*.9,s*(.19+.04*ridge)*sin(PI*u)+.037*ridge*u,z];
                    const rotated=tilt(p,s===1?-1.84:.03);
                    return add(rotated,[0,-.27,-.38]);
                };
                patch(32,160,(u,v)=>{
                    const s=.53+.20*cos(17*tau*v)+.18*sin(u*14);
                    return [valve(u,v),tint(0xf29494,0xffead4,s)];
                },.37);
                tube(v=>valve(1,v),.013,0xffd8a8,130,5,.55);
            }
            part=0;
            ell([.04,-.066,.045],[.268,.268,.268],(u,v,p)=>tint(0xbdbae5,0xffefce,.48+.27*sin(u*8)+.16*cos(v*7)),.79,48);
        } else if(id==='dragonfly') {
            verb='Beat wings'; view=[.11,.18,.47]; size=.975;
            deform=`if(part!=0.){mat2 w=rot(part*(.36+.30*sin(47.*cycle))*k);p.xz=w*p.xz;n.xz=w*n.xz;}`;
            range(13,(i,t)=>{
                ell([.044*t*sin(t*4),.22-i*.09,.045*sin(t*4)],[.048-.017*t,.061,.038],i%3?0x058199:0xf3b942,.72,11);
            });
            ell([0,.23,0],[.10,.181,.096],0x096467,.69,22);
            for(const s of [-1,1]) {
                dot([s*.065,.420,.011],.076,0x63ccb7,.76);
                dot([s*.085,.438,.06],.042,0x193453,.8);
                for(const a of [-1,1]) {
                    part=s;
                    const wing=(u,v)=>{
                        const w=.137*sin(u*PI)**.62*(a===1?.7:1.03);
                        return [s*(.05+u*(a===1?1.15:1.04)),.22+a*(.065+u*.271-.06*sin(u*PI))+w*(2*v-1),.062+.09*sin(u*5)+.013*sin(v*12)];
                    };
                    patch(50,18,(u,v)=>{
                        const glint=.38+.16*cos(17*u+v*4)+.18*cos(v*8);
                        return [wing(u,v),u>.83&&u<.89&&v>.73?0x9b4928:tint(0x6396a7,0xe8f9cf,glint)];
                    },.46);
                    for(const v of [0,.42,.8,1])tube(t=>add(wing(t,v),[0,0,.004]),.0045,0x254854,26,4);
                    range(19,(j,u)=>tube(t=>add(wing(u+.04*t,t),[0,0,.004]),.0024,0x426371,6,3));
                    part=0;
                }
            }
        } else if(id==='agave') {
            verb='Spread leaves'; view=[.15,.48,-.21]; size=.99;
            deform=`float a=k*.23;p.z-=a*length(p.xy);p.xy*=1.+.04*k;`;
            range(29,(i,t)=>{
                const angle=i*2.39996;
                function leaf(u,v) {
                    const r=(1-.90*t)*u;
                    const w=.201*(1-.46*t)*sin(u*PI)**.67*(2*v-1);
                    const z=-.22+.24*t+(.09+.67*t)*u+.078*cos(PI*u*2)+.084*abs(v*2-1)*sin(u*PI);
                    return spin([r,w,z],angle+.22*u);
                }
                patch(20,18,(u,v)=>{
                    const c=tint(0x185847,0x98cbb8,.16+.45*u+.22*cos(v*8)+.16*t);
                    return [leaf(u,v),tint(c,0xbfd6b0,.25*abs(v*2-1))];
                },.22);
                for (const edge of [0,1]) {
                    tube(u=>leaf(u,edge),.0047,0xf8da87,22,4);
                    range(8,(j,k)=>{
                        const p=leaf(.19+.77*k,edge);
                        const q=add(p,spin([.016,(edge-.5)*.032,.007],angle+.22*k));
                        triangle(p,q,leaf(.18+.77*k,edge),0xffce77);
                    });
                }
                tube(u=>add(leaf(1,.5),spin([.043*u,0,.026*u],angle+.22)),u=>.011*(1-u),0x933d1a,3,5);
            });
        } else if(id==='achene') {
            verb='Scatter'; view=[.04,.03,-.15]; size=.93;
            deform=`if(part>0.){p.x+=k*part*.28;p.y+=.19*k*part+.03*k*sin(cycle*14.+part);p.z+=.17*k*cos(9.*part+6.*cycle);}`;
            const head=[-.08,.17,0];
            tube(arc([.28,-1.04,-.05],[-.31,-.59,.04],head),t=>.025+.009*(1-t),0x8ab673,38,7);
            dot(head,.125,0xd7bc7d);
            range(168,(i,t)=>{
                const a=i*2.4, h=1-2*t, n=polar(sqrt(1-h*h),a,h);
                const l=.61+.055*rnd(),tip=add(head,scale(n,l));
                const lift=unit(cross(n,abs(h)>.95?[0,1,0]:[0,0,1])), normal=unit(cross(n,lift));
                part=n[0]>.05&&n[1]>-.22&&i%3===0?.4+rnd():0;
                tube(s=>add(head,scale(n,.105+s*(l-.105))),s=>.0027+.005*(1-s)**14,s=>tint(0x986030,0xffefd0,clamp(s*2)),3,4,-.27);
                range(12,(_,q)=>{
                    const axis=add(scale(lift,cos(q*tau)),scale(normal,sin(q*tau)));
                    const p=add(add(tip,scale(axis,.078)),scale(n,.041));
                    tube(t=>add(tip,scale(delta(p,tip),t)),.00175,0xfffff5,1,3,-.98);
                });
                dot(tip,.009,0xfff5de,-.9);
            });
        } else if(id==='urchin') {
            verb='Revolve'; view=[.1,.15,.05]; size=.98;
            deform=`p.xz=rot(2.24*k)*p.xz;n.xz=rot(2.24*k)*n.xz;p.xy=rot(-.78*k)*p.xy;`;
            const points=[];
            range(132,(i,t)=>{
                const h=1-2*(i+.5)/132;
                points.push(polar(sqrt(1-h*h),i*2.39996,h));
            });
            const cage=r=>{
                for(let i=0;i<points.length;i++){
                    const a=scale(points[i],r);
                    for(let j=i+1;j<points.length;j++) {
                        const b=scale(points[j],r);
                        if(Math.hypot(...delta(a,b))>r*.365)continue;
                        tube(t=>add(a,scale(delta(b,a),t)),.008,0xe4bf77,1,5,.72);
                    }
                    dot(a,.016,0xffe9aa,.84);
                }
            };
            cage(.59);cage(.29);
            points.forEach((n,i)=>{
                if(i%3) return;
                const p=scale(n,.59),q=scale(n,.93+.072*sin(i*1.4));
                tube(t=>scale(n,.29+.30*t),.005,0xffbf76,2,4,.55);
                tube(t=>add(p,scale(delta(q,p),t)),t=>.022*(1-.91*t),0xffd989,5,7,.65);
                dot(q,.013,0xffe6a9,-.55);
            });
            ell([0,0,0],[.13,.13,.13],0xffba5f,.94,28);
        }
        flush();
        const center=low.map((n,i)=>(n+high[i])/2);
        let extent=0;
        for(const [data] of batches) for(let i=0;i<data.length;i+=11) {
            const x=data[i]-center[0], y=data[i+1]-center[1], z=data[i+2]-center[2];
            extent=max(extent,x*x+y*y+z*z);
        }
        return { batches, center, scale:size/sqrt(extent), verb, deform, view, shine };
    }

    function render(gl, scene) {
        const vs=`
            attribute vec4 point, ink;
            attribute vec3 normal;
            uniform vec3 angles, center;
            ${scene.repaint ? 'uniform vec3 palette;' : ''}
            uniform float zoom, action, cycle;
            uniform bool sun;
            varying vec4 pigment;
            varying vec3 norm, shadow;
            mat2 rot(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
            void main() {
                float part=point.w, k=action;
                vec3 p=point.xyz, n=normal;
                ${scene.deform}
                p=(p-center)*zoom*(1.-.086*k);
                p.xy=rot(angles.z)*p.xy; n.xy=rot(angles.z)*n.xy;
                p.yz=rot(angles.y)*p.yz; n.yz=rot(angles.y)*n.yz;
                p.xz=rot(angles.x)*p.xz; n.xz=rot(angles.x)*n.xz;
                vec3 l=p;
                l.xz=rot(-.53)*l.xz;
                l.yz=rot(.62)*l.yz;
                l.z=-l.z;
                shadow=.5+l*.45;
                norm=n;
                pigment=ink;
                ${scene.repaint || ''}
                gl_Position=sun?vec4(l*.9,1.):vec4(p.xy,-p.z*.7,1.-.095*p.z);
                ${scene.lens ? 'if(!sun)gl_Position.xy=gl_Position.xy*palette.x+palette.yz*gl_Position.w;' : ''}
            }`;
        const fs=`
            precision highp float;
            uniform bool sun;
            uniform float shine;
            uniform sampler2D depthMap;
            varying vec3 norm, shadow;
            varying vec4 pigment;
            void main() {
                if(sun){gl_FragColor=vec4(vec3(gl_FragCoord.z),1.);return;}
                vec3 n=normalize(norm);
                if(n.z<0.) n=-n;
                vec3 light=normalize(vec3(-.41,.58,.7));
                float diffuse=.5+.5*dot(light,n);
                float s=.0;
                for (int i=0;i<7;i++){
                    float a=float(i)*2.4;
                    vec2 off=vec2(cos(a),sin(a))*sqrt(float(i))*.0019;
                    float d=texture2D(depthMap,shadow.xy+off).r;
                    s+=smoothstep(.003,.032,shadow.z-d);
                }
                s/=7.;
                float glow=clamp(-pigment.a,0.,1.);
                float gloss=clamp(pigment.a,0.,1.);
                float rim=pow(1.-clamp(n.z,.0,1.),3.);
                float spec=pow(max(0.,dot(n,normalize(light+vec3(.0,.0,1.)))),mix(22.,70.,gloss));
                vec3 base=pigment.rgb;
                vec3 color=base*(.54+.58*diffuse-.29*s);
                color+=vec3(.13,.14,.18)*rim*(.3+gloss);
                color+=vec3(1.,.93,.8)*spec*gloss*(1.-.7*s)*shine;
                vec3 reflected=reflect(vec3(0.,0.,-1.),n);
                float band=pow(max(.0,1.-abs(reflected.y+.23*reflected.x-.15)),6.);
                color+=(base*.52+vec3(.14,.19,.23))*gloss*band*shine;
                color=mix(color,base*(.95+.32*rim),glow);
                gl_FragColor=vec4(color,1.);
            }`;
        const program=gl.createProgram();
        for(const [type,text] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
            const shader=gl.createShader(type);
            gl.shaderSource(shader,text);
            gl.compileShader(shader);
            gl.attachShader(program,shader);
            gl.deleteShader(shader);
        }
        gl.linkProgram(program);
        if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return null;}
        gl.useProgram(program);
        const location=name=>gl.getUniformLocation(program,name);
        const angles=location('angles'),action=location('action'),cycle=location('cycle'),sun=location('sun');
        gl.uniform3fv(location('center'),scene.center);
        gl.uniform1f(location('zoom'),scene.scale);
        gl.uniform1f(location('shine'),scene.shine);
        const attrs=['point','normal','ink'].map(n=>gl.getAttribLocation(program,n));
        for(const id of attrs) gl.enableVertexAttribArray(id);
        const parts=scene.batches.map(([vertices,faces])=>{
            const v=gl.createBuffer(),f=gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER,v);
            gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,faces,gl.STATIC_DRAW);
            return [v,f,faces.length];
        });
        scene.batches.length=0;
        gl.enable(gl.DEPTH_TEST);
        const mapSize=640;
        const texture=gl.createTexture(), framebuffer=gl.createFramebuffer(), depth=gl.createRenderbuffer();
        gl.bindTexture(gl.TEXTURE_2D,texture);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,mapSize,mapSize,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
        gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
        gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,mapSize,mapSize);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
        function dispose() {
            for(const [v,f] of parts){gl.deleteBuffer(v);gl.deleteBuffer(f);}
            gl.deleteTexture(texture);
            gl.deleteFramebuffer(framebuffer);
            gl.deleteRenderbuffer(depth);
            gl.deleteProgram(program);
        }
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){dispose();return null;}
        function pass(isSun,size) {
            gl.viewport(0,0,size,size);
            gl.bindTexture(gl.TEXTURE_2D,isSun?null:texture);
            gl.bindFramebuffer(gl.FRAMEBUFFER,isSun?framebuffer:null);
            gl.uniform1i(sun,isSun);
            gl.clearColor(isSun,isSun,isSun,isSun);
            gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
            for(const [v,f,count] of parts) {
                gl.bindBuffer(gl.ARRAY_BUFFER,v);
                gl.vertexAttribPointer(attrs[0],4,gl.FLOAT,false,44,0);
                gl.vertexAttribPointer(attrs[1],3,gl.FLOAT,false,44,16);
                gl.vertexAttribPointer(attrs[2],4,gl.FLOAT,false,44,28);
                gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f);
                gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
            }
        }
        const palette=scene.repaint && location('palette');
        function draw(x,y,k,t,colors) {
            if(palette && colors) gl.uniform3fv(palette,colors);
            gl.uniform1f(cycle,t);
            gl.uniform3f(angles,x+scene.view[0],y+scene.view[1],scene.view[2]);
            gl.uniform1f(action,k);
            pass(1,mapSize);
            pass(0,gl.canvas.width);
        }
        return {draw,dispose};
    }

    // Each plate has its own mark. Hinges hold their pose, sliders scrub a
    // deformation and a moving subject follows a short, reversible gesture.
    const specimens={
        morpho:[1900,'M12 10C2-5-2 12 9 13C-1 17 10 26 12 14C14 26 25 17 15 13C26 12 22-5 12 10ZM12 8V19'],
        koi:[2320,'M2 12Q10 2 18 12L22 8V16L18 12Q10 22 2 12ZM7 11v1M10 7q4 5 0 10'],
        nautilus:[2300,'M12 12c4-5 7 5 0 5c-10 0-8-15 2-14c10 1 12 18-2 18c-8 0-11-5-10-11','Spiral angle'],
        jelly:[2550,'M3 11C3 0 21 0 21 11Q12 15 3 11M7 13c4 4-3 4 0 7M12 13c-4 4 3 6 0 9M17 13c4 4-3 5 0 7'],
        crane:[820,'M2 7L11 12L9 3L16 11L22 6L17 18L10 21L2 7ZM10 21L16 11M11 12L10 21',{back:'Unfold'}],
        fern:[2150,'M4 22L18 4M9 16Q1 15 5 10ZM12 11Q6 9 10 6ZM13 10Q19 15 20 9ZM8 17Q16 20 16 15Z','Frond curl'],
        hummer:[1450,'M1 11L8 9L11 12Q21 -3 20 5L17 13L21 21Q13 19 8 12L1 11Z'],
        fungi:[1700,'M3 13C3 0 21 0 21 13Q12 16 3 13ZM10 14L9 20Q12 22 15 20L14 14M9 8v1M15 10v1'],
        coral:[2950,'M12 22V11L8 7V3M12 11L17 6V3M12 18L4 13V7M12 16L21 11V7M18 13V9'],
        beetle:[780,'M9 6Q12 1 15 6M12 7C-2 3 2 22 7 21L12 7C26 3 22 22 17 21ZM12 10V20',{back:'Close wings'}],
        feather:[2100,'M2 22L15 9M6 18Q2 3 19 3Q24 10 15 15L10 16L12 18Z'],
        prism:[2400,'M3 16L8 4L17 2L22 12L15 21L3 16ZM8 4L13 10L17 2M13 10L15 21M13 10L3 16M13 10L22 12','Facet angle'],
        ginkgo:[2200,'M14 22Q12 19 12 14L2 10Q4 3 10 3L12 9L14 3Q20 4 22 10L12 14M7 7L12 14L17 7'],
        reef:[2250,'M2 7Q7 8 9 5Q12 3 15 5Q17 8 22 7Q14 11 12 15Q10 11 2 7M12 15Q10 18 15 22'],
        bonsai:[2750,'M2 7Q4 3 9 6T20 6Q24 4 20 2M3 13H19Q23 13 20 17M5 18H11Q16 18 13 22'],
        shell:[965,'M12 20Q-3 11 5 8Q5 4 9 5Q12 0 15 5Q19 4 19 8Q27 11 12 20ZM12 17V6M5 8L12 17L19 8',{back:'Reveal pearl'}],
        dragonfly:[1580,'M12 4V22M12 10C2 0-2 10 12 10C26 10 22 0 12 10ZM12 10C2 21-1 12 12 10C25 12 22 21 12 10Z'],
        agave:[1150,'M12 21C1 19 3 13 2 10Q8 11 12 21Q16 11 22 10C21 13 23 19 12 21ZM8 13Q8 6 12 2Q16 6 16 13',{back:'Gather leaves'}],
        achene:[3100,'M6 22Q13 13 11 8M11 8L4 3M11 8V2M11 8L17 3M11 8L3 9M11 8L18 9M19 13L17 18M17 12L19 13L22 12'],
        urchin:[3400,'M12 2L21 17H3ZM12 22L21 7H3ZM12 2V22M3 7L21 17M3 17L21 7','Axial rotation']
    };

    window.HomepageNature=function(host,spec,settings={}) {
        const key=spec.id.slice(4);
        const exhibit=!settings.view&&['fern','hummer','feather','agave','urchin'].includes(key);
        if(settings.view||exhibit||['morpho','jelly','crane','reef','bonsai'].includes(key)) {
            let dispose, alive=true;
            (exhibit?import('./instruments.js?v=103'):import('./landscapes.js?v=103')).then(({mount})=>{
                if(alive) dispose=mount(host,key,sculpt,render,settings.view);
            }).catch(()=>{ if(alive) fallback(); });
            return ()=>{alive=false; dispose?.();};
        }
        const canvas=document.createElement('canvas');
        const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
        function fallback(){
            const image=document.createElement('img');
            image.src='assets/themes/nature/'+spec.id.slice(4)+'.webp';
            image.alt=spec.name;
            host.replaceChildren(image);
            host.classList.add('is-static');
        }
        if(!gl) return fallback();
        const [duration,mark,option]=specimens[key];
        const scene=sculpt(key), engine=render(gl,scene);
        if(!engine)return fallback();
        const controls=document.createElement('div');
        controls.className='nature-controls';
        const hinge=option?.back;
        const slider=typeof option==='string' ? document.createElement('input') : null;
        const icon=path=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
        controls.innerHTML='<button type="button" class="nature-action">'+icon(mark)+'<span></span></button>';
        const play=controls.firstChild;
        if(slider){
            slider.type='range';slider.min=0;slider.max=100;slider.value=0;
            slider.setAttribute('aria-label',option);
            controls.append(slider);
        }
        const home=document.createElement('button');
        home.type='button';home.className='nature-reset';home.hidden=true;
        home.setAttribute('aria-label','Reset view');
        home.innerHTML=icon('M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7');
        const reduce=matchMedia('(prefers-reduced-motion: reduce)');
        const events=new AbortController();
        const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
        canvas.tabIndex=0;
        canvas.title='Drag or use the arrow keys to turn. Press Home to reset.';
        canvas.setAttribute('role','button');
        canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Enter Space Home');
        host.append(canvas,controls,home);

        let raf=0, visible=true, disposed=false, last=0, drag, x=0,y=0,tx=0,ty=0;
        let driftX=0, driftY=0, target=0, pose=0;
        let phase=reduce.matches||option ? 1 : .69;
        function label(){
            const action=target>0?(hinge||'Reset pose'):scene.verb;
            play.lastChild.textContent=action;
            canvas.setAttribute('aria-label',spec.name+'. '+canvas.title+' Press Enter to '+action.toLowerCase()+'.');
        }
        function schedule(){ if(!disposed&&visible&&!document.hidden&&!raf) raf=requestAnimationFrame(frame); }
        function frame(now) {
            raf=0;
            if(disposed||!visible||document.hidden)return;
            const dt=last?clamp(now-last,0,72):16,ease=reduce.matches||drag?1:1-exp(-dt/100);
            last=now;
            x+=(tx+driftX-x)*ease;
            y+=(ty+driftY-y)*ease;
            phase=reduce.matches?1:min(1,phase+dt/duration);
            if(reduce.matches)pose=target;
            else if(pose!==target)pose=clamp(pose+Math.sign(target-pose)*dt/duration);
            const k=phase<1 ? sin(phase*PI)**2 : (hinge ? pose*pose*(3-2*pose) : pose);
            engine.draw(x,y,k,phase<1?phase:k);
            if(slider)slider.value=Math.round(100*k);
            if(phase<1||target!==pose||abs(tx+driftX-x)+abs(ty+driftY-y)>.001)schedule();
            else last=0;
        }
        function refresh(){
            if(disposed)return;
            if(!visible||document.hidden){cancelAnimationFrame(raf);raf=last=0;return;}
            const n=clamp(Math.round(canvas.clientWidth*max(1.35,devicePixelRatio)),1,880);
            if(canvas.width!==n||canvas.height!==n){
                cancelAnimationFrame(raf);
                canvas.width=canvas.height=n;
                frame(performance.now());
            }else schedule();
        }
        const resize=new ResizeObserver(refresh);
        resize.observe(canvas);
        const observe=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();});
        observe.observe(host);
        on(document,'visibilitychange',refresh);
        on(reduce,'change',()=>{driftX=driftY=0;refresh();});
        function activate(){
            if(slider&&target){
                pose=target=0;phase=1;
            }else if(hinge||reduce.matches){
                target=target?0:(hinge||slider ? 1 : .74);phase=1;
            }else{
                phase=slider?Math.asin(Math.sqrt(Number(slider.value)/100))/PI:0;
                pose=target=0;
            }
            label();schedule();
        }
        function reset(){
            tx=ty=driftX=driftY=target=pose=0;phase=1;home.hidden=true;
            label();schedule();
        }
        if(slider)on(slider,'input',()=>{
            phase=1;pose=target=Number(slider.value)/100;
            label();schedule();
        });
        on(play,'click',activate);
        on(home,'click',()=>{reset();canvas.focus({preventScroll:true});});
        on(canvas,'click',e=>{if(e.detail===0)activate();});
        on(canvas,'pointerdown',e=>{
            if(!e.isPrimary||e.button!==0)return;
            driftX=driftY=0;
            canvas.setPointerCapture(e.pointerId);
            drag={x,y,px:e.clientX,py:e.clientY,moved:false};
        });
        on(canvas,'pointermove',e=>{
            if(!e.isPrimary)return;
            if(!drag){
                if(e.pointerType==='mouse'&&!reduce.matches){
                    driftX=.34*(.5-e.offsetX/canvas.clientWidth);
                    driftY=.21*(e.offsetY/canvas.clientHeight-.5);
                    schedule();
                }
                return;
            }
            const dx=e.clientX-drag.px,dy=e.clientY-drag.py;
            if(!drag.moved&&abs(dx)+abs(dy)<=4)return;
            drag.moved=true;home.hidden=false;
            tx=drag.x-dx*tau/canvas.clientWidth;
            ty=clamp(drag.y+dy*.008,-1.48,1.48);
            schedule();
        });
        on(canvas,'pointerup',e=>{if(drag&&e.isPrimary&&!drag.moved)activate();});
        on(canvas,'pointerleave',()=>{driftX=driftY=0;schedule();});
        on(canvas,'lostpointercapture',()=>{drag=null;});
        on(canvas,'keydown',e=>{
            if(e.altKey||e.ctrlKey||e.metaKey)return;
            if(e.key==='ArrowLeft')tx-=PI/12;
            else if(e.key==='ArrowRight')tx+=PI/12;
            else if(e.key==='ArrowUp')ty=clamp(ty+.15,-1.48,1.48);
            else if(e.key==='ArrowDown')ty=clamp(ty-.15,-1.48,1.48);
            else if(e.key==='Home')reset();
            else if(e.key===' '||e.key==='Enter'){if(!e.repeat)activate();}
            else return;
            if(e.key.startsWith('Arrow'))home.hidden=false;
            e.preventDefault();e.stopPropagation();schedule();
        });
        function cleanup(){
            if(disposed)return;
            disposed=true;visible=false;
            cancelAnimationFrame(raf);events.abort();resize.disconnect();observe.disconnect();
            engine.dispose();
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
        on(canvas,'webglcontextlost',()=>{cleanup();fallback();});
        label();refresh();
        return cleanup;
    };
})();
