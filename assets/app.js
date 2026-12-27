/* Theme switching for the homepage.
 *
 * index.html and assets/catalog.js hold the theme catalog (window.HOMEPAGE_THEMES) and pick the
 * opening theme before the page paints. This script adds the switcher, loads
 * the other themes as they are needed and animates every change.
 */
(function () {
    'use strict';

    var root = document.documentElement;
    var THEMES = window.HOMEPAGE_THEMES || [];
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var LOAD_TIMEOUT = 2500; // ms before falling back to system fonts

    var switching = false;
    var switcher = null;
    var toggle = null;
    var grid = null;
    var options = {};

    function theme(id) {
        for (var i = 0; i < THEMES.length; i++) {
            if (THEMES[i].id === id) return THEMES[i];
        }
        return null;
    }

    function current() {
        return root.getAttribute('data-theme');
    }

    function icon(name) {
        return '<svg class="icon" aria-hidden="true"><use href="#' + name + '"/></svg>';
    }

    function wait(ms) {
        return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }

    function savingData() {
        return !!(navigator.connection && navigator.connection.saveData);
    }

    /* ---- Loading a theme's files ---------------------------------------- */

    // Fonts and effects can arrive late. Never leave the page unstyled if
    // the essential stylesheet fails or times out.
    function loadTheme(id) {
        var spec = theme(id);
        var files = [loadSheet(id), loadFonts(spec.fonts || [])];
        if (spec.folio) files.push(loadSheet(id, true));
        if (spec.art) files.push(loadArtwork(spec));
        return Promise.race([Promise.all(files), wait(LOAD_TIMEOUT)]).then(function () {
            var link = themeSheet(id);
            return link && link.sheet;
        });
    }

    function themeSheet(id) {
        return document.querySelector('link[rel="stylesheet"][data-theme="' + window.homepageThemePath(theme(id)) + '"]');
    }

    function loadSheet(id, detail) {
        return new Promise(function (resolve) {
            var spec = theme(id);
            var link = detail ? document.querySelector('link[data-folio="' + spec.folio + '"]') : themeSheet(id);
            if (link) {
                if (link.sheet) resolve();
                else { link.addEventListener('load', resolve); link.addEventListener('error', resolve); }
                return;
            }
            link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = detail ? window.homepageFolioPath(spec, 'css') : window.homepageThemeSheet(spec);
            if (detail) link.dataset.folio = spec.folio;
            else link.dataset.theme = window.homepageThemePath(spec);
            link.onload = resolve;
            link.onerror = function () { link.remove(); resolve(); };
            document.head.appendChild(link);
        });
    }

    // A key names a font file: the family, the weight when the file only covers
    // that weight, and " i" for an italic file (see HOMEPAGE_FONT_FILES).
    function loadFonts(keys) {
        if (!document.fonts || !document.fonts.load) return Promise.resolve();
        return Promise.all(keys.map(function (key) {
            var parts = key.match(/^(.+?)(?:\s(\d{3}))?(\si)?$/);
            var spec = (parts[3] ? 'italic ' : '') + (parts[2] || '400') + ' 1em "' + parts[1] + '"';
            return document.fonts.load(spec, key.startsWith('Name ') ? '蔡明硕' : 'Aa').catch(function () {});
        }));
    }

    // Only the active theme owns a drawing surface or input listeners.
    var artworkScripts = {};
    var removeArtwork;

    function loadArtwork(spec) {
        if (!artworkScripts[spec.art]) {
            artworkScripts[spec.art] = new Promise(function (resolve) {
                var script = document.createElement('script');
                script.src = 'assets/themes/' + window.homepageThemePath(spec) + '.js?v=104';
                script.onload = function () { resolve(window[spec.art]); };
                script.onerror = function () {
                    delete artworkScripts[spec.art];
                    resolve(null);
                };
                document.head.appendChild(script);
            });
        }
        var base = artworkScripts[spec.art];
        if (!spec.folio) return base;
        return Promise.all([base, import('../' + window.homepageFolioPath(spec, 'js'))])
            .then(function (parts) {
                var render = parts[0], folio = parts[1];
                if (!render || !folio.mount) return render;
                return function (host, item) {
                    // Each scene can extend the original renderer, or own the
                    // whole stage. Both lifetimes end on the same navigation.
                    var stop, start = function (settings) {
                        stop = render(host, item, settings || {});
                    };
                    var release = folio.mount(host, item, start);
                    return function () {
                        if (typeof release === 'function') release();
                        if (typeof stop === 'function') stop();
                    };
                };
            }).catch(function (err) {
                console.warn('Could not load scene', spec.id, err);
                return base;
            });
    }

    function showArtwork(spec) {
        if (removeArtwork) removeArtwork();
        if (!spec.art) return;
        var host = document.createElement('div');
        host.className = (spec.collection || spec.id) + '-art';
        if (spec.label || spec.collection) {
            host.setAttribute('role', 'group');
            host.setAttribute('aria-label', spec.label || spec.note);
        } else host.setAttribute('aria-hidden', 'true');
        document.querySelector('.hero').appendChild(host);
        var stop;
        removeArtwork = function () {
            if (typeof stop === 'function') stop();
            host.remove();
            removeArtwork = null;
        };
        loadArtwork(spec).then(function (mount) {
            if (!host.isConnected) return;
            if (mount) stop = mount(host, spec);
            else host.classList.add('is-static');
        });
    }

    /* ---- Switching ------------------------------------------------------ */

    function applyTheme(id) {
        var spec = theme(id);
        if (!spec) return;
        window.setHomepageStyle(spec);
        showArtwork(spec);
        updateSwitcher(id);
        syncFeatures();
    }

    function switchTheme(id, origin, randomDraw) {
        if (!theme(id) || id === current() || switching) return;
        switching = true;
        root.classList.remove('theme-enter');
        switcher.classList.add('is-switching');
        var run = function () {
            root.classList.remove('theme-settled');
            applyTheme(id);
            if (remember && remember.getAttribute('aria-checked') === 'true') saveTheme(id);
            else if (!remember) {
                // The next/previous controls also work before opening the gallery.
                try { if (theme(localStorage.getItem(preference))) localStorage.setItem(preference, id); }
                catch (e) { /* Storage is optional. */ }
            }
            if (randomDraw) window.homepageShuffle.record(id);
            syncUrl(randomDraw ? null : id);
        };
        var settle = function () {
            switching = false;
            switcher.classList.remove('is-switching');
            // Style the new theme once while transitions are still off, then let them run.
            void document.body.offsetWidth;
            root.classList.add('theme-settled');
        };

        // Wait for the files before taking a snapshot. The old page stays
        // interactive and visible even when a connection is slow.
        loadTheme(id).then(function (sheet) {
            if (!sheet) {
                var label = switcher.querySelector('.theme-switcher-current');
                label.textContent = 'Load failed';
                setTimeout(function () { label.textContent = theme(current()).name; }, 2200);
                return;
            }
            if (!reduceMotion.matches && document.startViewTransition) {
                revealFrom(origin);
                return document.startViewTransition(run).finished;
            }
            if (reduceMotion.matches) return run();
            root.classList.add('theme-fading');
            return wait(170).then(run);
        }).finally(function () {
            settle();
            root.classList.remove('theme-fading');
        });
    }

    // Keep random visits reloadable. “Copy link” always names the active theme.
    function syncUrl(id) {
        if (!window.history || !history.replaceState) return;
        history.replaceState(null, '', location.pathname + location.search + (id ? '#theme=' + id : ''));
    }

    // Centre and radius of the circle the next theme sweeps in from: where the
    // visitor clicked, or the switcher button itself.
    function revealFrom(origin) {
        var box = toggle.getBoundingClientRect();
        var x = origin ? origin.x : box.left + box.width / 2;
        var y = origin ? origin.y : box.top + box.height / 2;
        var radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        root.style.setProperty('--vt-x', Math.round(x) + 'px');
        root.style.setProperty('--vt-y', Math.round(y) + 'px');
        root.style.setProperty('--vt-r', Math.ceil(radius) + 'px');
    }

    /* ---- Depth: elements that follow the pointer in 3D ------------------ */

    var tilted = [];
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    // A theme opts in from its own stylesheet, e.g.
    //   [data-theme="night"] { --tilt: '.entry, .hero'; --tilt-strength: 5; }
    // While the pointer is over one of those elements the script turns it
    // towards the pointer and updates --px and --py (pointer position in
    // percent) for a glare or a spotlight. The script eases the angle itself
    // and writes the transform inline, so a theme's own transitions cannot
    // turn the smooth return into a jump.
    function syncTilt() {
        tilted.forEach(function (el) {
            rest(el);
            el.removeEventListener('pointerenter', tiltStart);
        });
        tilted = [];
        if (reduceMotion.matches || !finePointer.matches) return;
        listed('--tilt').forEach(function (el) {
            el.classList.add('tilt');
            el.x = el.tx = el.y = el.ty = 0.5;
            el.addEventListener('pointerenter', tiltStart);
            tilted.push(el);
        });
    }

    function rest(el) {
        el.inside = false;
        cancelAnimationFrame(el.loop);
        el.loop = 0;
        el.x = el.tx = el.y = el.ty = 0.5;
        el.classList.remove('tilt', 'is-tilting');
        el.style.transform = '';
        ['--rx', '--ry', '--px', '--py'].forEach(function (name) { el.style.removeProperty(name); });
    }

    function tiltStart(event) {
        var el = this;
        if (el.inside) return;
        var css = getComputedStyle(el);
        el.inside = true;
        // Measured before the element starts turning: it is the box to judge
        // "still over it" by, not the tilted outline.
        el.box = el.getBoundingClientRect();
        el.reach = parseFloat(css.getPropertyValue('--tilt-strength')) || 6;
        el.perspective = parseFloat(css.getPropertyValue('--tilt-perspective')) || 1000;
        aim(el, event.clientX, event.clientY);
        el.classList.add('is-tilting');
        turn(el);
    }

    // One listener for every element: the pointer is followed on the document,
    // so it is still tracked after the tilted edge has slipped away from it.
    function tiltTrack(event) {
        tilted.forEach(function (el) {
            if (!el.inside) return;
            var box = el.box;
            var x = (event.clientX - box.left) / box.width;
            var y = (event.clientY - box.top) / box.height;
            if (x < -0.04 || x > 1.04 || y < -0.04 || y > 1.04) tiltStop.call(el);
            else aim(el, event.clientX, event.clientY);
        });
    }

    function within(low, high, value) { return Math.min(high, Math.max(low, value)); }

    function aim(el, clientX, clientY) {
        var box = el.box;
        el.tx = within(0, 1, (clientX - box.left) / box.width);
        el.ty = within(0, 1, (clientY - box.top) / box.height);
        turn(el);
    }

    function tiltStop() {
        var el = this;
        el.inside = false;
        el.tx = el.ty = 0.5;
        el.classList.remove('is-tilting');
        turn(el);
    }

    function tiltStopAll() { tilted.forEach(tiltStop); }

    // Eases the angle towards its target, quick while the pointer is over the
    // element and slower on the way back, and rests as soon as it arrives.
    function turn(el) {
        if (el.loop) return;
        el.loop = requestAnimationFrame(function step() {
            var dx = el.tx - el.x, dy = el.ty - el.y;
            if (Math.abs(dx) < 0.003 && Math.abs(dy) < 0.003) {
                el.x = el.tx;
                el.y = el.ty;
                el.loop = 0;
            } else {
                var ease = el.inside ? 0.26 : 0.12;
                el.x += dx * ease;
                el.y += dy * ease;
                el.loop = requestAnimationFrame(step);
            }
            var rx = (0.5 - el.y) * el.reach * 2;
            var ry = (el.x - 0.5) * el.reach * 2;
            el.style.setProperty('--px', (el.x * 100).toFixed(1) + '%');
            el.style.setProperty('--py', (el.y * 100).toFixed(1) + '%');
            el.style.setProperty('--rx', rx.toFixed(2) + 'deg');
            el.style.setProperty('--ry', ry.toFixed(2) + 'deg');
            el.style.transform = 'perspective(' + el.perspective + 'px) rotateX(' + rx.toFixed(3) + 'deg) rotateY(' + ry.toFixed(3) + 'deg)';
        });
    }

    /* ---- Features a theme opts into ------------------------------------- */

    // Beside the tilt, a theme may list elements for these, each with a quoted
    // selector list on its token block (listed() reads it):
    //   --reveal   They get the class will-reveal at once if they start below
    //              the viewport, and is-seen the first time they scroll into
    //              view: a theme brings them in from a resting state then.
    //   --deck     They are the slides of a deck: the arrow keys, Page Up and
    //              Page Down, Space, Home and End move from one to the next.
    // And two switches:
    //   --scroll-track: on   keeps --scroll (0 to 1: how far down the page the
    //              viewport is) and --scrolled (px from the top) on <html>.
    //   .section-nav   index.html holds four links to the sections, hidden
    //              until a theme styles them; the one in view gets
    //              aria-current="true".
    // All of it is off under reduced motion where that means movement.

    function listed(name) {
        var spec = getComputedStyle(root).getPropertyValue(name).trim().replace(/^['"]|['"]$/g, '');
        var found = [];
        if (!spec || spec === 'none') return found;
        spec.split(',').forEach(function (part) {
            try { Array.prototype.push.apply(found, document.querySelectorAll(part.trim())); }
            catch (e) { /* not a selector this browser knows */ }
        });
        return found;
    }

    // Only update the decorative layers while the opening is in view.
    var motionFrame = 0, motionX = 0, motionY = 0, heroVisible = true;
    var heroObserver;
    function followPointer(event) {
        if (event.pointerType === 'touch' || !heroVisible) return;
        motionX = within(-1, 1, event.clientX * 2 / innerWidth - 1);
        motionY = within(-1, 1, event.clientY * 2 / innerHeight - 1);
        if (motionFrame) return;
        motionFrame = requestAnimationFrame(function () {
            motionFrame = 0;
            root.style.setProperty('--motion-x', motionX.toFixed(3));
            root.style.setProperty('--motion-y', motionY.toFixed(3));
        });
    }

    function clearParallax() {
        cancelAnimationFrame(motionFrame);
        motionFrame = 0;
        root.style.removeProperty('--motion-x');
        root.style.removeProperty('--motion-y');
    }

    function syncParallax() {
        clearParallax();
        document.removeEventListener('pointermove', followPointer);
        if (heroObserver) heroObserver.disconnect();
        if (reduceMotion.matches || !finePointer.matches || savingData()) return;
        if (['scrollworld', 'swiss', 'chalkboard', 'promax'].indexOf(current()) < 0) return;
        heroVisible = true;
        if ('IntersectionObserver' in window) {
            if (!heroObserver) heroObserver = new IntersectionObserver(function (entries) {
                heroVisible = entries[entries.length - 1].isIntersecting;
                if (!heroVisible) clearParallax();
            });
            heroObserver.observe(document.querySelector('.name'));
        }
        document.addEventListener('pointermove', followPointer, {passive: true});
    }

    function syncFeatures() {
        syncParallax();
        syncTilt();
        syncScrollTrack();
        syncDeck();
        syncReveal();
        syncSectionNav();
    }

    var scrollTracked = false, scrollFrame = 0;

    function syncScrollTrack() {
        var on = !reduceMotion.matches && getComputedStyle(root).getPropertyValue('--scroll-track').trim() === 'on';
        if (on === scrollTracked) return;
        scrollTracked = on;
        if (on) window.addEventListener('scroll', trackScroll, { passive: true });
        else {
            window.removeEventListener('scroll', trackScroll);
            root.style.removeProperty('--scroll');
            root.style.removeProperty('--scrolled');
        }
        trackScroll();
    }

    function trackScroll() {
        if (scrollFrame) return;
        scrollFrame = requestAnimationFrame(function () {
            scrollFrame = 0;
            if (!scrollTracked) return;
            var top = window.pageYOffset || root.scrollTop;
            var range = root.scrollHeight - root.clientHeight;
            root.style.setProperty('--scroll', (range > 0 ? within(0, 1, top / range) : 0).toFixed(4));
            root.style.setProperty('--scrolled', Math.round(top) + 'px');
        });
    }

    var deck = [];

    function syncDeck() { deck = listed('--deck'); }

    function deckKeys(event) {
        if (root.classList.contains('preview-open') || !deck.length || event.altKey || event.ctrlKey || event.metaKey || isOpen()) return;
        var target = event.target instanceof Element ? event.target : null;
        if (target && target.closest('input, textarea, select, [contenteditable]')) return;
        // Space presses the control that has the focus.
        if (event.key === ' ' && target && target.closest('a, button')) return;
        var step = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ' ': 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[event.key];
        if (event.key === ' ' && event.shiftKey) step = -1;
        var index = -1, distance = Infinity;
        deck.forEach(function (el, i) {
            var gap = Math.abs(el.getBoundingClientRect().top);
            if (gap < distance) { distance = gap; index = i; }
        });
        if (event.key === 'Home') index = 0;
        else if (event.key === 'End') index = deck.length - 1;
        else if (step) index = within(0, deck.length - 1, index + step);
        else return;
        event.preventDefault();
        deck[index].scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    }

    var revealing = [], revealObserver = null;

    function syncReveal() {
        revealing.forEach(function (el) { el.classList.remove('will-reveal', 'is-seen'); if (revealObserver) revealObserver.unobserve(el); });
        revealing = [];
        if (reduceMotion.matches || !('IntersectionObserver' in window)) return;
        var edge = root.clientHeight;
        listed('--reveal').forEach(function (el) {
            // Only what starts out of sight waits; the rest is simply there.
            if (el.getBoundingClientRect().top >= edge) { el.classList.add('will-reveal'); revealing.push(el); }
        });
        if (!revealing.length) return;
        if (!revealObserver) revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-seen');
                revealObserver.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -6% 0px' });
        revealing.forEach(function (el) { revealObserver.observe(el); });
    }

    var navObserver = null;

    function syncSectionNav() {
        var nav = document.querySelector('.section-nav');
        if (!nav) return;
        if (navObserver) { navObserver.disconnect(); navObserver = null; }
        var links = nav.querySelectorAll('a[href^="#"]');
        Array.prototype.forEach.call(links, function (link) { link.removeAttribute('aria-current'); });
        if (getComputedStyle(nav).display === 'none' || !('IntersectionObserver' in window)) return;
        var inView = {};
        navObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) { inView[entry.target.id] = entry.isIntersecting; });
            // The section crossing the middle of the viewport is the current one;
            // above the first section (the intro) none is.
            var shown = false;
            Array.prototype.forEach.call(links, function (link) {
                if (!shown && inView[link.getAttribute('href').slice(1)]) { link.setAttribute('aria-current', 'true'); shown = true; }
                else link.removeAttribute('aria-current');
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        Array.prototype.forEach.call(links, function (link) {
            var section = document.getElementById(link.getAttribute('href').slice(1));
            if (section) navObserver.observe(section);
        });
    }

    /* ---- Switcher ------------------------------------------------------- */

    var panel, search, filters, remember, copy, guide;
    var group = 'All', visible = [];
    var preference = 'homepage.theme';
    var peekTimer;

    function stepTheme(direction) {
        var active = theme(current());
        var list = active.series && search && search.value === active.series
            ? THEMES.filter(function (item) { return item.series === active.series; }) : THEMES;
        var next = (list.indexOf(active) + direction + list.length) % list.length;
        if (isOpen()) close();
        switchTheme(list[next].id);
    }

    function stepButton(direction) {
        var button = document.createElement('button');
        var label = direction < 0 ? 'Previous theme' : 'Next theme';
        var key = direction < 0 ? '[' : ']';
        button.className = 'theme-switcher-step';
        button.type = 'button';
        button.setAttribute('aria-label', label);
        button.setAttribute('aria-keyshortcuts', key);
        button.title = label + '  ' + key;
        button.innerHTML = icon('i-theme-up');
        button.addEventListener('click', function () { stepTheme(direction); });
        return button;
    }

    function buildSwitcher() {
        switcher = document.createElement('div');
        switcher.className = 'theme-switcher';

        toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'theme-switcher-toggle';
        toggle.setAttribute('aria-haspopup', 'dialog');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-controls', 'theme-switcher-panel');
        toggle.innerHTML = icon('i-palette') + '<span class="theme-switcher-current" role="status"></span>' + icon('i-theme-up');
        toggle.addEventListener('click', function () { isOpen() ? close() : open(); });

        panel = document.createElement('div');
        panel.className = 'theme-switcher-panel';
        panel.id = 'theme-switcher-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', 'Themes');
        panel.setAttribute('inert', '');

        document.addEventListener('pointerdown', function (event) {
            if (isOpen() && !switcher.contains(event.target)) close();
        });
        document.addEventListener('focusin', function (event) {
            if (isOpen() && !switcher.contains(event.target)) close();
        });
        switcher.addEventListener('keydown', onKeydown);
        reduceMotion.addEventListener('change', function () { syncFeatures(); });
        finePointer.addEventListener('change', syncTilt);
        finePointer.addEventListener('change', syncParallax);
        root.addEventListener('pointerleave', clearParallax);
        window.addEventListener('blur', clearParallax);

        document.addEventListener('keydown', function (event) {
            if (isOpen() || switching || event.defaultPrevented || event.isComposing || event.repeat ||
                event.metaKey || event.ctrlKey || event.altKey || event.shiftKey ||
                !['[', ']'].includes(event.key) || document.querySelector('dialog[open]') ||
                event.target.isContentEditable || event.target.closest('input,textarea,select')) return;
            event.preventDefault();
            stepTheme(event.key === '[' ? -1 : 1);
        });
        var dock = document.createElement('div');
        dock.className = 'theme-switcher-dock';
        dock.append(stepButton(-1), toggle, stepButton(1));
        switcher.appendChild(dock);
        switcher.appendChild(panel);
        document.body.appendChild(switcher);
    }

    // Defer gallery markup and thumbnails until the first open.
    function buildGallery() {
        panel.innerHTML =
            '<div class="theme-switcher-head">' +
                '<p class="theme-switcher-title">Themes <small role="status"></small></p>' +
                '<button type="button" class="theme-switcher-guide" aria-pressed="false" aria-label="Larger previews and interaction tips" title="Larger previews and interaction tips">' +
                    icon('i-theme-guide') + icon('i-theme-tiles') + '</button>' +
                '<button type="button" class="theme-switcher-shuffle">' + icon('i-shuffle') + 'Surprise me</button>' +
                '<button type="button" class="theme-switcher-close" aria-label="Close themes">' + icon('i-theme-close') + '</button>' +
            '</div>' +
            '<label class="theme-switcher-search">' + icon('i-theme-search') +
                '<input type="search" autocomplete="off" spellcheck="false" aria-label="Search themes" placeholder="Search name, number or font" enterkeyhint="search">' +
            '</label>' +
            '<div class="theme-switcher-filters" role="group" aria-label="Filter themes"></div>' +
            '<div class="theme-switcher-grid" role="listbox" aria-label="Themes"></div>' +
            '<p class="theme-switcher-empty" hidden>No matching themes. <button type="button">Clear filters</button></p>' +
            '<div class="theme-switcher-foot">' +
                '<button type="button" class="theme-switcher-remember" role="switch" aria-checked="false">' +
                    '<span aria-hidden="true"></span>Remember my theme</button>' +
                '<button type="button" class="theme-switcher-copy">' + icon('i-theme-link') +
                    '<span role="status">Copy link</span></button>' +
            '</div>';
        guide = panel.querySelector('.theme-switcher-guide');
        guide.addEventListener('click', function () {
            var top = grid.getBoundingClientRect().top;
            var anchor = visible.find(function (option) { return option.getBoundingClientRect().bottom > top + 32; });
            setGuide(!panel.classList.contains('has-guide'));
            if (anchor) {
                grid.scrollTop = anchor.offsetTop - 4;
                setTabStop(anchor);
            }
        });
        copy = panel.querySelector('.theme-switcher-copy');
        if (!navigator.clipboard || !navigator.clipboard.writeText) copy.hidden = true;
        var clearMessage;
        copy.addEventListener('click', function () {
            var url = document.querySelector('link[rel="canonical"]').href + '#theme=' + current();
            function report(text) {
                var label = copy.querySelector('span');
                label.textContent = text;
                clearTimeout(clearMessage);
                clearMessage = setTimeout(function () { label.textContent = 'Copy link'; }, 2000);
            }
            navigator.clipboard.writeText(url).then(function () { report('Copied'); }, function () { report('Copy failed'); });
        });
        panel.querySelector('.theme-switcher-shuffle').addEventListener('click', shuffle);
        panel.querySelector('.theme-switcher-close').addEventListener('click', dismiss);
        search = panel.querySelector('input');
        search.addEventListener('input', filterThemes);
        filters = panel.querySelector('.theme-switcher-filters');
        var groups = new Set(['All']);
        THEMES.forEach(function (item) { groups.add(item.group); });
        groups.forEach(function (name) {
            var button = document.createElement('button');
            button.type = 'button';
            button.textContent = name;
            button.addEventListener('click', function () {
                group = name;
                filterThemes();
            });
            filters.appendChild(button);
        });
        panel.querySelector('.theme-switcher-empty button').addEventListener('click', function () {
            resetFilters();
            search.focus();
        });
        remember = panel.querySelector('.theme-switcher-remember');
        remember.addEventListener('click', function () {
            var enable = remember.getAttribute('aria-checked') === 'false';
            saveTheme(enable ? current() : null);
            // Return to a clean URL when unpinning a manually chosen theme.
            if (!enable && location.hash === '#theme=' + current()) {
                history.replaceState(null, '', location.pathname + location.search);
            }
        });

        grid = panel.querySelector('.theme-switcher-grid');
        // Only warm the next row or two. A hidden result should not fetch a preview.
        function revealPreview(shot) {
            var portrait = shot.previousElementSibling;
            portrait.srcset = portrait.dataset.src;
            shot.src = shot.dataset.src;
        }
        var previews = window.IntersectionObserver && new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var shot = entry.target;
                revealPreview(shot);
                previews.unobserve(shot);
            });
        }, { root: grid, rootMargin: '125px 0px' });
        THEMES.forEach(function (item, index) {
            var option = document.createElement('button');
            option.type = 'button';
            option.className = 'theme-switcher-option';
            option.setAttribute('role', 'option');
            option.dataset.themeId = item.id;
            option.title = item.name + ' — ' + item.note;
            option.innerHTML =
                '<span class="theme-switcher-swatch" aria-hidden="true"></span>' +
                '<span class="theme-switcher-name"></span>' +
                '<span class="theme-switcher-tip"></span>' +
                '<span class="theme-switcher-check" aria-hidden="true">' + icon('i-check') + '</span>';
            var swatch = option.firstChild;
            swatch.textContent = item.name.charAt(0);
            if (!savingData()) {
                var shot = document.createElement('img');
                shot.className = 'theme-switcher-shot';
                shot.alt = '';
                shot.loading = 'lazy';
                shot.decoding = 'async';
                shot.addEventListener('error', function () { shot.remove(); });
                shot.dataset.src = 'images/themes/' + item.id + '.webp?v=104';
                var picture = document.createElement('picture');
                var portrait = document.createElement('source');
                portrait.media = 'not all';
                portrait.dataset.src = 'images/themes/phone/' + item.id + '.webp?v=104';
                picture.appendChild(portrait);
                picture.appendChild(shot);
                swatch.appendChild(picture);
                if (previews) previews.observe(shot);
                else revealPreview(shot);
            }
            var number = String(index + 1).padStart(2, '0');
            option.querySelector('.theme-switcher-name').textContent = item.name;
            option.querySelector('.theme-switcher-tip').textContent = item.note;
            option.querySelector('.theme-switcher-name').dataset.number = number;
            option.setAttribute('aria-label', item.name + ', ' + number + ' of ' + THEMES.length);
            option.setAttribute('aria-description', item.note);
            option.addEventListener('click', function (event) {
                var box = option.getBoundingClientRect();
                var origin = event.clientX || event.clientY ? { x: event.clientX, y: event.clientY }
                    : { x: box.left + box.width / 2, y: box.top + box.height / 2 };
                dismiss();
                switchTheme(item.id, origin);
            });
            // A deliberate hover warms one theme. Sweeping past rows or typing
            // a query must not fetch dozens of stylesheets and font families.
            function peek() {
                clearTimeout(peekTimer);
                if (savingData() || !finePointer.matches || item.id === current()) return;
                peekTimer = setTimeout(function () {
                    loadSheet(item.id);
                    loadFonts(item.fonts || []);
                }, 160);
            }
            option.addEventListener('pointerenter', peek);
            option.addEventListener('pointerleave', function () { clearTimeout(peekTimer); });
            option.addEventListener('focus', function () { setTabStop(option); });
            grid.appendChild(option);
            options[item.id] = option;
        });
        updateSwitcher(current());
    }

    function saveTheme(id) {
        try {
            if (id) localStorage.setItem(preference, id);
            else localStorage.removeItem(preference);
            remember.setAttribute('aria-checked', String(!!id));
        } catch (e) { remember.hidden = true; }
    }

    function setGuide(show) {
        panel.classList.toggle('has-guide', show);
        // Only loaded rows can request a new image when switching views.
        grid.querySelectorAll('source').forEach(function (portrait) {
            portrait.media = show ? '(max-width: 510px)' : 'not all';
        });
        guide.setAttribute('aria-pressed', String(show));
        guide.title = show ? 'Compact previews' : 'Larger previews and interaction tips';
    }

    function galleryLink() {
        return location.hash.match(/^#themes(?:=(series-\d+|guide))?$/);
    }

    function resetFilters(query) {
        group = 'All';
        search.value = query || '';
        filterThemes();
    }

    function filterThemes() {
        clearTimeout(peekTimer);
        var words = search.value.toLowerCase().trim().split(/\s+/);
        Array.prototype.forEach.call(filters.children, function (button) {
            button.setAttribute('aria-pressed', String(button.textContent === group));
        });
        visible = [];
        THEMES.forEach(function (item, index) {
            var text = [item.name, item.group, item.note, item.id, item.alias, (item.fonts || []).join(' ')].join(' ').toLowerCase();
            var match = (group === 'All' || group === item.group) &&
                words.every(function (word) {
                    if (/^#?\d{1,3}$/.test(word)) return index + 1 === Number(word.replace('#', ''));
                    return item.series === word || text.indexOf(word) !== -1;
                });
            var option = options[item.id];
            option.hidden = !match;
            if (match) visible.push(option);
        });
        var count = visible.length;
        grid.hidden = !count;
        panel.querySelector('.theme-switcher-empty').hidden = !!count;
        panel.querySelector('small').textContent = count;
        setTabStop(visible.includes(options[current()]) ? options[current()] : visible[0]);
        grid.scrollTop = 0;
    }

    function setTabStop(option) {
        visible.forEach(function (item) { item.tabIndex = item === option ? 0 : -1; });
    }

    function isOpen() {
        return switcher.classList.contains('is-open');
    }

    function open() {
        if (switching) return;
        if (!grid) buildGallery();
        try { remember.setAttribute('aria-checked', String(!!theme(localStorage.getItem(preference)))); }
        catch (e) { remember.hidden = true; }
        switcher.classList.add('is-open');
        panel.removeAttribute('inert');
        toggle.setAttribute('aria-expanded', 'true');
        // Keep the series on reopening, until the search field is cleared.
        var link = galleryLink();
        var query = link ? link[1] : search.value === theme(current()).series && search.value;
        if (link) setGuide(query === 'guide');
        resetFilters(query === 'guide' ? '' : query);
        if (!visible.length) resetFilters();
        var selected = options[current()].hidden ? visible[0] : options[current()];
        selected.focus({ preventScroll: true });
        grid.scrollTop = selected.offsetTop - (grid.clientHeight - selected.offsetHeight) / 2;
    }

    function close() {
        if (galleryLink()) syncUrl(current());
        clearTimeout(peekTimer);
        switcher.classList.remove('is-open');
        panel.setAttribute('inert', '');
        toggle.setAttribute('aria-expanded', 'false');
    }

    function dismiss() {
        close();
        toggle.focus({ preventScroll: true });
    }

    function shuffle() {
        if (switching) return;
        var filtered = visible.length > 1 && visible.length < THEMES.length;
        var id;
        if (filtered) {
            // A category or series is a separate, explicitly limited search.
            var others = visible.filter(function (option) { return option.dataset.themeId !== current(); });
            id = others[Math.floor(Math.random() * others.length)].dataset.themeId;
        } else {
            id = window.homepageShuffle.pick(current()).id;
        }
        dismiss();
        switchTheme(id, null, !filtered);
    }

    function onKeydown(event) {
        if (!isOpen() || event.isComposing || event.metaKey || event.altKey || event.ctrlKey) return;
        var key = event.key;
        if (key === 'Escape') {
            event.preventDefault();
            dismiss();
            return;
        }
        if (event.target === search) {
            if (!visible.length) return;
            if (key === 'Enter') visible[0].click();
            else if (key === 'ArrowDown') visible[0].focus();
            else if (key === 'ArrowUp') visible[visible.length - 1].focus();
            else return;
        } else if (key.length === 1 && key !== ' ') {
            search.focus();
            search.value = key === '/' ? '' : key;
            filterThemes();
        } else {
            var index = visible.indexOf(event.target);
            if (index === -1) return;
            var columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
            var steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns };
            if (key === 'Home') index = 0;
            else if (key === 'End') index = visible.length - 1;
            else if (key === 'ArrowUp' && index < columns) index = -1;
            else if (key in steps) index = within(0, visible.length - 1, index + steps[key]);
            else return;
            (index < 0 ? search : visible[index]).focus();
        }
        event.preventDefault();
    }

    function updateSwitcher(id) {
        var spec = theme(id);
        switcher.querySelector('.theme-switcher-current').textContent = spec.name;
        toggle.setAttribute('aria-label', 'Theme: ' + spec.name + '. Change theme.');
        toggle.title = 'Browse ' + THEMES.length + ' themes';
        if (copy) {
            copy.title = 'Copy a link to ' + spec.name;
            copy.querySelector('span').textContent = 'Copy link';
        }
        Object.keys(options).forEach(function (key) {
            options[key].setAttribute('aria-selected', String(key === id));
        });
    }

    function afterLoad() {
        // The opening stylesheet may have arrived after the script.
        syncFeatures();
    }

    /* ---- Content that keeps itself current ------------------------------ */

    // Newsprint masthead, in the reader's time zone.
    function updateClock() {
        var now = new Date();
        root.style.setProperty('--os-date', '"' + now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + '"');
        root.style.setProperty('--os-weekday', '"' + now.toLocaleDateString('en-US', { weekday: 'long' }) + '"');
    }

    function ordinal(number) {
        var suffix = ['th', 'st', 'nd', 'rd'];
        var tail = number % 100;
        return number + (suffix[(tail - 20) % 10] || suffix[tail] || suffix[0]);
    }

    function updateDates() {
        var now = new Date();
        Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (el) {
            el.textContent = String(now.getFullYear());
        });
        // The year of study follows the enrolment date, so it never goes stale.
        Array.prototype.forEach.call(document.querySelectorAll('.study-year[data-since]'), function (el) {
            var since = el.getAttribute('data-since').split('-');
            var months = (now.getFullYear() - Number(since[0])) * 12 + now.getMonth() - (Number(since[1]) - 1);
            var year = Math.floor(months / 12) + 1;
            el.textContent = months < 0 || year > 6 ? '' : ordinal(year) + '-year';
        });
    }

    /* ---- Start ---------------------------------------------------------- */

    function init() {
        if (!THEMES.length) return;
        buildSwitcher();
        applyTheme(current());
        if (galleryLink()) open();
        updateDates();
        updateClock();
        document.addEventListener('visibilitychange', updateClock);
        window.addEventListener('hashchange', function () {
            var asked = (location.hash.match(/(?:^#|&)theme=([a-z0-9-]+)/) || [])[1];
            if (galleryLink()) open();
            else if (asked) switchTheme(asked);
        });
        if (document.readyState === 'complete') afterLoad();
        else window.addEventListener('load', afterLoad);
        document.addEventListener('pointermove', tiltTrack);
        document.addEventListener('keydown', deckKeys);
        window.addEventListener('resize', trackScroll);
        document.documentElement.addEventListener('pointerleave', tiltStopAll);
        window.addEventListener('scroll', tiltStopAll, { passive: true });
        window.addEventListener('blur', tiltStopAll);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
