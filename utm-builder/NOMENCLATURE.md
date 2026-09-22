# Nomenclature UTM — Prométhée Promotion

Document de référence pour toute l'équipe marketing et commerciale.
Toute URL diffusée à l'extérieur doit être générée par le **UTM Builder** (`/utm-builder`).

---

## 1. Règles d'écriture (non négociables)

| Règle | Exemple correct | Exemple à bannir |
|---|---|---|
| Minuscules uniquement | `linkedin` | `LinkedIn` |
| Sans accent ni caractère spécial | `journee-investisseurs` | `journée investisseurs` |
| Le tiret `-` sépare les mots | `carrousel-3-visuels` | `carrousel_3_visuels` |
| Le `_` est réservé aux blocs de `utm_campaign` | `2026-04_villa-marceau_lancement` | `2026-04-villa-marceau-lancement` |
| Jamais de donnée personnelle | `email-relance` | `relance-jean.dupont@x.fr` |
| Jamais d'UTM sur un lien interne au site | — | `promethee.fr/contact?utm_source=header` |

> Pourquoi : l'analytics est sensible à la casse. `LinkedIn`, `linkedin` et `Linkedin` créent **trois** sources différentes dans les rapports et trois segments différents dans le CRM.

---

## 2. Les 6 paramètres

| Paramètre | Question | Valeur | Obligatoire |
|---|---|---|---|
| `utm_source` | Quelle plateforme envoie le trafic ? | Liste figée (§4) | **Oui** |
| `utm_medium` | Quel type de canal ? | Liste figée (§3) | **Oui** |
| `utm_campaign` | Quelle opération commerciale ? | `AAAA-MM_programme_objectif` | **Oui** |
| `utm_content` | Quelle création / quel emplacement ? | libre normalisé | Recommandé |
| `utm_term` | Quel mot-clé ou quelle audience ? | libre normalisé | Search & social ads |
| `utm_id` | Quel identifiant côté régie ? | libre | Optionnel |

### Structure de `utm_campaign`

```
2026-04_villa-marceau_lancement
   │          │            │
   │          │            └── objectif   (lancement, portes-ouvertes, retargeting…)
   │          └─────────────── programme  (identifiant du programme immobilier)
   └────────────────────────── mois de diffusion (AAAA-MM)
```

Cette structure permet, dans GA4 comme dans le CRM, de filtrer d'un coup :
tous les leads d'un programme, tous les leads d'un mois, tous les leads d'un type d'opération.

---

## 3. Les `utm_medium` autorisés

Les valeurs sont alignées sur les **groupes de canaux par défaut de GA4** : elles se rangent
automatiquement dans les bons rapports, sans retraitement.

| `utm_medium` | Usage | Groupe GA4 |
|---|---|---|
| `cpc` | Liens sponsorisés (Google Ads, Microsoft Ads) | Paid Search |
| `paid-social` | Publicité sur réseaux sociaux | Paid Social |
| `paid-video` | Publicité vidéo (YouTube Ads) | Paid Video |
| `display` | Bannières, programmatique, Waze | Display |
| `social` | Réseaux sociaux organiques | Organic Social |
| `video` | Vidéo organique (chaîne YouTube) | Organic Video |
| `email` | Newsletters, séquences CRM, signatures | Email |
| `referral` | Portails, site corporate, presse web | Referral |
| `affiliate` | CGP, courtiers, mandataires, plateformes | Affiliates |
| `sms` | SMS marketing | *à grouper manuellement* |
| `print` | QR codes : panneaux, flyers, affichage, salons | *à grouper manuellement* |
| `audio` | Radio, podcasts sponsorisés | *à grouper manuellement* |

> **À faire une fois dans GA4** : créer un groupe de canaux personnalisé « Offline »
> regroupant `print`, `sms` et `audio`, sinon ce trafic apparaît en « Unassigned ».

---

## 4. Mapping des sources de trafic

### 4.1 Organique / owned

| Canal | `utm_source` | `utm_medium` |
|---|---|---|
| LinkedIn — page / post organique | `linkedin` | `social` |
| LinkedIn — profil collaborateur | `linkedin` | `social` |
| Instagram — post / reel / story | `instagram` | `social` |
| Facebook — page / groupe | `facebook` | `social` |
| YouTube — chaîne / description | `youtube` | `video` |
| TikTok — compte de marque | `tiktok` | `social` |
| Pinterest — épingles | `pinterest` | `social` |
| WhatsApp — partage commercial | `whatsapp` | `social` |
| Google Business Profile | `google-business-profile` | `referral` |
| Site corporate → landing page | `site-promethee` | `referral` |
| Signature e-mail collaborateurs | `signature-collaborateur` | `email` |

### 4.2 Paid media

| Canal | `utm_source` | `utm_medium` |
|---|---|---|
| Google Ads — Search | `google` | `cpc` |
| Google Ads — Performance Max | `google` | `cpc` |
| Google Ads — Display | `google` | `display` |
| YouTube Ads | `youtube` | `paid-video` |
| Meta Ads — Facebook | `facebook` | `paid-social` |
| Meta Ads — Instagram | `instagram` | `paid-social` |
| LinkedIn Ads | `linkedin` | `paid-social` |
| TikTok Ads | `tiktok` | `paid-social` |
| Snapchat Ads | `snapchat` | `paid-social` |
| Pinterest Ads | `pinterest` | `paid-social` |
| Microsoft Ads (Bing) | `bing` | `cpc` |
| Waze Ads | `waze` | `display` |
| Display programmatique / DSP | `programmatique` | `display` |
| Influence rémunérée | `influence` | `paid-social` |

> Le **retargeting n'est pas un medium** : c'est un objectif. Il se lit dans `utm_campaign`
> (`..._retargeting`) et/ou dans `utm_term` (`retargeting-visiteurs`). Cela évite d'éclater
> les dépenses Meta entre deux médiums différents.

### 4.3 Portails immobiliers

| Canal | `utm_source` | `utm_medium` |
|---|---|---|
| SeLoger / SeLoger Neuf | `seloger` | `referral` |
| Bien'ici | `bienici` | `referral` |
| Logic-Immo | `logic-immo` | `referral` |
| PAP | `pap` | `referral` |
| Propriétés Le Figaro | `figaro-immo` | `referral` |
| Trouver-un-logement-neuf | `trouver-un-logement-neuf` | `referral` |
| Immoneuf / Explorimmoneuf | `immoneuf` | `referral` |

### 4.4 E-mail / CRM / SMS

| Canal | `utm_source` | `utm_medium` |
|---|---|---|
| Newsletter prospects | `newsletter` | `email` |
| Séquence CRM / nurturing | `crm` | `email` |
| Invitation événement | `crm` | `email` |
| Emailing base externe / louée | `emailing-externe` | `email` |
| SMS marketing | `crm` | `sms` |

### 4.5 Partenaires / prescripteurs

| Canal | `utm_source` | `utm_medium` |
|---|---|---|
| CGP | `cgp` | `affiliate` |
| Courtier / banque | `courtier` | `affiliate` |
| Réseau de mandataires / agence | `reseau-mandataires` | `affiliate` |
| Plateforme d'investisseurs | `plateforme-investisseurs` | `affiliate` |

Le nom du partenaire se met dans `utm_content` : `site-partenaire-patrimoine-conseil`.
Ainsi le nombre de sources reste stable même avec 200 prescripteurs, et le reporting
« leads par partenaire » se fait sur `utm_content`.

### 4.6 Offline / QR codes

| Canal | `utm_source` | `utm_medium` |
|---|---|---|
| QR — panneau de chantier | `panneau-chantier` | `print` |
| QR — flyer / boîtage | `flyer` | `print` |
| Affichage 4x3 / abribus | `affichage` | `print` |
| Presse papier / encart | `presse-print` | `print` |
| Salon immobilier / stand | `salon` | `print` |
| Bulle de vente | `bulle-de-vente` | `print` |
| Radio / podcast | `radio` | `audio` |

### 4.7 Presse / RP

| Canal | `utm_source` | `utm_medium` |
|---|---|---|
| Retombée presse web | `presse-web` | `referral` |
| Partenariat média / brand content | `partenariat-media` | `display` |

---

## 5. Conventions `utm_content`

`utm_content` répond à : **quelle création exacte a généré ce lead ?** C'est la brique qui
permet d'optimiser (quelle photo, quel CTA, quel emplacement performe).

| Contexte | Convention | Exemples |
|---|---|---|
| Social ads | `format-variante` | `carrousel-3-visuels`, `video-15s-drone`, `story-v2` |
| Display | `format-taille` | `banniere-300x250`, `habillage-home` |
| E-mailing | `emplacement` | `header`, `bloc-programme`, `cta-principal`, `footer` |
| Site / referral | `zone` | `header`, `popin-sortie`, `page-programme` |
| Partenaires | `support-nom` | `site-partenaire-patrimoine-conseil` |
| Offline | `support-format` | `qr-panneau-4x3`, `qr-plaquette` |

## 6. Conventions `utm_term`

| Contexte | Contenu | Exemples |
|---|---|---|
| Search ads | le mot-clé | `appartement-neuf-clichy`, `investissement-locatif-lyon` |
| Social ads | l'audience ciblée | `lookalike-1`, `retargeting-visiteurs`, `cadres-sup` |
| E-mailing | le segment | `segment-investisseurs`, `base-froide-2024` |

---

## 7. Cas particuliers

**Google Ads** — garder l'auto-tagging (`gclid`) activé et poser les UTM via le
*suffixe d'URL finale* au niveau du compte, avec les ValueTrack :

```
utm_source=google&utm_medium=cpc&utm_campaign={_campaign}&utm_content={creative}&utm_term={keyword}&utm_id={campaignid}
```

(`{_campaign}` est un paramètre personnalisé à définir au niveau de la campagne avec la
valeur de la nomenclature, ex. `2026-04_villa-marceau_lancement`.)

**Meta Ads** — renseigner les UTM dans le champ *Paramètres d'URL* de la publicité, en
utilisant les paramètres dynamiques pour `utm_content` :

```
utm_source=facebook&utm_medium=paid-social&utm_campaign=2026-04_villa-marceau_lancement&utm_content={{ad.name}}&utm_term={{adset.name}}
```

Cela suppose que les noms d'ads et d'adsets suivent eux aussi la nomenclature (minuscules, tirets).

**Liens raccourcis / QR codes** — le raccourcisseur doit rediriger en **301/302 vers l'URL
complète avec UTM**. Ne jamais poser d'UTM sur le lien court lui-même.

**Portails immobiliers** — beaucoup réécrivent ou suppriment les paramètres. Vérifier
systématiquement dans le Décodeur du builder que le lien affiché sur la fiche conserve bien les UTM.

**Landing pages Lovable et Vercel** — ce sont deux domaines différents : l'attribution
n'est pas partagée entre eux. Un prospect qui voit une LP Lovable puis une LP Vercel est
compté comme deux visiteurs. Ce n'est pas un bug ; c'est une raison de plus pour envoyer
chaque campagne vers **une seule** landing page.

---

## 8. Gouvernance

- Le référentiel vit dans `utm-builder/assets/taxonomy.js` — **une seule source de vérité**.
- Toute nouvelle source de trafic passe par une demande au responsable acquisition, qui
  l'ajoute au référentiel. On n'invente pas une source dans son coin.
- Revue trimestrielle : exporter le registre, repérer les sources orphelines ou mal orthographiées.
- Avant chaque lancement de programme : générer tous les liens en une fois (onglet
  « Campagne multi-canaux »), exporter le CSV, le joindre au brief agence.
