// ========== МАГАЗИН — ЛОГИКА ==========

(function initShop() {
    if (typeof currentUser === 'undefined') {
        setTimeout(initShop, 100);
        return;
    }
    
    // ========== МЕНЮ ==========
    var moreBtn = document.getElementById('moreBtn');
    if (moreBtn) {
        moreBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var d = document.getElementById('moreDropdown');
            if (d) d.style.display = d.style.display === 'none' ? 'block' : 'none';
        });
    }
    document.addEventListener('click', function() {
        var d = document.getElementById('moreDropdown');
        if (d) d.style.display = 'none';
    });
    
    // ========== ПОИСК ==========
    var searchToggle = document.getElementById('searchToggle');
    var searchClose = document.getElementById('searchClose');
    if (searchToggle) {
        searchToggle.addEventListener('click', function() {
            var bar = document.getElementById('searchBar');
            if (bar) {
                bar.style.display = bar.style.display === 'none' ? 'block' : 'none';
                if (bar.style.display === 'block') {
                    var inp = document.getElementById('searchInput');
                    if (inp) inp.focus();
                }
            }
        });
    }
    if (searchClose) {
        searchClose.addEventListener('click', function() {
            var bar = document.getElementById('searchBar');
            var res = document.getElementById('searchResults');
            if (bar) bar.style.display = 'none';
            if (res) res.style.display = 'none';
        });
    }
    
    var searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            var q = this.value.toLowerCase().trim();
            var res = document.getElementById('searchResults');
            if (!res) return;
            if (q.length < 2) { res.style.display = 'none'; return; }
            
            var all = [];
            document.querySelectorAll('.buy-btn').forEach(function(b) {
                all.push({ name: b.getAttribute('data-name'), price: b.getAttribute('data-price') });
            });
            var found = all.filter(function(p) { return p.name.toLowerCase().includes(q); });
            
            while (res.firstChild) res.removeChild(res.firstChild);
            
            if (found.length === 0) {
                var p = document.createElement('p');
                p.style.cssText = 'color:#5a3a3a;font-size:0.7rem;padding:0.5rem;';
                p.textContent = 'Ничего не найдено';
                res.appendChild(p);
            } else {
                found.forEach(function(p) {
                    var div = document.createElement('div');
                    div.style.cssText = 'padding:0.4rem;color:#ccaa77;border-bottom:1px solid #3a0a0a;font-size:0.75rem;display:flex;justify-content:space-between;';
                    
                    var spanName = document.createElement('span');
                    spanName.textContent = p.name;
                    div.appendChild(spanName);
                    
                    var spanPrice = document.createElement('span');
                    spanPrice.style.cssText = 'color:#ff6666;';
                    spanPrice.textContent = p.price + '₽';
                    div.appendChild(spanPrice);
                    
                    res.appendChild(div);
                });
            }
            res.style.display = 'block';
        });
    }
    
    // ========== КОРЗИНА ==========
    var cart = JSON.parse(localStorage.getItem('umbrellaCart')) || [];
    
    function saveCart() {
        localStorage.setItem('umbrellaCart', JSON.stringify(cart));
        updateCartDisplay();
    }
    
    function updateCartDisplay() {
        var count = cart.reduce(function(sum, item) { return sum + item.quantity; }, 0);
        var cartCountEl = document.getElementById('cartCount');
        if (cartCountEl) cartCountEl.textContent = count;
        
        var container = document.getElementById('cartItemsList');
        var totalDiv = document.getElementById('cartTotal');
        var openOrderBtn = document.getElementById('openOrderBtn');
        
        if (!container) return;
        
        while (container.firstChild) container.removeChild(container.firstChild);
        
        if (cart.length === 0) {
            var emptyDiv = document.createElement('div');
            emptyDiv.className = 'empty-cart';
            emptyDiv.textContent = 'Корзина пуста. Добавьте товары!';
            container.appendChild(emptyDiv);
            if (totalDiv) totalDiv.style.display = 'none';
            if (openOrderBtn) openOrderBtn.style.display = 'none';
            return;
        }
        
        var ul = document.createElement('ul');
        ul.className = 'cart-items-list';
        var total = 0;
        
        cart.forEach(function(item, index) {
            var itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            var li = document.createElement('li');
            
            var nameSpan = document.createElement('span');
            var strong = document.createElement('strong');
            strong.textContent = item.name;
            nameSpan.appendChild(strong);
            li.appendChild(nameSpan);
            
            var quantityDiv = document.createElement('div');
            quantityDiv.className = 'cart-item-quantity';
            
            var decrBtn = document.createElement('button');
            decrBtn.className = 'quantity-btn';
            decrBtn.textContent = '-';
            decrBtn.addEventListener('click', function() {
                if (cart[index].quantity > 1) {
                    cart[index].quantity--;
                } else {
                    cart.splice(index, 1);
                }
                saveCart();
            });
            quantityDiv.appendChild(decrBtn);
            
            var qtySpan = document.createElement('span');
            qtySpan.textContent = item.quantity;
            quantityDiv.appendChild(qtySpan);
            
            var incrBtn = document.createElement('button');
            incrBtn.className = 'quantity-btn';
            incrBtn.textContent = '+';
            incrBtn.addEventListener('click', function() {
                cart[index].quantity++;
                saveCart();
            });
            quantityDiv.appendChild(incrBtn);
            
            li.appendChild(quantityDiv);
            
            var priceSpan = document.createElement('span');
            priceSpan.textContent = itemTotal + '₽';
            li.appendChild(priceSpan);
            
            var removeBtn = document.createElement('button');
            removeBtn.className = 'remove-item';
            removeBtn.textContent = 'Удалить';
            removeBtn.addEventListener('click', function() {
                cart.splice(index, 1);
                saveCart();
            });
            li.appendChild(removeBtn);
            
            ul.appendChild(li);
        });
        
        container.appendChild(ul);
        
        if (totalDiv) {
            totalDiv.textContent = 'Итого: ' + total + ' ₽';
            totalDiv.style.display = 'block';
        }
        if (openOrderBtn) openOrderBtn.style.display = 'block';
    }
    
    function addToCart(name, price) {
        var existing = cart.find(function(item) { return item.name === name; });
        if (existing) {
            existing.quantity++;
        } else {
            cart.push({ name: name, price: price, quantity: 1 });
        }
        saveCart();
    }
    
    document.querySelectorAll('.buy-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            var name = btn.getAttribute('data-name');
            var price = parseInt(btn.getAttribute('data-price'));
            addToCart(name, price);
        });
    });
    
    // ========== МОДАЛЬНЫЕ ОКНА ==========
    var cartModal = document.getElementById('cartModal');
    var orderModal = document.getElementById('orderModal');
    var cartIconEl = document.getElementById('cartIcon');
    var closeCartBtn = document.getElementById('closeCartBtn');
    var closeOrderBtn = document.getElementById('closeOrderBtn');
    var openOrderBtn = document.getElementById('openOrderBtn');
    
    if (cartIconEl) cartIconEl.addEventListener('click', function() { updateCartDisplay(); if (cartModal) cartModal.classList.add('active'); });
    if (closeCartBtn) closeCartBtn.addEventListener('click', function() { if (cartModal) cartModal.classList.remove('active'); });
    if (closeOrderBtn) closeOrderBtn.addEventListener('click', function() { if (orderModal) orderModal.classList.remove('active'); });
    if (cartModal) cartModal.addEventListener('click', function(e) { if (e.target === cartModal) cartModal.classList.remove('active'); });
    if (orderModal) orderModal.addEventListener('click', function(e) { if (e.target === orderModal) orderModal.classList.remove('active'); });
    
    if (openOrderBtn) {
        openOrderBtn.addEventListener('click', function() {
            var total = cart.reduce(function(sum, item) { return sum + (item.price * item.quantity); }, 0);
            var orderSummary = document.getElementById('orderSummary');
            if (orderSummary) {
                var text = '<strong>ВАШ ЗАКАЗ:</strong><br>';
                cart.forEach(function(item) {
                    text += item.name + ' x' + item.quantity + ' — ' + (item.price * item.quantity) + '₽<br>';
                });
                text += '<hr style="border-color:#8b0000;margin:6px 0;"><strong>ИТОГО: ' + total + ' ₽</strong>';
                orderSummary.innerHTML = text;
            }
            if (cartModal) cartModal.classList.remove('active');
            if (orderModal) orderModal.classList.add('active');
        });
    }
    
    var orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            var fullName = document.getElementById('fullName') ? document.getElementById('fullName').value.trim() : '';
            var phone = document.getElementById('phone') ? document.getElementById('phone').value.trim() : '';
            var email = document.getElementById('email') ? document.getElementById('email').value.trim() : '';
            var address = document.getElementById('address') ? document.getElementById('address').value.trim() : '';
            var comment = document.getElementById('comment') ? document.getElementById('comment').value.trim() : '';
            var total = cart.reduce(function(sum, item) { return sum + (item.price * item.quantity); }, 0);
            
            if (!fullName || !phone || !email || !address) {
                alert('Заполните все обязательные поля');
                return;
            }
            
            var orderText = '🧟‍♂️ НОВЫЙ ЗАКАЗ RESIDENT EVIL 🧟‍♀️\n\n' +
                'Имя: ' + fullName + '\n' +
                'Телефон: ' + phone + '\n' +
                'Email: ' + email + '\n' +
                'Адрес: ' + address + '\n\n' +
                'Товары:\n' +
                cart.map(function(item) { return '  • ' + item.name + ' x' + item.quantity + ' = ' + (item.price * item.quantity) + '₽'; }).join('\n') +
                '\n\nИтого: ' + total + ' ₽\n' +
                'Комментарий: ' + (comment || '—');
            
            alert(orderText);
            
            // Сохраняем заказ в профиль
            if (currentUser) {
                var allUsers = JSON.parse(localStorage.getItem('umbrellaUsers')) || {};
                var login = currentUser.email;
                if (allUsers[login]) {
                    if (!allUsers[login].orders) allUsers[login].orders = [];
                    allUsers[login].orders.push({
                        date: new Date().toLocaleDateString('ru-RU'),
                        items: cart.map(function(item) { return item.name + ' x' + item.quantity; }).join(', '),
                        total: total
                    });
                    if (allUsers[login].orders.length > 50) allUsers[login].orders = allUsers[login].orders.slice(-50);
                    localStorage.setItem('umbrellaUsers', JSON.stringify(allUsers));
                }
            }
            
            cart = [];
            saveCart();
            orderForm.reset();
            if (orderModal) orderModal.classList.remove('active');
            alert('ЗАКАЗ ОФОРМЛЕН! Оператор свяжется с вами.');
        });
    }
    
    // ========== ОТЗЫВЫ МАГАЗИНА ==========
    var shopReviews = JSON.parse(localStorage.getItem('umbrellaShopReviews')) || [];
    var productNames = [];
    document.querySelectorAll('.buy-btn').forEach(function(b) { productNames.push(b.getAttribute('data-name')); });
    
    function updateProductSelect() {
        var s = document.getElementById('shopReviewProduct');
        if (!s) return;
        while (s.firstChild) s.removeChild(s.firstChild);
        var opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'Выберите товар';
        s.appendChild(opt);
        productNames.forEach(function(n) {
            var opt = document.createElement('option');
            opt.value = n;
            opt.textContent = n;
            s.appendChild(opt);
        });
    }
    
    function renderShopReviews() {
        var c = document.getElementById('shopReviewsList');
        if (!c) return;
        
        while (c.firstChild) c.removeChild(c.firstChild);
        
        if (shopReviews.length === 0) {
            var p = document.createElement('p');
            p.style.cssText = 'color:#5a3a3a;font-size:0.7rem;text-align:center;padding:1rem;';
            p.textContent = 'Пока нет отзывов.';
            c.appendChild(p);
        } else {
            var reversed = [...shopReviews].reverse();
            reversed.forEach(function(r, displayIndex) {
                var realIndex = shopReviews.length - 1 - displayIndex;
                var stars = '⭐'.repeat(r.rating);
                var isOwner = currentUser && currentUser.email === r.userEmail;
                var isAdmin = currentUser && currentUser.isAdmin;
                var canDelete = isOwner || isAdmin;
                
                var card = document.createElement('div');
                card.className = 'review-card';
                
                var header = document.createElement('div');
                header.className = 'review-header';
                
                var author = document.createElement('span');
                author.className = 'review-author';
                
                if (r.avatar) {
                    var img = document.createElement('img');
                    img.src = r.avatar;
                    img.alt = '';
                    img.onerror = function() { this.style.display = 'none'; };
                    author.appendChild(img);
                } else {
                    var icon = document.createElement('i');
                    icon.className = 'fas fa-user-circle';
                    author.appendChild(icon);
                }
                author.appendChild(document.createTextNode(' ' + (r.nickname || 'Аноним')));
                header.appendChild(author);
                
                var ratingSpan = document.createElement('span');
                ratingSpan.className = 'review-rating';
                ratingSpan.textContent = stars;
                header.appendChild(ratingSpan);
                
                var dateSpan = document.createElement('span');
                dateSpan.className = 'review-date';
                dateSpan.textContent = r.date || '';
                header.appendChild(dateSpan);
                
                card.appendChild(header);
                
                var productDiv = document.createElement('div');
                productDiv.className = 'review-product';
                productDiv.textContent = '🛒 ' + (r.product || 'Товар');
                card.appendChild(productDiv);
                
                var textDiv = document.createElement('div');
                textDiv.className = 'review-text';
                textDiv.textContent = r.text || '';
                card.appendChild(textDiv);
                
                if (canDelete) {
                    var delBtn = document.createElement('button');
                    delBtn.className = 'review-delete';
                    delBtn.innerHTML = '<i class="fas fa-trash"></i>';
                    delBtn.addEventListener('click', function() {
                        deleteShopReview(realIndex);
                    });
                    card.appendChild(delBtn);
                }
                
                c.appendChild(card);
            });
        }
        
        var form = document.getElementById('shopReviewForm');
        var hint = document.getElementById('shopReviewLoginHint');
        if (currentUser) {
            if (form) form.style.display = 'flex';
            if (hint) hint.style.display = 'none';
        } else {
            if (form) form.style.display = 'none';
            if (hint) hint.style.display = 'block';
        }
    }
    
    function submitShopReview() {
        var p = document.getElementById('shopReviewProduct').value;
        var t = document.getElementById('shopReviewText').value.trim();
        var r = parseInt(document.getElementById('shopReviewRating').value);
        if (!p || !t) return;
        if (!currentUser) return;
        if (t.length > 500) return;
        
        shopReviews.push({
            userEmail: currentUser.email,
            nickname: currentUser.nickname,
            avatar: currentUser.avatar || '',
            product: p,
            text: t,
            rating: r,
            date: new Date().toLocaleDateString('ru-RU'),
            timestamp: Date.now()
        });
        
        if (shopReviews.length > 200) shopReviews = shopReviews.slice(-200);
        localStorage.setItem('umbrellaShopReviews', JSON.stringify(shopReviews));
        document.getElementById('shopReviewText').value = '';
        if (typeof addExp === 'function') addExp(15);
        renderShopReviews();
    }
    
    function deleteShopReview(index) {
        if (!currentUser) return;
        if (index < 0 || index >= shopReviews.length) return;
        var review = shopReviews[index];
        if (currentUser.email !== review.userEmail && !currentUser.isAdmin) return;
        
        if (confirm('Удалить отзыв?')) {
            shopReviews.splice(index, 1);
            localStorage.setItem('umbrellaShopReviews', JSON.stringify(shopReviews));
            renderShopReviews();
        }
    }
    
    var submitShopReviewBtn = document.getElementById('submitShopReviewBtn');
    if (submitShopReviewBtn) submitShopReviewBtn.addEventListener('click', submitShopReview);
    
    updateProductSelect();
    updateCartDisplay();
    renderShopReviews();
})();