// 장면 전환·날짜 전환·새 버전 확인. TV 브라우저가 오래돼서 옛 문법만 쓴다.
(function () {
  var SCENE = 12, OPEN = Date.UTC(2026, 11, 28, 15, 0, 0);   // 한국시간 2026-12-29 0시
  var stage = document.getElementById('stage'), sc = document.querySelectorAll('.scene');
  var q = location.search, ps = /[?&]s=(\d)/.exec(q), pd = /[?&]d=(before|after)/.exec(q), off = 0, cur = -1;
  function now() { return new Date().getTime() + off; }
  function fit() {
    var w = window.innerWidth, h = window.innerHeight, k = Math.min(w / 1920, h / 1080);
    stage.style.transform = 'translate(' + (w - 1920 * k) / 2 + 'px,' + (h - 1080 * k) / 2 + 'px) scale(' + k + ')';
  }
  fit(); window.addEventListener('resize', fit);
  function tick() {
    var i, d = pd ? pd[1] === 'after' : now() >= OPEN, c = (ps ? 'still' : '') + (d ? ' is-after29' : '');
    if (stage.className !== c) stage.className = c;
    var k = ps ? +ps[1] : Math.floor(now() / 1000 / SCENE) % sc.length;
    if (k !== cur) { cur = k; for (i = 0; i < sc.length; i++) sc[i].className = 'scene' + (i === k ? ' on' : ''); }
  }
  tick(); setInterval(tick, 100);

  // 30분마다 version.txt 확인. 바뀌면 새로 연다. 서버 시각으로 TV 시계 오차도 고친다.
  var ver = null;
  function check() {
    var x = new XMLHttpRequest(), t0 = new Date().getTime();
    x.open('GET', 'version.txt?t=' + t0, true);
    x.onload = function () {
      if (x.status !== 200) return;
      var s = Date.parse(x.getResponseHeader('Date') || ''), t1 = new Date().getTime();
      if (s) { var o = s + 500 - (t0 + t1) / 2; off = Math.abs(o) > 800 ? o : 0; }
      var v = x.responseText.replace(/\s/g, '');
      if (ver === null) ver = v; else if (v && v !== ver) location.reload();
    };
    x.send();
  }
  if (location.protocol !== 'file:') { check(); setInterval(check, 1800000); }
})();
