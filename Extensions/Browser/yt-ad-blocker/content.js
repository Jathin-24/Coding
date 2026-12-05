// content.js
(function () {
  // Utility: safely find and click skip buttons
  function clickSkip() {
    const skipSelectors = [
      '.ytp-ad-skip-button',
      '.ytp-ad-skip-button-modern',
      '.videoAdUiSkipButton'
    ];
    for (const s of skipSelectors) {
      const btn = document.querySelector(s);
      if (btn) {
        btn.click();
        return true;
      }
    }
    return false;
  }

  // Utility: remove ad UI modules and overlays
  function removeAdElements(root = document) {
    const selectors = [
      '#player-ads',
      '.ytd-display-ad-renderer',
      '.ytp-ad-module',
      '.ytp-ad-image-overlay',
      '.ytp-ad-text-overlay',
      '.ytp-ad-player-overlay',
      'ytd-promoted-video-renderer',
      'ytd-promoted-sparkles-web-renderer',
      'ytd-ad-slot-renderer',
      'ytd-companion-slot-renderer',
      'ytd-action-companion-ad-renderer',
      'ytd-statement-banner-renderer',
      'ytd-in-feed-ad-layout-renderer'
    ];

    selectors.forEach(sel => {
      root.querySelectorAll(sel).forEach(el => {
        el.style.display = 'none';
        el.remove();
      });
    });

    // Hide "Sponsored" labels in feed
    root.querySelectorAll('ytd-badge-supported-renderer').forEach(el => {
      if (el.textContent?.toLowerCase().includes('sponsored')) {
        el.closest('ytd-grid-video-renderer, ytd-rich-item-renderer, ytd-video-renderer')?.remove();
      }
    });
  }

  // Attempt to keep the player ad-free by forcing non-ad states
  function neutralizeAdPlayback() {
    const video = document.querySelector('video');
    if (!video) return;

    const adShowing =
      document.querySelector('.ad-showing') ||
      document.querySelector('.ytp-ad-player-overlay') ||
      document.querySelector('.ytp-ad-module');

    if (adShowing) {
      // Fast-forward or mute during ad and try to end it
      video.muted = true;
      try {
        // Jump near the end if duration is short (common for pre-rolls)
        if (video.duration && video.duration < 60 && video.currentTime < video.duration - 0.1) {
          video.currentTime = Math.max(video.duration - 0.05, 0);
        }
      } catch (_) {}
      clickSkip();
    } else {
      // Ensure normal playback resumes
      if (video.muted && !document.querySelector('.ytp-mute-button[aria-pressed="true"]')) {
        video.muted = false;
      }
    }
  }

  // Observe SPA navigations (YouTube uses polymer/router)
  function observePage() {
    const observer = new MutationObserver(mutations => {
      for (const m of mutations) {
        if (m.type === 'childList' || m.type === 'attributes') {
          removeAdElements(document);
          clickSkip();
          neutralizeAdPlayback();
        }
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true
    });
  }

  // Run frequently but lightly
  const interval = setInterval(() => {
    removeAdElements(document);
    clickSkip();
    neutralizeAdPlayback();
  }, 800);

  // Handle Shorts and different players
  function handleShorts() {
    const shortsSelectors = [
      'ytd-reel-video-renderer',
      'ytd-reel-shelf-renderer',
      '#shorts-container'
    ];
    shortsSelectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(root => {
        removeAdElements(root);
      });
    });
  }

  // Hook into navigation changes
  function hookNavigation() {
    const pushState = history.pushState;
    history.pushState = function () {
      const ret = pushState.apply(this, arguments);
      setTimeout(() => {
        removeAdElements(document);
        handleShorts();
        clickSkip();
        neutralizeAdPlayback();
      }, 50);
      return ret;
    };

    window.addEventListener('popstate', () => {
      setTimeout(() => {
        removeAdElements(document);
        handleShorts();
        clickSkip();
        neutralizeAdPlayback();
      }, 50);
    });
  }

  // Init
  document.addEventListener('DOMContentLoaded', () => {
    observePage();
    handleShorts();
    removeAdElements(document);
    clickSkip();
    neutralizeAdPlayback();
    hookNavigation();
  });

  // Safety: cleanup if page unloads
  window.addEventListener('beforeunload', () => {
    clearInterval(interval);
  });
})();