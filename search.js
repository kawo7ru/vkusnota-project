function initSearch() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const dropdown = document.getElementById('search-dropdown');
    
    if (!searchInput || !searchBtn) return;
    
    searchBtn.addEventListener('click', () => {
        const query = searchInput.value.trim();
        if (query.length >= 2) {
            performSearch(query);
        }
    });
    
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            searchBtn.click();
        }
    });
    
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        clearTimeout(searchTimeout);
        
        if (query.length < 2) {
            if (dropdown) dropdown.style.display = 'none';
            return;
        }
        
        searchTimeout = setTimeout(() => {
            performSearch(query);
        }, 300);
    });
    
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-wrapper') && !e.target.closest('.search')) {
            if (dropdown) dropdown.style.display = 'none';
        }
    });
}

async function performSearch(query) {
    try {
        const res = await fetch(`api/search.php?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        
        const dropdown = document.getElementById('search-dropdown');
        if (!dropdown) return;
        
        let html = '';
        
        if (data.products && data.products.length > 0) {
            html += '<div class="search-section"><h4>Товары</h4>';
            data.products.forEach(item => {
                html += `
                    <div class="search-item" onclick="goToProduct(${item.id})">
                        <img src="${item.image_url || 'images/default.jpg'}" alt="${item.name}">
                        <div class="search-item__info">
                            <div class="search-item__name">${highlightText(item.name, query)}</div>
                            <div class="search-item__price">${item.price} ₽</div>
                            <button class="search-item__add" onclick="event.stopPropagation(); addToCartFromSearch(${item.id}, '${item.name}', ${item.price}, '${item.image_url}')">В корзину</button>
                        </div>
                    </div>
                `;
            });
            html += '</div>';
        }
        
        if (data.recipes && data.recipes.length > 0) {
            html += '<div class="search-section"><h4>Рецепты</h4>';
            data.recipes.forEach(item => {
                html += `
                    <div class="search-item" onclick="goToRecipe(${item.id})">
                        <img src="${item.image_url || 'images/default.jpg'}" alt="${item.title}">
                        <div class="search-item__info">
                            <div class="search-item__name">${highlightText(item.title, query)}</div>
                            <div class="search-item__meta">${item.cooking_time || ''} • ${getDifficultyText(item.difficulty)}</div>
                        </div>
                    </div>
                `;
            });
            html += '</div>';
        }
        
        if (html === '') {
            html = '<div class="search-section"><p class="search-no-results">Ничего не найдено</p></div>';
        }
        
        dropdown.innerHTML = html;
        dropdown.style.display = 'block';
        
    } catch (error) {}
}

function highlightText(text, query) {
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
}

function getDifficultyText(difficulty) {
    const texts = { 'easy': 'Лёгкий', 'medium': 'Средний', 'hard': 'Сложный' };
    return texts[difficulty] || difficulty;
}

function goToProduct(id) {
    window.location.href = `product.html?id=${id}`;
}

function goToRecipe(id) {
    window.location.href = `recipe.html?id=${id}`;
}

function addToCartFromSearch(id, title, price, img) {
    if (typeof addToCart === 'function') {
        addToCart({ id, title, price, img });
    }
}

window.initSearch = initSearch;
window.performSearch = performSearch;
window.goToProduct = goToProduct;
window.goToRecipe = goToRecipe;
window.addToCartFromSearch = addToCartFromSearch;