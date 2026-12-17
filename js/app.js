/* AIM-Edu shared logic: storage, scoring, report, completion code. */

const AIM_KEY = "aimedu_dse_diag_v1";
const AIM_LESSON_KEY = "aimedu_lesson_v1";

const AIM_TONIGHT = {
  N1: "拿一張紙，把 3/8 摺出來：先分 8 份，取 3 份；再想 1 份是 12.5%，3 份就是 37.5%。",
  N2: "寫下三條式：80 → 100 是 ×1.25；96 是由原值 ×1.2 得來；所以原值 = 96 ÷ 1.2 = 80。",
  N3: "用一件你買過的貨：標價、折扣、售價各寫一個數，然後用「成本 × (1 + 盈利%)」驗算一次。",
  N4: "同一筆 $1000、10%、2 年：分別算單利（$200）與複利（$210），把差額 $10 圈出來。",
  N5: "把家裡的零食按 2 : 3 分給兩個人，先算總份數，再算每份是多少。",
  N6: "找一個「每小時做多少」的例子：先算單位率，再乘時間；再想工人與天數為什麼是反比。",
  N7: "做一題兩步的百分數：先算第一部分，再問自己「第二步的整體是誰」。",
  N8: "用 100 元做實驗：先加 20%，再減 20%，看看最後是多少；用乘數 1.2 × 0.8 = 0.96 解釋。"
};

function aimLoad(key) {
  try { return JSON.parse(localStorage.getItem(key) || "null"); }
  catch (e) { return null; }
}

function aimSave(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}

function aimClear(key) {
  try { localStorage.removeItem(key); } catch (e) {}
}

function aimCompute(answers) {
  const byNode = {};
  AIM_NODES.forEach(n => { byNode[n.id] = { node: n, correct: 0, total: 0, wrong: [] }; });

  let correct = 0;
  AIM_QUESTIONS.forEach(q => {
    const picked = answers[q.id];
    const rec = byNode[q.node];
    rec.total += 1;
    if (picked === q.answer) {
      rec.correct += 1;
      correct += 1;
    } else {
      const opt = q.options.find(o => o.k === picked);
      rec.wrong.push({ q, picked, error: opt ? opt.e : null });
    }
  });

  const nodes = AIM_NODES.map(n => {
    const r = byNode[n.id];
    const ratio = r.total ? r.correct / r.total : 0;
    let status = "weak";
    if (ratio >= 0.67) status = "solid";
    else if (ratio >= 0.34) status = "shaky";
    return { ...r, ratio, status };
  });

  const firstWeak = nodes.find(n => n.status !== "solid") || null;

  const errCount = {};
  nodes.forEach(n => n.wrong.forEach(w => {
    if (w.error) errCount[w.error] = (errCount[w.error] || 0) + 1;
  }));
  const topErrors = Object.entries(errCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([code, count]) => ({ code, count, text: AIM_ERRORS[code] || "" }));

  const pct = Math.round((correct / AIM_QUESTIONS.length) * 100);
  let band = "基礎層";
  if (correct >= 18) band = "遷移層";
  else if (correct >= 14) band = "應用層";
  else if (correct >= 8) band = "過渡層";

  return { answers, correct, total: AIM_QUESTIONS.length, pct, nodes, firstWeak, topErrors, band };
}

function aimCode(result) {
  const raw = AIM_QUESTIONS.map(q => result.answers[q.id] || "-").join("") + result.correct;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const s = (h >>> 0).toString(36).toUpperCase().padStart(6, "0").slice(-4);
  return "AIM-" + s;
}

function aimRenderReport() {
  const answers = aimLoad(AIM_KEY);
  if (!answers) {
    const box = document.getElementById("report-root");
    if (box) box.innerHTML = '<p>找不到診斷紀錄。請先<a href="diagnostic.html">做 20 題診斷</a>。</p>';
    return null;
  }
  const r = aimCompute(answers);

  const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  set("score-num", r.correct + " / " + r.total);
  set("score-band", r.band + " · " + r.pct + "%");
  set("code", aimCode(r));

  const nodeBox = document.getElementById("nodes");
  if (nodeBox) {
    nodeBox.innerHTML = r.nodes.map(n => {
      const pct = Math.round(n.ratio * 100);
      const label = n.status === "solid" ? "已掌握" : n.status === "shaky" ? "不穩" : "未建立";
      return `<div class="node ${n.status}">
        <span>${n.node.name}</span>
        <span class="track"><i style="width:${pct}%"></i></span>
        <em>${n.correct}/${n.total}</em>
      </div>`;
    }).join("");
  }

  const weak = r.firstWeak;
  const diag = document.getElementById("diagnosis");
  if (diag) {
    if (!weak) {
      diag.innerHTML = `<b>全部節點通過</b><p>這份診斷對你來說太淺。下一步應該做遷移題與延遲複測，而不是重複操練。</p>`;
    } else {
      diag.innerHTML = `<b>你卡在：${weak.node.name}</b>
        <p>${weak.node.diag}</p>
        <p class="small">這不是「粗心」。錯題會沿着先修關係往回找，找到第一個斷點，才是真正要補的地方。</p>`;
    }
  }

  const errBox = document.getElementById("errors");
  if (errBox) {
    if (!r.topErrors.length) {
      errBox.innerHTML = '<p class="small">沒有明顯的系統性錯誤。</p>';
    } else {
      errBox.innerHTML = r.topErrors.map(e =>
        `<div class="callout"><b>${e.code} · 出現 ${e.count} 次</b>${e.text}</div>`
      ).join("");
    }
  }

  const tonight = document.getElementById("tonight");
  if (tonight && weak) tonight.textContent = AIM_TONIGHT[weak.node.id] || "";

  const lessonLink = document.getElementById("lesson-link");
  if (lessonLink && weak) lessonLink.href = "lesson.html?node=" + weak.node.id;

  return r;
}

function aimCopyReport() {
  const r = aimRenderReport();
  if (!r) return;
  const weak = r.firstWeak ? r.firstWeak.node.name : "全部通過";
  const text = [
    "AIM-Edu DSE 數學診斷",
    `分數：${r.correct}/${r.total}（${r.band}）`,
    `卡點：${weak}`,
    `代碼：${aimCode(r)}`,
    "免費、開源：AIM-Edu"
  ].join("\n");

  const done = (ok) => {
    const el = document.getElementById("copy-note");
    if (el) {
      el.textContent = ok ? "已複製，貼到 IG / Threads DM 就可以。" : "複製失敗，請手動截圖。";
      el.style.color = ok ? "var(--good)" : "var(--bad)";
    }
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => done(true)).catch(() => done(false));
  } else {
    done(false);
  }
}

function aimTrack(event, data) {
  try {
    const log = aimLoad("aimedu_events") || [];
    log.push({ event, data: data || null, at: new Date().toISOString() });
    aimSave("aimedu_events", log.slice(-200));
  } catch (e) {}
}
