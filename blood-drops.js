// ========== УМНЫЕ КАПЛИ КРОВИ (оптимизированы) ==========
(function() {
    const isMobile = window.innerWidth <= 768;
    const cpuCores = navigator.hardwareConcurrency;
    const isSlowDevice = (typeof cpuCores === 'number') && cpuCores <= 4;
    
    var intervalTime;
    var dropSize;
    
    if (isMobile) {
        intervalTime = 5000;
        dropSize = { min: 8, max: 18 };
    } else if (isSlowDevice) {
        intervalTime = 4500;
        dropSize = { min: 10, max: 20 };
    } else {
        intervalTime = 3000;
        dropSize = { min: 12, max: 25 };
    }
    
    var bloodContainer = document.createElement('div');
    bloodContainer.style.cssText = 'position:fixed;bottom:0;left:0;width:100%;height:100%;pointer-events:none;z-index:999;overflow:hidden;';
    document.body.appendChild(bloodContainer);
    
    var styleEl = document.createElement('style');
    styleEl.textContent = '@keyframes bloodFall{0%{transform:translateY(0) rotate(0deg);opacity:0.4}100%{transform:translateY(100vh) rotate(360deg);opacity:0}}';
    document.head.appendChild(styleEl);
    
    var maxDrops = isMobile ? 5 : (isSlowDevice ? 8 : 12);
    var activeDrops = 0;
    
    function createBloodDrop() {
        if (activeDrops >= maxDrops) return;
        activeDrops++;
        
        var drop = document.createElement('div');
        drop.style.cssText = 'position:absolute;font-size:' + (Math.random() * (dropSize.max - dropSize.min) + dropSize.min) + 'px;left:' + (Math.random() * 100) + '%;top:-40px;opacity:' + (Math.random() * 0.3 + 0.1) + ';animation:bloodFall ' + (Math.random() * 4 + 3) + 's linear forwards;pointer-events:none;';
        drop.textContent = '\uD83E\uDE78';
        bloodContainer.appendChild(drop);
        
        setTimeout(function() {
            if (drop.parentNode) {
                drop.parentNode.removeChild(drop);
                activeDrops--;
            }
        }, 7000);
    }
    
    var intervalId = setInterval(createBloodDrop, intervalTime);
    
    // Очистка при уходе со страницы
    window.addEventListener('beforeunload', function() {
        clearInterval(intervalId);
        if (bloodContainer.parentNode) {
            bloodContainer.parentNode.removeChild(bloodContainer);
        }
    });
})();