document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        
        const tabContent = document.getElementById(`tab-${tabName}`);
        if (tabContent) tabContent.classList.add('active');
        
        if (tabName === 'orders') loadAllOrders();
        else if (tabName === 'reviews') loadAllReviews();
        else if (tabName === 'categories') loadAllCategories();
        else if (tabName === 'favorites') loadAllFavorites();
        else if (tabName === 'order-items') loadAllOrderItems();
        else if (tabName === 'users') loadAllUsers();
        else if (tabName === 'homepage') loadAdminHomepage();
        else if (tabName === 'database') loadDatabaseStructure();
    });
});

document.addEventListener('DOMContentLoaded', () => {
    loadCategories();
    loadProducts();
    loadRecipes();
    loadAllOrders();
    loadAllReviews();
    loadAllCategories();
    loadAllFavorites();
    loadAllOrderItems();
    loadAllUsers();
    setupProductHandlers();
    setupRecipeHandlers();
    setupCategoryHandlers();
    loadViewCategories();
});

async function loadAllOrders() {
    try {
        const res = await fetch('api/get-all-orders.php');
        const data = await res.json();
        
        if (!data.success) {
            document.getElementById('admin-orders-list').innerHTML = '<p>Ошибка</p>';
            return;
        }
        
        const container = document.getElementById('admin-orders-list');
        
        if (data.orders.length === 0) {
            container.innerHTML = '<p>Заказов пока нет</p>';
            return;
        }
        
        container.innerHTML = data.orders.map(order => {
            let productsText = 'Товары';
            if (order.items && order.items.length > 0) {
                productsText = order.items.map(item => {
                    const name = item.product_name || 'Товар';
                    const qty = item.quantity > 1 ? ` ×${item.quantity}` : '';
                    return name + qty;
                }).join(', ');
            }
            
            return `
                <div class="order-card">
                    <div class="order-card__header">
                        <div>
                            <div class="order-card__number">Заказ №${order.id}</div>
                            <div class="order-card__user">${order.user_name || 'Пользователь'} (${order.user_email || 'нет email'})</div>
                            <div class="order-card__date">${new Date(order.created_at).toLocaleString('ru-RU')}</div>
                        </div>
                        <div class="order-card__status">
                            <select onchange="updateOrderStatus(${order.id}, this.value)">
                                <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Ожидает</option>
                                <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Обрабатывается</option>
                                <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Выполнен</option>
                                <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Отменён</option>
                            </select>
                        </div>
                    </div>
                    <div class="order-card__items">
                        <div class="order-item">
                            <span>${productsText}</span>
                            <span>${order.total_amount} ₽</span>
                        </div>
                    </div>
                    <div class="order-card__total">Итого: ${order.total_amount} ₽</div>
                </div>
            `;
        }).join('');
    } catch (error) {}
}

async function updateOrderStatus(orderId, newStatus) {
    try {
        const res = await fetch('api/update-order-status.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ order_id: orderId, status: newStatus })
        });
        const data = await res.json();
        if (data.success) alert('Статус обновлён!');
        else alert('Ошибка: ' + data.error);
    } catch (error) {}
}

async function loadAllReviews() {
    try {
        const res = await fetch('api/get-all-reviews.php');
        const data = await res.json();
        
        if (!data.success) {
            document.getElementById('admin-reviews-list').innerHTML = '<p>Ошибка</p>';
            return;
        }
        
        const container = document.getElementById('admin-reviews-list');
        
        if (data.reviews.length === 0) {
            container.innerHTML = '<p>Отзывов пока нет</p>';
            return;
        }
        
        container.innerHTML = data.reviews.map(review => {
            const date = new Date(review.created_at).toLocaleString('ru-RU');
            const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
            
            return `
                <div class="admin-review-card">
                    <div class="admin-review-card__header">
                        <div>
                            <div class="admin-review-card__author">${review.author_name}</div>
                            <div class="admin-review-card__date">${date}</div>
                        </div>
                        <div class="admin-review-card__rating">${stars}</div>
                    </div>
                    <div class="admin-review-card__product">Товар: ${review.product_name || 'Неизвестный'}</div>
                    <div class="admin-review-card__text">"${review.comment}"</div>
                    <div class="admin-review-card__actions">
                        <button class="delete-review-btn" onclick="deleteReview(${review.id})">Удалить</button>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {}
}

async function deleteReview(reviewId) {
    if (!confirm('Удалить этот отзыв?')) return;
    try {
        const res = await fetch('api/delete-review.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ review_id: reviewId })
        });
        const data = await res.json();
        if (data.success) { alert('Удалено!'); loadAllReviews(); }
        else alert('Ошибка: ' + data.error);
    } catch (error) {}
}

async function loadAllCategories() {
    try {
        const res = await fetch('api/get-categories-admin.php');
        const data = await res.json();
        
        if (!data.success) return;
        
        const tbody = document.getElementById('categories-table');
        tbody.innerHTML = '';
        
        data.categories.forEach(cat => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${cat.id}</td>
                <td>${cat.name}</td>
                <td>
                    <button class="edit-btn" onclick="editCategory(${cat.id}, '${cat.name.replace(/'/g, "\\'")}')">Редактировать</button>
                    <button class="delete-btn" onclick="deleteCategory(${cat.id})">Удалить</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {}
}

function editCategory(id, name) {
    document.getElementById('category-id').value = id;
    document.getElementById('category-name').value = name;
    document.getElementById('cancel-category-btn').style.display = 'inline-block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setupCategoryHandlers() {
    document.getElementById('save-category-btn').addEventListener('click', async () => {
        const id = document.getElementById('category-id').value;
        const name = document.getElementById('category-name').value.trim();
        
        if (!name) { alert('Введите название'); return; }
        
        try {
            const url = id ? 'api/update-category.php' : 'api/add-category.php';
            const body = id 
                ? { id: parseInt(id), name }
                : { name };
            
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            const data = await res.json();
            
            if (data.success) {
                alert('Сохранено!');
                document.getElementById('category-id').value = '';
                document.getElementById('category-name').value = '';
                document.getElementById('cancel-category-btn').style.display = 'none';
                loadAllCategories();
                loadCategories();
            } else {
                alert('Ошибка: ' + data.error);
            }
        } catch (error) {
            alert('Ошибка соединения');
        }
    });
    
    document.getElementById('cancel-category-btn').addEventListener('click', () => {
        document.getElementById('category-id').value = '';
        document.getElementById('category-name').value = '';
        document.getElementById('cancel-category-btn').style.display = 'none';
    });
}

async function deleteCategory(id) {
    if (!confirm('Удалить категорию?')) return;
    try {
        const res = await fetch('api/delete-category.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const data = await res.json();
        if (data.success) { alert('Удалено!'); loadAllCategories(); }
        else alert('Ошибка: ' + data.error);
    } catch (error) {}
}

async function loadAllFavorites() {
    try {
        const res = await fetch('api/get-favorites-admin.php');
        const data = await res.json();
        
        if (!data.success) return;
        
        const tbody = document.getElementById('favorites-table');
        tbody.innerHTML = '';
        
        if (data.favorites.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Нет данных</td></tr>';
            return;
        }
        
        data.favorites.forEach(fav => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${fav.id}</td>
                <td>${fav.user_name || '—'}</td>
                <td>${fav.product_name || '—'}</td>
                <td><button class="delete-btn" onclick="deleteFavorite(${fav.id})">Удалить</button></td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {}
}

async function deleteFavorite(id) {
    if (!confirm('Удалить из избранного?')) return;
    try {
        const res = await fetch('api/delete-favorite.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const data = await res.json();
        if (data.success) { alert('Удалено!'); loadAllFavorites(); }
        else alert('Ошибка: ' + data.error);
    } catch (error) {}
}

async function loadAllOrderItems() {
    try {
        const res = await fetch('api/get-order-items-admin.php');
        const data = await res.json();
        
        if (!data.success) return;
        
        const tbody = document.getElementById('order-items-table');
        tbody.innerHTML = '';
        
        if (data.items.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">Нет данных</td></tr>';
            return;
        }
        
        data.items.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${item.id}</td>
                <td>№${item.order_id}</td>
                <td>${item.user_name || '—'}</td>
                <td>${item.product_name || 'Товар #' + item.product_id}</td>
                <td>${item.quantity}</td>
                <td>${item.price} ₽</td>
                <td><button class="delete-btn" onclick="deleteOrderItem(${item.id})">Удалить</button></td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {}
}

async function deleteOrderItem(id) {
    if (!confirm('Удалить позицию?')) return;
    try {
        const res = await fetch('api/delete-order-item.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const data = await res.json();
        if (data.success) { alert('Удалено!'); loadAllOrderItems(); }
        else alert('Ошибка: ' + data.error);
    } catch (error) {}
}

async function loadAllUsers() {
    try {
        const res = await fetch('api/get-users-admin.php');
        const data = await res.json();
        
        if (!data.success) return;
        
        const tbody = document.getElementById('users-table');
        tbody.innerHTML = '';
        
        if (data.users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Нет пользователей</td></tr>';
            return;
        }
        
        data.users.forEach(user => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${user.id}</td>
                <td>${user.full_name || '—'}</td>
                <td>${user.email}</td>
                <td>${user.phone || '—'}</td>
                <td>${user.created_at ? new Date(user.created_at).toLocaleDateString('ru-RU') : '—'}</td>
                <td><button class="delete-btn" onclick="deleteUser(${user.id})">Удалить</button></td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {}
}

async function deleteUser(id) {
    if (!confirm('Удалить пользователя? Это удалит все его заказы и отзывы!')) return;
    try {
        const res = await fetch('api/delete-user.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const data = await res.json();
        if (data.success) { alert('Удалено!'); loadAllUsers(); }
        else alert('Ошибка: ' + data.error);
    } catch (error) {}
}

async function loadViewCategories() {
    try {
        const res = await fetch('api/get-categories-admin.php');
        const data = await res.json();
        if (!data.success) return;
        
        const select = document.getElementById('view-2-category');
        select.innerHTML = '<option value="">Выберите категорию</option>';
        data.categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.name;
            option.textContent = cat.name;
            select.appendChild(option);
        });
    } catch (error) {}
}

async function loadView(viewId) {
    let param = '';
    if (viewId === 2) param = document.getElementById('view-2-category').value;
    else if (viewId === 3) param = document.getElementById('view-3-country').value.trim();
    else if (viewId === 4) param = document.getElementById('view-4-cuisine').value.trim();
    
    const container = document.getElementById(`view-${viewId}-content`);
    container.innerHTML = '<p>Загрузка...</p>';
    
    try {
        const res = await fetch(`api/get-views.php?view=${viewId}&param=${encodeURIComponent(param)}`);
        const data = await res.json();
        
        if (!data.success) {
            container.innerHTML = `<p class="no-data">${data.error || 'Ошибка'}</p>`;
            return;
        }
        
        if (!data.data || data.data.length === 0) {
            container.innerHTML = '<p class="no-data">Нет данных</p>';
            return;
        }
        
        const headers = Object.keys(data.data[0]);
        let html = '<table><thead><tr>';
        headers.forEach(h => { html += `<th>${h}</th>`; });
        html += '</tr></thead><tbody>';
        
        data.data.forEach(row => {
            html += '<tr>';
            headers.forEach(h => { html += `<td>${row[h] ?? '—'}</td>`; });
            html += '</tr>';
        });
        
        html += '</tbody></table>';
        container.innerHTML = html;
    } catch (error) {
        container.innerHTML = '<p class="no-data">Ошибка загрузки</p>';
    }
}

let categories = [];
let uploadedImageFile = null;

async function loadCategories() {
    try {
        const res = await fetch('api/get-categories.php');
        categories = await res.json();
        
        const select = document.getElementById('product-category');
        select.innerHTML = '<option value="">Выберите категорию</option>';
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            select.appendChild(option);
        });
    } catch (error) {}
}

async function loadProducts() {
    try {
        const res = await fetch('api/get-products.php');
        const products = await res.json();
        
        const tbody = document.getElementById('products-table');
        tbody.innerHTML = '';
        
        products.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.id}</td>
                <td>${p.name}</td>
                <td>${p.price} ₽</td>
                <td>${p.category_name || '—'}</td>
                <td>
                    <button class="edit-product-btn" data-id="${p.id}">Редактировать</button>
                    <button class="delete-product-btn" data-id="${p.id}">Удалить</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        tbody.querySelectorAll('.edit-product-btn').forEach(btn => {
            btn.addEventListener('click', () => editProduct(parseInt(btn.dataset.id)));
        });
        tbody.querySelectorAll('.delete-product-btn').forEach(btn => {
            btn.addEventListener('click', () => deleteProduct(parseInt(btn.dataset.id)));
        });
    } catch (error) {}
}

function setupProductHandlers() {
    document.getElementById('product-image-file').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        uploadedImageFile = file;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('image-preview').innerHTML = 
                `<img src="${e.target.result}" style="max-width: 200px; border-radius: 8px;">`;
        };
        reader.readAsDataURL(file);
    });
    
    document.getElementById('save-btn').addEventListener('click', async () => {
        const id = document.getElementById('product-id').value;
        let imageUrl = document.getElementById('product-image').value;
        
        if (uploadedImageFile) {
            const formData = new FormData();
            formData.append('image', uploadedImageFile);
            
            try {
                const res = await fetch('api/upload-image.php', { method: 'POST', body: formData });
                const result = await res.json();
                if (result.success) imageUrl = result.url;
                else { alert('Ошибка загрузки: ' + result.error); return; }
            } catch (err) {
                alert('Не удалось загрузить изображение');
                return;
            }
        }
        
        const data = {
            name: document.getElementById('product-name').value,
            price: parseFloat(document.getElementById('product-price').value),
            weight: document.getElementById('product-weight').value,
            origin: document.getElementById('product-origin').value,
            packaging: document.getElementById('product-packaging').value,
            composition: document.getElementById('product-composition').value,
            shelf_life: document.getElementById('product-shelf-life').value,
            image_url: imageUrl,
            category_id: parseInt(document.getElementById('product-category').value),
            description: document.getElementById('product-description').value
        };
        
        if (!data.name || !data.price) { alert('Заполните название и цену!'); return; }
        
        try {
            const url = id ? 'api/update-product.php' : 'api/add-product.php';
            if (id) data.id = parseInt(id);
            
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            
            if (result.success) {
                alert('Товар сохранён!');
                resetProductForm();
                loadProducts();
            } else {
                alert('Ошибка: ' + result.error);
            }
        } catch (error) {
            alert('Ошибка сохранения');
        }
    });
    
    document.getElementById('cancel-btn').addEventListener('click', resetProductForm);
}

async function editProduct(id) {
    try {
        const res = await fetch(`api/get-product.php?id=${id}`);
        const product = await res.json();
        
        document.getElementById('product-id').value = product.id;
        document.getElementById('product-name').value = product.name;
        document.getElementById('product-price').value = product.price;
        document.getElementById('product-weight').value = product.weight || '';
        document.getElementById('product-origin').value = product.origin || '';
        document.getElementById('product-packaging').value = product.packaging || '';
        document.getElementById('product-composition').value = product.composition || '';
        document.getElementById('product-shelf-life').value = product.shelf_life || '';
        document.getElementById('product-image').value = product.image_url || '';
        document.getElementById('product-category').value = product.category_id;
        document.getElementById('product-description').value = product.description || '';
        
        if (product.image_url) {
            document.getElementById('image-preview').innerHTML = 
                `<img src="${product.image_url}" style="max-width: 200px; border-radius: 8px;">`;
        }
        
        document.getElementById('form-title').textContent = 'Редактировать товар';
        document.getElementById('cancel-btn').style.display = 'inline-block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {}
}

async function deleteProduct(id) {
    if (!confirm('Удалить товар?')) return;
    try {
        const res = await fetch('api/delete-product.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const result = await res.json();
        if (result.success) { alert('Удалено!'); loadProducts(); }
        else alert('Ошибка: ' + result.error);
    } catch (error) {}
}

function resetProductForm() {
    ['product-id','product-name','product-price','product-weight','product-origin',
     'product-packaging','product-composition','product-shelf-life','product-image',
     'product-category','product-description','product-image-file'].forEach(id => {
        document.getElementById(id).value = '';
    });
    document.getElementById('image-preview').innerHTML = '';
    uploadedImageFile = null;
    document.getElementById('form-title').textContent = 'Добавить товар';
    document.getElementById('cancel-btn').style.display = 'none';
}

let recipeImageFile = null;
let currentIngredients = [];
let currentSteps = [];
let productsList = [];

function setupRecipeHandlers() {
    // Загружаем список товаров для выбора в ингредиентах
    loadProductsForIngredients();
    
    document.getElementById('recipe-image-file').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        recipeImageFile = file;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('recipe-image-preview').innerHTML = 
                `<img src="${e.target.result}" style="max-width: 200px; border-radius: 8px;">`;
        };
        reader.readAsDataURL(file);
    });
    
    document.getElementById('add-ingredient-btn').addEventListener('click', () => {
        currentIngredients.push({ product_id: null, product_name: '', amount: '' });
        renderIngredients();
    });
    
    document.getElementById('add-step-btn').addEventListener('click', () => {
        currentSteps.push({ title: '', description: '' });
        renderSteps();
    });
    
    document.getElementById('save-recipe-btn').addEventListener('click', saveRecipe);
    document.getElementById('cancel-recipe-btn').addEventListener('click', resetRecipeForm);
}

async function loadProductsForIngredients() {
    try {
        const res = await fetch('api/get-products.php');
        productsList = await res.json();
    } catch (error) {}
}

function renderIngredients() {
    const container = document.getElementById('ingredients-list');
    container.innerHTML = '';
    
    currentIngredients.forEach((ing, index) => {
        const div = document.createElement('div');
        div.style.display = 'flex';
        div.style.gap = '10px';
        div.style.marginBottom = '10px';
        div.style.alignItems = 'center';
        
        // Выпадающий список товаров
        let productOptions = '<option value="">Выберите товар</option>';
        if (productsList.length > 0) {
            productsList.forEach(product => {
                const selected = ing.product_id == product.id ? 'selected' : '';
                productOptions += `<option value="${product.id}" ${selected}>${product.name}</option>`;
            });
        }
        
        div.innerHTML = `
            <select onchange="updateIngredient(${index}, 'product_id', this.value)" style="flex: 2;">
                ${productOptions}
            </select>
            <input type="text" placeholder="Или введите название" 
                   value="${ing.product_name}" 
                   onchange="updateIngredient(${index}, 'product_name', this.value)" 
                   style="flex: 1;">
            <input type="text" placeholder="Количество" 
                   value="${ing.amount}" 
                   onchange="updateIngredient(${index}, 'amount', this.value)" 
                   style="flex: 1;">
            <button type="button" onclick="removeIngredient(${index})">✕</button>
        `;
        container.appendChild(div);
    });
}

function updateIngredient(index, field, value) {
    currentIngredients[index][field] = value;
    
    // Если выбран товар, подставляем его название
    if (field === 'product_id' && value) {
        const product = productsList.find(p => p.id == value);
        if (product) {
            currentIngredients[index].product_name = product.name;
        }
    }
}

function renderSteps() {
    const container = document.getElementById('steps-list');
    container.innerHTML = '';
    
    currentSteps.forEach((step, index) => {
        const div = document.createElement('div');
        div.style.marginBottom = '15px';
        div.style.padding = '10px';
        div.style.border = '1px solid #ddd';
        div.style.borderRadius = '6px';
        div.innerHTML = `
            <strong>Шаг ${index + 1}</strong>
            <input type="text" placeholder="Заголовок шага" value="${step.title}" 
                   onchange="currentSteps[${index}].title = this.value" style="margin-top: 5px;">
            <textarea placeholder="Описание шага" 
                      onchange="currentSteps[${index}].description = this.value">${step.description}</textarea>
            <button type="button" onclick="removeStep(${index})">Удалить шаг</button>
        `;
        container.appendChild(div);
    });
}

function removeIngredient(index) {
    currentIngredients.splice(index, 1);
    renderIngredients();
}

function removeStep(index) {
    currentSteps.splice(index, 1);
    renderSteps();
}

async function saveRecipe() {
    const id = document.getElementById('recipe-id').value;
    let imageUrl = document.getElementById('recipe-image').value;
    
    if (recipeImageFile) {
        const formData = new FormData();
        formData.append('image', recipeImageFile);
        
        try {
            const res = await fetch('api/upload-image.php', { method: 'POST', body: formData });
            const result = await res.json();
            if (result.success) imageUrl = result.url;
            else { alert('Ошибка загрузки: ' + result.error); return; }
        } catch (err) {
            alert('Не удалось загрузить изображение');
            return;
        }
    }
    
    const data = {
        title: document.getElementById('recipe-title').value,
        category: document.getElementById('recipe-category').value,
        cooking_time: document.getElementById('recipe-time').value,
        difficulty: document.getElementById('recipe-difficulty').value,
        servings: parseInt(document.getElementById('recipe-servings').value) || 0,
        description: document.getElementById('recipe-description').value,
        image_url: imageUrl,
        ingredients: currentIngredients.filter(ing => ing.product_name || ing.product_id),
        steps: currentSteps.map((step, i) => ({ ...step, step_number: i + 1 })).filter(s => s.title || s.description)
    };
    
    if (!data.title) { alert('Заполните название рецепта!'); return; }
    
    try {
        const url = id ? 'api/update-recipe.php' : 'api/add-recipe.php';
        if (id) data.id = parseInt(id);
        
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        
        if (result.success) {
            alert('Рецепт сохранён!');
            resetRecipeForm();
            loadRecipes();
        } else {
            alert('Ошибка: ' + result.error);
        }
    } catch (error) {
        alert('Ошибка сохранения');
    }
}

async function loadRecipes() {
    try {
        const res = await fetch('api/get-recipes.php');
        const recipes = await res.json();
        
        const tbody = document.getElementById('recipes-table');
        tbody.innerHTML = '';
        
        const categoryNames = { breakfast: 'Завтрак', dinner: 'Ужин', baking: 'Выпечка' };
        const difficultyNames = { easy: 'Лёгкая', medium: 'Средняя', hard: 'Сложная' };
        
        recipes.forEach(r => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${r.id}</td>
                <td>${r.title}</td>
                <td>${categoryNames[r.category] || r.category}</td>
                <td>${r.cooking_time || '—'}</td>
                <td>${difficultyNames[r.difficulty] || r.difficulty}</td>
                <td>
                    <button class="edit-recipe-btn" data-id="${r.id}">Редактировать</button>
                    <button class="delete-recipe-btn" data-id="${r.id}">Удалить</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        tbody.querySelectorAll('.edit-recipe-btn').forEach(btn => {
            btn.addEventListener('click', () => editRecipe(parseInt(btn.dataset.id)));
        });
        tbody.querySelectorAll('.delete-recipe-btn').forEach(btn => {
            btn.addEventListener('click', () => deleteRecipe(parseInt(btn.dataset.id)));
        });
    } catch (error) {}
}

async function editRecipe(id) {
    try {
        const res = await fetch(`api/get-recipe.php?id=${id}`);
        const recipe = await res.json();
        
        document.getElementById('recipe-id').value = recipe.id;
        document.getElementById('recipe-title').value = recipe.title;
        document.getElementById('recipe-category').value = recipe.category;
        document.getElementById('recipe-time').value = recipe.cooking_time || '';
        document.getElementById('recipe-difficulty').value = recipe.difficulty;
        document.getElementById('recipe-servings').value = recipe.servings || '';
        document.getElementById('recipe-description').value = recipe.description || '';
        document.getElementById('recipe-image').value = recipe.image_url || '';
        
        if (recipe.image_url) {
            document.getElementById('recipe-image-preview').innerHTML = 
                `<img src="${recipe.image_url}" style="max-width: 200px; border-radius: 8px;">`;
        }
        
        currentIngredients = recipe.ingredients || [];
        currentSteps = recipe.steps || [];
        
        renderIngredients();
        renderSteps();
        
        document.getElementById('recipe-form-title').textContent = 'Редактировать рецепт';
        document.getElementById('cancel-recipe-btn').style.display = 'inline-block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {}
}

async function deleteRecipe(id) {
    if (!confirm('Удалить рецепт?')) return;
    try {
        const res = await fetch('api/delete-recipe.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const result = await res.json();
        if (result.success) { alert('Удалено!'); loadRecipes(); }
        else alert('Ошибка: ' + result.error);
    } catch (error) {}
}

function resetRecipeForm() {
    ['recipe-id','recipe-title','recipe-time','recipe-servings','recipe-description',
     'recipe-image','recipe-image-file'].forEach(id => {
        document.getElementById(id).value = '';
    });
    document.getElementById('recipe-category').value = 'breakfast';
    document.getElementById('recipe-difficulty').value = 'easy';
    document.getElementById('recipe-image-preview').innerHTML = '';
    document.getElementById('ingredients-list').innerHTML = '';
    document.getElementById('steps-list').innerHTML = '';
    recipeImageFile = null;
    currentIngredients = [];
    currentSteps = [];
    document.getElementById('recipe-form-title').textContent = 'Добавить рецепт';
    document.getElementById('cancel-recipe-btn').style.display = 'none';
}

// Загрузка структуры БД
async function loadDatabaseStructure() {
    try {
        const tablesRes = await fetch('api/get-tables.php');
        const tablesData = await tablesRes.json();
        
        const tablesList = document.getElementById('tables-list');
        if (tablesList && tablesData.success) {
            tablesList.innerHTML = '';
            
            const tableToTab = {
                'users': 'users',
                'categories': 'categories',
                'products': 'products',
                'orders': 'orders',
                'order_items': 'order-items',
                'reviews': 'reviews',
                'favorites': 'favorites',
                'recipes': 'recipes',
                'homepage_blocks': 'homepage'
            };
            
            tablesData.tables.forEach(table => {
                const div = document.createElement('div');
                div.style.cssText = 'padding: 15px; margin: 10px 0; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; background: #f9f9f9; transition: background 0.2s;';
                
                const hasCrud = tableToTab[table] ? '✓ CRUD доступен' : 'Только просмотр';
                div.innerHTML = `<strong>${table}</strong> <span style="color: #999; margin-left: 10px;">(${hasCrud})</span>`;
                
                div.onmouseover = () => div.style.background = '#f0f0f0';
                div.onmouseout = () => div.style.background = '#f9f9f9';
                
                div.onclick = () => {
                    if (tableToTab[table]) {
                        const targetTab = tableToTab[table];
                        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                        document.querySelector(`[data-tab="${targetTab}"]`).classList.add('active');
                        
                        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
                        document.getElementById(`tab-${targetTab}`).classList.add('active');
                        
                        if (targetTab === 'orders') loadAllOrders();
                        else if (targetTab === 'reviews') loadAllReviews();
                        else if (targetTab === 'categories') loadAllCategories();
                        else if (targetTab === 'favorites') loadAllFavorites();
                        else if (targetTab === 'order-items') loadAllOrderItems();
                        else if (targetTab === 'users') loadAllUsers();
                        else if (targetTab === 'homepage') loadAdminHomepage();
                        else if (targetTab === 'products') loadProducts();
                        else if (targetTab === 'recipes') loadRecipes();
                    } else {
                        viewTableData(table);
                    }
                };
                
                tablesList.appendChild(div);
            });
        }
        
        const viewsRes = await fetch('api/get-views.php');
        const viewsData = await viewsRes.json();
        
        const viewsList = document.getElementById('views-list');
        if (viewsList && viewsData.success) {
            viewsList.innerHTML = '';
            viewsData.views.forEach(view => {
                const div = document.createElement('div');
                div.style.cssText = 'padding: 15px; margin: 10px 0; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; background: #e8f4f8; transition: background 0.2s;';
                div.innerHTML = `<strong>${view}</strong> <span style="color: #999; margin-left: 10px;">(только просмотр)</span>`;
                div.onmouseover = () => div.style.background = '#d4e9f0';
                div.onmouseout = () => div.style.background = '#e8f4f8';
                div.onclick = () => viewViewData(view);
                viewsList.appendChild(div);
            });
        }
    } catch (error) {
        console.error('Ошибка загрузки структуры БД:', error);
    }
}

async function viewTableData(tableName) {
    try {
        const res = await fetch(`api/get-table-data.php?table=${tableName}`);
        const data = await res.json();
        
        if (!data.success) {
            alert('Ошибка: ' + data.error);
            return;
        }
        
        document.getElementById('view-data-title').textContent = `Таблица: ${tableName}`;
        const container = document.getElementById('view-data-container');
        
        if (data.data.length === 0) {
            container.innerHTML = '<p>Таблица пуста</p>';
            return;
        }
        
        const headers = Object.keys(data.data[0]);
        let html = '<table class="admin__table"><thead><tr>';
        headers.forEach(h => { html += `<th>${h}</th>`; });
        html += '</tr></thead><tbody>';
        
        data.data.forEach(row => {
            html += '<tr>';
            headers.forEach(h => { 
                const value = row[h] !== null ? row[h] : '—';
                html += `<td>${value}</td>`; 
            });
            html += '</tr>';
        });
        
        html += '</tbody></table>';
        container.innerHTML = html;
        
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        document.getElementById('tab-view-data').classList.add('active');
        
    } catch (error) {
        console.error('Ошибка:', error);
    }
}

async function viewViewData(viewName) {
    try {
        const res = await fetch(`api/get-view-data.php?view=${viewName}`);
        const data = await res.json();
        
        if (!data.success) {
            alert('Ошибка: ' + data.error);
            return;
        }
        
        document.getElementById('view-data-title').textContent = `Представление: ${viewName}`;
        const container = document.getElementById('view-data-container');
        
        if (data.data.length === 0) {
            container.innerHTML = '<p>Нет данных</p>';
            return;
        }
        
        const headers = Object.keys(data.data[0]);
        let html = '<table class="admin__table"><thead><tr>';
        headers.forEach(h => { html += `<th>${h}</th>`; });
        html += '</tr></thead><tbody>';
        
        data.data.forEach(row => {
            html += '<tr>';
            headers.forEach(h => { 
                const value = row[h] !== null ? row[h] : '—';
                html += `<td>${value}</td>`; 
            });
            html += '</tr>';
        });
        
        html += '</tbody></table>';
        container.innerHTML = html;
        
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        document.getElementById('tab-view-data').classList.add('active');
        
    } catch (error) {
        console.error('Ошибка:', error);
    }
}

function closeViewData() {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById('tab-database').classList.add('active');
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('[data-tab="database"]').classList.add('active');
}