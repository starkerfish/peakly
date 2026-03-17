// ─────────────────────────────────────────
//  PEAKLY — Email Service (EmailJS)
//  Handles: Daily report emails, welcome email, overtraining alerts
// ─────────────────────────────────────────

import { EMAILJS } from "./config.js";

function loadEmailJS() {
  return new Promise((resolve) => {
    if (window.emailjs) { resolve(); return; }
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
    s.onload = () => { window.emailjs.init({ publicKey: EMAILJS.publicKey }); resolve(); };
    document.head.appendChild(s);
  });
}

// ── SEND DAILY REPORT ─────────────────────

export async function sendDailyReport({ name, email, score, status, directive, alert, weeklyTip, peakWindow }) {
  await loadEmailJS();
  return window.emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, {
    to_email:    email,
    name:        name,
    score:       score,
    status:      status,
    directive:   directive,
    alert:       alert || "No alerts today.",
    weekly_tip:  weeklyTip || "Stay consistent.",
    peak_window: peakWindow || "Tracking — check back after day 30."
  });
}

// ── SEND WELCOME EMAIL ────────────────────

export async function sendWelcomeEmail({ name, email }) {
  await loadEmailJS();
  return window.emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, {
    to_email:    email,
    name:        name,
    score:       "—",
    status:      "Welcome to Peakly",
    directive:   "Complete your first daily check-in to get your readiness score.",
    alert:       "Your 7-day free trial has started.",
    weekly_tip:  "The Performance Fingerprint unlocks after 30 days of check-ins.",
    peak_window: "Builds over time — check back after day 30."
  });
}
