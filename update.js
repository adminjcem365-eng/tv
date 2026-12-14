// Every 30 min: if version.txt changed, reload the page. Keeps the current screen when offline.
(function () {
  var cur = null;
  function check() {
    var x = new XMLHttpRequest();
    x.open('GET', 'version.txt?t=' + new Date().getTime(), true);
    x.onload = function () {
      if (x.status !== 200) return;
      var v = x.responseText.replace(/\s/g, '');
      if (cur === null) cur = v; else if (v && v !== cur) location.reload();
    };
    x.send();
  }
  check(); setInterval(check, 1800000);
})();