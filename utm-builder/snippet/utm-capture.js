/*!
 * Prométhée Promotion — utm-capture.js (v1.0)
 * Capte les UTM + click IDs, les conserve 90 jours (premier & dernier contact)
 * et remplit automatiquement les champs cachés des formulaires → CRM.
 *
 * Installation :
 *   <script src="/utm-capture.js" defer></script>
 * Compatible HTML statique, Next.js (Vercel) et applications React (Lovable).
 * Aucune dépendance. Ne collecte aucune donnée personnelle.
 */
(function (window, document) {
  'use strict';

  var CONFIG = {
    storageKey: 'promethee_attribution',
    cookieName: 'promethee_attribution',
    ttlDays: 90,
    // Domaines considérés comme "internes" : un passage depuis ces domaines
    // ne doit pas écraser l'attribution existante.
    internalHosts: [location.hostname],
    utmKeys: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'],
    clickIds: ['gclid', 'wbraid', 'gbraid', 'fbclid', 'msclkid', 'li_fat_id', 'ttclid', 'twclid', 'epik'],
    debug: false
  };

  function log() { if (CONFIG.debug && window.console) console.log.apply(console, ['[utm-capture]'].concat([].slice.call(arguments))); }

  /* ---------- Stockage résilient (localStorage + cookie de secours) ---------- */
  function readStore() {
    var raw = null;
    try { raw = window.localStorage.getItem(CONFIG.storageKey); } catch (e) { /* mode privé */ }
    if (!raw) {
      var m = document.cookie.match(new RegExp('(?:^|; )' + CONFIG.cookieName + '=([^;]*)'));
      if (m) { try { raw = decodeURIComponent(m[1]); } catch (e) { raw = null; } }
    }
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function writeStore(data) {
    var raw = JSON.stringify(data);
    try { window.localStorage.setItem(CONFIG.storageKey, raw); } catch (e) { /* quota / mode privé */ }
    try {
      var exp = new Date(Date.now() + CONFIG.ttlDays * 864e5).toUTCString();
      var domain = rootDomain();
      document.cookie = CONFIG.cookieName + '=' + encodeURIComponent(raw) +
        ';expires=' + exp + ';path=/;SameSite=Lax' +
        (domain ? ';domain=.' + domain : '') +
        (location.protocol === 'https:' ? ';Secure' : '');
    } catch (e) { /* ignore */ }
  }

  // Renvoie le domaine racine pour partager le cookie entre sous-domaines.
  function rootDomain() {
    var h = location.hostname;
    if (/^\d+\.\d+\.\d+\.\d+$/.test(h) || h.indexOf('.') < 0) return null;
    var parts = h.split('.');
    if (parts.length < 3) return parts.join('.');
    // gère les suffixes composés courants (.co.uk, .com.br…)
    var last2 = parts.slice(-2).join('.');
    if (/^(co|com|org|gov|net|ac)\.[a-z]{2}$/.test(last2)) return parts.slice(-3).join('.');
    return last2;
  }

  /* ---------- Lecture de l'URL ---------- */
  function currentParams() {
    var qs = new URLSearchParams(location.search);
    var out = {}, has = false;
    CONFIG.utmKeys.concat(CONFIG.clickIds).forEach(function (k) {
      var v = qs.get(k);
      if (v) { out[k] = v.slice(0, 200); has = true; }
    });
    return has ? out : null;
  }

  function referrerInfo() {
    var r = document.referrer || '';
    if (!r) return '';
    try {
      var host = new URL(r).hostname;
      if (CONFIG.internalHosts.indexOf(host) >= 0) return '';
      return r.slice(0, 300);
    } catch (e) { return ''; }
  }

  /* ---------- Attribution ---------- */
  function capture() {
    var stored = readStore() || {};
    var fresh = currentParams();
    var ref = referrerInfo();
    var now = new Date().toISOString();

    // Premier contact : figé à vie (dans la limite du TTL).
    if (!stored.first_touch_at) {
      stored.first_touch_at = now;
      stored.first_landing_page = location.origin + location.pathname;
      stored.first_referrer = ref;
      CONFIG.utmKeys.forEach(function (k) {
        stored['first_' + k] = fresh && fresh[k] ? fresh[k] : (k === 'utm_source' ? inferSource(ref) : '');
      });
    }

    // Dernier contact : mis à jour uniquement sur une nouvelle campagne
    // ou une arrivée depuis un site externe (on ne casse pas la session).
    if (fresh || (ref && !stored.last_touch_at)) {
      stored.last_touch_at = now;
      stored.landing_page = location.origin + location.pathname;
      stored.referrer = ref;
      CONFIG.utmKeys.forEach(function (k) { stored[k] = fresh && fresh[k] ? fresh[k] : ''; });
      if (!stored.utm_source) stored.utm_source = inferSource(ref);
      if (!stored.utm_medium && stored.utm_source) stored.utm_medium = ref ? 'referral' : '(none)';
      CONFIG.clickIds.forEach(function (k) { if (fresh && fresh[k]) stored[k] = fresh[k]; });
    }

    if (!stored.last_touch_at) {          // visite directe, jamais taguée
      stored.last_touch_at = now;
      stored.landing_page = location.origin + location.pathname;
      stored.utm_source = stored.utm_source || 'direct';
      stored.utm_medium = stored.utm_medium || '(none)';
    }

    writeStore(stored);
    log('attribution', stored);
    return stored;
  }

  // Devine une source lisible quand aucune UTM n'est présente (trafic organique).
  function inferSource(ref) {
    if (!ref) return 'direct';
    var host;
    try { host = new URL(ref).hostname.replace(/^www\./, ''); } catch (e) { return 'direct'; }
    var map = {
      'google.com': 'google', 'google.fr': 'google', 'bing.com': 'bing', 'duckduckgo.com': 'duckduckgo',
      'l.facebook.com': 'facebook', 'facebook.com': 'facebook', 'instagram.com': 'instagram',
      'lnkd.in': 'linkedin', 'linkedin.com': 'linkedin', 'youtube.com': 'youtube', 't.co': 'twitter',
      'seloger.com': 'seloger', 'bienici.com': 'bienici', 'logic-immo.com': 'logic-immo'
    };
    return map[host] || host;
  }

  /* ---------- Remplissage des formulaires ---------- */
  var FIELDS = CONFIG.utmKeys
    .concat(CONFIG.utmKeys.map(function (k) { return 'first_' + k; }))
    .concat(CONFIG.clickIds)
    .concat(['landing_page', 'referrer', 'first_landing_page', 'first_referrer', 'first_touch_at', 'last_touch_at']);

  function fill(root) {
    var data = readStore() || {};
    var scope = root && root.querySelectorAll ? root : document;
    var filled = 0;
    FIELDS.forEach(function (name) {
      var value = data[name];
      if (value === undefined || value === null || value === '') return;
      var inputs = scope.querySelectorAll('[name="' + name + '"], [data-utm="' + name + '"]');
      for (var i = 0; i < inputs.length; i++) {
        var el = inputs[i];
        if (el.value === value) continue;
        el.value = value;
        // React / Vue : déclencher l'événement natif pour synchroniser l'état.
        try {
          var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value');
          if (setter && setter.set && el.tagName === 'INPUT') setter.set.call(el, value);
        } catch (e) { /* ignore */ }
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        filled++;
      }
    });
    if (filled) log('champs remplis :', filled);
    return filled;
  }

  /* ---------- API publique ---------- */
  var api = {
    get: function () { return readStore() || {}; },
    fill: fill,
    // Ajoute l'attribution à une URL (ex. lien vers un tunnel externe).
    decorate: function (url) {
      var data = readStore() || {}, u;
      try { u = new URL(url, location.href); } catch (e) { return url; }
      CONFIG.utmKeys.forEach(function (k) { if (data[k]) u.searchParams.set(k, data[k]); });
      return u.toString();
    },
    // Objet prêt à être envoyé à une API / un webhook CRM.
    payload: function () {
      var d = readStore() || {}, out = {};
      FIELDS.forEach(function (k) { if (d[k]) out[k] = d[k]; });
      return out;
    },
    reset: function () {
      try { window.localStorage.removeItem(CONFIG.storageKey); } catch (e) { /* ignore */ }
      document.cookie = CONFIG.cookieName + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
    },
    config: CONFIG
  };
  window.PrometheeUTM = api;

  /* ---------- Démarrage ---------- */
  function start() {
    capture();
    fill(document);

    // Formulaires ajoutés après coup (React/Lovable, popins, HubSpot…).
    if (window.MutationObserver) {
      var pending = null;
      new MutationObserver(function () {
        clearTimeout(pending);
        pending = setTimeout(function () { fill(document); }, 150);
      }).observe(document.documentElement, { childList: true, subtree: true });
    }

    // Dernier filet : on remplit juste avant l'envoi.
    document.addEventListener('submit', function (e) { fill(e.target); }, true);

    // Navigation SPA (Lovable / Next.js) : recapturer si l'URL change.
    ['pushState', 'replaceState'].forEach(function (m) {
      var orig = history[m];
      if (typeof orig !== 'function') return;
      history[m] = function () {
        var r = orig.apply(this, arguments);
        setTimeout(function () { capture(); fill(document); }, 0);
        return r;
      };
    });
    window.addEventListener('popstate', function () { capture(); fill(document); });

    // Formulaires embarqués HubSpot.
    window.addEventListener('message', function (e) {
      if (e.data && e.data.type === 'hsFormCallback' && e.data.eventName === 'onFormReady') {
        setTimeout(function () { fill(document); }, 100);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window, document);
