// ========== ГЛАВНАЯ СТРАНИЦА — ЛОГИКА ==========

// ========== ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК ==========
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

function switchTab(tabId) {
    tabContents.forEach(function(c) {
        c.style.display = 'none';
        c.classList.remove('active');
    });
    const active = document.getElementById(tabId);
    if (active) {
        active.style.display = 'block';
        active.classList.add('active');
    }
    tabBtns.forEach(function(btn) {
        if (btn.getAttribute('data-tab') === tabId) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

tabBtns.forEach(function(btn) {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        switchTab(btn.getAttribute('data-tab'));
    });
});

// Показываем первую вкладку при загрузке
switchTab('characters');

// ========== МЕНЮ "ЕЩЁ" ==========
const moreBtn = document.getElementById('moreBtn');
if (moreBtn) {
    moreBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        const d = document.getElementById('moreDropdown');
        if (d) {
            d.style.display = d.style.display === 'none' ? 'block' : 'none';
        }
    });
}
document.addEventListener('click', function() {
    const d = document.getElementById('moreDropdown');
    if (d) d.style.display = 'none';
});

// ========== ПОИСК ==========
const searchToggle = document.getElementById('searchToggle');
const searchClose = document.getElementById('searchClose');
const searchBar = document.getElementById('searchBar');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

if (searchToggle) {
    searchToggle.addEventListener('click', function() {
        if (searchBar) {
            searchBar.style.display = searchBar.style.display === 'none' ? 'block' : 'none';
            if (searchBar.style.display === 'block' && searchInput) searchInput.focus();
        }
    });
}
if (searchClose) {
    searchClose.addEventListener('click', function() {
        if (searchBar) searchBar.style.display = 'none';
        if (searchResults) searchResults.style.display = 'none';
    });
}
if (searchInput) {
    searchInput.addEventListener('input', function() {
        const q = this.value.toLowerCase().trim();
        if (!searchResults) return;
        if (q.length < 2) { searchResults.style.display = 'none'; return; }
        
        const pages = [
            { title: 'Персонажи (Ребекка, Крис, Леон, Клэр, Ада...)', url: 'index.html' },
            { title: 'Игры (RE0, RE1, RE2, RE3, RE4...)', url: 'index.html' },
            { title: 'Магазин (игры, фигурки, мерч)', url: 'shop.html' },
            { title: 'Вирусы (Т-вирус, G-вирус, Плесень...)', url: 'library.html' },
            { title: 'Враги (Зомби, Тиран, Немезис...)', url: 'library.html' },
            { title: 'Локации (Особняк, Участок, Замок...)', url: 'locations.html' },
            { title: 'Конструктор вирусов', url: 'virus-creator.html' },
            { title: 'Тир (стрельба по зомби)', url: 'zombie-shooter.html' },
            { title: 'Чат выживших', url: 'chat.html' },
        ];
        
        const found = pages.filter(p => p.title.toLowerCase().includes(q));
        
        // Безопасное построение результатов
        searchResults.innerHTML = '';
        if (found.length === 0) {
            const p = document.createElement('p');
            p.style.cssText = 'color:#5a3a3a;font-size:0.7rem;padding:0.5rem;';
            p.textContent = 'Ничего не найдено';
            searchResults.appendChild(p);
        } else {
            found.forEach(function(p) {
                const a = document.createElement('a');
                a.href = p.url;
                a.style.cssText = 'display:block;padding:0.4rem;color:#ccaa77;text-decoration:none;border-bottom:1px solid #3a0a0a;font-size:0.75rem;';
                a.textContent = p.title;
                searchResults.appendChild(a);
            });
        }
        searchResults.style.display = 'block';
    });
}

// ========== ОТЗЫВЫ ==========
let gameReviews = JSON.parse(localStorage.getItem('umbrellaGameReviews')) || [];

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function renderGameReviews() {
    const container = document.getElementById('gameReviewsList');
    if (!container) return;
    
    // Очищаем контейнер
    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }
    
    if (gameReviews.length === 0) {
        const p = document.createElement('p');
        p.style.cssText = 'color:#5a3a3a;font-size:0.7rem;text-align:center;padding:1rem;';
        p.textContent = 'Пока нет отзывов. Будьте первым!';
        container.appendChild(p);
    } else {
        // От новых к старым
        const reversed = [...gameReviews].reverse();
        reversed.forEach(function(r, displayIndex) {
            const realIndex = gameReviews.length - 1 - displayIndex;
            const stars = '⭐'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
            const isOwner = currentUser && currentUser.email === r.userEmail;
            const isAdmin = currentUser && currentUser.isAdmin;
            const canDelete = isOwner || isAdmin;
            
            const card = document.createElement('div');
            card.className = 'review-card';
            
            const header = document.createElement('div');
            header.className = 'review-header';
            
            const author = document.createElement('span');
            author.className = 'review-author';
            
            if (r.avatar) {
                const img = document.createElement('img');
                img.src = escapeHtml(r.avatar);
                img.alt = '';
                img.onerror = function() { this.style.display = 'none'; };
                author.appendChild(img);
            } else {
                const icon = document.createElement('i');
                icon.className = 'fas fa-user-circle';
                author.appendChild(icon);
            }
            author.appendChild(document.createTextNode(' ' + (r.nickname || 'Аноним')));
            header.appendChild(author);
            
            const ratingSpan = document.createElement('span');
            ratingSpan.className = 'review-rating';
            ratingSpan.textContent = stars;
            header.appendChild(ratingSpan);
            
            const dateSpan = document.createElement('span');
            dateSpan.className = 'review-date';
            dateSpan.textContent = r.date || '';
            header.appendChild(dateSpan);
            
            card.appendChild(header);
            
            const textDiv = document.createElement('div');
            textDiv.className = 'review-text';
            textDiv.textContent = r.text || '';
            card.appendChild(textDiv);
            
            if (canDelete) {
                const delBtn = document.createElement('button');
                delBtn.className = 'review-delete';
                delBtn.innerHTML = '<i class="fas fa-trash"></i>';
                delBtn.addEventListener('click', function() {
                    deleteGameReview(realIndex);
                });
                card.appendChild(delBtn);
            }
            
            container.appendChild(card);
        });
    }
    
    if (currentUser) {
        const form = document.getElementById('gameReviewForm');
        const hint = document.getElementById('reviewLoginHint');
        if (form) form.style.display = 'flex';
        if (hint) hint.style.display = 'none';
    } else {
        const form = document.getElementById('gameReviewForm');
        const hint = document.getElementById('reviewLoginHint');
        if (form) form.style.display = 'none';
        if (hint) hint.style.display = 'block';
    }
}

function submitGameReview() {
    const textEl = document.getElementById('gameReviewText');
    const ratingEl = document.getElementById('gameReviewRating');
    const text = textEl ? textEl.value.trim() : '';
    const rating = ratingEl ? parseInt(ratingEl.value) : 5;
    
    if (!text) return;
    if (!currentUser) return;
    if (text.length > 500) return;
    
    const review = {
        userEmail: currentUser.email,
        nickname: currentUser.nickname,
        avatar: currentUser.avatar || '',
        text: text,
        rating: rating,
        date: new Date().toLocaleDateString('ru-RU'),
        timestamp: Date.now()
    };
    
    gameReviews.push(review);
    if (gameReviews.length > 200) gameReviews = gameReviews.slice(-200);
    localStorage.setItem('umbrellaGameReviews', JSON.stringify(gameReviews));
    if (textEl) textEl.value = '';
    if (ratingEl) ratingEl.value = '5';
    if (typeof addExp === 'function') addExp(10);
    renderGameReviews();
}

function deleteGameReview(index) {
    if (!currentUser) return;
    if (index < 0 || index >= gameReviews.length) return;
    const review = gameReviews[index];
    if (currentUser.email !== review.userEmail && !currentUser.isAdmin) return;
    
    if (confirm('Удалить отзыв?')) {
        gameReviews.splice(index, 1);
        localStorage.setItem('umbrellaGameReviews', JSON.stringify(gameReviews));
        renderGameReviews();
    }
}

// Назначаем обработчик на кнопку отправки
const submitBtn = document.getElementById('submitGameReviewBtn');
if (submitBtn) {
    submitBtn.addEventListener('click', submitGameReview);
}

// Инициализация при готовности auth
function initReviews() {
    if (typeof currentUser !== 'undefined') {
        renderGameReviews();
    } else {
        setTimeout(initReviews, 100);
    }
}

// Ждём загрузки DOM и auth
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(initReviews, 300);
    });
} else {
    setTimeout(initReviews, 300);
}