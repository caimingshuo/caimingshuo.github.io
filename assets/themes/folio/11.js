import {orbit} from '../objects/stage.js?v=103';
const {PI,sin,cos}=Math;
const tau=PI*2;
const up={axis:'y'},metal={m:1};
const cake='#fff4d7',red='#d32924',gold='#ffbc52';
const ease=(v,target,dt,quiet)=>quiet||Math.abs(v-target)<.002?target:v+(target-v)*(1-Math.exp(-dt/160));

const ramen={
    stillLabel:'Bowl of ramen with an egg, seaweed and chopsticks',
    markup:`<canvas class="model" role="button" tabindex="0" aria-label="Lift or lower noodles. Drag or use the arrow keys to rotate."></canvas>
        <div class="bar"><button type="button">Lift noodles</button><button type="button" aria-pressed="true">Fish cakes</button><button type="button" aria-pressed="false">Chilli oil</button></div>`,
    setup(api){
        const {on,all,model,request,host}=api;
        const buttons=all('button'),state=[0,1,0],value=[.22,1,0];
        function flip(i){
            state[i]=1-state[i];
            if(i)buttons[i].setAttribute('aria-pressed',!!state[i]);
            else buttons[i].textContent=state[i]?'Lower noodles':'Lift noodles';
            request();
        }
        buttons.forEach((b,i)=>on(b,'click',()=>flip(i)));
        const drag=orbit(api,()=>flip(0),{gain:4.2,limit:PI});
        return {
            build(parts){
                const {group,disc,rod,ring,ball,box}=parts;
                model.build(parts);
                // Lacquered serving tray, ceramic inlays and a soup spoon.
                disc([0,-1.94,0],2.62,.15,'#663327',{...up,steps:16});
                ring([0,-1.87,0],2.53,.036,gold,up);
                ring([0,-1.86,0],2.34,.017,red,up);
                for(let i=0;i<36;i++){
                    const a=i*tau/36;
                    box([1.89*sin(a),-.61,1.89*cos(a)],[.143,.14,.033],red,.01,{rot:[-.32,a,PI/4]});
                }
                const spoon='#1e4541';
                ball([-1.55,-.09,-.39],[.362,.13,.51],spoon);
                rod([-1.65,-.1,-.54],[-2.42,.85,-1.12],.126,spoon);
                for(const [x,z,k] of [[.52,1.13,.9],[1.14,.66,1.1]]){
                    group(()=>[x,.11+1.6*value[1]*(1-value[1]),z,0,k,0,...Array(3).fill(.001+value[1])],()=>{
                        disc([0,0,0],.376,.147,cake,up);
                        for(let i=0;i<16;i++)disc([.33*sin(i*PI/8),0,.33*cos(i*PI/8)],.08,.14,cake,up);
                        const p=a=>[.021*a*sin(a),.081,.021*a*cos(a)];
                        for(let i=0;i<49;i++)rod(p(i*.27),p((i+1)*.27),.032,'#fc6081',{steps:3});
                    });
                }
                for(let i=0;i<44;i++){
                    const a=i*2.4,d=.58+1.19*(i*.351%1),r=.052+(i*.197%1)*.07;
                    group(()=>[d*sin(a),.043+value[2]*(1-value[2])*(1+i%5),d*cos(a),0,a,0,...Array(3).fill(.001+value[2])],()=>{
                        ball([0,0,0],[r,.05,r*.74],i%3?red:'#ee5c18',{steps:7});
                    });
                }
            },
            fallback(){host.querySelector('.bar').hidden=true},
            frame(dt,quiet){
                value.forEach((v,i)=>value[i]=ease(v,state[i],dt,quiet));
                return {t:value[0],view:[-.24+drag.yaw,.63+.17*value[2]-.24*value[0],-.048],size:[5.96,5.55],run:value.some((v,i)=>v!==state[i])};
            }
        };
    }
};

const watch={
    stillLabel:'Gold mechanical watch with a midnight dial',
    markup:`<canvas class="model" tabindex="0" role="button" aria-label="Open or close the watch. Drag or use arrow keys to turn it."></canvas>
        <div class="movement"><button type="button">Assemble</button>
        <label>Case <input type="range" min="0" max="100" value="100" aria-label="Separate the watch layers"> Dial</label>
        <button type="button">Wind crown</button></div>`,
    setup(api){
        const {q,all,request,on,host,canvas}=api;
        const [stack,wind]=all('button'),slider=q('input');
        let open=1,target=1,turn=0,goal=0;
        function set(v){
            target=v;slider.value=Math.round(v*100);
            stack.textContent=target>.5?'Assemble':'Disassemble';request();
        }
        const drag=orbit(api,()=>set(target>.5?0:1),{limit:1.5,gain:3});
        on(stack,'click',()=>set(target>.5?0:1));on(slider,'input',()=>set(slider.value/100));
        on(wind,'click',()=>{goal+=1;request()});
        const brass='#cf8952',steel='#bcc3c7',ruby='#b72432',ink='#261824';
        function layer(n,a=0){
            const tight=canvas.clientWidth<540;
            return [n*open*(tight?2.22:3.12),n*open*(tight?.83:.12),n*.48*open,0,0,a];
        }
        return {
            build({group,box,disc,ring,label}){
                group(()=>layer(-1),()=>{
                    disc([0,0,-.41],1.66,.22,brass,metal);
                    disc([0,0,-.294],1.52,.04,ink);
                    ring([0,0,-.19],1.534,.131,gold,metal);
                    ring([0,0,-.24],1.29,.016,steel,metal);
                    for(let i=0;i<6;i++){
                        const a=i*PI/3;
                        disc([1.325*cos(a),1.325*sin(a),-.179],.087,.063,steel,metal);
                        box([1.325*cos(a),1.325*sin(a),-.142],[.113,.018,.01],ink,.004,{rot:[0,0,a]});
                    }
                    for(const x of [-.78,.78])for(const y of [-1,1])
                        box([x,1.55*y,-.31],[.21,.725,.324],gold,.066,metal);
                    label([0,.04,-.247],'C A I',1.26,.436,gold);
                    label([0,-.38,-.247],'AUTOMATIC',1.03,.139,steel);
                });
                group(()=>layer(0),()=>{
                    disc([0,0,-.097],1.437,.135,'#483740',metal);
                    ring([0,0,-.015],1.419,.066,steel,metal);
                    disc([1.67,0,0],.217,.49,brass,{axis:'x',m:2});
                });
                for(const [x,y,r,n,s] of [[-.6,.52,.629,28,1],[.464,.648,.387,18,-1],[.48,-.339,.58,26,1],[-.587,-.665,.456,20,-1]]){
                    group(()=>layer(0,s*turn*tau*14/n),()=>{
                        ring([x,y,.052],r-.077,.071,gold,metal);
                        for(let j=0;j<n;j++){
                            const a=j*tau/n;
                            box([x+r*cos(a),y+r*sin(a),.052],[.137,.068,.106],gold,.011,{...metal,rot:[0,0,a]});
                        }
                        for(let j=0;j<3;j++)box([x,y,.051],[.071,r*1.78,.076],brass,.02,{...metal,rot:[0,0,j*PI/3]});
                        disc([x,y,.084],.143,.185,steel,metal);
                        disc([x,y,.185],.064,.042,ruby);
                    },[x,y,0]);
                }
                group(()=>layer(1),()=>{
                    disc([0,0,.319],1.603,.132,brass,metal);
                    disc([0,0,.403],1.494,.053,'#4a0e23');
                    ring([0,0,.436],1.534,.074,gold,metal);
                    ring([0,0,.442],1.129,.012,brass,metal);
                    for(let i=0;i<60;i++){
                        const a=i*tau/60;
                        box([1.322*sin(a),1.322*cos(a),.449],[i%5?.022:.057,i%5?.08:.231,.028],i%5?cake:gold,.006,{rot:[0,0,-a]});
                    }
                    label([0,.667,.448],'C A I',.541,.247,cake);
                    ring([0,-.631,.449],.337,.016,gold,metal);
                    for(let i=0;i<12;i++){
                        const a=i*tau/12;
                        disc([.271*sin(a),-.631+.271*cos(a),.456],.02,.021,cake);
                    }
                    disc([0,0,.623],.096,.12,gold,metal);
                });
                for(const [l,w,a,z,c,s] of [[.92,.092,1,.492,cake,.13],[1.29,.063,-1.15,.55,gold,PI/2],[1.42,.023,-3.43,.61,'#f5664f',tau*1.72]]){
                    group(()=>layer(1,a-turn*s),()=>box([0,l*.389,z],[w,l,.034],c,.012));
                }
                group(()=>layer(1,-turn*tau*3.18),()=>box([0,-.52,.472],[.023,.29,.022],cake,.008),[0,-.631,0]);
            },
            fallback(){host.querySelector('.movement').hidden=true},
            frame(dt,quiet){
                open=ease(open,target,dt,quiet);turn=ease(turn,goal,dt*.37,quiet);
                return {view:[-.37+drag.yaw,.245,-.111],size:[3.9+open*5.38,4.35],run:open!==target||turn!==goal};
            }
        }
    }
};
export function mount(host,spec,start){
    const scene={'obj-ramen':ramen,'obj-watch':watch}[spec.id];
    start(scene?{scene}:{});
}
