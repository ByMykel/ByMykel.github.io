const header = document.querySelector('.header');
const tones = ['tone-dark', 'tone-paper', 'tone-white'];
const blocks = [...document.querySelectorAll('.block')].filter(block => tones.some(t => block.classList.contains(t)));

let ticking = false;

// The header takes the colour of the section under it
function updateHeader() {
    ticking = false;
    const line = header.offsetHeight / 2;
    const under = blocks.find(block => {
        const r = block.getBoundingClientRect();
        return r.top <= line && r.bottom > line;
    });
    const tone = under && tones.find(t => under.classList.contains(t));
    tones.forEach(t => header.classList.toggle(t, t === tone));
}

function onScroll() {
    if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateHeader);
    }
}

if (header && blocks.length) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateHeader();
}
