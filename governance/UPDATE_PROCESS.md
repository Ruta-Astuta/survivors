# Annual & Ad-Hoc Data Update Process & Atomic Rollback

## 1. Update Lifecycle
1. **Trigger:** Scheduled annual upstream check (UN WPP revision, HMD/USMDB/CHMD/JMD refresh, NSO portal release), new contributor country CSV PR, or community-reported error/notable removal request.
2. **Pin & Verify:** Record new source URL, vintage, retrieval date, and SHA-256 in `sources.lock.json` on a branch. Run `survivors-data build`, `verify-pack`, and regenerate `validation.json` + `validation_report.md`. Any Admin-1 failing pre-registered thresholds is automatically withheld to national-only.
3. **Human Sign-Off & Credit:** Lead maintainer (plus demographer advisor for methodology changes) reviews the validation diff. Append a multilingual entry to `data/releases/whats_new.json` and `CHANGELOG.md` **crediting any contributor or error reporter by name and date**.
4. **Atomic Publish:** Merge PR → Cloudflare Pages builds immutable hashed assets (`manifest.json` + hashed packs + pre-rendered HTML routes) → tag Zenodo DOI minor release (`v1.x.0`).

## 2. 5-Line Atomic Rollback Procedure (Cloudflare Pages)
Because every compiled data pack is content-addressed and cached immutably (`max-age=31536000, immutable`), rolling back a faulty data release takes under 60 seconds:
1. Identify the last known-good commit or Cloudflare Pages deployment ID.
2. Click **Rollback to this deployment** in Cloudflare Pages (or `git revert <release-commit>` and push to `main`).
3. Confirm `manifest.json` points to the previous hashed pack filenames (which remain live on the CDN).
4. Smoke-check `/` and one affected path route (`/es/co/1950`).
5. Post a brief correction note in `data/releases/whats_new.json` once the fix is re-verified.
