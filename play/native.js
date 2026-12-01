// Runs before the game. In the iOS app, WebView localStorage can be purged by the system under
// storage pressure, so saves are mirrored to on-device Preferences (UserDefaults) and restored
// into localStorage before game.js boots. In a plain browser this just loads the game.
(async () => {
  const cap = window.Capacitor;
  const P = cap && cap.isNativePlatform && cap.isNativePlatform() ? cap.Plugins && cap.Plugins.Preferences : null;
  if (P) {
    try {
      const { keys } = await P.keys();
      for (const key of keys) {
        const { value } = await P.get({ key });
        if (value != null) localStorage.setItem(key, value);
      }
    } catch (e) { /* first launch or no saves */ }
    const set = Storage.prototype.setItem, remove = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) {
      set.call(this, k, v);
      if (this === window.localStorage) P.set({ key: k, value: String(v) }).catch(() => {});
    };
    Storage.prototype.removeItem = function (k) {
      remove.call(this, k);
      if (this === window.localStorage) P.remove({ key: k }).catch(() => {});
    };
  }
  const s = document.createElement('script');
  s.src = 'game.js';
  s.onload = () => {
    const sb = cap && cap.Plugins && cap.Plugins.SplashScreen;
    if (sb && sb.hide) sb.hide().catch(() => {});
    // Don't open the keyboard by itself on launch; the player taps the field if they want to rename.
    if (matchMedia('(pointer:coarse)').matches && document.activeElement && document.activeElement.blur) document.activeElement.blur();
  };
  document.body.appendChild(s);
})();
