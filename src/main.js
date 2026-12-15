import { OPP, POOL, ST, TYPES } from './data.js';
import { DB, U, esc, initDemoData, lv, sv } from './state.js';
import { filterOpportunities, matchScore, nextStepFor } from './career.js';
import './styles.css';
import './career.css';

const root = document.querySelector('#root');
const pages = [
  ['pulse', '◉', 'Overview'],
  ['jobs', '⌕', 'Opportunities'],
  ['applications', '▤', 'Applications'],
  ['road', '⇢', 'My plan'],
  ['me', '☺', 'Profile'],
];
let activePage = 'pulse';
let searchQuery = '';
let selectedType = 'All types';
let opportunities = OPP.map((opportunity) => ({ ...opportunity, is_demo: true }));
let feedNotice = 'Showing illustrative listings. Start the opportunity API to load imported records.';

initDemoData();
DB.cur = 'demo@lifeos.demo';
DB.rem = true;
const user = U();
user.careerTasks = user.careerTasks || [];

function showToast(message, isError = false) {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = isError ? 's err-toast' : 's';
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => { toast.className = ''; }, 2600);
}

function persist(message = 'Saved on this device.') {
  try {
    sv();
    showToast(message);
  } catch (error) {
    console.error('Could not persist LIFEOS data:', error);
    showToast('Could not save. Check browser storage and try again.', true);
  }
}

function applicationStatus(id) {
  return user.trk[String(id)] || 'Interested';
}

function isSaved(id) {
  return user.saved.map(String).includes(String(id));
}

function opportunityCard(opportunity) {
  const status = applicationStatus(opportunity.id);
  const match = matchScore(user.skills, opportunity.s);
  const saved = isSaved(opportunity.id);
  return `
    <article class="card opportunity">
      <div class="row sp wr">
        <span class="tag">${esc(opportunity.ty)}</span>
        <span class="tag">${match}% skill match</span>
      </div>
      <h2>${esc(opportunity.t)}</h2>
      <p class="mut">${esc(opportunity.o)} · ${esc(opportunity.lo)} · ${esc(opportunity.m)}</p>
      <div class="row wr skills">${opportunity.s.map((skill) => `<span class="tag">${esc(skill)}</span>`).join('')}</div>
      <p class="note">${esc(nextStepFor(status))}</p>
      <div class="row sp wr">
        <span class="mut">${opportunity.is_demo ? 'Illustrative sample listing' : `Source: ${esc(opportunity.source_name || 'Verified feed')}`}${opportunity.d === null || opportunity.d === undefined ? '' : ` · closes in ${Number(opportunity.d)} days`}</span>
        <button class="${saved ? '' : 'pri'}" data-action="save" data-id="${esc(opportunity.id)}">${saved ? 'Saved' : 'Save opportunity'}</button>
      </div>
      ${!opportunity.is_demo && opportunity.source_url ? `<a class="source-link" href="${esc(opportunity.source_url)}" target="_blank" rel="noopener noreferrer">Check original listing ↗</a>` : ''}
    </article>`;
}

function renderOverview() {
  const savedCount = user.saved.length;
  const tracked = Object.values(user.trk).filter((status) => status !== 'Interested').length;
  const done = user.careerTasks.filter((task) => task.done).length;
  const recommended = [...opportunities]
    .sort((left, right) => matchScore(user.skills, right.s) - matchScore(user.skills, left.s))
    .slice(0, 2);
  const upcoming = user.careerTasks.filter((task) => !task.done).slice(0, 3);
  return `
    <section class="card hero">
      <p class="mut">YOUR CAREER, ONE STEP AT A TIME</p>
      <h1>Good to see you, ${esc(user.name.split(' ')[0])}.</h1>
      <p>Discover an opportunity, make a plan, and keep track of your next step.</p>
      <button class="pri" data-page="jobs">Explore opportunities</button>
    </section>
    <section class="grid stats" aria-label="Career progress">
      <article class="card"><span class="mut">Saved</span><div class="big">${savedCount}</div><span class="mut">opportunities</span></article>
      <article class="card"><span class="mut">In progress</span><div class="big">${tracked}</div><span class="mut">applications</span></article>
      <article class="card"><span class="mut">Plan progress</span><div class="big">${done}/${user.careerTasks.length}</div><span class="mut">steps completed</span></article>
      <article class="card"><span class="mut">Career level</span><div class="big">${lv(user)}</div><span class="mut">${Number(user.xp) || 0} learning points</span></article>
    </section>
    <section class="section-head"><div><h2>Picked for your skills</h2><p class="mut">Match scores are based on the skills in your profile.</p></div><button data-page="jobs">See all</button></section>
    <p class="note">${esc(feedNotice)}</p>
    ${recommended.map(opportunityCard).join('')}
    <section class="section-head"><div><h2>Your next steps</h2><p class="mut">${done} of ${user.careerTasks.length} completed</p></div><button data-page="road">Open plan</button></section>
    ${upcoming.length ? `<div class="card">${upcoming.map((task) => `<div class="item"><span class="tag">${esc(task.kind || 'Career')}</span><div><strong>${esc(task.title)}</strong><p class="mut">${esc(task.detail || 'A small step toward your goal.')}</p></div></div>`).join('')}</div>` : '<div class="card"><p class="mut">No open tasks. Add one to your plan when you find an opportunity.</p></div>'}`;
}

function renderJobs() {
  const filtered = filterOpportunities(opportunities, { query: searchQuery, type: selectedType });
  return `
    <section class="section-head"><div><p class="mut">CAREER DISCOVERY</p><h1>Opportunities</h1><p class="mut">Search sample listings and save the ones you want to explore.</p></div></section>
    <div class="card filters">
      <label for="opportunity-search">Search by role, location, employer, or skill</label>
      <input id="opportunity-search" type="search" value="${esc(searchQuery)}" placeholder="e.g. data, Pretoria, Python">
      <label for="opportunity-type">Opportunity type</label>
      <select id="opportunity-type">${['All types', ...TYPES].map((type) => `<option value="${esc(type)}" ${selectedType === type ? 'selected' : ''}>${esc(type)}</option>`).join('')}</select>
      <p class="note">${esc(feedNotice)} Always confirm details with the source before applying.</p>
    </div>
    <p class="mut result-count" aria-live="polite">${filtered.length} sample listing${filtered.length === 1 ? '' : 's'}</p>
    ${filtered.length ? filtered.map(opportunityCard).join('') : '<div class="card"><p>No listings match. Try a broader search.</p></div>'}`;
}

function renderApplications() {
  const tracked = opportunities.filter((opportunity) => isSaved(opportunity.id) || user.trk[String(opportunity.id)]);
  if (!tracked.length) {
    return `<section class="section-head"><div><p class="mut">YOUR CAREER PIPELINE</p><h1>Applications</h1></div></section>
      <div class="card"><h2>Start with one opportunity</h2><p class="mut">Save a listing to track its status and your next action here.</p><button class="pri" data-page="jobs">Browse listings</button></div>`;
  }
  return `<section class="section-head"><div><p class="mut">YOUR CAREER PIPELINE</p><h1>Applications</h1><p class="mut">Keep the next action visible at every stage.</p></div></section>
    ${tracked.map((opportunity) => {
      const status = applicationStatus(opportunity.id);
      return `<article class="card">
        <div class="row sp wr"><div><h2>${esc(opportunity.t)}</h2><p class="mut">${esc(opportunity.o)} · ${esc(opportunity.lo)}</p></div>
          <label class="status-label">Stage
            <select data-status-for="${esc(opportunity.id)}">${ST.map((item) => `<option ${item === status ? 'selected' : ''} value="${esc(item)}">${esc(item)}</option>`).join('')}</select>
          </label>
        </div>
        <p class="note"><strong>Suggested next step:</strong> ${esc(nextStepFor(status))}</p>
        <div class="row wr">
          <button data-action="make-task" data-id="${esc(opportunity.id)}">Add next step to plan</button>
          <button data-action="remove-save" data-id="${esc(opportunity.id)}">Remove from saved</button>
        </div>
      </article>`;
    }).join('')}`;
}

function renderPlan() {
  const topOpportunity = [...opportunities].sort((a, b) => matchScore(user.skills, b.s) - matchScore(user.skills, a.s))[0];
  if (!topOpportunity) return '<div class="card"><p class="mut">No opportunity skills are available yet. Load the feed to build a skill plan.</p></div>';
  const missingSkills = topOpportunity.s.filter((skill) => !user.skills.includes(skill));
  return `<section class="section-head"><div><p class="mut">TURN INTENT INTO ACTION</p><h1>My plan</h1><p class="mut">Small, concrete tasks make progress easier to sustain.</p></div></section>
    <form class="card task-form" id="task-form"><label for="task-title">Add a career task</label><div class="row"><input id="task-title" name="title" maxlength="120" required placeholder="e.g. Ask someone to review my CV"><button class="pri" type="submit">Add task</button></div></form>
    <div class="card task-list">${user.careerTasks.length ? user.careerTasks.map((task) => `<div class="item task-row"><button class="task-check ${task.done ? 'is-done' : ''}" aria-label="${task.done ? 'Reopen' : 'Complete'} ${esc(task.title)}" data-action="toggle-task" data-id="${esc(task.id)}">${task.done ? '✓' : '○'}</button><div><strong class="${task.done ? 'task-done' : ''}">${esc(task.title)}</strong><p class="mut">${esc(task.detail || task.kind || 'Career task')}</p></div><button class="remove-task" aria-label="Remove ${esc(task.title)}" data-action="delete-task" data-id="${esc(task.id)}">×</button></div>`).join('') : '<p class="mut">Your plan is clear. Add one next action above.</p>'}</div>
    <section class="card"><p class="mut">SKILL GAP TO EXPLORE</p><h2>${esc(topOpportunity.t)}</h2><p class="mut">Based on your profile, these listed skills are not yet selected:</p>
      ${missingSkills.length ? `<div class="row wr">${missingSkills.map((skill) => `<button class="chip" data-action="add-skill-task" data-skill="${esc(skill)}">＋ ${esc(skill)}</button>`).join('')}</div>` : '<p class="tag ok">Your profile matches all listed skills for this sample role.</p>'}
      <p class="note">This is a simple skills overlap, not a hiring prediction or guarantee.</p>
    </section>`;
}

function renderProfile() {
  return `<section class="section-head"><div><p class="mut">YOUR STARTING POINT</p><h1>Profile & skills</h1><p class="mut">Choose skills you can demonstrate. Match scores update immediately.</p></div></section>
    <section class="card"><label for="profile-name">Name</label><input id="profile-name" maxlength="80" value="${esc(user.name)}">
      <label for="profile-location">Location</label><input id="profile-location" maxlength="80" value="${esc(user.loc)}">
      <h2>Skills</h2><p class="mut">Select the skills you currently have.</p><div class="row wr">${POOL.map((skill) => `<button class="chip ${user.skills.includes(skill) ? 'on' : ''}" data-action="skill" data-skill="${esc(skill)}" aria-pressed="${user.skills.includes(skill)}">${esc(skill)}</button>`).join('')}</div>
      <p class="note">Your demo profile is stored in this browser only. Do not enter sensitive personal information.</p>
      <button data-action="save-profile" class="pri">Save profile</button>
    </section>
    <section class="card"><h2>Prototype data</h2><p class="mut">Listings are labeled sample data. This version does not submit applications or contact employers.</p><button data-action="reset-demo">Reset demo data</button></section>`;
}

function contentForPage() {
  if (activePage === 'jobs') return renderJobs();
  if (activePage === 'applications') return renderApplications();
  if (activePage === 'road') return renderPlan();
  if (activePage === 'me') return renderProfile();
  return renderOverview();
}

function navMarkup(className) {
  return `<nav class="${className}" aria-label="Primary navigation">${pages.map(([id, icon, label]) => `<button class="${id === activePage ? 'on' : ''}" data-page="${id}" aria-current="${id === activePage ? 'page' : 'false'}"><i>${icon}</i><span>${label}</span></button>`).join('')}</nav>`;
}

function render() {
  root.className = 'app';
  root.innerHTML = `${navMarkup('side')}<main id="main-content">
    <header class="brand"><span class="tag">CAREER LAUNCH · DEMO</span><b>LIFEOS</b><span class="mut">${esc(user.loc)}</span></header>
    ${navMarkup('bar')}
    <div class="page-content">${contentForPage()}</div>
  </main><div id="toast" role="status" aria-live="polite"></div>`;
}

function mapOpportunity(record) {
  const closesAt = record.closes_at ? Date.parse(record.closes_at) : NaN;
  const daysUntilClose = Number.isFinite(closesAt)
    ? Math.max(0, Math.ceil((closesAt - Date.now()) / 86400000))
    : null;
  return {
    id: String(record.id),
    t: record.title,
    o: record.organization,
    ty: record.type,
    lo: record.location,
    m: record.mode,
    d: daysUntilClose,
    s: Array.isArray(record.required_skills) ? record.required_skills : [],
    source_name: record.source_name,
    source_url: record.source_url,
    closes_at: record.closes_at,
    is_demo: record.is_demo === true,
  };
}

async function loadOpportunityFeed() {
  const feedUrl = import.meta.env.VITE_OPPORTUNITY_API_URL
    || (import.meta.env.DEV ? '/api/opportunities/' : '');
  if (!feedUrl) {
    feedNotice = 'Showing illustrative listings. Set VITE_OPPORTUNITY_API_URL to connect the live feed.';
    render();
    return;
  }
  try {
    const response = await fetch(feedUrl, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`Opportunity feed returned ${response.status}`);
    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error('Opportunity API did not return JSON');
    }
    const data = await response.json();
    if (!Array.isArray(data.results)) throw new Error('Opportunity feed response is missing results');
    opportunities = data.results.map(mapOpportunity);
    feedNotice = data.count
      ? `Loaded ${data.count} record(s) from the monitored feed. Listings marked demo are illustrative.`
      : 'The monitored feed is empty. Showing no listings until an import succeeds.';
  } catch (error) {
    console.info('Opportunity feed unavailable; keeping the local demo listings.', error);
    opportunities = OPP.map((opportunity) => ({ ...opportunity, is_demo: true }));
    feedNotice = 'Live feed unavailable; showing illustrative sample listings only.';
  }
  render();
}

function addTask(title, detail = 'A small step toward your career goal.', kind = 'Career') {
  user.careerTasks.unshift({ id: crypto.randomUUID(), title, detail, kind, done: false, createdAt: new Date().toISOString() });
}

function onClick(event) {
  const pageButton = event.target.closest('[data-page]');
  if (pageButton) {
    activePage = pageButton.dataset.page;
    render();
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id, skill } = button.dataset;

  if (action === 'save') {
    if (isSaved(id)) {
      user.saved = user.saved.filter((savedId) => String(savedId) !== String(id));
    } else {
      user.saved.push(String(id));
      user.trk[String(id)] = user.trk[String(id)] || 'Interested';
    }
    render();
    loadOpportunityFeed();
    persist(isSaved(id) ? 'Opportunity saved.' : 'Opportunity removed from saved.');
  } else if (action === 'remove-save') {
    user.saved = user.saved.filter((savedId) => String(savedId) !== String(id));
    render();
    persist('Removed from saved opportunities.');
  } else if (action === 'make-task') {
    const opportunity = opportunities.find((item) => String(item.id) === String(id));
    if (opportunity) {
      addTask(`Next step: ${opportunity.t}`, nextStepFor(applicationStatus(id)), 'Application');
      render();
      persist('Next step added to your plan.');
    }
  } else if (action === 'toggle-task') {
    const task = user.careerTasks.find((item) => String(item.id) === String(id));
    if (task) task.done = !task.done;
    render();
    persist(task?.done ? 'Task completed.' : 'Task reopened.');
  } else if (action === 'delete-task') {
    user.careerTasks = user.careerTasks.filter((task) => String(task.id) !== String(id));
    render();
    persist('Task removed.');
  } else if (action === 'skill') {
    user.skills = user.skills.includes(skill)
      ? user.skills.filter((item) => item !== skill)
      : [...user.skills, skill];
    render();
    persist('Skills updated.');
  } else if (action === 'add-skill-task') {
    addTask(`Explore ${skill}`, `Find a learning resource and add evidence of ${skill} to your profile.`, 'Skill development');
    render();
    persist('Skill-development task added.');
  } else if (action === 'save-profile') {
    const name = document.querySelector('#profile-name')?.value.trim();
    const location = document.querySelector('#profile-location')?.value.trim();
    if (!name || !location) {
      showToast('Name and location are required.', true);
      return;
    }
    user.name = name;
    user.loc = location;
    render();
    persist('Profile updated.');
  } else if (action === 'reset-demo') {
    if (!window.confirm('Reset your local LIFEOS demo data? This cannot be undone.')) return;
    localStorage.removeItem('lifeos-demo-v2');
    window.location.reload();
  }
}

root.addEventListener('click', onClick);
root.addEventListener('input', (event) => {
  if (event.target.id === 'opportunity-search') {
    searchQuery = event.target.value;
    const cursor = event.target.selectionStart;
    render();
    const input = document.querySelector('#opportunity-search');
    input?.focus();
    input?.setSelectionRange(cursor, cursor);
  }
});
root.addEventListener('change', (event) => {
  if (event.target.id === 'opportunity-type') {
    selectedType = event.target.value;
    render();
  } else if (event.target.matches('[data-status-for]')) {
    const id = event.target.dataset.statusFor;
    user.trk[id] = event.target.value;
    if (!isSaved(id)) user.saved.push(String(id));
    render();
    persist('Application stage updated.');
  }
});
root.addEventListener('submit', (event) => {
  if (event.target.id !== 'task-form') return;
  event.preventDefault();
  const input = event.target.querySelector('[name="title"]');
  const title = input.value.trim();
  if (!title) {
    showToast('Enter a task before adding it.', true);
    return;
  }
  addTask(title);
  render();
  persist('Task added to your plan.');
});

render();
loadOpportunityFeed();
