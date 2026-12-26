/* ScorchedOwl Games privacy introduction and optional analytics consent.
   Advertising consent is handled separately by Google's certified CMP once ads are enabled. */
(() => {
  const MEASUREMENT_ID = 'G-XY6VMD1K3Y';
  const ANALYTICS_KEY = 'scorchedowl-analytics-consent';
  const INTRO_KEY = 'scorchedowl-privacy-intro-v1';
  const read = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };
  let analyticsChoice = read(ANALYTICS_KEY);
  let settingsMode = false;

  const style = document.createElement('style');
  style.textContent = `
    .owl-privacy-dialog{width:min(560px,calc(100% - 28px));max-width:560px;max-height:min(90dvh,760px);overflow:auto;margin:auto;padding:0;border:1px solid #93613b;border-radius:22px;background:linear-gradient(145deg,#2b1c12,#17100c);color:#fff4e8;box-shadow:0 24px 90px #000b;font:15px/1.55 system-ui,-apple-system,Segoe UI,sans-serif}
    .owl-privacy-dialog::backdrop{background:#080604d9;backdrop-filter:blur(7px)}
    .owl-privacy-inner{padding:clamp(22px,5vw,34px)}
    .owl-privacy-kicker{margin:0 0 9px;color:#ffbd78;font-size:10px;font-weight:900;letter-spacing:.2em;text-transform:uppercase}
    .owl-privacy-dialog h2{margin:0 0 12px;color:#fff0dc;font-size:clamp(25px,6vw,34px);line-height:1.12;letter-spacing:-.035em}
    .owl-privacy-dialog p{margin:0 0 14px;color:#d5bea8}
    .owl-privacy-dialog .owl-privacy-note{padding:13px 14px;border:1px solid #65452f;border-radius:13px;background:#120d09;color:#d9c3ae;font-size:13px}
    .owl-privacy-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:22px}
    .owl-privacy-actions button,.owl-privacy-next,.owl-privacy-close{min-height:46px;padding:10px 14px;border:1px solid #8b5c38;border-radius:12px;background:#24170f;color:#fff0dc;font:800 13px system-ui;cursor:pointer}
    .owl-privacy-actions [data-choice="accepted"],.owl-privacy-next{border-color:#e99a51;background:linear-gradient(135deg,#ffb45f,#e87942);color:#241309}
    .owl-privacy-next{width:100%;margin-top:20px}
    .owl-privacy-close{width:100%;margin-top:9px;background:transparent}
    .owl-privacy-dialog button:focus-visible,.owl-privacy-settings:focus-visible{outline:3px solid #ffc27e;outline-offset:3px}
    .owl-privacy-detail{margin-top:14px;border-top:1px solid #65452f;padding-top:12px}
    .owl-privacy-detail summary{color:#ffd09a;font-size:13px;font-weight:800;cursor:pointer}
    .owl-privacy-detail p{margin:9px 0 0;font-size:12px}
    .owl-privacy-status{margin:0 0 12px;color:#ffcf9c;font-size:12px;font-weight:700}
    .owl-privacy-settings{display:inline-block;margin:12px 0 0;padding:5px 0;border:0;background:none;color:#d9a875;text-decoration:underline;text-underline-offset:3px;font:12px system-ui;cursor:pointer}
    @media(max-width:420px){.owl-privacy-dialog{width:calc(100% - 20px);border-radius:18px}.owl-privacy-inner{padding:22px 19px}.owl-privacy-actions{grid-template-columns:1fr}.owl-privacy-actions button{min-height:48px}}
    @media(prefers-reduced-motion:reduce){.owl-privacy-dialog::backdrop{backdrop-filter:none}}
  `;
  document.head.appendChild(style);

  const dialog = document.createElement('dialog');
  dialog.className = 'owl-privacy-dialog';
  dialog.setAttribute('aria-labelledby', 'owl-privacy-title');
  dialog.innerHTML = `
    <div class="owl-privacy-inner">
      <section data-step="welcome">
        <p class="owl-privacy-kicker">ScorchedOwl Games · Your privacy</p>
        <h2 id="owl-privacy-title">Welcome to the games</h2>
        <p>ScorchedOwl Games is intended to be supported by unobtrusive advertising. Advertising is not active yet. If we introduce ads, a separate certified consent prompt will let you accept or reject advertising cookies and partners.</p>
        <p class="owl-privacy-note">You can reject advertising and still play. Your access to the games will never depend on accepting advertising.</p>
        <button class="owl-privacy-next" type="button" data-next>Continue to privacy choices</button>
      </section>
      <section data-step="choices" hidden>
        <p class="owl-privacy-kicker">Step 2 · Your choices</p>
        <h2 id="owl-privacy-title-choices">Choose about optional analytics</h2>
        <p>Analytics help us understand which games are used and whether the site is working well. They are optional and do not affect gameplay.</p>
        <p class="owl-privacy-status" data-current-choice></p>
        <div class="owl-privacy-note"><strong>Advertising</strong><br>When advertising is enabled, its separate certified consent prompt will explain the advertising cookies and partners and offer accept and reject choices. This screen does not give advertising consent.</div>
        <div class="owl-privacy-actions">
          <button type="button" data-choice="accepted">Allow analytics</button>
          <button type="button" data-choice="rejected">Reject analytics</button>
        </div>
        <details class="owl-privacy-detail">
          <summary>What is stored?</summary>
          <p>We save your analytics choice in this browser so we do not ask on every visit. If you allow analytics, Google Analytics 4 is loaded; if you reject, it is not loaded. This preference is stored in browser local storage, not an advertising cookie.</p>
          <p>Advertising consent will be managed separately by Google's certified consent platform if and when AdSense is activated. You can return here using the Privacy &amp; cookies link at the bottom of the site.</p>
        </details>
        <button class="owl-privacy-close" type="button" data-close hidden>Close without changing</button>
      </section>
    </div>
  `;
  document.body.appendChild(dialog);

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

  function stopAnalytics() {
    if (window.gtag) window.gtag('consent', 'update', {analytics_storage:'denied'});
  }

  function showStep(step) {
    dialog.querySelectorAll('[data-step]').forEach(section => { section.hidden = section.dataset.step !== step; });
    if (step === 'choices') {
      const status = dialog.querySelector('[data-current-choice]');
      status.textContent = analyticsChoice === 'accepted' ? 'Your current choice: analytics allowed.' : analyticsChoice === 'rejected' ? 'Your current choice: analytics rejected.' : 'No analytics choice has been saved yet.';
      dialog.querySelector('[data-close]').hidden = !settingsMode;
      dialog.querySelector('[data-choice="accepted"]').focus();
    } else {
      dialog.querySelector('[data-next]').focus();
    }
  }

  function openDialog(step, fromSettings) {
    settingsMode = Boolean(fromSettings);
    if (!dialog.open) dialog.showModal();
    showStep(step);
  }

  function saveChoice(next) {
    analyticsChoice = next;
    write(ANALYTICS_KEY, next);
    write(INTRO_KEY, 'complete');
    if (next === 'accepted') startAnalytics();
    else stopAnalytics();
    settingsMode = false;
    dialog.close();
  }

  dialog.addEventListener('click', event => {
    const next = event.target.closest('[data-next]');
    if (next) { showStep('choices'); return; }
    const choice = event.target.closest('button[data-choice]');
    if (choice) { saveChoice(choice.dataset.choice); return; }
    if (event.target.closest('[data-close]')) { settingsMode = false; dialog.close(); }
  });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (settingsMode && analyticsChoice) { settingsMode = false; dialog.close(); }
  });

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'owl-privacy-settings';
  settings.textContent = 'Privacy & cookies';
  settings.setAttribute('aria-haspopup', 'dialog');
  settings.addEventListener('click', () => openDialog('choices', true));
  const footer = document.querySelector('footer,.footer');
  (footer || document.body).appendChild(settings);

  if (analyticsChoice === 'accepted') startAnalytics();
  if (read(INTRO_KEY) !== 'complete') openDialog('welcome', false);
})();
