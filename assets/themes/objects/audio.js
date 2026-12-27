// Mechanical controls, grooved vinyl and phosphor screens.
const ink='#201f29', midnight='#142a38', snow='#f6f1de', red='#ff5831', yellow='#ffcb33';
const steel='#b9c4c4', black='#10131b', cyan='#34dcd8', blue='#2551db';
const {PI,sin,cos}=Math, TAU=2*PI;
const up={axis:'y'}, alu={m:1}, top={rot:[-PI/2,0,0]};
export const tape={
    view:[-.38,.26,.092],size:[5.82,4.46],scale:.81,turn:-.24,enter:[-.15,.25,-.32],
    action:['Eject tape','Load tape'],
    build({box,disc,ring,label,group}) {
        box([0,0,0],[4.48,2.88,1.22],midnight,.238);
        box([0,0,.59],[4.4,2.8,.16],'#2b5664',.21);
        box([-.44,-.15,.67],[3.2,2.09,.11],black,.12);
        box([1.67,-.062,.67],[.675,2.27,.11],ink,.15);
        for(let i=0;i<11;i++) box([1.67,-.965+i*.116,.74],[.461,.063,.045],midnight,.025);
        for(let i=0;i<2;i++){
            disc([1.67,.45+i*.414,.776],.166,.24,steel,{m:2});
            disc([1.67,.45+i*.414,.907],.12,.044,i?yellow:red);
        }
        group(t=>[0,-.12*sin(PI*Math.min(t*3.4,1)),0],()=>{
            box([-1.385,1.489,.19],[.372,.22,.471],red,.043);
        });
        for(let i=1;i<5;i++) box([-1.385+i*.405,1.489,.19],[.372,.22,.471],[red,snow,snow,snow,cyan][i],.043);
        for(let i=0;i<15;i++) box([2.239,-1.015+i*.147,0],[.025,.061,.795],black,.011);
        label([-.934,1.12,.676],'STEREO     MC–80',1.86,.247,snow);
        for(let i=0;i<3;i++)box([.395+.181*i,1.121,.683],[.135,.21,.044],[cyan,yellow,red][i],.021);
        group(t=>[-.62*t*t,.51*t*t,1.88*t,-.28*t*t,.13*t*t,-.12*t],()=>{
            box([-.44,-.15,.85],[3.04,1.93,.28],'#ff612f',.12);
            box([-.44,.004,1.004],[2.673,1.23,.039],snow,.124);
            for(let i=0;i<3;i++)box([-.44,-.478+i*.096,1.024],[2.63,.103,.015],[cyan,yellow,red][i],.012);
            box([-.44,-.025,1.039],[2.03,.63,.058],ink,.28);
            label([-.44,.449,1.044],'M I X T A P E      /      A',2.1,.179,ink);
            for(const x of [-1.104,.224]){
                disc([x,-.025,1.075],.221,.06,snow);
                disc([x,-.025,1.113],.138,.031,black);
                for(let i=0;i<6;i++){
                    const a=i*TAU/6;
                    box([x+.114*cos(a),-.025+.114*sin(a),1.129],[.087,.043,.011],snow,.005,{rot:[0,0,a]});
                }
            }
            for(const x of [-1.767,.888]) for(const y of [.661,-.941])disc([x,y,1],.052,.033,steel,alu);
            for(const x of [-1.221,.341])ring([x,-.871,1],.084,.022,ink);
        });
    }
};
export const vinyl={
    view:[-.36,.72,-.06],size:[5.9,4.26],enter:[.35,-.34,.08],duration:1600,
    action:['Drop needle','Lift needle'],
    build({box,disc,ring,label,group,rod}) {
        const wood='#a05834',brass='#d7ae69';
        for(const x of [-1.73,1.73])for(const z of [-1.37,1.37])disc([x,-.54,z],.29,.255,black,up);
        box([0,-.286,0],[4.62,.54,3.728],wood,.094);
        box([0,.04,0],[4.623,.147,3.727],'#e7c891',.058);
        box([0,-.392,0],[4.627,.024,3.735],'#672e1f',.012);
        label([-.08,-.189,1.87],'M C      H I – F I',1.36,.208,snow);
        disc([-.46,.135,0],1.721,.134,steel,{...up,m:2});
        disc([-.46,.23,0],1.649,.14,black,up);
        for(let k=0;k<29;k++)ring([-.46,.305,0],.596+k*.035,.009,'#35363c',{...up,steps:96});
        group(t=>[0,0,0,0,t*PI*4.55,0],()=>{
            disc([-.46,.32,0],.535,.047,'#ec6335',up);
            label([-.46,.347,-.22],'B-SIDE',.558,.18,snow,top);
            label([-.46,.347,.221],'33 ⅓',.356,.135,black,top);
            disc([-.46,.36,0],.083,.125,steel,{...up,m:1});
        },[-.46,0,0]);
        disc([1.694,.31,-1.084],.37,.36,black,up);
        disc([1.694,.553,-1.084],.29,.136,brass,{...up,m:2});
        group(t=>[0,-.172*Math.max(0,(t-.6)*2.5),0,0,-.344*Math.min(1,t/.68),0],()=>{
            rod([1.693,.719,-1.45],[1.693,.68,1.151],.054,steel,alu);
            rod([1.693,.68,1.151],[1.414,.671,1.372],.054,steel,alu);
            box([1.391,.59,1.41],[.253,.198,.438],ink,.042,{rot:[0,-.68,0]});
            box([1.39,.489,1.41],[.197,.06,.249],red,.015,{rot:[0,-.68,0]});
            disc([1.694,.7,-1.465],.167,.326,ink,{m:2});
        },[1.694,0,-1.084]);
        disc([1.931,.187,1.403],.202,.166,brass,{...up,m:2});
        box([1.888,.122,.809],[.105,.023,.349],ink,.023);
    }
};
export const synth={
    view:[-.29,.654,.042],size:[5.99,4.21],enter:[-.78,-.25,0],duration:1160,
    action:['Move faders','Reset mix'],
    build({box,disc,group,label,rod}) {
        const lime='#bdfa36',grey='#4a4c50';
        box([0,-.04,0],[4.61,.785,3.373],ink,.098);
        box([0,.368,0],[4.489,.068,3.265],'#38383e',.032);
        for(const x of [-2.333,2.333])box([x,.01,0],[.17,.968,3.445],'#d9d0b5',.082);
        for(let i=0;i<10;i++){
            const x=-1.331+i*.358;
            box([x,.412,.131],[.068,.029,1.295],black,.015);
            for(const z of [-.45,-.185,.082,.35,.61])box([x+.112,.414,z],[.064,.012,.018],snow,.003);
            const a=sin(i*2.4);
            group(t=>[0,0,-.89*(t+(.14-.029*i)*sin(PI*t))*a],()=>{
                const z=.16+.443*a;
                box([x,.528,z],[.225,.209,.354],i<8?snow:lime,.038);
                box([x,.633,z],[.22,.012,.031],ink,.004);
            });
            disc([x,.518,-.831],.124,.21,i<6?grey:lime,{m:2,...up});
            box([x,.628,-.818],[.022,.011,.174],i<6?snow:black,.005);
            box([x,.437,1.212],[.257,.124,.255],i%3?grey:red,.045);
        }
        box([-1.814,.432,-.414],[.558,.114,1.615],black,.038);
        for(let i=0;i<12;i++)box([-1.814,.493,-1.066+i*.114],[.343,.014,.053],i<2?red:i<4?yellow:lime,.006,{m:4});
        disc([-1.799,.584,.809],.32,.364,grey,{...up,m:2});
        disc([-1.799,.777,.809],.217,.025,lime,up);
        label([.114,.42,-1.336],'M C    /    MODULAR               1 0    C H',3.254,.171,snow,top);
        label([-.913,-.048,1.694],'SIGNAL',1.581,.401,lime);
        for(let i=0;i<5;i++)disc([.533+i*.309,0,1.742],.097,.167,i===0?red:steel,alu);
        for(let i=0;i<2;i++){
            const path=[[-1.676+i*.39,.58,-1.53],[-1.71+i*.47,1.231,-1.784],[-.98+i*.42,1.49,-1.994],[-.4+i*.26,1.083,-1.828],[-.355+i*.32,.524,-1.541]];
            for(let j=1;j<path.length;j++)rod(path[j-1],path[j],.044,i?red:lime);
        }
    }
};
export const monitor={
    view:[-.51,.241,-.056],size:[5.72,4.77],enter:[.9,.17,.09],
    action:['Standby','Tune in'],
    build({box,disc,rod,label,group,ball}) {
        const pink='#fc72a4', shell='#fa9ec5', purple='#503d87';
        box([0,-.163,-.473],[3.58,2.346,1.922],purple,.317);
        box([0,-.133,.47],[4.051,2.74,1.195],pink,.35);
        box([0,-.133,1.023],[3.872,2.551,.274],shell,.293);
        box([-.434,-.133,1.11],[2.767,2.309,.344],ink,.312);
        box([-.434,-.133,1.285],[2.503,2.034,.104],'#2c3055',.265,{m:1});
        group(t=>[0,0,0,0,0,0,1-.98*t**6,.012+.988*(1-t)**3,1],()=>{
            for(let i=0;i<7;i++)box([-1.429+i*.333,-.093,1.359],[.331,1.517,.034],[snow,yellow,cyan,'#46e665',pink,red,blue][i],.012,{m:4});
            box([-.436,-.09,1.394],[1.432,.491,.031],ink,.035);
            label([-.436,-.09,1.419],'ON AIR',1.11,.357,snow);
        },[-.435,-.093,1.359]);
        for(let i=0;i<2;i++){
            const y=.668-i*.686;
            disc([1.393,y,1.206],.313,.197,purple);
            disc([1.393,y,1.356],.253,.168,i?yellow:snow,{m:2});
            group(t=>[0,0,0,0,0,t*PI*1.65],()=>{
                box([1.393,y,1.463],[.084,.402,.048],ink,.019,{rot:[0,0,.491]});
            },[1.393,y,1.44]);
        }
        for(let i=0;i<5;i++)box([1.392,-.475-i*.14,1.168],[.585,.066,.023],purple,.028);
        for(const a of [-1,1]){
            rod([a*.075,1.17,-.185],[a*1.137,2.171,-.28],.031,steel,alu);
            ball([a*1.137,2.171,-.28],.104,yellow);
            rod([a*1.245,-1.274,.419],[a*1.438,-1.863,.661],.163,purple);
        }
    }
};
export const keys={
    view:[-.18,.81,-.105],size:[6.09,3.68],enter:[.18,.2,.316],
    action:['Lift keycaps','Press down'],scale:.91,
    build({box,disc,label,group}) {
        const milk='#f7f2fe',lilac='#bd9fe8',violet='#7451b4';
        box([0,-.192,0],[5.178,.563,2.55],lilac,.163);
        box([0,.074,0],[4.962,.116,2.355],violet,.127);
        const legends=['QWERTYUIO','ASDFGHJKL','ZXCVBNM<>'];
        for(let j=0;j<4;j++)for(let i=0;i<9;i++){
            if(j===3&&i>2&&i<7)continue;
            const long=j===3&&i===2, x=long?0:(i-4)*.539, z=(j-1.5)*.558;
            const marked=j===1&&i<3||j===0&&i===1;
            const col=long?'#ff85ad':marked?yellow:i===8?'#75dec9':milk;
            const w=long?2.646:.501;
            box([x,.193,z],[.282,.14,.282],violet,.025);
            group(t=>[0,Math.min(1,Math.max(0,1.66*t-.064*i-.045*j))*(.368+.231*(1+sin(i*1.5+j*2))),0],()=>{
                box([x,.311,z],[w,.286,.514],col,.075,{bevel:.048});
                if(j<3&&i<7||long)label([x,.462,z],long?'SPACE':legends[j][i],long?.96:.194,.211,ink,top);
                else if(i===8&&j===0)disc([x,.482,z],.146,.126,ink,{...up,m:2});
                else box([x,.459,z],[.18,.021,.026],violet,.008);
            });
        }
        label([0,-.201,1.285],'TYPE   /   MC',1.62,.24,ink);
    }
};
