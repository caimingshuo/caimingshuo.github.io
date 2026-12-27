// Two independently rotating ink plates. Draw the paths once at each size,
// then composite them with CSS so pointer motion never redraws the rosette.
window.HomepageRiso = function (host) {
    'use strict';
    const orange = document.createElement('canvas');
    const blue = document.createElement('canvas');
    const hot = orange.getContext('2d');
    const cold = blue.getContext('2d');
    if (!hot || !cold) return;
    const press=document.createElement('label');
    press.innerHTML='Print<input type="range" min="0" max="100" value="0" aria-label="Ink plate separation">Split';
    const slider=press.querySelector('input');
    slider.oninput=()=>host.style.setProperty('--split',slider.valueAsNumber/100);
    host.append(orange,blue,press);
    const tau = Math.PI * 2;
    const ink = getComputedStyle(host);
    const red = ink.getPropertyValue('--orange');
    const navy = ink.getPropertyValue('--fg');

    function prepare(ctx, size) {
        ctx.canvas.width = ctx.canvas.height = size;
        ctx.translate(size/2, size/2);
        ctx.scale(size/600,size/600);
    }
    function paint() {
        const size = Math.min(1450, Math.ceil(host.clientWidth * 2.5));
        if (!size || orange.width === size) return;
        prepare(hot, size);
        prepare(cold, size);
        // An eccentric sun with a halftone edge, laid down in vermilion.
        hot.fillStyle = red;
        hot.save();
        hot.translate(29,-19);
        hot.rotate(.42);
        hot.beginPath();
        hot.arc(0,0,221,0,tau);
        hot.clip();
        hot.fillRect(-222,-222,444,201);
        for (let y=-24; y<225; y+=5) {
            const radius = 3.99 - 3.5 * ((y+24)/249);
            hot.beginPath();
            for (let x=-220; x<=220; x+=5) {
                hot.moveTo(x+radius,y);
                hot.arc(x,y,radius,0,tau);
            }
            hot.fill();
        }
        hot.restore();

        // Each ellipse advances around the ring and turns about its own axis.
        cold.strokeStyle = navy;
        cold.lineWidth = 1.95;
        for (let i=0; i<186; i++) {
            const a = tau*i/186;
            const b = a+.74+.62*Math.sin(3*a+.5);
            const r = 162+18*Math.sin(3*a-1.2);
            cold.beginPath();
            cold.ellipse(r*Math.cos(a), r*Math.sin(a), 118, 62, b, 0, tau);
            cold.stroke();
        }
        // A registration rosette cut out of the centre of the first plate.
        hot.globalCompositeOperation = 'destination-out';
        hot.beginPath();
        for (let j=0; j<24; j++) {
            const a = tau*j/24, r = j%2 ? 15 : 35;
            hot.lineTo(r*Math.cos(a),r*Math.sin(a));
        }
        hot.closePath();
        hot.fill();
    }
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(host);
    return () => observer.disconnect();
};
