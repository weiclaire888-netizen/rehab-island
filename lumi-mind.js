// 露米的記憶：記得你答錯過哪些題、錯在哪個主題。全部存在這支手機裡，不會上傳。
const KEY = 'lumi-mem', DAY = 864e5, H = () => window.RH, T = [
  ['神經支配', /支配|臂神經叢|腰薦神經叢|神經根|皮節|肌節/],
  ['義肢、支架與輔具', /義肢|支架|矯具|輪椅|拐杖|助行器|承筒/],
  ['步態', /步態|步行週期|站立期|擺盪期/],
  ['電療與儀器治療', /電刺激|超音波|熱敷|冷療|雷射|短波|微波|紅外線|經皮|離子導入|牽引|水療|電療|向量干擾|透熱|TENS|NMES/],
  ['兒童發展', /嬰|幼兒|兒童|早產|月大|腦性麻痺|發展里程|反射整合|小兒|唐氏/],
  ['腦中風', /中風|偏癱|布朗斯壯|Brunnstrom|半側忽略/],
  ['脊髓損傷', /脊髓損傷|截癱|四肢癱|ASIA/],
  ['腦神經與大腦', /腦神經|大腦|小腦|腦幹|基底核|視丘|皮質/],
  ['退化性神經疾病', /巴金森|帕金森|多發性硬化|肌萎縮|失智|阿茲海默|前庭|暈眩|周邊神經|格林/],
  ['心臟循環', /心臟|心肌|心電圖|血壓|心輸出|心跳|心率|冠狀|動脈|靜脈|淋巴|攝氧|MET/],
  ['呼吸與肺', /肺|呼吸|支氣管|咳|痰|換氣|橫膈/],
  ['研究與統計', /研究|統計|信度|效度|隨機|樣本|假說|變異數|相關係數|敏感度|特異度/],
  ['法規與倫理', /物理治療師法|倫理|法規|執業|全民健|醫療法|同意書|公會/],
  ['肩部', /肩|旋轉肌|肱骨頭/],
  ['手肘與手部', /肘|腕|手指|拇指|掌|前臂/],
  ['脊椎', /椎|腰|頸|薦|脊柱|下背/],
  ['髖與骨盆', /髖|骨盆|股骨/],
  ['膝部', /膝|髕|十字韌帶|半月板/],
  ['足踝', /踝|足|跟腱|蹠|脛/],
  ['肌力與運動', /肌力|運動|伸展|徒手肌力|關節活動度|阻力|耐力/],
  ['肌肉', /肌/],
  ['生理', /細胞|激素|荷爾蒙|代謝|血液|受器|動作電位|離子|腎/]];
let M = { log: [], pick: {}, seen: '' }; try { M = { ...M, ...JSON.parse(localStorage.getItem(KEY)) }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) {} }, day = t => Math.floor((t - new Date().getTimezoneOffset() * 6e4) / DAY), today = () => day(Date.now());
export const topic = q => { const a = q.q || '', b = a + ' ' + (q.o || []).join(' '); return (T.find(([, r]) => r.test(a)) || T.find(([, r]) => r.test(b)) || [''])[0]; };
const ago = t => { const d = today() - day(t); return d < 1 ? '剛剛' : d === 1 ? '昨天' : d < 7 ? d + ' 天前' : d < 14 ? '上週' : Math.floor(d / 7) + ' 週前'; };
const top = a => { const c = {}; a.forEach(x => x.t && (c[x.t] = (c[x.t] || 0) + 1)); return Object.entries(c).sort((x, y) => y[1] - x[1])[0]; };
const go = (s, n) => s ? { s, text: `重答${H().name(s)}錯題${n ? `（${n} 題）` : ''}` } : null;
let last = null;
addEventListener('answered', () => { const q = H()?.last(); if (!q) return; const old = [...M.log].reverse().find(x => x.i === q.id); last = { q, t: topic(q), old: old && !old.k ? old : null, mine: M.pick[q.id] || '' }; M.log.push({ i: q.id, s: q.s, t: last.t, k: q.ok ? 1 : 0, d: Date.now() }); if (M.log.length > 600) M.log = M.log.slice(-500); if (q.ok) delete M.pick[q.id]; save(); });
/* 記下選錯的那個答案，下次遇到同一題可以提醒 */
export function chose(t) { if (last && !last.q.ok && t && t.length < 40) { M.pick[last.q.id] = t; const k = Object.keys(M.pick); if (k.length > 300) delete M.pick[k[0]]; save(); } }

/* 題目還沒作答 */
export function before(base) { const q = H()?.now(); if (!q) return { t: base }; const o = [...M.log].reverse().find(x => x.i === q.id), t = topic(q);
  if (o && !o.k) return { t: M.pick[q.id] ? `這題你${ago(o.d)}選了「${M.pick[q.id]}」，那個不對。先想想當時為什麼會選它。` : `這題你${ago(o.d)}錯過。先想想上次卡在哪裡，再選。` };
  if (q.w) return { t: '這題你以前錯過，再試一次看看。' + base };
  const r = t ? M.log.filter(x => x.t === t).slice(-12) : [], bad = r.filter(x => !x.k).length;
  if (r.length >= 4 && bad / r.length >= .5) return { t: `這題跟「${t}」有關，你最近 ${r.length} 題錯了 ${bad} 題，這題慢一點。${base}` };
  if (r.length >= 6 && bad / r.length <= .17) return { t: `「${t}」是你的強項，最近 ${r.length} 題對了 ${r.length - bad} 題，相信自己。` };
  return { t: base }; }
/* 剛答完 */
export function after(base) { if (!last) return { t: base }; const { q, t, old, mine } = last, wk = M.log.filter(x => x.t === t && !x.k && Date.now() - x.d < 7 * DAY).length, c = H().combo();
  if (q.ok) return { t: old ? `這題你${ago(old.d)}還錯${mine ? `，選了「${mine}」` : ''}，今天答對了。你真的有進步。` : c >= 5 ? `連對 ${c} 題了，手感很好，繼續。` : base };
  if (old) return { t: `這題是第二次錯了，值得花一分鐘弄懂。${base.replace(/^沒關係。/, "")}` };
  if (t && wk >= 3) { const n = H().wrongs().filter(x => x.s === q.s).length; return { t: `${base}\n這是你這週第 ${wk} 題錯在「${t}」，要不要集中練？`, go: go(q.s, n) }; }
  return { t: base }; }
/* 選科目、成績頁，或每天第一次打招呼 */
export function overview() { const h = H(); if (!h) return null; const w = h.wrongs(), y = M.log.filter(x => today() - day(x.d) === 1), yb = y.filter(x => !x.k), wk = M.log.filter(x => Date.now() - x.d < 7 * DAY), wb = wk.filter(x => !x.k);
  const by = {}; w.forEach(x => by[x.s] = (by[x.s] || 0) + 1); const s = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
  if (yb.length >= 2) { const p = top(yb), left = yb.filter(x => w.some(q => q.id === x.i)).length; if (left) return { t: `你昨天做了 ${y.length} 題，錯 ${yb.length} 題${p && p[1] >= 2 ? `，其中 ${p[1]} 題跟「${p[0]}」有關` : ''}。先把它們補起來，會最有感。`, go: go(yb[yb.length - 1].s, by[yb[yb.length - 1].s]) }; }
  if (wk.length >= 10) { const c = {}; wk.forEach(x => { if (!x.t) return; (c[x.t] ||= [0, 0])[0]++; c[x.t][1] += x.k; }); const a = Object.entries(c).filter(([, v]) => v[0] >= 4).map(([k, v]) => [k, Math.round(v[1] / v[0] * 100), v[0]]).sort((x, z) => x[1] - z[1]); if (a.length > 1 && a[0][1] < a[a.length - 1][1]) return { t: `這週你做了 ${wk.length} 題。最穩的是「${a[a.length - 1][0]}」（對 ${a[a.length - 1][1]}%），最需要練的是「${a[0][0]}」（對 ${a[0][1]}%）。`, go: s && go(s[0], s[1]) }; if (wb.length) return { t: `這週做了 ${wk.length} 題，對了 ${wk.length - wb.length} 題。錯題先補，分數會上來最快。`, go: s && go(s[0], s[1]) }; }
  if (w.length) { const p = top(w.map(q => ({ t: topic(q) }))); return { t: `你還有 ${w.length} 題錯題沒補完，最多的是${h.name(s[0])}${p && p[1] >= 3 ? `，而且有 ${p[1]} 題跟「${p[0]}」有關` : ''}。`, go: go(s[0], s[1]) }; }
  return null; }
export const firstToday = () => { const d = String(today()); if (M.seen === d) return false; M.seen = d; save(); return true; };
