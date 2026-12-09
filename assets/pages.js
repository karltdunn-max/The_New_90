/* Renders the Foods, Supplements and Videos pages from assets/data.js */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var page = document.body.dataset.page, O = window.ORGANS;

  function jump(el) {
    el.innerHTML = O.map(function (d) { return '<a href="#' + d.id + '" style="--c:' + d.color + '">' + esc(d.name.replace(' & blood vessels', '').replace(' & spinal cord', '')) + '</a>'; }).join('');
  }

  if (page === 'foods') {
    jump($('jump'));
    $('organs').innerHTML = O.map(function (d) {
      return '<section class="osec" id="' + d.id + '" style="--c:' + d.color + '"><div class="in"><h2><i></i>' + esc(d.name) + '</h2><p class="sub">' + esc(d.tag) + '</p>' +
        '<div class="grid2"><div class="card"><h3>Eat more</h3>' + d.foods.map(function (f) { return '<div class="foodrow"><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></div>'; }).join('') + '</div>' +
        '<div class="card"><h3>Go easy on</h3>' + d.limit.map(function (x) { return '<div class="foodrow"><b>' + esc(x) + '</b></div>'; }).join('') +
        '<h3 style="margin-top:16px">Also protects it</h3><p>' + d.prevent.slice(0, 3).map(esc).join(' &middot; ') + '</p></div></div>' +
        '<p style="margin-top:12px"><a href="supplements.html#' + d.id + '">Do supplements help the ' + esc(d.name.split(' ')[0].toLowerCase()) + '? &rarr;</a> &nbsp; <a href="index.html">Back to the 3D body</a></p></div></section>';
    }).join('');
  }

  if (page === 'supplements') {
    jump($('jump'));
    var lv = window.LEVELS;
    $('legend').innerHTML = Object.keys(lv).map(function (k) { return '<span class="chip" style="--c:' + lv[k].c + '">' + lv[k].t + '</span>'; }).join('');
    function row(s) {
      var L = lv[s[1]];
      return '<div class="srow"><b>' + esc(s[0]) + '</b><span class="chip" style="--c:' + L.c + '">' + L.t + '</span><p>' + esc(s[2]) + '</p></div>';
    }
    $('organs').innerHTML = O.map(function (d) {
      return '<section class="osec" id="' + d.id + '" style="--c:' + d.color + '"><div class="in"><h2><i></i>' + esc(d.name) + '</h2>' +
        '<div class="card" style="margin-top:14px">' + d.supps.map(row).join('') + '</div>' +
        '<p style="margin-top:12px"><a href="foods.html#' + d.id + '">Food guide for this organ &rarr;</a></p></div></section>';
    }).join('');
  }

  if (page === 'videos') {
    var picks = window.DOCTOR_PICKS || [];
    $('picks').innerHTML = picks.length ? picks.map(function (p, i) {
      return '<div class="card"><div class="vid" data-id="' + esc(p.id) + '" style="background-image:url(https://i.ytimg.com/vi/' + esc(p.id) + '/hqdefault.jpg)"><button>Play video</button></div><h3 style="margin-top:10px">' + esc(p.title) + '</h3><p>' + esc(p.note || '') + '</p></div>';
    }).join('') : '<div class="card"><h3>Doctor\'s picks coming soon</h3><p>Hand-picked videos will appear here. To add one, paste its YouTube ID into DOCTOR_PICKS in assets/data.js.</p></div>';
    document.querySelectorAll('.vid').forEach(function (v) {
      v.querySelector('button').onclick = function () { v.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + v.dataset.id + '?autoplay=1&rel=0" title="Video" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'; };
    });
    $('topics').innerHTML = window.VIDEO_TOPICS.map(function (t) {
      var links = window.VIDEO_CHANNELS.map(function (c) {
        return '<a target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' + encodeURIComponent(c.p + ' ' + t.q) + '">' + esc(c.n) + '</a>';
      }).join('');
      return '<div class="card"><h3>' + esc(t.t) + '</h3><p>Search this topic on YouTube from a trusted source:</p><div class="vl">' + links + '</div></div>';
    }).join('');
    $('vpages').innerHTML = window.VIDEO_PAGES.map(function (p) { return '<li><a href="' + p.u + '" target="_blank" rel="noopener">' + esc(p.t) + '</a></li>'; }).join('');
  }

  var S = $('sources-list');
  if (S) window.SOURCES.forEach(function (s) { var li = document.createElement('li'); li.innerHTML = '<a href="' + s.u + '" target="_blank" rel="noopener">' + esc(s.t) + '</a>'; S.appendChild(li); });
})();
