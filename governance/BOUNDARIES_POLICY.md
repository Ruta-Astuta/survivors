# Disputed Boundaries & Historical Border Harmonization Policy

## 1. Disputed International Boundaries
Because our initial 10-country roster includes Argentina (and our world atlas renders ~195 clickable countries), disputed territories — such as the **Falkland Islands / Islas Malvinas** — require an explicit, neutral, documented policy rather than silently inheriting a single default shapefile.

* **Source:** Natural Earth v5+ point-of-view (POV) boundary variants (<https://www.naturalearthdata.com/about/disputed-boundaries-policy/>).
* **Rendering Rule:**
  1. By default (neutral/international locales), disputed territories render with a **dashed outline and no sovereignty label**.
  2. When a visitor's locale or selected country explicitly matches a Natural Earth POV variant (`es-AR` → Argentina POV; `en-GB` → UK POV), apply the corresponding documented Natural Earth POV styling consistently.
  3. Never editorialize political disputes in UI copy.

## 2. Historical Admin-1 Splits & Mergers (`1926–2026`)
Inspired by *"Visualizing demographic evolution using geographically inconsistent census data"* (Urban Genome Project, SocArXiv `10.31235/osf.io/a3gtd`), subnational regions whose borders changed after `min_birth_year` are harmonized cleanly to current Admin-1 units with an explicit `BoundaryHarmonizationNote` disclosed in tooltips (e.g., Tocantins split from Goiás in 1988; Mato Grosso do Sul 1977; Nunavut split from NWT in 1999; Colombia's 1991 constitutional departments; France's 2016 regional consolidations).
