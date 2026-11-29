const STORE_KEY = "timeworth.v1";
const DAILY_GOAL_MIN = 120;

const CATS = [
  { name: "工作", color: "#5b8cff", bg: "rgba(91,140,255,0.16)" },
  { name: "学习", color: "#2fd6a5", bg: "rgba(47,214,165,0.16)" },
  { name: "创作", color: "#ffb454", bg: "rgba(255,180,84,0.16)" },
  { name: "运动", color: "#ff6b9d", bg: "rgba(255,107,157,0.16)" },
  { name: "其他", color: "#9aa4bf", bg: "rgba(154,164,191,0.16)" }
];

function catOf(name) {
  for (let i = 0; i < CATS.length; i++) {
    if (CATS[i].name === name) return CATS[i];
  }
  return CATS[CATS.length - 1];
}

function pad(n) {
  return n < 10 ? "0" + n : "" + n;
}
function dayKey(d) {
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}
function startOfWeek(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  const dow = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - dow);
  return x;
}
function fmtClock(sec) {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return pad(h) + ":" + pad(m) + ":" + pad(s);
}
function fmtHuman(sec) {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60);
  if (m < 60) return m + "m";
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm ? h + "h " + rm + "m" : h + "h";
}
function fmtMoney(sec, rate) {
  const v = (sec / 3600) * rate;
  return "¥" + (v >= 100 ? Math.round(v) : v.toFixed(1));
}

Page({
  data: {
    rate: 80,
    cats: CATS,
    selectedCat: "工作",
    clockText: "00:00:00",
    statusText: "选择类别，点击开始专注",
    startLabel: "开始",
    canFinish: false,
    canReset: false,
    note: "",
    todayHuman: "0m",
    todayMoney: "¥0.0",
    weekHuman: "0h",
    weekMoney: "¥0.0",
    allHuman: "0h",
    streak: 0,
    trend: [],
    trendTotal: "",
    dist: [],
    records: []
  },

  onLoad() {
    this._timer = { running: false, startedAt: 0, baseSec: 0, interval: null };
    this._sessions = [];

    const stored = wx.getStorageSync(STORE_KEY);
    if (stored && typeof stored === "object") {
      if (typeof stored.rate === "number") this.setData({ rate: stored.rate });
      if (Array.isArray(stored.sessions)) this._sessions = stored.sessions;
    }
    this._updateTimerUI();
    this._renderAll();
  },

  onShow() {
    if (this._timer && this._timer.running && !this._timer.interval) {
      this._startInterval();
    }
  },

  onHide() {
    this._clearInterval();
  },

  onUnload() {
    this._clearInterval();
  },

  /* ---------- 存储 ---------- */
  _save() {
    wx.setStorageSync(STORE_KEY, {
      rate: this.data.rate,
      sessions: this._sessions
    });
  },

  /* ---------- 计时 ---------- */
  _elapsedSec() {
    const t = this._timer;
    if (t.running) return t.baseSec + (Date.now() - t.startedAt) / 1000;
    return t.baseSec;
  },

  _startInterval() {
    const self = this;
    this._timer.interval = setInterval(function () {
      self._updateTimerUI();
    }, 1000);
  },

  _clearInterval() {
    if (this._timer && this._timer.interval) {
      clearInterval(this._timer.interval);
      this._timer.interval = null;
    }
  },

  _updateTimerUI() {
    const sec = this._elapsedSec();
    const t = this._timer;
    let startLabel = "开始";
    let statusText = "选择类别，点击开始专注";
    if (t.running) {
      startLabel = "暂停";
      statusText = "保持专注 · " + this.data.selectedCat;
    } else if (sec > 0) {
      startLabel = "继续";
      statusText = "已暂停，继续或结束记录";
    }
    this.setData({
      clockText: fmtClock(sec),
      startLabel: startLabel,
      statusText: statusText,
      canFinish: sec >= 1,
      canReset: sec >= 1 || t.running
    });
  },

  onToggleTimer() {
    const t = this._timer;
    if (t.running) {
      t.baseSec = this._elapsedSec();
      t.running = false;
      t.startedAt = 0;
      this._clearInterval();
    } else {
      t.running = true;
      t.startedAt = Date.now();
      this._startInterval();
    }
    this._updateTimerUI();
  },

  onFinish() {
    const sec = Math.round(this._elapsedSec());
    if (sec < 1) return;
    const endTs = Date.now();
    this._sessions.push({
      id: endTs.toString(36) + Math.random().toString(36).slice(2, 6),
      cat: this.data.selectedCat,
      note: this.data.note,
      seconds: sec,
      startTs: endTs - sec * 1000,
      endTs: endTs
    });
    this._save();
    this._resetTimer();
    this.setData({ note: "" });
    this._renderAll();
    wx.showToast({ title: "已记入账本", icon: "success" });
  },

  onReset() {
    if (this._elapsedSec() < 1) {
      this._resetTimer();
      return;
    }
    const self = this;
    wx.showModal({
      title: "重置计时",
      content: "当前计时将不被记录，确定重置吗？",
      success(res) {
        if (res.confirm) self._resetTimer();
      }
    });
  },

  _resetTimer() {
    this._clearInterval();
    this._timer = { running: false, startedAt: 0, baseSec: 0, interval: null };
    this._updateTimerUI();
  },

  onSelectCat(e) {
    this.setData({ selectedCat: e.currentTarget.dataset.cat });
    this._updateTimerUI();
  },

  onNoteInput(e) {
    this.setData({ note: e.detail.value });
  },

  onRateInput(e) {
    let v = parseFloat(e.detail.value);
    if (isNaN(v) || v < 0) v = 0;
    this.setData({ rate: v });
    this._save();
    this._renderAll();
  },

  /* ---------- 统计 ---------- */
  _stats() {
    const now = new Date();
    const todayK = dayKey(now);
    const weekStart = startOfWeek(now).getTime();
    let todaySec = 0;
    let weekSec = 0;
    let allSec = 0;
    const byDay = {};

    this._sessions.forEach(function (s) {
      const d = new Date(s.startTs || (s.endTs - (s.seconds || 0) * 1000));
      const k = dayKey(d);
      byDay[k] = (byDay[k] || 0) + (s.seconds || 0);
      allSec += s.seconds || 0;
      if (k === todayK) todaySec += s.seconds || 0;
      if ((s.startTs || 0) >= weekStart) weekSec += s.seconds || 0;
    });

    const cursor = new Date(now);
    if (!byDay[dayKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
    let streak = 0;
    while (byDay[dayKey(cursor)]) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return { todaySec, weekSec, allSec, streak, byDay };
  },

  _renderAll() {
    const rate = this.data.rate;
    const st = this._stats();

    this.setData({
      todayHuman: fmtHuman(st.todaySec),
      todayMoney: fmtMoney(st.todaySec, rate),
      weekHuman: fmtHuman(st.weekSec),
      weekMoney: fmtMoney(st.weekSec, rate),
      allHuman: fmtHuman(st.allSec),
      streak: st.streak,
      trend: this._buildTrend(st),
      trendTotal: this._trendTotal(st),
      dist: this._buildDist(),
      records: this._buildRecords(rate)
    });
  },

  _buildTrend(st) {
    const now = new Date();
    const days = [];
    const weekChars = "一二三四五六日";
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const k = dayKey(d);
      const sec = st.byDay[k] || 0;
      days.push({
        key: k,
        minutes: Math.round(sec / 60),
        label: i === 0 ? "今天" : "周" + weekChars[(d.getDay() + 6) % 7],
        isToday: i === 0
      });
    }
    let maxMin = 0;
    days.forEach(function (d) {
      if (d.minutes > maxMin) maxMin = d.minutes;
    });
    const maxScale = Math.max(30, Math.ceil(maxMin / 30) * 30);
    days.forEach(function (d) {
      d.height = Math.round(Math.max(d.minutes > 0 ? 4 : 0, (d.minutes / maxScale) * 100));
    });
    this._last7Sec = days.reduce(function (a, d) {
      return a + d.minutes * 60;
    }, 0);
    return days;
  },

  _trendTotal(st) {
    let total = 0;
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      total += st.byDay[dayKey(d)] || 0;
    }
    return "近 7 天合计 " + fmtHuman(total);
  },

  _buildDist() {
    const totals = {};
    let allSec = 0;
    this._sessions.forEach(function (s) {
      const c = s.cat || "其他";
      totals[c] = (totals[c] || 0) + (s.seconds || 0);
      allSec += s.seconds || 0;
    });
    return CATS
      .filter(function (c) { return totals[c.name] > 0; })
      .map(function (c) {
        return {
          name: c.name,
          color: c.color,
          human: fmtHuman(totals[c.name]),
          pct: allSec ? Math.round((totals[c.name] / allSec) * 100) : 0,
          sec: totals[c.name]
        };
      })
      .sort(function (a, b) { return b.sec - a.sec; });
  },

  _buildRecords(rate) {
    return this._sessions
      .slice()
      .sort(function (a, b) { return (b.startTs || 0) - (a.startTs || 0); })
      .map(function (s) {
        const st = new Date(s.startTs);
        const en = new Date(s.endTs);
        const c = catOf(s.cat);
        return {
          id: s.id,
          cat: s.cat,
          color: c.color,
          bg: c.bg,
          duration: fmtHuman(s.seconds),
          dateLabel: (st.getMonth() + 1) + "-" + pad(st.getDate()),
          timeRange: pad(st.getHours()) + ":" + pad(st.getMinutes()) + "–" + pad(en.getHours()) + ":" + pad(en.getMinutes()),
          noteText: s.note ? " · " + s.note : "",
          money: fmtMoney(s.seconds, rate)
        };
      });
  },

  /* ---------- 删除 / 清空 ---------- */
  onDelete(e) {
    const id = e.currentTarget.dataset.id;
    const self = this;
    wx.showModal({
      title: "删除记录",
      content: "确定删除这条专注记录吗？",
      success(res) {
        if (!res.confirm) return;
        self._sessions = self._sessions.filter(function (s) { return s.id !== id; });
        self._save();
        self._renderAll();
      }
    });
  },

  onClear() {
    if (!this._sessions.length) {
      wx.showToast({ title: "账本已经是空的", icon: "none" });
      return;
    }
    const self = this;
    wx.showModal({
      title: "清空账本",
      content: "确定清空全部 " + this._sessions.length + " 条记录？此操作不可恢复。",
      success(res) {
        if (!res.confirm) return;
        self._sessions = [];
        self._save();
        self._renderAll();
      }
    });
  }
});
