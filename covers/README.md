# Cover carrousel — Ask-it × Cottan

Covers de couverture pour le carrousel LinkedIn « résultat diagnostic IA Cottan ».
Format **4:5** (1080×1350 → rendu ×2 = **2160×2700**). Police **Lufga**, charte Ask-it.

## Variantes
| Fichier | Direction | Fond | Accent |
|---|---|---|---|
| `cover1.html` | Nocturne | `#13181B` | `#FB4F14` |
| `cover2.html` | Éditorial crème | `#F9F8EF` | `#FB4F14` / `#A3C0BD` |
| `cover3.html` | Bleu immersif | `#104A65` | `#b6d1ed` |
| `cover4.html` | Minimal beige | `#E9D6BD` | `#104A65` / `#FB4F14` |

## Éditer le contenu
Dans chaque `coverX.html`, remplacer :
- le **chiffre clé** → `<div class="num">…</div>` (actuellement `+38 %`, **placeholder**)
- le **label** sous le chiffre → `<div class="label">…</div>`
- le **détail** → `<div class="detail">…</div>`
- le co-branding → `.brand-right` / `.cobrand`

## Re-générer les PNG
```bash
CHROME=/opt/pw-browsers/chromium   # ou le chemin de Chrome/Chromium
for i in 1 2 3 4; do
  "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
    --force-device-scale-factor=2 --window-size=1080,1350 \
    --allow-file-access-from-files --run-all-compositor-stages-before-draw \
    --virtual-time-budget=4000 \
    --screenshot="../out/cover${i}.png" \
    "file://$(pwd)/cover${i}.html"
done
```
