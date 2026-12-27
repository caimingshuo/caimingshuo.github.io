// Five articulated tabletop objects.
const {PI,cos,sin}=Math,TAU=2*PI;
const red='#ed492c',brass='#d8a351',gold='#e9c875',silver='#abb8c5',ink='#22242b';
const blue='#1958d2',jade='#198f74',cream='#f7e9c8',yellow='#fbc738';
const up={axis:'y'},metal={m:1},side={axis:'x'};
export const observatory={
    view:[-.78,.14,-.021],size:[5.5,5.098],turn:.174,enter:[-.4,.47,.026],
    action:['Aim higher','Lower tube'],
    build({box,rod,disc,ring,group,lathe,ball}){
        const wood='#af5c33';
        for(let k=0;k<3;k++){
            const a=k*TAU/3,x=1.541*cos(a),z=1.541*sin(a);
            rod([.173*x,.056,.173*z],[x,-1.972,z],.093,wood);
            rod([.482*x,-.697,.482*z],[0,-.549,0],.033,brass);
            rod([x,-1.972,z],[x*.938,-1.83,.938*z],.122,brass,metal);
        }
        disc([0,.112,0],.516,.218,ink,up);
        disc([0,.296,0],.239,.147,brass,{...up,m:1});
        box([0,.517,0],[.257,.481,.354],brass,.03,metal);
        disc([0,.673,0],.257,1.091,brass,{...side,m:1});
        group(t=>[0,0,0,-.282-.405*t,0,0],()=>{
            disc([0,.681,0],.416,2.556,'#194666');
            for(const z of [-1.218,-.405,.405,1.214])disc([0,.681,z],.465,.182,brass,metal);
            disc([0,.681,1.391],.56,.293,brass,metal);
            disc([0,.681,1.546],.487,.07,ink);
            disc([0,.681,1.591],.407,.036,'#407bd4',{m:3});
            disc([0,.681,-1.596],.217,.824,gold,metal);
            disc([0,.681,-2.05],.27,.235,ink,{m:2});
            for(const z of [-.391,.391])rod([0,.93,z],[0,1.278,z],.052,brass);
            disc([0,1.327,0],.123,1.324,brass,metal);
            disc([0,1.327,.666],.144,.17,ink);
        },[0,.681,0]);
    }
};
export const lamp={
    view:[-.336,.247,-.044],size:[5.247,5.409],scale:.913,turn:.31,enter:[.23,-.36,-.14],
    action:['Tilt shade','Tilt back'],
    build({box,disc,rod,lathe,group,ball,ring}) {
        const enamel='#0e8562',cord='#37363c';
        lathe([-.193,-2.087,0],[[0,-.076],[.931,-.076],[.969,.031],[.933,.138],[.599,.316],[.21,.349],[0,.349]],enamel);
        disc([-.201,-1.66,0],.205,.285,brass,{...up,m:1});
        disc([.382,-1.777,.123],.096,.195,red,up);
        for(const a of [-1,1]){
            const z=a*.155;
            rod([-.206,-1.554,z],[-1.254,.385,z],.065,ink);
            rod([-.015,-1.457,z],[-1.055,.496,z],.065,enamel);
            rod([-1.254,.385,z],[.75,1.681,z],.068,enamel);
            rod([-1.21,.612,z],[.747,1.863,z],.059,ink);
        }
        for(const [x,y] of [[-.152,-1.501],[-1.166,.489],[.742,1.744]]){
            disc([x,y,0],.211,.511,enamel);
            disc([x,y,0],.107,.588,brass,metal);
        }
        for(let i=0;i<12;i++)disc([-1.017+i*.061,.022-i*.107,.26],.089,.064,silver,{rot:[-PI/2,.0,.522],m:1});
        group(t=>[0,0,0,-.302-.565*t,0,.77-.36*t],()=>{
            disc([.751,1.401,0],.233,.711,enamel,up);
            lathe([.751,1.111,0],[[.902,-.841],[.921,-.778],[.404,-.035],[.301,.01],[0,.01]],enamel);
            lathe([.751,1.111,0],[[.899,-.832],[.271,-.075],[0,-.075]],'#ffefb3',{m:4});
            ring([.751,.284,0],.894,.036,brass,{...up,m:1});
            ball([.751,.342,0],.343,'#fff0a4',{m:4});
        },[.742,1.744,0]);
    }
};
export const watch={
    view:[-.461,.226,-.409],size:[4.415,5.754],enter:[.334,-.513,-.32],duration:1460,
    action:['Wind watch','Rewind'],
    build({box,disc,ring,group,label}) {
        const face='#11344f',leather='#713621';
        for(const a of [-1,1]){
            box([0,a*1.996,-.103],[1.478,1.552,.382],leather,.127);
            for(const x of [-.632,.632]){
                box([x,a*1.351,-.089],[.223,.941,.428],gold,.071,metal);
                for(let k=0;k<7;k++)box([x,a*(1.891+.114*k),.098],[.033,.076,.018],cream,.01);
            }
        }
        disc([0,0,0],1.661,.678,brass,metal);
        disc([0,0,.303],1.673,.281,gold,{m:2});
        disc([0,0,.471],1.521,.146,face);
        ring([0,0,.554],1.531,.054,brass,metal);
        for(let i=0;i<60;i++){
            const a=i*PI/30;
            box([1.366*sin(a),1.366*cos(a),.559],[i%5?.021:.069,i%5?.095:.219,.036],i%5?cream:gold,.007,{rot:[0,0,-a]});
        }
        label([0,.618,.559],'C A I',.651,.33,cream);
        label([0,.335,.559],'AUTOMATIC',.843,.124,cream);
        disc([0,-.697,.559],.411,.044,brass,metal);
        disc([0,-.697,.59],.345,.034,ink);
        for(let j=0;j<12;j++){
            const a=j*PI/6;
            box([.296*sin(a),-.697+.296*cos(a),.611],[.019,.057,.01],gold,.004,{rot:[0,0,-a]});
        }
        group(t=>[0,0,0,0,0,1.12-t*TAU*4],()=>{
            box([0,-.602,.627],[.017,.318,.017],cream,.004);
        },[0,-.697,0]);
        disc([1.738,0,0],.246,.287,brass,{...side,m:2});
        function hand(length,w,z,c,phase,speed){
            group(t=>[0,0,0,0,0,phase-speed*t],()=>{
                box([0,length*.386,z],[w,length,.041],c,.022);
            });
        }
        hand(.91,.109,.646,cream,.884,PI/2);
        hand(1.225,.086,.698,gold,-1.064,TAU*3);
        hand(1.435,.029,.757,red,3.89,TAU*5.5);
        disc([0,0,.771],.124,.123,gold,metal);
    }
};
export const mobile={
    view:[-.351,.169,.07],size:[5.931,5.25],enter:[1.314,.027,.05],duration:1410,
    action:['Swing mobile','Swing back'],
    build({box,rod,ball,group,disc,ring}) {
        const wire=(a,b)=>rod(a,b,.028,ink);
        wire([0,2.446,0],[0,1.575,0]);
        ring([0,1.669,0],.126,.037,ink);
        group(t=>[0,0,0,0,t*1.089+.31*sin(PI*t),0],()=>{
            wire([-1.739,1.081,0],[1.82,2.032,0]);
            ball([.003,1.544,0],.087,ink);
            wire([1.82,2.032,0],[1.82,.96,0]);
            ball([1.82,.866,0],.512,red);
            wire([-1.739,1.081,0],[-1.739,.242,0]);
            ball([-1.739,.037,0],[.862,.61,.089],blue,{rot:[0,.182,-.544]});
        });
        wire([0,1.571,0],[0,.159,0]);
        group(t=>[0,0,0,0,-1.924*t+.37*sin(PI*t),0],()=>{
            wire([-1.795,.621,.662],[1.866,-.38,-.659]);
            ball([0,.132,0],.127,brass);
            wire([-1.795,.621,.662],[-1.795,-1.317,.662]);
            ball([-1.795,-1.609,.662],[.663,.569,.114],yellow,{rot:[0,.311,.292]});
            wire([1.866,-.38,-.659],[1.866,-1.713,-.659]);
            box([1.866,-1.377,-.659],[1.136,1.121,.135],ink,.168,{rot:[0,.349,.667]});
        });
        wire([0,.171,0],[0,-1.394,0]);
        group(t=>[0,0,0,0,3.41*t-.41*sin(PI*t),0],()=>{
            ring([0,-1.334,0],.612,.105,jade);
            ball([0,-1.474,0],.207,red);
        });
    }
};
export const puzzle={
    view:[-.612,.511,-.026],size:[5.124,5.017],scale:.861,enter:[-.94,.401,.386],turn:.348,duration:1370,
    action:['Interlock','Undo turn'],
    build({box,group,disc,ring}) {
        const colors=['#6448bd','#1977e5','#ffb72d','#ff5b37','#0aaf8b','#fec4db'];
        for(let j=-1;j<2;j++){
            group(t=>[0,j*.642*sin(t*PI),0,0,j*t*PI/2,0],()=>{
                for(let i=-1;i<2;i++)for(let k=-1;k<2;k++) {
                    const color=colors[((j+1)*2+k+(i+1)*3+7)%6];
                    box([i*1.045,j*1.045,k*1.045],[1.006,1.006,1.006],color,.181,{bevel:.161});
                    if(k===1) {
                        const p=[i*1.045,j*1.045,1.553];
                        if((i+j)%2)disc(p,.218,.062,cream);
                        else ring(p,.23,.042,cream);
                    }
                    if(i===1)box([1.547,j*1.045,k*1.045],[.057,.42,.112],cream,.026,{rot:[.68,0,0]});
                }
            });
        }
    }
};
