/* Survivors Phase 0 Early Cookieless Product Monitor (Zero-PII Allowlist)
 *
 * - Zero cookies, zero localStorage user IDs, zero birth years, zero names, zero #fragments.
 * - Makes ZERO external network requests unless `window.SURVIVORS_MONITOR_CONFIG.endpoint`
 *   is explicitly configured (e.g. a GoatCounter or Plausible endpoint listed in PRIVACY.md).
 * - Exposes `window.SURVIVORS_MONITOR.summary()` for transparent inspection during Phase 0.
 */
(function () {
  "use strict";

  // Build-time / deployment-time optional cookieless processor config (empty = local-only, 0 network calls)
  const CONFIG = window.SURVIVORS_MONITOR_CONFIG || {
    provider: "none", // "goatcounter" | "plausible" | "none"
    endpoint: "",     // e.g. "https://survivors.goatcounter.com/count"
    domain: "",       // required only for plausible
  };

  // Strict allowlist regex — structurally blocks birth years, recipient labels, greetings, or #fragments
  const ALLOWED_PATTERNS = [
    /^view_loaded$/,
    /^country_selected:[A-Z]{2}$/,
    /^dot_scale_selected:(100|1000)$/,
    /^timeline_scrubbed$/,
    /^tab_opened:(compare|family|history|notables|widget)$/,
    /^theme_changed:(linear|shadcn|projector|light|dark)$/,
    /^lang_changed:(es|pt|en)$/,
    /^widget_created:(guess|progress)$/,
    /^widget_opened:(guess|progress)$/,
    /^widget_guess_submitted:(under|within|over)$/,
    /^widget_join_cta_clicked$/,
    /^unsupported_country_clicked:[A-Z]{2}$/,
    /^family_member_added(?:_with_death_year)?$/,
    /^family_link_copied$/,
    /^history_category_toggled:(health|disaster|politics)$/,
    /^history_event_opened:[a-z0-9-]+$/,
    /^share_result_opened$/,
    /^share_channel_clicked:(whatsapp|telegram|copy)$/,
    /^compare_mode_selected:(place|time|bench)$/,
    /^sources_opened$/,
    /^support_opened$/,
    /^notable_report_clicked$/,
    /^family_member_removed$/,
  ];

  const sessionCounts = Object.create(null);
  let totalEvents = 0;

  function isAllowed(eventName) {
    if (typeof eventName !== "string" || eventName.length > 48) return false;
    return ALLOWED_PATTERNS.some((re) => re.test(eventName));
  }

  function sendExternal(eventName) {
    if (!CONFIG.endpoint || CONFIG.provider === "none") return;
    try {
      if (CONFIG.provider === "goatcounter") {
        const url = `${CONFIG.endpoint}?p=${encodeURIComponent("/event/" + eventName)}&e=true`;
        if (navigator.sendBeacon) {
          navigator.sendBeacon(url);
        } else {
          fetch(url, { mode: "no-cors", keepalive: true }).catch(() => {});
        }
      } else if (CONFIG.provider === "plausible" && CONFIG.domain) {
        const payload = JSON.stringify({
          name: eventName,
          url: window.location.origin + window.location.pathname, // never sends #fragment or query
          domain: CONFIG.domain,
        });
        if (navigator.sendBeacon) {
          navigator.sendBeacon(CONFIG.endpoint, payload);
        } else {
          fetch(CONFIG.endpoint, {
            method: "POST",
            headers: { "Content-Type": "text/plain" },
            body: payload,
            keepalive: true,
          }).catch(() => {});
        }
      }
    } catch (_) {
      // Fail silently — monitoring never degrades the user experience
    }
  }

  function track(eventName) {
    if (!isAllowed(eventName)) return false;
    sessionCounts[eventName] = (sessionCounts[eventName] || 0) + 1;
    totalEvents += 1;
    sendExternal(eventName);
    const badge = document.getElementById("monitor-count-badge");
    if (badge) {
      badge.textContent = `Monitor sin PII: ${totalEvents} eventos (${eventName})`;
    }
    return true;
  }

  window.SURVIVORS_MONITOR = {
    track,
    isAllowed,
    summary: () => ({
      provider: CONFIG.provider,
      externalEnabled: Boolean(CONFIG.endpoint && CONFIG.provider !== "none"),
      totalEvents,
      counts: { ...sessionCounts },
    }),
  };
})();
