// ========== БИБЛИОТЕКА — ЛОГИКА ==========

// ========== ПЕРЕКЛЮЧЕНИЕ ТАБОВ ДЛЯ ВИРУСОВ ==========
document.querySelectorAll('.virus-card').forEach(function(card) {
    var tabs = card.querySelectorAll('.tab-virus');
    var contents = card.querySelectorAll('.virus-tab-content');
    if (tabs.length === 0) return;
    tabs.forEach(function(tab) {
        tab.addEventListener('click', function() {
            var targetId = tab.getAttribute('data-tab');
            tabs.forEach(function(t) { t.classList.remove('active'); });
            tab.classList.add('active');
            contents.forEach(function(content) {
                if (content.id === targetId) {
                    content.classList.add('active');
                } else {
                    content.classList.remove('active');
                }
            });
        });
    });
});

// ========== МЕНЮ ==========
(function initLibrary() {
    if (typeof currentUser === 'undefined') {
        setTimeout(initLibrary, 100);
        return;
    }
    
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
            
            var items = [];
            document.querySelectorAll('.virus-card h3, .enemy-card h3').forEach(function(h) {
                items.push(h.textContent);
            });
            var found = items.filter(function(i) { return i.toLowerCase().includes(q); });
            
            while (res.firstChild) res.removeChild(res.firstChild);
            
            if (found.length === 0) {
                var p = document.createElement('p');
                p.style.cssText = 'color:#5a3a3a;font-size:0.7rem;padding:0.5rem;';
                p.textContent = 'Ничего не найдено';
                res.appendChild(p);
            } else {
                found.forEach(function(i) {
                    var div = document.createElement('div');
                    div.style.cssText = 'padding:0.3rem;color:#ccaa77;border-bottom:1px solid #3a0a0a;font-size:0.75rem;';
                    div.textContent = i;
                    res.appendChild(div);
                });
            }
            res.style.display = 'block';
        });
    }
})();