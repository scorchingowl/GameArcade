/* ScorchedOwl Games: GA4 runs only after explicit analytics consent. */
(() => {
  const MEASUREMENT_ID = 'G-XY6VMD1K3Y';
  const STORAGE_KEY = 'scorchedowl-analytics-consent';
  const readChoice = () => { try { return localStorage.getItem(STORAGE_KEY); } catch (_) { return null; } };
  let choice = readChoice();
  const style = document.createElement('style');
  style.textContent = `.owl-cookie-banner{position:fixed;z-index:10000;right:14px;bottom:14px;left:auto;width:min(410px,calc(100% - 28px));margin:0;padding:12px 14px;border:1px solid #76502e;border-radius:13px;background:#1b120df2;box-shadow:0 8px 28px #0008;color:#fff4e8;font:13px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;backdrop-filter:blur(10px)}.owl-cookie-banner[hidden]{display:none}.owl-cookie-banner strong{display:block;margin:0 0 3px;color:#ffd09a;font-size:13px}.owl-cookie-banner p{margin:0 0 9px;color:#d9c1aa;font-size:12px}.owl-cookie-actions{display:flex;gap:8px}.owl-cookie-actions button{flex:1 1 0;min-height:36px;padding:7px 12px;border:1px solid #956039;border-radius:9px;background:#24170f;color:#fff4e8;font:700 12px system-ui;cursor:pointer}.owl-cookie-actions button[data-choice="accepted"]{background:#e99a51;color:#241309;border-color:#e99a51}.owl-cookie-settings{display:inline-block;margin-top:9px;padding:0;border:0;background:none;color:#d9a875;text-decoration:underline;font:12px system-ui;cursor:pointer}.owl-cookie-banner button:focus-visible,.owl-cookie-settings:focus-visible{outline:3px solid #ffc27e;outline-offset:3px}@media(max-width:480px){.owl-cookie-banner{right:8px;bottom:8px;width:calc(100% - 16px);padding:10px 12px}.owl-cookie-actions button{min-height:36px}}@media(prefers-reduced-motion:reduce){.owl-cookie-banner{backdrop-filter:none}}`;
  document.head.appendChild(style);
  const banner = document.createElement('section');
  banner.className = 'owl-cookie-banner';
  banner.setAttribute('aria-label', 'Analytics preferences');
  banner.setAttribute('aria-live', 'polite');
  banner.hidden = true;
  banner.innerHTML = '<strong>Help improve ScorchedOwl?</strong><p>Optional Google Analytics helps us see which games are popular. It stays off unless you accept.</p><div class="owl-cookie-actions"><button type="button" data-choice="accepted">Accept</button><button type="button" data-choice="rejected">Reject</button></div>';
  document.body.appendChild(banner);
  function startAnalytics() {
    if (window.__scorchedOwlAnalyticsStarted) return;
    window.__scorchedOwlAnalyticsStarted = true;
    window.dataLayer = window.dataLayer || [];
    function gtag(){ window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('consent', 'default', {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',functionality_storage:'granted',security_storage:'granted'});
    gtag('consent', 'update', {analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js', new Date());
    gtag('config', MEASUREMENT_ID, {anonymize_ip:true});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
    document.head.appendChild(script);
  }
  function saveChoice(next) {
    choice = next;
    try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {}
    banner.hidden = true;
    if (next === 'accepted') startAnalytics();
  }
  banner.addEventListener('click', event => {
    const button = event.target.closest('button[data-choice]');
    if (button) saveChoice(button.dataset.choice);
  });
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'owl-cookie-settings';
  settings.textContent = 'Privacy & analytics settings';
  settings.addEventListener('click', () => { banner.hidden = false; banner.querySelector('[data-choice="rejected"]').focus(); });
  const footer = document.querySelector('footer,.footer');
  (footer || document.body).appendChild(settings);
  if (choice === 'accepted') startAnalytics();
  else if (choice !== 'rejected') banner.hidden = false;
})();
