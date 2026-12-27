// A pocket camera built from the sensor out. Each fastener moves with its plate.
window.HomepageAssembly = function(host) {
    const cream='#f2ecda', dark='#25252a', black='#101116', red='#ff592a';
    const brass='#ffbd36', metal='#bfc4ca', blue='#215fea';
    function build({box,disc,group:joint,ring,label,plate}) {
        // Travel starts with the film feed. The case unlatches after the feed stops.
        const group=(pose,draw,pivot)=>joint(t=>pose(Math.max(0,(t-.31)/.69)),draw,pivot);
        joint(t=>{
            const feed=Math.min(1,t/.31);
            return [-.24*feed,1.73*feed,0,-.04*feed,0,.14*feed];
        },()=>{
            box([-.24,1.22,-.33],[1.76,2.07,.042],'#fffceb',.024);
            box([-.24,1.32,-.302],[1.55,1.65,.025],'#ffa958',.005);
            disc([.053,1.711,-.284],.258,.018,'#fff1a1');
            // Silhouettes and reflections on a mountain lake.
            plate([-.24,1.25,-.265],[[-.77,-.32],[-.77,.21],[-.38,.62],[.26,-.32]],.014,'#e35039');
            plate([-.24,1.25,-.248],[[-.52,-.32],[.48,.41],[.77,.18],[.77,-.32]].reverse(),.013,'#382965');
            box([-.24,.788,-.23],[1.55,.59,.02],'#3f73d6',.007);
            for(let i=0;i<5;i++)box([.07,.57+i*.11,-.211],[.31+.07*Math.sin(i*4),.024,.01],cream,.006);
            label([-.23,.36,-.288],'M C    /    0 1',.57,.098,dark);
        },[-.24,1.24,-.33]);
        const screw=(x,y,z)=>{
            disc([x,y,z],.052,.023,metal,{m:1});
            box([x,y,z+.013],[.072,.012,.005],dark,.004,{rot:[0,0,-.65]});
        };
        // Enclosure, shutter and the exposed photosite.
        box([-.34,-.24,0],[3.58,1.94,1.32],cream,.19,{bevel:.14});
        box([-.34,.717,0],[3.42,.085,1.22],dark,.035);
        box([-.34,-1.205,0],[3.4,.055,1.22],dark,.022);
        disc([-.44,-.13,.646],.957,.12,dark);
        disc([-.44,-.13,.723],.822,.055,metal,{m:1});
        disc([-.44,-.13,.751],.752,.04,black);
        box([-.44,-.13,.773],[.95,.69,.03],brass);
        box([-.44,-.13,.795],[.9,.64,.03],'#4fa9f0',.03,{m:1});
        for(const a of [0,1,2,3,4,5]) {
            screw(-.44+.878*Math.cos(a*Math.PI/3),-.13+.878*Math.sin(a*Math.PI/3),.71);
        }
        for(let i=0;i<3;i++) box([-.98+i*.155,.788,0],[.092,.15,.85],metal);
        screw(-1.92,-.95,.663);
        disc([.98,.41,.66],.115,.1,dark);
        disc([.98,.41,.73],.075,.045,red,{m:4});
        label([-1.735,.409,.664],'MC',.49,.34,dark);
        label([-1.764,.16,.668],'01',.27,.139,dark);
        for(let i=0;i<3;i++)box([-1.87+i*.127,-.57,.662],[.115,.23,.009],[red,brass,blue][i],.009);
        // Sliding base rail and battery terminals.
        group(t=>[0,-.72*t,0],()=>{
            box([-.34,-1.28,0],[3.55,.15,1.31],dark,.06);
            box([-.34,-1.186,0],[2.9,.11,.9],metal,.04,{m:1});
            for(let i=0;i<5;i++)box([.59+i*.085,-1.09,.06],[.05,.11,.28],brass,.015);
        });
        // Top plate, rangefinder windows and knurled adjustment wheel.
        group(t=>[0,.88*t,0],()=>{
            box([-.34,1.002,0],[3.58,.53,1.32],cream,.16,{bevel:.14});
            box([-1.565,1.003,.64],[.87,.368,.14],dark,.105);
            box([-1.565,1.003,.718],[.736,.25,.04],'#bbe0fb',.068,{m:4});
            for(let i=0;i<12;i++)box([-1.875+i*.056,1.003,.742],[.021,.22,.012],cream,.004);
            box([.711,.999,.625],[.63,.382,.16],dark,.08);
            box([.711,.999,.709],[.495,.272,.04],'#2c3f4e',.046,{m:1});
            box([.91,.999,-.659],[.54,.29,.03],dark,.056);
            label([-.313,.995,.67],'M C    /    0 1',1.1,.171,dark);
            disc([-1.54,1.28,0],.351,.102,dark,{axis:'y'});
            disc([-1.54,1.424,0],.345,.224,'#465163',{axis:'y',m:2});
            disc([-1.54,1.541,0],.271,.024,dark,{axis:'y'});
            box([-1.54,1.56,.165],[.037,.014,.177],cream,.005);
            box([-.24,1.271,-.33],[1.95,.027,.15],black,.012);
            for(let i=0;i<13;i++)box([-.6+i*.06,1.269,.06],[.022,.008,.3],dark,.006);
            box([.798,1.267,.18],[.42,.036,.22],metal,.018);
            disc([.64,1.295,.18],.13,.088,brass,{axis:'y'});
            for(const x of [-1.6,.73]) disc([x,.705,0],.09,.45,metal,{axis:'y',m:1});
        });
        // Vermilion handgrip and shutter release.
        group(t=>[.87*t,.04*t,0],()=>{
            box([1.588,-.05,0],[1.101,2.62,1.49],red,.212,{bevel:.19});
            for(let i=0;i<11;i++){
                box([1.69,-.916+i*.137,.743],[.491,.06,.056],'#ba341a',.026);
                box([2.14,-.916+i*.137,.017],[.025,.06,.718],'#ba341a',.012);
            }
            disc([1.614,1.23,0],.349,.137,dark,{axis:'y'});
            disc([1.614,1.39,0],.289,.218,brass,{axis:'y'});
            disc([2.128,.875,0],.158,.087,metal,{axis:'x',m:1});
            disc([2.17,.875,0],.089,.025,dark,{axis:'x'});
            for(const y of [-.94,.876])disc([1.06,y,0],.095,.55,metal,{axis:'x',m:1});
            label([1.61,.838,.762],'01',.36,.37,cream);
        });
        // Rear monitor, control pad and colour calibration strip.
        group(t=>[0,0,-.85*t],()=>{
            box([-.71,-.147,-.695],[2.48,1.675,.244],dark,.105);
            box([-.71,-.147,-.83],[2.26,1.446,.048],'#172539',.06,{m:1});
            for(let i=0;i<3;i++)box([-.52-i*.13,-.146,-.862],[.106,.462,.009],[red,brass,blue][i],.01);
            label([-.65,-.62,-.86],'M C   /   0 1',.715,.15,cream,{rot:[0,Math.PI,0]});
            disc([.865,-.23,-.678],.29,.11,dark);
            disc([.865,-.23,-.75],.118,.085,blue);
        });
        // Bayonet mount, blue spacer, focus ring and coated glass.
        function barrel(distance, draw) {
            group(t=>[0,0,distance*t,0,0,-distance*.66*t],draw,[-.44,-.13,1]);
        }
        function lens(r,z,d,color,m=0){
            disc([-.44,-.13,z],r,d,color,{m});
        }
        barrel(.57,()=>{
            lens(.924,.859,.185,metal,1);
            lens(.925,.988,.183,blue);
            lens(.792,1.091,.049,black);
            ring([-.44,-.13,1.132],.706,.034,metal,{m:1});
        });
        barrel(1.55,()=>{
            lens(.871,1.12,.136,dark);
            lens(.915,1.302,.313,'#3f434d',2);
            lens(.905,1.482,.085,dark);
            lens(.844,1.529,.067,'#151820');
            for(let i=0;i<26;i++){
                const a=i*Math.PI/13;
                box([-.44+.763*Math.cos(a),-.13+.763*Math.sin(a),1.566],[.068,.012,.009],i===6?red:metal,.003,{rot:[0,0,a]});
            }
            lens(.682,1.569,.06,dark);
        });
        barrel(2.47,()=>{
            lens(.66,1.631,.091,black);
            ring([-.44,-.13,1.676],.629,.026,metal,{m:1});
            lens(.587,1.683,.045,'#23509b',3);
        });
    }

    let remove, gone=false;
    import('./objects/renderer.js?v=103').then(({mount})=>{
        if(!gone)remove=mount(host,{title:'3D pocket camera',poster:'assets/themes/assembly.webp',
            build,view:[-.52,.265,-.095],size:[6,4.45],offset:[0,-.43],scale:.61,turn:-.31,
            travel:'Feed instant film, then take apart the camera',duration:1720,interactive:true,
            action:['Eject & open','Reassemble']});
    }).catch(()=>{if(!gone)host.classList.add('is-static');});
    return ()=>{gone=true;remove?.();};
};
