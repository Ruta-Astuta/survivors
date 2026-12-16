//! Zero-PII client telemetry accumulator (`PRIVACY.md`).
//!
//! Accepts only strongly-typed [`MonitorEvent`] variants and never fires third-party requests.

use std::collections::BTreeMap;

use survivors_core::monitor::MonitorEvent;

/// In-memory session event counter (no cookies, no IP/UA, no birth years or `#fragments`).
#[derive(Debug, Default, Clone)]
pub struct SessionMonitor {
    counts: BTreeMap<String, u32>,
}

impl SessionMonitor {
    /// Creates an empty session counter.
    #[must_use]
    pub fn new() -> Self {
        Self::default()
    }

    /// Records one allowlisted coarse product event.
    pub fn record(&mut self, event: MonitorEvent) {
        let tag = event.wire_tag();
        let entry = self.counts.entry(tag).or_insert(0);
        *entry = entry.saturating_add(1);
    }

    /// Returns total recorded coarse events in this session.
    #[must_use]
    pub fn total_events(&self) -> u32 {
        self.counts.values().copied().sum()
    }
}
