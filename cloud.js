// 登入同步（Firebase）。CONFIG 是 null 時整個功能不會出現，也不會載入任何外部程式。
// 只存遊戲進度，每個人只能讀寫自己的那一份（規則在 firestore.rules）。
const CONFIG = window.__fbConfig || null, V = '12.0.0', U = n => `https://www.gstatic.com/firebasejs/${V}/firebase-${n}.js`, H = window.RHS;
export const ready = !!CONFIG;
if (CONFIG && H) {
  const [{ initializeApp }, A, D] = await Promise.all([import(U('app')), import(U('auth')), import(U('firestore'))]);
  const app = initializeApp(CONFIG), auth = A.getAuth(app), db = D.getFirestore(app);
  let ref = null, stop = null, dirty = false, busy = false, timer = 0, state = '', off = false;
  const tell = t => { state = t; H.paint(); };
  // 先讀雲端、合併、再寫回去，兩支手機同時練也不會互相蓋掉
  async function push() {
    clearTimeout(timer); timer = 0; if (!ref || busy || !dirty) return; busy = true; dirty = false; const my = ref;
    try {
      const out = await D.runTransaction(db, async t => { const s = await t.get(my), j = H.join(s.exists() ? s.data().json : null); t.set(my, { json: j, at: D.serverTimestamp() }); return j; });
      if (my === ref) { H.adopt(out); tell('已同步'); }
    } catch (e) { if (my === ref) { dirty = true; tell(navigator.onLine ? '這次沒有同步成功，稍後會再試' : '沒有網路，連上後會自動同步'); timer = setTimeout(push, 20000); } }
    busy = false; if (dirty && !timer) later();
  }
  const later = (ms = 3000) => { clearTimeout(timer); timer = setTimeout(() => { timer = 0; push(); }, ms); };
  addEventListener('rh-saved', () => { if (!ref || off) return; dirty = true; if (!timer) later(); });
  addEventListener('online', () => dirty && push());
  document.addEventListener('visibilitychange', () => document.hidden && dirty && push());
  A.onAuthStateChanged(auth, u => {
    stop?.(); stop = null; ref = null; dirty = false; clearTimeout(timer); timer = 0; if (!u) return tell('');
    ref = D.doc(db, 'users', u.uid); dirty = true; tell('同步中'); push();
    stop = D.onSnapshot(ref, s => { if (s.exists() && !s.metadata.hasPendingWrites && !busy) H.adopt(H.join(s.data().json)); }, () => {});
  });
  H.cloud = {
    view: () => ({ user: auth.currentUser?.email || '', state }),
    async login() { try { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); } catch (e) { if (!/closed|cancelled/.test(e.code || '')) tell(e.code === 'auth/popup-blocked' ? '登入視窗被擋住了，請允許彈出視窗再試' : '這次沒有登入成功，請再試一次'); } },
    async logout() { await push(); await A.signOut(auth); },
    async wipe() { off = true; try { const r = ref; stop?.(); ref = null; await D.deleteDoc(r); await A.signOut(auth); tell('雲端進度已刪除，這個瀏覽器裡的還在'); } catch (e) { tell('刪除沒有成功，請再試一次'); } off = false; }
  };
  H.paint();
}
