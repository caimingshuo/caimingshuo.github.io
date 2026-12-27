// The cover text and the destination always come from the real bibliography.
window.HomepageEditorial = function (host) {
    'use strict';
    const links = [...document.querySelectorAll('.entry-title .entry-main')];
    if (!links.length) return;
    const palettes = [
        ['#d43319','#fff2ce','#351109'], ['#134b6c','#b9e9e0','#072736'],
        ['#dadac0','#16382c','#c44a1b'], ['#281545','#efd8d9','#fb8158'],
        ['#f6bb45','#452231','#fceecf'], ['#303832','#f5da76','#a4c9d7'],
        ['#c2d7ef','#10274d','#8f2027'], ['#30434c','#fde5c0','#e65b40']
    ];
    const small = matchMedia('(prefers-reduced-motion: reduce)');
    const str = n => String(n).padStart(2,'0');
    host.innerHTML = '<div class="ed-shelf"><div class="ed-rack"></div></div>' +
        '<div class="ed-pager"><button type="button" aria-label="Previous cover">←</button>' +
        '<span aria-live="polite"></span><button type="button" aria-label="Next cover">→</button></div>';
    const shelf=host.firstElementChild,rack=shelf.firstElementChild;
    const [prev,next]=host.querySelectorAll('button');
    const caption=host.querySelector('span');
    let current=0, drag, dragged=false;
    // Original line engravings for the eight covers. The curves follow
    // the same ink separations as the typographic furniture.
    function print(canvas,id) {
        const c=canvas.getContext('2d');
        if(!c)return;
        const [,paper,ink]=palettes[id%8];
        const {PI,cos,sin}=Math;
        c.scale(2,2); c.translate(180,105);
        c.strokeStyle=paper; c.lineWidth=1.12;
        for(let i=0;i<66;i++){
            c.beginPath();
            const u=i/65, a=u*PI;
            if(id===0) {
                const x=100*(u-.5);
                c.ellipse(x,0,64+20*sin(2*a),94-16*cos(a),a*.72-.9,0,2*PI);
            } else if(id===1) {
                for(let n=0;n<=100;n++) {
                    const t=n/100;
                    c.lineTo(t*348-174,(u-.5)*122+58*sin(5*t+3.9*u)*sin(t*PI));
                }
            } else if(id===2) {
                c.rect(-105+78*u,-88+90*u,142,82);
            } else if(id===3) {
                c.moveTo(-156+309*u,100);c.quadraticCurveTo(170*cos(a),-110,-146+268*u,-77);
            } else if(id===4) {
                c.ellipse(85*cos(a*2),36*sin(a*2),71,55,2*a,0,2*PI);
            } else if(id===5) {
                c.moveTo(118*sin(a*2),90*cos(a*2));c.lineTo(-140*cos(3*a),77*sin(a));
            } else if(id===6) {
                c.moveTo(-110,85-163*u);c.bezierCurveTo(110,113,94-260*u,-104,131,90-168*u);
            } else {
                c.rect(-145+86*u,-91+59*u,235-103*u,180-139*u);
            }
            c.stroke();
        }
        c.beginPath();c.fillStyle=ink;c.arc(117,58,29,0,2*PI);c.fill();
        c.beginPath();c.strokeStyle=paper;c.arc(112,52,29,0,2*PI);c.stroke();
    }
    const books=links.map((link,i)=>{
        const book=document.createElement('a');
        const [stock,ink,spine]=palettes[i%8];
        book.className='ed-book';
        book.style.setProperty('--stock',stock);
        book.style.setProperty('--ink',ink);
        book.style.setProperty('--ed-edge',spine);
        book.href=link.getAttribute('href');
        book.setAttribute('aria-label','Open '+link.textContent);
        book.innerHTML='<span class="ed-imprint"><i></i><b></b></span><strong></strong>' +
            '<canvas width="720" height="420" aria-hidden="true"></canvas><span class="ed-credit"></span>';
        book.querySelector('i').textContent=link.closest('#publications')?'Publication':'Project';
        book.querySelector('b').textContent=str(i+1);
        const parts=link.textContent.split(': ');
        book.querySelector('strong').textContent=parts[0];
        book.querySelector('.ed-credit').textContent=parts[1]||'Mingshuo Cai';
        print(book.querySelector('canvas'),i);
        rack.append(book);
        return book;
    });
    function show(index) {
        current=(index+links.length)%links.length;
        books.forEach((book,i)=>{
            const side=(i-current+12)%8-4, rank=Math.abs(side);
            book.dataset.rank=rank;
            book.style.setProperty('--side',side);
            book.style.setProperty('--distance',rank);
            book.style.setProperty('--turn',Math.sign(side));
            book.tabIndex=rank?-1:0;
            book.setAttribute('aria-label',(rank?'Select ':'Open ')+links[i].textContent);
        });
        const type=links[current].closest('#publications')?'Paper':'Project';
        caption.textContent=type+'   '+str(current+1)+' / '+str(links.length);
    }
    function turn(d) {show(current+d);}
    shelf.onclick=e=>{
        const book=e.target.closest('a');
        if(!book)return;
        if(dragged && e.detail) {e.preventDefault();dragged=false;return;}
        if(book!==books[current]) {e.preventDefault();show(books.indexOf(book));}
    };
    prev.onclick=()=>turn(-1);
    next.onclick=()=>turn(1);
    host.onkeydown=e=>{
        if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
            const follow=e.target.classList.contains('ed-book');
            turn(e.key==='ArrowLeft'?-1:1);
            if(follow)books[current].focus({preventScroll:true});
            e.preventDefault();
        }
    };
    shelf.ondragstart=e=>e.preventDefault();
    shelf.onpointerdown=e=>{
        dragged=false;
        if (e.isPrimary && !e.button) drag={x:e.clientX,id:e.pointerId};
    };
    shelf.onpointermove=e=>{
        if(!small.matches && e.pointerType==='mouse'){
            const r=shelf.getBoundingClientRect();
            rack.style.transform='rotateY('+((e.clientX-r.left)/r.width-.5)*10+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*9+'deg)';
        }
        if(!drag||drag.id!==e.pointerId)return;
        if(Math.abs(e.clientX-drag.x)>15) {
            drag.moved=dragged=true;
            shelf.setPointerCapture(e.pointerId);
        }
    };
    shelf.onpointerup=e=>{
        if(drag?.moved && drag.id===e.pointerId)turn(e.clientX>drag.x?-1:1);
        drag=null;
    };
    shelf.onpointercancel=()=>{drag=null;};
    shelf.onpointerleave=()=>{rack.style.transform='';if(!drag?.moved)drag=null;};
    show(0);

};
