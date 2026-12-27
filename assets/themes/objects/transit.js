// Machines in motion. Model Y is up, Z points toward the viewer.
const ink='#1c283b',silver='#bdc8cc',orange='#fa511c',cream='#f6f1dc',yellow='#ffc21d';
const {PI,sin,cos}=Math, TAU=2*PI;
const side={axis:'x'},up={axis:'y'},metal={m:1};
export const beacon={
    view:[-.41,.218,-.071],size:[6.63,4.67],scale:.89,turn:.27,enter:[.98,-.21,.09],
    action:['Raise scope','Lower scope'],
    build({box,disc,group,lathe,ring,rod,ball,label}) {
        ball([-.21,-.16,0],[2.224,1.134,1.07],yellow,{steps:40});
        box([-.24,.807,0],[1.128,.796,.94],'#f69617',.186);
        box([-.24,1.191,0],[1.16,.161,.962],ink,.065);
        disc([-.275,1.316,0],.251,.115,silver,{...up,m:1});
        group(t=>[0,.8*t,0,0,.84*t,0],()=>{
            disc([-.275,1.016,0],.148,1.509,silver,{...up,m:1});
            disc([-.4,1.783,0],.193,.661,orange,side);
            disc([-.762,1.783,0],.15,.114,ink,side);
        },[-.275,0,0]);
        for(const sign of [-1,1])for(const x of [-1.18,-.132,.916]){
            const z=sign*(1.012-.106*(x+.195)**2);
            disc([x,-.133,z],.406,.23,ink);
            disc([x,-.133,z+.114*sign],.315,.086,'#136791',{m:3});
            ring([x,-.133,z+.136*sign],.343,.054,silver,metal);
            for(let k=0;k<8;k++)disc([x+.39*cos(k*PI/4),-.133+.39*sin(k*PI/4),z+.126*sign],.021,.04,cream);
        }
        label([-.237,.907,.483],'MC-01',.74,.24,ink);
        disc([2.02,-.172,0],.29,.868,orange,side);
        box([2.04,-.164,0],[.463,1.764,.165],orange,.069,{rot:[0,0,.167]});
        group(t=>[0,0,0,t*TAU*2.5,0,0],()=>{
            for(let k=0;k<3;k++){
                const a=k*TAU/3;
                box([2.52,-.161+.313*cos(a),.313*sin(a)],[.134,.677,.28],yellow,.066,{rot:[a,.45,0]});
            }
            disc([2.56,-.161,0],.165,.28,silver,{...side,m:1});
        },[2.56,-.161,0]);
        for(const a of [-1,1])rod([a*.824,-.831,.02],[a*1.1,-1.286,.01],.092,ink);
        rod([-1.49,-1.289,0],[1.427,-1.289,0],.09,silver,metal);
    }
};
export const jet={
    view:[-.72,.48,-.182],size:[6.74,4.49],enter:[-.18,.19,.58],duration:1580,
    action:['Barrel roll','Roll back'],
    build({box,disc,lathe,group,plate,ball,label}) {
        const sky='#2162be',red='#f1412c',shell='#e8edf2',along={rot:[Math.PI/2,0,0]};
        group(t=>[0,.27*sin(PI*t),0,0,0,t*(TAU+.36)],()=>{
            lathe([0,0,0],[[.02,-2.68],[.251,-2.652],[.294,-2.52],[.406,-.628],[.419,.697],[.342,1.588],[.151,2.392],[.014,2.781]],shell,along);
            lathe([0,0,0],[[.161,2.381],[.023,2.776],[0,2.812]],red,along);
            disc([0,0,-2.629],.223,.299,ink,{m:2});
            ball([0,.327,.789],[.28,.354,.89],'#18314b',{m:1});
            ball([0,.479,.65],[.291,.131,.078],shell);
            for(const s of [-1,1]){
                plate([0,0,0],[[0,-.873],[s*2.913,1.054],[s*2.877,1.518],[0,.161]],.133,sky,{rot:[-PI/2,0,0]});
                plate([0,.012,0],[[s*1.526,.086],[s*2.175,.512],[s*2.175,1.2],[s*1.526,.895]],.151,shell,{rot:[-PI/2,0,0]});
                plate([0,.015,0],[[s*2.175,.512],[s*2.469,.704],[s*2.469,1.341],[s*2.175,1.2]],.162,red,{rot:[-PI/2,0,0]});
                plate([0,.09,0],[[0,1.245],[s*1.101,2.295],[s*1.11,2.601],[0,2.215]],.088,red,{rot:[-PI/2,0,0]});
                disc([s*.544,-.117,-.483],.251,1.78,red);
                disc([s*.544,-.117,.424],.202,.149,ink);
                disc([s*.544,-.117,.507],.071,.128,silver,metal);
                disc([s*2.84,.024,-1.221],.085,.881,red);
            }
            plate([0,.03,-1.57],[[-.42,.065],[.597,1.263],[.902,1.253],[.845,.083]],.14,sky,{rot:[0,-PI/2,0]});
            label([.08,.657,-2.036],'7',.251,.463,cream,{rot:[0,PI/2,0]});
        });
    }
};
export const orbiter={
    view:[-.47,.262,.231],size:[6.95,4.224],duration:1260,turn:.335,enter:[-.33,-.08,-.68],
    action:['Fold arrays','Deploy arrays'],
    build({box,disc,ring,lathe,ball,group,rod,label}) {
        const gold='#efad46',blue='#2256cf',plate='#6a9cfc';
        box([0,0,0],[1.583,1.573,1.811],gold,.091,{m:1});
        for(const s of [-1,1]){
            box([0,0,s*.886],[1.664,1.671,.158],silver,.064,{m:1});
            for(let i=0;i<3;i++)box([s*.807,-.48+i*.485,0],[.072,.057,1.716],ink,.021);
            rod([0,0,0],[s*1.772,0,0],.119,silver,metal);
            group(t=>[0,0,0,0,1.421*t*s,0],()=>{
                box([2.205*s,0,0],[1.872,1.404,.136],silver,.05,{m:1});
                for(let i=0;i<6;i++)for(let j=0;j<4;j++){
                    const x=(1.484+.291*i)*s,y=-.49+j*.327;
                    box([x,y,.012],[.266,.302,.17],(i+j)%3===0?blue:'#183ea8',.016);
                    box([x,y,.105],[.017,.3,.009],plate,.004);
                }
            },[s*1.28,0,0]);
        }
        // Receiver bowl with concentric stepped rim.
        lathe([0,0,.971],[[0,0],[.316,.028],[.648,.188],[.792,.392],[.8,.467],[.651,.291],[.368,.146],[0,.104]],cream,{rot:[PI/2,0,0]});
        for(let i=0;i<3;i++)rod([.618*sin(i*TAU/3),.618*cos(i*TAU/3),1.26],[0,0,1.876],.024,silver);
        disc([0,0,1.87],.12,.27,gold);
        rod([0,.628,0],[.092,1.697,.111],.041,silver,metal);
        ball([.092,1.723,.11],.093,orange);
        disc([0,-.892,0],.552,.29,silver,up);
        lathe([0,-1.038,0],[[.394,-.475],[.179,-.13],[.181,0]],ink,{m:1});
        label([0,.798,.175],'01',.72,.566,ink,{rot:[-PI/2,0,0]});
    }
};
export const circuit={
    view:[-.782,.49,-.038],size:[6.64,4.322],turn:.17,scale:.82,enter:[-.431,-.178,.091],
    action:['Pit stop','Fit wheels'],
    build({box,ball,rod,disc,ring,group,label}) {
        const red='#f52229',carbon='#20242d';
        box([0,-.398,.011],[1.812,.159,4.438],carbon,.067);
        box([0,-.105,-.465],[1.674,.556,2.49],red,.2);
        ball([0,.143,-.985],[.502,.563,1.23],red);
        ball([0,.23,.1],[.477,.267,.73],carbon);
        ball([0,.377,.051],.291,yellow);
        box([0,.419,.278],[.474,.143,.135],ink,.063);
        box([0,-.042,1.448],[.598,.443,2.371],red,.165);
        box([0,-.302,2.474],[2.657,.163,.673],ink,.072);
        box([0,-.172,2.297],[2.296,.09,.311],red,.041);
        box([0,.748,-2.12],[2.341,.163,.622],red,.059);
        label([0,.838,-2.119],'R A C I N G',1.994,.381,cream,{rot:[-PI/2,0,0]});
        label([0,.182,1.502],'17',.454,.735,cream,{rot:[-PI/2,0,0]});
        for(const s of [-1,1]){
            box([s*1.245,-.24,2.465],[.093,.46,.823],red,.031);
            box([s*1.103,.582,-2.157],[.102,.789,.786],carbon,.032);
            box([s*.477,.257,-2.087],[.091,.967,.309],carbon,.034);
            label([s*.84,-.068,-.428],'M C',1.147,.34,cream,{rot:[0,s*PI/2,0]});
            for(const z of [1.573,-1.571]){
                const r=z>0?.557:.634;
                const x=1.044*s;
                for(const q of [-1,1])rod([0,-.024,z+q*.529],[x,-.1,z],.057,carbon);
                group(t=>[s*1.178*t,.064*t,0,t*TAU,0,0],()=>{
                    disc([x,-.105,z],r,.526,'#222225',{...side,bevel:.076});
                    ring([x+.251*s,-.105,z],r*.854,.017,yellow,side);
                    disc([x+.28*s,-.105,z],r*.642,.134,carbon,{...side,m:2});
                    disc([x+.351*s,-.105,z],.127,.057,red,side);
                },[x,-.105,z]);
            }
        }
    }
};
export const harbour={
    view:[-.464,.298,-.028],size:[6.756,4.017],scale:.872,turn:.104,enter:[.696,-.1,-.087],
    action:['Unload','Load ship'],
    build({box,disc,plate,group,rod,label}) {
        const hull='#173c65';
        function deck(h,d,color,inset){
            const a=2.64-inset,b=.909-inset;
            plate([0,h,0],[[-a,-b],[-a+.199,-b],[a-.712,-b],[a,0],[a-.712,b],[-a+.286,b],[-a,b-.211]],d,color,{rot:[-Math.PI/2,0,0]});
        }
        deck(-.888,.406,orange,.11);
        deck(-.437,.644,hull,0);
        deck(-.121,.071,silver,.035);
        label([-1.277,-.436,.914],'PACIFIC',1.751,.34,cream);
        box([-1.99,.503,0],[.663,1.289,1.359],cream,.059);
        box([-1.99,1.081,0],[.801,.351,1.596],cream,.023);
        for(let i=0;i<4;i++)box([-2.26+i*.18,1.092,.797],[.142,.139,.025],hull,.008);
        for(let i=0;i<3;i++)box([-2.174+i*.19,.464,.681],[.092,.436,.027],ink,.007);
        disc([-2.196,1.418,-.259],.168,.441,orange,up);
        disc([-2.196,1.649,-.259],.174,.09,ink,up);
        rod([-1.742,1.045,.286],[-1.742,1.798,.286],.025,silver);
        for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<(i===1?3:2);k++) {
            const x=-1.012+i*1.073,z=-.551+j*.544,y=.161+k*.508;
            group(t=>[t*t*(i-1)*.379,Math.min(1,t*(1+.29*k))*(k+1)*.464,t*t*(j-1)*.362],()=>{
                box([x,y,z],[1.034,.465,.496],[orange,'#00a591',yellow,'#3372ec','#f7e7bd'][(i+2*j+k)%5],.018);
                if(j===2)for(let u=0;u<10;u++)box([x-.439+.097*u,y,z+.246],[.026,.396,.024],ink,.01);
            });
        }
        disc([1.949,.052,0],.129,.35,hull,up);
    }
};
