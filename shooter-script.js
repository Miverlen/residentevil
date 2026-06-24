// ========== МРАЧНЫЙ ТИР - ПОЛНАЯ ЛОГИКА ==========

(function initShooter() {
    if (typeof currentUser === 'undefined') {
        setTimeout(initShooter, 100);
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
            if (bar) bar.style.display = 'none';
        });
    }
})();

// ========== ЗВУКИ (один AudioContext на всё) ==========
var audioCtx = null;
function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
}

function playSound(freq, type, duration, vol) {
    try {
        var ctx = getAudioContext();
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = type || 'square';
        osc.frequency.value = freq;
        gain.gain.value = vol || 0.1;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + duration);
        osc.stop(ctx.currentTime + duration);
    } catch(e) {}
}

function playGunSound() {
    if (currentWeapon === 'pistol') {
        playSound(600, 'square', 0.12, 0.12);
    } else if (currentWeapon === 'shotgun') {
        playSound(150, 'sawtooth', 0.2, 0.2);
        setTimeout(function() { playSound(80, 'triangle', 0.15, 0.08); }, 50);
    } else {
        playSound(100, 'sawtooth', 0.25, 0.22);
        setTimeout(function() { playSound(60, 'triangle', 0.2, 0.1); }, 60);
    }
}

function playHitSound() {
    playSound(200, 'triangle', 0.08, 0.06);
    setTimeout(function() { playSound(100, 'triangle', 0.06, 0.04); }, 40);
}

function playMissSound() {
    playSound(1000, 'sine', 0.1, 0.03);
}

function playHeadshotSound() {
    playSound(300, 'square', 0.06, 0.08);
    setTimeout(function() { playSound(500, 'square', 0.04, 0.05); }, 30);
    setTimeout(function() { playSound(800, 'triangle', 0.05, 0.06); }, 60);
}

function playBossHitSound() {
    playSound(60, 'sawtooth', 0.15, 0.15);
    setTimeout(function() { playSound(40, 'triangle', 0.2, 0.1); }, 80);
}

// Инициализация AudioContext при первом клике
document.addEventListener('click', function() {
    getAudioContext();
}, { once: true });

// ========== ИГРОВЫЕ ПЕРЕМЕННЫЕ ==========
var score = 0, kills = 0, combo = 0, shots = 0, hits = 0;
var timeLeft = 70;
var gameActive = false;
var currentWeapon = 'pistol';
var currentDifficulty = 'easy';
var bossActive = false;
var bossSpawned = false;
var gameInterval = null, spawnInterval = null, bonusInterval = null;
var comboTimeout = null;

// DOM элементы
var canvas = document.getElementById('gameCanvas');
var crosshair = document.getElementById('crosshair');
var scoreEl = document.getElementById('scoreValue');
var timeEl = document.getElementById('timeValue');
var killsEl = document.getElementById('killsValue');
var accuracyEl = document.getElementById('accuracyValue');
var comboEl = document.getElementById('comboValue');
var startBtn = document.getElementById('startBtn');
var resetBtn = document.getElementById('resetBtn');
var resultsModal = document.getElementById('resultsModal');
var finalScoreEl = document.getElementById('finalScore');
var finalKillsEl = document.getElementById('finalKills');
var finalAccuracyEl = document.getElementById('finalAccuracy');
var playAgainBtn = document.getElementById('playAgainBtn');

// Достижения
var achievements = JSON.parse(localStorage.getItem('shooterAchievements')) || {
    firstkill: false, combomaster: false, bosskiller: false, perfect: false, survivor: false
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

// Настройки сложности
var diffSettings = {
    easy: { time: 70, spawnRate: 1100, bossScore: 300, bonusChance: 0.3 },
    medium: { time: 55, spawnRate: 900, bossScore: 400, bonusChance: 0.2 },
    hard: { time: 40, spawnRate: 700, bossScore: 500, bonusChance: 0.1 }
};

// Оружие
var weapons = {
    pistol: { damage: 10, area: 0, name: 'пистолет' },
    shotgun: { damage: 25, area: 40, name: 'дробовик' },
    magnum: { damage: 50, area: 0, name: 'магнум' }
};

// Типы зомби
var zombieTypes = [
    { icon: '🧟', value: 10, hp: 10 },
    { icon: '🧟‍♂️', value: 15, hp: 15 },
    { icon: '🧟‍♀️', value: 20, hp: 20 },
    { icon: '💀', value: 30, hp: 25 }
];

// Бонусы
var bonuses = [
    { icon: '⏰', effect: 'time', value: 10 },
    { icon: '💊', effect: 'slow', value: 5 },
    { icon: '⚡', effect: 'score', value: 15 }
];

// ========== ВИЗУАЛЬНЫЕ ЭФФЕКТЫ ==========
function spawnDamageNumber(x, y, text, color) {
    var num = document.createElement('div');
    num.className = 'damage-number';
    num.textContent = text;
    num.style.left = x + 'px';
    num.style.top = y + 'px';
    num.style.color = color || '#ffcc00';
    canvas.appendChild(num);
    setTimeout(function() { num.remove(); }, 800);
}

function spawnComboPopup() {
    if (combo >= 5) {
        var popup = document.createElement('div');
        popup.className = 'combo-popup';
        popup.textContent = 'COMBO x' + combo + '!';
        canvas.appendChild(popup);
        setTimeout(function() { popup.remove(); }, 600);
    }
}

function createMuzzleFlash(x, y) {
    var flash = document.createElement('div');
    flash.style.cssText = 'position:absolute;left:' + (x - 18) + 'px;top:' + (y - 18) + 'px;width:36px;height:36px;border-radius:50%;background:radial-gradient(circle,#fff5cc,#ffcc00,#ff6600,transparent);pointer-events:none;z-index:150;animation:flashAnim 0.08s forwards;';
    canvas.appendChild(flash);
    setTimeout(function() { flash.remove(); }, 100);
}

function createBlood(x, y, big) {
    var blood = document.createElement('div');
    var size = big ? 30 : 20;
    blood.style.cssText = 'position:absolute;left:' + (x - size/2) + 'px;top:' + (y - size/2) + 'px;width:' + size + 'px;height:' + size + 'px;background:radial-gradient(circle,#cc0000,#660000,transparent);border-radius:50%;pointer-events:none;z-index:140;animation:bloodAnim 0.25s forwards;';
    canvas.appendChild(blood);
    setTimeout(function() { blood.remove(); }, 300);
}

// Добавляем ключевые кадры
(function addStyles() {
    if (document.querySelector('#shooter-styles')) return;
    var s = document.createElement('style');
    s.id = 'shooter-styles';
    s.textContent = '@keyframes flashAnim{0%{transform:scale(0.3);opacity:1}100%{transform:scale(1.8);opacity:0}}@keyframes bloodAnim{0%{transform:scale(0.3);opacity:1}100%{transform:scale(1.5);opacity:0}}';
    document.head.appendChild(s);
})();

// ========== ПРИЦЕЛ ==========
canvas.addEventListener('mousemove', function(e) {
    if (!gameActive) return;
    var rect = canvas.getBoundingClientRect();
    var x = e.clientX - rect.left;
    var y = e.clientY - rect.top;
    crosshair.style.display = 'block';
    crosshair.style.left = x + 'px';
    crosshair.style.top = y + 'px';
});

canvas.addEventListener('mouseleave', function() {
    crosshair.style.display = 'none';
});

canvas.addEventListener('click', function(e) {
    if (!gameActive) return;
    getAudioContext();
    var rect = canvas.getBoundingClientRect();
    var x = e.clientX - rect.left;
    var y = e.clientY - rect.top;
    createMuzzleFlash(x, y);
    playGunSound();
    shots++;
    updateUI();
    var hitZombie = document.elementFromPoint(e.clientX, e.clientY);
    if (!hitZombie || (!hitZombie.classList.contains('zombie') && !hitZombie.classList.contains('bonus'))) {
        playMissSound();
    }
});

// ========== ЛОГИКА ЗОМБИ ==========
function createZombie() {
    if (!gameActive || bossActive) return;
    var type = zombieTypes[Math.floor(Math.random() * zombieTypes.length)];
    var z = document.createElement('div');
    z.className = 'zombie';
    z.textContent = type.icon;
    z.setAttribute('data-value', type.value);
    z.setAttribute('data-hp', type.hp);
    
    var maxLeft = Math.max(0, canvas.clientWidth - 60);
    var maxTop = Math.max(0, canvas.clientHeight - 60);
    z.style.left = Math.random() * maxLeft + 'px';
    z.style.top = Math.random() * maxTop + 'px';
    
    z.addEventListener('click', function(e) {
        e.stopPropagation();
        if (!gameActive) return;
        var rect = canvas.getBoundingClientRect();
        var cx = e.clientX - rect.left;
        var cy = e.clientY - rect.top;
        
        var hp = parseInt(z.getAttribute('data-hp')) - weapons[currentWeapon].damage;
        var dmg = weapons[currentWeapon].damage;
        
        spawnDamageNumber(cx, cy - 20, '-' + dmg, '#ffcc00');
        createBlood(cx, cy, false);
        hits++;
        
        if (hp <= 0) {
            var val = parseInt(z.getAttribute('data-value'));
            addScore(val);
            kills++;
            var headshot = Math.random() < 0.25;
            if (headshot) {
                spawnDamageNumber(cx, cy - 35, '💀 ГОЛОВА!', '#ff3333');
                createBlood(cx, cy, true);
                playHeadshotSound();
            } else {
                playHitSound();
            }
            z.remove();
        } else {
            z.setAttribute('data-hp', hp);
            playHitSound();
            z.style.transform = 'scale(0.9)';
            setTimeout(function() { if (z.parentNode) z.style.transform = ''; }, 80);
        }
        updateUI();
        
        if (weapons[currentWeapon].area > 0) {
            var area = weapons[currentWeapon].area;
            document.querySelectorAll('.zombie').forEach(function(other) {
                if (other !== z && other.parentNode) {
                    var or = other.getBoundingClientRect();
                    var ox = or.left + or.width/2;
                    var oy = or.top + or.height/2;
                    var dist = Math.sqrt((ox - e.clientX)*(ox - e.clientX) + (oy - e.clientY)*(oy - e.clientY));
                    if (dist < area) {
                        other.click();
                    }
                }
            });
        }
    });
    
    canvas.appendChild(z);
    
    var disappear = currentDifficulty === 'hard' ? 1500 : (currentDifficulty === 'medium' ? 2000 : 2500);
    setTimeout(function() { if (z.parentNode && gameActive) z.remove(); }, disappear);
}

function spawnBonus() {
    if (!gameActive || bossActive) return;
    var bonus = bonuses[Math.floor(Math.random() * bonuses.length)];
    var b = document.createElement('div');
    b.className = 'bonus';
    b.textContent = bonus.icon;
    
    var maxLeft = Math.max(0, canvas.clientWidth - 50);
    var maxTop = Math.max(0, canvas.clientHeight - 50);
    b.style.left = Math.random() * maxLeft + 'px';
    b.style.top = Math.random() * maxTop + 'px';
    
    b.addEventListener('click', function(e) {
        e.stopPropagation();
        if (bonus.effect === 'time') timeLeft += bonus.value;
        if (bonus.effect === 'score') score += bonus.value;
        if (bonus.effect === 'slow') {
            clearInterval(spawnInterval);
            spawnInterval = setInterval(function() {
                if (gameActive && !bossActive) createZombie();
            }, diffSettings[currentDifficulty].spawnRate * 2);
            setTimeout(function() {
                clearInterval(spawnInterval);
                spawnInterval = setInterval(function() {
                    if (gameActive && !bossActive) createZombie();
                }, diffSettings[currentDifficulty].spawnRate);
            }, 4000);
        }
        updateUI();
        b.remove();
    });
    
    canvas.appendChild(b);
    setTimeout(function() { if (b.parentNode) b.remove(); }, 5000);
}

// ========== БОСС ==========
function spawnBoss() {
    bossActive = true;
    bossSpawned = true;
    var bossHP = 100;
    
    var bar = document.createElement('div');
    bar.className = 'boss-bar';
    bar.id = 'bossBar';
    bar.textContent = '👹 ТИРАН | ❤️ ' + bossHP;
    canvas.appendChild(bar);
    
    var boss = document.createElement('div');
    boss.className = 'zombie';
    boss.textContent = '👹';
    boss.style.fontSize = '4rem';
    boss.style.left = '50%';
    boss.style.top = '30%';
    boss.style.transform = 'translateX(-50%)';
    boss.setAttribute('data-hp', bossHP);
    boss.setAttribute('data-value', 200);
    
    boss.addEventListener('click', function(e) {
        e.stopPropagation();
        if (!gameActive) return;
        var rect = canvas.getBoundingClientRect();
        var cx = e.clientX - rect.left;
        var cy = e.clientY - rect.top;
        
        createMuzzleFlash(cx, cy);
        createBlood(cx, cy, true);
        playBossHitSound();
        
        var hp = parseInt(boss.getAttribute('data-hp')) - weapons[currentWeapon].damage;
        spawnDamageNumber(cx, cy - 25, '-' + weapons[currentWeapon].damage, '#ff6600');
        boss.setAttribute('data-hp', hp);
        var barEl = document.getElementById('bossBar');
        if (barEl) barEl.textContent = '👹 ТИРАН | ❤️ ' + Math.max(0, hp);
        hits++;
        updateUI();
        
        if (hp <= 0) {
            addScore(200);
            kills++;
            spawnDamageNumber(cx, cy - 45, 'УБИТ!', '#ff0000');
            boss.remove();
            if (barEl) barEl.remove();
            bossActive = false;
            if (!achievements.bosskiller) {
                achievements.bosskiller = true;
                showToast('🏆 УБИЙЦА БОССА!');
                updateAchievementsUI();
                saveAchievements();
            }
        } else {
            boss.style.transform = 'translateX(-50%) scale(0.95)';
            setTimeout(function() { if (boss.parentNode) boss.style.transform = 'translateX(-50%)'; }, 100);
        }
    });
    
    canvas.appendChild(boss);
}

// ========== ИГРОВАЯ ЛОГИКА ==========
function updateUI() {
    scoreEl.textContent = score;
    timeEl.textContent = timeLeft;
    killsEl.textContent = kills;
    comboEl.textContent = combo;
    accuracyEl.textContent = shots === 0 ? 0 : Math.round((hits / shots) * 100);
}

function addScore(points) {
    score += points;
    combo++;
    updateUI();
    spawnComboPopup();
    if (comboTimeout) clearTimeout(comboTimeout);
    comboTimeout = setTimeout(function() { combo = 0; updateUI(); }, 3000);
    
    if (combo >= 10 && !achievements.combomaster) {
        achievements.combomaster = true;
        showToast('🔥 КОМБО 10!');
        updateAchievementsUI();
        saveAchievements();
    }
    if (!bossSpawned && !bossActive && score >= diffSettings[currentDifficulty].bossScore) {
        spawnBoss();
    }
}

function startSpawning() {
    clearInterval(spawnInterval);
    spawnInterval = setInterval(function() {
        if (gameActive && !bossActive) createZombie();
    }, diffSettings[currentDifficulty].spawnRate);
}

function startBonusSpawning() {
    clearInterval(bonusInterval);
    bonusInterval = setInterval(function() {
        if (gameActive && !bossActive && Math.random() < diffSettings[currentDifficulty].bonusChance) {
            spawnBonus();
        }
    }, 10000);
}

function startTimer() {
    clearInterval(gameInterval);
    gameInterval = setInterval(function() {
        if (gameActive && timeLeft > 0) {
            timeLeft--;
            updateUI();
            if (timeLeft <= 0) endGame();
        }
    }, 1000);
}

function saveAchievements() {
    localStorage.setItem('shooterAchievements', JSON.stringify(achievements));
}

function updateAchievementsUI() {
    document.querySelectorAll('.achievement').forEach(function(el) {
        if (achievements[el.getAttribute('data-achieve')]) el.classList.add('unlocked');
    });
}

function endGame() {
    gameActive = false;
    clearInterval(gameInterval);
    clearInterval(spawnInterval);
    clearInterval(bonusInterval);
    document.querySelectorAll('.zombie, .bonus, .boss-bar, .damage-number, .combo-popup').forEach(function(el) { el.remove(); });
    crosshair.style.display = 'none';
    bossActive = false;
    
    finalScoreEl.textContent = score;
    finalKillsEl.textContent = kills;
    var acc = shots === 0 ? 0 : Math.round((hits / shots) * 100);
    finalAccuracyEl.textContent = 'Точность: ' + acc + '%';
    
    if (acc === 100 && shots > 5 && !achievements.perfect) {
        achievements.perfect = true;
        showToast('🎯 100% ТОЧНОСТЬ!');
        updateAchievementsUI();
    }
    if (currentDifficulty === 'hard' && score > 200 && !achievements.survivor) {
        achievements.survivor = true;
        showToast('💀 ХАРДКОР ВЫЖИВШИЙ!');
        updateAchievementsUI();
    }
    saveAchievements();
    
    resultsModal.classList.add('active');
    startBtn.disabled = false;
    resetBtn.disabled = false;
}

function startGame() {
    getAudioContext();
    score = 0; kills = 0; combo = 0; shots = 0; hits = 0;
    timeLeft = diffSettings[currentDifficulty].time;
    gameActive = true;
    bossActive = false;
    bossSpawned = false;
    updateUI();
    document.querySelectorAll('.zombie, .bonus, .boss-bar, .damage-number, .combo-popup').forEach(function(el) { el.remove(); });
    crosshair.style.display = 'block';
    resultsModal.classList.remove('active');
    startTimer();
    startSpawning();
    startBonusSpawning();
    startBtn.disabled = true;
    resetBtn.disabled = false;
}

function resetGame() {
    clearInterval(gameInterval);
    clearInterval(spawnInterval);
    clearInterval(bonusInterval);
    gameActive = false;
    score = 0; kills = 0; combo = 0; shots = 0; hits = 0;
    timeLeft = diffSettings[currentDifficulty].time;
    updateUI();
    document.querySelectorAll('.zombie, .bonus, .boss-bar, .damage-number, .combo-popup').forEach(function(el) { el.remove(); });
    crosshair.style.display = 'none';
    bossActive = false;
    bossSpawned = false;
    startBtn.disabled = false;
    resetBtn.disabled = true;
    resultsModal.classList.remove('active');
}

// ========== ОБРАБОТЧИКИ КНОПОК ==========
document.querySelectorAll('.weapon-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.weapon-btn').forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        currentWeapon = btn.getAttribute('data-weapon');
        if (gameActive) {
            crosshair.textContent = currentWeapon === 'shotgun' ? '◉' : '➕';
        }
    });
});

document.querySelectorAll('.difficulty-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.difficulty-btn').forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        currentDifficulty = btn.getAttribute('data-diff');
        if (!gameActive) {
            timeLeft = diffSettings[currentDifficulty].time;
            updateUI();
        }
    });
});

startBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', resetGame);
playAgainBtn.addEventListener('click', function() {
    resultsModal.classList.remove('active');
    startGame();
});

// ========== ИНИЦИАЛИЗАЦИЯ ==========
updateAchievementsUI();
timeLeft = diffSettings[currentDifficulty].time;
updateUI();
crosshair.textContent = '➕';