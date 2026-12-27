// Interactive natural-history exhibits. Calm states keep all controls active,
// including the page turn, garden and optics, even without a 3D context.
import {mount as stage, random, clamp, mix, smooth, surface, gradient, fill,
    disc, halo, shape, ring, stamp, buttons} from './landscapes.js?v=103'

const {PI,cos,sin,abs,exp,max,min,sqrt,pow,round}=Math, TAU=PI*2
const step=k=>['ArrowLeft','ArrowDown'].includes(k)?-1:1
const damp=(g,rate=5)=>g.still?1:1-exp(-g.dt*rate)
function roundBox(c,x,y,w,h,r,color,border){
    c.beginPath()
    c.roundRect(x,y,w,h,r)
    if(color){c.fillStyle=color;c.fill()}
    if(border){c.lineWidth=1;c.strokeStyle=border;c.stroke()}
}
function press(c,text,x,y,font,col,align='left'){
    c.fillStyle=col;c.font=font;c.textAlign=align
    c.fillText(text,x,y)
}
function brass(c,x,y,r){
    const g=c.createLinearGradient(x-r,y-r,x+r,y+r)
    return gradient(g,'#563d24','#ffeca6','#ac6923','#e9c36a','#fff3af','#805928')
}
function cached(img,s=500){
    if(!img)return null
    const copy=surface(s,s)
    copy.drawImage(img,0,0,s,s)
    return copy.canvas
}
function crop(c,x,y,r){
    c.beginPath()
    c.arc(x,y,r,0,TAU)
    c.clip()
}

export function mount(host,id,sculpt,render){
    return stage(host,id,sculpt,render,({fern,hummer,feather,agave,urchin})[id])
}

// A field book. Each leaf bends about the binding in narrow strips. A moving
// brass loupe samples the printed page underneath it, including the live pose.
function fern(g){
    const {c,tools,pointer:p}=g
    const titles=['Pressed fern','Sun print','Pinna detail']
    let page=0,old=0,start=-4,background,table,cards=[],samples=[],pages=[],book,mode=0,lensX=.674,lensY=.34
    const select=buttons(tools,['Frond','Cyanotype','Pinna'],'Specimen page',show)
    select(0)
    function show(i){
        i=(i+3)%3
        if(i!==page){old=page;page=i;start=g.t;select(page)}
        g.invalidate()
    }
    function print(c,x,y,len,a,col,seed){
        const R=random(seed)
        c.save();c.translate(x,y);c.rotate(a)
        const spine=[]
        for(let i=0;i<=28;i++){
            const u=i/28, z=len*.073*sin(PI*u),v=-len*u
            spine.push([z,v])
            if(i<4)continue
            for(const s of [-1,1]){
                const l=len*(.038+.18*(1-u))*(.91+.1*R()),n=14
                const A=z+s*l,B=v-l*.51
                shape(c,[[z,v],[A,B]],null,col,len*.0019)
                for(let j=0;j<n;j++){
                    const f=j/n
                    const w=l*.133*(1-f*.7)
                    disc(c,mix(z,A,f),mix(v,B,f),w,col,w*.34,s*(j%2?.85:-1.42))
                }
            }
        }
        shape(c,spine,null,col,len*.004)
        c.restore()
    }
    function makePage(i){
        const {mobile:m}=g,{pw,ph,dp:d}=book,R=random(23+i)
        const card=surface(pw,ph,d)
        const blue=i===1, sepia=i===2
        const ink=blue?'#e2fcff':sepia?'#764424':'#2d512c'
        fill(card,0,0,pw,ph,gradient(card.createLinearGradient(0,0,pw,ph),...(blue?['#10346e','#225da2','#122977']:sepia?['#e5c78e','#fff4cf','#e8cd99']:['#fdf0cc','#fff9dd','#e6dbad'])))
        for(let j=0;j<pw*ph/15;j++)fill(card,R()*pw,R()*ph,R()*3,.82,R()<.5?'#fffce62a':'#331f0526')
        const s=min(pw,ph)
        card.strokeStyle=ink+'74'
        card.strokeRect(10,10,pw-20,ph-20)
        card.setLineDash([1,3])
        card.strokeRect(14,14,pw-28,ph-28)
        card.setLineDash([])
        const f=clamp(s*.078,19,34)
        press(card,titles[i],23,f+13,'italic '+f+'px Georgia',ink)
        press(card,'0'+(i+1),pw-24,f+9,'italic '+(f*.61)+'px Georgia',ink,'right')
        fill(card,23,ph-53,pw-46,.75,ink+'88')
        press(card,['HERBARIUM','PHOTOGRAM','DETAIL'][i],24,ph-28,'600 11px monospace',ink)
        for(let j=0;j<=20;j++)fill(card,pw-29-j*4,ph-28,1,j%5?3:8,ink)
        if(i!==0){
            card.save()
            card.beginPath();card.rect(16,f+18,pw-32,ph-f-72);card.clip()
            print(card,pw*.013,ph*.95,ph*.89,.62,ink+'67',673)
            print(card,pw*.72,ph*.97,ph*.8,-.29,ink+'80',501)
            if(!m)print(card,pw*.26,ph*.92,ph*.7,-.18,ink+'5c',340)
            card.restore()
        }
        return card.canvas
    }
    function resize(){
        const {w,h,d,mobile:m}=g,R=random(912)
        const pw=m?min(w-48,h*.92):min(w*.38,h*.9),ph=h-88
        const x=m?(w-pw)/2:w/2-pw,y=18,span=pw*(m?1:2)
        book={x,y,pw,ph,span,dp:min(2,2490/w)}
        cards=[0,1,2].map(makePage)
        samples=[];pages=[]
        background=surface(w,h,d);table=surface(w,h,min(2,2490/w))
        fill(background,0,0,w,h,'#123f33')
        for(let i=0;i<19;i++){
            const side=i%2?1:-1
            print(background,side<0?w*R()*.15:w-w*.15*R(),h*(.9+R()*.28),h*(.38+.94*R()),.74*side*(R()-.5),
                ['#87bc8046','#05271d88','#bdcc6f37','#2a624899'][i%4],i)
        }
        background.save()
        background.shadowColor='#021a0f'
        background.shadowBlur=22
        background.shadowOffsetY=12
        roundBox(background,x-14,y-12,span+28,ph+33,9,'#78412b')
        background.restore()
        roundBox(background,x-10,y-8,span+20,ph+25,7,'#934f2c','#dabc6b')
        for(let i=0;i<8;i++)roundBox(background,x-i*.44,y+14-i*2,span+i*.88,ph+2,3,i%2?'#b89967':'#fff2ce')
        lensX=m?.65:.72
        lensY=m?.464:.37
    }
    function draw(){
        const {w,h,t,mobile:m}=g,{x,y,pw,ph,span,dp:d}=book
        if(!samples[0]){
            const still=g.model(.14,-.075,.038,0)
            if(still){
                samples[0]=cached(still,720)
                for(const i of [1,2]){
                    const colored=surface(720,720)
                    colored.drawImage(samples[0],0,0)
                    colored.globalCompositeOperation='source-atop'
                    fill(colored,0,0,720,720,i===1?'#e6ffffe6':'#a1702887')
                    samples[i]=colored.canvas
                }
            }
        }
        function leaf(i){
            if(pages[i])return pages[i]
            if(!samples[i])return cards[i]
            const sheet=surface(pw,ph,d)
            sheet.drawImage(cards[i],0,0,pw,ph)
            sheet.save()
            const s=min(pw,ph)
            sheet.beginPath();sheet.rect(17,ph*.146,pw-34,ph*.692);sheet.clip()
            sheet.shadowBlur=4;sheet.shadowColor='#2d210958';sheet.shadowOffsetY=3
            stamp(sheet,samples[i],pw*.5,ph*(i===2?.592:.495),s*(i===2?1.58:i===0?.79:.856),i===2?.31:i===0?.092:-.85)
            sheet.restore()
            if(i===0){
                for(const [u,v] of [[.346,.751],[.563,.289]]){
                    sheet.save()
                    sheet.translate(pw*u,ph*v)
                    sheet.rotate(.23)
                    fill(sheet,-s*.076,-4,s*.152,9,'#d4c98fb0')
                    sheet.restore()
                }
            }
            pages[i]=sheet.canvas
            return pages[i]
        }
        function sheet(i,at,left){
            table.drawImage(leaf(i),at,y,pw,ph)
            fill(table,at,y,pw,ph,gradient(table.createLinearGradient(left?at+pw:at,0,left?at+pw*.75:at+pw*.25,0),'#3c231867','#2d130c0a','#28140000'))
        }
        table.drawImage(background.canvas,0,0,w,h)
        if(!m)sheet((page+1)%3,x,true)
        sheet(page,m?x:x+pw,false)
        if(!m){
            fill(table,w/2-1,y,2,ph,'#29140999')
            for(let j=0;j<7;j++){
                const y0=y+ph*(j+.5)/7
                disc(table,w/2-12,y0,3.5,'#422615');disc(table,w/2+12,y0,3.5,'#422615')
                roundBox(table,w/2-13,y0-3,26,6,5,brass(table,w/2,y0,12))
            }
        }
        c.drawImage(table.canvas,0,0,w,h)
        const stage=g.still?1:clamp((t-start)/.66)
        if(stage<1){
            const a=PI*smooth(stage)*(m?.51:1)
            const origin=m?x:w*.5
            const sheet=leaf(stage<.5?old:(page+1)%3)
            for(let j=0;j<64;j++){
                const u=j/64,b=a+.36*sin(a)*sin(u*PI)
                const xx=origin+pw*u*cos(b),z=pw*u*sin(b)*.11
                const end=origin+pw*(u+1/64)*cos(a+.36*sin(a)*sin((u+1/64)*PI))
                const left=min(xx,end),width=abs(end-xx)+.95
                c.drawImage(sheet,sheet.width*(stage<.5?u:1-u-1/64),0,sheet.width/64,sheet.height,left,y-z,width,ph+z*2)
                fill(c,left,y-z,width,ph+z*2,'#54361636')
            }
        }
        const r=min(86,pw*.196,ph*.166)
        lensX=mix(lensX,p.active?clamp(p.x,(x+r*.6)/w,(x+span-r*.6)/w):m?.65:.72,damp(g,13))
        lensY=mix(lensY,p.active?clamp(p.y,.19,.655):m?.464:.37,damp(g,13))
        const lx=w*lensX,ly=h*lensY
        c.save()
        c.translate(lx,ly)
        c.rotate(-.66)
        roundBox(c,-7,r,14,r*.42,4,brass(c,0,r,14))
        roundBox(c,-10,r*1.29,20,r*.98,7,gradient(c.createLinearGradient(-10,0,10,0),'#2c180c','#844921','#321506'),'#b08a40')
        c.restore()
        c.save()
        c.shadowBlur=8;c.shadowOffsetY=8;c.shadowColor='#2d1a0da8'
        disc(c,lx,ly,r+7,brass(c,lx,ly,r))
        c.restore()
        c.save()
        crop(c,lx,ly,r)
        c.drawImage(table.canvas,(lx-r*.53)*d,(ly-r*.53)*d,r*1.06*d,r*1.06*d,lx-r,ly-r,r*2,r*2)
        disc(c,lx,ly,r,gradient(c.createLinearGradient(lx-r,ly-r,lx+r,ly+r),'#fffdea8a','#fffcea05','#1239221d'))
        c.restore()
        ring(c,lx,ly,r,'#311e0f',2)
        halo(c,lx+cos(t*.55)*r,ly+sin(t*.55)*r,11,'#fffcd7ad')
        const R=random(315)
        for(let i=0;i<36;i++){
            disc(c,w*R()+17*sin(t*.5+i),h*R()+25*cos(t*.42+i),.7+R()*1.8,'#ffefb47a')
        }
    }
    return {minPixels:768,label:'Drag the magnifier across the fern. Tap once to turn the page.',resize,draw,
        down(){mode=p.x},up(){if(abs(mode-p.x)<.024)show(page+1)},
        key(k){show(k==='Home'?0:page+step(k))}}
}

// Botanical postcards. Blossoms and the hummingbird occupy different depths.
// Visit the three stamens in any order to scatter a trail of pollen.
function hummer(g){
    const {c,tools,pointer:p}=g
    const palettes=[['#9f083c','#e32343','#ff7299','#fff2b1'],['#c82425','#ff6030','#ffaa1e','#fff87e'],['#94184b','#d8367b','#ff89a9','#ffe1ba']]
    let bg,perches=[],visited=new Set(),chosen=-1,x=.5,y=.48,side=1,last=-4,score
    const select=buttons(tools,['Rose','Amber','Pink'],'Choose a flower',visit)
    score=document.createElement('output')
    score.textContent='Visit all 3 flowers'
    select(-1)
    tools.append(score)
    function visit(i){
        if(i<0||visited.size===3)visited.clear()
        chosen=i
        if(i>=0)visited.add(i)
        for(let j=0;j<3;j++)tools.children[j].classList.toggle('nectar',visited.has(j))
        last=g.t
        score.textContent=i<0?'Visit all 3 flowers':visited.size===3?'All flowers visited':visited.size+' of 3 visited'
        select(i)
        score.removeAttribute('aria-pressed')
        g.invalidate()
    }
    function leaf(C,x,y,L,a,i,R){
        C.save();C.translate(x,y);C.rotate(a)
        const hue=i%3===0?'#197269':i%3===1?'#427d3f':'#0e655b'
        const edge=i%2?'#61975c':'#67b78a'
        for(const s of [-1,1]){
            C.beginPath();C.moveTo(0,0)
            C.bezierCurveTo(L*.146*s,-.21*L,L*.27*s,-.48*L,0,-L)
            C.closePath()
            C.fillStyle=gradient(C.createLinearGradient(0,0,L*.2*s,-L),s<0?'#064237':'#155646',hue,s<0?edge:'#74a45b')
            C.fill()
            C.save();C.clip()
            for(let k=0;k<23;k++){
                const t=k/23
                shape(C,[[0,-L*t],[L*.235*s,-L*(t+.23)]],null,k%8===3?'#06352e80':'#c2e59470',R()**5*3+.35)
            }
            C.restore()
        }
        shape(C,[[0,0],[0,-L]],null,'#bbce5b',L*.006)
        C.restore()
    }
    function bloom(C,x,y,r,i,angle){
        const colors=palettes[i],R=random(628+i)
        C.save();C.translate(x,y);C.rotate(angle)
        for(let j=0;j<10;j++){
            const l=r*(j>5?.72:1)*(.91+.24*R())
            C.rotate(TAU/5+.077)
            C.beginPath()
            C.moveTo(0,0)
            C.bezierCurveTo(-.47*l,-l*.27,-l*.8,-l*1.06,-l*.29,-l*.964)
            C.bezierCurveTo(-.1*l,-l*1.18,.1*l,-l*.91,.3*l,-l)
            C.bezierCurveTo(l*.69,-l*.81,l*.445,-l*.17,0,0)
            C.fillStyle=gradient(C.createLinearGradient(0,0,0,-l),colors[0],colors[1],colors[2])
            C.fill()
            C.save();C.clip()
            for(let t=0;t<17;t++){
                const dx=(R()-.5)*l
                shape(C,[[0,0],[dx*.7,-.54*l],[dx,-l]],null,t%2?'#fff0c942':'#74142d36',R()*1.3)
            }
            C.restore()
        }
        disc(C,0,0,r*.143,colors[0])
        for(let j=0;j<35;j++){
            const a=R()*TAU,u=r*.24*sqrt(R())
            disc(C,u*cos(a),u*sin(a),r*(.012+.025*R()),j%2?'#ffbc30':colors[3])
        }
        C.restore()
    }
    function resize(){
        const {w,h,d,mobile:m}=g,R=random(376)
        bg=surface(w,h,d)
        fill(bg,0,0,w,h,gradient(bg.createLinearGradient(0,0,0,h),'#fff6bc','#ffd49a','#ff9a70','#c43d5a'))
        halo(bg,w*.5,h*.43,h*.64,'#ffeeb8cc')
        for(let j=0;j<5;j++){
            const pts=[]
            for(let i=0;i<=120;i++){
                const u=i/120,Y=h*(.59+j*.067+.11*sin(j*.84+u*8)+R()*.024)
                pts.push([w*u,Y])
            }
            shape(bg,[...pts,[w,h],[0,h]],['#ffaa70','#f09367','#c96763','#b04658','#853542'][j])
        }
        for(let i=0;i<90;i++){
            const s=i%2===0?1:-1
            const a=R()**1.72
            const u=s===1?a*w*.51:(1-a*.51)*w
            leaf(bg,u,h*1.11,h*(.24+R()*.83)*(1-a*.94),s*(R()*1.58-.71),i,R)
        }
        for(let i=0;i<26;i++){
            const s=i%2===0?1:-1
            leaf(bg,s===1?-20:w+20,-50,min(w*.27,h*.63)*(.72+R()*.54),PI-s*(.32+R()*1.07),i,R)
        }
        for(let i=0;i<22;i++){
            const u=R()*w,r=h*(.015+R()*.067)
            bloom(bg,u,h*(.895+R()*.142),r,i%3,R()*PI)
        }
        perches=(m?[[.14,.609,.126],[.389,.773,.107],[.833,.664,.132]]:[[.215,.52,.084],[.378,.763,.073],[.807,.59,.094]]).map(([u,v,r],i)=>{
            const x=u*w,y=v*h,s=min(w*r,h*.21)
            shape(bg,[[x,y],[x-25,h]],null,'#08442f',8)
            bloom(bg,x,y,s,i,i*.374)
            const button=tools.children[i]
            button.style.left=u*100+'%'
            button.style.top=v*100+'%'
            button.style.setProperty('--bloom',palettes[i][1])
            return {x,y,r:s}
        })
        x=w*.537;y=h*(m?.446:.46)
    }
    function draw(){
        const {w,h,t,mobile:m}=g
        c.drawImage(bg.canvas,0,0,w,h)
        const size=min(w*(m?.553:.371),h*.684)
        const flower=perches[chosen],age=t-last,delay=g.still?1:clamp(age*1.93)
        side=chosen===2?-1:1
        const vx=flower?flower.x+side*size*.39:w*.538+.029*w*sin(t*1.56)
        const vy=flower?flower.y-size*.099:h*(m?.466:.488)
        x=mix(x,vx,damp(g,5.2));y=mix(y,vy,damp(g,5.2))
        const bird=g.model(-.08+.14*cos(3.3*t),-.048+.084*sin(4*t),.426+.208*sin(t*24),t*.86)
        c.save()
        c.translate(x,y+sin(t*5)*3)
        c.scale(side,1)
        stamp(c,bird,0,0,size,flower?-.302*delay:-.15+.056*sin(t*3))
        c.restore()
        const R=random(989)
        for(let i=0;i<103;i++){
            const x=R()*w+cos(i+2*t)*12,y=R()*h+sin(i+t)*9
            disc(c,x,y,.4+R()*1.7,'#fffbceba')
        }
        if(flower&&age<2.9){
            const f=g.still?.48:clamp((age-.3)/2.6)
            c.globalAlpha=1-f
            for(let i=0;i<64;i++){
                const a=R()*TAU,r=flower.r*(.15+R()*2.6)*f
                disc(c,flower.x+cos(a)*r,flower.y+sin(a)*r-f*f*78,1+R()*3.5,'#ffeb77')
            }
        }
    }
    return {label:'Tap a flower to guide the hummingbird to its nectar.',resize,draw,
        move(){if(!p.pressed)return;x=p.x*g.w;y=p.y*g.h},
        up(){
            const dist=perches.map(pt=>Math.hypot(pt.x-p.x*g.w,pt.y-p.y*g.h))
            visit(dist.indexOf(min(...dist)))
        },
        key(k){visit(k==='Home'?-1:(chosen+step(k)+3)%3)}
    }
}

// Peacock theatre. Each rank projects from a different depth. Shafts turn
// about their roots while their eyes catch a travelling iridescent highlight.
function feather(g){
    const {c,tools,pointer:p}=g
    let velvet,opening=1,target=1,tx=0,head=0,drag=false,quills=[]
    tools.innerHTML='<button type="button">Fold the fan</button><input type="range" min="0" max="100" value="100" aria-label="Tail spread">'
    const [toggle,spread]=tools.children
    function set(v){
        target=clamp(v);spread.value=round(target*100)
        toggle.textContent=target>.5?'Fold the fan':'Open the fan'
        g.invalidate()
    }
    toggle.onclick=()=>set(target>.5?.08:1)
    spread.oninput=()=>set(spread.value/100)
    function resize(){
        const {w,h,d,mobile:m}=g,R=random(35)
        velvet=surface(w,h,d)
        fill(velvet,0,0,w,h,gradient(velvet.createLinearGradient(0,0,0,h),'#061a2c','#0d4440','#0d332f','#051e1c'))
        const sz=min(w*.53,h*1.16)
        halo(velvet,w*.5,h*.62,sz,'#0f948674')
        for(let i=0;i<80;i++){
            const x=w*i/80,b=i%2===0
            shape(velvet,[[x,0],[x+w*.0125,0],[w*.5,h*.91]],b?'#18544655':'#031a2536')
        }
        for(let i=0;i<5;i++)ring(velvet,w*.5,h*.864,sz*(.67+.025*i),i%2?'#b7b576a9':'#f9da8e74',i===3?2:.7)
        for(let i=0;i<650;i++){
            const x=w*R(),y=h*R()
            disc(velvet,x,y,.3+1.52*R()**4,'#f7efacad')
        }
        for(const s of [1,-1]){
            velvet.save()
            if(s===-1){velvet.translate(w,0);velvet.scale(-1,1)}
            for(let i=0;i<22;i++){
                const gap=(m?7:12)*i
                shape(velvet,[[16+gap,h+2],[16+gap,h*.25+gap],[w*.07+gap,18+gap],[w*.31,18+gap]],null,i<3?'#d7b468b9':'#699e7044',i===0?2:.64)
            }
            const u=m?w*.105:w*.087
            for(let j=0;j<6;j++){
                const dy=h*.26+28*j
                shape(velvet,[[u,dy-9],[u-5,dy],[u,dy+9],[u+5,dy]],'#fcd382',null)
            }
            velvet.restore()
        }
        quills=[]
    }
    function prepare(){
        const sprite=g.model(.115,.075,0,0)
        if(!sprite)return
        for(let i=0;i<3;i++){
            const q=surface(200,476)
            const v=gradient(q.createLinearGradient(0,0,0,446),'#ddb14f','#448e5d','#1e5a3b','#042d26')
            for(let k=0;k<122;k++){
                const u=k/122
                for(const s of [1,-1]){
                    const extent=s*(25+63*pow(sin(PI*u),.72))
                    const y=405-u*258
                    q.beginPath()
                    q.moveTo(100,y)
                    q.quadraticCurveTo(100+extent,y-9,100+extent*.93,y-74)
                    q.strokeStyle=k%4?v:(k%9?'#30745a':'#84c59a')
                    q.lineWidth=1.74;q.stroke()
                }
            }
            q.save()
            q.translate(100,234)
            q.rotate(-.42)
            q.drawImage(sprite,-231,-238,462,462)
            q.restore()
            q.globalCompositeOperation='source-atop'
            fill(q,0,0,200,476,['#15bca72e','#037bc942','#014f384e'][i])
            q.globalCompositeOperation='source-over'
            const y=117
            disc(q,100,y,64,'#b4a240',77)
            disc(q,100,y,58,gradient(q.createLinearGradient(36,y,147,y),'#125b33','#289c6f','#66cd84','#13794c'),71)
            disc(q,100,y+2,42,gradient(q.createLinearGradient(100,56,107,176),'#ffda6f','#dd9c3c','#907320'),56)
            disc(q,100,y+9,35,gradient(q.createLinearGradient(92,77,120,167),'#104d7a','#12cdda','#08c5b1'),41)
            disc(q,100,y+15,24,gradient(q.createLinearGradient(90,110,100,155),'#050f44','#332baf','#08184f'),27)
            disc(q,105,y+6,6,'#5d92d4a6',11,.55)
            quills.push(q.canvas)
        }
    }
    function bird(x,y,r,t){
        c.save();c.translate(x,y);c.scale(r,r)
        const plumage=gradient(c.createLinearGradient(-.17,0,.21,0),'#05245a','#1f75df','#0237a0','#141459','#0c2a57')
        for(const s of [-1,1]){
            disc(c,s*.172,-.081,.122,'#489284',.268,s*.34)
            for(let j=0;j<13;j++){
                const u=j/13
                disc(c,s*(.13+.087*u),-.156+.27*u,.028,j%2?'#04536e':'#b7a862',.135,-s*.46)
            }
        }
        disc(c,0,-.14,.198,plumage,.279)
        for(let i=0;i<9;i++){
            for(let j=0;j<5;j++){
                const x=(j-2)*.064+(i%2?.012:-.012)
                disc(c,x,-i*.043,.038,'#0098d6',.055)
                disc(c,x,-i*.043-.011,.039,plumage,.049)
            }
        }
        c.beginPath()
        c.moveTo(-.151,-.32)
        c.bezierCurveTo(-.15,-.49,.077,-.573,-.042,-.806)
        c.quadraticCurveTo(-.02,-.88,.069,-.835)
        c.bezierCurveTo(.242,-.657,.05,-.496,.139,-.302)
        c.fillStyle=plumage;c.fill()
        c.translate(0,-.788);c.rotate(head+.025*cos(t))
        for(let i=0;i<8;i++){
            const a=i*.137+.08
            shape(c,[[0,-.08],[.285*sin(a),-.075-.285*cos(a)]],null,'#eac77c',.005)
            disc(c,.285*sin(a),-.075-.285*cos(a),.023,'#15d9c9',.039,a)
            disc(c,.285*sin(a),-.075-.285*cos(a),.014,'#262596',.025,a)
        }
        disc(c,-.035,-.008,.163,plumage,.127)
        shape(c,[[-.168,-.028],[-.27,.014],[-.184,.028],[-.151,.015]],'#e7ac51')
        shape(c,[[-.18,-.011],[-.011,-.061],[.043,-.033],[-.087,.008]],'#f8eac6')
        disc(c,-.098,-.021,.028,'#091f3f')
        disc(c,-.106,-.026,.008,'white')
        shape(c,[[-.156,.021],[-.072,.05],[.011,.035],[-.018,.075],[-.105,.069]],'#deebcb')
        c.restore()
    }
    function draw(){
        const {w,h,mobile:m,t}=g
        c.drawImage(velvet.canvas,0,0,w,h)
        if(!quills.length)prepare()
        opening=mix(opening,target,damp(g,4.8))
        head=mix(head,p.active?(p.x-.5)*.48:0,damp(g))
        const rad=min(h*(m?.705:.894),w*.546),baseY=h*(m?.669:.883)
        const spread=.37+opening*1.26
        for(let j=0;j<4;j++){
            const n=(m?16:22)-4*j
            for(let z=0;z<n;z++){
                const i=z%2===0?z/2:n-1-(z-1)/2
                const u=(i+.5)/n,a=(2*u-1)*spread+.014*sin(2*t+u*9)+.008*j
                const depth=Math.cos(a)*.083
                const r=rad*(.914+depth-j*.161)*(1+.016*sin(t*2+i*.79))
                const transverse=(1.61-j*.095)*r/n*(.97+.75*opening)
                c.save()
                c.translate(w*.5,baseY)
                c.rotate(a)
                c.globalAlpha=.88+.12*cos(i*2+2.1*t)
                if(quills.length)c.drawImage(quills[(i+j)%3],-transverse*.5,-r,transverse,r)
                if((sin(u*7-t*1.5)+1)>.9){
                    c.globalCompositeOperation='lighter'
                    halo(c,0,-r*.732,r*.104,'#02c2e33c')
                }
                c.restore()
            }
        }
        bird(w*.5,baseY-.045*rad,rad*.445,t)
        fill(c,0,h*.76,w,h*.25,gradient(c.createLinearGradient(0,h*.76,0,h),'#051e1c00','#051e1c'))
    }
    return {label:'Drag outward to open the peacock tail. Tap to toggle the fan.',resize,draw,
        down(){tx=p.x;drag=false},
        move(){if(p.pressed&&abs(p.x-tx)>.012){drag=true;set(abs(p.x-.5)*2.22)}},
        up(){if(!drag)toggle.click()},
        key(k){if(k==='Home')set(1);else if(k.startsWith('Arrow'))set(target+step(k)*.18);else toggle.click()}
    }
}

// A desert conservatory. A parallel projection keeps the nine beds aligned
// with the hit-test coordinates, glass panes and each plant's contact shadow.
function agave(g){
    const {c,tools,pointer:p}=g
    const stock=[2,0,3,1,1,0,0,2,0]
    let beds=[],room,roof,unit,specimens=[],hover=-1,next=2
    tools.innerHTML='<button type="button">Reset</button><output></output><button type="button">Fill garden</button>'
    const [reset,count,plant]=tools.children
    function update(){
        const n=beds.filter(b=>b.type).length
        count.textContent=n+' / 9 planted'
        plant.textContent=n===9?'Thin garden':'Fill garden'
        g.invalidate()
    }
    reset.onclick=()=>{beds.forEach(b=>{b.type=stock[b.id];b.born=-3});hover=-1;update()}
    plant.onclick=()=>{
        if(beds.every(b=>b.type))beds.forEach((b,i)=>{if(i%3!==1)b.type=0})
        else beds.forEach((b,i)=>{if(!b.type){b.type=1+(b.id%3);b.born=g.t+.033*i}})
        update()
    }
    function resize(){
        const {w,h,d,mobile:m}=g,R=random(526)
        room=surface(w,h,d)
        roof=surface(w,h,d)
        unit=min(w/(m?6.53:7.2),h/5.79)
        const S=unit,X=w*.5,Y=h*(m?.53:.57)
        const pos=(u,v,z=0)=>[X+(u-v)*S*.86,Y+S*((u+v)*.43-z)]
        const poly=(C,list,color,line='',weight=.9)=>shape(C,list.map(v=>pos(...v)),color,line,weight)
        function cube(C,u,v,z,q,l,faces){
            poly(C,[[u-q,v+q,z],[u+q,v+q,z],[u+q,v+q,l],[u-q,v+q,l]],faces[1])
            poly(C,[[u+q,v-q,z],[u+q,v+q,z],[u+q,v+q,l],[u+q,v-q,l]],faces[2])
            poly(C,[[u-q,v-q,z],[u+q,v-q,z],[u+q,v+q,z],[u-q,v+q,z]],faces[0])
        }
        fill(room,0,0,w,h,gradient(room.createLinearGradient(0,0,w,h),'#dbeebd','#f5f2c9','#a1d6b7'))
        for(let i=-20;i<21;i++){
            for(const a of [0,1]){
                const A=a?[-13,i]:[i,-13],B=a?[13,i]:[i,13]
                poly(room,[A,B],null,'#43604025')
            }
        }
        poly(room,[[-1.5,-1.5,-.37],[1.6,-1.5,-.37],[2.48,1.63,-.37],[.086,3.03,-.37],[-1.6,1.54,-.37]],'#35644c3f')
        for(let i=0;i<125;i++){
            const xx=R()*w,yy=R()*h,r=R()**4*S*.095
            disc(room,xx,yy,r,'#40755836',r*.54)
        }
        cube(room,0,0,-.31,1.71,-.51,['#376557','#0e463c','#154837'])
        cube(room,0,0,-.21,1.73,-.31,['#c5e5a5','#fff094','#c19439'])
        cube(room,0,0,-.045,1.69,-.21,['#97b596','#b7d6ac','#60856e'])
        const rod=(C,a,b,color='#34614f',thick=.036)=>{
            poly(C,[a,b],null,color,S*thick)
            poly(C,[a,b],null,'#ffffd3ac',S*thick*.34)
        }
        const q=1.62,H=1.54,F=2.15
        for(const s of [-1,1]){
            const u=s*q
            rod(room,[u,-q,0],[u,-q,H])
            rod(room,[-q,u,0],[-q,u,H])
            for(let j=0;j<4;j++){
                const p=-q+j*q*.5,t=p+q*.5
                const color=j%2?'#7fc5b556':'#e8fff1a8'
                poly(room,[[-q,p,0],[-q,t,0],[-q,t,H],[-q,p,H]],color,'#45857981')
                poly(room,[[p,-q,0],[t,-q,0],[t,-q,H],[p,-q,H]],color,'#45857981')
            }
        }
        rod(room,[-q,-q,H],[-q,q,H]);rod(room,[-q,-q,H],[q,-q,H])
        rod(room,[-q,-q,H],[0,-q,F]);rod(room,[q,-q,H],[0,-q,F])
        // The two roof vents are hinged open so the beds remain reachable.
        poly(room,[[-q,q,H],[-q,-q,H],[0,-q,F],[0,q,F]],'#efffff6a','#49896f')
        poly(roof,[[0,-q,F],[0,q,F],[q*.94,q,F+.2],[q*.94,-q,F+.2]],'#dcffff33','#77997e')
        for(let i=0;i<4;i++){
            const y=-q+i*q*2/3
            rod(roof,[0,y,F],[q*.94,y,F+.2],'#627d61',.022)
        }
        rod(roof,[0,-q,F],[0,q,F]);rod(roof,[0,q,F],[q*.94,q,F+.2])
        rod(roof,[q*.94,q,F+.2],[q*.94,-q,F+.2])
        for(let j=0;j<3;j++)poly(roof,[[.1+.22*j,q,F+.03],[.23+.22*j,q,F+.06],[1.05+.22*j,-q,F+.17],[.92+.22*j,-q,F+.14]],'#ffffff75')
        for(const joint of [[-q,q,H],[0,q,F],[q,-q,H],[0,-q,F],[q*.94,q,F+.2],[q*.94,-q,F+.2]]){
            const [x,y]=pos(...joint)
            disc(roof,x,y,S*.041,brass(roof,x,y,S*.046))
        }
        const before=beds
        beds=[]
        for(let i=0;i<3;i++)for(let j=0;j<3;j++){
            const u=i-1,v=j-1,id=i*3+j,z=.047+.22*(1-(i+j)/4)
            const [x,y]=pos(u,v,z)
            const b=before.find(b=>b.id===id)
            beds.push({id,u,v,z,x,y,type:b?b.type:stock[id],born:-2})
        }
        beds.sort((a,b)=>a.y-b.y)
        for(const {x,y,u,v,z} of beds){
            cube(room,u,v,z,.466,-.05,['#ffc292','#d37b44','#a45132'])
            cube(room,u,v,z+.01,.398,z,['#c17943','#fffabb','#ec9a6c'])
            for(let i=0;i<130;i++){
                const [xx,yy]=pos(u+R()*.77-.385,v+R()*.77-.385,z+.04)
                const r=S*(.009+R()*.043)
                disc(room,xx,yy,r,i%2?'#dea66c':'#9d6234',r*.6)
                disc(room,xx,yy-r*.34,r*.84,['#ffd69b','#fcbd75','#ffe4bb','#bc7a3e'][i%4],r*.47)
            }
        }
        for(const s of [0,1]){
            const xy=(i,z)=>s?[i,q,z]:[q,i,z]
            poly(roof,[xy(-q,0),xy(q,0),xy(q,.38),xy(-q,.38)],'#e9ffff2b','#eeffd9')
            rod(roof,xy(-q,.38),xy(q,.38),'#487257',.025)
            for(const i of [-q,0,q])rod(roof,xy(i,0),xy(i,.38))
        }
        update()
    }
    function hit(){
        const {w,h}=g
        let best=.78,selected=-1
        beds.forEach(({x,y},i)=>{
            const distance=Math.hypot((x-p.x*w)/unit,(y-p.y*h)*1.76/unit)
            if(distance<best){best=distance;selected=i}
        })
        return selected
    }
    function toggle(i){
        const b=beds[i]
        if(!b)return
        b.type=b.type?0:next++%3+1;b.born=g.t;update()
    }
    function draw(){
        const {w,h,t,still}=g
        c.drawImage(room.canvas,0,0,w,h)
        if(!specimens.length){
            const sample=g.model(.04,.23,.16,.1)
            if(sample)specimens=['none','hue-rotate(305deg) contrast(1.13) saturate(1.84)','hue-rotate(144deg) saturate(1.65)'].map(filter=>{
                const ctx=surface(330,330)
                ctx.filter=filter
                ctx.drawImage(sample,0,0,330,330)
                return ctx.canvas
            })
        }
        for(const [i,b] of beds.entries()){
            const active=i===hover
            if(b.type){
                const age=still?1:clamp((t-b.born)*1.46)
                const r=unit*(b.id===4?1.66:1.39)*smooth(age)
                disc(c,b.x+unit*.06,b.y,r*.383,'#3d271451',r*.21)
                const plant=b.id===4?g.model(.25*sin(t*.8),.26+.096*sin(t*.71),active?.74:.28,t):specimens[b.type-1]
                stamp(c,plant,b.x,b.y-r*.062,r,.15*sin(i)+.038*sin(i+t))
            }
        }
        c.drawImage(roof.canvas,0,0,w,h)
        for(let i=0;i<beds.length;i++){
            const b=beds[i],active=hover===i
            if(!b.type||active){
                const s=clamp(unit*.128,9,24)
                disc(c,b.x,b.y,s,active?'#17362c':'#f5ffce')
                ring(c,b.x,b.y,s+2,'#ffffffb8',1.1)
                const color=active?'#ecffbd':'#144834'
                fill(c,b.x-s*.46,b.y-1,s*.92,2,color)
                if(!b.type)fill(c,b.x-1,b.y-s*.46,2,s*.92,color)
            }
        }
    }
    return {resize,draw,label:'Tap a bed to plant or remove an agave. Use the arrows to select a bed.',
        move(){hover=hit()},up(){hover=hit();toggle(hover)},
        key(k){if(k==='Home'){hover=-1;reset.click()}else if(k.startsWith('Arrow'))hover=(hover+9+step(k))%9;else toggle(hover<0?1:hover)}
    }
}

// Dark-field stage. The objective moves the focal point through a rotating
// lattice. Both the reticle and side projection follow the live specimen.
function urchin(g){
    const {c,tools,pointer:p}=g
    const power=[1,2,3]
    let optics,scope,radius,X,Y,objective=0,zoom=1,nx=.49,ny=.48,focusX=.49,focusY=.48
    const select=buttons(tools,['1×','2×','3×'],'Objective magnification',focus)
    select(0)
    function focus(i){objective=(i+3)%3;select(objective);g.invalidate()}
    function dial(C,x,y,r,n){
        disc(C,x,y,r+9,'#0c111a')
        ring(C,x,y,r+6,'#b88847',1)
        disc(C,x,y,r,gradient(C.createLinearGradient(x-r,y-r,x+r,y+r),'#977048','#513e33','#231c20','#57432e','#876c43'))
        for(let i=0;i<n;i++){
            const a=i*TAU/n,s=i%5?1.021:1.045
            shape(C,[[x+r*.94*cos(a),y+r*.94*sin(a)],[x+r*s*cos(a),y+r*s*sin(a)]],null,i%5?'#b3a075a1':'#ffdf92',i%5?.76:1.56)
        }
        disc(C,x,y,r*.93,brass(C,x,y,r))
        disc(C,x,y,r*.899,gradient(C.createLinearGradient(x-r,y-r,x+r,y+r),'#302725','#0a1019','#25221d'))
        ring(C,x,y,r*.856,'#dfc0868c',.8)
    }
    function resize(){
        const {w,h,d,mobile:m}=g,R=random(97)
        X=w*(m?.5:.454)
        Y=h*(m?.421:.495)
        const r=radius=min(w*(m?.398:.212),h*(m?.317:.397))
        optics=surface(w,h,d)
        const steel=gradient(optics.createLinearGradient(0,0,w*.65,h),'#151720','#272527','#100f19','#20202a')
        fill(optics,0,0,w,h,steel)
        for(let i=0;i<w*h/15;i++)fill(optics,R()*w,R()*h,2,.7,'#eeeabb14')
        for(let x=12;x<w;x+=18)for(let y=12;y<h;y+=18)disc(optics,x,y,.74,'#b2a78c31')
        const pad=m?12:32
        roundBox(optics,pad,pad,w-2*pad,h-2*pad,18,null,'#ffd59172')
        for(const x of [pad+14,w-pad-14])for(const y of [pad+14,h-pad-14]){
            disc(optics,x,y,6,brass(optics,x,y,6))
            shape(optics,[[x-3,y+3],[x+3,y-3]],null,'#573b2644',2)
        }
        if(!m){
            for(let i=0;i<9;i++){
                const x=X-1.32*r
                fill(optics,x-i*4,Y-r+i*6,2,2*r-i*12,'#d5994066')
            }
            for(const side of [-1,1]){
                const x=X-1.36*r
                roundBox(optics,x-36,Y+side*r*.73-20,72,40,5,'#412d21','#ae8746')
                roundBox(optics,x-22,Y+side*r*.73-8,44,16,2,'#0f0f16')
                for(let i=0;i<6;i++)fill(optics,x-15+6*i,Y+side*r*.73-5,2,10,'#c58f53')
            }
            const rail=X-1.73*r
            for(let i=0;i<96;i++){
                const dy=Y-r+i*r/48
                fill(optics,rail,dy,i%8===0?23:9,1,i%8?'#deac775f':'#fff1bb')
            }
            const u=w*.812,v=h*.398,q=min(w*.105,r*.497)
            dial(optics,u,v,q,96)
            press(optics,'OPTICAL AXIS',u,v-q-22,'500 12px monospace','#edcb8c','center')
            press(optics,'OBJECTIVE',u,h*.68,'500 12px monospace','#edcb8c','center')
        }
        const glass=r*1.15
        dial(optics,X,Y,glass,196)
        scope=surface(2*r,2*r,d)
        fill(scope,0,0,2*r,2*r,gradient(scope.createRadialGradient(r,r,0,r,r,r),'#713618','#452116','#24171d','#140e19','#080c15'))
        for(let j=0;j<600;j++){
            const x=2*r*R(),y=2*r*R(),s=.17+R()**5*2.6
            disc(scope,x,y,s,'#ffcd7062')
            if(j%4===1)ring(scope,x,y,s+1.3,'#aa6744a4',.54)
        }
    }
    function aim(){
        nx=clamp(.5+(p.x*g.w-X)/(2*radius),.21,.79)
        ny=clamp(.5+(p.y*g.h-Y)/(2*radius),.21,.79)
        if(!objective)focus(1)
    }
    function draw(){
        const {t,w,h,mobile:m}=g,r=radius,R=random(75)
        zoom=mix(zoom,power[objective],damp(g,6.7))
        focusX=mix(focusX,nx,damp(g,10));focusY=mix(focusY,ny,damp(g,10))
        const pose=t*.092+focusX,twist=.7*focusY-.287+.13*sin(.64*t)
        const cx=X+(1-2*focusX)*r*(zoom-.82),cy=Y+(1-2*focusY)*r*(zoom-.82)
        const specimen=g.model(pose,twist,.1*sin(t*.7),t,[zoom,(cx-X)/(r*1.05),(Y-cy)/(r*1.05)])
        c.drawImage(optics.canvas,0,0,w,h)
        c.save()
        crop(c,X,Y,r)
        c.drawImage(scope.canvas,X-r,Y-r,r*2,r*2)
        c.globalCompositeOperation='lighter'
        for(let i=0;i<130;i++){
            const a=R()*TAU+t*(.05+R()*.09),rad=r*(.26+.75*R())
            const x=cx+cos(a)*rad,y=cy+sin(a)*rad
            const s=R()**3*4+.2
            halo(c,x,y,s*3,'#f297375a')
            disc(c,x,y,s*.47,'#ffc980')
        }
        c.globalCompositeOperation='source-over'
        if(specimen instanceof HTMLCanvasElement)stamp(c,specimen,X,Y,r*2.10)
        else stamp(c,specimen,cx,cy,r*2.10*zoom)
        c.globalCompositeOperation='lighter'
        halo(c,cx,cy,r*.34,'#ff831e39')
        const scan=Y+r*.72*sin(t*.83)
        fill(c,X-r,scan-r*.18,2*r,r*.18,gradient(c.createLinearGradient(0,scan-r*.18,0,scan),'#fbb76900','#fbb76915'))
        fill(c,X-r,scan,2*r,1,'#ffe48f63')
        c.restore()
        for(let i=0;i<4;i++){
            const a=i*PI*.5
            shape(c,[[X+r*.72*cos(a),Y+r*.72*sin(a)],[X+r*cos(a),Y+r*sin(a)]],null,'#ffeb9768')
        }
        ring(c,X,Y,r*.995,'#f990396e',2.6)
        if(!m){
            const u=w*.812,v=h*.398,q=min(w*.105,r*.497)
            c.save()
            crop(c,u,v,q*.83)
            fill(c,u-q,v-q,2*q,2*q,'#10131b')
            for(let j=1;j<=4;j++)ring(c,u,v,q*j*.193,'#8f8c737b',.65)
            shape(c,[[u-q,v],[u+q,v]],null,'#8f8c73')
            shape(c,[[u,v-q],[u,v+q]],null,'#8f8c73')
            for(let i=0;i<3;i++){
                const points=[]
                for(let j=0;j<=110;j++){
                    const a=TAU*j/110
                    const l=q*(.5+.107*cos(6*a+pose*4)+.06*sin(15*a+t+i)+.048*i)
                    points.push([u+l*cos(a),v+l*sin(a)])
                }
                shape(c,points,null,i===0?'#f8da8f':'#daa65781',1.31)
            }
            shape(c,[[u,v],[u+q*cos(t*.57),v+q*sin(t*.57)]],null,'#ffb447')
            disc(c,u+(focusX-.5)*q*2.2,v+(focusY-.5)*q*2.2,3.6,'#ffd163')
            c.restore()
            const x=X-r*1.69
            fill(c,x-13,Y+r*(focusY-.5)*3,25,3,'#ffdf8b')
            press(c,round(100*zoom)+'%',u,h*.867,'600 18px monospace','#d2ad69','center')
        }
    }
    return {lens:true,repaint:'pigment.rgb*=vec3(.91,.83,.78);',label:'Select the objective and drag the slide to inspect the lattice.',resize,draw,down:aim,
        move(){if(p.pressed)aim()},
        key(k){if(k==='Home'){nx=.49;ny=.48;focus(0)}else focus(objective+step(k))}
    }
}
