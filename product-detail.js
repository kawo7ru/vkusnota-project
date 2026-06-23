document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));

    if (!productId) {
        document.getElementById('product-title').textContent = 'Товар не найден';
        return;
    }

    fetch(`api/get-product.php?id=${productId}`)
        .then(res => {
            if (!res.ok) throw new Error('Товар не найден');
            return res.json();
        })
        .then(product => {
            if (product.error) {
                document.getElementById('product-title').textContent = product.error;
                return;
            }
            renderProduct(product);
        })
        .catch(err => {
            console.error('Ошибка загрузки товара:', err);
            document.getElementById('product-title').textContent = 'Ошибка загрузки товара';
        });
});

function renderProduct(product) {
    document.getElementById('product-title').textContent = product.name;

    const img = document.getElementById('product-image');
    img.src = product.image_url || 'images/default.jpg';
    img.alt = product.name;
    img.onerror = () => { img.src = 'images/default.jpg'; };

    const specsContainer = document.getElementById('product-specs');
    specsContainer.innerHTML = `
        <p><strong>Происхождение:</strong> ${product.origin || '—'}</p>
        <p><strong>Вес:</strong> ${product.weight || '—'}</p>
        <p><strong>Упаковка:</strong> ${product.packaging || '—'}</p>
        <p><strong>Состав:</strong> ${product.composition || '—'}</p>
        <p><strong>Срок годности:</strong> ${product.shelf_life || '—'}</p>
    `;

    document.getElementById('product-price').textContent = `${product.price} ₽ / ${product.weight}`;
    document.getElementById('product-description').textContent = product.description || 'Описание отсутствует';
    document.querySelector('.product-detail__btn').addEventListener('click', () => {
        addToCart({
            id: product.id,
            title: product.name,
            price: product.price,
            img: product.image_url
        });
    });
}