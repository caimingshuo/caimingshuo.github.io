import {orbit} from './stage.js?v=103';

export const stillLabel='Architectural model of a three-storey house';
export const markup=`
    <canvas class="model" role="button" aria-label="Assemble or separate the house. Drag or use arrow keys to orbit." tabindex="0"></canvas>
    <canvas class="leader" aria-hidden="true"></canvas>
    <div class="level-picker">
        <button type="button" aria-pressed="false"><b>03</b> Terrace</button>
        <button type="button" aria-pressed="false"><b>02</b> Studio</button>
        <button type="button" aria-pressed="false"><b>01</b> Garden</button>
    </div>
    <div class="plan">
        <svg aria-hidden="true" viewBox="-6 -10 152 110" stroke="currentColor" fill="none">
            <path stroke-width=".45" d="M0 -8V95M140 -8V95M-5 -5H145M-5 93H145M-6 0H145M-6 88H145M103 0V88M-3 -2L3 -8M137 -2L143 -8M-3 96L3 90M137 96L143 90"/>
            <path stroke-width="1.5" d="M0 0H140V70H103V87H0ZM103 87H140V70M2 71H103M2 74H103M104 23H136M104 18H136M104 13H136M104 8H136"/>
            <g><path d="M4 4H88V46H4ZM12 4V46M22 4V46M32 4V46M42 4V46M52 4V46M62 4V46M72 4V46M82 4V46"/><circle cx="115" cy="57" r="9"/><circle cx="127" cy="39" r="6"/></g>
            <g><path stroke-width="2" d="M44 0V46H4M103 48H83M63 48H44M4 61H103M29 61V71M50 61V71"/><path d="M46 46Q46 32 61 32V46M50 8H90V26H50ZM8 6H40V18H8Z"/></g>
            <g><path d="M15 6H128V54H15ZM17 50H127M30 6V50M95 6V50M80 50V37Q93 37 93 50"/><circle cx="17" cy="71" r="9"/><circle cx="116" cy="68" r="7"/><circle cx="129" cy="77" r="8"/></g>
        </svg>
        <button type="button" class="assemble">Assemble</button><label>Cutaway <input type="range" min="0" max="100" value="88" aria-label="Cut away walls and roofs"></label>
    </div>
`;

export function setup(api){
    const {q,all,on,request,createLayer,canvas,host}=api;
    const toggle=q('.assemble'),buttons=all('.level-picker button').reverse(),plans=all('.plan g').reverse();
    const lines=createLayer('.leader');
    let selected=-1,expanded=true,gap=1,still=false;
    const emphasis=[0,0,0],slider=q('input');
    let cut=.88;
    on(slider,'input',request);
    function update(){
        buttons.forEach((b,i)=>{
            b.setAttribute('aria-pressed',String(selected===i));
            plans[i].style.display=(selected<0?1:selected)===i?'':'none';
        });
        toggle.textContent=still?'All floors':expanded?'Assemble':'Separate';
        request();
    }
    function stack(){
        expanded=!expanded;selected=-1;
        update();
    }
    const drag=orbit(api,stack,{limit:Math.PI,gain:4.8});
    buttons.forEach((b,i)=>on(b,'click',()=>{
        selected=selected===i?-1:i;expanded=true;
        update();
    }));
    on(toggle,'click',stack);
    update();
    // The projected leaders use the same offsets as each floor, even while
    // the viewer rotates the house or slides a storey out for inspection.
    function position(floor){
        const level=floor-1,focus=emphasis[floor];
        const spread=host.clientWidth>650?1.77:1.18;
        const fade=1-.54*(Math.max(...emphasis)-focus);
        return [level*spread*gap,level*(1.08+.38*gap)-.47,focus*.85,0,0,0,fade,fade,fade];
    }
    function build({group,box,rod,ball,disc}){
        const oak='#c27a42',white='#fffaeb',ink='#263f4d',teal='#4d9280',sun='#ffb94f',up={axis:'y'};
        function tree(x,y,z,s){
            rod([x,y,z],[x,y+s*.95,z],.046*s,oak);
            for(const [dx,dy,dz,r,color] of [[.1,.89,.06,.31,'#609845'],[-.13,.77,-.09,.27,'#89b954'],[0,1.11,0,.21,'#95c15e']]){
                ball([x+s*dx,y+s*dy,z+s*dz],[r*s,r*s*1.35,r*s],color);
            }
        }
        for(let n=0;n<3;n++)group(()=>position(n),()=>{
            box([0,0,0],[4.55,.16,2.8],white,.03);
            box([0,.09,0],[4.44,.045,2.71],n===0?'#95b756':oak,.02);
            if(n===0){
                box([0,-.19,0],[4.67,.235,2.93],'#e1d1ae',.03);
                tree(-1.85,.13,.93,1.19);tree(1.81,.14,1.08,.79);tree(1.35,.12,1.13,.58);
                for(let i=0;i<4;i++)box([.002,.13,.58+i*.22],[.89,.06,.172],'#eceadb',.016);
            }
            if(n<=1){
                const ox=n?-.18:.11;
                const color=n?'#be502b':teal;
                box([ox,.59,-1.102],[3.91,.93,.108],color,.012);
                for(let i=0;i<6;i++){
                    box([ox-1.55+i*.615,.603,-1.035],[.515,.628,.041],ink,.01);
                    box([ox-1.55+i*.615,.603,-1.002],[.464,.591,.042],'#bdd8db',.01);
                }
                for(const side of [-1,1]){
                    box([ox+1.906*side,.546,-.244],[.095,.832,1.73],color,.012);
                    rod([2.074*side,.112,1.026],[2.074*side,1.019,1.026],.041,white);
                }
                // Miniature studio and reading room behind the glazed frontage.
                box([ox-.57,.44,-.531],[.079,.68,1.12],white,.014);
                box([ox+.57,.133,-.13],[1.61,.03,1.12],n?'#236577':'#eb743f',.018);
                box([ox+.69,.39,-.29],[1.26,.104,.582],white,.02);
                for(let i=0;i<3;i++){
                    const x=ox+.242+i*.44;
                    disc([x,.26,.202],.143,.231,n?sun:teal,up);
                    if(n)box([x,.621,-.348],[.354,.259,.052],ink,.027);
                }
                box([ox-1.217,.239,-.343],[.986,.251,.592],sun,.077);
                box([ox-1.217,.407,-.636],[.986,.432,.162],sun,.077);
                tree(ox+1.56,.131,-.617,.572);
                group(()=>{
                    const [x,y,z,a,b,c,k]=position(n);
                    return [x,y,z,a,b,c,k,k*(1-.96*cut),k];
                },()=>{
                    box([ox,1.019,-.199],[4.071,.117,2.272],white,.02);
                    for(let i=0;i<7;i++){
                        const x=ox-1.524+.507*i;
                        box([x,.554,.608],[.488,.74,.052],ink,.012);
                        box([x,.55,.635],[.401,.652,.015],i===3?sun:'#55859a',.005);
                    }
                });
                if(n===1){
                    for(let j=0;j<=24;j++)rod([-2.094+j*.174,.117,1.17],[-2.094+j*.174,.524,1.17],.014,ink);
                    box([0,.527,1.17],[4.3,.055,.047],ink,.012);
                    for(let i=0;i<8;i++)box([-1.876+i*.125,.55,.763],[.05,.88,.148],'#edbf79',.008);
                }
            } else {
                // Open roof garden with a timber pergola and a reading table.
                for(const x of [-1.999,.354])for(const z of [-1.063,.48])
                    box([x,.601,z],[.091,1,.091],white,.012);
                for(const z of [-1.064,.479])box([-.823,1.035,z],[2.44,.121,.128],white,.015);
                for(let j=0;j<13;j++)box([-2.064+j*.208,1.13,-.304],[.107,.082,2.016],'#e5ab64',.01);
                box([-.812,.359,-.223],[1.74,.07,.624],white,.017);
                for(const x of [-1.497,-.135])for(const z of [-.444,-.038])rod([x,.107,z],[x,.341,z],.025,ink);
                for(const x of [-1.379,-.64,-.206]){
                    disc([x,.231,.452],.152,.218,sun,up);
                    disc([x,.363,.452],.17,.061,teal,up);
                }
                box([1.526,.222,-.375],[.928,.27,1.5],white,.02);
                tree(1.55,.33,-.59,1.093);tree(1.31,.344,.014,.62);
                for(const a of [-1,1])box([0,.195,1.29*a],[4.516,.192,.104],white,.02);
                for(const a of [-1,1])box([a*2.203,.195,.013],[.129,.192,2.595],white,.02);
            }
        });
    }
    function draw(point){
        const {ctx:c,w,h}=lines;
        if(!w||!h)return;
        c.clearRect(0,0,w,h);
        c.strokeStyle='#2451b32a';c.lineWidth=.8;
        c.beginPath();
        for(const dir of [-1,1]){
            for(let i=-12;i<=12;i++){
                const x=w*.5+i*w*.075;
                c.moveTo(x,h*.55);c.lineTo(x+dir*h,h*1.05);
            }
        }
        c.stroke();
        c.strokeStyle='#2351b3ac';c.beginPath();
        for(let n=0;n<w;n+=8){c.moveTo(n,0);c.lineTo(n,n%40===0?12:5);}
        for(let n=0;n<h;n+=8){c.moveTo(0,n);c.lineTo(n%40===0?12:5,n);}
        c.stroke();
        if(w<=800)return;
        const origin=host.getBoundingClientRect();
        for(let n=0;n<3;n++){
            const [x,y,z]=position(n);
            const [sx,sy]=point?point(x+1.81,y+.276,z+.24):[.53*w,(.68-n*.18)*h];
            const X=sx+(point?canvas.offsetLeft:0),Y=sy+(point?canvas.offsetTop:0);
            const b=buttons[n].getBoundingClientRect();
            const end=b.left-origin.left,ey=b.top+b.height/2-origin.top;
            c.strokeStyle=c.fillStyle=n===selected?'#dd4827':'#2259af';
            c.lineWidth=n===selected?2:1.15;
            c.beginPath();c.arc(X,Y,3.25,0,Math.PI*2);c.fill();
            c.beginPath();c.moveTo(X,Y);c.lineTo((X+end)*.5,ey);c.lineTo(end,ey);c.stroke();
        }
    }
    return {
        build,project:draw,
        fallback(){still=true;slider.parentElement.hidden=true;update()},
        frame(dt,quiet){
            let moving=false;
            function smooth(v,d){
                if(quiet||Math.abs(v-d)<.002)return d;
                moving=true;return v+(d-v)*(1-Math.exp(-dt*.0065));
            }
            cut=smooth(cut,+slider.value/100);
            gap=smooth(gap,expanded?1:0);
            for(let n=0;n<3;n++)emphasis[n]=smooth(emphasis[n],selected===n?1:0);
            if(still)draw(null);
            return {run:moving,view:[-.46+drag.yaw,.326+.347*cut,0],size:[5.58+gap*2.13,4.82],t:gap};
        }
    };
}
