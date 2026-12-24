/* キャッチコピーの帯(.dive)：スクロールに合わせて、船の上から海の中へ */
(function () {
  var sec = document.querySelector(".dive");
  if (!sec) return;
  var run = sec.querySelector(".dv-run"), st = sec.querySelector(".dv-st"), boat = sec.querySelector(".dv-boat"), line = sec.querySelector(".dv-line"),
      foam = sec.querySelector(".dv-foam"), sea = sec.querySelector(".dv-sea"), swim = sec.querySelector(".dv-swim"),
      types = [].slice.call(sec.querySelectorAll(".dv-type")), lines = [].slice.call(sec.querySelectorAll(".dv-copy h2 span")), side = sec.querySelector(".dv-side"), bub = sec.querySelector(".dv-bub");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches, cur = -1, running = false;
  // 泡
  for (var b = 0; b < 16; b++) {
    var i = document.createElement("i"), z = 8 + (b * 37 % 34);
    i.style.cssText = "left:" + (b * 61 % 100) + "%;width:" + z + "px;height:" + z + "px;--x:" + ((b * 29 % 90) - 45) + "px;animation-duration:" + (5 + b * 13 % 6) + "s;animation-delay:-" + (b * 17 % 9) + "s";
    bub.appendChild(i);
  }
  // 深度計の目盛り
  var g = sec.querySelector(".dv-gauge"), mark = g.querySelector("u"), num = g.querySelector("b"), val = num.firstChild, MAX = 18;
  for (var m = 0; m <= MAX; m++) { var tk = document.createElement("i"); tk.style.top = m / MAX * 100 + "%"; if (m % 6 === 0) tk.className = "l"; g.insertBefore(tk, mark); }
  function cl(v) { return Math.max(0, Math.min(1, v)); }
  function seg(p, a, z) { return cl((p - a) / (z - a)); }
  function io(t) { return t * t * (3 - 2 * t); }
  function out(t) { return 1 - Math.pow(1 - t, 3); }
  // 波打つ水面の形。k=0で画面の下、1で全面が海
  function wave(k, off) {
    var W = st.clientWidth, H = st.clientHeight, y = (1 - k) * (H + 90) - 45, a = (W > 860 ? 24 : 13) * Math.sin(Math.PI * Math.min(1, k * 1.05)), n = W > 860 ? 11 : 6, p = [];
    for (var q = 0; q <= 48; q++) { var u = q / 48; p.push((W * u).toFixed(1) + "px " + (y + off + a * Math.sin(u * n + k * 9) + a * .4 * Math.sin(u * n * 2.1 - k * 7)).toFixed(1) + "px"); }
    return "polygon(" + p.join(",") + ",100% 100%,0 100%)";
  }
  function draw(p) {
    var k = io(seg(p, .1, .46)), s = out(seg(p, .32, .8)), t = out(seg(p, .34, .62)), c = seg(p, .7, .84), d = seg(p, .76, .9);
    sea.style.clipPath = k >= 1 ? "none" : k <= 0 ? "inset(100% 0 0 0)" : wave(k, 0);
    foam.style.clipPath = k >= 1 || k <= 0 ? "inset(100% 0 0 0)" : wave(k, -8);
    boat.style.transform = "translateY(" + (-k * 7) + "%) scale(" + (1 + k * .05) + ")";
    line.style.transform = "translateY(" + (-k * 60) + "px)";
    swim.style.transform = "translate(" + ((1 - s) * -104) + "%," + ((1 - s) * 7) + "%)";
    types.forEach(function (x) { x.style.opacity = t; x.style.transform = "translateY(" + ((1 - t) * 46) + "%)"; });
    var pc = st.clientWidth > 860;      // PCは1行目を最初から出しておき、潜ったあとに続きの2行が現れる
    lines.forEach(function (x, n) { var v = pc ? (n ? seg(p, .58 + n * .07, .7 + n * .07) : 1) : c; x.style.opacity = v; x.style.transform = "translateY(" + ((1 - out(v)) * 30) + "px)"; });
    side.style.opacity = d; side.style.transform = "translateY(" + ((1 - out(d)) * 34) + "px)";
    var dep = seg(p, .16, .9); mark.style.top = num.style.top = dep * 100 + "%"; val.textContent = Math.round(dep * MAX);
    bub.style.opacity = Math.min(1, k * 1.6) * (1 - .55 * c);
  }
  function target() { var r = run.getBoundingClientRect(); return still ? 1 : window.DIVE_P != null ? window.DIVE_P : cl(-r.top / (r.height - st.clientHeight)); }
  function loop() {
    var t = target(), dif = t - cur;
    if (Math.abs(dif) < .0006) { cur = t; draw(cur); running = false; return; }
    cur += dif * .16; draw(cur); requestAnimationFrame(loop);      // 少し遅れて追いかけるので、動きがなめらかになる
  }
  function go() { if (!running) { running = true; requestAnimationFrame(loop); } }
  cur = target(); draw(cur);
  addEventListener("scroll", go, { passive: true });
  addEventListener("resize", function () { cur = target(); draw(cur); });
})();
