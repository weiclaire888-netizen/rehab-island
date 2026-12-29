// 只計算人次：多少人來過、多少人答了 1／5／20 題。不會傳出作答內容或任何個人資料。
(() => {
  const BASE = 'https://abacus.jasoncameron.dev/hit/rehab-island-tw-5k2m/';
  let st; try { st = localStorage; st.getItem('x'); } catch (e) { return; }
  if (location.hostname !== 'weiclaire888-netizen.github.io' || navigator.webdriver || st.getItem('rehab-me')) return;
  const hit = k => fetch(BASE+k,{ mode:'cors', credentials:'omit', referrerPolicy:'no-referrer', keepalive:true }).catch(() => {});
  const once = (f,k,v = '1') => { try { if (st.getItem('rehab-c-'+f) === v) return; st.setItem('rehab-c-'+f,v); } catch (e) { return; } hit(k); };
  const day = new Date().toLocaleDateString('en-CA',{ timeZone:'Asia/Taipei' });
  once('people','people'); once('day','day-'+day,day);
  try { if (!sessionStorage.getItem('rehab-c')) { sessionStorage.setItem('rehab-c','1'); hit('visits'); } } catch (e) {}
  addEventListener('answered', e => [1,5,20].forEach(n => { if (e.detail >= n) once('ans'+n,'ans'+n); }));
})();
