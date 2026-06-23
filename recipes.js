let recipes = [];
const RECIPES_PER_PAGE = 6;
let currentRecipeCategory = 'all';
let visibleRecipes = RECIPES_PER_PAGE;

async function loadRecipes() {
    try {
        const res = await fetch('api/get-recipes.php');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!Array.isArray(data)) return;
        recipes = data;
        renderRecipes();
    } catch (error) {
        console.error('Ошибка:', error);
    }
}

function getDifficultyLabel(difficulty) {
    const labels = { 'easy': 'Легко', 'medium': 'Средне', 'hard': 'Сложно' };
    return labels[difficulty] || 'Легко';
}

function renderRecipes() {
    const container = document.getElementById('recipes-cards');
    if (!container) return;

    container.innerHTML = '';
    const filtered = currentRecipeCategory === 'all' ? recipes : recipes.filter(r => r.category === currentRecipeCategory);
    const visible = filtered.slice(0, visibleRecipes);

    visible.forEach(recipe => {
        const card = document.createElement('div');
        card.className = 'recipes-card';
        card.style.cursor = 'pointer';
        card.innerHTML = `
            <img src="${recipe.image_url || 'images/default-recipe.jpg'}" alt="${recipe.title}">
            <div class="recipes-card__content">
                <h3>${recipe.title}</h3>
                <div class="meta">
                    <span>⏱ ${recipe.cooking_time || '—'}</span>
                    <span class="difficulty ${recipe.difficulty || 'easy'}">${getDifficultyLabel(recipe.difficulty)}</span>
                </div>
                <p>${recipe.description || ''}</p>
                <a href="recipe.html?id=${recipe.id}" class="link">Смотреть рецепт</a>
            </div>
        `;
        card.addEventListener('click', (e) => {
            if (e.target.closest('a')) return;
            window.location.href = `recipe.html?id=${recipe.id}`;
        });
        container.appendChild(card);
    });

    const showMoreBtn = document.getElementById('show-more-recipes');
    if (showMoreBtn) {
        showMoreBtn.style.display = visibleRecipes >= filtered.length ? 'none' : 'block';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadRecipes();
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentRecipeCategory = btn.dataset.category;
            visibleRecipes = RECIPES_PER_PAGE;
            renderRecipes();
        });
    });
    const showMoreBtn = document.getElementById('show-more-recipes');
    if (showMoreBtn) {
        showMoreBtn.addEventListener('click', () => {
            visibleRecipes += RECIPES_PER_PAGE;
            renderRecipes();
        });
    }
});