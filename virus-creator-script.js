// ========== КОНСТРУКТОР ВИРУСОВ — ЛОГИКА ==========

(function initCreator() {
    if (typeof currentUser === 'undefined') {
        setTimeout(initCreator, 100);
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
})();

// ========== КОНСТРУКТОР ==========
var virusCount = parseInt(localStorage.getItem('virusCount')) || 0;
var achievements = JSON.parse(localStorage.getItem('virusAchievements')) || {
    first: false, ten: false, legendary: false, pandemic: false, random: false
};

var selectedOptions = {
    infection: 'contact',
    effect: 'zombie',
    color: 'green',
    speed: 'medium',
    side: 'none'
};

var prefixes = ["Прото", "Мега", "Ультра", "Некро", "Био", "Ксен", "Терра", "Астра", "Вектор", "Гамма", "Дельта", "Омега", "Космо", "Плазма", "Неон", "Кибер", "Фантом", "Инферно", "Крио", "Электра"];

var virusData = {
    infection: {
        contact: { desc: "передаётся через прикосновение" },
        air: { desc: "воздушно-капельный путь" },
        water: { desc: "заражает воду" },
        blood: { desc: "через кровь" },
        psychic: { desc: "мысленный контакт" },
        digital: { desc: "цифровой вирус" }
    },
    effect: {
        zombie: { name: "Некро-вирус", desc: "превращает в зомби" },
        mutant: { name: "Морфо-вирус", desc: "вызывает мутации" },
        rage: { name: "Берсерк-вирус", desc: "усиливает агрессию" },
        control: { name: "Пилот-вирус", desc: "контроль разума" },
        phantom: { name: "Фантом-вирус", desc: "становятся невидимыми" },
        plant: { name: "Флора-вирус", desc: "превращает в растения" }
    },
    speed: {
        slow: { level: 25, percent: 25 },
        medium: { level: 55, percent: 55 },
        fast: { level: 80, percent: 80 },
        instant: { level: 95, percent: 95 },
        pandemic: { level: 100, percent: 100 }
    }
};

function showToast(text) {
    var existing = document.querySelector('.achievement-toast');
    if (existing) existing.remove();
    var toast = document.createElement('div');
    toast.className = 'achievement-toast';
    toast.textContent = text;
    document.body.appendChild(toast);
    setTimeout(function() { toast.remove(); }, 3000);
}

function getRarity(speedLevel) {
    if (speedLevel >= 100) return { name: "ЛЕГЕНДАРНЫЙ", class: "rarity-legendary" };
    if (speedLevel >= 80) return { name: "ЭПИЧЕСКИЙ", class: "rarity-epic" };
    if (speedLevel >= 50) return { name: "РЕДКИЙ", class: "rarity-rare" };
    return { name: "ОБЫЧНЫЙ", class: "rarity-common" };
}

function updateAchievementsUI() {
    document.querySelectorAll('.achievement').forEach(function(el) {
        if (achievements[el.getAttribute('data-achieve')]) el.classList.add('unlocked');
    });
    var counter = document.getElementById('virusCounter');
    if (counter) counter.textContent = virusCount;
}

function checkAchievements(virusSpeed, isRandom) {
    if (virusCount >= 1 && !achievements.first) {
        achievements.first = true;
        showToast('🏆 ПЕРВЫЙ ВИРУС!');
    }
    if (virusCount >= 10 && !achievements.ten) {
        achievements.ten = true;
        showToast('🏆 10 ВИРУСОВ!');
    }
    if (virusSpeed >= 100 && !achievements.pandemic) {
        achievements.pandemic = true;
        showToast('💀 ПАНДЕМИЯ!');
    }
    if (virusSpeed >= 80 && !achievements.legendary) {
        achievements.legendary = true;
        showToast('⭐ ЛЕГЕНДАРНЫЙ ВИРУС!');
    }
    if (isRandom && !achievements.random) {
        achievements.random = true;
        showToast('🎲 МАСТЕР СЛУЧАЙНОСТИ!');
    }
    localStorage.setItem('virusAchievements', JSON.stringify(achievements));
    updateAchievementsUI();
}

function generateVirus(isRandom) {
    if (isRandom) {
        var infections = Object.keys(virusData.infection);
        var effects = Object.keys(virusData.effect);
        var colors = ['green', 'red', 'purple', 'black', 'blue', 'orange'];
        var speeds = Object.keys(virusData.speed);
        var sides = ['none', 'memory', 'strength', 'regeneration', 'radiation', 'time'];
        selectedOptions.infection = infections[Math.floor(Math.random() * infections.length)];
        selectedOptions.effect = effects[Math.floor(Math.random() * effects.length)];
        selectedOptions.color = colors[Math.floor(Math.random() * colors.length)];
        selectedOptions.speed = speeds[Math.floor(Math.random() * speeds.length)];
        selectedOptions.side = sides[Math.floor(Math.random() * sides.length)];
        document.querySelectorAll('.option-btn').forEach(function(btn) { btn.classList.remove('selected'); });
        document.querySelectorAll('.option-btn[data-value="' + selectedOptions.infection + '"]').forEach(function(btn) { btn.classList.add('selected'); });
        document.querySelectorAll('.option-btn[data-value="' + selectedOptions.effect + '"]').forEach(function(btn) { btn.classList.add('selected'); });
        document.querySelectorAll('.option-btn[data-value="' + selectedOptions.color + '"]').forEach(function(btn) { btn.classList.add('selected'); });
        document.querySelectorAll('.option-btn[data-value="' + selectedOptions.speed + '"]').forEach(function(btn) { btn.classList.add('selected'); });
        document.querySelectorAll('.option-btn[data-value="' + selectedOptions.side + '"]').forEach(function(btn) { btn.classList.add('selected'); });
    }
    
    var effect = virusData.effect[selectedOptions.effect];
    var infection = virusData.infection[selectedOptions.infection];
    var speed = virusData.speed[selectedOptions.speed];
    var randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    var finalName = randomPrefix + '-' + effect.name;
    if (speed.level >= 80) finalName = randomPrefix + ' МЕГА-' + effect.name;
    
    var rarity = getRarity(speed.level);
    document.getElementById('virusName').textContent = '🦠 ' + finalName;
    document.getElementById('rarityBadge').className = 'rarity ' + rarity.class;
    document.getElementById('rarityBadge').textContent = rarity.name;
    
    var sideText = { none: "нет", memory: "потеря памяти", strength: "сверхсила", regeneration: "регенерация", radiation: "радиоактивность", time: "контроль времени" };
    var description = '🧪 Штамм «' + finalName + '»\n▸ ' + infection.desc + '\n▸ ' + effect.desc + '\n▸ Побочка: ' + sideText[selectedOptions.side] + '\n▸ Скорость: ' + speed.percent + '%';
    document.getElementById('virusDescription').innerHTML = '<p>' + description.replace(/\n/g, '<br>') + '</p>';
    document.getElementById('dangerFill').style.width = speed.percent + '%';
    document.getElementById('threatStats').innerHTML = '<span>💀 УГРОЗА: ' + speed.percent + '%</span><span>🧬 МУТАЦИЯ: ' + Math.floor(Math.random() * 100) + '%</span>';
    
    var iconMap = { green: "💚🧪", red: "❤️🩸", purple: "💜🧫", black: "🖤⚫", blue: "💙❄️", orange: "🧡🔥" };
    document.getElementById('virusIcon').textContent = iconMap[selectedOptions.color] || "🧬";
    
    virusCount++;
    localStorage.setItem('virusCount', virusCount);
    document.getElementById('virusCounter').textContent = virusCount;
    document.getElementById('statsCount').textContent = '📊 Всего создано вирусов: ' + virusCount;
    checkAchievements(speed.level, isRandom);
}

document.querySelectorAll('.option-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
        var type = this.getAttribute('data-type');
        var value = this.getAttribute('data-value');
        document.querySelectorAll('.option-btn[data-type="' + type + '"]').forEach(function(b) { b.classList.remove('selected'); });
        this.classList.add('selected');
        selectedOptions[type] = value;
    });
});

document.getElementById('createVirusBtn').addEventListener('click', function() { generateVirus(false); });
document.getElementById('randomVirusBtn').addEventListener('click', function() { generateVirus(true); });

document.querySelectorAll('.option-btn[data-value="contact"]').forEach(function(btn) { btn.classList.add('selected'); });
document.querySelectorAll('.option-btn[data-value="zombie"]').forEach(function(btn) { btn.classList.add('selected'); });
document.querySelectorAll('.option-btn[data-value="green"]').forEach(function(btn) { btn.classList.add('selected'); });
document.querySelectorAll('.option-btn[data-value="medium"]').forEach(function(btn) { btn.classList.add('selected'); });
document.querySelectorAll('.option-btn[data-value="none"]').forEach(function(btn) { btn.classList.add('selected'); });

updateAchievementsUI();
document.getElementById('statsCount').textContent = '📊 Всего создано вирусов: ' + virusCount;

// ========== МИКРОСКОПИЧЕСКИЕ ЧАСТИЦЫ (Canvas) ==========
(function() {
    var isMobile = window.innerWidth <= 768;
    var cpuCores = navigator.hardwareConcurrency;
    var isSlowDevice = (typeof cpuCores === 'number') && cpuCores <= 4;
    
    var particleCount;
    if (isMobile) {
        particleCount = 12;
    } else if (isSlowDevice) {
        particleCount = 20;
    } else {
        particleCount = 35;
    }
    
    var canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:998;';
    document.body.appendChild(canvas);
    
    var ctx = canvas.getContext('2d');
    var particles = [];
    
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);
    
    function createParticle() {
        return {
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            size: Math.random() * 20 + 4,
            opacity: Math.random() * 0.12 + 0.03
        };
    }
    
    for (var i = 0; i < particleCount; i++) {
        particles.push(createParticle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (var i = 0; i < particles.length; i++) {
            var p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            
            if (p.x < -20) p.x = canvas.width + 20;
            if (p.x > canvas.width + 20) p.x = -20;
            if (p.y < -20) p.y = canvas.height + 20;
            if (p.y > canvas.height + 20) p.y = -20;
            
            var gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            gradient.addColorStop(0, 'rgba(139,0,0,' + p.opacity + ')');
            gradient.addColorStop(1, 'rgba(139,0,0,0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        requestAnimationFrame(animate);
    }
    
    animate();
})();