async function loadComponent(selector, filePath, callback) {
  try {
    const response = await fetch(filePath);
    if (!response.ok) throw new Error(`Не удалось загрузить ${filePath}`);
    const html = await response.text();
    document.querySelector(selector).innerHTML = html;
    if (callback) callback();
  } catch (error) {
    console.error(error);
  }
}

let products = [];
const ITEMS_PER_PAGE = 12;
let currentPage = 1;
let currentCategory = 'all';

async function loadProducts() {
  try {
    const response = await fetch('api/get-products.php');
    const data = await response.json();

    products = data.map(item => ({
      id: item.id,
      title: item.name,
      price: item.price,
      rating: 5,
      img: item.image_url || 'images/default.jpg',
      category: getCategorySlug(item.category_id),
      description: item.description || ''
    }));

    return products;

  } catch (error) {
    console.error('Ошибка загрузки товаров:', error);
    return [];
  }
}

function getCategorySlug(categoryId) {
  const map = {
    1: 'mono',
    2: 'mix',
    3: 'herbs',
    4: 'salt',
    5: 'baking',
    6: 'sets'
  };
  return map[categoryId] || 'all';
}

function initApp() {
  filterProducts('all');

  const catalogSection = document.querySelector('.catalog') || document.querySelector('.products');
  const scope = catalogSection || document;

  scope.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      scope.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterProducts(btn.dataset.category);
    });
  });

  addPointerCursor();
}

function renderCards(productsToRender) {
  const container = document.getElementById('product-cards');
  if (!container) return;

  container.innerHTML = '';

  productsToRender.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <button class="favorite-btn" onclick="toggleFavorite(event, ${product.id})" title="Добавить в избранное">
        <svg viewBox="0 0 24 24">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      </button>
      <img src="${product.img}" alt="${product.title}" onerror="this.src='images/default.jpg'">
      <div class="product-card__content">
        <div class="product-card__top">
          <h3>${product.title}</h3>
          <div class="rating">${'★'.repeat(product.rating)}${'☆'.repeat(5 - product.rating)}</div>
        </div>
        <div class="product-card__center">
          <p class="price">${product.price} ₽</p>
        </div>
        <div class="product-card__bottom">
          <button>В корзину</button>
        </div>
      </div>
    `;

    card.querySelector('.product-card__bottom button').addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart({
        id: product.id,
        title: product.title,
        price: product.price,
        img: product.img
      });
    });

    container.appendChild(card);
  });

  addPointerCursor();
  loadFavoritesStatus();
}

function renderPagination(filteredProducts) {
  const pagination = document.getElementById('pagination');
  if (!pagination) return;

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  pagination.innerHTML = '';

  if (totalPages <= 1) return;

  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement('button');
    btn.textContent = i;
    if (i === currentPage) btn.classList.add('active');

    btn.addEventListener('click', () => {
      currentPage = i;
      renderPage(filteredProducts);
      renderPagination(filteredProducts);
    });

    pagination.appendChild(btn);
  }

  if (currentPage < totalPages) {
    const nextBtn = document.createElement('button');
    nextBtn.textContent = '>';
    nextBtn.classList.add('arrow');

    nextBtn.addEventListener('click', () => {
      currentPage++;
      renderPage(filteredProducts);
      renderPagination(filteredProducts);
    });

    pagination.appendChild(nextBtn);
  }
}

function renderPage(filteredProducts) {
  const container = document.getElementById('product-cards');
  if (!container) return;

  container.innerHTML = '';

  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;
  const pageProducts = filteredProducts.slice(start, end);

  pageProducts.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <button class="favorite-btn" onclick="toggleFavorite(event, ${product.id})" title="Добавить в избранное">
        <svg viewBox="0 0 24 24">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      </button>
      <img src="${product.img}" alt="${product.title}" onerror="this.src='images/default.jpg'">
      <div class="product-card__content">
        <div class="product-card__top">
          <h3>${product.title}</h3>
          <div class="rating">${'★'.repeat(product.rating)}${'☆'.repeat(5 - product.rating)}</div>
        </div>
        <div class="product-card__center">
          <p class="price">${product.price} ₽</p>
        </div>
        <div class="product-card__bottom">
          <button>В корзину</button>
        </div>
      </div>
    `;

    card.querySelector('.product-card__bottom button').addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart({
        id: product.id,
        title: product.title,
        price: product.price,
        img: product.img
      });
    });

    container.appendChild(card);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
  loadFavoritesStatus();
}

function filterProducts(category) {
  currentCategory = category;
  currentPage = 1;

  const filtered = category === 'all'
    ? products
    : products.filter(p => p.category === category);

  renderPage(filtered);
  renderPagination(filtered);
}

document.addEventListener('click', (e) => {
  const card = e.target.closest('.product-card');

  if (card) {
    if (e.target.closest('button')) {
      e.stopPropagation();
      return;
    }

    const titleEl = card.querySelector('h3');
    if (titleEl) {
      const title = titleEl.textContent;
      const product = products.find(p => p.title === title);

      if (product && product.id) {
        window.location.href = `product.html?id=${product.id}`;
      }
    }
  }
});

function addPointerCursor() {
  const cards = document.querySelectorAll('.product-card');
  cards.forEach(card => {
    card.style.cursor = 'pointer';
  });
}

async function toggleFavorite(event, productId) {
  event.stopPropagation();

  if (typeof currentUser === 'undefined' || !currentUser) {
    alert('Сначала авторизуйтесь!');
    if (typeof openModal === 'function') {
      openModal('auth-modal');
    }
    return;
  }

  try {
    const res = await fetch('api/add-to-favorites.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: productId })
    });

    const data = await res.json();

    if (data.success) {
      const btn = event.target.closest('.favorite-btn');
      btn.classList.toggle('active');
    } else {
      alert(data.error || 'Ошибка');
    }
  } catch (error) {
    alert('Ошибка соединения');
  }
}

async function loadFavoritesStatus() {
  try {
    const res = await fetch('api/get-favorites.php');
    const data = await res.json();

    if (Array.isArray(data)) {
      const favoriteIds = data.map(f => f.product_id || f.id);

      document.querySelectorAll('.favorite-btn').forEach(btn => {
        const onclick = btn.getAttribute('onclick');
        const match = onclick.match(/toggleFavorite\(event,\s*(\d+)\)/);

        if (match) {
          const productId = parseInt(match[1]);
          if (favoriteIds.includes(productId)) {
            btn.classList.add('active');
          } else {
            btn.classList.remove('active');
          }
        }
      });
    }
  } catch (error) {
    console.log('Не загружен статус избранного');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadComponent('#header-placeholder', 'header.html', () => {
    if (typeof loadCart === 'function') {
      loadCart();
    }
    if (typeof bindCheckoutButton === 'function') {
      bindCheckoutButton();
    }
    if (typeof initSearch === 'function') {
      initSearch();
    }
  });

  loadComponent('#footer-placeholder', 'footer.html');

  if (document.getElementById('product-cards')) {
    loadProducts().then(() => {
      initApp();
      loadFavoritesStatus();
    }).catch(err => {
      console.error('Ошибка в loadProducts:', err);
    });
  }
});