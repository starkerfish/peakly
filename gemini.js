// ─────────────────────────────────────────
//  PEAKLY — Gemini AI Service
//  Handles: Score generation, directives, weekly reports, fingerprint
// ─────────────────────────────────────────

import { GEMINI_URL } from "./config.js";

async function callGemini(prompt) {
  const res = await fetch(GEMINI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 600 }
    })
  });
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

// ── DAILY SCORE + DIRECTIVE ───────────────

export async function generateDailyScore(inputs) {
  const { sleep, soreness, motivation, mood, nutrition, hrv, stress, lastSession } = inputs;

  const prompt = `You are Peakly, a performance intelligence system for gym athletes.

Analyse these daily check-in inputs and return ONLY a valid JSON object — no markdown, no explanation, just raw JSON.

Inputs:
- Sleep quality (1-10): ${sleep}
- Muscle soreness (1-10, 10=worst): ${soreness}
- Motivation (1-10): ${motivation}
- Mental state: ${mood}
- Nutrition yesterday (1-10): ${nutrition}
- Heart rate feel on waking: ${hrv}
- Stress level (1-10): ${stress}
- Last training session: ${lastSession}

Return this exact JSON structure:
{
  "score": <integer 0-100>,
  "status": <"Peak territory" | "Build territory" | "Maintain territory" | "Recovery territory">,
  "directive": <one sharp sentence, max 20 words, exactly what to do today>,
  "warning": <null or one sentence warning if overtraining/risk detected>,
  "energy_label": <"High" | "Moderate" | "Low">,
  "recovery_label": <"Recovered" | "Partial" | "Fatigued" | "Overtrained">
}`;

  try {
    const raw  = await callGemini(prompt);
    const json = raw.replace(/```json|```/g, "").trim();
    return JSON.parse(json);
  } catch {
    // Fallback local scoring if API fails
    return localScore(inputs);
  }
}

// ── WEEKLY REPORT ─────────────────────────

export async function generateWeeklyReport(checkins, userName) {
  if (!checkins || checkins.length < 3) return null;

  const summary = checkins.slice(0, 7).map((c, i) =>
    `Day ${i+1}: Score ${c.score}, Sleep ${c.sleep}/10, Soreness ${c.soreness}/10, Motivation ${c.motivation}/10`
  ).join("\n");

  const prompt = `You are Peakly. Analyse this athlete's last 7 days of check-in data and write a weekly performance report.

Athlete: ${userName}
Data:
${summary}

Write a brief, sharp weekly report in this EXACT JSON format — no markdown, raw JSON only:
{
  "headline": <one sentence, max 12 words, describing the week>,
  "avg_score": <integer, average of the scores>,
  "trend": <"Improving" | "Stable" | "Declining">,
  "best_day": <"Monday" | "Tuesday" etc, day with highest score>,
  "focus_this_week": <one sharp sentence, what to focus on this coming week>,
  "overtraining_risk": <"Low" | "Moderate" | "High">,
  "insight": <one personalised insight from the data pattern, max 25 words>
}`;

  try {
    const raw  = await callGemini(prompt);
    const json = raw.replace(/```json|```/g, "").trim();
    return JSON.parse(json);
  } catch {
    return null;
  }
}

// ── PERFORMANCE FINGERPRINT (unlocks day 30) ──

export async function generateFingerprint(checkins, userName) {
  if (!checkins || checkins.length < 20) return null;

  const dataPoints = checkins.slice(0, 30).map((c, i) =>
    `Day ${i+1}: Score=${c.score}, Sleep=${c.sleep}, Soreness=${c.soreness}, Motivation=${c.motivation}, Stress=${c.stress}`
  ).join("\n");

  const prompt = `You are Peakly's fingerprint engine. Analyse 30 days of ${userName}'s performance data and identify their unique patterns.

Data:
${dataPoints}

Return ONLY raw JSON — no markdown:
{
  "peak_window": <e.g. "Thursday–Friday" — their personal best performance days>,
  "crash_pattern": <one sentence describing when they tend to crash>,
  "recovery_signature": <one sentence about their recovery pattern>,
  "nutrition_link": <one sentence about nutrition correlation if any>,
  "strength_pattern": <one sentence about when they are strongest>,
  "summary": <two sentences max, overall fingerprint summary>
}`;

  try {
    const raw  = await callGemini(prompt);
    const json = raw.replace(/```json|```/g, "").trim();
    return JSON.parse(json);
  } catch {
    return null;
  }
}

// ── LOCAL FALLBACK SCORER ─────────────────

function localScore(inputs) {
  const { sleep, soreness, motivation, mood, nutrition, hrv, stress, lastSession } = inputs;
  const moodMap     = { "Sharp and focused": 90, "Neutral — just okay": 60, "Stressed or anxious": 30, "Foggy and tired": 35 };
  const hrvMap      = { "Calm and recovered": 90, "Slightly elevated": 65, "Noticeably higher": 40, "Racing / uneasy": 20 };
  const sessionMap  = { "Crushed it — PR territory": 95, "Solid session": 75, "Mediocre — off day": 50, "Skipped or abandoned": 20 };
  const score = Math.round(
    (sleep              * 10) * 0.18 +
    ((11 - soreness)    * 10) * 0.15 +
    (motivation         * 10) * 0.14 +
    (moodMap[mood]    || 60)  * 0.12 +
    (nutrition          * 10) * 0.12 +
    (hrvMap[hrv]      || 60)  * 0.12 +
    ((11 - stress)      * 10) * 0.10 +
    (sessionMap[lastSession] || 60) * 0.07
  );
  const s = Math.max(10, Math.min(98, score));
  return {
    score: s,
    status: s >= 75 ? "Peak territory" : s >= 55 ? "Build territory" : s >= 40 ? "Maintain territory" : "Recovery territory",
    directive: s >= 75
      ? "Strong signals. Push compound lifts at 85–90% intensity today."
      : s >= 55
      ? "Moderate readiness. Train at 70–80% effort, focus on technique."
      : "Recovery signals detected. Active recovery only — no heavy lifting.",
    warning: soreness >= 8 ? "High soreness for multiple inputs — monitor for overtraining." : null,
    energy_label: s >= 70 ? "High" : s >= 45 ? "Moderate" : "Low",
    recovery_label: soreness <= 3 ? "Recovered" : soreness <= 6 ? "Partial" : soreness <= 8 ? "Fatigued" : "Overtrained"
  };
}
