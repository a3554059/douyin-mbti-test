// 浏览器预览兜底版 douyin-interact-bridge-sdk（SDK 3.0 契约）
// 说明：在抖音小站 CLI 执行 check / pack 时，CLI 会自动用官方运行时 SDK 替换本文件。
(function (global) {
  if (global.dy && typeof global.dy.onLifecycleChange === 'function') return;

  var ARCHIVE_KEY = 'dy_mbti_local_archive_v1';
  var lifecycleListeners = [];
  var safeAreaListeners = [];
  var currentScene = (function () {
    try {
      var params = new URLSearchParams(global.location ? global.location.search : '');
      return params.get('scene') === 'detail' ? 'detail' : 'feed';
    } catch (_) {
      return 'feed';
    }
  })();
  var isVisible = !(typeof document !== 'undefined' && document.hidden);

  function buildSafeAreaSnapshot() {
    var w = Math.max(1, global.innerWidth || 390);
    var h = Math.max(1, global.innerHeight || 844);
    if (currentScene === 'detail') {
      return {
        safeArea: { left: 16, top: Math.round(h * 0.08), right: w - 16, bottom: h - Math.round(h * 0.05) },
        avoidAreas: [
          { left: w - 44, top: Math.round(h * 0.12), right: w, bottom: Math.round(h * 0.88) }
        ]
      };
    }
    return {
      safeArea: { left: 16, top: Math.round(h * 0.09), right: w - 16, bottom: h - Math.round(h * 0.16) },
      avoidAreas: [
        { left: w - 76, top: Math.round(h * 0.44), right: w, bottom: h - Math.round(h * 0.16) }
      ]
    };
  }

  function emitLifecycle(type, extra) {
    var payload = { type: type, visible: isVisible, scene: currentScene };
    if (extra) {
      for (var k in extra) payload[k] = extra[k];
    }
    lifecycleListeners.slice().forEach(function (fn) {
      try { fn(payload); } catch (err) { console.error(err); }
    });
  }

  function emitSafeArea() {
    var snap = buildSafeAreaSnapshot();
    safeAreaListeners.slice().forEach(function (fn) {
      try { fn(snap); } catch (err) { console.error(err); }
    });
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', function () {
      isVisible = !document.hidden;
      emitLifecycle(isVisible ? 'show' : 'hide', isVisible ? { showOptions: {} } : null);
    });
  }

  if (typeof global.addEventListener === 'function') {
    global.addEventListener('resize', emitSafeArea);
  }

  global.dy = {
    deferFeedReady: function () {
      var done = false;
      return function () {
        if (done) return;
        done = true;
      };
    },
    onLifecycleChange: function (fn) {
      if (typeof fn !== 'function') return;
      if (lifecycleListeners.indexOf(fn) === -1) lifecycleListeners.push(fn);
      fn({ type: 'init', visible: isVisible, scene: currentScene });
    },
    offLifecycleChange: function (fn) {
      var idx = lifecycleListeners.indexOf(fn);
      if (idx !== -1) lifecycleListeners.splice(idx, 1);
    },
    watchSafeArea: function (fn) {
      if (typeof fn !== 'function') return { supportsChanges: true, unsubscribe: function () {} };
      if (safeAreaListeners.indexOf(fn) === -1) safeAreaListeners.push(fn);
      fn(buildSafeAreaSnapshot());
      return {
        supportsChanges: true,
        unsubscribe: function () {
          var idx = safeAreaListeners.indexOf(fn);
          if (idx !== -1) safeAreaListeners.splice(idx, 1);
        }
      };
    },
    refreshSafeArea: function () {
      return buildSafeAreaSnapshot();
    },
    enterDetail: function () {
      if (currentScene === 'detail') return;
      currentScene = 'detail';
      emitLifecycle('scene');
      emitSafeArea();
    },
    vibrateShort: function (opts) {
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(12);
        }
        if (opts && typeof opts.success === 'function') opts.success({});
      } catch (e) {
        if (opts && typeof opts.fail === 'function') opts.fail({ errMsg: String(e) });
      }
      if (opts && typeof opts.complete === 'function') opts.complete();
    },
    loadArchive: function () {
      try {
        var raw = global.localStorage ? global.localStorage.getItem(ARCHIVE_KEY) : null;
        if (raw === null) return Promise.resolve({ ok: true, exist: false, data: '' });
        return Promise.resolve({ ok: true, exist: true, data: raw });
      } catch (e) {
        return Promise.resolve({ ok: false, exist: false, code: 'LOCAL_STORAGE_UNAVAILABLE' });
      }
    },
    saveArchive: function (text) {
      try {
        if (global.localStorage) {
          global.localStorage.setItem(ARCHIVE_KEY, String(text));
          return Promise.resolve({ ok: true });
        }
        return Promise.resolve({ ok: false, code: 'LOCAL_STORAGE_UNAVAILABLE' });
      } catch (e) {
        return Promise.resolve({ ok: false, code: 'LOCAL_STORAGE_ERROR' });
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
