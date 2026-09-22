/* =====================================================================
   Prométhée Promotion — UTM Builder
   Vanilla JS, aucune dépendance (hors QRCode, optionnel).
   ===================================================================== */
(function () {
  'use strict';

  var LS_EXTRAS = 'promethee.utm.extras.v1';
  var LS_REGISTRE = 'promethee.utm.registre.v1';
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'];

  var BASE = window.UTM_CONFIG;
  var extras = load(LS_EXTRAS, { landingPages: [], programmes: [] });
  var registre = load(LS_REGISTRE, []);
  var CFG = null;
  var lotRows = [];

  /* ---------------- Utilitaires ---------------- */
  function $(id) { return document.getElementById(id); }
  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (e) { toast('Sauvegarde impossible (stockage du navigateur indisponible).'); }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function slug(s) {
    return String(s || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/['’]/g, '-')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  // Identifiant court d'un programme : on coupe avant la ville / le département.
  // « Résidence Horizon — Nantes (44) » → « residence-horizon »
  function slugProgramme(label) {
    return slug(String(label || '').split(/[\u2014\u2013]|\s[-\u2022]\s|,|\(/)[0]);
  }
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function copy(text, label) {
    var done = function () { toast(label || 'Copié dans le presse-papier.'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else { fallbackCopy(text, done); }
  }
  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('Copie impossible — sélectionnez le texte manuellement.'); }
    document.body.removeChild(ta);
  }
  function downloadFile(name, content, mime) {
    var blob = new Blob(['﻿' + content], { type: (mime || 'text/csv') + ';charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 0);
  }
  function toCSV(headers, rows) {
    var cell = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    return [headers.map(cell).join(';')].concat(rows.map(function (r) { return r.map(cell).join(';'); })).join('\r\n');
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  function canalById(id) {
    for (var i = 0; i < CFG.canaux.length; i++) if (CFG.canaux[i].id === id) return CFG.canaux[i];
    return null;
  }
  function labelOf(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].label;
    return id;
  }

  /* ---------------- Configuration effective ---------------- */
  function rebuildConfig() {
    CFG = {
      version: BASE.version,
      societe: BASE.societe,
      familles: BASE.familles,
      canaux: BASE.canaux,
      objectifs: BASE.objectifs,
      programmes: BASE.programmes.concat(extras.programmes),
      landingPages: BASE.landingPages.concat(extras.landingPages)
    };
  }

  /* ---------------- Construction de l'URL ---------------- */
  function buildUrl(base, params) {
    var u;
    try { u = new URL(base); } catch (e) { return null; }
    UTM_KEYS.forEach(function (k) {
      var v = params[k];
      if (v) u.searchParams.set(k, v); else u.searchParams.delete(k);
    });
    return u.toString();
  }

  function checkBase(raw) {
    var out = [];
    if (!raw) { out.push({ t: 'err', m: 'Aucune URL de destination : choisissez une landing page.' }); return out; }
    var u;
    try { u = new URL(raw); } catch (e) {
      out.push({ t: 'err', m: 'URL invalide. Elle doit commencer par https:// et ne contenir aucun espace.' });
      return out;
    }
    if (u.protocol !== 'https:') out.push({ t: 'warn', m: 'URL en ' + u.protocol + ' : utilisez https:// (les redirections peuvent perdre les UTM).' });
    var hasUtm = false;
    u.searchParams.forEach(function (_, k) { if (k.indexOf('utm_') === 0) hasUtm = true; });
    if (hasUtm) out.push({ t: 'warn', m: 'Cette URL contient déjà des UTM : elles seront remplacées par celles du formulaire.' });
    return out;
  }

  function valuesLook(params) {
    var out = [];
    UTM_KEYS.forEach(function (k) {
      var v = params[k];
      if (!v) return;
      if (v !== slug(v) && k !== 'utm_campaign') out.push({ t: 'warn', m: k + ' « ' + v + ' » n\'est pas normalisé — attendu : « ' + slug(v) + ' ».' });
      if (k === 'utm_campaign' && !/^[a-z0-9_-]+$/.test(v)) out.push({ t: 'warn', m: 'utm_campaign contient des caractères non autorisés (minuscules, chiffres, - et _ uniquement).' });
    });
    return out;
  }

  /* ---------------- Remplissage des listes ---------------- */
  function fillSelect(sel, items, opts) {
    opts = opts || {};
    sel.innerHTML = '';
    if (opts.placeholder) sel.appendChild(new Option(opts.placeholder, ''));
    items.forEach(function (it) { sel.appendChild(new Option(it.label, it.id)); });
    if (opts.custom) sel.appendChild(new Option('— URL personnalisée —', '__custom'));
  }

  function fillCanalSelect(sel) {
    sel.innerHTML = '';
    sel.appendChild(new Option('— Choisir un canal —', ''));
    CFG.familles.forEach(function (f) {
      var g = document.createElement('optgroup');
      g.label = f.label;
      CFG.canaux.filter(function (c) { return c.famille === f.id; }).forEach(function (c) {
        g.appendChild(new Option(c.label, c.id));
      });
      sel.appendChild(g);
    });
  }

  function populateAll() {
    ['g', 'l'].forEach(function (p) {
      fillSelect($(p + '-page'), CFG.landingPages, { placeholder: '— Choisir une page —', custom: true });
      fillSelect($(p + '-programme'), CFG.programmes);
      fillSelect($(p + '-objectif'), CFG.objectifs);
    });
    fillCanalSelect($('g-canal'));
    fillSelect($('c-lp-prog'), CFG.programmes);
    renderLotCanaux();
    renderNomenclature();
    renderExtras();
  }

  /* ---------------- Lecture d'un panneau ---------------- */
  function baseUrlOf(p) {
    var v = $(p + '-page').value;
    if (v === '__custom') return $(p + '-url').value.trim();
    if (!v) return '';
    for (var i = 0; i < CFG.landingPages.length; i++) if (CFG.landingPages[i].id === v) return CFG.landingPages[i].url;
    return '';
  }

  function autoCampaign(p) {
    var mois = $(p + '-mois').value;                // AAAA-MM
    var prog = $(p + '-programme').value;
    var obj = $(p + '-objectif').value;
    if (!mois || !prog || !obj) return '';
    return mois + '_' + prog + '_' + obj;
  }

  function syncCampaign(p) {
    var field = $(p + '-campagne');
    var auto = autoCampaign(p);
    if (!field.dataset.touched) field.value = auto;
  }

  function onPageChange(p) {
    var custom = $(p + '-page').value === '__custom';
    $(p + '-url-wrap').style.display = custom ? 'block' : 'none';
    // pré-sélection du programme rattaché à la page
    var v = $(p + '-page').value;
    CFG.landingPages.forEach(function (lp) {
      if (lp.id === v && lp.programme) {
        var sel = $(p + '-programme');
        for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === lp.programme) sel.selectedIndex = i;
      }
    });
    syncCampaign(p);
  }

  /* ---------------- Onglet 1 : générateur ---------------- */
  function renderGen() {
    var canal = canalById($('g-canal').value);
    var base = baseUrlOf('g');
    var params = {
      utm_source: canal ? canal.source : '',
      utm_medium: canal ? canal.medium : '',
      utm_campaign: $('g-campagne').value.trim(),
      utm_content: slug($('g-content').value),
      utm_term: slug($('g-term').value),
      utm_id: $('g-id').value.trim()
    };

    var alerts = checkBase(base).concat(valuesLook(params));
    if (!canal) alerts.push({ t: 'err', m: 'Choisissez un canal : il détermine utm_source et utm_medium.' });
    if (!params.utm_campaign) alerts.push({ t: 'err', m: 'utm_campaign est obligatoire (mois + programme + objectif).' });
    if (canal && !params.utm_content) alerts.push({ t: 'warn', m: 'utm_content est vide : vous ne pourrez pas comparer les créations entre elles.' });
    if (canal && (canal.medium === 'cpc' || canal.medium === 'paid-social') && !params.utm_term) {
      alerts.push({ t: 'warn', m: 'Sur ce canal, utm_term permet de suivre le mot-clé ou l\'audience.' });
    }

    var url = base ? buildUrl(base, params) : null;
    var blocking = alerts.some(function (a) { return a.t === 'err'; });

    $('g-alerts').innerHTML = alerts.map(function (a) {
      return '<div class="alert ' + a.t + '">' + esc(a.m) + '</div>';
    }).join('') || (url ? '<div class="alert ok">Lien conforme au référentiel.</div>' : '');

    $('g-result').innerHTML = (url && !blocking) ? highlight(url) : '—';
    $('g-result').dataset.url = (url && !blocking) ? url : '';

    $('g-params').innerHTML = UTM_KEYS.filter(function (k) { return params[k]; })
      .map(function (k) { return '<tr><td>' + k + '</td><td>' + esc(params[k]) + '</td></tr>'; }).join('');

    $('g-check').innerHTML = canal ? canalInfo(canal) : 'Sélectionnez un canal.';

    // datalists
    fillDatalist($('g-content-list'), canal && canal.contenus);
    fillDatalist($('g-term-list'), canal && canal.termes);
  }

  function fillDatalist(el, values) {
    el.innerHTML = (values || []).map(function (v) { return '<option value="' + esc(v) + '">'; }).join('');
  }

  function canalInfo(c) {
    var fam = labelOf(CFG.familles, c.famille);
    return '<table class="params-table">' +
      '<tr><td>Famille</td><td>' + esc(fam) + ' <span class="pill ' + (c.paid ? 'paid">payant' : 'free">non payant') + '</span></td></tr>' +
      '<tr><td>utm_source</td><td>' + esc(c.source) + '</td></tr>' +
      '<tr><td>utm_medium</td><td>' + esc(c.medium) + '</td></tr>' +
      '<tr><td>Groupe GA4</td><td>' + esc(c.ga4) + '</td></tr>' +
      (c.note ? '<tr><td>À savoir</td><td style="font-family:inherit;font-weight:400">' + esc(c.note) + '</td></tr>' : '') +
      '</table>';
  }

  function highlight(url) {
    var i = url.indexOf('?');
    if (i < 0) return esc(url);
    var head = esc(url.slice(0, i));
    var qs = url.slice(i + 1).split('&').map(function (pair) {
      var eq = pair.indexOf('=');
      if (eq < 0) return esc(pair);
      return '<span class="k">' + esc(pair.slice(0, eq)) + '</span>=<span class="v">' + esc(pair.slice(eq + 1)) + '</span>';
    }).join('<span style="color:#64748b">&amp;</span>');
    return head + '<span style="color:#64748b">?</span>' + qs;
  }

  /* ---------------- Onglet 2 : lot ---------------- */
  function renderLotCanaux() {
    $('l-canaux').innerHTML = CFG.familles.map(function (f) {
      var list = CFG.canaux.filter(function (c) { return c.famille === f.id; });
      return '<details class="famille" data-famille="' + f.id + '">' +
        '<summary><span>' + esc(f.label) + ' <span class="desc">' + esc(f.desc) + '</span></span>' +
        '<span class="count-badge">' + list.length + '</span></summary>' +
        '<div class="canaux">' + list.map(function (c) {
          return '<label class="canal"><input type="checkbox" value="' + esc(c.id) + '">' +
            '<span>' + esc(c.label) + '<br><span class="pair">' + esc(c.source) + ' / ' + esc(c.medium) + '</span></span></label>';
        }).join('') + '</div></details>';
    }).join('');
    $('l-canaux').addEventListener('change', updateLotCount);
  }

  function selectedCanaux() {
    return Array.prototype.slice.call($('l-canaux').querySelectorAll('input:checked')).map(function (i) { return i.value; });
  }
  function updateLotCount() { $('l-count').textContent = selectedCanaux().length; }

  function generateLot() {
    var base = baseUrlOf('l');
    var campagne = $('l-campagne').value.trim();
    var errs = checkBase(base);
    if (!campagne) errs.push({ t: 'err', m: 'utm_campaign manquant.' });
    var ids = selectedCanaux();
    if (!ids.length) errs.push({ t: 'err', m: 'Aucun canal sélectionné.' });
    var blocking = errs.filter(function (e) { return e.t === 'err'; });
    if (blocking.length) { toast(blocking[0].m); return; }

    lotRows = ids.map(function (id) {
      var c = canalById(id);
      return { canal: c, content: (c.contenus && c.contenus[0]) || '', campagne: campagne, base: base };
    });
    renderLotTable();
  }

  function lotUrl(row) {
    return buildUrl(row.base, {
      utm_source: row.canal.source,
      utm_medium: row.canal.medium,
      utm_campaign: row.campagne,
      utm_content: slug(row.content),
      utm_term: ''
    });
  }

  function renderLotTable() {
    var t = $('l-table');
    if (!lotRows.length) { t.innerHTML = ''; $('l-empty').style.display = 'block'; return; }
    $('l-empty').style.display = 'none';
    t.innerHTML = '<thead><tr><th>Canal</th><th>source / medium</th><th>utm_content</th><th>Lien</th><th></th></tr></thead><tbody>' +
      lotRows.map(function (r, i) {
        var url = lotUrl(r);
        return '<tr><td>' + esc(r.canal.label) + '</td>' +
          '<td class="mono">' + esc(r.canal.source) + '<br>' + esc(r.canal.medium) + '</td>' +
          '<td><input type="text" data-row="' + i + '" value="' + esc(r.content) + '" style="min-width:150px;font-size:12px;padding:5px 7px"></td>' +
          '<td class="mono">' + esc(url) + '</td>' +
          '<td><button class="btn ghost sm" data-copy="' + i + '">Copier</button></td></tr>';
      }).join('') + '</tbody>';
  }

  /* ---------------- Registre ---------------- */
  function addToRegistre(entry) {
    registre.unshift(entry);
    save(LS_REGISTRE, registre);
    renderRegistre();
  }

  function registreRow(base, params, canal, p) {
    return {
      date: today(),
      page: $(p + '-page').selectedOptions[0] ? $(p + '-page').selectedOptions[0].textContent : '',
      programme: labelOf(CFG.programmes, $(p + '-programme').value),
      objectif: labelOf(CFG.objectifs, $(p + '-objectif').value),
      canal: canal.label,
      utm_source: params.utm_source,
      utm_medium: params.utm_medium,
      utm_campaign: params.utm_campaign,
      utm_content: params.utm_content || '',
      utm_term: params.utm_term || '',
      utm_id: params.utm_id || '',
      url: buildUrl(base, params)
    };
  }

  function renderRegistre() {
    var q = slug($('r-search').value);
    var rows = registre.filter(function (r) {
      return !q || slug(Object.keys(r).map(function (k) { return r[k]; }).join(' ')).indexOf(q) >= 0;
    });
    var t = $('r-table');
    if (!rows.length) { t.innerHTML = ''; $('r-empty').style.display = 'block'; $('r-empty').textContent = registre.length ? 'Aucun résultat.' : 'Aucun lien enregistré.'; return; }
    $('r-empty').style.display = 'none';
    t.innerHTML = '<thead><tr><th>Date</th><th>Programme</th><th>Canal</th><th>utm_campaign</th><th>content</th><th>Lien</th><th></th></tr></thead><tbody>' +
      rows.map(function (r) {
        var idx = registre.indexOf(r);
        return '<tr><td>' + esc(r.date) + '</td><td>' + esc(r.programme) + '</td><td>' + esc(r.canal) + '</td>' +
          '<td class="mono">' + esc(r.utm_campaign) + '</td><td class="mono">' + esc(r.utm_content) + '</td>' +
          '<td class="mono">' + esc(r.url) + '</td>' +
          '<td style="white-space:nowrap"><button class="btn ghost sm" data-rcopy="' + idx + '">Copier</button> ' +
          '<button class="btn ghost sm" data-rdel="' + idx + '">✕</button></td></tr>';
      }).join('') + '</tbody>';
  }

  var REG_HEADERS = ['Date', 'Landing page', 'Programme', 'Objectif', 'Canal', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'URL finale'];
  function registreCSV() {
    return toCSV(REG_HEADERS, registre.map(function (r) {
      return [r.date, r.page, r.programme, r.objectif, r.canal, r.utm_source, r.utm_medium, r.utm_campaign, r.utm_content, r.utm_term, r.utm_id, r.url];
    }));
  }

  /* ---------------- Décodeur ---------------- */
  function decode() {
    var raw = $('d-input').value.trim();
    var out = $('d-out');
    if (!raw) { out.innerHTML = '<p style="color:var(--muted);font-size:13px">En attente d\'une URL.</p>'; return; }
    var u;
    try { u = new URL(raw); } catch (e) {
      out.innerHTML = '<div class="alert err">URL illisible. Vérifiez qu\'elle commence bien par https://</div>';
      return;
    }
    var found = {};
    u.searchParams.forEach(function (v, k) { found[k] = v; });

    var alerts = [];
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) {
      if (!found[k]) alerts.push({ t: 'err', m: k + ' est absent : le lead remontera en « direct / non attribué ».' });
    });
    UTM_KEYS.forEach(function (k) {
      if (found[k] && k !== 'utm_campaign' && found[k] !== slug(found[k])) {
        alerts.push({ t: 'warn', m: k + ' n\'est pas normalisé (« ' + found[k] + ' » → « ' + slug(found[k]) + ' »).' });
      }
    });
    if (found.utm_campaign && !/^\d{4}-\d{2}_[a-z0-9-]+_[a-z0-9-]+$/.test(found.utm_campaign)) {
      alerts.push({ t: 'warn', m: 'utm_campaign ne suit pas la structure AAAA-MM_programme_objectif.' });
    }
    var known = CFG.canaux.filter(function (c) { return c.source === found.utm_source && c.medium === found.utm_medium; });
    if (found.utm_source && found.utm_medium && !known.length) {
      alerts.push({ t: 'warn', m: 'Le couple ' + found.utm_source + ' / ' + found.utm_medium + ' n\'existe pas dans le référentiel.' });
    }
    var clickIds = ['gclid', 'fbclid', 'msclkid', 'li_fat_id', 'ttclid', 'wbraid', 'gbraid'].filter(function (k) { return found[k]; });

    out.innerHTML =
      (alerts.map(function (a) { return '<div class="alert ' + a.t + '">' + esc(a.m) + '</div>'; }).join('') ||
        '<div class="alert ok">Lien conforme au référentiel.</div>') +
      '<table class="params-table">' +
      '<tr><td>Destination</td><td>' + esc(u.origin + u.pathname) + '</td></tr>' +
      UTM_KEYS.map(function (k) { return '<tr><td>' + k + '</td><td>' + (found[k] ? esc(found[k]) : '<span style="color:#b91c1c;font-weight:400">absent</span>') + '</td></tr>'; }).join('') +
      (known.length ? '<tr><td>Canal reconnu</td><td style="font-family:inherit;font-weight:400">' + esc(known[0].label) + ' — ' + esc(known[0].ga4) + '</td></tr>' : '') +
      (clickIds.length ? '<tr><td>Click IDs</td><td>' + esc(clickIds.join(', ')) + '</td></tr>' : '') +
      '</table>';
  }

  /* ---------------- Nomenclature ---------------- */
  function renderNomenclature() {
    $('n-count').textContent = CFG.canaux.length + ' canaux';
    filterNomenclature();
  }
  function filterNomenclature() {
    var q = slug($('n-search').value);
    var rows = CFG.canaux.filter(function (c) {
      return !q || slug([c.label, c.source, c.medium, c.famille, c.ga4].join(' ')).indexOf(q) >= 0;
    });
    $('n-table').innerHTML =
      '<thead><tr><th>Famille</th><th>Canal</th><th>utm_source</th><th>utm_medium</th><th>Groupe GA4</th><th>utm_content types</th></tr></thead><tbody>' +
      rows.map(function (c) {
        return '<tr><td>' + esc(labelOf(CFG.familles, c.famille)) + ' <span class="pill ' + (c.paid ? 'paid">€' : 'free">—') + '</span></td>' +
          '<td>' + esc(c.label) + '</td><td class="mono">' + esc(c.source) + '</td><td class="mono">' + esc(c.medium) + '</td>' +
          '<td>' + esc(c.ga4) + '</td><td class="mono">' + esc((c.contenus || []).join(', ')) + '</td></tr>';
      }).join('') + '</tbody>';
  }

  /* ---------------- Paramètres ---------------- */
  function renderExtras() {
    var html = '';
    if (extras.landingPages.length) {
      html += '<h3 style="font-size:13px;margin-bottom:8px">Landing pages</h3><ul style="margin-bottom:16px">' +
        extras.landingPages.map(function (lp, i) {
          return '<li style="margin-bottom:4px">' + esc(lp.label) + ' — <span class="pill ' + esc(lp.host) + '">' + esc(lp.host) + '</span> ' +
            '<code class="inline">' + esc(lp.url) + '</code> <button class="btn ghost sm" data-del-lp="' + i + '">✕</button></li>';
        }).join('') + '</ul>';
    }
    if (extras.programmes.length) {
      html += '<h3 style="font-size:13px;margin-bottom:8px">Programmes</h3><ul>' +
        extras.programmes.map(function (p, i) {
          return '<li style="margin-bottom:4px">' + esc(p.label) + ' — <code class="inline">' + esc(p.id) + '</code> ' +
            '<button class="btn ghost sm" data-del-pr="' + i + '">✕</button></li>';
        }).join('') + '</ul>';
    }
    $('c-list').innerHTML = html || '<p style="color:var(--muted);font-size:13px">Aucun ajout local.</p>';
  }

  /* ---------------- QR ---------------- */
  function showQR(url) {
    if (!url) { toast('Générez d\'abord un lien valide.'); return; }
    if (typeof QRCode === 'undefined') { toast('Bibliothèque QR non chargée (connexion requise au premier usage).'); return; }
    $('qr-url').textContent = url.length > 90 ? url.slice(0, 90) + '…' : url;
    QRCode.toCanvas($('qr-canvas'), url, { width: 260, margin: 2, color: { dark: '#0d2137', light: '#ffffff' } }, function (err) {
      if (err) { toast('QR impossible à générer.'); return; }
      $('qr-modal').classList.add('show');
    });
  }

  /* ---------------- Événements ---------------- */
  function bind() {
    // Onglets
    document.querySelectorAll('nav.tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('nav.tabs button').forEach(function (x) { x.classList.remove('active'); });
        document.querySelectorAll('.panel').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        $('panel-' + b.dataset.tab).classList.add('active');
      });
    });

    // Générateur
    ['g-page', 'g-url', 'g-mois', 'g-programme', 'g-objectif', 'g-campagne', 'g-canal', 'g-content', 'g-term', 'g-id']
      .forEach(function (id) {
        $(id).addEventListener('input', function () {
          if (id === 'g-campagne') $('g-campagne').dataset.touched = '1';
          if (id === 'g-page') onPageChange('g');
          if (['g-mois', 'g-programme', 'g-objectif'].indexOf(id) >= 0) syncCampaign('g');
          renderGen();
        });
        $(id).addEventListener('change', function () {
          if (id === 'g-page') onPageChange('g');
          if (['g-mois', 'g-programme', 'g-objectif'].indexOf(id) >= 0) syncCampaign('g');
          renderGen();
        });
      });

    $('g-copy').addEventListener('click', function () {
      var u = $('g-result').dataset.url;
      if (!u) { toast('Complétez le formulaire : le lien n\'est pas valide.'); return; }
      copy(u, 'Lien copié.');
    });
    $('g-open').addEventListener('click', function () {
      var u = $('g-result').dataset.url;
      if (u) window.open(u, '_blank', 'noopener');
    });
    $('g-qr').addEventListener('click', function () { showQR($('g-result').dataset.url); });
    $('g-save').addEventListener('click', function () {
      var u = $('g-result').dataset.url, canal = canalById($('g-canal').value);
      if (!u || !canal) { toast('Lien incomplet : rien à enregistrer.'); return; }
      addToRegistre(registreRow(baseUrlOf('g'), {
        utm_source: canal.source, utm_medium: canal.medium,
        utm_campaign: $('g-campagne').value.trim(),
        utm_content: slug($('g-content').value), utm_term: slug($('g-term').value), utm_id: $('g-id').value.trim()
      }, canal, 'g'));
      toast('Enregistré au registre.');
    });

    // Lot
    ['l-page', 'l-url', 'l-mois', 'l-programme', 'l-objectif', 'l-campagne'].forEach(function (id) {
      $(id).addEventListener('change', function () {
        if (id === 'l-page') onPageChange('l');
        if (['l-mois', 'l-programme', 'l-objectif'].indexOf(id) >= 0) syncCampaign('l');
      });
      $(id).addEventListener('input', function () {
        if (id === 'l-campagne') $('l-campagne').dataset.touched = '1';
        if (['l-mois', 'l-programme', 'l-objectif'].indexOf(id) >= 0) syncCampaign('l');
      });
    });
    document.querySelectorAll('[data-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var fam = b.dataset.preset;
        $('l-canaux').querySelectorAll('details').forEach(function (d) {
          var match = d.dataset.famille === fam;
          if (fam !== 'none' && match) d.open = true;
          d.querySelectorAll('input').forEach(function (i) { i.checked = fam === 'none' ? false : (match ? true : i.checked); });
        });
        updateLotCount();
      });
    });
    $('l-gen').addEventListener('click', generateLot);
    $('l-table').addEventListener('input', function (e) {
      var i = e.target.dataset.row;
      if (i === undefined) return;
      lotRows[i].content = e.target.value;
      var cell = e.target.closest('tr').children[3];
      cell.textContent = lotUrl(lotRows[i]);
    });
    $('l-table').addEventListener('click', function (e) {
      var i = e.target.dataset.copy;
      if (i !== undefined) copy(lotUrl(lotRows[i]), 'Lien copié.');
    });
    $('l-copy-all').addEventListener('click', function () {
      if (!lotRows.length) { toast('Aucun lien à copier.'); return; }
      copy(lotRows.map(function (r) { return r.canal.label + '\t' + lotUrl(r); }).join('\n'), lotRows.length + ' liens copiés.');
    });
    $('l-csv').addEventListener('click', function () {
      if (!lotRows.length) { toast('Aucun lien à exporter.'); return; }
      downloadFile('utm-' + ($('l-campagne').value || 'campagne') + '.csv',
        toCSV(['Canal', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'URL finale'],
          lotRows.map(function (r) { return [r.canal.label, r.canal.source, r.canal.medium, r.campagne, slug(r.content), lotUrl(r)]; })));
    });
    $('l-save-all').addEventListener('click', function () {
      if (!lotRows.length) { toast('Aucun lien à enregistrer.'); return; }
      lotRows.forEach(function (r) {
        registre.unshift(registreRow(r.base, {
          utm_source: r.canal.source, utm_medium: r.canal.medium,
          utm_campaign: r.campagne, utm_content: slug(r.content), utm_term: '', utm_id: ''
        }, r.canal, 'l'));
      });
      save(LS_REGISTRE, registre); renderRegistre();
      toast(lotRows.length + ' liens enregistrés.');
    });

    // Registre
    $('r-search').addEventListener('input', renderRegistre);
    $('r-csv').addEventListener('click', function () {
      if (!registre.length) { toast('Registre vide.'); return; }
      downloadFile('registre-utm-' + today() + '.csv', registreCSV());
    });
    $('r-clear').addEventListener('click', function () {
      if (!registre.length) return;
      if (!confirm('Vider le registre (' + registre.length + ' liens) ? Pensez à exporter le CSV avant.')) return;
      registre = []; save(LS_REGISTRE, registre); renderRegistre();
    });
    $('r-table').addEventListener('click', function (e) {
      if (e.target.dataset.rcopy !== undefined) copy(registre[e.target.dataset.rcopy].url, 'Lien copié.');
      if (e.target.dataset.rdel !== undefined) {
        registre.splice(e.target.dataset.rdel, 1); save(LS_REGISTRE, registre); renderRegistre();
      }
    });

    // Décodeur
    $('d-go').addEventListener('click', decode);
    $('d-input').addEventListener('input', decode);

    // Nomenclature
    $('n-search').addEventListener('input', filterNomenclature);
    $('n-csv').addEventListener('click', function () {
      downloadFile('referentiel-utm-promethee.csv',
        toCSV(['Famille', 'Canal', 'Payant', 'utm_source', 'utm_medium', 'Groupe GA4', 'utm_content suggérés', 'Note'],
          CFG.canaux.map(function (c) {
            return [labelOf(CFG.familles, c.famille), c.label, c.paid ? 'oui' : 'non', c.source, c.medium, c.ga4, (c.contenus || []).join(' | '), c.note || ''];
          })));
    });

    // Paramètres
    $('c-pr-label').addEventListener('input', function () {
      if (!$('c-pr-id').dataset.touched) $('c-pr-id').value = slugProgramme($('c-pr-label').value);
    });
    $('c-pr-id').addEventListener('input', function () { $('c-pr-id').dataset.touched = '1'; });
    $('c-pr-add').addEventListener('click', function () {
      var label = $('c-pr-label').value.trim(), id = slug($('c-pr-id').value);
      if (!label || !id) { toast('Nom et identifiant requis.'); return; }
      if (CFG.programmes.some(function (p) { return p.id === id; })) { toast('Ce programme existe déjà.'); return; }
      extras.programmes.push({ id: id, label: label });
      save(LS_EXTRAS, extras); rebuildConfig(); populateAll();
      $('c-pr-label').value = ''; $('c-pr-id').value = ''; delete $('c-pr-id').dataset.touched;
      toast('Programme ajouté.');
    });
    $('c-lp-add').addEventListener('click', function () {
      var label = $('c-lp-label').value.trim(), url = $('c-lp-url').value.trim();
      if (!label || !url) { toast('Libellé et URL requis.'); return; }
      if (checkBase(url).some(function (a) { return a.t === 'err'; })) { toast('URL invalide.'); return; }
      extras.landingPages.push({
        id: 'lp-' + slug(label), label: label, url: url,
        host: $('c-lp-host').value, programme: $('c-lp-prog').value
      });
      save(LS_EXTRAS, extras); rebuildConfig(); populateAll();
      $('c-lp-label').value = ''; $('c-lp-url').value = '';
      toast('Landing page ajoutée.');
    });
    $('c-list').addEventListener('click', function (e) {
      if (e.target.dataset.delLp !== undefined) extras.landingPages.splice(e.target.dataset.delLp, 1);
      else if (e.target.dataset.delPr !== undefined) extras.programmes.splice(e.target.dataset.delPr, 1);
      else return;
      save(LS_EXTRAS, extras); rebuildConfig(); populateAll();
    });
    $('c-export').addEventListener('click', function () {
      downloadFile('utm-ajouts-locaux.json', JSON.stringify(extras, null, 2), 'application/json');
    });
    $('c-reset').addEventListener('click', function () {
      if (!confirm('Supprimer tous les ajouts locaux ?')) return;
      extras = { landingPages: [], programmes: [] };
      save(LS_EXTRAS, extras); rebuildConfig(); populateAll();
    });

    // QR
    $('qr-close').addEventListener('click', function () { $('qr-modal').classList.remove('show'); });
    $('qr-modal').addEventListener('click', function (e) { if (e.target === $('qr-modal')) $('qr-modal').classList.remove('show'); });
    $('qr-dl').addEventListener('click', function () {
      var a = document.createElement('a');
      a.href = $('qr-canvas').toDataURL('image/png');
      a.download = 'qr-utm.png'; a.click();
    });
  }

  /* ---------------- Démarrage ---------------- */
  function init() {
    if (!BASE) { document.body.innerHTML = '<p style="padding:40px">Référentiel introuvable : vérifiez assets/taxonomy.js.</p>'; return; }
    rebuildConfig();
    $('societe').textContent = CFG.societe;
    $('version').textContent = CFG.version;
    var mois = new Date().toISOString().slice(0, 7);
    $('g-mois').value = mois; $('l-mois').value = mois;
    populateAll();
    bind();
    syncCampaign('g'); syncCampaign('l');
    renderGen(); renderRegistre(); updateLotCount();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
