import './styles.css';
import './career.css';
import { isSupabaseConfigured } from './lib/supabase.js';
import { authApi, profileApi, opportunityApi, savedOpportunityApi, applicationApi, userSkillApi, skillApi } from './services/lifeos-api.js';

const root = document.querySelector('#root');
const esc = (value = '') => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const statuses = ['Interested', 'Preparing', 'Applied', 'Interviewing', 'Offered', 'Rejected', 'Withdrawn'];
const pages = [['overview', 'Overview'], ['opportunities', 'Opportunities'], ['saved', 'Saved'], ['applications', 'Applications'], ['profile', 'Profile']];
let session = null;
let profile = null;
let opportunities = [];
let saved = [];
let applications = [];
let skills = [];
let mySkills = [];
let activePage = 'overview';
let authMode = 'signin';
let busy = false;
let notice = '';
let isError = false;

function toast(message, error = false) {
  notice = message;
  isError = error;
  render();
}
function displayError(error) {
  console.error(error);
  toast(error?.message || 'Something went wrong. Please try again.', true);
}
function authView() {
  return `
    <main class="page-content">
      <section class="card hero">
        <p class="mut">YOUR CAREER AND SKILLS ECOSYSTEM</p><h1>LIFEOS</h1>
        <p>Sign in to access your real profile, opportunities and saved activity.</p>
      </section>
      <form class="card" id="auth-form">
        <h2>${authMode === 'signin' ? 'Welcome back' : 'Create your LIFEOS account'}</h2>
        ${authMode === 'signup' ? `
          <label for="full-name">Full name</label><input id="full-name" name="fullName" maxlength="120" required autocomplete="name">
          <label for="username">Username (optional)</label><input id="username" name="username" maxlength="20" pattern="[a-zA-Z0-9_]{3,20}" autocomplete="username">
          <label for="account-type">Account type</label><select id="account-type" name="accountType"><option>Student</option><option>Graduate</option><option>Job seeker</option><option>Professional</option><option>Entrepreneur</option><option>Freelancer</option></select>
          <label for="location">Location</label><input id="location" name="location" value="South Africa" maxlength="120">
        ` : ''}
        <label for="email">Email</label><input id="email" name="email" type="email" required autocomplete="email">
        <label for="password">Password</label><input id="password" name="password" type="password" minlength="8" required autocomplete="${authMode === 'signin' ? 'current-password' : 'new-password'}">
        <button class="pri" type="submit" ${busy ? 'disabled' : ''}>${busy ? 'Please wait…' : authMode === 'signin' ? 'Sign in' : 'Create account'}</button>
        <p class="mut">${authMode === 'signin' ? 'New to LIFEOS?' : 'Already have an account?'} <button type="button" data-auth-toggle>${authMode === 'signin' ? 'Create an account' : 'Sign in'}</button></p>
      </form>
    </main>`;
}
function header() {
  return `<header class="brand"><b>LIFEOS</b><span class="mut">${esc(profile?.location || 'South Africa')}</span><button data-action="signout">Sign out</button></header>`;
}
function nav() {
  return `<nav class="bar" aria-label="Main navigation">${pages.map(([id, label]) => `<button data-page="${id}" class="${activePage === id ? 'on' : ''}">${label}</button>`).join('')}</nav>`;
}
function opportunityCard(item) {
  const skillNames = (item.skills || []).map((skill) => skill.name);
  const isSaved = saved.some((row) => row.id === item.id);
  return `<article class="card opportunity">
    <div class="row sp wr"><span class="tag">${esc(item.type)}</span><span class="tag">${item.isDemo ? 'Demo listing' : 'Published listing'}</span></div>
    <h2>${esc(item.title)}</h2><p class="mut">${esc(item.organisation || 'Organisation not specified')} · ${esc(item.location || 'Location not specified')} · ${esc(item.workMode || 'Work mode not specified')}</p>
    <p>${esc(item.description || '')}</p>
    <div class="row wr skills">${skillNames.map((name) => `<span class="tag">${esc(name)}</span>`).join('')}</div>
    <div class="row wr"><button class="${isSaved ? '' : 'pri'}" data-action="save" data-id="${item.id}">${isSaved ? 'Remove saved' : 'Save opportunity'}</button><button data-action="track" data-id="${item.id}">${applications.some((app) => app.opportunityId === item.id) ? 'Application tracked' : 'Track application'}</button></div>
  </article>`;
}
function overview() {
  return `<section class="card hero"><p class="mut">YOUR CAREER, ONE STEP AT A TIME</p><h1>Welcome, ${esc((profile?.full_name || 'there').split(' ')[0])}.</h1><p>Discover opportunities and keep your career activity together.</p><button class="pri" data-page="opportunities">Explore opportunities</button></section>
    <section class="grid stats">
      <article class="card"><span class="mut">Live listings</span><div class="big">${opportunities.length}</div></article>
      <article class="card"><span class="mut">Saved</span><div class="big">${saved.length}</div></article>
      <article class="card"><span class="mut">Applications</span><div class="big">${applications.length}</div></article>
      <article class="card"><span class="mut">Skills</span><div class="big">${mySkills.length}</div></article>
    </section><p class="note">Your account data is loaded from Supabase. Listings are limited to active and published opportunities.</p>
    ${opportunities.slice(0, 3).map(opportunityCard).join('')}`;
}
function savedView() {
  return `<section class="section-head"><h1>Saved opportunities</h1></section>
    ${saved.length ? saved.map(opportunityCard).join('') : '<div class="card"><p class="mut">You have not saved any opportunities yet.</p></div>'}`;
}
function applicationsView() {
  return `<section class="section-head"><h1>Applications</h1><p class="mut">Track your progress against opportunities.</p></section>
    ${applications.length ? applications.map((app) => `<article class="card"><h2>${esc(app.opportunity?.title || 'Opportunity')}</h2><p class="mut">${esc(app.opportunity?.organisation || '')}</p><label>Status</label><select data-status-for="${esc(app.id)}">${statuses.map((status) => `<option value="${status}" ${app.status === status ? 'selected' : ''}>${status}</option>`).join('')}</select></article>`).join('') : '<div class="card"><p class="mut">No applications tracked yet. Save an opportunity, then start tracking it here.</p></div>'}`;
}
function profileView() {
  const selected = new Set(mySkills.map((row) => row.skillId));
  return `<section class="section-head"><h1>Your profile</h1><p class="mut">These details are stored in your Supabase profile.</p></section>
    <form class="card" id="profile-form">
      <label for="profile-name">Full name</label><input id="profile-name" name="full_name" maxlength="120" value="${esc(profile?.full_name || '')}" required>
      <label for="profile-location">Location</label><input id="profile-location" name="location" maxlength="120" value="${esc(profile?.location || '')}">
      <label for="profile-headline">Headline</label><input id="profile-headline" name="headline" maxlength="160" value="${esc(profile?.headline || '')}">
      <label for="profile-bio">About</label><textarea id="profile-bio" name="bio" maxlength="1000">${esc(profile?.bio || '')}</textarea>
      <button class="pri" type="submit">Save profile</button>
    </form>
    <section class="card"><h2>My skills</h2><p class="mut">Select skills you can currently demonstrate.</p>
      <div class="row wr skills">${skills.map((skill) => `<button type="button" class="chip ${selected.has(skill.id) ? 'on' : ''}" data-action="skill" data-id="${skill.id}" aria-pressed="${selected.has(skill.id)}">${esc(skill.name)}</button>`).join('')}</div>
      <p class="note">Skills marked as verified or quest-earned are not removed when you change your self-selected skills.</p>
    </section>`;
}
function render() {
  if (!root) return;
  root.className = 'app';
  if (!session) {
    root.innerHTML = `<main id="main-content"><header class="brand"><b>LIFEOS</b></header>${authView()}</main><div id="toast" role="status">${esc(notice)}</div>`;
  } else {
    const body = activePage === 'opportunities' ? `<section class="section-head"><h1>Opportunities</h1><p class="mut">Published opportunities from your LIFEOS database.</p></section>${opportunities.length ? opportunities.map(opportunityCard).join('') : '<div class="card"><p class="mut">No published opportunities are available yet.</p></div>'}`
      : activePage === 'saved' ? savedView()
      : activePage === 'applications' ? applicationsView()
      : activePage === 'profile' ? profileView() : overview();
    root.innerHTML = `${header()}<main id="main-content">${nav()}<div class="page-content">${body}</div></main><div id="toast" role="status" class="${isError ? 'err-toast' : ''}">${esc(notice)}</div>`;
  }
}
async function refreshData() {
  const [nextProfile, nextOpportunities, nextSaved, nextApplications, nextSkills, nextMySkills] = await Promise.all([
    profileApi.getMine(), opportunityApi.list(), savedOpportunityApi.listMine(), applicationApi.listMine(), skillApi.list(), userSkillApi.listMine(),
  ]);
  profile = nextProfile;
  opportunities = nextOpportunities;
  saved = nextSaved;
  applications = nextApplications;
  skills = nextSkills;
  mySkills = nextMySkills;
  render();
}
async function start() {
  if (!isSupabaseConfigured) {
    session = null;
    notice = 'Supabase is not configured yet. Add the Project URL and publishable key to the GitHub Actions repository secrets before building the app.';
    render();
    return;
  }
  try {
    session = await authApi.getSession();
    if (session) await refreshData();
    else render();
  } catch (error) { displayError(error); }
}
root.addEventListener('click', async (event) => {
  const toggle = event.target.closest('[data-auth-toggle]');
  if (toggle) { authMode = authMode === 'signin' ? 'signup' : 'signin'; notice = ''; render(); return; }
  const page = event.target.closest('[data-page]');
  if (page) { activePage = page.dataset.page; render(); return; }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  try {
    if (action === 'signout') { await authApi.signOut(); session = null; profile = null; notice = 'You have signed out.'; render(); }
    if (action === 'track') {
      if (!applications.some((app) => app.opportunityId === Number(id))) {
        await applicationApi.upsert({ opportunityId: Number(id), status: 'Interested' });
        await refreshData();
        toast('Opportunity added to your application tracker.');
      } else { toast('This opportunity is already in your tracker.'); }
    }
    if (action === 'save') {
      const itemId = Number(id);
      if (saved.some((row) => row.id === itemId)) await savedOpportunityApi.remove(itemId);
      else await savedOpportunityApi.save(itemId);
      await refreshData();
      toast('Saved opportunities updated.');
    }
    if (action === 'skill') {
      const skillId = Number(id);
      if (mySkills.some((row) => row.skillId === skillId && row.source === 'self')) await userSkillApi.remove(skillId);
      else if (!mySkills.some((row) => row.skillId === skillId)) await userSkillApi.add(skillId);
      await refreshData();
      toast('Your skills have been updated.');
    }
  } catch (error) { displayError(error); }
});
root.addEventListener('submit', async (event) => {
  if (event.target.id === 'auth-form') {
    event.preventDefault();
    const form = new FormData(event.target);
    busy = true; render();
    try {
      if (authMode === 'signin') {
        const result = await authApi.signIn({ email: form.get('email'), password: form.get('password') });
        session = result.session;
        await refreshData();
        toast('Signed in successfully.');
      } else {
        const result = await authApi.signUp({ email: form.get('email'), password: form.get('password'), fullName: form.get('fullName'), username: form.get('username'), accountType: form.get('accountType'), location: form.get('location') });
        session = result.session;
        if (session) { await refreshData(); toast('Your account is ready.'); }
        else { notice = 'Account created. Check your email to confirm your address, then sign in.'; authMode = 'signin'; render(); }
      }
    } catch (error) { displayError(error); }
    finally { busy = false; render(); }
  }
  if (event.target.id === 'profile-form') {
    event.preventDefault();
    const form = new FormData(event.target);
    try {
      profile = await profileApi.updateMine({ full_name: form.get('full_name'), location: form.get('location'), headline: form.get('headline'), bio: form.get('bio') });
      toast('Profile saved to Supabase.');
    } catch (error) { displayError(error); }
  }
});
root.addEventListener('change', async (event) => {
  if (event.target.matches('[data-status-for]')) {
    const app = applications.find((item) => String(item.id) === event.target.dataset.statusFor);
    if (!app) return;
    try {
      await applicationApi.updateStatus(app.id, event.target.value);
      applications = await applicationApi.listMine();
      toast('Application status updated.');
    } catch (error) { displayError(error); }
  }
});
render();
start();
