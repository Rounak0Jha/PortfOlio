const DATA = {"photos": [["gallery-2.webp", "City from above"], ["gallery-11.webp", "A different perspective"], ["gallery-7.webp", "Architecture"], ["gallery-4.webp", "City streets"], ["gallery-12.webp", "Beyond the horizon"], ["gallery-8.webp", "Quiet moments"], ["gallery-5.webp", "Across the water"], ["gallery-10.webp", "City lights"], ["personal-2.webp", "A quieter moment"], ["gallery-3-upright.webp", "Night shore"], ["gallery-13.webp", "Little moments"], ["gallery-14.webp", "City nights"]], "skills": [["C / C++", "Algorithms, functions and terminal programs", "Hangman / DSA"], ["Python", "Programming fundamentals and automation", "Experiments"], ["HTML / CSS / JS", "Interfaces and creative interaction", "NEXUS / NOT-Ed"], ["Flutter / Dart", "Mobile application development", "pkt_monii"], ["Supabase / Vercel", "Database-backed web apps and deployment", "NOT-Ed"], ["DSA", "Data structures and problem-solving", "Learning in progress"]], "labels": ["Identity", "Curiosity", "Personal edition", "Function / Form", "Development", "Projects", "Toolkit", "Life", "Gallery", "Signature"]};
'use strict';
const photoRatios = { "gallery-6.webp": 2.2099, "gallery-13.webp": 0.5622, "personal-2.webp": 0.4479, "gallery-10.webp": 0.75, "gallery-2.webp": 1.7738, "gallery-9.webp": 1.3333, "portrait-new-1.webp": 0.4481, "gallery-3-upright.webp": 2.2069, "gallery-11.webp": 0.4481, "gallery-7.webp": 0.4464, "gallery-8.webp": 0.5622, "personal-1-frame.webp": 0.604, "travel.webp": 1.4694, "gallery-1.webp": 2.2069, "gallery-4.webp": 2.2099, "gallery-12.webp": 0.5625, "gallery-14.webp": 0.4481, "portrait-new-2.webp": 0.4481, "gallery-5.webp": 2.2099, "fitness.webp": 0.4481 };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const chapters = $$('.chapter'), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), range = (p, a, b) => clamp((p - a) / (b - a)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const systemReduce = matchMedia('(prefers-reduced-motion: reduce)');
let reduced = systemReduce.matches, active = -1, raf = 0, manual = {}, currentP = 0, layoutDirty = true;
const island = $('#island'), nav = $('#nav'), settings = $('#settings');
const stages = chapters.map(s => $('.stage', s)), navLinks = $$('.nav-grid a'), percentLabel = $('#percent'), progressBar = $('.island-progress');
let lastPercent = -1;
function selectPressed(selector, key, value) { $$(selector).forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === String(value)))); }
function panel(which) { nav.hidden = which !== 'nav'; settings.hidden = which !== 'settings'; $('#menu-toggle').setAttribute('aria-expanded', String(!nav.hidden)); $('#grid-toggle').setAttribute('aria-expanded', String(!nav.hidden)); $('#settings-toggle').setAttribute('aria-expanded', String(!settings.hidden)); }
$('#menu-toggle').onclick = $('#grid-toggle').onclick = () => panel(nav.hidden ? 'nav' : null);
$('#settings-toggle').onclick = () => panel(settings.hidden ? 'settings' : null);
$$('.island a').forEach(a => a.addEventListener('click', () => panel(null)));
document.addEventListener('pointerdown', e => { if (!e.target.closest('.island'))
    panel(null); });
document.addEventListener('keydown', e => { if (e.key === 'Escape')
    panel(null); });
function go(i) { panel(null); chapters[i].scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' }); }
$('#settings-replay').onclick = () => { go(9); replay(); };
$('#fullscreen').onclick = async () => { try {
    if (document.fullscreenElement)
        await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen)
        await document.documentElement.requestFullscreen();
    else
        $('#fullscreen span').textContent = 'Unavailable';
}
catch {
    $('#fullscreen span').textContent = 'Unavailable';
} };
document.addEventListener('fullscreenchange', () => $('#fullscreen span').textContent = document.fullscreenElement ? 'Exit' : '↗');
function setReduced(v) { reduced = v; document.documentElement.classList.toggle('reduce-motion', v); $('#motion-toggle').setAttribute('aria-pressed', String(v)); $('#motion-toggle span').textContent = v ? 'On' : 'Off'; if (v && active === 9) {
    finaleStart = performance.now() - 8000;
    requestTick();
} requestTick(); }
$('#motion-toggle').onclick = () => setReduced(!reduced);
systemReduce.addEventListener('change', e => setReduced(e.matches));
// Sound is preferred on by default. Respect browser autoplay policy and saved opt-out.
const audio = $('#soundtrack'), soundButton = $('#sound');
const mutedIcon = '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>', soundIcon = '<path d="M3 9h4l5-4v14l-5-4H3zM16 9q4 3 0 6m3-9q7 6 0 12"/>';
let wantsSound = true, pendingSound = null, soundGeneration = 0, soundBlocked = false, retryTimer = 0, recoveryCount = 0;
try { wantsSound = localStorage.getItem('portfolio-sound') !== 'off'; } catch {}
// Set audible volume before play: mobile Safari may ignore scripted volume changes.
audio.volume = .5;
function syncSound() {
    const playing = !audio.paused && !audio.ended && !audio.error;
    soundButton.setAttribute('aria-pressed', String(wantsSound));
    soundButton.setAttribute('aria-label', !wantsSound ? 'Turn soundtrack on' : playing ? 'Turn soundtrack off' : 'Play soundtrack');
    soundButton.title = !wantsSound ? 'Turn soundtrack on' : playing ? 'Turn soundtrack off' : soundBlocked ? 'Tap to play soundtrack' : 'Sound enabled · loading';
    soundButton.querySelector('svg').innerHTML = wantsSound ? soundIcon : mutedIcon;
}
function startSound(trusted = false) {
    if (!wantsSound || (!audio.paused && !audio.error) || (pendingSound && !trusted)) return;
    if (soundBlocked && !trusted) return;
    if (audio.error && trusted) audio.load();
    const generation = ++soundGeneration;
    soundBlocked = false;
    // Call play synchronously inside the trusted gesture, even if an earlier attempt is pending.
    let attempt;
    try { attempt = audio.play(); } catch { soundBlocked = true; syncSound(); return; }
    pendingSound = Promise.resolve(attempt);
    pendingSound.then(() => { if (!wantsSound) audio.pause(); })
        .catch(error => { if (generation === soundGeneration) soundBlocked = error.name === 'NotAllowedError'; })
        .finally(() => { if (generation === soundGeneration) { pendingSound = null; syncSound(); } });
    syncSound();
}
function recoverSound() {
    if (!wantsSound || soundBlocked || recoveryCount >= 2 || retryTimer) return;
    retryTimer = setTimeout(() => {
        retryTimer = 0;
        if (!wantsSound || soundBlocked || (!audio.error && audio.readyState >= 3)) return;
        recoveryCount++;
        const position = audio.currentTime;
        ++soundGeneration; pendingSound = null;
        audio.load();
        if (position > 0) audio.addEventListener('loadedmetadata', () => { try { audio.currentTime = position; } catch {} }, {once:true});
        startSound();
    }, 4500);
}
for (const event of ['playing','pause','ended','error','waiting','stalled','canplay']) audio.addEventListener(event, () => {
    if (event === 'playing') { clearTimeout(retryTimer); retryTimer = 0; recoveryCount = 0; soundBlocked = false; }
    if (['error','waiting','stalled'].includes(event)) recoverSound();
    syncSound();
});
function unlockSound(e) {
    if (!e.isTrusted || e.target.closest?.('#sound')) return;
    // Mouse activation is pointerdown; touch activation is pointerup/touchend.
    if (e.type === 'pointerdown' && e.pointerType !== 'mouse') return;
    startSound(true);
}
for (const event of ['pointerdown','pointerup','touchend','keydown','click']) document.addEventListener(event, unlockSound, {passive:true});
soundButton.onclick = () => {
    if (wantsSound && audio.paused) { recoveryCount = 0; startSound(true); return; }
    wantsSound = !wantsSound;
    try { localStorage.setItem('portfolio-sound', wantsSound ? 'on' : 'off'); } catch {}
    if (wantsSound) { recoveryCount = 0; startSound(true); }
    else { ++soundGeneration; pendingSound = null; clearTimeout(retryTimer); retryTimer = 0; audio.pause(); }
    syncSound();
};
window.addEventListener('online', () => { if (wantsSound) { recoveryCount = 0; startSound(); } });
syncSound(); if (wantsSound) startSound();
// Photo viewer. Delegation also covers gallery items and changing spreads.
const modal = $('#modal'), modalContent = $('#modal-content');
function showPhoto(src, caption) { modalContent.replaceChildren(); const img = new Image(), p = document.createElement('p'); img.decoding = "async"; img.src = src; img.alt = caption; p.textContent = caption; modalContent.append(img, p); if (!modal.open)
    modal.showModal(); }
document.addEventListener('click', e => { const b = e.target.closest('[data-image]'); if (b) {
    showPhoto(b.dataset.image, b.querySelector('img')?.alt || 'Photograph');
    return;
} });
$('.modal-close').onclick = () => modal.close();
modal.addEventListener('click', e => { if (e.target === modal)
    modal.close(); });
// Curiosity sculpture, responds to both pointer and scroll, and exposes the story behind the words.
const thoughts = ['Notice how a system behaves before trying to change it.', 'Ask why it works, what could fail and what could be improved.', 'Make something small, test it, and carry what you learn into the next idea.'];
function thought(i) { $('#thought-note').textContent = thoughts[i]; selectPressed('[data-thought]', 'thought', i); }
$$('[data-thought]').forEach(b => b.onclick = () => thought(+b.dataset.thought));
thought(0);
let mouseX = 0, mouseY = 0;
let heroPointer = 0;
$('.hero-art').addEventListener('pointermove', e => { if (reduced || e.pointerType === 'touch')
    return; let b = e.currentTarget.getBoundingClientRect(); heroPointer = clamp((e.clientX - b.left) / b.width - .5, -.5, .5); requestTick(); });
$('.hero-art').addEventListener('pointerleave', () => { heroPointer = 0; requestTick(); });
$('.sculpture').addEventListener('pointermove', e => { if (reduced || e.pointerType === 'touch')
    return; let r = e.currentTarget.getBoundingClientRect(); mouseX = (e.clientX - r.left) / r.width - .5; mouseY = (e.clientY - r.top) / r.height - .5; requestTick(); });
$('.sculpture').addEventListener('pointerleave', () => { mouseX = mouseY = 0; requestTick(); });
// Three physical-looking editorial spreads with an independently hinged right leaf.
const spreads = [['Never standing still.', 'Curiosity is a habit, not a destination. I enjoy taking initiative and turning ideas into experiences.', 'portrait-new-2.webp', 'A quieter perspective'], ['Beyond the horizon.', 'Travel, photography and new perspectives remind me that there is always more to learn.', 'gallery-12.webp', 'Beyond the horizon'], ['Always becoming.', 'Computer science is a starting point: I want to keep learning, experimenting and creating useful things.', 'gallery-11.webp', 'A different perspective']];
let spread = -1, bookTimer = 0;
function setSpread(i, animate = true) { i = clamp(i, 0, 2); if (spread === i)
    return; spread = i; clearTimeout(bookTimer); let [title, copy, src, caption] = spreads[i]; function update() { $('#book-title').textContent = title; $('#book-copy').textContent = copy; $('#book-img').src = 'public/' + src; $('#book-img').alt = caption; $('#book-photo').dataset.image = 'public/' + src; $('#book-caption').textContent = caption; } $('#book-count').textContent = `0${i + 1} / 03`; if (animate && !reduced) {
    foldPhotoLeaf();
    $('#book').classList.remove('turning');
    void $('#book').offsetWidth;
    $('#book').classList.add('turning');
    bookTimer = setTimeout(update, 200);
}
else
    update(); }
setSpread(0, false);
$$('[data-book]').forEach(b => b.onclick = () => { manual[2] = true; setSpread((spread + +b.dataset.book + 3) % 3); });
$('#form-range').oninput = e => { cancelAnimationFrame(formAnim); manual[3] = true; setFormProgress(+e.target.value); };
const steps = [['Imagine.', 'Start with a question worth exploring.', 'question = "What if?"\nideas = []', '?'], ['Explore.', 'Research the problem, test assumptions and find suitable tools.', 'for idea in ideas:\n    test(idea)', '↗'], ['Build.', 'Turn the idea into something that works.', 'function build() {\n  return prototype;\n}', '{ }'], ['Refine.', 'Find what fails, listen to feedback and improve.', 'if (!works) {\n  debug();\n  tryAgain();\n}', '↻'], ['Evolve.', 'Carry the lessons into the next experiment.', 'learn();\nmake();\nrepeat();', '+']];
let step = -1;
function setStep(i) { i = clamp(i, 0, 4); if (step === i)
    return; step = i; let [name, copy, code, symbol] = steps[i]; $('#step-num').textContent = `0${i + 1} / ${['THE BEGINNING', 'THE QUESTIONS', 'THE PROTOTYPE', 'THE DETAILS', 'THE NEXT IDEA'][i]}`; $('#step-name').textContent = name; $('#step-copy').textContent = copy; $('#step-code').textContent = code; $('#step-symbol').textContent = symbol; $('.process-meter').style.setProperty('--step-progress', `${(i + 1) * 20}%`); selectPressed('[data-step]', 'step', i); if (!reduced) {
    $('#step-name').classList.remove('change-in');
    void $('#step-name').offsetWidth;
    $('#step-name').classList.add('change-in');
} }
setStep(0);
$$('[data-step]').forEach(b => b.onclick = () => { manual[4] = true; setStep(+b.dataset.step); });
let work = 0;
function setWork(pos) { $('.work-track').classList.toggle('manual', !!manual[5]); pos = clamp(pos, 0, 3); work = Math.round(pos); $('.work-track').style.setProperty('--work-pos', pos); $('#work-count').textContent = `0${work + 1} / 04`; $$('.project').forEach((p, i) => { p.inert = i !== work; p.setAttribute('aria-hidden', String(i !== work)); }); }
setWork(0);
$$('[data-work]').forEach(b => b.onclick = () => { manual[5] = true; setWork((work + +b.dataset.work + 4) % 4); });
function trackPos(p, n) { let x = clamp(p) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; return clamp(i + ease(range(f, .57, .92)), 0, n - 1); }
let voice = false;
$('#voice-demo').onclick = () => { voice = !voice; $('.nexus-demo').classList.toggle('playing', voice); $('#voice-status').textContent = voice ? 'Simulated command received.' : 'Ready to explore.'; $('#voice-demo').textContent = voice ? 'Reset simulation' : 'Simulate command'; };
const noteStates = { Notes: 'Browse sample subject notes.', Syllabus: 'Organize topics by unit.', Resources: 'Collect helpful study links.', Progress: 'Track completed study tasks.' };
$$('[data-note]').forEach(b => b.onclick = () => $('#note-state').textContent = noteStates[b.dataset.note]);
let balance = 1240;
$('#expense').onclick = () => { balance -= 50; $('#balance').textContent = '₹ ' + balance.toLocaleString('en-IN'); $('#expense-state').textContent = 'SAMPLE EXPENSE RECORDED'; };
let guessed = new Set();
function word() { const answer = 'CODE'; $('#word').textContent = Array.from(answer, c => guessed.has(c) ? c : '_').join(' '); let won = Array.from(answer).every(c => guessed.has(c)); $('#game-state').textContent = won ? 'Solved! The word is CODE.' : 'Guess the four-letter word.'; $$('[data-letter]').forEach(b => b.disabled = guessed.has(b.dataset.letter) || won); }
$$('[data-letter]').forEach(b => b.onclick = () => { guessed.add(b.dataset.letter); word(); });
$('#game-reset').onclick = () => { guessed.clear(); word(); };
let selectedSkill = -1;
function skill(i) { if (selectedSkill === i)
    return; selectedSkill = i; const [title, copy, project] = DATA.skills[i]; $('#skill-title').textContent = title; $('#skill-copy').textContent = copy; $('#skill-project').textContent = project; selectPressed('[data-skill]', 'skill', i); $$('[data-wire]').forEach(p => p.classList.toggle('selected', +p.dataset.wire === i)); }
$$('[data-skill]').forEach(b => b.onclick = () => { manual[6] = true; skill(+b.dataset.skill); });
skill(0);
// Life: a scroll-driven, reversible photographic exhibition.
const lifeLayout = $('.life-layout');
const lifePhotos = $$('.photo', lifeLayout);
let lifeFocus = -1, lifeOffset = 0;
function focusLife(progress) {
    const next = (Math.min(3, Math.floor(clamp(progress) * 4)) + lifeOffset) % lifePhotos.length;
    if (next === lifeFocus) return;
    lifeFocus = next;
    lifePhotos.forEach((photo, i) => {
        photo.dataset.depth = (i - next + lifePhotos.length) % lifePhotos.length;
    });
    lifeLayout.dataset.focus = next;
    layoutDirty = true;
}
function changePerspective() {
    lifeOffset = (lifeOffset + 1) % lifePhotos.length;
    focusLife(currentP);
    $('.life-note h3').textContent = lifeOffset % 2 ? 'Stay curious.' : 'More than code.';
    requestTick();
}
focusLife(0);
lifeLayout.addEventListener('transitionend', e => {
    if (e.target.matches('.photo') && e.propertyName === 'width') {
        layoutDirty = true; requestTick();
    }
});
// Bounded gallery: no absolute positioning or off-screen photo stacks.
let galleryMode = 'canvas', galleryPage = 0, filmIndex = 0, lastGalleryKey = '';
const board = $('#gallery-board');
const galleryThumbs = {"gallery-1.webp": "gallery-1-800.webp", "gallery-10.webp": "gallery-10-800.webp", "gallery-11.webp": "gallery-11-800.webp", "gallery-12.webp": "gallery-12-800.webp", "gallery-13.webp": "gallery-13-800.webp", "gallery-14.webp": "gallery-14-800.webp", "gallery-2.webp": "gallery-2-800.webp", "gallery-3-upright.webp": "gallery-3-upright-800.webp", "gallery-4.webp": "gallery-4-800.webp", "gallery-5.webp": "gallery-5-800.webp", "gallery-6.webp": "gallery-6-800.webp", "gallery-7.webp": "gallery-7-800.webp", "gallery-8.webp": "gallery-8-800.webp", "gallery-9.webp": "gallery-9-800.webp", "personal-1-frame.webp": "personal-1-frame-800.webp", "personal-2.webp": "personal-2-800.webp"};
function makeFigure([src, caption], i) { const f = document.createElement('figure'); f.className = 'photo'; f.classList.toggle('wide-shot', i % 3 === 0); f.style.setProperty('--ratio', photoRatios[src] || 1); f.dataset.orientation = (photoRatios[src] || 1) > 1.2 ? 'landscape' : 'portrait'; const b = document.createElement('button'), img = new Image(), cap = document.createElement('figcaption'), a = document.createElement('span'); b.className = 'photo-hit'; b.dataset.image = 'public/' + src; b.setAttribute('aria-label', 'Open ' + caption); img.decoding = "async"; img.loading = "lazy"; img.fetchPriority = "low"; const thumb = galleryThumbs[src]; img.src = "public/" + (matchMedia("(max-width: 680px)").matches && thumb ? thumb : src); img.alt = caption; a.textContent = caption; b.append(img); cap.append(a); f.append(b, cap); return f; }
function showGallery(page = 0, mode = galleryMode) { if (mode === 'explore') {
    openExplore();
    return;
} closeExplore(); galleryMode = mode; if (mode === 'film')
    filmIndex = (Math.round(page) + 12) % 12;
else
    galleryPage = clamp(page, 0, 3); const key = mode + (mode === 'film' ? filmIndex : galleryPage); if (lastGalleryKey === key)
    return; lastGalleryKey = key; board.dataset.mode = mode; board.replaceChildren(); let indices = mode === 'index' ? Array.from({ length: 12 }, (_, i) => i) : mode === 'film' ? [(filmIndex + 11) % 12, filmIndex, (filmIndex + 1) % 12] : [galleryPage * 3, galleryPage * 3 + 1, galleryPage * 3 + 2]; for (let i of indices)
    board.append(makeFigure(DATA.photos[i], i)); board.dataset.group = String(galleryPage); requestAnimationFrame(fitGallery); if (mode === 'film') {
    const ratio = photoRatios[DATA.photos[filmIndex][0]] || 1;
    board.style.setProperty('--film-ratio', ratio);
} $('#gallery-count').textContent = mode === 'index' ? '12 / 12' : mode === 'film' ? `${String(filmIndex + 1).padStart(2, '0')} / 12` : `0${galleryPage + 1} / 04`; $('#gallery-hint').textContent = mode === 'index' ? 'Select to enlarge' : mode === 'film' ? 'Swipe or use arrows' : 'Drag or scroll · select to enlarge'; $$('[data-mode]').filter(b => b.tagName === 'BUTTON').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode))); $$('[data-gallery]').forEach(b => b.disabled = mode === 'index'); $('#settings-gallery span').textContent = { canvas: 'Canvas', film: 'Film strip', index: 'Index' }[mode]; layoutDirty = true; requestTick(); }
function changeGalleryMode(mode) { manual[8] = true; let page = mode === 'film' ? (galleryMode === 'film' ? filmIndex : galleryPage * 3 + 1) : galleryMode === 'film' ? Math.floor(filmIndex / 3) : galleryPage; showGallery(page, mode); }
showGallery();
$$('button[data-mode]').forEach(b => b.onclick = () => changeGalleryMode(b.dataset.mode));
$('#settings-gallery').onclick = () => { const modes = ['canvas', 'film', 'index', 'explore']; changeGalleryMode(modes[(modes.indexOf(galleryMode) + 1) % modes.length]); go(8); };
function advanceGallery(d) { if (galleryMode === 'explore') {
    panExplore(d * 280, 0);
    return;
} if (galleryMode === 'index')
    return; manual[8] = true; showGallery(galleryMode === 'film' ? (filmIndex + d + 12) % 12 : (galleryPage + d + 4) % 4); }
$$('[data-gallery]').forEach(b => b.onclick = () => advanceGallery(+b.dataset.gallery));
let pointerStart = null, suppressClick = false;
board.addEventListener('pointerdown', e => { if (galleryMode === 'explore')
    return; pointerStart = [e.clientX, e.clientY]; });
board.addEventListener('pointermove', e => { if (!pointerStart || reduced || galleryMode === 'index')
    return; let dx = e.clientX - pointerStart[0], dy = e.clientY - pointerStart[1]; if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8)
    board.style.setProperty('--drag', `${clamp(dx * .25, -50, 50)}px`); });
board.addEventListener('pointerup', e => { if (galleryMode === 'explore')
    return; board.style.setProperty('--drag', '0px'); if (pointerStart && Math.abs(e.clientX - pointerStart[0]) > 45 && Math.abs(e.clientX - pointerStart[0]) > Math.abs(e.clientY - pointerStart[1])) {
    suppressClick = true;
    advanceGallery(e.clientX < pointerStart[0] ? 1 : -1);
    setTimeout(() => suppressClick = false, 250);
} pointerStart = null; });
board.addEventListener('pointercancel', () => { pointerStart = null; board.style.setProperty('--drag', '0px'); });
board.addEventListener('click', e => { if (suppressClick) {
    e.preventDefault();
    e.stopPropagation();
} }, true);
board.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    advanceGallery(e.key === 'ArrowRight' ? 1 : -1);
} });
// Finale: reconstruct the portrait, expand it, then reveal the independent signature.
const canvas = $('#portrait-particles'), ctx = canvas.getContext('2d'), source = $('.finale-photo');
const finaleStage = $('.finale-stage'), finaleScene = $('#finale .stage');
const compactQuality = matchMedia('(max-width: 680px), (pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
document.documentElement.classList.toggle('economy-motion', compactQuality);
let points = [], ready = false, finaleStart = null, canvasW = 0, canvasH = 0;
function prepareFinalePortrait() {
    if (!source.naturalWidth || !source.naturalHeight) return;
    points = []; ready = false;
    const c = document.createElement('canvas'); c.width = compactQuality ? 130 : 260; c.height = Math.round(c.width * source.naturalHeight / source.naturalWidth);
    const x = c.getContext('2d'); x.drawImage(source, 0, 0, c.width, c.height);
    const pixels = x.getImageData(0, 0, c.width, c.height).data;
    let seed = 4819;
    const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let y = 0; y < c.height; y++) for (let a = 0; a < c.width; a++) {
        const k = (y * c.width + a) * 4;
        if (pixels[k + 3] < 175) continue;
        points.push({x:(a+.5)/c.width-.5,y:(y+.5)/c.height-.5,rx:random()*2-1,ry:random()*2-1,delay:random()*.35,r:.6+random()*.4,color:`rgb(${pixels[k]},${pixels[k+1]},${pixels[k+2]})`});
    }
    ready = true; canvas.dataset.particles = points.length; requestTick();
}
let portraitPrepQueued = false;
function queuePortraitPrep() {
    if (ready || portraitPrepQueued || !source.naturalWidth) return;
    portraitPrepQueued = true;
    const run = () => { portraitPrepQueued = false; if(!ready) prepareFinalePortrait(); };
    if ('requestIdleCallback' in window) requestIdleCallback(run,{timeout:1200}); else setTimeout(run,80);
}
source.addEventListener('load', queuePortraitPrep);
if (source.complete && source.naturalWidth) queuePortraitPrep();
function portraitSize(w,h,expansion) {
    const ratio = source.naturalHeight / source.naturalWidth;
    const start = Math.min(w*.78,h*.78/ratio);
    const end = Math.max(w,h/ratio)*1.06;
    return start+(end-start)*ease(expansion);
}
function portraitCenter(w,h,expansion) {
    const focus = getComputedStyle(source).objectPosition.split(/\s+/).map(v=>parseFloat(v)/100);
    const endW = Math.max(w,h/(source.naturalHeight/source.naturalWidth));
    const endH = endW*source.naturalHeight/source.naturalWidth;
    const f = ease(expansion)*1.06;
    return [w/2 + (w-endW)*((focus[0] ?? .5)-.5)*f, h/2 + (h-endH)*((focus[1] ?? .5)-.5)*f];
}
function drawParticles(formation, expansion) {
    const r = canvas.getBoundingClientRect(); if (!ready || !r.width || !r.height) return;
    const dpr = Math.min(devicePixelRatio || 1, compactQuality ? 1 : 1.75);
    const w = Math.round(r.width*dpr), h = Math.round(r.height*dpr);
    if (canvasW !== w || canvasH !== h) { canvasW = canvas.width = w; canvasH = canvas.height = h; }
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,r.width,r.height);
    const size = portraitSize(r.width,r.height,expansion), height = size*source.naturalHeight/source.naturalWidth;
    const [centerX,centerY] = portraitCenter(r.width,r.height,expansion);
    for (const a of points) {
        const f = ease(range(formation,a.delay,1));
        const x = a.x*size*f+a.rx*r.width*.46*(1-f)+r.width/2+(centerX-r.width/2);
        const y = a.y*height*f+a.ry*r.height*.48*(1-f)+r.height/2+(centerY-r.height/2);
        ctx.globalAlpha = .19+.81*f; ctx.fillStyle = a.color;
        const rr = Math.max(.45,size/(compactQuality?130:260)*.46*a.r);
        ctx.fillRect(x-rr,y-rr,rr*2,rr*2);
    }
    ctx.globalAlpha=1; canvas.dataset.progress=formation.toFixed(3); canvas.dataset.expansion=expansion.toFixed(3);
}
function replay() { finaleStart = performance.now() - (reduced ? 9000 : 0); requestTick(); }
function finale(t) {
    if (finaleStart === null) finaleStart = t;
    const elapsed = reduced ? 9000 : Math.max(0,t-finaleStart);
    const form = range(elapsed,0,1200), expansion = range(elapsed,650,2200);
    const photo = ready ? ease(range(elapsed,1400,2500)) : 1;
    const sig = ease(range(elapsed,2200,3900)), text = ease(range(elapsed,3200,4300));
    finaleStage.style.setProperty('--photo-alpha',photo);
    finaleStage.style.setProperty('--particle-alpha',ready ? 1-photo : 0);
    finaleStage.style.setProperty('--photo-scale',1.06 + .08*(1-ease(expansion)));
    finaleStage.style.setProperty('--sig-alpha',ease(range(elapsed,2100,2450)));
    finaleStage.style.setProperty('--closing-alpha',text);
    finaleStage.style.setProperty('--sig-visible',elapsed>=2100?'visible':'hidden');
    finaleStage.style.setProperty('--sig-events',text>.8?'auto':'none');
    finaleStage.style.setProperty('--signature-offset',1-sig);
    finaleStage.classList.toggle('energy-ready', elapsed >= 3900 && !reduced);
    if (!reduced && elapsed<2500 && ready) drawParticles(form,expansion);
    return elapsed<4400;
}
const NS = 'http://www.w3.org/2000/svg';
const threadCache = new WeakMap();
function threadLayout(s) { const svg = $('.thread', s), stage = stages[+s.dataset.index], box = stage.getBoundingClientRect(); if (!box.width || !box.height)
    return; let c = threadCache.get(s); if (!c) {
    let defs = document.createElementNS(NS, 'defs'), mask = document.createElementNS(NS, 'mask');
    mask.id = 'route-mask-' + s.dataset.index;
    mask.setAttribute('maskUnits', 'userSpaceOnUse');
    mask.setAttribute('x', '0');
    mask.setAttribute('y', '0');
    mask.setAttribute('width', '1000');
    mask.setAttribute('height', '650');
    defs.append(mask);
    svg.prepend(defs);
    let dots = document.createElementNS(NS, 'g');
    dots.classList.add('thread-dots');
    svg.append(dots);
    $$('path', svg).forEach(p => p.setAttribute('mask', 'url(#' + mask.id + ')'));
    dots.setAttribute('mask', 'url(#' + mask.id + ')');
    // A single visual traveller rides the existing, content-masked route.
    const voyager = document.createElementNS(NS, 'g');
    voyager.classList.add('route-voyager');
    voyager.setAttribute('mask', 'url(#' + mask.id + ')');
    const marker = document.createElementNS(NS, 'g');
    for (const cls of ['voyager-halo','voyager-orbit','voyager-core']) {
        const circle = document.createElementNS(NS, 'ellipse');
        circle.setAttribute('class',cls); marker.append(circle);
    }
    voyager.append(marker); svg.append(voyager);
    c = { mask, dots, pts: [], voyager, marker, path: $('.ink',svg), length: $('.ink',svg).getTotalLength() };
    threadCache.set(s, c);
} function rect(x, y, w, h, fill) { let e = document.createElementNS(NS, 'rect'); for (let [k, v] of Object.entries({ x, y, width: w, height: h, fill }))
    e.setAttribute(k, v); return e; } c.mask.replaceChildren(rect(0, 0, 1000, 650, 'white')); const protect = [...s.querySelectorAll('h1,h2,h3,h4,p,.eyebrow,.micro,figcaption,.photo-hit,.demo,.control-row,.book,.typewall,.formword,.process-list,.process-poster,.network-core,.skill-node,.gallery-modes,.gallery-bottom,.signature,.socials,.hero-title,.word-art')]; const sx = 1000 / box.width, sy = 650 / box.height; let exclusions = []; for (let e of protect) {
    if (!e.getClientRects().length)
        continue;
    let q = e.getBoundingClientRect();
    if (q.width < 1 || q.height < 1)
        continue;
    const margin = s.id === 'finale' ? 16 : 5;
    let a = { x: (q.left - box.left - margin) * sx, y: (q.top - box.top - margin) * sy, w: (q.width + 2*margin) * sx, h: (q.height + 2*margin) * sy };
    exclusions.push(a);
    c.mask.append(rect(a.x, a.y, a.w, a.h, 'black'));
} // Keep the seam endpoints clear even when content overlaps the route mask.
 c.mask.append(rect(470,0,60,24,'white'), rect(470,626,60,24,'white'));
 // Keep the traveller circular in screen pixels, even on narrow viewports.
 // A non-scaling SVG stroke measures dashes in screen space. Cache the
 // scaled arc length so the traveller and the ink use the same distance.
 const scaleKey=`${box.width.toFixed(2)}:${box.height.toFixed(2)}`;
 if(c.scaleKey!==scaleKey){
    c.scaleKey=scaleKey; c.arc=[{d:0,l:0}];
    let prev=c.path.getPointAtLength(0), total=0;
    for(let k=1;k<=180;k++){
        const d=c.length*k/180, pt=c.path.getPointAtLength(d);
        total+=Math.hypot((pt.x-prev.x)/sx,(pt.y-prev.y)/sy);
        c.arc.push({d,l:total});prev=pt;
    }
    c.screenLength=total;
    c.path.style.setProperty('--route-dash', String(total/c.length));
 }
 const radii = [9,6,2.8];
 [...c.marker.children].forEach((e,i)=>{e.setAttribute('rx',radii[i]*sx);e.setAttribute('ry',radii[i]*sy);});
 c.dots.replaceChildren(); c.pts = []; let path = $('.ink', svg), len = path.getTotalLength(); for (let k of [.14, .32, .52, .72, .9]) {
    let pt = path.getPointAtLength(len * k);
    if (exclusions.some(a => pt.x > a.x - 7 && pt.x < a.x + a.w + 7 && pt.y > a.y - 7 && pt.y < a.y + a.h + 7))
        continue;
    let dot = document.createElementNS(NS, 'circle');
    dot.setAttribute('cx', pt.x);
    dot.setAttribute('cy', pt.y);
    dot.setAttribute('r', 4);
    dot.dataset.at = k;
    c.dots.append(dot);
    c.pts.push(dot);
} }
function updateThread(s, p, isVisible) { const c = threadCache.get(s); if (!c)
    return; c.pts.forEach(dot => dot.classList.toggle('reached', p >= +dot.dataset.at));
    // The marker follows the existing draw progress. Fade at shared endpoints,
    // keeping both route segments intact during sticky-stage handoff.
    const i=+s.dataset.index, stage=stages[i];
    if (isVisible === undefined) { const visible=stage.getBoundingClientRect(); isVisible=visible.bottom>0 && visible.top<innerHeight; }
    const show=!reduced && i!==9 && isVisible;
    if(c.lastDraw===p && c.lastShow===show)return; c.lastDraw=p;c.lastShow=show;
    c.voyager.style.opacity=show?String(clamp((1-p)/.07)*clamp(p/.12)):'0';
    if(show){
        const target=c.screenLength*p, arc=c.arc;
        let lo=0,hi=arc.length-1;
        while(hi-lo>1){const mid=(lo+hi)>>1;if(arc[mid].l<target)lo=mid;else hi=mid;}
        const a=arc[lo],b=arc[hi],f=(target-a.l)/Math.max(.0001,b.l-a.l);
        const pt=c.path.getPointAtLength(a.d+(b.d-a.d)*f);c.marker.setAttribute('transform',`translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);}
}
window.addEventListener('resize', () => { layoutDirty = true; requestTick(); requestAnimationFrame(fitGallery); });
// The background thread is distinct per scene, shares its endpoint and grows with local scroll.
function motion(i, p) { const s = chapters[i], stage = stages[i], q = p; stage.style.setProperty('--travel', reduced ? .5 : q); stage.style.setProperty('--exit', reduced ? 0 : ease(range(q, .76, 1))); stage.style.setProperty('--enter', reduced ? 1 : ease(range(q, 0, .23))); if (i === 0) {
    stage.style.setProperty('--art-shift', `${reduced ? 0 : heroPointer * 18}px`);
} const spatial = reduced ? .5 : q; stage.style.setProperty('--dash', 1 - (reduced ? 1 : clamp(.12 + p * .88))); if (i === 0) {
    let f = reduced ? 0 : 1 - ease(range(q, 0, .36)), out = reduced ? 0 : ease(range(q, .8, 1));
    $$('.hero-portrait .photo-hit,.hero-side .landscape .photo-hit').forEach((e, j) => e.style.setProperty('--fragment-shift', `${(j ? -1 : 1) * (f * 3 + heroPointer * 5) + out * 2}px`));
}
else if (i === 1) {
    $('.sculpture-words').style.setProperty('--sculpt-y', `${-9 + spatial * 19 + (reduced ? 0 : mouseX * 14)}deg`);
    $('.sculpture-words').style.setProperty('--sculpt-x', `${5 + (reduced ? 0 : mouseY * -10)}deg`);
    $$('.extrude').forEach((e, j) => e.style.setProperty('--letter-rotate', `${reduced ? 0 : Math.sin(q * Math.PI + j) * 9}deg`));
}
else if (i === 2) {
    $('.book').style.setProperty('--book-y', `${-6 + spatial * 12}deg`);
    if (!manual[2])
        setSpread(Math.min(2, Math.floor(q * 3)), true);
}
else if (i === 3) {
    if (!manual[3]) {
        let f = reduced ? 100 : Math.round(ease(range(q, .04, .82)) * 100);
        setFormProgress(f);
    }
}
else if (i === 4) {
    if (!manual[4])
        setStep(Math.min(4, Math.floor(q * 5)));
    $('.process-poster').style.setProperty('--orbit', `${spatial * 100}deg`);
}
else if (i === 5) {
    if (!manual[5])
        setWork(reduced ? Math.min(3, Math.floor(q * 4)) : trackPos(q, 4));
    $$('.demo').forEach(e => e.style.setProperty('--demo-y', `${-6 + spatial * 10}deg`));
}
else if (i === 6) {
    $('.network').style.setProperty('--wire', 1 - ease(range(q, 0, .55)));
    if (!manual[6])
        skill(Math.min(5, Math.floor(q * 6)));
    $$('.skill-node').forEach((e, j) => e.style.setProperty('--node-y', `${reduced ? 0 : Math.sin(q * Math.PI + j) * 3}px`));
}
else if (i === 7) {
    focusLife(q);
    $$('.life-layout .photo-hit').forEach((e, j) => e.style.setProperty('--fragment-shift', `${reduced ? 0 : (j % 2 ? 1 : -1) * (1 - ease(range(q, 0, .32))) * 7}px`));
}
else if (i === 8) {
    if (!manual[8])
        showGallery(Math.min(3, Math.floor(q * 4)), "canvas");
} stage.style.setProperty('--bridge', reduced ? 0 : ease(range(p, .68, 1))); if (i === 0)
    applyVector(p); }
function tick(t) { raf = 0; const top = scrollY, vh = innerHeight, mid = top + vh * .45; const metrics = chapters.map((s,i) => ({top:s.offsetTop,height:s.offsetHeight, bounds:stages[i].getBoundingClientRect(), w:stages[i].clientWidth,h:stages[i].clientHeight})); let idx = metrics.findIndex(s => mid >= s.top && mid < s.top + s.height); if (idx < 0)
    idx = top <= 0 ? 0 : chapters.length - 1; const s = chapters[idx], stage = stages[idx]; let p = clamp((top - metrics[idx].top) / Math.max(1, metrics[idx].height - metrics[idx].h)); currentP = p; if (idx !== active) {
    layoutDirty = true;
    if (active >= 0)
        chapters[active].classList.remove('active');
    active = idx;
    if(idx>0) warmChapters(idx);
    s.classList.add('active');
    $('#current-name').textContent = DATA.labels[idx];
    $('#chapter-number').textContent = `${String(idx + 1).padStart(2, '0')} / ${chapters.length}`;
    navLinks.forEach((a, i) => { a.classList.toggle('active', i === idx); if (i === idx)
        a.setAttribute('aria-current', 'location');
    else
        a.removeAttribute('aria-current'); });
    if (idx === 9)
        replay();
} ; let total = clamp(top / Math.max(1, document.documentElement.scrollHeight - innerHeight)); const percent = Math.round(total * 100); if (percent !== lastPercent) {
    lastPercent = percent;
    percentLabel.textContent = percent + '%';
    progressBar.setAttribute('aria-valuenow', percent);
} updateContext(idx); island.style.setProperty('--progress', `${total * 100}%`); motion(idx, p); if (layoutDirty) {
    threadLayout(s);
    layoutDirty = false;
} // Update every route independently of the active chapter's content animation.
for (let i = 0; i < chapters.length; i++) {
    const chapter = chapters[i], stage = stages[i];
    const m = metrics[i], progress = clamp((top - m.top) / Math.max(1, m.height - m.h));
    const draw = reduced ? 1 : .12 + progress * .88;
    stage.style.setProperty('--dash', 1 - draw);
    const visible = m.bounds.bottom > 0 && m.bounds.top < vh;
    if (!threadCache.has(chapter) && visible) threadLayout(chapter);
    updateThread(chapter, draw, visible);
    updateGravity(i, progress, visible, m.w, m.h);
}
updateContinuity(top,idx);
if (idx === 9 && finale(t))
    requestTick(); }
function requestTick() { if (!raf)
    raf = requestAnimationFrame(tick); }
window.addEventListener('scroll', requestTick, { passive: true });
setReduced(reduced);
requestTick();
const ctxButton = $('#context-action');
let lastContext = '';
function updateContext(i) { const actions = ['Explore curiosity', 'Change thought', 'Turn magazine page', 'Transform typography', 'Next milestone', 'Next project', 'Next technology', 'Change perspective', 'Change gallery mode', 'Replay signature']; let label = actions[i]; if (i === 8)
    label += ' · ' + galleryMode; if (label === lastContext)
    return; lastContext = label; ctxButton.title = label; ctxButton.setAttribute('aria-label', label); const icons = ['M5 12h14m-6-6 6 6-6 6', 'M12 3v18M3 12h18m-13-4 8 8m0-8-8 8', 'M4 5h7v14H4zM13 5h7v14h-7', 'M4 6h16M4 12h16M4 18h16', 'M4 12h16m-6-6 6 6-6 6', 'M3 6h18v12H3zM8 21h8', 'M5 5h4v4H5zM15 15h4v4h-4zM9 9l6 6', 'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4', 'M3 4h18v16H3zM9 4v16m6-16v16', 'M20 12a8 8 0 1 1-2-5m2-4v6h-6']; ctxButton.querySelector('path').setAttribute('d', icons[i]); island.dataset.scene = i; }
ctxButton.onclick = () => { switch (active) {
    case 0:
        go(1);
        break;
    case 1: {
        let a = $('[data-thought][aria-pressed=true]');
        thought((+(a?.dataset.thought || 0) + 1) % 3);
        break;
    }
    case 2:
        manual[2] = true;
        setSpread((spread + 1) % 3);
        break;
    case 3:
        manual[3] = true;
        animateForm(+$('#form-range').value < 50 ? 100 : 0);
        break;
    case 4:
        manual[4] = true;
        setStep((step + 1) % 5);
        break;
    case 5:
        manual[5] = true;
        setWork((work + 1) % 4);
        break;
    case 6:
        manual[6] = true;
        skill((selectedSkill + 1) % 6);
        break;
    case 7:
        changePerspective();
        break;
    case 8: {
        const modes = ['canvas', 'film', 'index', 'explore'];
        changeGalleryMode(modes[(modes.indexOf(galleryMode) + 1) % modes.length]);
        break;
    }
    case 9:
        replay();
        break;
} };
// Adjacent sticky stages share exactly the same midpoint colours.
const palettes = chapters.map(s => {
    const style = getComputedStyle(s);
    return { bg: style.getPropertyValue('--bg').trim(), line: style.getPropertyValue('--line').trim() };
});
function midpoint(a, b) {
    const rgb = v => v.slice(1).match(/../g).map(x => parseInt(x, 16));
    return '#' + rgb(a).map((v, i) => Math.round((v + rgb(b)[i]) / 2).toString(16).padStart(2, '0')).join('');
}
chapters.forEach((s, i) => {
    const here = palettes[i], prev = palettes[Math.max(0,i-1)], next = palettes[Math.min(chapters.length-1,i+1)];
    s.style.setProperty('--entry-canvas', midpoint(prev.bg, here.bg));
    s.style.setProperty('--exit-canvas', midpoint(here.bg, next.bg));
    const svg = $('.thread', s), defs = document.createElementNS(NS, 'defs');
    const gradient = document.createElementNS(NS, 'linearGradient');
    gradient.id = `route-paint-${i}`;
    gradient.setAttribute('gradientUnits', 'userSpaceOnUse');
    gradient.setAttribute('x1','0'); gradient.setAttribute('x2','0');
    gradient.setAttribute('y1','0'); gradient.setAttribute('y2','650');
    [[0,midpoint(prev.line,here.line)],[.17,here.line],[.83,here.line],[1,midpoint(here.line,next.line)]].forEach(([offset,color]) => {
        const stop = document.createElementNS(NS,'stop');
        stop.setAttribute('offset',offset); stop.setAttribute('stop-color',color); gradient.append(stop);
    });
    defs.append(gradient); svg.prepend(defs);
    svg.style.setProperty('--route-paint', `url(#${gradient.id})`);
});

function fitGallery() { if (galleryMode === 'explore')
    return; const figs = $$('.photo', board); if ((galleryMode === 'canvas' || galleryMode === 'film') && innerWidth > 680 && figs.length === 3) {
    const gap = 12, pad = 12, availableW = board.clientWidth - 2 * pad - 2 * gap, availableH = board.clientHeight - 40;
    const ratios = figs.map(f => parseFloat(f.style.getPropertyValue('--ratio')) || 1);
    const weights = galleryMode === 'film' ? [.78, 1, .78] : [1, 1, 1];
    const height = Math.max(20, Math.min(availableH, availableW / ratios.reduce((a, r, i) => a + r * weights[i], 0)));
    figs.forEach((f, i) => { const h = height * weights[i], w = h * ratios[i], hit = $('.photo-hit', f), cap = $('figcaption', f); f.style.width = w + 'px'; f.style.height = (h + 25) + 'px'; hit.style.width = w + 'px'; hit.style.height = h + 'px'; cap.style.width = w + 'px'; });
    return;
} for (const f of $$('.photo', board)) {
    if (!f.clientWidth || !f.clientHeight)
        continue;
    const ratio = parseFloat(f.style.getPropertyValue('--ratio')) || 1, hit = $('.photo-hit', f), caption = $('figcaption', f);
    let maxW = Math.max(12, f.clientWidth - 8), maxH = Math.max(12, f.clientHeight - 32), w = Math.min(maxW, maxH * ratio), h = w / ratio;
    hit.style.width = w + 'px';
    hit.style.height = h + 'px';
    caption.style.width = w + 'px';
} }
if ('ResizeObserver' in window)
    new ResizeObserver(() => requestAnimationFrame(fitGallery)).observe(board);
// V12: a bounded viewport onto a repeating, draggable photographic world.
// A single tile per photograph is repositioned modulo the world's dimensions.
function closeExplore() { const state = board._explore; if (!state)
    return; cancelAnimationFrame(state.raf); state.dispose?.(); board._explore = null; board.style.removeProperty('--drag'); }
function openExplore() {
    if (board._explore)
        return;
    galleryMode = 'explore';
    lastGalleryKey = 'explore';
    manual[8] = true;
    board.dataset.mode = 'explore';
    board.replaceChildren();
    const state = { x: 0, y: 0, z: 1, vx: 0, vy: 0, raf: 0, tiles: [], drag: null, moved: false };
    board._explore = state;
    const world = document.createElement('div');
    world.className = 'free-world';
    board.append(world);
    const W = 1120, H = 740;
    const rows = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]];
    const gap = 20, rowH = 210;
    rows.forEach((indices, row) => { const ratios = indices.map(i => photoRatios[DATA.photos[i][0]] || 1), total = ratios.reduce((a, b) => a + b, 0), height = Math.min(rowH, (W - gap * (indices.length + 1)) / total); const widths = ratios.map(r => r * height); let x = (W - widths.reduce((a, b) => a + b, 0) - gap * (indices.length - 1)) / 2; indices.forEach((i, k) => { const item = DATA.photos[i], f = makeFigure(item, i), width = widths[k], h = height + 28, y = row * (rowH + 36) + (rowH - height) / 2; f.classList.add('free-tile'); f.style.width = width + 'px'; f.style.height = h + 'px'; const hit = $('.photo-hit', f); hit.style.width = width + 'px'; hit.style.height = height + 'px'; world.append(f); state.tiles.push({ f, x: x + width / 2, y: y + h / 2, w: width, h }); x += width + gap; }); });
    const controls = document.createElement('div');
    controls.className = 'free-controls';
    controls.innerHTML = '<button type="button" data-zoom="-1" aria-label="Zoom out">−</button><output>100%</output><button type="button" data-zoom="1" aria-label="Zoom in">+</button><button type="button" data-reset aria-label="Reset canvas">↺</button>';
    board.append(controls);
    const mod = (a, m) => ((a % m) + m) % m;
    function render() { if (board._explore !== state)
        return; const r = board.getBoundingClientRect(); const fit = Math.min(1, r.width / 820, r.height / 440), z = Math.max(fit * state.z, r.width / W, r.height / H); const sx = r.width / z, sy = r.height / z; state.tiles.forEach(({ f, x, y, w, h }) => { let tx = mod(x - state.x + W / 2, W) - W / 2 + sx / 2 - w / 2, ty = mod(y - state.y + H / 2, H) - H / 2 + sy / 2 - h / 2; f.style.transform = `translate3d(${tx * z}px,${ty * z}px,0) scale(${z})`; const visible = !(tx + w < 0 || ty + h < 0 || tx > sx || ty > sy); f.style.visibility = visible ? 'visible' : 'hidden'; $('.photo-hit', f).tabIndex = visible ? 0 : -1; const photoH = h - 28, shown = Math.max(0, Math.min(ty + photoH, sy) - Math.max(ty, 0)); $('figcaption', f).style.visibility = shown >= photoH * .25 ? 'visible' : 'hidden'; }); $('output', controls).textContent = Math.round(state.z * 100) + '%'; board.dataset.pan = `${state.x.toFixed(1)},${state.y.toFixed(1)}`; board.dataset.zoom = state.z.toFixed(2); }
    state.render = render;
    state.x = 560;
    state.y = 130;
    function animate() { if (board._explore !== state)
        return; state.vx *= .88; state.vy *= .88; state.x += state.vx; state.y += state.vy; render(); if (Math.abs(state.vx) + Math.abs(state.vy) > .2)
        state.raf = requestAnimationFrame(animate); }
    const pointerDown = e => { if (e.target.closest('.free-controls') || e.button !== 0)
        return; cancelAnimationFrame(state.raf); state.vx = state.vy = 0; state.drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; state.moved = false; board.classList.add('dragging'); };
    const pointerMove = e => { if (!state.drag || state.drag.id !== e.pointerId)
        return; let dx = e.clientX - state.drag.x, dy = e.clientY - state.drag.y; if (Math.abs(dx) + Math.abs(dy) > 4)
        state.moved = true; if (state.moved) {
        if (!board.hasPointerCapture(e.pointerId))
            board.setPointerCapture(e.pointerId);
        e.preventDefault();
        const scale = Math.max(Math.min(1, board.clientWidth / 820, board.clientHeight / 440) * state.z, board.clientWidth / (W - 350), board.clientHeight / (H - 280));
        state.vx = -dx / scale;
        state.vy = -dy / scale;
        state.x += state.vx;
        state.y += state.vy;
        state.drag.x = e.clientX;
        state.drag.y = e.clientY;
        render();
    } };
    const pointerEnd = () => { if (!state.drag)
        return; state.drag = null; board.classList.remove('dragging'); if (!reduced && state.moved)
        state.raf = requestAnimationFrame(animate); setTimeout(() => state.moved = false, 150); };
    const clickGuard = e => { if (state.moved) {
        e.preventDefault();
        e.stopImmediatePropagation();
    } };
    const key = e => { if (e.target.closest('.free-controls'))
        return; const v = { ArrowLeft: [-150, 0], ArrowRight: [150, 0], ArrowUp: [0, -150], ArrowDown: [0, 150] }[e.key]; if (v) {
        e.preventDefault();
        e.stopImmediatePropagation();
        panExplore(...v);
    } };
    const resize = () => render();
    board.addEventListener('pointerdown', pointerDown);
    board.addEventListener('pointermove', pointerMove);
    board.addEventListener('pointerup', pointerEnd);
    board.addEventListener('pointercancel', pointerEnd);
    board.addEventListener('click', clickGuard, true);
    board.addEventListener('keydown', key, true);
    window.addEventListener('resize', resize);
    state.dispose = () => { board.removeEventListener('pointerdown', pointerDown); board.removeEventListener('pointermove', pointerMove); board.removeEventListener('pointerup', pointerEnd); board.removeEventListener('pointercancel', pointerEnd); board.removeEventListener('click', clickGuard, true); board.removeEventListener('keydown', key, true); window.removeEventListener('resize', resize); board.classList.remove('dragging'); };
    controls.onclick = e => { let b = e.target.closest('button'); if (!b)
        return; if (b.hasAttribute('data-reset')) {
        state.x = 560;
        state.y = 130;
        state.z = 1;
    }
    else
        state.z = clamp(state.z * (+b.dataset.zoom > 0 ? 1.25 : .8), .75, 2.5); render(); };
    $('#gallery-count').textContent = '12 / 12';
    $('#gallery-hint').textContent = 'Drag · Zoom · Select to enlarge';
    $$('button[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === 'explore')));
    $$('[data-gallery]').forEach(b => b.disabled = false);
    $('#settings-gallery span').textContent = 'Free canvas';
    layoutDirty = true;
    render();
    requestTick();
}
function panExplore(x, y) { const s = board._explore; if (s) {
    s.x += x;
    s.y += y;
    s.render();
} }
// Small dependency-free WebGL utility. All enhancements fail closed to the original HTML/Canvas rendering.
function makeGL(c, vs, fs) { const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true, preserveDrawingBuffer: false }); if (!gl)
    throw Error('WebGL unavailable'); function shader(type, src) { const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
    throw Error(gl.getShaderInfoLog(sh)); return sh; } const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(p)); gl.useProgram(p); return { gl, p, u: n => gl.getUniformLocation(p, n), a: n => gl.getAttribLocation(p, n) }; }
// GPU photographic lens: one reusable canvas, attached only while interacting with a photo.
let photoFX = null, photoFXUnavailable = false;
function preparePhotoFX() { if (photoFX)
    return photoFX; const c = document.createElement('canvas'); c.className = 'photo-lens'; c.setAttribute('aria-hidden', 'true'); const g = makeGL(c, `attribute vec2 a_pos;varying vec2 v_uv;void main(){v_uv=a_pos*.5+.5;gl_Position=vec4(a_pos,0.,1.);}`, `precision mediump float;varying vec2 v_uv;uniform sampler2D u_image;uniform vec2 u_mouse;uniform float u_strength;void main(){vec2 d=v_uv-u_mouse;float r=length(d);float w=exp(-r*r*20.)*u_strength;vec2 uv=clamp(v_uv+d*sin(r*24.)*w*.055,0.,1.);vec4 col=texture2D(u_image,uv);vec3 accent=vec3(.25,.39,.98);col.rgb=mix(col.rgb,col.rgb*.8+accent*.2,w*.35);gl_FragColor=col;}`); const { gl } = g; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(g.a('a_pos')); gl.vertexAttribPointer(g.a('a_pos'), 2, gl.FLOAT, false, 0, 0); const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); photoFX = { c, ...g, tex, host: null }; c.addEventListener('webglcontextlost', e => { e.preventDefault(); c.remove(); photoFXUnavailable = true; photoFX = null; document.documentElement.classList.add('photo-fallback'); }); return photoFX; }
function releasePhotoFX() { if (photoFX?.host) {
    photoFX.c.remove();
    photoFX.host.classList.remove('lens-active');
    photoFX.host = null;
} }
document.addEventListener('pointermove', e => { if (reduced || e.pointerType === 'touch') {
    releasePhotoFX();
    return;
} const hit = e.target.closest('.photo-hit'); if (!hit || hit.closest('.gallery-board[data-mode=explore].dragging')) {
    releasePhotoFX();
    return;
} if (photoFXUnavailable) {
    hit.style.setProperty('--lens-x', `${clamp((e.clientX - hit.getBoundingClientRect().left) / hit.clientWidth) * 100}%`);
    hit.style.setProperty('--lens-y', `${clamp((e.clientY - hit.getBoundingClientRect().top) / hit.clientHeight) * 100}%`);
    return;
} if (hit.closest('.hero-side,.hero-portrait')) {
    releasePhotoFX();
    return;
} const img = hit.querySelector('img'); if (!img?.complete || !img.naturalWidth)
    return; try {
    const f = preparePhotoFX(), { gl, c } = f, r = img.getBoundingClientRect(), host = hit.getBoundingClientRect();
    if (r.width < 30 || r.height < 30)
        return;
    if (f.host !== hit || f.src !== img.currentSrc) {
        releasePhotoFX();
        f.host = hit;
        f.src = img.currentSrc;
        gl.bindTexture(gl.TEXTURE_2D, f.tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        hit.append(c);
        hit.classList.add('lens-active');
    }
    const fit = getComputedStyle(img).objectFit, ratio = img.naturalWidth / img.naturalHeight;
    let w = r.width, h = r.height;
    if (fit === 'contain') {
        w = Math.min(w, h * ratio);
        h = w / ratio;
    }
    else if (fit === 'cover') {
        w = Math.max(w, h * ratio);
        h = w / ratio;
    }
    const left = r.left - host.left + (r.width - w) / 2, top = r.top - host.top + (r.height - h) / 2;
    Object.assign(c.style, { left: left + 'px', top: top + 'px', width: w + 'px', height: h + 'px' });
    const cw = Math.min(1400, Math.round(w * devicePixelRatio)), ch = Math.min(1400, Math.round(h * devicePixelRatio));
    if (c.width !== cw || c.height !== ch) {
        c.width = cw;
        c.height = ch;
    }
    gl.viewport(0, 0, cw, ch);
    gl.uniform2f(f.u('u_mouse'), clamp((e.clientX - host.left - left) / w), 1 - clamp((e.clientY - host.top - top) / h));
    gl.uniform1f(f.u('u_strength'), .85);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    c.dataset.renderer = 'webgl';
}
catch (err) {
    hit.dataset.lensError = String(err);
    photoFXUnavailable = true;
    document.documentElement.classList.add('photo-fallback');
    releasePhotoFX();
} }, { passive: true });
document.addEventListener('pointerleave', releasePhotoFX);
window.addEventListener('scroll', releasePhotoFX, { passive: true });
// GPU reconstruction uses the same expansion geometry as the Canvas fallback.
let particleGPU = null, particleFailed = false;
const cpuDraw = drawParticles;
function setupParticleGPU() {
    const c = document.createElement('canvas'); c.className='gpu-portrait'; c.setAttribute('aria-hidden','true');
    const g = makeGL(c, `attribute vec4 a_base;attribute vec2 a_meta;attribute vec3 a_color;uniform vec2 u_view;uniform vec2 u_size;uniform vec2 u_center;uniform float u_form;uniform float u_dpr;varying vec4 v_color;void main(){float f=clamp((u_form-a_meta.x)/(1.-a_meta.x),0.,1.);f=f*f*(3.-2.*f);vec2 pos=mix(a_base.zw*u_view*vec2(.46,.48),a_base.xy*u_size,f)+u_center;gl_Position=vec4(pos/u_view*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);gl_PointSize=max(1.,u_size.x/260.*a_meta.y*u_dpr);v_color=vec4(a_color,.19+.81*f);}`, `precision mediump float;varying vec4 v_color;void main(){gl_FragColor=vec4(v_color.rgb,v_color.a*(1.-smoothstep(.28,.5,length(gl_PointCoord-.5))));}`);
    const {gl}=g, data=new Float32Array(points.length*9);
    points.forEach((a,i)=>data.set([a.x,a.y,a.rx,a.ry,a.delay,a.r,...a.color.match(/\d+/g).map(x=>+x/255)],i*9));
    const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    for(const [name,n,offset] of [['a_base',4,0],['a_meta',2,16],['a_color',3,24]]) {const loc=g.a(name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,36,offset);}
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    canvas.parentElement.append(c);
    c.addEventListener('webglcontextlost',e=>{e.preventDefault();c.remove();canvas.style.visibility='';particleFailed=true;particleGPU=null;requestTick();});
    return {c,...g};
}
drawParticles = function(formation,expansion) {
    if (!ready) return;
    if (particleFailed || compactQuality || reduced) {canvas.style.visibility='';if(particleGPU)particleGPU.c.style.display='none';canvas.dataset.renderer='canvas2d';return cpuDraw(formation,expansion);}
    try {
        const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
        if(!particleGPU)particleGPU=setupParticleGPU();
        const g=particleGPU,{gl,c}=g,dpr=Math.min(devicePixelRatio||1,1.75),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
        c.style.display='block';if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
        gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
        const size=portraitSize(r.width,r.height,expansion);
        gl.uniform2f(g.u('u_view'),r.width,r.height);gl.uniform2f(g.u('u_center'),...portraitCenter(r.width,r.height,expansion));gl.uniform2f(g.u('u_size'),size,size*source.naturalHeight/source.naturalWidth);gl.uniform1f(g.u('u_form'),formation);gl.uniform1f(g.u('u_dpr'),dpr);gl.drawArrays(gl.POINTS,0,points.length);
        canvas.style.visibility='hidden';canvas.dataset.renderer='webgl';canvas.dataset.progress=formation.toFixed(3);canvas.dataset.expansion=expansion.toFixed(3);
    } catch(e) {particleFailed=true;particleGPU?.c.remove();canvas.style.visibility='';canvas.dataset.renderer='canvas2d';cpuDraw(formation,expansion);}
};
// Coordinated edge choreography: a different curved seam continues into the next palette.
chapters.forEach((s, i) => { const stage = $('.stage', s), bridge = document.createElement('div'); bridge.className = 'scene-bridge'; bridge.setAttribute('aria-hidden', 'true'); bridge.innerHTML = `<svg viewBox="0 0 1000 650" preserveAspectRatio="none"><path class="bridge-fill" d="M0 650 V${615 - i % 3 * 5} Q180 ${625 - i % 2 * 12} 350 622 T720 616 T1000 610 V650Z"/><path class="bridge-stroke" pathLength="1" d="M0 642 Q170 620 350 638 T720 630 T1000 615"/></svg>`; stage.prepend(bridge); });
// Fold a printed photograph into individually hinged paper strips while the next spread is revealed.
function foldPhotoLeaf() { const host = $('#book-photo'), img = $('#book-img'); if (!img?.complete || !img.naturalWidth || !host.clientWidth || !host.clientHeight)
    return; host.querySelector('.fold-leaf')?.remove(); const leaf = document.createElement('span'); leaf.className = 'fold-leaf'; leaf.setAttribute('aria-hidden', 'true'); const count = 14, w = host.clientWidth, h = host.clientHeight; for (let i = 0; i < count; i++) {
    let strip = document.createElement('span'), piece = new Image();
    strip.className = 'fold-strip';
    strip.style.left = `${i / count * 100}%`;
    strip.style.width = `${100 / count + .12}%`;
    strip.style.setProperty('--strip-delay', `${i * 11}ms`);
    strip.style.setProperty('--fold-angle', `${-65 - (i / count) * 40}deg`);
    piece.src = img.currentSrc;
    piece.alt = '';
    piece.style.width = w + 'px';
    piece.style.height = h + 'px';
    piece.style.left = `${-i * w / count}px`;
    strip.append(piece);
    leaf.append(strip);
} host.append(leaf); setTimeout(() => leaf.remove(), 650); }
// Individual faces of the dimensional letters share the same word shape but move in sequence.
$$('.extrude').forEach(word => { for (const face of Array.from(word.children)) {
    let text = face.textContent;
    face.replaceChildren();
    Array.from(text).forEach((letter, i) => { const n = document.createElement('i'); n.textContent = letter; n.style.setProperty('--letter', i); n.style.setProperty('--letter-tilt', `${(i % 2 ? 1 : -1) * (3 + i % 3 * 2)}deg`); face.append(n); });
} });
// Vector wordmark and eight-strip typography reconstruction.
var lastFormValue;
function setFormProgress(v) { v = clamp(v, 0, 100); if(lastFormValue===v)return; lastFormValue=v; const p = v / 100, split = Math.sin(Math.PI * p); $('.scene-3').style.setProperty('--form', v); $('#form-range').value = v; const phase = p < .23 ? 0 : p < .67 ? 1 : p < .92 ? 2 : 3; $('#form-state').textContent = ['Structure.', 'Deconstruct.', 'Reassemble.', 'Expression.'][phase]; $('#form-stage-label').textContent = ['01 / A grid gives ideas order', '02 / Separate the elements', '03 / Change their relationships', '04 / Give the idea a new form'][phase]; $$('.form-meter i').forEach((el, i) => el.classList.toggle('reached', i <= phase)); $$('.form-strip').forEach((g, i) => { const x = +g.dataset.x, sgn = i % 2 ? 1 : -1, dy = sgn * split * (10 + (i % 3) * 5), dx = (i - 3.5) * split * 4, rot = sgn * split * (2 + i % 3), pivot = .38 + i * .035, flip = Math.max(.16, Math.abs(Math.cos(Math.PI * ease(range(p, pivot - .10, pivot + .10))))), sx = (1 - .23 * split) * flip; g.setAttribute('transform', `translate(${dx} ${dy}) translate(${x} 144) rotate(${rot}) scale(${sx} ${1 - .06 * split}) translate(${-x} -144)`); $('.structure-face', g).setAttribute('opacity', p < pivot ? 1 : 0); $('.expression-face', g).setAttribute('opacity', p >= pivot ? 1 : 0); }); $('.typewall').dataset.phase = String(phase); }
let formAnim = 0;
function animateForm(target) { cancelAnimationFrame(formAnim); const a = +$('#form-range').value, t = performance.now(); function step(now) { let k = reduced ? 1 : clamp((now - t) / 1250); setFormProgress(a + (target - a) * ease(k)); if (k < 1)
    formAnim = requestAnimationFrame(step); } formAnim = requestAnimationFrame(step); }
const vector = $('.vector-wordmark'), vectorGlyphs = $$('.word-glyph', vector).map(g => ({ g, shape: $('.glyph-shape', g), slices: $$('.word-slice', g) }));
let vectorMouse = null;
function applyVector(p) { const out = reduced ? 0 : ease(range(p, .76, 1)); vectorGlyphs.forEach(({ g, shape, slices }, i) => { const cx = +g.dataset.cx; let d = vectorMouse === null || reduced ? 0 : Math.exp(-Math.pow((cx - vectorMouse) / 130, 2)), y = Math.sin(i * 1.6) * out * 8 - d * 5, x = (i - 4.5) * out * .75, skew = (i % 2 ? 1 : -1) * (out * 2 + d * 1.6); g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) translate(${cx} 94) skewX(${skew.toFixed(2)}) scale(1 ${(1 + d * .035 - out * .035).toFixed(4)}) translate(${-cx} -94)`); const split = ease(range(p, .84, .98)); shape.style.visibility = !reduced && split > .01 ? 'hidden' : ''; slices.forEach((sl, j) => { sl.setAttribute('opacity', !reduced && split > .01 ? 1 : 0); sl.setAttribute('transform', `translate(${(j - 1) * (i % 2 ? 1 : -1) * split * 5} ${(j - 1) * split * 7})`); }); }); vector.dataset.progress = p.toFixed(3); }
function replayWordmark() { vector.classList.remove('drawing'); if (reduced)
    return; void vector.getBoundingClientRect(); vector.classList.add('drawing'); }
vector.addEventListener('pointermove', e => { if (reduced || e.pointerType === 'touch')
    return; const r = vector.getBoundingClientRect(); vectorMouse = (e.clientX - r.left) / r.width * 1200; applyVector(currentP); });
vector.addEventListener('pointerleave', () => { vectorMouse = null; applyVector(currentP); });
$('#wordmark-replay').onclick = () => { go(0); replayWordmark(); };
replayWordmark();
setFormProgress(0);
requestTick();

// Decorative layers are inert and animate only in the active chapter.
const editorialWords = ['IDENTITY','CURIOSITY','EDITION','FORM','EVOLVE','BUILD','CONNECT','LIFE','ARCHIVE'];
stages.slice(0,9).forEach((stage,i)=>{
    const layer=document.createElement('div');layer.className='editorial-atmosphere';layer.setAttribute('aria-hidden','true');
    const word=document.createElement('span');word.className='editorial-word';word.textContent=editorialWords[i];
    const orbit=document.createElement('span');orbit.className='editorial-orbit';layer.append(word,orbit);stage.prepend(layer);
});
finaleScene.addEventListener('pointermove',e=>{
    if(reduced||compactQuality||e.pointerType==='touch')return;
    const r=finaleScene.getBoundingClientRect(),x=clamp((e.clientX-r.left)/r.width),y=clamp((e.clientY-r.top)/r.height);
    finaleStage.style.setProperty('--portrait-x',`${(x-.5)*22}px`);finaleStage.style.setProperty('--portrait-y',`${(y-.5)*16}px`);
    finaleStage.style.setProperty('--light-x',`${x*100}%`);finaleStage.style.setProperty('--light-y',`${y*100}%`);
});
finaleScene.addEventListener('pointerleave',()=>{for(const k of ['--portrait-x','--portrait-y','--light-x','--light-y'])finaleStage.style.removeProperty(k);});
// Champagne-gold signature energy trail
(() => {
    const signature = document.querySelector("#finale .signature");

    if (!signature) return;

    const paths = [...signature.querySelectorAll("path:not(.signature-energy):not(.signature-spark)")];
    if (signature.querySelector(".signature-energy")) return;

    paths.forEach(path => {
        const trail = path.cloneNode(true);
        trail.removeAttribute("id");
        trail.setAttribute("pathLength", "1");
        trail.setAttribute("class", "signature-energy");
        trail.setAttribute("aria-hidden", "true");

        const spark = path.cloneNode(true);
        spark.removeAttribute("id");
        spark.setAttribute("pathLength", "1");
        spark.setAttribute("class", "signature-spark");
        spark.setAttribute("aria-hidden", "true");

        signature.append(trail, spark);
    });
})();
// Warm upcoming photos without competing with the initial hero or downloading every chapter at once.
const warmedMedia = new Set(), mediaQueue = [];
let mediaBusy = false;
function warmMedia(url) {
    if(!url || warmedMedia.has(url)) return;
    warmedMedia.add(url); mediaQueue.push(url); drainMedia();
}
function drainMedia() {
    if(mediaBusy || !mediaQueue.length || navigator.connection?.saveData) return;
    mediaBusy = true;
    const run = () => { const img = new Image(); img.decoding='async'; img.fetchPriority='low';
        const next=()=>{mediaBusy=false;setTimeout(drainMedia,120);};
        img.onload=()=>{if(img.decode)img.decode().catch(()=>{}).finally(next);else next();}; img.onerror=next; img.src=mediaQueue.shift(); };
    if('requestIdleCallback' in window)requestIdleCallback(run,{timeout:1500});else setTimeout(run,120);
}
function warmChapters(index) {
    for(let i=index;i<=Math.min(index+2,chapters.length-1);i++) {
        chapters[i].querySelectorAll('img[src]').forEach(img=>{if(!img.complete)warmMedia(img.getAttribute('src'));});
        if(i===2)spreads.forEach(s=>warmMedia('public/'+s[2]));
        if(i===8)DATA.photos.forEach(([src])=>warmMedia('public/'+(matchMedia('(max-width: 680px)').matches ? galleryThumbs[src]||src : src)));
    }
}
function startWarmup(){warmChapters(Math.max(0,active));}
if(document.readyState==='complete')setTimeout(startWarmup,500);else window.addEventListener('load',()=>setTimeout(startWarmup,500),{once:true});

// Spatial Edition — isolated camera. Never transform sticky stages, routes, or the island.
(() => {
    const views = stages.slice(0,9).map((stage,i) => ({stage, scene:$('.scene',stage), chapter:chapters[i], i, pose:null}));
    const projects = $$('.work-track .project');
    const html = document.documentElement;
    let frame=0, lastTop=scrollY, lastTime=performance.now(), velocity=0, lastWork=-1, lastStrength=-1, dirty=false, lastMask=0;
    const small=()=>innerWidth<=680 || matchMedia('(pointer:coarse)').matches;
    const power=()=>reduced ? 0 : (small() ? .32 : compactQuality ? .66 : 1);
    const write=(el,name,value)=>el.style.setProperty(name,value);
    const reset=(v)=>{if(v.pose===null)return;v.scene.removeAttribute('data-spatial-moving');for(const k of ['--camera-x','--camera-y','--camera-z','--camera-scale','--plane-lift','--plane-tilt','--layer-near','--layer-far'])v.scene.style.removeProperty(k);v.stage.style.removeProperty('--atmosphere-shift');v.pose=null;};
    function camera(t){
        frame=0;
        const top=scrollY, dt=Math.max(8,Math.min(64,t-lastTime));
        const speed=clamp((top-lastTop)/dt,-3.4,3.4);
        velocity+=(speed-velocity)*Math.min(1,dt/90);
        lastTop=top;lastTime=t;
        const strength=power();
        html.classList.toggle('spatial-enabled',!!strength);
        let moving=false;
        const measurements=views.map(v=>({r:v.stage.getBoundingClientRect(),top:v.chapter.offsetTop,height:v.chapter.offsetHeight}));
        for(const v of views){
            const m=measurements[v.i], r=m.r, h=r.height;
            if(!strength || r.bottom<=0 || r.top>=innerHeight){reset(v);continue;}
            // Entry and exit depend on actual screen exposure, not active chapter selection.
            const incoming=clamp(r.top/(h*.72)), outgoing=clamp(-r.top/(h*.72));
            const edge=ease(Math.max(incoming,outgoing)), direction=incoming-outgoing;
            const local=clamp((top-m.top)/Math.max(1,m.height-h));
            const wave=Math.sin(local*Math.PI*2);
            const vBias=clamp(velocity/2.6,-1,1);
            const tilt=(direction*15 + vBias*edge*3)*strength;
            const yaw=(wave*2.6 + vBias*1.8)*strength;
            const z=-edge*145*strength;
            const lift=(-direction*38 + wave*7)*strength;
            write(v.scene,'--camera-x',`${tilt.toFixed(2)}deg`);
            write(v.scene,'--camera-y',`${(yaw*edge).toFixed(2)}deg`);
            write(v.scene,'--camera-z',`${z.toFixed(1)}px`);
            write(v.scene,'--camera-scale',`${(1-edge*.035*strength).toFixed(4)}`);
            write(v.scene,'--plane-lift',`${lift.toFixed(1)}px`);
            write(v.scene,'--plane-tilt',`${(yaw*1.35).toFixed(2)}deg`);
            write(v.scene,'--layer-near',`${((wave*10+direction*12)*strength).toFixed(1)}px`);
            write(v.scene,'--layer-far',`${((-wave*7-direction*8)*strength).toFixed(1)}px`);
            write(v.stage,'--atmosphere-shift',`${((local-.5)*-52*strength).toFixed(1)}px`);
            v.scene.toggleAttribute('data-spatial-moving',edge>.015);
            v.pose=edge; moving ||= edge>.015;
        }
        // Project motion is separate from the existing horizontal track and its controls.
        const track=$('.work-track'), pos=Number(track.style.getPropertyValue('--work-pos'))||0;
        if(pos!==lastWork || strength!==lastStrength){lastWork=pos;lastStrength=strength; projects.forEach((card,i)=>{const distance=clamp(i-pos,-1,1);const amount=Math.abs(distance)*strength;write(card,'--card-y',`${(-distance*19*strength).toFixed(2)}deg`);write(card,'--card-scale',`${(1-amount*.045).toFixed(3)}`);write(card,'--card-z',`${(-amount*90).toFixed(1)}px`);});}
        // Update masks for visible chapters at a bounded rate; preserve route endpoints.
        if(strength && moving && t-lastMask>120){lastMask=t;for(const v of views)if(v.pose!==null)threadLayout(v.chapter);dirty=true;}
        if(dirty&&!moving){layoutDirty=true;requestTick();dirty=false;}
        if(Math.abs(velocity)>.015 || Math.abs(speed)>.015) schedule();
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(camera);}
    addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
    $('#motion-toggle').addEventListener('click',schedule);systemReduce.addEventListener('change',schedule);
    // Manual project selection uses the existing handler, then refreshes the spatial pose.
    $$('[data-work],#context-action').forEach(e=>e.addEventListener('click',schedule));
    schedule();
})();

// Spatial Continuity: one shared, non-interactive wireframe sculpture, with a
// continuous chapter phase. It never transforms a stage or receives input.
const continuity = document.createElementNS(NS,'svg');
continuity.setAttribute('class','continuity-sculpture');
continuity.setAttribute('viewBox','0 0 112 80');
continuity.setAttribute('aria-hidden','true');
continuity.setAttribute('focusable','false');
const continuityPaths = Array.from({length:3},(_,i)=>{
    const path=document.createElementNS(NS,'path');
    path.setAttribute('class',`continuity-ring ring-${i}`);continuity.append(path);return path;
});
const continuityCenter=document.createElementNS(NS,'circle');
continuityCenter.setAttribute('cx','56');continuityCenter.setAttribute('cy','40');continuityCenter.setAttribute('r','2');continuity.append(continuityCenter);
document.body.append(continuity);
let lastContinuity=-1;
function updateContinuity(top,idx){
    if(innerWidth<900 || reduced){continuity.style.opacity='0';lastContinuity=-1;return;}
    const index=Math.max(0,chapters.findLastIndex(chapter=>chapter.offsetTop<=top));
    const chapter=chapters[index];
    // Normalise against actual chapter boundaries, not a separate animation clock.
    const coordinate=Math.max(0,Math.min(chapters.length-1,index+(top-chapter.offsetTop)/Math.max(1,chapter.offsetHeight)));
    if(Math.abs(coordinate-lastContinuity)<.0004)return;
    lastContinuity=coordinate;
    const a=Math.floor(coordinate), b=Math.min(a+1,chapters.length-1), f=coordinate-a;
    const color=(v)=>v.slice(1).match(/../g).map(x=>parseInt(x,16));
    const rgb=color(palettes[a].line).map((v,i)=>Math.round(v+(color(palettes[b].line)[i]-v)*f));
    continuity.style.color=`rgb(${rgb.join(',')})`;
    continuity.style.opacity=String(0.95*(1-clamp((coordinate-8.5)*2)));
    const phase=coordinate*Math.PI*.66;
    const exponent=1.1+1.5*(.5+.5*Math.sin(coordinate*Math.PI*.46));
    continuityPaths.forEach((path,k)=>{
        const points=[];
        const tilt=.8+k*Math.PI/3+phase*.52;
        const turn=phase*.7+k*.31;
        for(let j=0;j<=32;j++){
            const angle=j/32*Math.PI*2;
            const x=30*Math.sign(Math.cos(angle))*Math.pow(Math.abs(Math.cos(angle)),exponent);
            const y=30*Math.sign(Math.sin(angle))*Math.pow(Math.abs(Math.sin(angle)),exponent);
            const y2=y*Math.cos(tilt), z=y*Math.sin(tilt);
            const x2=x*Math.cos(turn)+z*Math.sin(turn),z2=-x*Math.sin(turn)+z*Math.cos(turn);
            const perspective=150/(150-z2);
            points.push(`${(56+x2*perspective).toFixed(1)} ${(40+y2*perspective).toFixed(1)}`);
        }
        path.setAttribute('d','M'+points.join(' L')+' Z');
    });
}

// Gravity typography — deterministic poses driven by the existing chapter scroll.
// Each chapter owns its floor. No timers, independent animation or physics engine.
const gravityWords = ['ORIGIN','WHY','UNFOLD','CREATE','EVOLVE','BUILD','CONNECT','LIVE','REMEMBER','BECOMING'];
const gravityMeasure = document.createElement('canvas').getContext('2d');
const gravityLayers = stages.map((stage,i) => {
    const layer = document.createElement('div');
    layer.className = 'gravity-type';
    layer.setAttribute('aria-hidden','true');
    layer.dataset.word = gravityWords[i];
    const word = document.createElement('div');
    word.className = 'gravity-word';
    const glyphs = Array.from(gravityWords[i], (letter,j) => {
        const el = document.createElement('span');
        el.textContent = letter;
        const seed = ((j+1)*.618034+i*.414214)%1;
        const sign = (j+i)%2 ? -1 : 1;
        word.append(el);
        return {el, seed, sign, last:null};
    });
    layer.append(word);
    if (i===stages.length-1) $('.finale-portrait',stage).after(layer);
    else stage.prepend(layer);
    return {layer,word,glyphs,w:0,h:0,size:0,last:null};
});
function updateGravity(i,p,visible,w,h){
    const g=gravityLayers[i];
    if (!g) return;
    if (!visible || reduced) {
        if(g.layer.classList.contains('is-visible'))g.layer.classList.remove('is-visible');
        g.last=null; return;
    }
    const stage=stages[i]; w ??= stage.clientWidth; h ??= stage.clientHeight;
    if(w!==g.w || h!==g.h){
        g.w=w;g.h=h;g.last=null;
        gravityMeasure.font='800 100px Arial, Helvetica, sans-serif';
        const units=g.glyphs.reduce((sum,v)=>sum+gravityMeasure.measureText(v.el.textContent).width/100,0);
        // Keep the whole word on the surface, including long words on phones.
        g.size=Math.min(w*.96/units,h*.47,w<=680?230:390);
        g.word.style.fontSize=`${g.size.toFixed(2)}px`;
    }
    g.layer.classList.add('is-visible');
    if(g.last===p)return;
    g.last=p;
    const n=g.glyphs.length;
    for(let j=0;j<n;j++){
        const v=g.glyphs[j];
        const start=.025+j/Math.max(1,n-1)*.34;
        const t=clamp((p-start)/.43);
        if(v.last===t && g.word.dataset.width===String(w) && g.word.dataset.height===String(h))continue;
        v.last=t;
        if(t===0){v.el.style.visibility='hidden';continue;}
        v.el.style.visibility='visible';
        // Ballistic acceleration, sideways drift and a damped two-hop landing.
        // All coordinates are functions of scroll; reverse scroll exactly reverses them.
        const fall=.72, distance=h+g.size*1.35;
        const f=clamp(t/fall), land=clamp((t-fall)/(1-fall));
        const bounce=land<.62 ? Math.sin(land/.62*Math.PI)*.16 : Math.sin((land-.62)/.38*Math.PI)*.045;
        const drift=Math.min(w*.17,g.size*.88)*(0.55+v.seed*.45);
        const x=t<fall ? v.sign*drift*((1-f)*Math.cos(f*2.5)+.12*f) : v.sign*drift*.12*(1-land);
        const y=t<fall ? -distance*(1-f*f) : -g.size*bounce;
        const rz=t<fall ? v.sign*((44+v.seed*74)*(1-f)-8*f+22*Math.sin(f*Math.PI*1.4)*(1-f)) : -v.sign*8*(1-land)*Math.cos(land*Math.PI*2.5);
        const ry=t<fall ? v.sign*(55+v.seed*25)*(1-f)*Math.cos(f*3.5) : 0;
        const z=t<fall ? g.size*.22*Math.sin(f*Math.PI) : 0;
        v.el.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateZ(${rz.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }
    g.word.dataset.width=String(w);g.word.dataset.height=String(h);
    g.layer.dataset.progress=p.toFixed(4);
}
requestTick();
