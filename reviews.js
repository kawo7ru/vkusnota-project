let selectedRating = 0;
let allReviews = [];


function getReviewWord(n) {
    if (n === 1) return 'отзыв';
    if (n >= 2 && n <= 4) return 'отзыва';
    return 'отзывов';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
        'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function renderBars() {
    const container = document.getElementById('rating-bars');
    if (!container) return;

    const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    allReviews.forEach(r => {
        if (r.rating >= 1 && r.rating <= 5) {
            ratingCounts[r.rating]++;
        }
    });

    const maxCount = Math.max(...Object.values(ratingCounts));
    const totalReviews = allReviews.length;
    const avgRating = totalReviews > 0 
        ? (allReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1) 
        : '0';

    document.querySelector('.reviews-summary__score span').textContent = avgRating;
    document.querySelector('.reviews-summary__count span').textContent = totalReviews;

    container.innerHTML = '';

    for (let stars = 5; stars >= 1; stars--) {
        const count = ratingCounts[stars];
        const widthPercent = maxCount > 0 ? (count / maxCount) * 100 : 0;

        const row = document.createElement('div');
        row.className = 'bar-row';
        row.innerHTML = `
            <div class="bar-row__label">
                <span class="stars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</span>
                <span>${count} ${getReviewWord(count)}</span>
            </div>
            <div class="bar-row__track">
                <div class="bar-row__fill" style="width: ${widthPercent}%"></div>
            </div>
        `;
        container.appendChild(row);
    }
}

function renderReviews(limit = 6) {
    const container = document.getElementById('reviews-list');
    if (!container) return;

    container.innerHTML = '';
    const visible = allReviews.slice(0, limit);

    visible.forEach(review => {
        const card = document.createElement('div');
        card.className = 'review-card';
        card.innerHTML = `
            <div class="review-card__header">
                <div>
                    <span class="review-card__author">${review.author}</span>
                    <span class="review-card__date">• ${review.date}</span>
                </div>
                <div>
                    <span class="review-card__stars">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
                    <span class="review-card__product">| ${review.product}</span>
                </div>
            </div>
            <p class="review-card__text">"${review.text}"</p>
        `;
        container.appendChild(card);
    });

    const showMoreBtn = document.getElementById('show-more');
    if (showMoreBtn) {
        showMoreBtn.style.display = limit >= allReviews.length ? 'none' : 'block';
    }
}

async function loadReviews() {
    try {
        const res = await fetch('api/get-reviews.php');
        const data = await res.json();
        
        if (data.success && data.reviews.length > 0) {
            allReviews = data.reviews.map(r => ({
                author: r.author_name,
                date: formatDate(r.created_at),
                rating: parseInt(r.rating),
                product: r.product_name || 'Товар',
                text: r.comment
            }));
        } else {
            allReviews = initialReviews;
        }
        
        renderBars();
        renderReviews(6);
    } catch (error) {
        console.error('Ошибка загрузки отзывов:', error);
        allReviews = initialReviews;
        renderBars();
        renderReviews(6);
    }
}

async function loadProductsForSelect() {
    try {
        const res = await fetch('api/get-products-for-select.php');
        const products = await res.json();
        
        const select = document.getElementById('review-product-select');
        if (!select) return;
        
        select.innerHTML = '<option value="" disabled selected>Выберите товар</option>';
        products.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = p.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Ошибка загрузки товаров:', error);
    }
}

async function submitReview() {
    const select = document.getElementById('review-product-select');
    const textarea = document.querySelector('.review-form__textarea');
    
    const productId = select.value;
    const comment = textarea.value.trim();
    const rating = selectedRating;
    
    if (!productId) {
        alert('Выберите товар');
        return;
    }
    
    if (!comment) {
        alert('Напишите текст отзыва');
        return;
    }
    
    if (!rating) {
        alert('Поставьте оценку');
        return;
    }
    
    try {
        const res = await fetch('api/add-review.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                product_id: parseInt(productId),
                rating: rating,
                comment: comment
            })
        });
        
        const data = await res.json();
        
        if (data.success) {
            alert('Отзыв добавлен!');
            
            select.value = '';
            textarea.value = '';
            selectedRating = 0;
            document.querySelectorAll('#form-stars span').forEach(s => {
                s.textContent = '☆';
                s.classList.remove('active');
            });
            
            await loadReviews();
            
            document.getElementById('reviews-list').scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            alert('Ошибка: ' + (data.error || 'Не удалось добавить отзыв'));
        }
    } catch (error) {
        console.error('Ошибка отправки:', error);
        alert('Ошибка соединения с сервером');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadReviews();
    loadProductsForSelect();
    
    const showMoreBtn = document.getElementById('show-more');
    if (showMoreBtn) {
        showMoreBtn.addEventListener('click', () => {
            renderReviews(allReviews.length);
        });
    }
    
    document.querySelectorAll('#form-stars span').forEach(star => {
        star.addEventListener('click', () => {
            selectedRating = parseInt(star.dataset.value);
            document.querySelectorAll('#form-stars span').forEach((s, i) => {
                s.textContent = i < selectedRating ? '★' : '☆';
                if (i < selectedRating) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });
        });
    });
    
    const submitBtn = document.querySelector('.review-form__submit');
    if (submitBtn) {
        submitBtn.addEventListener('click', (e) => {
            e.preventDefault();
            submitReview();
        });
    }
});