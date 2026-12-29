// 장면 전환·날짜 전환·새 버전 확인. TV 브라우저가 오래돼서 옛 문법만 쓴다.
(function () {
  // [단계 이름, 보여 줄 초, (선택) 이 시각부터 안 나옴]. 세 TV가 같은 시간표를 쓴다. 장면은 data-on 에 적힌 단계에서 켜진다.
  var NY_END = Date.UTC(2027, 0, 15, 15, 0, 0);   // 한국시간 2027-01-16 0시에 새해 인사가 저절로 빠짐
  var STEPS = [['a1', 12], ['a2', 12], ['c1', 4], ['c2', 4], ['c3', 5], ['c4', 7], ['c5', 7], ['a3', 12], ['n1', 10, NY_END], ['s1', 12]];
  var stage = document.getElementById('stage'), sc = document.querySelectorAll('.scene');
  var q = location.search, ps = /[?&]s=(\w\d)/.exec(q), off = 0, cur = -1;
  function now() { return new Date().getTime() + off; }
  function fit() {
    var w = window.innerWidth, h = window.innerHeight, k = Math.min(w / 1920, h / 1080);
    stage.style.transform = 'translate(' + (w - 1920 * k) / 2 + 'px,' + (h - 1080 * k) / 2 + 'px) scale(' + k + ')';
  }
  fit(); window.addEventListener('resize', fit);
  function step() {
    var i, sum = 0, a = [], n = now(), t;
    if (ps) return ps[1];
    for (i = 0; i < STEPS.length; i++) if (!STEPS[i][2] || n < STEPS[i][2]) { a.push(STEPS[i]); sum += STEPS[i][1]; }
    t = (n / 1000) % sum;
    for (i = 0; i < a.length; i++) { if (t < a[i][1]) return a[i][0]; t -= a[i][1]; }
    return a[0][0];
  }
  function tick() {
    var i, k = step(), on;
    if (k === cur) return;
    cur = k; stage.className = ps ? 'still' : '';
    for (i = 0; i < sc.length; i++) {
      on = (' ' + sc[i].getAttribute('data-on') + ' ').indexOf(' ' + k + ' ') >= 0;
      sc[i].className = 'scene' + (on ? ' on' : '');
    }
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
