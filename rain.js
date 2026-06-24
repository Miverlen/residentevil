// ========== ДОЖДЬ ДЛЯ ТИРА (Canvas, адаптивный) ==========
(function() {
    var isMobile = window.innerWidth <= 768;
    var cpuCores = navigator.hardwareConcurrency;
    var isSlowDevice = (typeof cpuCores === 'number') && cpuCores <= 4;
    
    var maxDrops, dropSpeed;
    if (isMobile) { maxDrops = 25; dropSpeed = { min: 8, max: 16 }; }
    else if (isSlowDevice) { maxDrops = 45; dropSpeed = { min: 10, max: 18 }; }
    else { maxDrops = 70; dropSpeed = { min: 12, max: 22 }; }
    
    var canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:1;';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);
    
    var drops = [];
    for (var i = 0; i < maxDrops; i++) {
        drops.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            length: Math.random() * 15 + 5,
            speed: Math.random() * (dropSpeed.max - dropSpeed.min) + dropSpeed.min,
            opacity: Math.random() * 0.15 + 0.03,
            thickness: Math.random() * 0.5 + 0.3
        });
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (var i = 0; i < drops.length; i++) {
            var d = drops[i];
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x + d.thickness, d.y + d.length);
            ctx.strokeStyle = 'rgba(180,190,200,' + d.opacity + ')';
            ctx.lineWidth = d.thickness;
            ctx.stroke();
            d.y += d.speed;
            if (d.y > canvas.height + 20) { d.y = -20; d.x = Math.random() * canvas.width; }
        }
        requestAnimationFrame(animate);
    }
    animate();
})();