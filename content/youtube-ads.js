(() => {
  const SKIP_SELECTORS = [
    '.ytp-skip-ad-button',
    '.ytp-ad-skip-button',
    '.ytp-ad-skip-button-modern'
  ];

  let enabled = false;
  let playerObserver = null;
  let observedPlayer = null;
  let wasMutedBeforeAd = null;

  function restoreMuteState() {
    if (wasMutedBeforeAd === null) return;
    const video = document.querySelector('video.html5-main-video');
    if (video) {
      video.muted = wasMutedBeforeAd;
    }
    wasMutedBeforeAd = null;
  }

  function handleAdPlayback() {
    if (!enabled) return;

    const player = observedPlayer || document.querySelector('.html5-video-player');
    const video = document.querySelector('video.html5-main-video');
    if (!player || !video) return;

    const isAdShowing =
      player.classList.contains('ad-showing') ||
      player.classList.contains('ad-interrupting');

    if (isAdShowing) {
      if (wasMutedBeforeAd === null) {
        wasMutedBeforeAd = video.muted;
      }
      video.muted = true;

      if (Number.isFinite(video.duration) && video.duration > 0) {
        video.currentTime = video.duration;
      }

      for (const selector of SKIP_SELECTORS) {
        const skipBtn = player.querySelector(selector);
        if (skipBtn) {
          skipBtn.click();
          break;
        }
      }
    } else {
      restoreMuteState();
    }
  }

  function attachPlayerObserver() {
    if (!enabled) return;
    const player = document.querySelector('.html5-video-player');
    if (!player) return;
    if (observedPlayer === player && playerObserver) return;

    stopObserver();
    observedPlayer = player;

    let scheduled = false;
    playerObserver = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        handleAdPlayback();
      });
    });

    playerObserver.observe(player, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    });
    handleAdPlayback();
  }

  function stopObserver() {
    if (playerObserver) {
      playerObserver.disconnect();
      playerObserver = null;
    }
    observedPlayer = null;
    restoreMuteState();
  }

  async function syncEnabledState() {
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'GET_STATE',
        hostname: location.hostname
      });
      enabled = Boolean(
        response?.ok &&
        response.shields?.ads_ruleset &&
        !response.allowlisted
      );
      document.documentElement.classList.toggle('safeguard-yt-ads', enabled);
      if (enabled) {
        attachPlayerObserver();
      } else {
        stopObserver();
      }
    } catch {
      enabled = false;
      document.documentElement.classList.remove('safeguard-yt-ads');
      stopObserver();
    }
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes.shields || changes.allowlistUpdatedAt)) {
      syncEnabledState();
    }
  });

  window.addEventListener('yt-navigate-finish', () => {
    if (enabled) attachPlayerObserver();
  });

  syncEnabledState();
})();
