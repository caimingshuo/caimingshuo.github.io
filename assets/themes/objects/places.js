// Miniature places, from the dinner table to a hilltop.
const {PI,cos,sin}=Math,TAU=2*PI;
const red='#db2e26',gold='#f7ba46',ink='#21262b',wood='#9c592d',rice='#fff0c8';
const up={axis:'y'},metal={m:1},jade='#1c7256',blue='#2f70be',milk='#f7efdc';
export const lantern={
    view:[-.3,.111,-.058],size:[4.16,5.62],enter:[-.63,.03,.312],
    action:['Fold lantern','Unfold'],
    build({box,disc,rod,group,lathe,ring,ball}) {
        rod([0,2.449,0],[0,1.523,0],.034,gold);
        disc([0,1.532,0],.286,.251,gold,up);
        for(let i=0;i<20;i++){
            const a=(i-9.5)*.14;
            const r=.732+.736*Math.cos(a);
            group(t=>[0,t*(1.282-a)*.508,0,0,.128*sin(PI*t),0],()=>{
                disc([0,a,0],r,.164,i%2?'#e23928':'#ef4327',{...up,bevel:.05});
                ring([0,a-.06,0],r-.025,.026,'#991c15',up);
            });
        }
        for(const s of [-1,1]){
            group(t=>[0,s===1?0:1.414*t,0],()=>{
                disc([0,s*1.414,0],.818,.181,gold,{...up,m:1});
                disc([0,s*1.506,0],.702,.156,ink,up);
            });
        }
        group(t=>[0,1.414*t,0,0,.514*t,0],()=>{
            rod([0,-1.58,0],[0,-1.993,0],.073,gold);
            ball([0,-1.879,0],.181,gold,metal);
            for(let k=0;k<14;k++)rod([.088*cos(k),-1.921,.088*sin(k)],[.178*cos(k),-2.553,.182*sin(k)],.039,k%3?gold:red);
        });
        // Golden ribs follow the pleats as the lantern collapses.
        for(let k=0;k<8;k++){
            const p=k*PI/4;
            group(t=>[0,1.282*t*.508,0,0,.128*sin(PI*t),0,1,1-t*.508,1],()=>{
                for(let i=0;i<10;i++) {
                    const point=a=>[(.738+.739*cos(a))*cos(p),a,(.738+.739*cos(a))*sin(p)];
                    rod(point(-1.362+i*.272),point(-1.362+(i+1)*.272),.028,gold);
                }
            });
        }
    }
};
export const ramen={
    view:[-.315,.435,-.031],size:[5.723,5.35],scale:.91,enter:[.765,-.14,.014],
    action:['Lift noodles','Lower noodles'],
    build({disc,ball,lathe,group,ring,box,rod}) {
        lathe([0,-.626,0],[[0,-1.237],[.803,-1.237],[.836,-1.055],[1.41,-.721],[1.804,-.247],[2.026,.452],[2.032,.561],[1.949,.561],[1.751,-.04],[0,-.71]],milk);
        for(const [r,h] of [[1.951,-.394],[1.994,-.264],[2.024,-.132],[.83,-1.789]])ring([0,h,0],r,.039,red,up);
        disc([0,-.23,0],1.861,.115,'#d87935',up);
        for(let i=0;i<6;i++)ring([.265*sin(i),-.107,.3*cos(i)],.647+i*.103,.043,'#f9cb69',up);
        for(let i=0;i<3;i++) box([-1.01+i*.432,.147,-1.133],[.683,1.33,.075],'#255445',.061,{rot:[-.533,-.342,.256-i*.206]});
        for(const z of [.279,1.093]) {
            ball([-.965,-.011,z],[.53,.261,.421],rice);
            ball([-.935,.198,z+.016],[.264,.129,.233],'#ffb31b');
        }
        for(const x of [1.061,1.317]){
            disc([x,.015,-.511],.536,.231,'#d58063',{rot:[-1.1,0,-.1]});
            ring([x,.14,-.446],.34,.051,rice,{rot:[-1.1,0,-.1]});
        }
        for(let i=0;i<12;i++)ring([.404+.676*cos(i*1.471),.04,.544+.432*sin(i*3.1)],.068,.032,i%2?jade:'#72bb3c',{...up,steps:18});
        for(let i=0;i<15;i++){
            const x=.064+.47*Math.sin(i*1.64),z=i*.151-1.01;
            const shift=Math.cos(i*1.722)*.052;
            group(t=>[0,0,0,0,0,0,1,1+.864*t,1],()=>{
                let start=[.107+x*.35,.961+shift,.06+z*.13];
                for(let j=1;j<=6;j++){
                    const end=[.086+x*.35+.036*sin(i+j*2.4),.961-j*.182,.06+z*.13+.056*cos(i+j*2.4)];
                    rod(start,end,.028,'#fbcf76');start=end;
                }
            },[0,-.128,0]);
        }
        group(t=>[0,.943*t,0],()=>{
            for(const a of [-1,1]){
                rod([-.163,.975,a*.116],[2.871,1.847,a*.288],.055,wood);
                rod([1.919,1.574,a*.237],[2.922,1.86,a*.291],.077,red);
            }
        });
    }
};
export const habitat={
    view:[-.582,.403,0],size:[5.742,5.05],enter:[.953,.22,0],scale:.737,turn:.25,
    action:['Separate floors','Stack floors'],
    build({box,rod,group,ball,disc}) {
        const stone='#e6dcc2',mint='#95ccba',glass='#254353';
        group(t=>[-.271*t,-.906*t,0,0,-.173*t,0],()=>{
            box([0,-1.531,0],[3.785,.314,3.099],stone,.057);
            box([0,-1.331,0],[3.731,.11,3.061],'#7fb955',.034);
            for(const [x,z] of [[-1.534,1.091],[1.622,1.263]]) {
                disc([x,-.82,z],.045,.924,wood,up);
                ball([x,-.359,z],[.293,.606,.316],jade);
            }
        });
        for(let i=0;i<3;i++){
            const y=-1.269+i*.974,s=i===1?-.357:.271;
            group(t=>[-s*t,(i-1)*.906*t,0,0,(i-1)*t*.173,0],()=>{
                box([s,y+.06,0],[3.073,.126,2.326],milk,.046);
                box([s,y+.53,-.337],[2.859,.896,1.529],i===0?mint:i===1?'#d9814d':milk,.023);
                for(let j=0;j<5;j++){
                    box([s-1.01+j*.499,y+.509,.443],[.439,.667,.046],glass,.016);
                    box([s+1.428,y+.534,-.862+j*.264],[.055,.506,.17],glass,.01);
                }
                for(const a of [-1,1])rod([s+1.317*a,y,.978],[s+1.317*a,y+.961,.978],.044,milk);
                for(let j=0;j<13;j++)rod([s-1.38+j*.219,y+.101,1.049],[s-1.38+j*.219,y+.431,1.049],.015,ink);
                box([s,y+.444,1.049],[2.858,.052,.052],ink,.02);
                box([s,y+.978,0],[3.111,.122,2.34],milk,.033);
            });
        }
    }
};
export const espresso={
    view:[-.5,.244,.018],size:[5.824,5.172],enter:[-.304,.259,-.09],
    action:['Pull a shot','Remove cup'],duration:1800,
    build({box,disc,ring,group,lathe,rod,label}) {
        const shell='#166754',metallic='#d5d4c1',coffee='#54240d';
        box([0,-1.737,0],[3.367,.339,2.458],shell,.132);
        box([0,-1.546,.476],[2.98,.128,1.522],metallic,.073,metal);
        for(let i=-6;i<=6;i++)box([i*.212,-1.471,.559],[.06,.016,1.112],ink,.007);
        box([0,-.126,-.63],[3.229,3.259,1.286],shell,.184);
        box([0,-.492,.034],[2.514,1.76,.063],metallic,.027,metal);
        box([0,1.037,-.069],[3.462,1.422,2.317],shell,.242);
        box([0,1.063,1.052],[3.146,1.002,.133],gold,.112,metal);
        label([-.06,1.804,.656],'C A F F E',1.64,.324,milk,{rot:[-PI/2,0,0]});
        for(const x of [-1.12,1.12]) {
            disc([x,1.031,1.212],.287,.274,ink,{m:2});
            disc([x,1.031,1.39],.2,.095,wood);
        }
        disc([0,1.063,1.129],.465,.089,ink);
        disc([0,1.063,1.182],.389,.053,milk);
        for(let i=0;i<13;i++){
            const a=-1.72+i*.286;
            box([.299*sin(a),1.063+.299*cos(a),1.214],[.022,.085,.012],ink,.004,{rot:[0,0,-a]});
        }
        group(t=>[0,0,0,0,0,1.292-2.306*t],()=>{
            box([0,1.167,1.222],[.036,.351,.016],red,.009);
        },[0,1.063,1.222]);
        lathe([0,.292,.669],[[0,-.411],[.364,-.411],[.448,-.311],[.448,-.224],[.603,-.172],[.625,.07]],metallic,metal);
        rod([0,.046,.807],[-1.513,-.05,1.911],.087,metallic,metal);
        rod([-.736,-.019,1.347],[-1.716,-.077,2.069],.157,wood);
        rod([1.172,.448,.707],[1.695,-.981,.803],.056,metallic,metal);
        group(t=>[-1.019*Math.max(0,1-t*2.6),0,.074*Math.max(0,1-t*2.6)],()=>{
            lathe([0,-1.461,.702],[[0,.013],[.327,.013],[.475,.127],[.581,.748],[.522,.748],[.481,.512],[0,.3]],milk);
            ring([.574,-1.042,.702],.202,.063,milk);
        });
        // Seat the cup before the stream starts. Crema rises as the pump runs.
        group(t=>{
            const fill=Math.max(0,(t-.43)/.57);
            return [-1.019*Math.max(0,1-t*2.6),.264*fill,.074*Math.max(0,1-t*2.6),0,0,0,.8+fill*.2,1,.8+fill*.2];
        },()=>{
            disc([0,-1.057,.702],.494,.037,coffee,up);
            ring([0,-1.033,.702],.397,.042,'#b97236',up);
        },[0,0,.702]);
        group(t=>{
            const flow=.001+Math.max(0,sin(PI*Math.max(0,(t-.4)/.6)));
            return [0,0,0,0,0,0,flow,1,flow];
        },()=>{
            disc([0,-.594,.703],.033,.992,coffee,up);
        },[0,0,.703]);
    }
};
export const wind={
    view:[-.512,.326,-.039],size:[6.152,5.343],enter:[.687,.28,.019],duration:1470,
    action:['Catch wind','Turn back'],
    build({rod,box,disc,plate,group,ball,lathe}) {
        lathe([0,-1.064,0],[[0,-.736],[1.654,-.736],[2.132,-.434],[2.255,-.12],[2.161,.09],[0,.09]],'#bc8b53',{steps:14});
        lathe([0,-1.061,0],[[2.209,-.192],[2.272,.012],[2.064,.182],[1.371,.267],[0,.283]],'#80b837',{steps:14});
        function turbine(x,y,z,r) {
            lathe([x,y,z],[[.119,-y-.816],[.065,0]],milk);
            disc([x,y,z],.157,.383,milk);
            group(t=>[0,0,0,0,0,r*1.871+TAU*t*(2.164-r*.489)],()=>{
                for(let i=0;i<3;i++){
                    const a=i*TAU/3;
                    plate([x,y,z+.221],[[0,0],[.089,.141],[.187*r,r*.516],[.086*r,r],[-.044,r*.396]],.065,milk,{rot:[0,0,a]});
                    plate([x,y,z+.221],[[.051*r,r*.837],[.127*r,r*.834],[.086*r,r]],.078,red,{rot:[0,0,a]});
                }
                disc([x,y,z+.257],.124,.203,blue);
            },[x,y,z]);
        }
        turbine(-.891,1.29,-.29,1.223);
        turbine(.96,.558,.409,.946);
        for(const [x,z] of [[-.416,1.486],[-1.349,.895],[.007,1.169],[1.711,-.248],[-1.234,-1.119]]) {
            rod([x,-.96,z],[x,-.262,z],.046,wood);
            lathe([x,-.576,z],[[0,0],[.231,0],[0,.693]],jade,{steps:8});
        }
        group(t=>[-1.61*t,.17*sin(t*PI),-.17*t],()=>{
            for(let k=0;k<4;k++)ball([.699+.291*k,1.748+.142*sin(k),-1.591],[.38,.266,.375],milk);
        });
    }
};
