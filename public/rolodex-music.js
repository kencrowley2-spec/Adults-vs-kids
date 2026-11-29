// Start the lobby soundtrack independently of game downloads and cartridge rendering.
(() => {
  const lobby = document.getElementById('arcade-lobby');
  const music = document.getElementById('rolodex-music');
  const button = lobby.querySelector('.rd-music');
  let enabled = true;
  let needsGesture = false;

  function canPlay() {
    return enabled && music.isConnected && !lobby.hidden && !document.hidden && !document.querySelector('dialog[open]');
  }

  function updateLabel() {
    button.textContent = !music.paused ? 'Pause Music' : needsGesture ? 'Tap for Music' : 'Play Music';
  }

  function syncPlayback() {
    if (!canPlay()) {
      music.pause();
    } else if (music.paused) {
      music.play().catch(error => {
        if (error.name === 'NotAllowedError' && music.paused && canPlay()) {
          needsGesture = true;
          updateLabel();
        }
      });
    }
  }

  music.addEventListener('play', () => {
    needsGesture = false;
    updateLabel();
  });
  music.addEventListener('pause', updateLabel);
  button.addEventListener('click', () => {
    enabled = music.paused;
    needsGesture = false;
    syncPlayback();
    updateLabel();
  });

  function onInteraction(event) {
    if (music.paused && !button.contains(event.target)) syncPlayback();
  }
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) {
    document.addEventListener(type, onInteraction, {capture:true, passive:true});
  }

  const observer = new MutationObserver(syncPlayback);
  observer.observe(lobby, {attributes:true, attributeFilter:['hidden']});
  observer.observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});
  document.addEventListener('visibilitychange', syncPlayback);
  window.addEventListener('pagehide', () => music.pause());
  window.addEventListener('pageshow', syncPlayback);
  updateLabel();
  syncPlayback();
})();
