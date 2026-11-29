/*!
 * swipe-fullscreen.js — 手機網頁遊戲的全螢幕輔助（橫向 iPhone Safari 上滑收工具列）
 *
 * 用法：
 *   <script src="swipe-fullscreen.js"></script>
 *   <script>
 *     SwipeFullscreen.init({
 *       game: '#game',                       // 遊戲容器（選填，會幫它鎖住觸控捲動）
 *       onPause:  function () { ... },       // 遮罩或轉向提示出現：暫停遊戲
 *       onResume: function () { ... }        // 消失：繼續遊戲
 *     });
 *   </script>
 *
 * 頁面必須符合：
 *   1. 遊戲容器是 position: fixed（不能留在文件流裡），尺寸用 window.innerWidth / innerHeight 計算。
 *   2. html 和 body 不能設 overflow: hidden 或 position: fixed —— 頁面必須能捲，Safari 才會收工具列。
 *   3. 遊戲是頂層頁面。放在 iframe 裡、或從主畫面開啟時，本工具會自動停用。
 *   4. viewport 建議：width=device-width,height=device-height,initial-scale=1,
 *      maximum-scale=1,user-scalable=no,viewport-fit=cover（實機測試時的設定）
 *
 * 各平台行為：
 *   iPhone Safari（橫向） → 顯示「往上滑」遮罩，玩家一滑 Safari 就收起工具列
 *   Android / iPad        → 顯示「點一下」遮罩，用 Fullscreen API 進全螢幕
 *   其他情況              → 不顯示遮罩（只有轉向提示）
 *
 * 已驗證環境：iPhone / iOS 26 Safari。其他機型與版本上線前請實機測試。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SwipeFullscreen = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULTS = {
    game: null,                       // 遊戲容器：selector 或元素
    orientation: 'landscape',         // 遊戲方向：'landscape' | 'portrait' | 'any'
    hintText: '往上滑開啟全螢幕',
    tapText: '點一下進入全螢幕',
    rotateText: '請旋轉手機',          // 設成 null 就不顯示轉向提示
    androidFullscreen: true,          // Android / iPad 是否用 Fullscreen API
    safariOnly: true,                 // iPhone 上只在 Safari 啟用（其他瀏覽器與 App 內建瀏覽器未驗證）
    zIndex: 9999,
    onPause: null,
    onResume: null,

    // 以下是實機調出來的數值，沒有特殊需求不用改
    extraScroll: 3000,                // 遮罩多出的可捲長度；太短的話轉向後第一次滑可能不夠用
    tolerance: 16,                    // innerHeight 與 100lvh 相差這麼多 px 以內視為已收起
    showDelay: 300,                   // 工具列出現要持續這麼久（毫秒）才顯示遮罩
    maxAttempts: 4                    // 玩家滑了這麼多次工具列還是沒收，就放棄並關掉遮罩，避免卡住玩家
  };

  var CSS_TEXT = [
    /* 遮罩：留在文件流裡把頁面撐高；不能鎖 touch-action，否則滑不動 */
    '.sfs-overlay{position:relative;z-index:%Z%;width:100%;background:rgba(0,0,0,.88);color:#fff;',
    '-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}',
    /* 隱藏時繼續佔著高度，頁面維持可捲，工具列才不會彈回來 */
    '.sfs-overlay.sfs-off{visibility:hidden;pointer-events:none}',
    /* Android / iPad：不需要捲動，直接蓋滿 */
    '.sfs-overlay.sfs-tap{position:fixed;top:0;right:0;bottom:0;left:0;touch-action:none}',
    '.sfs-hint{position:fixed;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;',
    'align-items:center;justify-content:center;pointer-events:none;',
    'font:20px/1.4 -apple-system,"PingFang TC","Noto Sans TC",sans-serif;letter-spacing:.08em}',
    '.sfs-arrow{width:0;height:0;border-left:16px solid transparent;border-right:16px solid transparent;',
    'border-bottom:26px solid #ffc533;filter:drop-shadow(0 0 8px #ffa600);animation:sfs-up 1.2s ease-in-out infinite}',
    '.sfs-stem{width:8px;height:70px;border-radius:4px;margin-bottom:14px;',
    'background:linear-gradient(#ffc533,rgba(255,197,51,0));animation:sfs-up 1.2s ease-in-out infinite}',
    '.sfs-tap .sfs-arrow,.sfs-tap .sfs-stem{display:none}',
    '@keyframes sfs-up{0%{transform:translateY(30px);opacity:0}30%{opacity:1}100%{transform:translateY(-30px);opacity:0}}',
    '.sfs-rotate{position:fixed;top:0;right:0;bottom:0;left:0;z-index:%Z1%;display:none;align-items:center;',
    'justify-content:center;background:#000;color:#fff;touch-action:none;',
    'font:20px/1.4 -apple-system,"PingFang TC","Noto Sans TC",sans-serif}',
    '.sfs-rotate.sfs-on{display:flex}',
    /* 量 100lvh 的隱形尺：高度 = 工具列收起時的可視高度 */
    '.sfs-probe{position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none}',
    /* 全螢幕狀態：關掉捲到底的回彈，慣性一到底就結束 */
    'html.sfs-locked{overscroll-behavior:none}'
  ].join('');

  var instance = null;

  function init(options) {
    if (instance) return instance;

    var opt = {}, k;
    for (k in DEFAULTS) opt[k] = DEFAULTS[k];
    for (k in (options || {})) opt[k] = options[k];

    var win = window, doc = document, docEl = doc.documentElement;
    var ua = navigator.userAgent;

    // ---------- 環境判斷 ----------
    var isIPhone  = /iPhone|iPod/.test(ua);
    var isIPad    = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var isAndroid = /Android/.test(ua);
    var isPhone   = isIPhone || (isAndroid && /Mobile/.test(ua));
    var isSafari  = /Version\/[\d.]+.*Safari\//.test(ua) &&
                    !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|Line\/|FBAN|FBAV|FB_IAB|Instagram|MicroMessenger|DuckDuckGo/i.test(ua);
    var isStandalone = navigator.standalone === true ||
                       win.matchMedia('(display-mode: standalone)').matches ||
                       win.matchMedia('(display-mode: fullscreen)').matches;
    var isFramed  = win.self !== win.top;
    var hasLvh    = !!(win.CSS && CSS.supports && CSS.supports('height', '100lvh'));
    var requestFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen;

    var strategy = 'none';
    if (!isStandalone && !isFramed) {
      if (isIPhone) {
        if (hasLvh && (isSafari || !opt.safariOnly)) strategy = 'swipe';
      } else if ((isAndroid || isIPad) && opt.androidFullscreen && requestFs) {
        strategy = 'api';
      }
    }
    var swipeMode = strategy === 'swipe';

    // ---------- 建立元素 ----------
    var cleanups = [];
    function on(target, type, fn, o) {
      target.addEventListener(type, fn, o);
      cleanups.push(function () { target.removeEventListener(type, fn, o); });
    }
    function make(cls, parent) {
      var el = doc.createElement('div');
      el.className = cls;
      (parent || doc.body).appendChild(el);
      return el;
    }

    var style = doc.createElement('style');
    style.textContent = CSS_TEXT.replace('%Z%', opt.zIndex).replace('%Z1%', opt.zIndex + 1);
    doc.head.appendChild(style);

    var overlay = null, probe = null, rotate = null;
    if (strategy !== 'none') {
      overlay = make('sfs-overlay sfs-off' + (swipeMode ? '' : ' sfs-tap'));
      var hint = make('sfs-hint', overlay);
      make('sfs-arrow', hint);
      make('sfs-stem', hint);
      make('sfs-text', hint).textContent = swipeMode ? opt.hintText : opt.tapText;
    }
    if (swipeMode) probe = make('sfs-probe');
    if (isPhone && opt.rotateText && opt.orientation !== 'any') {
      rotate = make('sfs-rotate');
      rotate.textContent = opt.rotateText;
    }

    // 遊戲容器：擋掉觸控捲動
    var game = typeof opt.game === 'string' ? doc.querySelector(opt.game) : opt.game;
    if (game) {
      game.style.touchAction = 'none';
      on(game, 'touchmove', function (e) { e.preventDefault(); }, { passive: false });
      if (swipeMode && win.getComputedStyle(game).position !== 'fixed') {
        console.warn('[SwipeFullscreen] 遊戲容器需要是 position: fixed，否則會跟著頁面一起捲走');
      }
    }
    if (swipeMode) {
      // 雙指縮放會改變 innerHeight，干擾判斷
      on(doc, 'gesturestart', function (e) { e.preventDefault(); });
      var ov = [win.getComputedStyle(docEl).overflowY, win.getComputedStyle(doc.body).overflowY];
      if (ov[0] === 'hidden' || ov[1] === 'hidden') {
        console.warn('[SwipeFullscreen] html / body 設了 overflow: hidden，頁面無法捲動，上滑不會生效');
      }
    }

    // ---------- 狀態 ----------
    var longSide = Math.max(screen.width, screen.height);
    var startY = longSide;                 // 遮罩出現時頁面先捲到這裡，玩家從這裡開始滑
    var minPageHeight = longSide + 300;    // 頁面永遠比直向螢幕長，轉向後才能維持全螢幕
    var showTimer = null;
    var dismissed = false;
    var attempts = 0;
    var blocking = false;

    function isLandscape() { return win.innerWidth > win.innerHeight; }
    function barsHidden()  { return win.innerHeight >= probe.offsetHeight - opt.tolerance; }
    function fsElement()   { return doc.fullscreenElement || doc.webkitFullscreenElement || null; }
    function overlayOn()   { return !!overlay && !overlay.classList.contains('sfs-off'); }

    function setOverlay(show) {
      if (!overlay || show === overlayOn()) return;
      if (show) {
        if (swipeMode) {
          // 頁面拉長，捲動位置放到 startY（這時工具列本來就在，程式捲動沒有副作用）
          overlay.style.height = (startY + win.innerHeight + opt.extraScroll) + 'px';
          docEl.classList.remove('sfs-locked');
        }
        overlay.classList.remove('sfs-off');
        if (swipeMode) win.scrollTo(0, startY);
      } else {
        if (swipeMode) {
          // 把頁面剪到目前位置為止：慣性捲動沒有地方可去，觸控立刻回到遊戲
          overlay.style.height = Math.ceil(Math.max(win.scrollY + win.innerHeight, minPageHeight)) + 'px';
          docEl.classList.add('sfs-locked');
        }
        overlay.classList.add('sfs-off');
        attempts = 0;
      }
    }

    function update(e) {
      var immediate = e === 'init' || e === 'confirm';

      var landscape = isLandscape();
      var needRotate = !!rotate && ((opt.orientation === 'landscape' && !landscape) ||
                                    (opt.orientation === 'portrait' && landscape));
      if (rotate) rotate.classList.toggle('sfs-on', needRotate);

      // want = 現在「應該」顯示遮罩嗎；show = 這一刻「實際」要不要顯示
      var want = false;
      if (!needRotate && !dismissed) {
        if (swipeMode) want = landscape && !barsHidden();      // 上滑只在橫向有效
        else if (strategy === 'api') want = !fsElement();
      }
      var show;
      if (!want) {
        clearTimeout(showTimer); showTimer = null;
        show = false;                                          // 隱藏：立刻
      } else if (overlayOn() || immediate) {
        clearTimeout(showTimer); showTimer = null;
        show = true;
      } else {
        if (!showTimer) {                                      // 等一下再確認，避開 Safari 動畫中的過渡值
          showTimer = setTimeout(function () { showTimer = null; update('confirm'); }, opt.showDelay);
        }
        show = false;
      }
      setOverlay(show);

      var nowBlocking = show || needRotate;
      if (nowBlocking !== blocking) {
        blocking = nowBlocking;
        var cb = blocking ? opt.onPause : opt.onResume;
        if (typeof cb === 'function') cb();
      }
    }

    // ---------- 事件 ----------
    // 工具列收起／彈回時 iOS 會觸發 resize 與 scroll，兩個都要聽
    on(win, 'resize', update);
    on(win, 'scroll', update, { passive: true });
    on(win, 'orientationchange', function () {
      // 轉向當下讀到的尺寸常是舊的，等畫面穩定後再補檢查
      setTimeout(function () { update('rotate'); }, 300);
      setTimeout(function () { update('rotate'); }, 1000);
    });
    if (win.visualViewport) on(win.visualViewport, 'resize', update);
    on(doc, 'fullscreenchange', update);
    on(doc, 'webkitfullscreenchange', update);

    if (strategy === 'api') {
      on(overlay, 'click', function () {
        try {
          var p = requestFs.call(docEl);
          if (p && p.catch) p.catch(function () {});
        } catch (err) { /* 被瀏覽器拒絕就維持原狀 */ }
      });
    }

    if (swipeMode) {
      // 保險：玩家滑了好幾次工具列都沒收（瀏覽器不支援這招），就關掉遮罩讓他直接玩
      var touchY = 0;
      on(overlay, 'touchstart', function (e) { touchY = e.touches[0].clientY; }, { passive: true });
      on(overlay, 'touchend', function (e) {
        if (Math.abs(e.changedTouches[0].clientY - touchY) < 24) return;
        attempts++;
        setTimeout(function () {
          if (overlayOn() && attempts >= opt.maxAttempts) { dismissed = true; update(); }
        }, 800);
      }, { passive: true });

      overlay.style.height = minPageHeight + 'px';             // 一開始就讓頁面比直向螢幕長
    }

    update('init');

    instance = {
      strategy: strategy,                                      // 'swipe' | 'api' | 'none'
      isBlocking: function () { return blocking; },            // 遮罩或轉向提示是否擋在遊戲前面
      refresh: function () { update(); },
      dismiss: function () { dismissed = true; update(); },    // 手動關掉遮罩（重新整理前不再出現）
      destroy: function () {
        clearTimeout(showTimer);
        cleanups.forEach(function (fn) { fn(); });
        [overlay, probe, rotate, style].forEach(function (el) { if (el && el.parentNode) el.parentNode.removeChild(el); });
        docEl.classList.remove('sfs-locked');
        instance = null;
      }
    };
    return instance;
  }

  return { init: init };
});
