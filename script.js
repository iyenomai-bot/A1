const BASE_URL = 'https://gnews.io/api/v4';

const statusEl = document.getElementById('status');
const headlineList = document.getElementById('headline-list');
const galleryGrid = document.getElementById('gallery-grid');


const escapeHTML = (text = '') =>
  String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

// (article 1)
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

// small headline cards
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
  const url = `${BASE_URL}/top-headlines?category=${category}&lang=en&max=10&apikey=${API_KEY}`;
  const response = await fetch(url);
  const data = await response.json();
  const articles = data.articles;

  statusEl.textContent = `Showing ${articles.length} ${category} stories.`;
  showFeatured(articles[0]);
  showHeadlines(articles.slice(1, 7));
  showGallery(articles);
};

getHeadlines('technology');