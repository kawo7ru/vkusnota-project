async function loadProfile() {
    try {
        const res = await fetch('api/get-profile.php');
        const data = await res.json();

        if (!data.success) {
            alert('Необходимо авторизоваться');
            window.location.href = 'index.html';
            return;
        }

        document.getElementById('profile-full-name').value = data.user.full_name || '';
        document.getElementById('profile-email').value = data.user.email || '';
        document.getElementById('profile-phone').value = data.user.phone || '';
    } catch (error) {
        console.error('Ошибка загрузки профиля:', error);
    }
}

document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const full_name = document.getElementById('profile-full-name').value;
    const phone = document.getElementById('profile-phone').value;

    try {
        const res = await fetch('api/update-profile.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ full_name, phone })
        });

        const data = await res.json();

        if (data.success) {
            alert('Данные сохранены!');
        } else {
            alert('Ошибка: ' + data.error);
        }
    } catch (error) {
        alert('Ошибка соединения');
    }
});

async function updatePhone() {
    const phone = document.getElementById('profile-phone').value;
    const full_name = document.getElementById('profile-full-name').value;

    try {
        const res = await fetch('api/update-profile.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ full_name, phone })
        });

        const data = await res.json();

        if (data.success) {
            alert('Телефон обновлён!');
        } else {
            alert('Ошибка: ' + data.error);
        }
    } catch (error) {
        alert('Ошибка соединения');
    }
}

async function loadOrders() {
    try {
        const res = await fetch('api/get-orders.php');
        const data = await res.json();

        if (!data.success) {
            document.getElementById('orders-list').innerHTML = '<p>Ошибка загрузки заказов</p>';
            return;
        }

        const ordersList = document.getElementById('orders-list');

        if (data.orders.length === 0) {
            ordersList.innerHTML = '<p style="text-align: center; padding: 40px; color: #999;">У вас пока нет заказов</p>';
            return;
        }

        ordersList.innerHTML = data.orders.map(order => {
            const statusText = {
                'pending': 'Ожидает',
                'processing': 'Обрабатывается',
                'completed': 'Выполнен',
                'cancelled': 'Отменён'
            };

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
                        <div class="order-card__number">№${order.id}</div>
                        <div class="order-card__status status-${order.status}">
                            ${statusText[order.status] || order.status}
                        </div>
                    </div>
                    <div class="order-card__date">${new Date(order.created_at).toLocaleString('ru-RU').replace(',', '')}</div>
                    <div class="order-card__items">
                        <div class="order-item">${productsText}</div>
                        <div class="order-item-price">${order.total_amount} ₽</div>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Ошибка загрузки заказов:', error);
    }
}

async function loadFavorites() {
    try {
        const res = await fetch('api/get-favorites.php');
        const data = await res.json();
        
        const favoritesList = document.getElementById('favorites-list');
        
        const favorites = data.favorites || data;
        
        if (!favorites || favorites.length === 0) {
            favoritesList.innerHTML = '<p style="text-align: center; padding: 40px; color: #999;">У вас пока нет избранных товаров</p>';
            return;
        }
        
        favoritesList.innerHTML = favorites.map(item => `
            <div class="profile__favorite" data-favorite-id="${item.favorite_id || item.id}">
                <img src="${item.image_url || 'images/default.jpg'}" alt="${item.name}">
                <div class="profile__favorite-info">
                    <div class="profile__favorite-name">${item.name}</div>
                    <div class="profile__favorite-price">${item.price} ₽</div>
                </div>
                <button onclick="window.addToCartFromProfile(${item.product_id || item.id}, '${item.name.replace(/'/g, "\\'")}', ${item.price}, '${item.image_url || ''}')">Добавить в корзину</button>
                <button onclick="window.removeFromFavorites(${item.favorite_id || item.id})" style="margin-left: 10px; border-color: #e74c3c; color: #e74c3c;">✕</button>
            </div>
        `).join('');
    } catch (error) {
        console.error('Ошибка загрузки избранного:', error);
        document.getElementById('favorites-list').innerHTML = '<p>Ошибка загрузки</p>';
    }
}

function showProfileTab(tab) {
    document.querySelectorAll('.profile__section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.profile__menu-item').forEach(i => i.classList.remove('active'));

    document.getElementById(tab + '-section').classList.add('active');
    event.target.closest('.profile__menu-item').classList.add('active');

    if (tab === 'orders') {
        loadOrders();
    } else if (tab === 'favorites') {
        loadFavorites();
    }
}

function addToCartFromProfile(id, title, price, img) {
    if (typeof addToCart === 'function') {
        addToCart({ id, title, price, img });
        alert('Товар добавлен в корзину!');
    }
}

async function removeFromFavorites(favoriteId) {
    if (!confirm('Удалить из избранного?')) return;

    try {
        const res = await fetch('api/delete-favorite.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: favoriteId })
        });

        const data = await res.json();

        if (data.success) {
            loadFavorites();
        } else {
            alert('Ошибка: ' + data.error);
        }
    } catch (error) {
        alert('Ошибка соединения');
    }
}

function enableField(fieldId, btn) {
    const input = document.getElementById(fieldId);

    if (input.disabled) {
        input.disabled = false;
        input.focus();
        btn.textContent = 'Сохранить';
        btn.style.background = '#6B7F4A';
    } else {
        saveField(fieldId);
        input.disabled = true;
        btn.textContent = 'Изменить';
        btn.style.background = '#C75B39';
    }
}

async function saveField(fieldId) {
    const input = document.getElementById(fieldId);
    const value = input.value;

    try {
        const res = await fetch('api/update-profile.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ field: fieldId, value: value })
        });

        const data = await res.json();

        if (data.success) {
            alert('Сохранено!');
        } else {
            alert('Ошибка: ' + data.error);
        }
    } catch (error) {
        alert('Ошибка соединения');
    }
}

window.addToCartFromProfile = addToCartFromProfile;
window.removeFromFavorites = removeFromFavorites;

document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
});