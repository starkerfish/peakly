// ─────────────────────────────────────────
//  PEAKLY — All API Configuration
//  Edit this file only. Everything else is wired automatically.
// ─────────────────────────────────────────

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyC9ypeR4Esi6blKxTrILkD-AJdiyDxpHiI",
  authDomain: "peakly-f4a8a.firebaseapp.com",
  projectId: "peakly-f4a8a",
  storageBucket: "peakly-f4a8a.firebasestorage.app",
  messagingSenderId: "109281097119",
  appId: "1:109281097119:web:3c3f6962ea09fcc51ab9aa",
  measurementId: "G-80EP704GP6"
};

export const GEMINI_API_KEY = "AIzaSyCQQktq-zq6zGASAd80kPKkahbyQknMw8U";
export const GEMINI_MODEL   = "gemini-1.5-flash";
export const GEMINI_URL     = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

export const EMAILJS = {
  publicKey:  "bbsao6vOjr9cUyw9s",
  serviceId:  "service_3xass1a",
  templateId: "template_6ad7ml8"
};

// Freemium limits
export const FREE_CHECKIN_LIMIT = 7; // days before paywall
