// ========== ТУМАН ДЛЯ ТИРА (Canvas, адаптивный) ==========
(function() {
    var isMobile = window.innerWidth <= 768;
    var cpuCores = navigator.hardwareConcurrency;
    var isSlowDevice = (typeof cpuCores === 'number') && cpuCores <= 4;
    
    var particleCount;
    if (isMobile) { particleCount = 8; }
    else if (isSlowDevice) { particleCount = 12; }
    else { particleCount = 20; }
    
    var canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:0;';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);
    
    var clouds = [];
    for (var i = 0; i < particleCount; i++) {
        clouds.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 200 + 80,
            speed: Math.random() * 0.3 + 0.1,
            opacity: Math.random() * 0.04 + 0.02
        });
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (var i = 0; i < clouds.length; i++) {
            var c = clouds[i];
            var gradient = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.radius);
            gradient.addColorStop(0, 'rgba(180,190,200,' + c.opacity + ')');
            gradient.addColorStop(1, 'rgba(180,190,200,0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
            ctx.fill();
            c.x += c.speed;
            if (c.x - c.radius > canvas.width) { c.x = -c.radius; c.y = Math.random() * canvas.height; }
        }
        requestAnimationFrame(animate);
    }
    animate();
})();