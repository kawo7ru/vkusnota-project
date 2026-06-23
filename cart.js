let cart = [];

async function loadCart() {
    try {
        const res = await fetch('api/get-cart.php');
        cart = await res.json();
        renderCart();
        bindCheckoutButton();
    } catch (error) {}
}

async function addToCart(product) {
    try {
        const res = await fetch('api/add-to-cart.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ product_id: product.id })
        });
        
        const data = await res.json();
        
        if (data.error === 'auth_required') {
            alert('Сначала авторизуйтесь!');
            if (typeof openModal === 'function') openModal('auth-modal');
            return;
        }
        
        if (res.ok && data.success) {
            await loadCart();
            
            const countEl = document.getElementById('cart-count');
            if (countEl) {
                countEl.style.transform = 'scale(1.3)';
                setTimeout(() => countEl.style.transform = 'scale(1)', 200);
            }
        }
    } catch (error) {}
}

async function removeFromCart(cartId) {
    try {
        const res = await fetch('api/remove-from-cart.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cart_id: cartId })
        });
        
        if (res.ok) {
            await loadCart();
        }
    } catch (error) {}
}

function bindCheckoutButton() {
    const checkoutBtn = document.querySelector('.cart-dropdown__checkout');
    if (checkoutBtn) {
        checkoutBtn.removeEventListener('click', checkout);
        checkoutBtn.addEventListener('click', checkout);
    }
}

async function checkout() {
    if (typeof currentUser === 'undefined' || !currentUser) {
        alert('Сначала авторизуйтесь!');
        if (typeof openModal === 'function') openModal('auth-modal');
        return;
    }
    
    if (cart.length === 0) {
        alert('Корзина пуста');
        return;
    }
    
    if (!confirm('Оформить заказ?')) return;
    
    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    try {
        const res = await fetch('api/create-order.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                items: cart,
                total_amount: totalAmount
            })
        });
        
        const data = await res.json();
        
        if (data.success) {
            alert('Заказ №' + data.order_id + ' оформлен!');
            cart = [];
            
            const countEl = document.getElementById('cart-count');
            if (countEl) countEl.textContent = '0';
            
            renderCart();
            
            setTimeout(() => {
                window.location.href = 'profile.html';
            }, 1000);
        } else {
            alert('Ошибка: ' + (data.error || 'Неизвестная ошибка'));
        }
    } catch (error) {
        alert('Ошибка соединения с сервером');
    }
}

function renderCart() {
    const itemsContainer = document.getElementById('cart-items');
    const emptyEl = document.getElementById('cart-empty');
    const footerEl = document.getElementById('cart-footer');
    const countEl = document.getElementById('cart-count');
    const totalEl = document.getElementById('cart-total');
    const itemsCountEl = document.getElementById('cart-items-count');
    
    if (!itemsContainer) return;
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    if (countEl) countEl.textContent = totalItems;
    
    if (cart.length === 0) {
        itemsContainer.innerHTML = '';
        if (emptyEl) emptyEl.style.display = 'flex';
        if (footerEl) footerEl.style.display = 'none';
        return;
    }
    
    if (emptyEl) emptyEl.style.display = 'none';
    if (footerEl) footerEl.style.display = 'block';
    
    if (totalEl) totalEl.textContent = totalPrice + ' ₽';
    
    const word = getWordForm(totalItems, ['товар', 'товара', 'товаров']);
    if (itemsCountEl) itemsCountEl.textContent = totalItems + ' ' + word;
    
    itemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image_url || 'images/default.jpg'}" alt="${item.name}" class="cart-item__img">
            <div class="cart-item__info">
                <p class="cart-item__name">${item.name}</p>
                <span class="cart-item__price">${item.price} ₽ × ${item.quantity}</span>
            </div>
            <button class="cart-item__remove" onclick="removeFromCart(${item.id})">✕</button>
        </div>
    `).join('');
}

function getWordForm(n, forms) {
    n = Math.abs(n) % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return forms[2];
    if (n1 > 1 && n1 < 5) return forms[1];
    if (n1 === 1) return forms[0];
    return forms[2];
}

document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    bindCheckoutButton();
    setTimeout(bindCheckoutButton, 500);
    setTimeout(bindCheckoutButton, 1500);
});

window.bindCheckoutButton = bindCheckoutButton;