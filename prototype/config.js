// Optional cookieless usage-monitor configuration (loaded before monitor.js).
// Default: zero network calls, local counters only (shown in the feedback JSON session_events).
// To gather aggregate usage on the live preview, set provider to "goatcounter" or "plausible"
// and the endpoint/domain of the privacy-friendly account listed in PRIVACY.md. Never add API
// secrets here; these providers use public counting endpoints only.
window.SURVIVORS_MONITOR_CONFIG = {
  provider: "none", // "goatcounter" | "plausible" | "none"
  endpoint: "",     // e.g. "https://survivors.goatcounter.com/count"
  domain: "",       // required only for plausible
};
