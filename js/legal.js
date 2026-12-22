const links = [...document.querySelectorAll('.legal-nav a')];
const sections = links.map(link => document.querySelector(link.hash));

// The last sections are too short to reach the top, so a clicked one stays marked until the next scroll
let clicked = null;
let ticking = false;

function currentSection() {
    if (clicked) return clicked;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) return sections.at(-1);
    return sections.findLast(section => section.getBoundingClientRect().top <= 200) ?? sections[0];
}

function updateNav() {
    ticking = false;
    const current = currentSection();
    links.forEach((link, i) => {
        if (sections[i] === current) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
    });
}

function requestUpdate() {
    if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateNav);
    }
}

links.forEach((link, i) => link.addEventListener('click', () => {
    clicked = sections[i];
    requestUpdate();
}));

['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(type =>
    window.addEventListener(type, () => { clicked = null; }, { passive: true }));

window.addEventListener('scroll', requestUpdate, { passive: true });
window.addEventListener('resize', requestUpdate);
updateNav();
