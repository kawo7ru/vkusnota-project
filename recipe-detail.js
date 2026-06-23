document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const recipeId = parseInt(urlParams.get('id'));

    if (!recipeId) {
        document.getElementById('recipe-content').innerHTML = '<h1>Рецепт не найден</h1>';
        return;
    }

    fetch(`api/get-recipe.php?id=${recipeId}`)
        .then(res => {
            if (!res.ok) throw new Error('Рецепт не найден');
            return res.json();
        })
        .then(recipe => {
            if (recipe.error) {
                document.getElementById('recipe-content').innerHTML = `<h1>${recipe.error}</h1>`;
                return;
            }
            renderRecipe(recipe);
        })
        .catch(err => {
            console.error('Ошибка загрузки рецепта:', err);
            document.getElementById('recipe-content').innerHTML = '<h1>Ошибка загрузки рецепта</h1>';
        });
});

function renderRecipe(recipe) {
    const container = document.getElementById('recipe-content');

    const ingredientsList = recipe.ingredients && recipe.ingredients.length > 0
        ? recipe.ingredients.map(ing => `<li>${ing.product_name} — ${ing.amount}</li>`).join('')
        : '<li>Ингредиенты не указаны</li>';

    const stepsList = recipe.steps && recipe.steps.length > 0
        ? recipe.steps.map((step, index) => `
            <div class="step">
                <h3>Шаг ${index + 1}. ${step.title || `Шаг ${index + 1}`}</h3>
                <p>${step.description || step.text || ''}</p>
            </div>
        `).join('')
        : '<p>Инструкция не указана</p>';

    container.innerHTML = `
        <h1 class="recipe-detail__title">${recipe.title}</h1>
        
        <div class="recipe-detail__main">
            <div class="recipe-detail__image">
                <img src="${recipe.image_url || 'images/default-recipe.jpg'}" alt="${recipe.title}">
            </div>
            
            <div class="recipe-detail__info">
                <div class="recipe-detail__meta">
                    <div class="meta-item">
                        <span class="label">Время готовки:</span>
                        <span>${recipe.cooking_time || recipe.time || '—'}</span>
                    </div>
                    <div class="meta-item">
                        <span class="label">Сложность:</span>
                        <span>${recipe.difficulty || '—'}</span>
                    </div>
                    <div class="meta-item">
                        <span class="label">На ${recipe.servings || '?'} порции</span>
                    </div>
                </div>
                
                <div class="recipe-detail__ingredients">
                    <h2>Ингредиенты:</h2>
                    <ul>
                        ${ingredientsList}
                    </ul>
                </div>
            </div>
        </div>
        
        <div class="recipe-detail__steps">
            <h2>Приготовление</h2>
            ${stepsList}
        </div>
        
        <a href="recipes.html" class="back-link">← Назад к рецептам</a>
    `;
}