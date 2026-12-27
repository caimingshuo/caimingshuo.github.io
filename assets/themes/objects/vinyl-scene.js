// Five small, original screen prints. Each one also serves as the
// accessible name of a sleeve in the record rack.
const titles=['Dawn','Blue Hour','Cascade','Transit','Orchard'];
const paper=['#ffebbe','#14375f','#eb5426','#f6c534','#8ca77c'];
const inks=['#402149','#f7d896','#fff2ca','#472a42','#fff0c1'];
const tau=Math.PI*2;
export const stillLabel='Five original record sleeves with a sliding vinyl disc';
export const markup=`
    <div class="rack">
        <canvas class="model" tabindex="0" role="button" aria-label="Slide record from sleeve. Swipe or press arrow keys to browse."></canvas>
        <canvas class="backup" aria-hidden="true"></canvas>
    </div>
    <div class="rack-keys">
        <button type="button" aria-label="Previous sleeve">←</button>
        <button type="button" class="pull-disc">Slide out</button>
        <button type="button" aria-label="Next sleeve">→</button>
    </div>
    <output class="rack-title" aria-live="polite"></output>
`;
function artwork(c,k){
    function circle(x,y,r,color){
        c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
    }
    c.fillStyle=paper[k];c.fillRect(0,0,320,320);
    c.fillStyle=inks[k];c.strokeStyle=inks[k];c.textAlign='center';
    if(k===0){
        for(let j=0;j<28;j++){
            c.fillStyle=['#291f48','#eec4b1','#ff6925','#d9422b'][j%4];
            c.fillRect(21+j*10,93+23*Math.sin(j*.38),9,187-26*Math.sin(j*.38));
        }
        circle(160,163,79,'#fdb539');
        for(let i=0;i<5;i++)circle(123+i*21,186-i*14,15,'#693733');
    }else if(k===1){
        for(let i=0;i<11;i++){
            c.strokeStyle=i%3===0?'#ff994c':'#61b1b8';c.lineWidth=6;
            c.beginPath();c.arc(155,193,i*9+13,0,tau);c.stroke();
        }
        circle(138,191,73,'#e4532e');circle(116,177,66,'#153557');
        for(let i=0;i<12;i++)circle(33+i*23,120+Math.sin(i*1.3)*34,3,'#fff4bc');
    }else if(k===2){
        c.lineWidth=12;
        for(let j=0;j<9;j++){
            const y=96+j*21;c.strokeStyle=['#fdf1c9','#59283b','#ffbf27','#232438','#8bc8a9'][j%5];
            c.beginPath();c.moveTo(-10,y+15);c.bezierCurveTo(103,y+48,112,y-41,185,y-14);c.bezierCurveTo(245,y-1,235,y+31,330,y+3);c.stroke();
        }
        circle(238,185,53,'#291d32');circle(238,185,37,'#ffd854');circle(238,185,22,'#e84c28');
    }else if(k===3){
        for(let i=0;i<4;i++)for(let j=0;j<3;j++){
            c.fillStyle=(i+j)%3===1?'#35283f':'#b83f24';
            c.beginPath();c.arc(54+70*i,118+66*j,31,-tau/4,tau/4);c.fill();
            c.fillStyle=(i+j)%3===1?'#fff0be':'#fff5ce';c.fillRect(22+i*70,87+j*66,30,61);
        }
    }else{
        for(let j=0;j<4;j++){
            circle(93+135*(j%2),124+104*Math.floor(j/2),47,j%2?'#e33926':'#ffce46');
            c.fillStyle='#193b37';c.beginPath();
            c.ellipse(121+132*(j%2),86+104*Math.floor(j/2),26,12,-.63,0,tau);c.fill();
        }
    }
    c.fillStyle=inks[k];c.font='bold 49px Georgia,serif';c.fillText(titles[k],160,56,289);
    c.font='bold 12px monospace';c.fillText('M C    /    S E R I E S    0 '+(k+1),160,303);
    c.strokeStyle='#fff8e260';c.strokeRect(5,5,310,310);
    for(let i=0;i<1850;i++){c.fillStyle=i%2?'#48233435':'#faffdb4d';c.fillRect((i*51.34)%320,(Math.sin(i*.97)+1)*160,1,1.4);}
}
export function setup({q,all,on,canvas,createLayer,request}){
    const buttons=all('button'),output=q('output'),backup=createLayer('.backup');
    let selected=2,slide=.51,goal=.51,scroll=2,press,still=false;
    function update(){
        output.value='0'+(selected+1)+'  /  '+titles[selected];
        buttons[1].textContent=goal>.7?'Slide in':'Slide out';
        request();
    }
    function move(step){
        selected=(selected+step+5)%5;goal=0;update();
    }
    function pull(){goal=goal>.7?0:1;update()}
    buttons.forEach((b,i)=>on(b,'click',()=>i===1?pull():move(i-1)));
    on(canvas,'keydown',e=>{
        if(['Enter',' '].includes(e.key))pull();
        else if(['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowRight'?1:-1);
        else return;e.preventDefault();
    });
    on(canvas,'pointerdown',e=>{
        if(e.button||!e.isPrimary)return;
        press=e.clientX;canvas.setPointerCapture(e.pointerId);
    });
    on(canvas,'pointerup',e=>{
        if(press==null)return;
        const dx=e.clientX-press,r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)/r.width;
        if(Math.abs(dx)>18)move(dx<0?1:-1);
        else if(u>.73||u<.25)move(u>.5?1:-1);
        else pull();
        press=null;
    });
    on(canvas,'lostpointercapture',()=>{press=null});
    update();
    function offset(k){
        let n=k-scroll;
        if(n>2.5)n-=5;if(n< -2.5)n+=5;
        return n;
    }
    function pose(k,disc=false){
        const n=offset(k),f=Math.abs(n),s=Math.max(0,1-f),small=canvas.clientWidth<620;
        const side=small?1.28:2.15;
        const z=1.52-f*1.83;
        const x=n*side-slide*s*.94+(disc?slide*s*2.02:0);
        const scale=disc?.44+.56*s:1;
        return [x,(2-f)*.105-.1,z-(disc?.52:0),-.07,-Math.sign(n)*Math.min(1,f)*(small?1.03:.72),-.03*n+(disc?-slide*6:0),scale,scale,1];
    }
    function build({group,box,disc,ring,print}){
        for(let k=0;k<5;k++){
            group(()=>pose(k),()=>{
                box([0,0,0],[3.21,3.21,.097],paper[k],.019);
                print([0,0,.052],3.194,3.194,c=>artwork(c,k));
                box([-1.56,0,.052],[.015,3.177,.013],'#d9b48f',.001);
            });
            group(()=>pose(k,true),()=>{
                disc([0,0,0],1.546,.073,'#15131d');
                for(let i=0;i<19;i++)ring([0,0,.041],.56+i*.051,.006,'#403645',{steps:78});
                disc([0,0,.043],.509,.023,inks[k]);
                ring([0,0,.059],.421,.031,paper[k]);disc([0,0,.065],.08,.021,'#161221');
                for(let i=0;i<3;i++)box([.165,-.078+i*.069,.063],[.21,.042,.009],paper[k],.002);
            });
        }
    }
    function paint(){
        const {ctx:c,w,h}=backup;
        if(!w||!h)return;
        c.clearRect(0,0,w,h);
        const unit=Math.min(w/(w<620?7.15:10.63),h/3.92);
        const order=titles.map((t,i)=>i).sort((a,b)=>Math.abs(offset(b))-Math.abs(offset(a)));
        for(const k of order){
            const [x,y,z,,ry,rz]=pose(k);
            c.save();c.translate(w/2+x*unit,h/2-y*unit);
            const scale=unit*(1+.052*z);
            c.scale(scale*Math.cos(ry),scale);c.rotate(-rz);
            if(k===selected){
                c.fillStyle='#171724';c.beginPath();c.arc(slide*2.02,0,1.55,0,tau);c.fill();
                c.fillStyle=inks[k];c.beginPath();c.arc(slide*2.02,0,.54,0,tau);c.fill();
            }
            c.translate(-1.6,-1.6);c.scale(.01,.01);artwork(c,k);c.restore();
        }
    }
    return {
        build,
        fallback(){
            canvas.style.backgroundImage='none';canvas.tabIndex=0;still=true;canvas.setAttribute('role','button');
            canvas.setAttribute('aria-label','Browse records or slide the disc');
        },
        frame(dt,quiet){
            let dx=selected-scroll;
            if(dx>2.5)dx-=5;if(dx< -2.5)dx+=5;
            const f=quiet?1:1-Math.exp(-dt/145);
            scroll=Math.abs(dx)<.001?selected:(scroll+dx*f+5)%5;
            slide=Math.abs(goal-slide)<.001?goal:slide+(goal-slide)*f;
            if(still)paint();
            return {run:scroll!==selected||goal!==slide,view:[0,.029,0],size:[canvas.clientWidth<620?6.8:10.85,4.03]};
        }
    };
}
