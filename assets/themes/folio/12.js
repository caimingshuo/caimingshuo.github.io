import {orbit} from '../objects/stage.js?v=103'

const {sin,cos,PI,exp}=Math
const clamp=x=>Math.max(0,Math.min(1,x))
const stages={
 mobile:['Hanging sculpture','Shift the brass weight',
   '<label>Counterweight <input type="range" min="-100" max="100" value="37" aria-label="Counterweight position"></label><button>Balance</button>'],
 lamp:['Star projector','Change the projection',
   '<button>Constellations</button><label>Light <input type="range" min="5" max="100" value="82" aria-label="Lamp brightness"></label>'],
 puzzle:['Sliding puzzle','Twist the next row',
   '<button>Top ↻</button><button>Middle ↻</button><button>Base ↻</button><button>Reset</button>'],
 wind:['Hillside wind farm','Reverse the wind',
   '<button>Reverse wind</button><label>Gust <input type="range" min="0" max="100" value="35" aria-label="Wind speed"></label>'],
 harbour:['Port crane','Move the container',
   '<button>Unload cargo</button><label>Hoist <input type="range" min="0" max="100" value="0" aria-label="Cargo transfer"></label>']
}
export function mount(host,spec,start) {
 const key=spec.id.slice(4)
 const [stillLabel,act,tools]=stages[key]
 const markup=`<canvas class="model" tabindex="0" role="button" aria-label="${act}. Drag or use left and right arrow keys to rotate."></canvas>
   <canvas class="weather" aria-hidden="true"></canvas><div class="knobs">${tools}</div>`
 start({scene:{stillLabel,markup,setup(api){
   const {q,on,all,request,createLayer,model}=api
   const buttons=all('button'),control=q('input')
   const air=createLayer('.weather')
   const drag=orbit(api,()=>action(-1),{gain:2.3,limit:key==='harbour'?.66:2.8})
   const target=[.36,0,-.36],angles=target.slice()
   let active=0,now=0,lean=.13,momentum=0,load=0,goal=0,flow=1,speed=.35,phase=0,stars=false,still=false
   let px=.56,py=.5,force=.37
   function action(index){
     if(key==='puzzle'){
       if(index===3){target.fill(0);drag.yaw=0;active=0}
       else {const i=index<0?active:index;target[i]+=PI/2;active=(i+1)%3}
       host.style.setProperty('--twist',(target[active]+target[(active+1)%3]+target[(active+2)%3])*12+'deg')
     }
     if(key==='mobile'){
       force=index===-1||!force?(force>0?-.84:.84):0
       control.value=Math.round(force*100);momentum=force>0?1:-1
       buttons[0].textContent=force?'Balance':'Tilt'
     }
     if(key==='lamp'){
       stars=!stars;buttons[0].textContent=stars?'Reading light':'Constellations'
       host.classList.toggle('projecting',stars)
     }
     if(key==='wind'){flow=-flow;buttons[0].textContent=flow>0?'Reverse wind':'Restore wind'}
     if(key==='harbour'){
       goal=goal>.5?0:1
       if(still||api.reduce.matches)load=goal
       buttons[0].textContent=goal?'Load cargo':'Unload cargo'
     }
     request()
   }
   buttons.forEach((b,i)=>on(b,'click',()=>action(i)))
   if(control)on(control,'input',()=>{
     const value=+control.value/100
     if(key==='mobile'){force=value;buttons[0].textContent=force?'Balance':'Tilt'}
     if(key==='wind')speed=value
     if(key==='harbour'){goal=load=value;buttons[0].textContent=value>.5?'Load cargo':'Unload cargo'}
     request()
   })
   if(key==='lamp'||key==='wind'){
     const point=e=>{
       const rect=host.getBoundingClientRect()
       px=clamp((e.clientX-rect.left)/rect.width);py=clamp((e.clientY-rect.top)/rect.height);request()
     }
     on(host.closest('.hero'),'pointermove',point,{passive:true})
     on(host.closest('.hero'),'pointerdown',point,{passive:true})
   }

   function build(g){
     const {group,ring,rod,ball,box}=g
     if(key==='mobile'){
       const gold='#eaae3f',light='#fff6d7'
       let arm=0
       model.build({...g,rod:(a,b,r)=>rod(a,b,r*.77,light),ring:(a,r,d,c)=>ring(a,r,d,r<.2?gold:c),
         box:(p,s,c,r,o)=>box(p,s,'#ff8266',r,o),
         group:(pose,fn)=>{
           const joint=arm++
           group(t=>{
             const a=pose(t);a[5]=joint===1?-lean:lean;return a
           },fn,[0,[1.55,.132,-1.34][joint],0])
         }})
       group(t=>{
         const a=t*1.089+.31*sin(PI*t)
         const u=1.65*force*cos(a),v=.444*force
         return [u*cos(lean)-v*sin(lean),u*sin(lean)+v*cos(lean),-1.65*force*sin(a)]
       },()=>{
         ball([0,1.546,0],.155,gold,{m:1})
       },[0,1.55,0])
       group(t=>[0,0,0,0,2.5*t,-lean],()=>{
         ring([0,-1.34,0],.936,.019,gold,{m:1})
         ball([.91,-1.34,0],.11,light)
       },[0,-1.34,0])
     }else if(key==='lamp'){
       model.build(g)
       // The brass star wheel follows the changing elevation of the shade.
       group(t=>[0,0,0,-.302-.565*t,0,.77-.36*t],()=>{
         for(let i=0;i<17;i++){
           const a=i*2*PI/17
           ball([.751+.803*cos(a),.464,.803*sin(a)],.039,'#ffed87',{m:4,steps:6})
         }
         ring([.751,.55,0],.755,.03,'#d6a653',{axis:'y',m:1})
       },[.742,1.744,0])
       for(let i=0;i<3;i++){
         const y=-2.288-i*.234
         const c=['#bc5c40','#c29852','#28475d'][i]
         const opt={rot:[0,.15-i*.18,0]}
         box([-.18,y,0],[3.15,.221,2.22],c,.061,opt)
         box([-.15,y,.025],[3.09,.152,2.23],'#f9e7bd',.018,opt)
       }
     }else if(key==='puzzle'){
       let i=0
       model.build({...g,group:(_,fn)=>{
         const j=i++
         group(()=>[0,(j-1)*(.19+.43*Math.abs(sin(angles[2-j]*2))),0,0,angles[2-j],0],fn)
       }})
     }else if(key==='wind'){
       model.build({...g,group:(pose,fn,pivot)=>group(t=>pose(pivot?t:.43+.5*sin(t*1.1)),fn,pivot)})
       // Biplane circling the wind farm.
       group(t=>[2.32*cos(t*1.9),1.46+.16*sin(t*2),2.32*sin(t*1.9),0,-1.9*t-.05,.2],()=>{
         ball([0,0,0],[.095,.092,.39],'#e1542e')
         for(const y of [-.045,.149])box([0,y,.04],[.92,.033,.177],'#ffb03d',.041)
         for(const x of [-.32,.32])rod([x,-.04,.04],[x,.15,.04],.012,'#374652')
         box([0,.063,-.296],[.03,.19,.116],'#ec5c3d')
         box([0,0,-.301],[.307,.032,.086],'#ffd77c')
       })
     }else{
       const yellow='#f9b337',navy='#163452',iron='#3e657c'
       let k=0
       model.build({...g,group:(_,fn)=>{const attach=k++===14;group(()=>attach?cargo():[0],fn)}})
       function cargo(){return [3.38*clamp((load-.3)/.4),1.23*clamp(load/.3)-2.35*clamp((load-.7)/.3),0]}
       box([3.65,-.165,0],[1.72,.406,2.326],iron)
       for(const x of [3.05,4.25]){
         rod([x,-.87,.896],[x,.05,.896],.132,navy)
         rod([x,-.87,-.896],[x,.05,-.896],.132,navy)
         rod([x,0,-.661],[3.65,3.13,-.661],.079,yellow)
       }
       box([2.04,3.13,-.014],[5.21,.223,1.4],yellow)
       box([3.671,2.535,.106],[.729,.8,.914],yellow)
       box([3.671,2.64,.56],[.586,.347,.052],navy)
       box([2.04,3.545,.6],[5.21,.064,.067],yellow)
       for(let i=0;i<13;i++)rod([-.445+i*.381,3.23+(i%2)*.315,.6],[-.064+i*.381,3.545-(i%2)*.315,.6],.022,navy)
       group(cargo,()=>box([.061,1.47,.537],[1.045,.087,.552],navy))
       for(const x of [-.335,.457])group(()=>{
         const [dx,dy]=cargo();return [dx,0,0,0,0,0,1,1-dy/1.55,1]
       },()=>rod([x,1.47,.536],[x,3.02,.536],.024,navy),[0,3.02,0])
     }
   }

   function paint(){
     const {w,h,ctx:c}=air
     if(!w||!h)return
     c.clearRect(0,0,w,h)
     function line(x,y,X,Y,b,width=1){
       c.strokeStyle=b;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
     }
     function dot(x,y,r,color){
       c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
     }
     if(key==='wind'){
       for(let i=0;i<4;i++){
         const u=w*(.14+i*.058),v=h*(.22+.053*sin(i*4))
         c.beginPath();c.moveTo(u-10,v-2);c.quadraticCurveTo(u-3,v-1,u,v+4)
         c.quadraticCurveTo(u+3,v-1,u+10,v-2);c.strokeStyle='#195055a0';c.lineWidth=1.45;c.stroke()
       }
       for(let i=0;i<140;i++){
         const x=((i*.618+phase*(.24+i%7*.021))%1+1)%1*w
         const y=(i*.4137%1)*h*.78+.087*h+sin(x*.01+i)*7+(py-.5)*.26*h*exp(-((x/w-px)**2)*13)
         line(x,y,x+(10+speed*24)*flow,y+cos(x*.01+i)*flow*2,'#ffffffa8',.7+i%3*.4)
         if(!(i%8))dot(x,y,1.9,'#fff6cc')
       }
     }else if(key==='harbour'){
       for(let i=0;i<95;i++){
         const x=(.618*i+now*.018)%1*w,y=(.72+(i*.405%1)*.28)*h+sin(now*2+i)*2
         line(x,y,x+3+i%27,y,'#dbfbff77',1+i%2)
       }
     }else if(key==='lamp'){
       const beam=+control.value/100
       const x=(.35+px*.33)*w,y=(.18+.58*py)*h
       const glow=c.createRadialGradient(x,y,0,x,y,.46*w)
       glow.addColorStop(0,stars?'#8189ff77':'#ffe393ac');glow.addColorStop(1,'#ffc96300')
       c.globalAlpha=beam;c.fillStyle=glow;c.fillRect(0,0,w,h)
       const pts=[]
       for(let i=0;i<(stars?123:30);i++){
         const u=w*((i*.618)%1),v=h*(.04+(i*.25167)%1*.8)+sin(i+now)*3
         if(stars&&i<25){
           const a=x+sin(i*4.39+now*.07)*w*.35,b=y+cos(i*4.39+now*.07)*h*.32
           if(i&&i%5)line(...pts[i-1],a,b,'#ecf5ff80')
           dot(a,b,2.5,'#fff');pts.push([a,b])
         }
         dot(u,v,.65+i%4*.37,'#ffe8a7')
       }
       c.globalAlpha=1
     }else if(key==='mobile'){
       for(let i=0;i<4;i++){
         c.beginPath();c.ellipse(w*.5,h*.5,w*.48,h*(.14+i*.044),.34+lean+i*.1,0,Math.PI*2)
         c.strokeStyle='#baceff47';c.lineWidth=1;c.stroke()
         dot(w*(.5+.36*sin(i*4+now*.2)),h*(.5+.37*cos(i*4+now*.2)),i+2,'#f6b340')
       }
     }
   }
   return {
     build,
     fallback(){still=true;if(key==='puzzle'||key==='harbour')q('.knobs').hidden=true},
     frame(dt,quiet){
       const sec=dt/1000
       if(!quiet)now+=sec
       let yaw=drag.yaw,t=0,run=!quiet&&!still,view,size,offset
       if(key==='mobile'){
         if(quiet)lean=force*.36
         else {momentum+=((force*.36-lean)*29-4*momentum)*sec;lean+=momentum*sec}
         t=.16*sin(now*.72)-force*.19
         view=[-.34+yaw,.05,0];size=[5.99,5.99]
       }else if(key==='lamp'){
         t=py*.68+.28;view=[-.38+(.5-px)*.54+yaw,.21,stars?.14:0];size=[5.74,5.74];offset=[0,.28]
       }else if(key==='puzzle'){
         run=false
         angles.forEach((a,i)=>{
           const delta=target[i]-a
           angles[i]+=quiet||Math.abs(delta)<.001?delta:delta*(1-exp(-sec*6))
           if(Math.abs(delta)>.001)run=true
         })
         view=[-.59+yaw,.49,-.17];size=[5.89,5.89]
       }else if(key==='wind'){
         if(!quiet)phase+=sec*flow*speed
         t=quiet?flow*speed:phase
         view=[-.51+yaw,.24+.15*py,.038*flow];size=[6.42,5.55]
       }else{
         load+=quiet?goal-load:Math.sign(goal-load)*Math.min(Math.abs(goal-load),sec*.46)
         control.value=Math.round(load*100)
         view=[-.31+yaw,.23,-.008];size=[8.39,5.62];offset=[-.8,-1+sin(now)*.04]
       }
       if(still&&key==='mobile')q('.model').style.rotate=lean*28+'deg'
       paint()
       return {view,size,t,offset,run}
     }
   }
 }}})
}
