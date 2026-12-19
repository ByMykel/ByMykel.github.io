const fs = require('fs');

// Load project data
const data = JSON.parse(fs.readFileSync('data/projects.json', 'utf8'));

const pad = n => String(n).padStart(2, '0');

const github = `<svg class="github" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>`;

const mail = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;

const arrow = `<svg class="arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`;

function layoutCards(projects) {
    const out = [];
    let run = [];
    const flush = () => {
        run.forEach((p, k) => {
            const alone = k === run.length - 1 && run.length % 2 === 1;
            out.push({ ...p, kind: alone ? 'wide' : 'half', left: !alone && k % 2 === 0 });
        });
        run = [];
    };
    projects.forEach(p => {
        if (p.image) { flush(); out.push({ ...p, kind: 'media' }); }
        else run.push(p);
    });
    flush();
    return out;
}

// Big card with the text on the left and a coloured panel with the logo and screenshot on the right
function generateShowcase(project) {
    return `
                    <article class="card card-media card-showcase">
                        <div class="card-text">
                            <h3 class="card-name">${project.name}</h3>
                            <p class="card-desc">${project.description}</p>
                            <div class="card-links">
                                ${project.demo ? `<a href="${project.demo}" class="button" target="_blank" rel="noopener">${arrow} Visit site</a>` : ''}
                                ${project.source ? `<a href="${project.source}" class="button button-ghost" target="_blank" rel="noopener">${github} Source</a>` : ''}
                            </div>
                        </div>
                        <figure class="showcase theme-${project.theme}">
                            ${project.logo ? `<img class="showcase-logo" draggable="false" src="${project.logo}" alt="">` : ''}
                            <img class="showcase-shot" draggable="false" src="${project.image}" alt="${project.name} preview" loading="lazy">
                        </figure>
                    </article>`;
}

// Half-width card with a coloured square next to the text. The square shows the logo,
// or a corner of the screenshot when the project sets "thumb": "screenshot" or has no logo.
function generateRow(project, left) {
    const screenshot = project.thumb === 'screenshot' || !project.logo;
    const thumb = screenshot
        ? `<figure class="showcase showcase-peek theme-${project.theme}">
                            <img class="showcase-shot" draggable="false" src="${project.image}" alt="${project.name} preview" loading="lazy">
                        </figure>`
        : `<figure class="showcase showcase-thumb theme-${project.theme}">
                            <img class="showcase-logo" draggable="false" src="${project.logo}" alt="">
                        </figure>`;
    return `
                    <article class="card card-half card-row${left ? ' card-left' : ''}">
                        ${thumb}
                        <div class="card-text">
                            <h3 class="card-name">${project.name}</h3>
                            <p class="card-desc">${project.description}</p>
                            <div class="card-links">
                                ${project.demo ? `<a href="${project.demo}" class="link" target="_blank" rel="noopener">Visit site ${arrow}</a>` : ''}
                                ${project.source ? `<a href="${project.source}" class="link" target="_blank" rel="noopener">Source ${arrow}</a>` : ''}
                            </div>
                        </div>
                    </article>`;
}

function generateCard(project, n) {
    const cls = ['card', `card-${project.kind}`, project.left ? 'card-left' : ''].filter(Boolean).join(' ');
    return `
                    <article class="${cls}">
                        <div class="card-text">
                            <div class="card-meta">
                                <span class="label">${pad(n)}</span>
                                ${project.wip ? '<span class="chip">In progress</span>' : ''}
                            </div>
                            <h3 class="card-name">${project.name}</h3>
                            <p class="card-desc">${project.description}</p>
                            <div class="card-links">
                                ${project.demo ? `<a href="${project.demo}" class="link" target="_blank" rel="noopener">Visit site ${arrow}</a>` : ''}
                                ${project.source ? `<a href="${project.source}" class="link" target="_blank" rel="noopener">Source ${arrow}</a>` : ''}
                            </div>
                        </div>
                        ${project.image ? `<figure class="card-image">
                            <img src="${project.image}" alt="${project.name} preview" loading="lazy">
                        </figure>` : ''}
                    </article>`;
}

/*
 * Top level option in data/projects.json:
 *   pageTone     "paper" (default) or "white": background of the page and the hero.
 *   showCount    true to show the number of projects next to each section title.
 * Section options:
 *   tone         "dark", "paper" or "white". Leave it out to use the page background.
 *   layout       "showcase" for big cards with a coloured panel, "list" for half-width cards
 *                with a coloured square, or leave it out for the plain cards.
 *   thumbSize    list only: "small" (default) or "large" squares.
 *   fullLastRow  list only: true to stretch a last card that is alone to the full row.
 * Project options: logo, theme (colour of the panel) and thumb ("logo" or "screenshot", list only).
 */
function sectionCards(section) {
    if (section.layout === 'showcase') return section.projects.map(generateShowcase).join('');
    if (section.layout === 'list') return section.projects.map((p, j) => generateRow(p, j % 2 === 0)).join('');
    return layoutCards(section.projects).map((p, j) => generateCard(p, j + 1)).join('');
}

function cardsClass(section) {
    return ['cards',
        section.thumbSize === 'large' ? 'cards-large' : '',
        section.fullLastRow ? 'cards-full-last' : ''].filter(Boolean).join(' ');
}

function generateProjects(sections) {
    return sections.map(section => {
        const count = section.projects.length;
        return `
            <section class="block${section.tone ? ` tone-${section.tone}` : ''}" id="${section.id}">
              <div class="frame">
                <div class="block-head">
                    <h2 class="block-title">${section.title}${data.showCount ? `<sup class="block-count" aria-label="${count} project${count === 1 ? '' : 's'}">${count}</sup>` : ''}</h2>
                    ${section.description ? `<p class="block-desc">${section.description}</p>` : ''}
                </div>
                <div class="${cardsClass(section)}">${sectionCards(section)}
                </div>
              </div>
            </section>`;
    }).join('\n');
}

// HTML template
const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Web developer making Counter-Strike 2 tools like CSGO-API, cratesmove and counter-strike-items.">
    <title>ByMykel</title>
    <link rel="icon" type="image/svg+xml" href="favicon.svg">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fira+Mono:wght@400;500&family=Jost:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="css/style.css">
</head>
<body${data.pageTone ? ` class="tone-${data.pageTone}"` : ''}>
    <header class="header">
        <div class="frame header-inner">
            <a href="/" class="logo">ByMykel</a>
            <nav class="nav">
                ${data.sections.map(section => `<a href="#${section.id}" class="label nav-link">${section.title}</a>`).join('\n                ')}
            </nav>
        </div>
    </header>

    <main>
        <section class="hero frame">
            <h1 class="hero-title">Building things for the web</h1>
            <p class="hero-bio">I'm a web developer and I mostly make tools for Counter-Strike&nbsp;2. Some are useful, some are just for fun.</p>
            <div class="hero-actions">
                <a href="mailto:hi@bymykel.com" class="button">${mail} hi@bymykel.com</a>
                <a href="https://github.com/ByMykel" class="button button-ghost" target="_blank" rel="noopener">${github} GitHub</a>
            </div>
        </section>
${generateProjects(data.sections)}
    </main>

    <script src="js/main.js"></script>
</body>
</html>`;

// Write output
fs.writeFileSync('index.html', html);
console.log('✓ Generated index.html');
