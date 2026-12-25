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
function generateRow(project, left, heading = 'h3') {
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
                            <${heading} class="card-name">${project.name}</${heading}>
                            <p class="card-desc">${project.description}</p>
                            <div class="card-links">
                                ${project.demo ? `<a href="${project.demo}" class="link" target="_blank" rel="noopener">Visit site ${arrow}</a>` : ''}
                                ${project.source ? `<a href="${project.source}" class="link" target="_blank" rel="noopener">Source ${arrow}</a>` : ''}
                            </div>
                        </div>
                    </article>`;
}

// Half-width card with the panel of the showcase on top and the text below
function generateGridCard(project, left) {
    return `
                    <article class="card card-half card-grid${left ? ' card-left' : ''}">
                        <figure class="showcase theme-${project.theme}">
                            ${project.logo ? `<img class="showcase-logo" draggable="false" src="${project.logo}" alt="">` : ''}
                            <img class="showcase-shot" draggable="false" src="${project.image}" alt="${project.name} preview" loading="lazy">
                        </figure>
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

// Name of the group on the left and its projects on the right
function generateGroup(group) {
    const count = group.projects.length;
    return `
                    <div class="group">
                        <div class="group-side">
                            <h3 class="card-name">${group.title}</h3>
                            <p class="label group-count">${count} project${count === 1 ? '' : 's'}</p>
                        </div>
                        <div class="group-projects">${group.projects.map(p => generateRow(p, false, 'h4')).join('')}
                        </div>
                    </div>`;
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
 *                with a coloured square, "grid" for two cards per row with the panel on top,
 *                "groups" for projects in named groups, or leave it out for the plain cards.
 *   groups       groups only: list of { title, projects }, instead of projects.
 *   thumbSize    list only: "small" (default) or "large" squares.
 *   fullLastRow  list and grid: true to stretch a last card that is alone to the full row.
 * Project options: logo, theme (colour of the panel) and thumb ("logo" or "screenshot", list only).
 */
function sectionCards(section) {
    if (section.layout === 'showcase') return section.projects.map(generateShowcase).join('');
    if (section.layout === 'groups') return section.groups.map(generateGroup).join('');
    if (section.layout === 'grid') return section.projects.map((p, j) => generateGridCard(p, j % 2 === 0)).join('');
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
        const count = (section.groups ? section.groups.flatMap(group => group.projects) : section.projects).length;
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

const footer = `
    <footer class="footer tone-dark">
        <div class="frame footer-inner">
            <a href="/privacy/" class="label nav-link">Privacy</a>
        </div>
    </footer>`;

// HTML template
const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Web developer making Counter-Strike 2 tools like CSGO-API, cratesmove and counter-strike-items.">
    <title>ByMykel</title>
    <link rel="icon" type="image/svg+xml" href="favicon.svg">
    <link rel="stylesheet" href="fonts/fonts.css">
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
            <p class="hero-bio">I'm a web developer and I mostly make tools for Valve games. Some are useful, some are just for fun.</p>
            <div class="hero-actions">
                <a href="mailto:hi@bymykel.com" class="button">${mail} hi@bymykel.com</a>
                <a href="https://github.com/ByMykel" class="button button-ghost" target="_blank" rel="noopener">${github} GitHub</a>
            </div>
        </section>
${generateProjects(data.sections)}
    </main>
${footer}

    <script src="js/main.js"></script>
</body>
</html>`;

// Write output
fs.writeFileSync('index.html', html);
console.log('✓ Generated index.html');

const external = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
const email = '<a href="mailto:hi@bymykel.com">hi@bymykel.com</a>';

const privacyUpdated = '22 December 2026';
const privacySections = [
    {
        id: 'responsible',
        title: 'Data controller',
        body: `
                        <p>The data controller for these websites is ByMykel. For any question about privacy or your personal data, you can write to ${email}.</p>
                        <p>This policy applies to bymykel.com and to the project websites that link to it. The cratesmove desktop app is covered in <a href="#cratesmove">its own section</a>.</p>`
    },
    {
        id: 'data',
        title: 'Personal data processed',
        body: `
                        <ul>
                            <li><strong>Connection data:</strong> your IP address and basic technical information, such as the page requested, the date and time, and your browser and operating system. Your browser sends this information to every website you visit.</li>
                            <li><strong>Contact data:</strong> your email address and the content of your message, only if you write to me.</li>
                        </ul>
                        <p>These websites have no user accounts, forms, advertising or analytics tools.</p>`
    },
    {
        id: 'purpose',
        title: 'Purposes and legal basis',
        body: `
                        <ul>
                            <li><strong>Connection data</strong> is used to deliver the websites and to keep them secure and working.</li>
                            <li><strong>Contact data</strong> is used to reply to your message.</li>
                        </ul>
                        <p>The legal basis is my legitimate interest in operating the websites and answering the messages I receive (Article 6(1)(f) of the GDPR).</p>`
    },
    {
        id: 'recipients',
        title: 'Recipients of the data',
        body: `
                        <p>Your personal data is not sold. Depending on the website you visit, the following providers receive connection data:</p>
                        <ul>
                            <li><strong>GitHub</strong> hosts the websites, and some of the data and images they display. It logs IP addresses for security purposes. I don't have access to those logs. ${external('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', 'Privacy policy')}</li>
                            <li><strong>Cloudflare</strong> delivers and protects the websites. It provides me with traffic totals, and may show me details of blocked requests, including their IP address. ${external('https://www.cloudflare.com/privacypolicy/', 'Privacy policy')}</li>
                            <li><strong>Valve</strong> provides the item images and videos shown on some of the websites. ${external('https://store.steampowered.com/privacy_agreement/', 'Privacy policy')}</li>
                            <li><strong>Wikimedia</strong> provides the flags and coats of arms shown on spanish-cities. ${external('https://foundation.wikimedia.org/wiki/Policy:Privacy_policy', 'Privacy policy')}</li>
                        </ul>
                        <p>These providers may process data in the United States and in other countries outside the European Union. Their privacy policies describe the safeguards they apply.</p>
                        <p>The websites also contain links to third-party sites, such as the Steam Market, which have their own privacy policies.</p>`
    },
    {
        id: 'retention',
        title: 'Data retention',
        body: `
                        <ul>
                            <li><strong>Connection data:</strong> I don't keep a copy. Each provider sets its own retention periods, as described in its privacy policy.</li>
                            <li><strong>Contact data:</strong> kept for as long as necessary to handle your message. You can request its deletion at any time.</li>
                        </ul>`
    },
    {
        id: 'cookies',
        title: 'Cookies and local storage',
        body: `
                        <p>These websites don't use cookies.</p>
                        <p>Some of them use your browser's local storage and session storage to remember your preferences, such as the theme or the selected language, to know if you have visited before, and to reload the page once if the website was updated while you had it open. This information stays on your device and is not used to track you. You can delete it at any time by clearing the site data in your browser.</p>`
    },
    {
        id: 'cratesmove',
        title: 'The cratesmove app',
        body: `
                        <p>The app runs on your computer, and I don't receive any data from it.</p>
                        <ul>
                            <li><strong>Steam password:</strong> sent only to Steam to sign you in. It is never saved.</li>
                            <li><strong>Data saved on your computer:</strong> your Steam login and proxy settings, both encrypted, as well as your account list and app settings. Removing an account from the app deletes its saved login.</li>
                            <li><strong>Connections:</strong> the app connects to Steam, to GitHub for updates, and to CSGOTrader or CSFloat for prices. These services receive your IP address.</li>
                        </ul>`
    },
    {
        id: 'rights',
        title: 'Your rights',
        body: `
                        <p>Under the GDPR, you have the right to:</p>
                        <ul>
                            <li>access your personal data</li>
                            <li>have it corrected or deleted</li>
                            <li>restrict its processing</li>
                            <li>object to its processing</li>
                        </ul>
                        <p>To exercise these rights, write to ${email}. You will receive a reply within one month. You also have the right to lodge a complaint with the data protection authority in your country.</p>`
    },
    {
        id: 'changes',
        title: 'Changes to this policy',
        body: `
                        <p>This policy may be updated if the websites or the services they use change. The date of the last update is shown at the top of the page.</p>`
    }
];

const privacy = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="What happens to your data when you visit bymykel.com and its projects.">
    <title>Privacy policy · ByMykel</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="stylesheet" href="/fonts/fonts.css">
    <link rel="stylesheet" href="/css/style.css">
</head>
<body class="tone-white">
    <header class="header">
        <div class="frame header-inner">
            <a href="/" class="logo">ByMykel</a>
            <nav class="nav">
                <a href="/" class="label nav-link">Back to home</a>
            </nav>
        </div>
    </header>

    <main>
        <section class="hero frame">
            <p class="label legal-label">Privacy policy</p>
            <h1 class="hero-title">How your data is handled</h1>
            <div class="legal-intro">
                <p class="hero-bio">In short: no cookies, no analytics, no advertising. This policy explains what personal data is processed when you visit, and why.</p>
                <p class="legal-date">Last updated: ${privacyUpdated}</p>
            </div>
        </section>

        <div class="legal">
            <div class="frame legal-inner">
                <nav class="legal-nav" aria-label="On this page">
                    ${privacySections.map(section => `<a href="#${section.id}">${section.title}</a>`).join('\n                    ')}
                </nav>
                <div class="legal-body">${privacySections.map((section, i) => `
                    <section class="legal-section" id="${section.id}">
                        <h2>${i + 1}. ${section.title}</h2>${section.body}
                    </section>`).join('')}
                </div>
            </div>
        </div>
    </main>

    <script src="/js/legal.js"></script>
</body>
</html>`;

fs.mkdirSync('privacy', { recursive: true });
fs.writeFileSync('privacy/index.html', privacy);
console.log('✓ Generated privacy/index.html');
