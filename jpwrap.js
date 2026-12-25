/* 日本語の改行を文節で折り返す(iPhoneのSafariなど、word-break:auto-phrase に未対応のブラウザ用)
   対応しているブラウザ(ChromeやEdge)では何もしない。
   HTMLに <wbr> を書いてある文は、その位置だけで折り返す。 */
(function () {
  var force = window.JPWRAP_FORCE;
  if (!force && window.CSS && CSS.supports && CSS.supports("word-break", "auto-phrase")) return;
  if (!window.Intl || !Intl.Segmenter) return;
  var seg = new Intl.Segmenter("ja", { granularity: "word" });
  var SEL = "h1,h2,h3,h4,p,li,.want-q,.want-go,.lead,.tour-title,.tour-feats > div,.pack-title,.pack-tags,.pack-feats > div,.about-feats .f,.review-text,.tag-pill,.tl-text,.faq-q,.faq-a,.incl-col > div,.qf .value,.oname,.cname,.cal-note,.line-note,.method .t,.method .d,.agree span,.notice";
  var HIRA = /^[ぁ-ゖー]+$/, KATA = /^[ァ-ヺー]+$/, OPEN = /^[「『（(【]/, CLOSE = /^[、。，．！？!?」』）)】〜・｜:：…\s]+$/;
  var AUX = /^(くださ|ませ|ましょ|でし|なけれ|ながら|として|について|ばかり|だけど)/;

  // 文を文節に分ける
  function phrases(t) {
    var w = Array.from(seg.segment(t), function (x) { return x.segment; }), out = [], cur = "", stick = false;
    w.forEach(function (s, i) {
      var next = w[i + 1] || "", prev = w[i - 1] || "", fresh;
      if (!cur || stick) fresh = false;                                     // 「お」「(」「+」の直後は離さない
      else if (/all[\s\u00a0]$/i.test(cur) && /^blue/i.test(s)) { cur = cur.replace(/[\s\u00a0]$/, "\u00a0"); fresh = false; }  // 店名は切らない
      else if (CLOSE.test(s)) fresh = false;                                // 句読点は前につける
      else if (/[、。！？!?」』）)】｜\s]$/.test(cur)) fresh = true;         // 句読点のあとは切ってよい
      else if (/^[おご]$/.test(s) && /^[一-龥々]/.test(next)) fresh = true;  // お任せ、ご案内
      else if (HIRA.test(s)) fresh = s.length >= 4 && !AUX.test(s);         // 助詞や送りがなは前につける
      else if (/^に[関対つよ]/.test(s)) fresh = false;                       // 〜に関する
      else if (/[0-9０-９¥₱,.]$/.test(cur)) fresh = false;                   // 11年、3島
      else if (/[A-Za-z-]$/.test(cur) && /^[A-Za-z0-9-]/.test(s)) fresh = false;                 // e-learning
      else if (KATA.test(s) && KATA.test(prev)) fresh = s.length > 3 && prev.length > 2;          // カタカナ語を途中で切らない
      else if (/^[一-龥々]([ぁ-ゖ]*)$/.test(s) && /[一-龥々ァ-ヺー]$/.test(cur)) fresh = false;    // セブ島、満足度、子供連れ
      else fresh = true;
      if (fresh) { out.push(cur); cur = ""; }
      cur += s;
      stick = OPEN.test(s) || /^[+＋]\s*$/.test(cur) || (/^[おご]$/.test(s) && /^[一-龥々]/.test(next));
    });
    if (cur) out.push(cur);
    return out;
  }
  window.jpPhrases = phrases;

  function apply(root) {
    (root || document).querySelectorAll(SEL).forEach(function (el) {
      if (el.dataset.jw || el.closest("svg,script,select")) return;
      el.dataset.jw = "1";
      if (!el.querySelector("wbr")) {
        var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, list = [];
        while ((n = tw.nextNode())) if (n.data.trim().length > 4 && /[぀-ヿ一-龥]/.test(n.data) && !n.parentElement.closest("select,script,style")) list.push(n);
        list.forEach(function (n) {
          var ps = phrases(n.data), f = document.createDocumentFragment();
          ps.forEach(function (p, i) { if (i) f.appendChild(document.createElement("wbr")); f.appendChild(document.createTextNode(p)); });
          n.parentNode.replaceChild(f, n);
        });
      }
      el.style.wordBreak = "keep-all"; el.style.overflowWrap = "anywhere"; el.style.lineBreak = "strict";
    });
  }
  window.jpWrap = apply;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { apply(); }); else apply();
})();
