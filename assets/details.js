// The links still open their original files without JS, or on a modified click.
(() => {
    const root = document.documentElement;
    if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
    const viewer = document.createElement('dialog');
    viewer.className = 'media-viewer';
    viewer.setAttribute('aria-labelledby', 'media-title');
    viewer.innerHTML = '<div class="media-header"><h2 id="media-title"></h2>' +
        '<button type="button" aria-label="Close preview" autofocus><svg class="icon" aria-hidden="true"><use href="#i-theme-close"/></svg></button></div>' +
        '<div class="media-body"></div><div class="media-actions"><a></a><a>Open original ↗</a></div>';
    const body = viewer.querySelector('.media-body');
    const [related, original] = viewer.querySelectorAll('a');
    viewer.querySelector('button').onclick = () => viewer.close();
    viewer.addEventListener('click', e => {
        if (e.target !== viewer) return;
        const box = viewer.getBoundingClientRect();
        if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) viewer.close();
    });
    viewer.addEventListener('close', () => {
        root.classList.remove('preview-open');
        const video = body.querySelector('video');
        if (video) {
            video.pause();
            video.removeAttribute('src');
            video.load();
        }
        body.replaceChildren();
    });
    document.body.append(viewer);
    function preview(link, movie) {
        if (!link) return;
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', e => {
            if (e.button || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
            e.preventDefault();
            viewer.dataset.kind = movie ? 'video' : 'qr';
            viewer.querySelector('h2').textContent = movie ? 'Emotional Persona' : 'WeChat · 蔡明硕';
            related.href = movie ? 'ep.html' : link.href;
            related.textContent = movie ? 'Project page →' : 'Save QR code';
            if (movie) related.removeAttribute('download');
            else related.download = 'WeChat.jpg';
            original.href = link.href;
            const media = document.createElement(movie ? 'video' : 'img');
            if (movie) {
                media.controls = true;
                media.playsInline = true;
                media.autoplay = true;
            } else {
                media.alt = 'Scan with WeChat to add Mingshuo Cai';
            }
            media.src = link.href;
            body.replaceChildren(media);
            root.classList.add('preview-open');
            viewer.showModal();
        });
    }
    preview(document.querySelector('a[href="images/WeChat.jpg"]'), false);
    preview(document.querySelector('a[href="videos/show.mp4"]'), true);
})();
