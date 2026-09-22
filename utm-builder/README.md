# UTM Builder — Prométhée Promotion

Générateur de liens tracés pour toutes les campagnes, et pont d'attribution vers le CRM.

Objectif : **savoir, pour chaque lead qui arrive dans le CRM, d'où il vient exactement** —
la plateforme, la campagne, la création, le mot-clé — sans que personne n'ait à écrire une
URL à la main.

```
utm-builder/
├── index.html                    ← le builder (à ouvrir / déployer)
├── assets/
│   ├── taxonomy.js               ← LE RÉFÉRENTIEL (le seul fichier à maintenir)
│   ├── app.js                    ← logique du builder
│   └── styles.css
├── snippet/
│   ├── utm-capture.js            ← à poser sur CHAQUE landing page
│   └── exemple-formulaire.html   ← page de test de la capture
├── NOMENCLATURE.md               ← les règles + le mapping complet des sources
└── README.md
```

---

## 1. Démarrage en 5 minutes

### Ouvrir le builder

```bash
# en local
cd utm-builder && python3 -m http.server 8080
# → http://localhost:8080
```

Ou simplement ouvrir `index.html` dans un navigateur.

### Le personnaliser pour Prométhée

Tout se passe dans `assets/taxonomy.js` :

1. **`landingPages`** — remplacer les URLs d'exemple par les vraies (Vercel et Lovable).
2. **`programmes`** — lister les programmes en commercialisation.
3. **`objectifs`** — ajuster si besoin.
4. **`canaux`** — le mapping des sources ; il est déjà complet, à compléter à la marge.

L'équipe peut aussi ajouter programmes et landing pages depuis l'onglet **Paramètres**
(stockage local au navigateur), puis exporter le JSON pour l'intégrer proprement au fichier.

---

## 2. Les 7 onglets

| Onglet | À quoi il sert |
|---|---|
| **1 · Générateur** | Un lien à la fois. On choisit une page, une campagne, un canal → le lien est prêt, copiable, avec QR code. |
| **2 · Campagne multi-canaux** | On coche tous les canaux d'une opération (« je communique sur LinkedIn, Meta, la newsletter et le panneau de chantier ») → tous les liens sont générés d'un coup, exportables en CSV. |
| **3 · Registre** | L'historique des liens créés = le plan de taggage de la société. Exportable en CSV. |
| **Décodeur** | On colle une URL reçue d'une agence ou d'un portail → diagnostic immédiat (paramètres manquants, orthographe, couple source/medium inconnu). |
| **Intégration CRM** | La marche à suivre technique : champs à créer, scripts à poser. |
| **Nomenclature** | Le référentiel affiché et filtrable, exportable en CSV pour les agences. |
| **Paramètres** | Ajouter ses programmes / landing pages sans toucher au code. |

---

## 3. Déployer pour l'équipe

### Option A — Vercel (recommandé)

Le dossier est du HTML statique, aucun build nécessaire.

```bash
npm i -g vercel
cd utm-builder
vercel --prod
```

Ou depuis l'interface Vercel : *Add New Project* → importer ce dépôt →
**Root Directory** = `utm-builder` → *Deploy*.

> L'outil contient la nomenclature commerciale interne : protégez l'accès
> (Vercel Authentication, ou mot de passe sur le projet). La page est déjà en `noindex`.

### Option B — Ouverture locale

Envoyer le dossier à l'équipe : `index.html` fonctionne hors-ligne (seul le QR code
nécessite une connexion au premier chargement).

---

## 4. Faire remonter les UTM dans le CRM

C'est la moitié la plus importante : un lien tracé qui arrive sur une page sans capture
ne sert à rien.

### Étape 1 — Poser le script sur chaque landing page

**Vercel (HTML statique, Next.js, Astro…)** — copier `snippet/utm-capture.js` dans `public/` :

```html
<!-- HTML statique, dans le <head> -->
<script src="/utm-capture.js" defer></script>
```

```tsx
// Next.js — app/layout.tsx
import Script from 'next/script'
<Script src="/utm-capture.js" strategy="afterInteractive" />
```

**Lovable (application React)** — deux possibilités :

1. Déposer le fichier dans `public/utm-capture.js` et l'appeler depuis `index.html` :
   ```html
   <script src="/utm-capture.js"></script>
   ```
2. Ou demander à Lovable, en langage naturel :
   > « Ajoute le script /utm-capture.js dans index.html, et ajoute à mon formulaire des
   > champs cachés nommés utm_source, utm_medium, utm_campaign, utm_content, utm_term,
   > utm_id, first_utm_source, first_utm_campaign, gclid, landing_page, referrer. »

Le script gère la navigation SPA et les formulaires affichés tardivement (popins, modales) :
il réinjecte les valeurs dès que les champs apparaissent.

### Étape 2 — Ajouter les champs cachés au formulaire

```html
<input type="hidden" name="utm_source">
<input type="hidden" name="utm_medium">
<input type="hidden" name="utm_campaign">
<input type="hidden" name="utm_content">
<input type="hidden" name="utm_term">
<input type="hidden" name="utm_id">
<input type="hidden" name="first_utm_source">
<input type="hidden" name="first_utm_campaign">
<input type="hidden" name="gclid">
<input type="hidden" name="landing_page">
<input type="hidden" name="referrer">
```

Si le formulaire est envoyé en JavaScript (React, fetch vers une API, webhook Make/Zapier) :

```js
const attribution = window.PrometheeUTM.payload();
await fetch('/api/lead', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ ...donneesFormulaire, ...attribution })
});
```

### Étape 3 — Créer les propriétés dans le CRM

Créer des champs texte au nom **identique** sur l'objet Contact / Lead :

`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `utm_id`,
`first_utm_source`, `first_utm_campaign`, `gclid`, `fbclid`, `li_fat_id`,
`landing_page`, `referrer`, `first_touch_at`, `last_touch_at`.

### Étape 4 — Vérifier

Ouvrir `snippet/exemple-formulaire.html` avec des paramètres de test :

```
exemple-formulaire.html?utm_source=linkedin&utm_medium=paid-social&utm_campaign=2026-04_villa-marceau_lancement&utm_content=carrousel&gclid=TEST123
```

Le bloc en bas de page affiche exactement ce qui partira vers le CRM.

### API disponible

| Méthode | Rôle |
|---|---|
| `PrometheeUTM.get()` | l'objet d'attribution complet |
| `PrometheeUTM.payload()` | le même, nettoyé, prêt à envoyer au CRM |
| `PrometheeUTM.fill(form)` | force le remplissage d'un formulaire |
| `PrometheeUTM.decorate(url)` | propage les UTM vers un lien sortant (tunnel externe, prise de RDV) |
| `PrometheeUTM.reset()` | efface l'attribution (tests) |

---

## 5. Ce que le script capte

| Donnée | Détail |
|---|---|
| **Dernier contact** | `utm_*` de la visite en cours — ce qui a déclenché la prise de contact |
| **Premier contact** | `first_utm_*` figés à la première visite — ce qui a fait découvrir le programme |
| **Click IDs** | `gclid`, `wbraid`, `gbraid`, `fbclid`, `msclkid`, `li_fat_id`, `ttclid` — pour l'import de conversions hors ligne dans les régies |
| **Contexte** | page d'entrée, référent, horodatages |

Conservation : **90 jours**, en `localStorage` avec repli sur cookie `SameSite=Lax`.
Aucune donnée personnelle n'est collectée par le script ; il ne lit que des paramètres
d'URL déjà publics. Le stockage étant lié à une finalité de mesure, il doit être couvert
par la bannière de consentement si le site en utilise une.

> En immobilier neuf, le cycle entre le premier clic et la réservation dépasse souvent
> 90 jours. C'est justement pourquoi `first_utm_*` est envoyé dès le premier formulaire :
> l'attribution est figée dans le CRM au moment du lead, pas reconstruite après coup.

---

## 6. Routine d'équipe recommandée

**Avant chaque campagne**
1. Onglet *Campagne multi-canaux* → choisir la landing page, le mois, le programme, l'objectif.
2. Cocher les canaux de l'opération.
3. Générer, ajuster les `utm_content`, exporter le CSV.
4. Transmettre le CSV à l'agence / aux équipes — personne ne réécrit une URL à la main.
5. Enregistrer au registre.

**Pendant**
- Tout lien reçu de l'extérieur passe par le *Décodeur* avant publication.

**Après**
- Dans GA4 : Acquisition → Acquisition de trafic, ventiler par `utm_campaign` et `utm_content`.
- Dans le CRM : leads et réservations par `utm_campaign` × `utm_source` → coût par lead, coût par réservation.

---

## 7. Limites connues

- Le registre et les ajouts de l'onglet Paramètres sont stockés **dans le navigateur** de
  chaque utilisateur : ils ne sont pas partagés automatiquement. L'export CSV / JSON sert
  à cela. Pour un registre partagé, l'étape suivante serait une petite base (Vercel KV,
  Airtable ou Google Sheet) — à faire si le besoin se confirme.
- L'attribution n'est pas partagée entre deux domaines différents (une LP Vercel et une LP
  Lovable sont deux domaines) : voir NOMENCLATURE.md §7.
- Les bloqueurs de publicité ne bloquent pas ce script (il n'appelle aucun serveur tiers),
  mais le mode navigation privée limite la persistance à la session.
