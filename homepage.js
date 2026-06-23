async function loadHomepage() {
    try {
        const res = await fetch('api/get-homepage.php');
        const data = await res.json();
        
        renderPopularProducts(data.popular);
        renderNewProducts(data.new);
        renderDiscounts(data.discounts);
        
        await loadFavoritesStatus();
    } catch (error) {
        console.error('Ошибка загрузки главной:', error);
    }
}

function renderPopularProducts(products) {
    const container = document.getElementById('popular-products');
    if (!container) return;
    
    container.innerHTML = products.map(item => `
        <div class="product-card">
            <button class="favorite-btn" onclick="toggleFavorite(${item.id}, this)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
            </button>
            <img src="${item.image_url || 'images/default.jpg'}" alt="${item.name}">
            <div class="product-card__content">
                <div class="product-card__top">
                    <h3>${item.name}</h3>
                    <div class="rating">★★★★★</div>
                </div>
                <div class="product-card__center">
                    <p class="price">${item.price} ₽</p>
                </div>
                <div class="product-card__bottom">
                    <button onclick="addToCartFromHome(${item.id}, '${item.name}', ${item.price}, '${item.image_url}')">В корзину</button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderNewProducts(products) {
    const container = document.getElementById('new-products');
    if (!container) return;
    
    container.innerHTML = products.map(item => `
        <div class="product-card">
            <button class="favorite-btn" onclick="toggleFavorite(${item.id}, this)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
            </button>
            <img src="${item.image_url || 'images/default.jpg'}" alt="${item.name}">
            <div class="product-card__content">
                <div class="product-card__top">
                    <h3>${item.name}</h3>
                    <div class="rating">★★★★★</div>
                </div>
                <div class="product-card__center">
                    <p class="price">${item.price} ₽</p>
                </div>
                <div class="product-card__bottom">
                    <button onclick="addToCartFromHome(${item.id}, '${item.name}', ${item.price}, '${item.image_url}')">В корзину</button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderDiscounts(discounts) {
    const container = document.getElementById('discount-blocks');
    if (!container) return;
    
    container.innerHTML = discounts.map(item => `
        <div class="discount-card">
            <div class="discount-card__content">
                <div class="discount-card__top">
                    <h3>${item.title}</h3>
                    <p>${item.description}</p>
                </div>
                <div class="discount-card__center">
                    <div class="promocode">Промокод: ${item.promocode}</div>
                </div>
                <div class="discount-card__bottom">
                    <button onclick="window.location.href='${item.button_link}'">${item.button_text}</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function toggleFavorite(productId, btn) {
    try {
        const res = await fetch('api/toggle-favorite.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ product_id: productId })
        });
        
        const data = await res.json();
        
        if (data.success) {
            btn.classList.toggle('active');
        } else if (data.error === 'auth_required') {
            alert('Сначала авторизуйтесь!');
            if (typeof openModal === 'function') openModal('auth-modal');
        }
    } catch (error) {
        console.error('Ошибка избранного:', error);
    }
}

async function loadFavoritesStatus() {
    try {
        const res = await fetch('api/get-favorites.php');
        const data = await res.json();
        
        if (Array.isArray(data)) {
            const favoriteIds = data.map(f => f.product_id);
            document.querySelectorAll('.favorite-btn').forEach(btn => {
                const onclick = btn.getAttribute('onclick');
                const match = onclick.match(/toggleFavorite\((\d+)/);
                if (match && favoriteIds.includes(parseInt(match[1]))) {
                    btn.classList.add('active');
                }
            });
        }
    } catch (error) {
    }
}

function addToCartFromHome(id, title, price, img) {
    addToCart({ id, title, price, img });
}

document.addEventListener('DOMContentLoaded', loadHomepage);