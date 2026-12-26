/* Google AdSense Auto ads bootstrap.
   Set the publisher ID and cmpReady=true only after installing Google's
   certified Funding Choices/CMP snippet on every page. Enable bottom anchor
   formats in the AdSense Auto ads account settings. */
(() => {
  const config = window.SCORCHED_OWL_ADSENSE;
  if (!config || !/^ca-pub-\d+$/.test(config.publisherId || '') || config.cmpReady !== true) return;
  if (window.__scorchedOwlAdsLoaded) return;
  window.__scorchedOwlAdsLoaded = true;
  const ads = document.createElement('script');
  ads.async = true;
  ads.crossOrigin = 'anonymous';
  ads.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(config.publisherId);
  document.head.appendChild(ads);
})();
