// Highlight the current section's nav link while scrolling
const sections = document.querySelectorAll('section[id], header[id]');
const navLinks = document.querySelectorAll('.nav-links a');

function setActiveLink() {
  let currentId = '';
  const scrollPos = window.scrollY + 120; // offset for sticky nav height

  document.querySelectorAll('section[id]').forEach((section) => {
    if (scrollPos >= section.offsetTop) {
      currentId = section.getAttribute('id');
    }
  });

  navLinks.forEach((link) => {
    link.style.color = '';
    const href = link.getAttribute('href').replace('#', '');
    if (href === currentId) {
      link.style.color = 'var(--add)';
    }
  });
}

window.addEventListener('scroll', setActiveLink);
window.addEventListener('load', setActiveLink);

// Smooth-scroll for in-page nav links (extra safety on top of CSS scroll-behavior)
navLinks.forEach((link) => {
  link.addEventListener('click', (e) => {
    const targetId = link.getAttribute('href');
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ---------- GitHub API: pull live public repos ----------
const GITHUB_USERNAME = 'satyamgarg195';
const ghStatus = document.getElementById('github-status');
const ghContainer = document.getElementById('github-repos');

async function loadGithubRepos() {
  if (!ghContainer) return;
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`);
    if (!res.ok) throw new Error('GitHub API request failed (' + res.status + ')');
    const repos = await res.json();

    if (!Array.isArray(repos) || repos.length === 0) {
      ghStatus.textContent = 'No public repositories found yet — check back soon.';
      return;
    }

    ghStatus.style.display = 'none';
    ghContainer.innerHTML = repos.map((repo) => `
      <a class="proj-card" href="${repo.html_url}" target="_blank" rel="noopener" style="text-decoration:none; display:block;">
        <div class="gh-repo-name">
          <span class="proj-name">${repo.name}</span>
          <span class="gh-stars">★ ${repo.stargazers_count}</span>
        </div>
        <div class="proj-desc">${repo.description ? repo.description : 'No description provided.'}</div>
        <div class="proj-stack">${repo.language ? `<span>${repo.language}</span>` : ''}</div>
      </a>
    `).join('');
  } catch (err) {
    ghStatus.textContent = 'Could not load repos right now (GitHub API may be rate-limited). Visit the GitHub profile directly instead.';
    ghStatus.classList.add('error');
  }
}

loadGithubRepos();

// ---------- Email / Call buttons: give visible feedback (mailto:/tel: are silent on desktops without a configured app) ----------
const emailBtn = document.getElementById('email-btn');
const callBtn = document.getElementById('call-btn');
const contactToast = document.getElementById('contact-toast');

function showToast(message) {
  if (!contactToast) return;
  contactToast.textContent = message;
  contactToast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => contactToast.classList.remove('show'), 4000);
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    return false;
  }
}

if (emailBtn) {
  emailBtn.addEventListener('click', async () => {
    const copied = await copyToClipboard('satyamgarg195@gmail.com');
    showToast(copied
      ? 'Email address copied: satyamgarg195@gmail.com — opening your mail app…'
      : 'Email: satyamgarg195@gmail.com — opening your mail app…');
  });
}

if (callBtn) {
  callBtn.addEventListener('click', async () => {
    const copied = await copyToClipboard('+91 8740003097');
    showToast(copied
      ? 'Phone number copied: +91 8740003097 — opening your phone app…'
      : 'Phone: +91 8740003097 — opening your phone app…');
  });
}

// ---------- Contact form: submit via FormSubmit without leaving the page ----------
const contactForm = document.getElementById('contact-form');
const formNote = document.getElementById('form-note');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    formNote.textContent = '';
    formNote.className = 'form-note';

    try {
      const formData = new FormData(contactForm);
      const ajaxUrl = contactForm.action.replace('https://formsubmit.co/', 'https://formsubmit.co/ajax/');
      const res = await fetch(ajaxUrl, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });

      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data && data.success === 'false') {
          formNote.textContent = 'Almost done — check satyamgarg195@gmail.com inbox (or spam) for a one-time confirmation email from FormSubmit and click the link. After that, this form will work instantly.';
          formNote.classList.add('error');
        } else {
          formNote.textContent = 'Message sent — thanks for reaching out! I\'ll reply soon.';
          formNote.classList.add('success');
          contactForm.reset();
        }
      } else {
        throw new Error('Form submission failed');
      }
    } catch (err) {
      formNote.textContent = 'Something went wrong. Please email me directly at satyamgarg195@gmail.com.';
      formNote.classList.add('error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });
}