/* 时间价值账本 · TimeWorth — 纯前端，本地存储 */
(function () {
  "use strict";

  var STORE_KEY = "timeworth.v1";
  var DAILY_GOAL_MIN = 120;

  var CATS = {
    "工作": "#5b8cff",
    "学习": "#2fd6a5",
    "创作": "#ffb454",
    "运动": "#ff6b9d",
    "其他": "#9aa4bf"
  };

  var state = {
    rate: 80,
    sessions: [],
    selectedCat: "工作"
  };

  var timer = {
    running: false,
    startedAt: null,
    baseSec: 0,
    tick: null
  };

  /* ---------- 存储 ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (typeof data.rate === "number") state.rate = data.rate;
      if (Array.isArray(data.sessions)) state.sessions = data.sessions;
    } catch (e) { /* ignore */ }
  }
  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        rate: state.rate,
        sessions: state.sessions
      }));
    } catch (e) { /* ignore */ }
  }

  /* ---------- 工具 ---------- */
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function dayKey(d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function startOfDay(d) {
    var x = new Date(d); x.setHours(0, 0, 0, 0); return x;
  }
  function startOfWeek(d) {
    var x = startOfDay(d);
    var dow = (x.getDay() + 6) % 7; // 周一为 0
    x.setDate(x.getDate() - dow);
    return x;
  }
  function fmtClock(sec) {
    sec = Math.max(0, Math.floor(sec));
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    return pad(h) + ":" + pad(m) + ":" + pad(s);
  }
  function fmtHuman(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60);
    if (m < 60) return m + "m";
    var h = Math.floor(m / 60);
    var rm = m % 60;
    return rm ? h + "h " + rm + "m" : h + "h";
  }
  function fmtMoney(sec) {
    var v = (sec / 3600) * state.rate;
    return "¥" + (v >= 100 ? Math.round(v).toLocaleString("zh-CN") : v.toFixed(1));
  }
  function moneyNum(sec) { return (sec / 3600) * state.rate; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function totalSec(list) {
    return list.reduce(function (a, s) { return a + (s.seconds || 0); }, 0);
  }

  /* ---------- 计时 ---------- */
  function elapsedSec() {
    if (timer.running) {
      return timer.baseSec + (Date.now() - timer.startedAt) / 1000;
    }
    return timer.baseSec;
  }

  function updateTimerUI() {
    var sec = elapsedSec();
    document.getElementById("clock").textContent = fmtClock(sec);
    var pill = document.getElementById("statusPill");
    var startBtn = document.getElementById("startBtn");
    var finishBtn = document.getElementById("finishBtn");
    var resetBtn = document.getElementById("resetBtn");
    var sub = document.getElementById("clockSub");

    if (timer.running) {
      pill.textContent = "专注中";
      pill.classList.add("live");
      startBtn.textContent = "暂停";
      sub.textContent = "保持专注 · " + state.selectedCat;
    } else if (sec > 0) {
      pill.textContent = "已暂停";
      pill.classList.remove("live");
      startBtn.textContent = "继续";
      sub.textContent = "已暂停，继续或结束记录";
    } else {
      pill.textContent = "未开始";
      pill.classList.remove("live");
      startBtn.textContent = "开始";
      sub.textContent = "选择类别，点击开始专注";
    }
    finishBtn.disabled = sec < 1;
    resetBtn.disabled = sec < 1 && !timer.running;
  }

  function startOrPause() {
    if (timer.running) {
      timer.baseSec = elapsedSec();
      timer.running = false;
      timer.startedAt = null;
      clearInterval(timer.tick);
      timer.tick = null;
    } else {
      timer.running = true;
      timer.startedAt = Date.now();
      timer.tick = setInterval(updateTimerUI, 1000);
    }
    updateTimerUI();
  }

  function finishSession() {
    var sec = Math.round(elapsedSec());
    if (sec < 1) return;
    var note = document.getElementById("noteInput").value.trim();
    var endTs = Date.now();
    state.sessions.push({
      id: endTs.toString(36) + Math.random().toString(36).slice(2, 6),
      cat: state.selectedCat,
      note: note,
      seconds: sec,
      startTs: endTs - sec * 1000,
      endTs: endTs
    });
    save();
    resetTimer(true);
    document.getElementById("noteInput").value = "";
    renderAll();
  }

  function resetTimer(silent) {
    clearInterval(timer.tick);
    timer.tick = null;
    timer.running = false;
    timer.startedAt = null;
    timer.baseSec = 0;
    updateTimerUI();
    if (!silent) document.getElementById("noteInput").value = "";
  }

  /* ---------- 统计 ---------- */
  function computeStats() {
    var now = new Date();
    var todayK = dayKey(now);
    var weekStart = startOfWeek(now).getTime();
    var todaySec = 0, weekSec = 0, allSec = 0;
    var byDay = {};

    state.sessions.forEach(function (s) {
      var d = new Date(s.startTs || (s.endTs - (s.seconds || 0) * 1000));
      var k = dayKey(d);
      byDay[k] = (byDay[k] || 0) + (s.seconds || 0);
      allSec += s.seconds || 0;
      if (k === todayK) todaySec += s.seconds || 0;
      if ((s.startTs || 0) >= weekStart) weekSec += s.seconds || 0;
    });

    // 连续专注天数
    var cursor = new Date(now);
    if (!byDay[dayKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
    var streak = 0;
    while (byDay[dayKey(cursor)]) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    return {
      todaySec: todaySec,
      weekSec: weekSec,
      allSec: allSec,
      streak: streak,
      byDay: byDay
    };
  }

  /* ---------- 渲染 ---------- */
  function renderAll() {
    renderKPIs();
    renderTrend();
    renderRing();
    renderRecords();
    document.getElementById("tipRate").textContent = state.rate;
  }

  function renderKPIs() {
    var st = computeStats();
    document.getElementById("kpiToday").textContent = fmtHuman(st.todaySec);
    document.getElementById("kpiTodayMoney").textContent = fmtMoney(st.todaySec);
    document.getElementById("kpiWeek").textContent = fmtHuman(st.weekSec);
    document.getElementById("kpiWeekMoney").textContent = fmtMoney(st.weekSec);
    document.getElementById("kpiAll").textContent = fmtHuman(st.allSec);
    document.getElementById("kpiStreak").textContent = st.streak + " 天";

    var todayMin = Math.round(st.todaySec / 60);
    var pct = Math.min(100, (todayMin / DAILY_GOAL_MIN) * 100);
    document.getElementById("goalFill").style.width = pct + "%";
    document.getElementById("goalText").textContent = todayMin + " / " + DAILY_GOAL_MIN + " 分钟";
  }

  function renderTrend() {
    var st = computeStats();
    var days = [];
    var now = new Date();
    var total7 = 0;
    for (var i = 6; i >= 0; i--) {
      var d = new Date(now);
      d.setDate(d.getDate() - i);
      var k = dayKey(d);
      var sec = st.byDay[k] || 0;
      total7 += sec;
      days.push({
        key: k,
        sec: sec,
        label: "周" + "一二三四五六日"[(d.getDay() + 6) % 7],
        isToday: i === 0
      });
    }
    document.getElementById("trendTotal").textContent = "近 7 天合计 " + fmtHuman(total7);

    var W = 360, H = 180;
    var padL = 14, padR = 14, padT = 22, padB = 26;
    var innerW = W - padL - padR;
    var innerH = H - padT - padB;
    var step = innerW / 7;
    var barW = Math.min(26, step - 12);
    var maxMin = Math.max.apply(null, days.map(function (d) { return d.sec / 60; }));
    var maxScale = Math.max(30, Math.ceil(maxMin / 30) * 30);

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="近7天专注趋势">';
    svg += '<defs><linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#7c9cff"/><stop offset="100%" stop-color="#5b8cff"/></linearGradient>' +
      '<linearGradient id="barGradToday" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#4ff0c0"/><stop offset="100%" stop-color="#2fd6a5"/></linearGradient></defs>';

    // 网格线
    for (var g = 0; g <= 2; g++) {
      var gy = padT + innerH * (g / 2);
      svg += '<line class="chart-grid" x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '"/>';
    }

    days.forEach(function (d, i) {
      var x = padL + i * step + (step - barW) / 2;
      var ratio = (d.sec / 60) / maxScale;
      var h = Math.max(d.sec > 0 ? 4 : 0, ratio * innerH);
      var y = padT + innerH - h;
      var fill = d.isToday ? "url(#barGradToday)" : "url(#barGrad)";
      if (h > 0) {
        svg += '<rect class="bar-rect" x="' + x + '" y="' + y + '" width="' + barW + '" height="' + h +
          '" rx="6" fill="' + fill + '" opacity="' + (d.isToday ? 1 : 0.72) + '">' +
          '<title>' + d.key + " · " + fmtHuman(d.sec) + "</title></rect>";
      } else {
        svg += '<rect x="' + x + '" y="' + (padT + innerH - 3) + '" width="' + barW + '" height="3" rx="1.5" fill="#2a3142"/>';
      }
      if (d.sec > 0) {
        svg += '<text class="chart-val" x="' + (x + barW / 2) + '" y="' + (y - 6) + '" text-anchor="middle">' +
          Math.round(d.sec / 60) + "m</text>";
      }
      svg += '<text class="chart-label" x="' + (x + barW / 2) + '" y="' + (H - 7) + '" text-anchor="middle">' +
        (d.isToday ? "今天" : d.label) + "</text>";
    });

    svg += "</svg>";
    document.getElementById("trendChart").innerHTML = svg;
  }

  function renderRing() {
    var totals = {};
    var allSec = 0;
    state.sessions.forEach(function (s) {
      var c = s.cat || "其他";
      totals[c] = (totals[c] || 0) + (s.seconds || 0);
      allSec += s.seconds || 0;
    });

    var order = Object.keys(CATS);
    var items = order.filter(function (c) { return totals[c] > 0; })
      .map(function (c) { return { name: c, sec: totals[c], color: CATS[c] }; })
      .sort(function (a, b) { return b.sec - a.sec; });

    var R = 54, C = 2 * Math.PI * R;
    var svg = '<svg viewBox="0 0 150 150" role="img" aria-label="类别分布">';
    svg += '<circle cx="75" cy="75" r="' + R + '" fill="none" stroke="#20263a" stroke-width="16"/>';

    if (allSec > 0) {
      var offset = 0;
      items.forEach(function (it) {
        var dash = (it.sec / allSec) * C;
        svg += '<circle cx="75" cy="75" r="' + R + '" fill="none" stroke="' + it.color +
          '" stroke-width="16" stroke-dasharray="' + dash + " " + (C - dash) +
          '" stroke-dashoffset="' + (-offset) + '" transform="rotate(-90 75 75)"></circle>';
        offset += dash;
      });
    }

    svg += '<text class="ring-center" x="75" y="74" text-anchor="middle">' + fmtHuman(allSec) + "</text>";
    svg += '<text class="ring-center-sub" x="75" y="92" text-anchor="middle">累计专注</text>';
    svg += "</svg>";
    document.getElementById("ringChart").innerHTML = svg;

    var legend = "";
    if (!items.length) {
      legend = '<li class="muted" style="color:#8a93a8">还没有记录，开始专注后这里会出现分布</li>';
    } else {
      items.forEach(function (it) {
        var pct = allSec ? Math.round((it.sec / allSec) * 100) : 0;
        legend += '<li><span class="dot" style="background:' + it.color + '"></span>' +
          '<span class="lg-name">' + it.name + "</span>" +
          '<span class="lg-val">' + fmtHuman(it.sec) + " · " + pct + "%</span></li>";
      });
    }
    document.getElementById("legend").innerHTML = legend;
  }

  function renderRecords() {
    var list = state.sessions.slice().sort(function (a, b) {
      return (b.startTs || 0) - (a.startTs || 0);
    });
    var body = document.getElementById("recordBody");
    var empty = document.getElementById("emptyState");
    document.getElementById("recordCount").textContent = list.length + " 条";

    if (!list.length) {
      body.innerHTML = "";
      empty.classList.add("show");
      return;
    }
    empty.classList.remove("show");

    var html = "";
    list.forEach(function (s) {
      var start = new Date(s.startTs);
      var end = new Date(s.endTs);
      var color = CATS[s.cat] || CATS["其他"];
      html += "<tr>" +
        "<td>" + (start.getMonth() + 1) + "-" + pad(start.getDate()) + "</td>" +
        "<td>" + pad(start.getHours()) + ":" + pad(start.getMinutes()) +
        "–" + pad(end.getHours()) + ":" + pad(end.getMinutes()) + "</td>" +
        "<td>" + fmtHuman(s.seconds) + "</td>" +
        '<td><span class="badge" style="background:' + hexA(color, .16) + ";color:" + color + '">' + esc(s.cat) + "</span></td>" +
        '<td class="note-cell" title="' + esc(s.note || "") + '">' + (s.note ? esc(s.note) : "—") + "</td>" +
        '<td class="money-cell">' + fmtMoney(s.seconds) + "</td>" +
        '<td><button class="del" data-id="' + esc(s.id) + '" title="删除">✕</button></td>' +
        "</tr>";
    });
    body.innerHTML = html;
  }

  function hexA(hex, a) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16);
    var g = parseInt(h.slice(2, 4), 16);
    var b = parseInt(h.slice(4, 6), 16);
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }

  /* ---------- 导出 ---------- */
  function exportCSV() {
    if (!state.sessions.length) { alert("还没有可导出的记录"); return; }
    var rows = [["日期", "开始", "结束", "时长(分钟)", "类别", "备注", "时间价值(元)"]];
    state.sessions.slice().sort(function (a, b) { return (a.startTs || 0) - (b.startTs || 0); })
      .forEach(function (s) {
        var st = new Date(s.startTs), en = new Date(s.endTs);
        rows.push([
          dayKey(st),
          pad(st.getHours()) + ":" + pad(st.getMinutes()),
          pad(en.getHours()) + ":" + pad(en.getMinutes()),
          (s.seconds / 60).toFixed(1),
          s.cat,
          (s.note || "").replace(/"/g, '""'),
          moneyNum(s.seconds).toFixed(2)
        ]);
      });
    var csv = rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c) + '"'; }).join(",");
    }).join("\r\n");
    var blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "时间价值账本_" + dayKey(new Date()) + ".csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /* ---------- 事件绑定 ---------- */
  function bind() {
    document.getElementById("startBtn").addEventListener("click", startOrPause);
    document.getElementById("finishBtn").addEventListener("click", finishSession);
    document.getElementById("resetBtn").addEventListener("click", function () {
      if (elapsedSec() >= 1 && !confirm("重置将丢弃当前计时，确定吗？")) return;
      resetTimer(false);
    });

    document.getElementById("catRow").addEventListener("click", function (e) {
      var btn = e.target.closest(".cat");
      if (!btn) return;
      Array.prototype.forEach.call(this.querySelectorAll(".cat"), function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");
      state.selectedCat = btn.getAttribute("data-cat");
      if (!timer.running && elapsedSec() < 1) updateTimerUI();
    });

    var rateInput = document.getElementById("rateInput");
    rateInput.addEventListener("input", function () {
      var v = parseFloat(this.value);
      state.rate = isNaN(v) || v < 0 ? 0 : v;
      save();
      renderKPIs();
      renderTrend();
      renderRecords();
      document.getElementById("tipRate").textContent = state.rate;
    });

    document.getElementById("recordBody").addEventListener("click", function (e) {
      var btn = e.target.closest(".del");
      if (!btn) return;
      var id = btn.getAttribute("data-id");
      state.sessions = state.sessions.filter(function (s) { return s.id !== id; });
      save();
      renderAll();
    });

    document.getElementById("exportBtn").addEventListener("click", exportCSV);

    document.getElementById("clearBtn").addEventListener("click", function () {
      if (!state.sessions.length) { alert("账本已经是空的"); return; }
      if (!confirm("确定清空全部 " + state.sessions.length + " 条记录？此操作不可恢复。")) return;
      state.sessions = [];
      save();
      renderAll();
    });

    window.addEventListener("beforeunload", function (e) {
      if (timer.running || elapsedSec() >= 1) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
  }

  /* ---------- 初始化 ---------- */
  load();
  document.getElementById("rateInput").value = state.rate;
  bind();
  updateTimerUI();
  renderAll();
})();
