import { init3DScene } from './three-scene.js';

const GITHUB_USERNAME = 'siraj-tex';
const REPO_CONTAINER = document.getElementById('repo-container');
const LOADER = document.getElementById('repo-loader');

/**
 * Fetches public repositories from GitHub
 */
async function fetchRepos() {
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch repositories. Infinite Tsukuyomi occurred.');
    }

    const repos = await response.json();
    renderRepos(repos);
  } catch (error) {
    console.error(error);
    REPO_CONTAINER.innerHTML = `<p style="color: var(--accent); text-align: center; width: 100%;">Error: ${error.message}</p>`;
  } finally {
    LOADER.style.display = 'none';
  }
}

/**
 * Renders repository cards into the container
 * @param {Array} repos 
 */
function renderRepos(repos) {
  REPO_CONTAINER.innerHTML = repos.map(repo => `
    <a href="${repo.html_url}" target="_blank" class="repo-card">
      <h3>${repo.name}</h3>
      <p>${repo.description || 'No description provided. This forbidden jutsu is yet to be documented.'} </p>
      <div class="repo-meta">
        <div class="repo-lang">
          <span class="lang-dot"></span>
          <span>${repo.language || 'Code'}</span>
        </div>
        <div>
          ⭐ ${repo.stargazers_count}
        </div>
      </div>
    </a>
  `).join('');
}

// Smooth scrolling for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    document.querySelector(this.getAttribute('href')).scrollIntoView({
      behavior: 'smooth'
    });
  });
});

// Intersection Observer for Reveal Animations
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
    }
  });
}, {
  threshold: 0.1
});

revealElements.forEach(el => revealObserver.observe(el));

// Initialize fetching
document.addEventListener('DOMContentLoaded', () => {
  init3DScene();
  fetchRepos();
  // Trigger animations for elements in view on load
  revealElements.forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight) {
      el.classList.add('active');
    }
  });
});
