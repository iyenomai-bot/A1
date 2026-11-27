const BASE_URL = 'https://gnews.io/api/v4';

const statusEl = document.getElementById('status');
const headlineList = document.getElementById('headline-list');
const galleryGrid = document.getElementById('gallery-grid');
const categorySelect = document.getElementById('category');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const nextStoryBtn = document.getElementById('next-story-btn');
const refreshBtn = document.getElementById('refresh-btn');
const resetBtn = document.getElementById('reset-btn');

let currentArticles = [];
let featuredIndex = 0;

// Big featured story
const showFeatured = (article) => {
  const image = document.getElementById('featured-image');

  document.getElementById('featured-title').textContent = article.title;
  document.getElementById('featured-description').textContent = article.description;
  document.getElementById('featured-source').textContent = `Source: ${article.source.name}`;
  document.getElementById('featured-date').textContent = `Published: ${article.publishedAt.slice(0, 10)}`;
  document.getElementById('featured-link').href = article.url;

  if (article.image) {
    image.src = article.image;
    image.alt = article.title;
  }
};

// 6 small headline cards
const showHeadlines = (articles) => {
  let html = '';

  for (let i = 1; i <= 6; i++) {
    const a = articles[i];
    if (a) {
      let img = '';
      if (a.image) {
        img = `<img src="${a.image}" alt="">`;
      }
      html += `
        <article class="mini-card">
          ${img}
          <div>
            <h3><a href="${a.url}" target="_blank" rel="noopener">${a.title}</a></h3>
            <p>${a.source.name}</p>
          </div>
        </article>
      `;
    }
  }

  headlineList.innerHTML = html;
};

const showGallery = (articles) => {
  let html = '';

  for (let i = 0; i < 12; i++) {
    const a = articles[i];
    if (a && a.image) {
      html += `<img src="${a.image}" alt="${a.title}" loading="lazy">`;
    } else {
      html += '<div></div>';
    }
  }

  galleryGrid.innerHTML = html;
};

// Shows a message and clears the old stories when something goes wrong
const showError = (message) => {
  statusEl.textContent = message;
  headlineList.innerHTML = '';
  galleryGrid.innerHTML = '';
};

// Endpoint 1: top headlines by category
const getHeadlines = async (category) => {
  statusEl.textContent = 'Loading...';

  try {
    const url = `${BASE_URL}/top-headlines?category=${category}&lang=en&max=10&apikey=${API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`The news service answered with status ${response.status}.`);
    }

    const data = await response.json();
    currentArticles = data.articles;
    featuredIndex = 0;

    if (currentArticles.length === 0) {
      showError(`No ${category} stories found right now. Try another category.`);
      return;
    }

    statusEl.textContent = `Showing ${currentArticles.length} ${category} stories.`;
    showFeatured(currentArticles[0]);
    showHeadlines(currentArticles);
    showGallery(currentArticles);
  } catch (error) {
    showError(`Could not load the news. ${error.message} Check your connection and try again.`);
  }
};

// Endpoint 2: search by keyword
const searchNews = async (query) => {
  statusEl.textContent = 'Searching...';

  try {
    const url = `${BASE_URL}/search?q=${query}&lang=en&max=10&apikey=${API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`The news service answered with status ${response.status}.`);
    }

    const data = await response.json();
    currentArticles = data.articles;
    featuredIndex = 0;

    if (currentArticles.length === 0) {
      showError(`No stories found for "${query}". Try a different word.`);
      return;
    }

    statusEl.textContent = `Showing ${currentArticles.length} stories for "${query}".`;
    showFeatured(currentArticles[0]);
    showHeadlines(currentArticles);
    showGallery(currentArticles);
  } catch (error) {
    showError(`Could not search the news. ${error.message} Check your connection and try again.`);
  }
};

// Dropdown: load the chosen category
categorySelect.addEventListener('change', () => {
  searchInput.value = '';
  getHeadlines(categorySelect.value);
});

// Search form: run the search on click or Enter
searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  searchNews(searchInput.value);
});

// Next story: move the featured story along the list
nextStoryBtn.addEventListener('click', () => {
  if (currentArticles.length === 0) return;

  featuredIndex = featuredIndex + 1;
  if (featuredIndex >= currentArticles.length) {
    featuredIndex = 0;
  }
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
getHeadlines(categorySelect.value).then(() => {
  console.log('Headlines loaded');
});