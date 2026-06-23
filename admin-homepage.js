let allProducts = [];
let homepageData = {};

async function loadAdminHomepage() {
    console.log('Загрузка данных главной...');
    
    try {
        const productsRes = await fetch('api/get-products.php');
        allProducts = await productsRes.json();
        console.log('Товары загружены:', allProducts.length);
        
        const homepageRes = await fetch('api/get-homepage.php');
        homepageData = await homepageRes.json();
        console.log('Данные главной:', homepageData);
        
        renderAdminPopular();
        renderAdminNew();
        renderAdminDiscounts();
    } catch (error) {
        console.error('Ошибка загрузки данных главной:', error);
    }
}

function renderAdminPopular() {
    const container = document.getElementById('admin-popular');
    if (!container) {
        console.error('Контейнер admin-popular не найден');
        return;
    }
    
    const items = homepageData.popular || [];
    console.log('Популярные:', items);
    
    if (items.length === 0) {
        container.innerHTML = '<p>Нет данных. Проверьте таблицу homepage_blocks в БД.</p>';
        return;
    }
    
    container.innerHTML = items.map((item, index) => `
        <div class="admin-block-item">
            <h4>Позиция ${index + 1} (ID блока: ${item.id})</h4>
            <select onchange="changeHomepageProduct(${item.id}, this.value)">
                <option value="">-- Не выбран --</option>
                ${allProducts.map(p => `
                    <option value="${p.id}" ${p.id == item.product_id ? 'selected' : ''}>
                        ${p.name} - ${p.price} ₽
                    </option>
                `).join('')}
            </select>
        </div>
    `).join('');
}

function renderAdminNew() {
    const container = document.getElementById('admin-new');
    if (!container) return;
    
    const items = homepageData.new || [];
    
    if (items.length === 0) {
        container.innerHTML = '<p>Нет данных. Проверьте таблицу homepage_blocks в БД.</p>';
        return;
    }
    
    container.innerHTML = items.map((item, index) => `
        <div class="admin-block-item">
            <h4>Позиция ${index + 1} (ID блока: ${item.id})</h4>
            <select onchange="changeHomepageProduct(${item.id}, this.value)">
                <option value="">-- Не выбран --</option>
                ${allProducts.map(p => `
                    <option value="${p.id}" ${p.id == item.product_id ? 'selected' : ''}>
                        ${p.name} - ${p.price} ₽
                    </option>
                `).join('')}
            </select>
        </div>
    `).join('');
}

function renderAdminDiscounts() {
    const container = document.getElementById('admin-discounts');
    if (!container) return;
    
    const items = homepageData.discounts || [];
    
    if (items.length === 0) {
        container.innerHTML = '<p>Нет данных. Проверьте таблицу homepage_blocks в БД.</p>';
        return;
    }
    
    container.innerHTML = items.map(item => `
        <div class="admin-block-item">
            <h4>Акция #${item.id}</h4>
            <label>Заголовок:</label>
            <input type="text" value="${item.title || ''}" 
                onchange="updateDiscountBlock(${item.id}, 'title', this.value)">
            
            <label>Описание:</label>
            <textarea onchange="updateDiscountBlock(${item.id}, 'description', this.value)">${item.description || ''}</textarea>
            
            <label>Промокод:</label>
            <input type="text" value="${item.promocode || ''}" 
                onchange="updateDiscountBlock(${item.id}, 'promocode', this.value)">
            
            <label>Текст кнопки:</label>
            <input type="text" value="${item.button_text || ''}" 
                onchange="updateDiscountBlock(${item.id}, 'button_text', this.value)">
            
            <label>Ссылка кнопки:</label>
            <input type="text" value="${item.button_link || ''}" 
                onchange="updateDiscountBlock(${item.id}, 'button_link', this.value)">
        </div>
    `).join('');
}

async function changeHomepageProduct(blockId, productId) {
    try {
        const res = await fetch('api/update-homepage.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'change_product',
                block_id: blockId,
                product_id: productId || null
            })
        });
        
        const data = await res.json();
        if (data.success) {
            console.log('Товар обновлён');
        } else {
            alert('Ошибка: ' + data.error);
        }
    } catch (error) {
        console.error('Ошибка:', error);
    }
}

async function updateDiscountBlock(blockId, field, value) {
    const block = homepageData.discounts.find(b => b.id === blockId);
    if (!block) return;
    
    block[field] = value;
    
    try {
        await fetch('api/update-homepage.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'update_block',
                id: blockId,
                title: block.title,
                description: block.description,
                promocode: block.promocode,
                button_text: block.button_text,
                button_link: block.button_link
            })
        });
        console.log('Акция обновлена');
    } catch (error) {
        console.error('Ошибка:', error);
    }
}