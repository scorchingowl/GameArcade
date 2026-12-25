/* ScorchedOwl Games: GA4 runs only after explicit analytics consent. */
(() => {
  const MEASUREMENT_ID = 'G-XY6VMD1K3Y';
  const STORAGE_KEY = 'scorchedowl-analytics-consent';
  const readChoice = () => { try { return localStorage.getItem(STORAGE_KEY); } catch (_) { return null; } };
  let choice = readChoice();
  const style = document.createElement('style');
  style.textContent = `.owl-cookie-banner{position:fixed;z-index:10000;left:14px;right:14px;bottom:14px;width:min(620px,calc(100% - 28px));margin:auto;padding:16px;border:1px solid #80512f;border-radius:16px;background:linear-gradient(145deg,#2a1b12f7,#130d0af7);box-shadow:0 14px 48px #000b;color:#fff4e8;font:14px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;backdrop-filter:blur(14px)}.owl-cookie-banner[hidden]{display:none}.owl-cookie-banner p{margin:0 0 12px;color:#d9c1aa}.owl-cookie-banner strong{display:block;margin-bottom:4px;color:#ffd09a;font-size:15px}.owl-cookie-actions{display:flex;gap:8px;flex-wrap:wrap}.owl-cookie-actions button{flex:1 1 130px;min-height:42px;padding:9px 13px;border:1px solid #80512f;border-radius:10px;background:#24170f;color:#fff4e8;font:700 13px system-ui;cursor:pointer}.owl-cookie-actions button[data-choice="accepted"]{border:0;background:linear-gradient(135deg,#ffb45f,#e46b35);color:#241309}.owl-cookie-settings{display:inline-block;margin-top:9px;padding:0;border:0;background:none;color:#d9a875;text-decoration:underline;font:12px system-ui;cursor:pointer}.owl-cookie-banner button:focus-visible,.owl-cookie-settings:focus-visible{outline:3px solid #ffc27e;outline-offset:3px}@media(max-width:420px){.owl-cookie-banner{left:8px;right:8px;bottom:8px;width:calc(100% - 16px);padding:13px}.owl-cookie-actions button{flex-basis:100%}}`;
  document.head.appendChild(style);
  const banner = document.createElement('section');
  banner.className = 'owl-cookie-banner';
  banner.setAttribute('aria-label', 'Analytics cookie preferences');
  banner.setAttribute('aria-live', 'polite');
  banner.hidden = true;
  banner.innerHTML = '<strong>Help improve ScorchedOwl Games</strong><p>Allow anonymous analytics to help us understand which pages and games are visited. Analytics is optional and will not run unless you agree.</p><div class="owl-cookie-actions"><button type="button" data-choice="accepted">Allow analytics</button><button type="button" data-choice="rejected">Reject analytics</button></div>';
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
  settings.textContent = 'Cookie settings';
  settings.addEventListener('click', () => { banner.hidden = false; banner.querySelector('[data-choice="rejected"]').focus(); });
  const footer = document.querySelector('footer,.footer');
  (footer || document.body).appendChild(settings);
  if (choice === 'accepted') startAnalytics();
  else if (choice !== 'rejected') banner.hidden = false;
})();
