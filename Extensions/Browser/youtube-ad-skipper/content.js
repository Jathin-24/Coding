// YouTube Ad Skipper & Tracker
// This script runs on YouTube pages to detect and skip ads

(function() {
  'use strict';

  // Configuration
  const CHECK_INTERVAL = 500; // Check for ads every 500ms
  let adCheckInterval = null;
  let lastAdUrl = null;

  // Function to extract ad information
  function getAdInfo() {
    const adInfo = {
      url: null,
      title: null,
      timestamp: new Date().toISOString()
    };

    // Try to get ad URL from various sources
    // Method 1: Check for ad link in the video info panel
    const adLink = document.querySelector('.ytp-ad-visit-advertiser-button, .ytp-ad-button-link');
    if (adLink) {
      adInfo.url = adLink.href;
    }

    // Method 2: Check for ad text
    const adText = document.querySelector('.ytp-ad-text');
    if (adText && !adInfo.url) {
      adInfo.title = adText.textContent;
    }

    // Method 3: Check video info
    const adModule = document.querySelector('.ytp-ad-player-overlay');
    if (adModule) {
      const link = adModule.querySelector('a[href]');
      if (link) {
        adInfo.url = link.href;
      }
    }

    return adInfo;
  }

  // Function to save ad to storage
  function saveAd(adInfo) {
    if (!adInfo.url && !adInfo.title) return;

    // Prevent duplicate saves
    const adIdentifier = adInfo.url || adInfo.title;
    if (adIdentifier === lastAdUrl) return;
    lastAdUrl = adIdentifier;

    chrome.storage.local.get(['ads'], function(result) {
      const ads = result.ads || [];
      
      // Check if this ad already exists
      const exists = ads.some(ad => 
        (ad.url && ad.url === adInfo.url) || 
        (ad.title && ad.title === adInfo.title)
      );

      if (!exists) {
        ads.unshift(adInfo); // Add to beginning of array
        
        // Keep only last 100 ads
        if (ads.length > 100) {
          ads.pop();
        }

        chrome.storage.local.set({ ads: ads }, function() {
          console.log('Ad saved:', adInfo);
        });
      }
    });
  }

  // Function to check if an ad is playing
  function isAdPlaying() {
    // Multiple methods to detect ads
    const adIndicators = [
      document.querySelector('.ytp-ad-player-overlay'),
      document.querySelector('.ytp-ad-skip-button'),
      document.querySelector('.ytp-ad-text'),
      document.querySelector('.ad-showing'),
      document.querySelector('.video-ads')
    ];

    return adIndicators.some(indicator => indicator !== null);
  }

  // Function to skip the ad
  function skipAd() {
    const video = document.querySelector('video');
    
    if (!video) return false;

    // Method 1: Click skip button if available (multiple possible selectors)
    const skipButtonSelectors = [
      '.ytp-ad-skip-button',
      '.ytp-skip-ad-button',
      '.ytp-ad-skip-button-modern',
      '.ytp-ad-skip-button-container button',
      'button.ytp-ad-skip-button-modern'
    ];
    
    for (const selector of skipButtonSelectors) {
      const skipButton = document.querySelector(selector);
      if (skipButton && skipButton.offsetParent !== null) { // Check if visible
        skipButton.click();
        console.log('Ad skipped using skip button');
        return true;
      }
    }

    // Method 2: Fast forward to end of ad
    if (isAdPlaying()) {
      const adInfo = getAdInfo();
      saveAd(adInfo);
      
      // Set playback rate to maximum and skip to end
      // Check if duration is valid before setting currentTime
      if (video.duration && isFinite(video.duration) && video.duration > 0) {
        video.playbackRate = 16;
        video.currentTime = video.duration - 0.1; // Set to near end to avoid issues
        console.log('Ad fast-forwarded');
      } else {
        // If duration is not available, just mute and speed up
        video.muted = true;
        video.playbackRate = 16;
        console.log('Ad accelerated (duration not available)');
      }
      return true;
    }

    return false;
  }

  // Main ad detection and skip function
  function checkAndSkipAds() {
    const video = document.querySelector('video');
    
    if (isAdPlaying()) {
      skipAd();
    } else {
      // Reset last ad URL when no ad is playing
      lastAdUrl = null;
      
      // Reset playback rate and unmute when no ad is playing
      if (video) {
        if (video.playbackRate > 1) {
          video.playbackRate = 1;
        }
        // Restore unmuted state for regular videos
        // (you may want to track user's mute preference separately)
      }
    }
  }

  // Start monitoring for ads
  function startMonitoring() {
    if (adCheckInterval) {
      clearInterval(adCheckInterval);
    }
    
    adCheckInterval = setInterval(checkAndSkipAds, CHECK_INTERVAL);
    console.log('YouTube Ad Skipper active');
  }

  // Stop monitoring
  function stopMonitoring() {
    if (adCheckInterval) {
      clearInterval(adCheckInterval);
      adCheckInterval = null;
    }
  }

  // Initialize when page loads
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startMonitoring);
  } else {
    startMonitoring();
  }

  // Also monitor for navigation (YouTube is a SPA)
  let lastUrl = location.href;
  new MutationObserver(() => {
    const currentUrl = location.href;
    if (currentUrl !== lastUrl) {
      lastUrl = currentUrl;
      startMonitoring();
    }
  }).observe(document, { subtree: true, childList: true });

})();