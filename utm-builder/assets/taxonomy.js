/* =====================================================================
   Prométhée Promotion — Référentiel UTM (source unique de vérité)
   ---------------------------------------------------------------------
   C'EST LE SEUL FICHIER QUE L'ÉQUIPE MARKETING A BESOIN DE MODIFIER.
   Ajoutez ici vos programmes, vos landing pages et vos canaux.
   Tout le builder se met à jour automatiquement.
   ===================================================================== */

window.UTM_CONFIG = {
  version: '1.0',
  societe: 'Prométhée Promotion',

  /* -------------------------------------------------------------------
     1. LANDING PAGES
     host : 'vercel' | 'lovable' | 'wordpress' | 'autre'
     ------------------------------------------------------------------- */
  landingPages: [
    { id: 'site-corporate',  label: 'Site corporate',                url: 'https://www.promethee-promotion.fr',                 host: 'autre',   programme: 'corporate' },
    { id: 'lp-villa-marceau',label: 'LP — Villa Marceau (Vercel)',   url: 'https://villa-marceau.vercel.app',                   host: 'vercel',  programme: 'villa-marceau' },
    { id: 'lp-jardins',      label: 'LP — Les Jardins de Clichy (Vercel)', url: 'https://jardins-de-clichy.vercel.app',         host: 'vercel',  programme: 'les-jardins-de-clichy' },
    { id: 'lp-cote-seine',   label: 'LP — Côté Seine (Lovable)',     url: 'https://cote-seine.lovable.app',                     host: 'lovable', programme: 'cote-seine' },
    { id: 'lp-investisseurs',label: 'LP — Investisseurs / LMNP (Lovable)', url: 'https://investir-promethee.lovable.app',       host: 'lovable', programme: 'corporate' }
  ],

  /* -------------------------------------------------------------------
     2. PROGRAMMES IMMOBILIERS  (brique n°2 de l'utm_campaign)
     ------------------------------------------------------------------- */
  programmes: [
    { id: 'corporate',            label: 'Corporate / multi-programmes' },
    { id: 'villa-marceau',        label: 'Villa Marceau — Clichy (92)' },
    { id: 'les-jardins-de-clichy',label: 'Les Jardins de Clichy (92)' },
    { id: 'cote-seine',           label: 'Côté Seine — Asnières (92)' },
    { id: 'carre-lumiere',        label: 'Carré Lumière — Lyon 7 (69)' }
  ],

  /* -------------------------------------------------------------------
     3. OBJECTIFS DE CAMPAGNE  (brique n°3 de l'utm_campaign)
     ------------------------------------------------------------------- */
  objectifs: [
    { id: 'notoriete',               label: 'Notoriété / branding' },
    { id: 'pre-commercialisation',   label: 'Pré-commercialisation' },
    { id: 'lancement',               label: 'Lancement commercial' },
    { id: 'lead-gen',                label: 'Génération de leads' },
    { id: 'portes-ouvertes',         label: 'Portes ouvertes' },
    { id: 'journee-investisseurs',   label: 'Journée investisseurs' },
    { id: 'webinar',                 label: 'Webinar / visio' },
    { id: 'salon',                   label: 'Salon / événement' },
    { id: 'retargeting',             label: 'Retargeting' },
    { id: 'nurturing',               label: 'Nurturing / séquence CRM' },
    { id: 'relance',                 label: 'Relance base froide' },
    { id: 'dernieres-opportunites',  label: 'Dernières opportunités / fin de stock' },
    { id: 'recrutement-partenaires', label: 'Recrutement prescripteurs' }
  ],

  /* -------------------------------------------------------------------
     4. CANAUX = LE MAPPING DES SOURCES DE TRAFIC
     Chaque canal fige un couple (utm_source / utm_medium) validé,
     pour que personne n'invente sa propre orthographe.

     famille : organique | paid | portails | email | partenaires | offline | presse
     paid    : true = trafic acheté
     ga4     : groupe de canaux par défaut dans GA4 (contrôle de cohérence)
     ------------------------------------------------------------------- */
  canaux: [

    /* ---------- ORGANIQUE : réseaux sociaux & owned media ---------- */
    { id: 'linkedin-organique', label: 'LinkedIn — page / post organique', famille: 'organique', paid: false,
      source: 'linkedin', medium: 'social', ga4: 'Organic Social',
      contenus: ['post-image', 'post-carrousel', 'post-video', 'lien-bio', 'article'] },

    { id: 'linkedin-perso', label: 'LinkedIn — profil collaborateur', famille: 'organique', paid: false,
      source: 'linkedin', medium: 'social', ga4: 'Organic Social',
      contenus: ['post-dirigeant', 'post-commercial', 'message-prive'],
      note: 'Renseignez le nom du collaborateur dans utm_content (ex. post-jdupont).' },

    { id: 'instagram-organique', label: 'Instagram — post / reel / story', famille: 'organique', paid: false,
      source: 'instagram', medium: 'social', ga4: 'Organic Social',
      contenus: ['lien-bio', 'story-swipe-up', 'reel', 'post-carrousel'] },

    { id: 'facebook-organique', label: 'Facebook — page / groupe', famille: 'organique', paid: false,
      source: 'facebook', medium: 'social', ga4: 'Organic Social',
      contenus: ['post-page', 'post-groupe-local', 'evenement'] },

    { id: 'youtube-organique', label: 'YouTube — chaîne / description', famille: 'organique', paid: false,
      source: 'youtube', medium: 'video', ga4: 'Organic Video',
      contenus: ['description-video', 'fiche-info', 'epingle-commentaire', 'short'] },

    { id: 'tiktok-organique', label: 'TikTok — compte de marque', famille: 'organique', paid: false,
      source: 'tiktok', medium: 'social', ga4: 'Organic Social',
      contenus: ['lien-bio', 'video-visite'] },

    { id: 'pinterest-organique', label: 'Pinterest — épingles', famille: 'organique', paid: false,
      source: 'pinterest', medium: 'social', ga4: 'Organic Social',
      contenus: ['epingle-plan', 'epingle-perspective'] },

    { id: 'whatsapp', label: 'WhatsApp — partage commercial', famille: 'organique', paid: false,
      source: 'whatsapp', medium: 'social', ga4: 'Organic Social',
      contenus: ['message-commercial', 'groupe-diffusion'] },

    { id: 'google-business', label: 'Google Business Profile (fiche bulle de vente)', famille: 'organique', paid: false,
      source: 'google-business-profile', medium: 'referral', ga4: 'Referral',
      contenus: ['lien-fiche', 'post-gbp', 'bouton-rdv'] },

    { id: 'site-corporate', label: 'Site corporate → landing page', famille: 'organique', paid: false,
      source: 'site-promethee', medium: 'referral', ga4: 'Referral',
      contenus: ['header', 'page-programme', 'footer', 'popin'] },

    { id: 'signature-mail', label: 'Signature e-mail collaborateurs', famille: 'organique', paid: false,
      source: 'signature-collaborateur', medium: 'email', ga4: 'Email',
      contenus: ['banniere-signature', 'lien-texte'] },

    /* ---------- PAID : search, social, vidéo, display ---------- */
    { id: 'google-ads-search', label: 'Google Ads — Search', famille: 'paid', paid: true,
      source: 'google', medium: 'cpc', ga4: 'Paid Search',
      contenus: ['annonce-rsa', 'extension-lien'],
      termes: ['appartement-neuf-{ville}', 'programme-neuf-{ville}', 'investissement-locatif-{ville}'],
      note: 'Utiliser le suffixe d\'URL finale + ValueTrack (voir README). Ne jamais désactiver l\'auto-tagging gclid.' },

    { id: 'google-ads-pmax', label: 'Google Ads — Performance Max', famille: 'paid', paid: true,
      source: 'google', medium: 'cpc', ga4: 'Paid Search',
      contenus: ['pmax-asset-group'] },

    { id: 'google-ads-display', label: 'Google Ads — Display / GDN', famille: 'paid', paid: true,
      source: 'google', medium: 'display', ga4: 'Display',
      contenus: ['banniere-300x250', 'banniere-728x90', 'responsive'] },

    { id: 'google-ads-youtube', label: 'YouTube Ads (Google Ads vidéo)', famille: 'paid', paid: true,
      source: 'youtube', medium: 'paid-video', ga4: 'Paid Video',
      contenus: ['instream-skippable', 'bumper-6s', 'in-feed', 'short-ads'] },

    { id: 'meta-ads-facebook', label: 'Meta Ads — Facebook', famille: 'paid', paid: true,
      source: 'facebook', medium: 'paid-social', ga4: 'Paid Social',
      contenus: ['image-unique', 'carrousel', 'video-15s', 'collection'],
      termes: ['audience-froide', 'lookalike-1', 'retargeting-visiteurs', 'interets-immobilier'] },

    { id: 'meta-ads-instagram', label: 'Meta Ads — Instagram', famille: 'paid', paid: true,
      source: 'instagram', medium: 'paid-social', ga4: 'Paid Social',
      contenus: ['story', 'reel', 'feed-carrousel'],
      termes: ['audience-froide', 'lookalike-1', 'retargeting-visiteurs'] },

    { id: 'linkedin-ads', label: 'LinkedIn Ads', famille: 'paid', paid: true,
      source: 'linkedin', medium: 'paid-social', ga4: 'Paid Social',
      contenus: ['single-image', 'carrousel', 'message-ad', 'lead-gen-form'],
      termes: ['cadres-sup', 'professions-liberales', 'abm-partenaires'] },

    { id: 'tiktok-ads', label: 'TikTok Ads', famille: 'paid', paid: true,
      source: 'tiktok', medium: 'paid-social', ga4: 'Paid Social',
      contenus: ['in-feed', 'spark-ads'] },

    { id: 'snapchat-ads', label: 'Snapchat Ads', famille: 'paid', paid: true,
      source: 'snapchat', medium: 'paid-social', ga4: 'Paid Social',
      contenus: ['single-video', 'story-ads'] },

    { id: 'pinterest-ads', label: 'Pinterest Ads', famille: 'paid', paid: true,
      source: 'pinterest', medium: 'paid-social', ga4: 'Paid Social',
      contenus: ['epingle-sponsorisee'] },

    { id: 'bing-ads', label: 'Microsoft Ads (Bing)', famille: 'paid', paid: true,
      source: 'bing', medium: 'cpc', ga4: 'Paid Search',
      contenus: ['annonce-texte'] },

    { id: 'waze-ads', label: 'Waze Ads (géolocalisé chantier)', famille: 'paid', paid: true,
      source: 'waze', medium: 'display', ga4: 'Display',
      contenus: ['pin-epingle', 'takeover'] },

    { id: 'programmatique', label: 'Display programmatique / DSP', famille: 'paid', paid: true,
      source: 'programmatique', medium: 'display', ga4: 'Display',
      contenus: ['banniere-habillage', 'native-ad'],
      note: 'Préciser la régie dans utm_content (ex. native-ad-teads).' },

    { id: 'influence-paid', label: 'Influence / partenariat rémunéré', famille: 'paid', paid: true,
      source: 'influence', medium: 'paid-social', ga4: 'Paid Social',
      contenus: ['story-influenceur', 'post-sponsorise'],
      note: 'Ajouter le nom du compte dans utm_content (ex. story-influenceur-marielyon).' },

    /* ---------- PORTAILS IMMOBILIERS ---------- */
    { id: 'seloger',        label: 'SeLoger / SeLoger Neuf', famille: 'portails', paid: true,
      source: 'seloger', medium: 'referral', ga4: 'Referral', contenus: ['annonce-programme', 'banniere-sponsorisee'] },
    { id: 'bienici',        label: "Bien'ici", famille: 'portails', paid: true,
      source: 'bienici', medium: 'referral', ga4: 'Referral', contenus: ['annonce-programme', 'mise-en-avant'] },
    { id: 'logic-immo',     label: 'Logic-Immo', famille: 'portails', paid: true,
      source: 'logic-immo', medium: 'referral', ga4: 'Referral', contenus: ['annonce-programme'] },
    { id: 'pap',            label: 'PAP', famille: 'portails', paid: true,
      source: 'pap', medium: 'referral', ga4: 'Referral', contenus: ['annonce-programme'] },
    { id: 'figaro-immo',    label: 'Propriétés Le Figaro', famille: 'portails', paid: true,
      source: 'figaro-immo', medium: 'referral', ga4: 'Referral', contenus: ['annonce-programme'] },
    { id: 'trouver-neuf',   label: 'Trouver-un-logement-neuf', famille: 'portails', paid: true,
      source: 'trouver-un-logement-neuf', medium: 'referral', ga4: 'Referral', contenus: ['fiche-programme'] },
    { id: 'immoneuf',       label: 'Immoneuf / Explorimmoneuf', famille: 'portails', paid: true,
      source: 'immoneuf', medium: 'referral', ga4: 'Referral', contenus: ['fiche-programme'] },

    /* ---------- EMAIL / CRM / SMS ---------- */
    { id: 'newsletter', label: 'Newsletter prospects', famille: 'email', paid: false,
      source: 'newsletter', medium: 'email', ga4: 'Email',
      contenus: ['header', 'bloc-programme', 'cta-principal', 'footer', 'ps'] },

    { id: 'crm-nurturing', label: 'Séquence CRM / nurturing', famille: 'email', paid: false,
      source: 'crm', medium: 'email', ga4: 'Email',
      contenus: ['email-1-bienvenue', 'email-2-programme', 'email-3-simulation', 'email-relance'] },

    { id: 'crm-invitation', label: 'Invitation événement (CRM)', famille: 'email', paid: false,
      source: 'crm', medium: 'email', ga4: 'Email',
      contenus: ['invitation', 'rappel-j-3', 'rappel-j-1', 'replay'] },

    { id: 'emailing-externe', label: 'Emailing base externe / louée', famille: 'email', paid: true,
      source: 'emailing-externe', medium: 'email', ga4: 'Email',
      contenus: ['envoi-1', 'envoi-2'],
      note: 'Préciser le routeur ou la base dans utm_content (ex. envoi-1-basecgp).' },

    { id: 'sms', label: 'SMS marketing', famille: 'email', paid: true,
      source: 'crm', medium: 'sms', ga4: 'Non assigné (créer un groupe personnalisé)',
      contenus: ['sms-invitation', 'sms-relance'] },

    /* ---------- PARTENAIRES / PRESCRIPTEURS ---------- */
    { id: 'cgp', label: 'CGP / conseiller en gestion de patrimoine', famille: 'partenaires', paid: false,
      source: 'cgp', medium: 'affiliate', ga4: 'Affiliates',
      contenus: ['site-partenaire', 'email-partenaire', 'kit-commercial'],
      note: 'Nommer le partenaire dans utm_content (ex. site-partenaire-patrimoine-conseil).' },

    { id: 'courtier', label: 'Courtier / banque', famille: 'partenaires', paid: false,
      source: 'courtier', medium: 'affiliate', ga4: 'Affiliates', contenus: ['site-partenaire', 'email-partenaire'] },

    { id: 'reseau-mandataires', label: 'Réseau de mandataires / agence', famille: 'partenaires', paid: false,
      source: 'reseau-mandataires', medium: 'affiliate', ga4: 'Affiliates', contenus: ['fiche-agence', 'email-mandataire'] },

    { id: 'plateforme-investisseurs', label: "Plateforme d'investisseurs", famille: 'partenaires', paid: true,
      source: 'plateforme-investisseurs', medium: 'affiliate', ga4: 'Affiliates', contenus: ['fiche-produit', 'newsletter-partenaire'] },

    /* ---------- OFFLINE / PRINT (QR codes) ---------- */
    { id: 'qr-panneau', label: 'QR — panneau de chantier', famille: 'offline', paid: true,
      source: 'panneau-chantier', medium: 'print', ga4: 'Non assigné (créer un groupe personnalisé)',
      contenus: ['qr-panneau-4x3', 'qr-palissade'] },

    { id: 'qr-flyer', label: 'QR — flyer / boîtage', famille: 'offline', paid: true,
      source: 'flyer', medium: 'print', ga4: 'Non assigné (créer un groupe personnalisé)',
      contenus: ['qr-boitage', 'qr-flyer-main-a-main'] },

    { id: 'affichage', label: 'Affichage 4x3 / abribus', famille: 'offline', paid: true,
      source: 'affichage', medium: 'print', ga4: 'Non assigné (créer un groupe personnalisé)',
      contenus: ['qr-4x3', 'qr-abribus'] },

    { id: 'presse-print', label: 'Presse papier / encart', famille: 'offline', paid: true,
      source: 'presse-print', medium: 'print', ga4: 'Non assigné (créer un groupe personnalisé)',
      contenus: ['encart-pleine-page', 'publi-redactionnel'] },

    { id: 'salon', label: 'Salon immobilier / stand', famille: 'offline', paid: true,
      source: 'salon', medium: 'print', ga4: 'Non assigné (créer un groupe personnalisé)',
      contenus: ['qr-stand', 'qr-plaquette'] },

    { id: 'bulle-de-vente', label: 'Bulle de vente / espace de vente', famille: 'offline', paid: false,
      source: 'bulle-de-vente', medium: 'print', ga4: 'Non assigné (créer un groupe personnalisé)',
      contenus: ['qr-vitrine', 'qr-plaquette'] },

    { id: 'radio', label: 'Radio / podcast sponsorisé', famille: 'offline', paid: true,
      source: 'radio', medium: 'audio', ga4: 'Non assigné (créer un groupe personnalisé)',
      contenus: ['spot-30s', 'sponsoring-chronique'],
      note: 'Prévoir une URL courte et mémorisable (redirection) qui porte les UTM.' },

    /* ---------- PRESSE / RELATIONS PUBLIQUES ---------- */
    { id: 'presse-web', label: 'Retombée presse web / RP', famille: 'presse', paid: false,
      source: 'presse-web', medium: 'referral', ga4: 'Referral',
      contenus: ['article-communique'],
      note: 'Préciser le média dans utm_content (ex. article-lesechos).' },

    { id: 'partenariat-media', label: 'Partenariat média / brand content', famille: 'presse', paid: true,
      source: 'partenariat-media', medium: 'display', ga4: 'Display',
      contenus: ['article-sponsorise', 'habillage'] }
  ],

  /* -------------------------------------------------------------------
     5. LIBELLÉS DES FAMILLES
     ------------------------------------------------------------------- */
  familles: [
    { id: 'organique',   label: 'Organique / owned',        desc: 'Trafic non acheté : réseaux sociaux, site, signatures.' },
    { id: 'paid',        label: 'Paid media',               desc: 'Trafic acheté : search, social ads, vidéo, display.' },
    { id: 'portails',    label: 'Portails immobiliers',     desc: 'SeLoger, Bien\'ici, Logic-Immo, etc.' },
    { id: 'email',       label: 'E-mail / CRM / SMS',       desc: 'Newsletters, séquences CRM, bases externes.' },
    { id: 'partenaires', label: 'Partenaires / prescripteurs', desc: 'CGP, courtiers, mandataires, plateformes.' },
    { id: 'offline',     label: 'Offline / QR codes',       desc: 'Panneaux, flyers, affichage, salons, radio.' },
    { id: 'presse',      label: 'Presse / RP',              desc: 'Retombées presse et partenariats média.' }
  ]
};
