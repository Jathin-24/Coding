// Popup script for YouTube Ad Skipper & Tracker

document.addEventListener('DOMContentLoaded', function() {
  const adListElement = document.getElementById('adList');
  const totalAdsElement = document.getElementById('totalAds');
  const clearBtn = document.getElementById('clearBtn');
  const exportBtn = document.getElementById('exportBtn');

  // Load and display ads
  function loadAds() {
    chrome.storage.local.get(['ads'], function(result) {
      const ads = result.ads || [];
      
      // Update total count
      totalAdsElement.textContent = ads.length;

      // Display ads
      if (ads.length === 0) {
        adListElement.innerHTML = '<p class="no-ads">No ads tracked yet. Visit YouTube and the extension will automatically skip and track ads!</p>';
        return;
      }

      adListElement.innerHTML = '';
      
      ads.forEach((ad, index) => {
        const adItem = document.createElement('div');
        adItem.className = 'ad-item';
        
        const adContent = document.createElement('div');
        adContent.className = 'ad-content';
        
        // Format timestamp
        const date = new Date(ad.timestamp);
        const timeString = date.toLocaleString();
        
        // Create ad info HTML
        let adHTML = `
          <div class="ad-header">
            <span class="ad-number">#${index + 1}</span>
            <span class="ad-time">${timeString}</span>
          </div>
        `;
        
        if (ad.url) {
          adHTML += `
            <div class="ad-url">
              <a href="${ad.url}" target="_blank" rel="noopener noreferrer">
                ${ad.url}
              </a>
            </div>
          `;
        }
        
        if (ad.title) {
          adHTML += `<div class="ad-title">${ad.title}</div>`;
        }
        
        if (!ad.url && !ad.title) {
          adHTML += `<div class="ad-title">Ad (no details available)</div>`;
        }
        
        adContent.innerHTML = adHTML;
        adItem.appendChild(adContent);
        
        // Add delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '🗑️';
        deleteBtn.title = 'Delete this ad';
        deleteBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          deleteAd(index);
        });
        
        adItem.appendChild(deleteBtn);
        adListElement.appendChild(adItem);
      });
    });
  }

  // Delete a specific ad
  function deleteAd(index) {
    chrome.storage.local.get(['ads'], function(result) {
      const ads = result.ads || [];
      ads.splice(index, 1);
      chrome.storage.local.set({ ads: ads }, function() {
        loadAds();
      });
    });
  }

  // Clear all ads
  clearBtn.addEventListener('click', function() {
    if (confirm('Are you sure you want to clear all tracked ads?')) {
      chrome.storage.local.set({ ads: [] }, function() {
        loadAds();
      });
    }
  });

  // Export ads to JSON file
  exportBtn.addEventListener('click', function() {
    chrome.storage.local.get(['ads'], function(result) {
      const ads = result.ads || [];
      
      if (ads.length === 0) {
        alert('No ads to export!');
        return;
      }

      const dataStr = JSON.stringify(ads, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const downloadLink = document.createElement('a');
      downloadLink.href = url;
      downloadLink.download = `youtube-ads-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      
      URL.revokeObjectURL(url);
    });
  });

  // Initial load
  loadAds();

  // Refresh every 2 seconds when popup is open
  setInterval(loadAds, 2000);
});