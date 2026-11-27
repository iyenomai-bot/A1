const BASE_URL = 'https://gnews.io/api/v4';

const statusEl = document.getElementById('status');
const headlineList = document.getElementById('headline-list');
const galleryGrid = document.getElementById('gallery-grid');
const categorySelect = document.getElementById('category');
const searchInput = document.getElementById('search-input');
const nextStoryBtn = document.getElementById('next-story-btn');
const refreshBtn = document.getElementById('refresh-btn');
const resetBtn = document.getElementById('reset-btn');

let currentArticles = [];  

const escapeHTML = (text = '') =>
  String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));


const showFeatured = (article) => {
  const date = new Date(article.publishedAt).toLocaleDateString('en-CA', {
    year: 'numeric', month: 'long', day: 'numeric'
  });
  const image = document.getElementById('featured-image');

  document.getElementById('featured-title').textContent = article.title;
  document.getElementById('featured-description').textContent = article.description;
  document.getElementById('featured-source').textContent = `Source: ${article.source.name}`;
  document.getElementById('featured-date').textContent = `Published: ${date}`;
  document.getElementById('featured-link').href = article.url;

  if (article.image) {
    image.src = article.image;
    image.alt = article.title;
  }
};


const showHeadlines = (articles) => {
  headlineList.innerHTML = articles.map((a) => `
    <article class="mini-card">
      ${a.image ? `<img src="${escapeHTML(a.image)}" alt="" loading="lazy">` : ''}
      <div>
        <h3><a href="${escapeHTML(a.url)}" target="_blank" rel="noopener">${escapeHTML(a.title)}</a></h3>
        <p>${escapeHTML(a.source.name)}</p>
      </div>
    </article>
  `).join('');
};


const showGallery = (articles) => {
  const cells = [];
  for (let i = 0; i < 12; i++) {
    const article = articles[i];
    cells.push(
      article && article.image
        ? `<img src="${escapeHTML(article.image)}" alt="${escapeHTML(article.title)}" loading="lazy">`
        : '<div></div>'
    );
  }
  galleryGrid.innerHTML = cells.join('');
};

// Ask the API for the top headlines 
const getHeadlines = async (category) => {
  statusEl.textContent = 'Loading...';
  const url = `${BASE_URL}/top-headlines?category=${category}&lang=en&max=10&apikey=${API_KEY}`;
  const response = await fetch(url);
  const data = await response.json();

  currentArticles = data.articles;
  featuredIndex = 0;

  statusEl.textContent = `Showing ${currentArticles.length} ${category} stories.`;
  showFeatured(currentArticles[0]);
  showHeadlines(currentArticles.slice(1, 7));
  showGallery(currentArticles);
};

// Dropdown: load the chosen category
categorySelect.addEventListener('change', () => {
  getHeadlines(categorySelect.value);
});

// Next story: move the featured story along the list
nextStoryBtn.addEventListener('click', () => {
  if (currentArticles.length === 0) return;
  featuredIndex = (featuredIndex + 1) % currentArticles.length;
  showFeatured(currentArticles[featuredIndex]);
});

// Refresh: ask the API again for the same category
refreshBtn.addEventListener('click', () => {
  getHeadlines(categorySelect.value);
});

// Reset: back to the starting view
resetBtn.addEventListener('click', () => {
  categorySelect.value = 'technology';
  searchInput.value = '';
  getHeadlines('technology');
});

// Load headlines when the page first opens
getHeadlines(categorySelect.value);