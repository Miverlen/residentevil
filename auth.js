// ========== auth.js — СИСТЕМА АККАУНТОВ, УРОВНЕЙ, БЕЗОПАСНОСТЬ ==========
console.log("👤 auth.js загружен");

// ========== ХЕШИРОВАНИЕ ПАРОЛЕЙ ==========
function hashPasswordSync(password) {
    let hash = 0;
    const str = password + 'umbrella_salt_2026';
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(16, '0') + '_' + btoa(str).substring(0, 24);
}

// ========== БАЗА ДАННЫХ ==========
let users = JSON.parse(localStorage.getItem('umbrellaUsers')) || {};
let currentUser = JSON.parse(localStorage.getItem('umbrellaCurrentUser')) || null;
let cookiesAccepted = JSON.parse(localStorage.getItem('umbrellaCookies')) || false;

// ========== СИСТЕМА УРОВНЕЙ ==========
const levelThresholds = [0, 50, 150, 350, 700, 1200, 2000, 3500, 6000, 10000];
const levelNames = [
    'Выживший', 'Солдат S.T.A.R.S.', 'Охотник', 'Специалист',
    'Ветеран', 'Элитный агент', 'Мастер выживания', 'Легенда',
    'Тиран', 'Основатель Umbrella'
];

function getLevel(exp) {
    let lvl = 1;
    for (let i = 1; i < levelThresholds.length; i++) {
        if (exp >= levelThresholds[i]) lvl = i + 1;
        else break;
    }
    return lvl;
}

function getLevelName(lvl) {
    return levelNames[Math.min(lvl, 10) - 1];
}

function addExp(amount) {
    if (!currentUser) return;
    const login = currentUser.email;
    if (!users[login]) return;
    users[login].exp = (users[login].exp || 0) + amount;
    currentUser.exp = users[login].exp;
    currentUser.level = getLevel(currentUser.exp);
    currentUser.levelName = getLevelName(currentUser.level);
    users[login].level = currentUser.level;
    users[login].levelName = currentUser.levelName;
    saveUsers();
    saveCurrentUser();
    updateHeaderUI();
}

function saveUsers() {
    localStorage.setItem('umbrellaUsers', JSON.stringify(users));
}

function saveCurrentUser() {
    if (currentUser) {
        const safeUser = { ...currentUser };
        delete safeUser.password;
        localStorage.setItem('umbrellaCurrentUser', JSON.stringify(safeUser));
    } else {
        localStorage.removeItem('umbrellaCurrentUser');
    }
}

// ========== ВАЛИДАЦИЯ ==========
function isValidEmail(str) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
}

function isValidPhone(str) {
    return /^\+?[\d\s()-]{7,15}$/.test(str);
}

function sanitizeInput(str) {
    if (!str) return '';
    return str.replace(/[<>"'&]/g, '');
}

// ========== РЕГИСТРАЦИЯ (синхронная) ==========
function registerUser(email, phone, nickname, password) {
    const login = email || phone;
    if (!login || !nickname || !password) return { ok: false, error: 'Заполните все поля' };
    if (users[login]) return { ok: false, error: 'Пользователь уже существует' };
    if (password.length < 4) return { ok: false, error: 'Пароль минимум 4 символа' };
    if (nickname.length < 2) return { ok: false, error: 'Никнейм минимум 2 символа' };
    if (nickname.length > 30) return { ok: false, error: 'Никнейм слишком длинный' };
    if (email && !isValidEmail(email)) return { ok: false, error: 'Некорректный email' };
    if (phone && !isValidPhone(phone)) return { ok: false, error: 'Некорректный телефон' };
    
    const hashedPassword = hashPasswordSync(password);
    
    users[login] = {
        email: sanitizeInput(email),
        phone: sanitizeInput(phone),
        nickname: sanitizeInput(nickname),
        password: hashedPassword,
        avatar: '',
        exp: 0,
        level: 1,
        levelName: 'Выживший',
        orders: [],
        favorites: [],
        reviews: [],
        isAdmin: false,
        loginAttempts: 0,
        lockedUntil: null,
        createdAt: new Date().toISOString()
    };
    saveUsers();
    return { ok: true };
}

// ========== ВХОД ==========
function loginUser(login, password) {
    if (!login || !password) return { ok: false, error: 'Заполните все поля' };
    if (!users[login]) return { ok: false, error: 'Пользователь не найден' };
    
    if (users[login].lockedUntil && Date.now() < users[login].lockedUntil) {
        const minutes = Math.ceil((users[login].lockedUntil - Date.now()) / 60000);
        return { ok: false, error: 'Аккаунт заблокирован на ' + minutes + ' мин.' };
    }
    
    const hashedPassword = hashPasswordSync(password);
    if (users[login].password !== hashedPassword) {
        users[login].loginAttempts = (users[login].loginAttempts || 0) + 1;
        if (users[login].loginAttempts >= 5) {
            users[login].lockedUntil = Date.now() + 15 * 60 * 1000;
            users[login].loginAttempts = 0;
            saveUsers();
            return { ok: false, error: 'Слишком много попыток. Аккаунт заблокирован на 15 мин.' };
        }
        saveUsers();
        const attemptsLeft = 5 - users[login].loginAttempts;
        return { ok: false, error: 'Неверный пароль. Осталось попыток: ' + attemptsLeft };
    }
    
    users[login].loginAttempts = 0;
    users[login].lockedUntil = null;
    saveUsers();
    
    currentUser = {
        email: login,
        nickname: users[login].nickname,
        avatar: users[login].avatar || '',
        exp: users[login].exp || 0,
        level: users[login].level || 1,
        levelName: users[login].levelName || 'Выживший',
        orders: users[login].orders || [],
        favorites: users[login].favorites || [],
        reviews: users[login].reviews || [],
        isAdmin: users[login].isAdmin || false
    };
    saveCurrentUser();
    updateHeaderUI();
    return { ok: true };
}

// ========== ВЫХОД ==========
function logoutUser() {
    currentUser = null;
    localStorage.removeItem('umbrellaCurrentUser');
    updateHeaderUI();
    window.location.reload();
}

// ========== ОБНОВЛЕНИЕ ПРОФИЛЯ ==========
function updateProfile(fields) {
    if (!currentUser) return false;
    const login = currentUser.email;
    if (!users[login]) return false;
    
    if (fields.nickname) {
        const sanitized = sanitizeInput(fields.nickname);
        if (sanitized.length < 2 || sanitized.length > 30) return false;
        users[login].nickname = sanitized;
        currentUser.nickname = sanitized;
    }
    if (fields.avatar !== undefined) {
        const avatar = fields.avatar.trim();
        if (avatar && !/^(https?:\/\/|data:image\/)/i.test(avatar)) return false;
        if (avatar.length > 200000) return false;
        users[login].avatar = avatar;
        currentUser.avatar = avatar;
    }
    if (fields.password && fields.password.length >= 4) {
        users[login].password = hashPasswordSync(fields.password);
    }
    saveUsers();
    saveCurrentUser();
    updateHeaderUI();
    return true;
}

// ========== COOKIE-БАННЕР ==========
function showCookieBanner() {
    if (cookiesAccepted) return;
    
    const banner = document.createElement('div');
    banner.id = 'cookieBanner';
    banner.style.cssText = 'position:fixed;bottom:0;left:0;width:100%;background:#0a0202;border-top:2px solid #8b0000;padding:0.8rem;z-index:9999;display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:1rem;font-size:0.8rem;color:#ccaa77;';
    
    const span = document.createElement('span');
    span.textContent = '🍪 Мы используем cookie для улучшения работы сайта. ';
    const link = document.createElement('a');
    link.href = 'privacy.html';
    link.style.cssText = 'color:#8b0000;font-size:0.7rem;text-decoration:underline;';
    link.textContent = 'Подробнее';
    span.appendChild(link);
    banner.appendChild(span);
    
    const btnContainer = document.createElement('div');
    btnContainer.style.cssText = 'display:flex;gap:0.5rem;';
    
    const acceptBtn = document.createElement('button');
    acceptBtn.textContent = 'Принять';
    acceptBtn.style.cssText = 'background:#8b0000;border:none;padding:0.4rem 1rem;border-radius:20px;color:white;cursor:pointer;font-size:0.75rem;';
    acceptBtn.addEventListener('click', () => {
        cookiesAccepted = true;
        localStorage.setItem('umbrellaCookies', JSON.stringify(true));
        banner.remove();
    });
    
    const rejectBtn = document.createElement('button');
    rejectBtn.textContent = 'Отклонить';
    rejectBtn.style.cssText = 'background:#2a0a0a;border:1px solid #5a1a1a;padding:0.4rem 1rem;border-radius:20px;color:#ccaa77;cursor:pointer;font-size:0.75rem;';
    rejectBtn.addEventListener('click', () => {
        cookiesAccepted = false;
        localStorage.setItem('umbrellaCookies', JSON.stringify(false));
        banner.remove();
    });
    
    btnContainer.appendChild(acceptBtn);
    btnContainer.appendChild(rejectBtn);
    banner.appendChild(btnContainer);
    document.body.appendChild(banner);
}

// ========== ОБНОВЛЕНИЕ ШАПКИ ==========
function updateHeaderUI() {
    const authContainer = document.getElementById('authContainer');
    if (!authContainer) return;
    
    while (authContainer.firstChild) {
        authContainer.removeChild(authContainer.firstChild);
    }
    
    if (currentUser) {
        const wrapper = document.createElement('span');
        wrapper.style.cssText = 'display:flex;align-items:center;gap:0.5rem;';
        
        if (currentUser.avatar) {
            const img = document.createElement('img');
            img.src = currentUser.avatar;
            img.alt = 'Аватар';
            img.style.cssText = 'width:28px;height:28px;border-radius:50%;object-fit:cover;border:1px solid #8b0000;';
            img.onerror = function() { this.style.display = 'none'; };
            wrapper.appendChild(img);
        } else {
            const icon = document.createElement('i');
            icon.className = 'fas fa-user-circle';
            icon.style.cssText = 'font-size:1.2rem;color:#8b5a3a;';
            wrapper.appendChild(icon);
        }
        
        const profileLink = document.createElement('a');
        profileLink.href = 'profile.html';
        profileLink.className = 'shop-link-btn';
        profileLink.style.cssText = 'font-size:0.8rem;padding:0.4rem 0.8rem;text-decoration:none;';
        profileLink.appendChild(document.createTextNode(currentUser.nickname));
        const lvlSpan = document.createElement('span');
        lvlSpan.style.cssText = 'font-size:0.6rem;color:#8b5a3a;margin-left:0.3rem;';
        lvlSpan.textContent = '[' + (currentUser.levelName || 'Выживший') + ']';
        profileLink.appendChild(lvlSpan);
        wrapper.appendChild(profileLink);
        
        const logoutBtn = document.createElement('button');
        logoutBtn.className = 'shop-link-btn';
        logoutBtn.style.cssText = 'font-size:0.75rem;padding:0.4rem 0.8rem;cursor:pointer;';
        logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i>';
        logoutBtn.addEventListener('click', logoutUser);
        wrapper.appendChild(logoutBtn);
        
        authContainer.appendChild(wrapper);
    } else {
        const loginLink = document.createElement('a');
        loginLink.href = 'login.html';
        loginLink.className = 'shop-link-btn';
        loginLink.style.cssText = 'font-size:0.8rem;text-decoration:none;';
        loginLink.innerHTML = '<i class="fas fa-user"></i> Войти';
        authContainer.appendChild(loginLink);
    }
}

// ========== ИНИЦИАЛИЗАЦИЯ ==========
document.addEventListener('DOMContentLoaded', function() {
    updateHeaderUI();
    showCookieBanner();
    document.body.setAttribute('data-auth-ready', 'true');
});

// Экспорт
window.registerUser = registerUser;
window.loginUser = loginUser;
window.logoutUser = logoutUser;
window.updateProfile = updateProfile;
window.addExp = addExp;
window.levelThresholds = levelThresholds;
window.levelNames = levelNames;
window.getLevel = getLevel;
window.getLevelName = getLevelName;
window.sanitizeInput = sanitizeInput;