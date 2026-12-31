/* The existing How About That! GA4 website stream. */
(() => {
  const measurementId = 'G-QY7TVDB6FK';
  const production = window.location.hostname === 'howaboutthat.in';
  const debug = !production && (location.hostname === '127.0.0.1' || location.hostname === 'localhost' || new URLSearchParams(location.search).get('analytics_test') === '1');
  const storageKey = 'hat-analytics-consent-v1';
  const page = document.querySelector('link[rel="canonical"]');
  if (!page || (!production && !debug)) return;

  const canonical = new URL(page.href);
  const locationUrl = new URL(canonical.href);
  const campaign = new URLSearchParams(location.search);
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id']) {
    const value = campaign.get(key);
    if (value && /^[a-zA-Z0-9_.-]{1,80}$/.test(value)) locationUrl.searchParams.set(key, value);
  }
  let referrer = '';
  let sourcePage = canonical.pathname;
  try {
    const ref = new URL(document.referrer);
    if (ref.protocol === 'https:' || ref.protocol === 'http:') {
      referrer = ref.origin + '/';
      if (ref.origin === location.origin) {
        referrer = ref.origin + ref.pathname;
        sourcePage = ref.pathname;
      }
    }
  } catch { /* Direct visit. */ }

  const fields = {
    view_case_study: ['project_slug', 'sector', 'service'],
    select_service: ['service_name', 'source_section'],
    filter_work: ['filter_type', 'filter_value'],
    click_brief_cta: ['source_section'],
    brief_start: [],
    brief_step_complete: ['step_number'],
    brief_error: ['error_category'],
    generate_lead: ['contact_method'],
    click_email: [],
    click_directions: [],
  };
  const sectors = {
    adani: 'Fintech', amp: 'Sports and entertainment', belcash: 'Fintech', blinkx: 'Fintech',
    'chaya-chyll': 'Food and beverage', cherrypickers: 'Food and beverage', docveda: 'Healthtech',
    furrcrew: 'PetTech', gfi: 'Impact', 'godrej-design-lab': 'Impact', 'hdfc-securities': 'Fintech',
    ici: 'Impact', khoj: 'Fashion', kula: 'Impact', 'lakme-fashion-week': 'Fashion',
    'local-soda': 'Food and beverage', 'pl-capital': 'Fintech', raiddr: 'Real estate',
    salwan: 'Education', sandowitch: 'Food and beverage', sharekhan: 'Fintech', sloka: 'Jewellery',
    solvecube: 'Recruitment technology', ubreathe: 'Cleantech', 'vista-auto': 'Automotive',
    'wanna-chaat': 'Food and beverage',
  };
  let consent = null;
  try { consent = localStorage.getItem(storageKey); } catch { /* Continue without persistence. */ }
  let started = false;
  let pageTracked = false;
  window.dataLayer = window.dataLayer || [];
  const gtag = function () {
    window.dataLayer.push(arguments);
    if (debug && arguments[0] === 'event') console.info('HAT analytics test', arguments[1], JSON.stringify(arguments[2]));
  };
  const denied = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
  gtag('consent', 'default', denied);

  function track(event, params = {}) {
    if (consent !== 'granted' || !Object.hasOwn(fields, event)) return;
    const data = { source_page: event === 'brief_start' ? sourcePage : canonical.pathname };
    for (const field of fields[event]) {
      const value = params[field];
      // Only fixed UI taxonomy or a validated step number may reach Analytics.
      if (typeof value === 'string' && /^[a-zA-Z0-9 /&_.-]{1,90}$/.test(value)) data[field] = value;
      if (field === 'step_number' && Number.isInteger(value) && value >= 1 && value <= 5) data[field] = value;
    }
    gtag('event', event, data);
  }

  function start() {
    if (!started) {
      started = true;
      window['ga-disable-' + measurementId] = false;
      gtag('consent', 'update', { ...denied, analytics_storage: 'granted' });
      gtag('js', new Date());
      gtag('config', measurementId, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: locationUrl.href,
        page_referrer: referrer,
        page_title: document.title,
      });
      if (production) {
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
        document.head.append(script);
      }
    } else {
      window['ga-disable-' + measurementId] = false;
      gtag('consent', 'update', { ...denied, analytics_storage: 'granted' });
    }
    if (!pageTracked) {
      pageTracked = true;
      gtag('event', 'page_view', { page_location: locationUrl.href, page_referrer: referrer, page_title: document.title });
      const project = document.body.dataset.project;
      if (project && Object.hasOwn(sectors, project)) {
        track('view_case_study', { project_slug: project, sector: sectors[project] });
      }
    }
  }

  function saveConsent(value) {
    consent = value;
    try { localStorage.setItem(storageKey, value); } catch { /* Browser storage disabled. */ }
    if (value === 'granted') {
      start();
    } else if (started) {
      window['ga-disable-' + measurementId] = true;
      gtag('consent', 'update', denied);
      for (const name of document.cookie.split(';').map(cookie => cookie.split('=')[0].trim())) {
        if (/^_ga(?:_|$)/.test(name)) {
          document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
          document.cookie = `${name}=; Max-Age=0; path=/; domain=.howaboutthat.in; SameSite=Lax`;
        }
      }
    }
  }

  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = '/analytics.css?v=brief-and-filters';

  const choices = document.createElement('aside');
  choices.className = 'hat-analytics-consent';
  choices.setAttribute('aria-label', 'Analytics preferences');
  choices.hidden = true;
  choices.innerHTML = `<p>We use optional analytics to understand how our website is used. <a href="/privacy">Privacy</a></p><div class="hat-analytics-actions"><button type="button" data-choice="denied">Essentials only</button><button type="button" data-choice="granted">Allow analytics</button></div>`;
  const reel = document.querySelector('.opening .reel');
  const brief = document.querySelector('#hatscreenprint .hat-form');
  if (brief) {
    // Keep optional consent clear of the form controls and mobile keyboard.
    choices.classList.add('consent-after-brief');
    brief.after(choices);
  } else if (reel) {
    choices.classList.add('consent-after-reel');
    reel.after(choices);
  } else {
    document.body.append(choices);
  }
  const openChoices = () => { choices.hidden = false; choices.querySelector('button').focus(); };
  choices.addEventListener('click', event => {
    const button = event.target.closest('button[data-choice]');
    if (!button) return;
    saveConsent(button.dataset.choice);
    choices.hidden = true;
    if (lastPreferenceControl) lastPreferenceControl.focus({ preventScroll: true });
  });
  let lastPreferenceControl = null;
  for (const link of document.querySelectorAll('[data-analytics-preferences]')) {
    link.addEventListener('click', event => {
      event.preventDefault();
      lastPreferenceControl = link;
      openChoices();
    });
  }
  if (consent === 'granted') start();
  else if (consent !== 'denied') {
    // Do not paint the unstyled banner in the document flow before it is fixed.
    const reveal = () => { choices.hidden = consent === 'granted' || consent === 'denied'; };
    stylesheet.onload = stylesheet.onerror = reveal;
  }
  document.head.append(stylesheet);
  window.HATAnalytics = { track, openPreferences: openChoices };

  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const filter = event.target.closest('[data-filter-group][data-filter]');
    if (filter) {
      track('filter_work', { filter_type: filter.dataset.filterGroup, filter_value: filter.dataset.filter });
      return;
    }
    const service = event.target.closest('.services-stacked__trigger, [data-analytics-service]');
    if (service) {
      track('select_service', { service_name: service.dataset.analyticsService || service.querySelector('.services-stacked__word')?.textContent.trim(), source_section: 'services' });
      return;
    }
    const link = event.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (href.startsWith('mailto:')) track('click_email');
    else if (/^https:\/\/www\.google\.com\/maps\//.test(href)) track('click_directions');
    else if (new URL(link.href).pathname === '/share-a-brief' && canonical.pathname !== '/share-a-brief') {
      const parent = link.closest('section[id], header, footer, nav');
      track('click_brief_cta', { source_section: parent?.id || parent?.tagName.toLowerCase() || 'page' });
    }
  }, { capture: true });
})();
