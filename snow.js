// Falling snow drawn over the still image.
// Flakes live in "panorama space" (x from 0 to 3) and their position depends only on the clock,
// so the three TVs show one continuous snowfall. window.TV_INDEX = 0, 1 or 2.
(function () {
  var idx = window.TV_INDEX || 0;
  var cv = document.getElementById('snow');
  var ctx = cv.getContext('2d');
  var W, H;
  function fit() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; }
  fit(); window.addEventListener('resize', fit);

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var rand = rng(20261229), flakes = [], N = window.SNOW_COUNT || 420;
  for (var i = 0; i < N; i++) {
    var depth = rand();                       // 0 = far, 1 = near
    flakes.push({
      x: rand() * 3, y: rand(),
      r: 1.2 + depth * 4.2,                   // radius in px at 1080p
      v: (0.018 + depth * 0.05) * (window.SNOW_SPEED || 1),   // screens per second
      sway: 0.004 + rand() * 0.012, f: 0.3 + rand() * 0.8, ph: rand() * 6.283,
      drift: 0.004 + depth * 0.006,
      a: 0.45 + depth * 0.5
    });
  }
  function draw() {
    var t = Date.now() / 1000, s = H / 1080;
    if (cv.width !== window.innerWidth || cv.height !== window.innerHeight) fit();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = window.SNOW_COLOR || '#ffffff';
    for (var i = 0; i < N; i++) {
      var p = flakes[i];
      var y = ((p.y + p.v * t) % 1.06) - 0.03;
      var x = (p.x + p.drift * t + p.sway * Math.sin(t * p.f + p.ph)) % 3;
      var px = (x - idx) * W, r = p.r * s;
      if (px < -r || px > W + r) continue;
      ctx.globalAlpha = p.a;
      ctx.beginPath(); ctx.arc(px, y * H, r, 0, 6.2832); ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  ctx.fillStyle = '#fff';
  requestAnimationFrame(function () { ctx.fillStyle = '#fff'; draw(); });
})();
