// ─────────────────────────────────────────
//  PEAKLY — Firebase Service
//  Handles: Auth, Firestore reads/writes
// ─────────────────────────────────────────

import { FIREBASE_CONFIG } from "./config.js";
import { initializeApp }         from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
         signOut, onAuthStateChanged, updateProfile }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, addDoc, collection,
         query, where, orderBy, limit, getDocs, updateDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp(FIREBASE_CONFIG);
export const auth = getAuth(app);
export const db   = getFirestore(app);

// ── AUTH ──────────────────────────────────

export async function registerUser(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  await setDoc(doc(db, "users", cred.user.uid), {
    name,
    email,
    createdAt:    serverTimestamp(),
    plan:         "free",
    checkinCount: 0,
    dayStreak:    0,
    lastCheckin:  null
  });
  return cred.user;
}

export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export function onAuthChange(callback) {
  onAuthStateChanged(auth, callback);
}

// ── USER PROFILE ──────────────────────────

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? snap.data() : null;
}

export async function updateUserPlan(uid, plan) {
  await updateDoc(doc(db, "users", uid), { plan });
}

// ── CHECKINS ─────────────────────────────

export async function saveCheckin(uid, data) {
  // Save the checkin document
  const ref = await addDoc(collection(db, "checkins"), {
    uid,
    ...data,
    createdAt: serverTimestamp()
  });
  // Increment user checkin count and update last checkin date
  const userRef  = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);
  const userData = userSnap.data();
  const today    = new Date().toDateString();
  const last     = userData.lastCheckin ? new Date(userData.lastCheckin.toDate()).toDateString() : null;
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const newStreak = (last === yesterday) ? (userData.dayStreak || 0) + 1 : 1;
  await updateDoc(userRef, {
    checkinCount: (userData.checkinCount || 0) + 1,
    lastCheckin:  serverTimestamp(),
    dayStreak:    newStreak
  });
  return ref.id;
}

export async function getTodayCheckin(uid) {
  const start = new Date(); start.setHours(0,0,0,0);
  const end   = new Date(); end.setHours(23,59,59,999);
  const q = query(
    collection(db, "checkins"),
    where("uid",       "==",  uid),
    where("createdAt", ">=",  start),
    where("createdAt", "<=",  end),
    limit(1)
  );
  const snap = await getDocs(q);
  return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() };
}

export async function getRecentCheckins(uid, days = 30) {
  const since = new Date(Date.now() - days * 86400000);
  const q = query(
    collection(db, "checkins"),
    where("uid",       "==", uid),
    where("createdAt", ">=", since),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getCheckinCount(uid) {
  const profile = await getUserProfile(uid);
  return profile ? (profile.checkinCount || 0) : 0;
}
