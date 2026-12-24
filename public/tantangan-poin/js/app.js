/* Tantangan Poin: logika permainan + integrasi Portal Belajar PPDM (Pondok Pesantren Darul Ma'arif) */
(function () {
  "use strict";

  var BANK = window.TP_BANK || {};
  var EXPL = window.TP_EXPL || {};
  var MAX = 75;
  var PER_BAND = 15;
  var BANDS = [
    { name: "Mudah", from: 1, to: 15 },
    { name: "Cukup mudah", from: 16, to: 30 },
    { name: "Sedang", from: 31, to: 45 },
    { name: "Sulit", from: 46, to: 60 },
    { name: "Sangat sulit", from: 61, to: 75 }
  ];
  var LETTERS = ["A", "B", "C", "D"];
  var WAGER_NAMES = ["", "Ragu", "Cukup yakin", "Yakin"];
  var WAGER_LOSS = [0, 0, 1, 3];
  var BOSS_BASE = { 15: 350, 30: 700, 75: 1700 };

  function rd(k) {
    try {
      var v = localStorage.getItem(k);
      return v ? JSON.parse(v) : v;
    } catch (_) {
      return localStorage.getItem(k);
    }
  }
  function detectGrade(cls) {
    var s = String(cls || "").trim().toUpperCase().replace(/^KELAS[\s.:_-]*/i, "");
    if (!s) return "";
    var tok = s.split(/[\s._-]+/)[0];
    if (/^(XII(?![IVX])|12(?![0-9]))/.test(tok)) return "12";
    if (/^(XI(?![IVX])|11(?![0-9]))/.test(tok)) return "11";
    if (/^(VIII(?![IVX])|8(?![0-9]))/.test(tok)) return "8";
    if (/^(X(?![IVX])|10(?![0-9]))/.test(tok)) return "10";
    return "";
  }
  function isStaffSession() {
    var r = String(rd("userRole") || "").replace(/^"|"$/g, "").trim();
    return (r === "guru" || r === "admin") && !!localStorage.getItem("pb.guru.passphrase") && !localStorage.getItem("pb.murid.nis");
  }
  function isStudentSession() {
    var r = String(rd("userRole") || "").replace(/^"|"$/g, "").trim();
    return (r === "siswa" || r === "murid") && !!(localStorage.getItem("pb.murid.nis") || localStorage.getItem("pb.murid.nama"));
  }

  var staffOk = isStaffSession();
  var studentOk = !staffOk && isStudentSession();
  var playerNama = String(rd("pb.murid.nama") || "").trim() || (staffOk ? "Guru" : "Pemain");
  var playerKelas = String(rd("pb.murid.myClass") || "").trim().replace(/\s+/g, " ");
  var lockedGrade = studentOk ? detectGrade(playerKelas) : "";
  var isMuted = rd("pb.game.mute") === 1;
  var ac = null;

  function beep(freq, dur, type) {
    if (isMuted) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      ac = ac || new Ctx();
      var o = ac.createOscillator();
      var g = ac.createGain();
      o.type = type || "triangle";
      o.frequency.value = freq || 660;
      g.gain.setValueAtTime(0.16, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + (dur || 0.12));
      o.connect(g).connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + (dur || 0.12));
    } catch (_) {}
  }
  function goodSfx() { beep(660, 0.1); setTimeout(function () { beep(990, 0.14); }, 90); }
  function badSfx() { beep(160, 0.24, "sawtooth"); }

  var defaultGrade = lockedGrade || detectGrade(playerKelas) || "8";
  var S = {
    grade: defaultGrade, mode: "versus", count: 2, base: 30, limit: 30, wager: false, penalty: false,
    names: ["Tim 1", "Tim 2", "Tim 3", "Tim 4"], touched: [false, false, false, false],
    teams: [], turn: 0, used: {}, missed: {}, review: null, reviewNote: "",
    cur: null, timerId: null, endArmed: null, syncedRound: false
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function fmt(n) { return String(n).replace("-", "\u2212"); }
  function bandIndex(p) { return Math.ceil(p / PER_BAND) - 1; }
  function usedCount() { return Object.keys(S.used).length; }
  function target() { return Math.min(S.limit, MAX); }
  function coop() { return S.mode === "coop"; }
  function bossTarget() {
    var b = BOSS_BASE[S.limit] || 700;
    return S.wager ? Math.round(b * 1.5 / 50) * 50 : b;
  }
  function total() { return S.teams.reduce(function (s, t) { return s + t.score; }, 0); }
  function bossDown() { return coop() && total() >= bossTarget(); }
  function gameOver() { return usedCount() >= target() || bossDown(); }
  function questionFor(p) {
    var list = BANK[S.grade] || [];
    for (var i = 0; i < list.length; i++) if (list[i].p === p) return list[i];
    return null;
  }
  function explFor(p) {
    var e = EXPL[S.grade];
    return e && typeof e[p] === "string" ? e[p] : "";
  }
  function show(name) {
    ["locked", "setup", "board", "result"].forEach(function (n) {
      var el = $("screen-" + n);
      if (el) el.hidden = n !== name;
    });
    window.scrollTo(0, 0);
  }

  /* ---------- HUD Portal Belajar ---------- */
  function syncPortalChrome() {
    var dashLink = $("dashLink");
    if (dashLink) dashLink.href = staffOk ? "/dashboard-guru.html" : "/dashboard-murid.html";
    var playerPill = $("playerPill");
    if (playerPill) {
      playerPill.textContent = playerNama + (playerKelas ? " \u00b7 " + playerKelas : "") + (lockedGrade ? " \u00b7 \ud83d\udd12 Kelas " + lockedGrade : "");
    }
    var xpPill = $("xpPill");
    if (xpPill) xpPill.textContent = "\u2728 " + (+(rd("pb.game.xp") || 0)) + " XP";
    var muteBtn = $("muteBtn");
    if (muteBtn) {
      muteBtn.textContent = isMuted ? "\ud83d\udd07" : "\ud83d\udd0a";
      muteBtn.setAttribute("aria-pressed", isMuted ? "true" : "false");
    }
  }
  var muteBtnEl = $("muteBtn");
  if (muteBtnEl) {
    muteBtnEl.addEventListener("click", function () {
      isMuted = !isMuted;
      try { localStorage.setItem("pb.game.mute", isMuted ? "1" : "0"); } catch (_) {}
      syncPortalChrome();
    });
  }

  async function recordPortalProgress(bestScore, sumOk, sumNo) {
    var pill = $("syncPill");
    if (!pill) return;
    var answeredRound = sumOk + sumNo;
    if (answeredRound <= 0) { pill.hidden = true; return; }

    var gainXp = Math.max(5, Math.min(120, Math.round(sumOk * 4 + Math.max(0, bestScore) / 25)));
    try {
      var curXp = +(rd("pb.game.xp") || 0);
      var curAns = +(rd("pb.game.answered") || 0);
      var curCor = +(rd("pb.game.correct") || 0);
      localStorage.setItem("pb.game.xp", String(curXp + gainXp));
      localStorage.setItem("pb.game.answered", String(curAns + answeredRound));
      localStorage.setItem("pb.game.correct", String(curCor + sumOk));
      var ratio = answeredRound ? sumOk / answeredRound : 0;
      var curDiff = Math.max(1, Math.min(10, +(rd("pb.game.diff.tantangan") || 1)));
      if (ratio >= 0.75 && curDiff < 10) curDiff++;
      else if (ratio < 0.35 && curDiff > 1) curDiff--;
      localStorage.setItem("pb.game.diff.tantangan", String(curDiff));

      var scores = Array.isArray(rd("pb.game.scores")) ? rd("pb.game.scores") : [];
      scores.push({
        mode: "\ud83c\udfaf Tantangan Poin",
        skor: Math.max(0, bestScore),
        quiz: "Kelas " + S.grade + (coop() ? " \u00b7 Lawan Bos" : " \u00b7 Papan 1\u201375"),
        ts: Date.now()
      });
      scores.sort(function (a, b) { return (b.skor || 0) - (a.skor || 0); });
      localStorage.setItem("pb.game.scores", JSON.stringify(scores.slice(0, 20)));
    } catch (_) {}

    syncPortalChrome();
    pill.hidden = false;
    pill.textContent = "\u2728 +" + gainXp + " XP Portal Belajar \u00b7 menyinkronkan...";

    var uid = localStorage.getItem("pb.murid.nis") || (playerNama + "|" + playerKelas);
    if (!localStorage.getItem("pb.murid.nis") && !localStorage.getItem("pb.murid.nama")) {
      pill.textContent = "\u2728 +" + gainXp + " XP tersimpan di perangkat ini";
      return;
    }

    try {
      if (window.colabDb && window.colabDb.whenReady) await window.colabDb.whenReady();
      var diff = {};
      ["gold", "balon", "tikus", "roket", "cocok", "candy", "fish", "cyber", "petualangan", "menara", "roda", "bos", "lightbot", "tantangan"].forEach(function (k) {
        diff[k] = Math.max(1, Math.min(10, +(rd("pb.game.diff." + k) || 1)));
      });
      var entry = {
        userId: uid,
        nama: playerNama,
        kelas: playerKelas,
        xp: +(rd("pb.game.xp") || 0),
        level: Math.floor(Math.sqrt(+(rd("pb.game.xp") || 0) / 50)) + 1,
        diff: diff,
        answered: +(rd("pb.game.answered") || 0),
        correct: +(rd("pb.game.correct") || 0),
        mode: "tantangan",
        points: Math.max(0, bestScore),
        quiz: "Tantangan Poin Kelas " + S.grade,
        at: new Date().toISOString()
      };
      if (window.colabDb && window.colabDb.isReady()) {
        await window.colabDb.submissions.submit("lkpd", "game-progress", entry);
        pill.textContent = "\u2728 +" + gainXp + " XP \u00b7 Tersinkron ke Cloud Portal Belajar \u2713";
      } else {
        var r = await fetch("/api/drive/materials?submit=1", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jenis: "lkpd", itemKey: "game-progress", entry: entry })
        });
        pill.textContent = r.ok
          ? "\u2728 +" + gainXp + " XP \u00b7 Hasil terkirim ke guru/admin \u2713"
          : "\u2728 +" + gainXp + " XP tersimpan di perangkat ini";
      }
    } catch (_) {
      pill.textContent = "\u2728 +" + gainXp + " XP tersimpan di perangkat ini";
    }
  }

  /* ---------- Setup ---------- */
  function defName(i) {
    if (S.count === 1) return (playerNama && playerNama !== "Pemain") ? playerNama : "Pemain";
    return "Tim " + (i + 1);
  }
  function renderNames() {
    var h = "";
    for (var i = 0; i < S.count; i++) {
      if (!S.touched[i]) S.names[i] = defName(i);
      h += '<label for="name-' + i + '"><span class="sr">Nama tim ' + (i + 1) + '</span><input id="name-' + i +
        '" type="text" maxlength="20" value="' + esc(S.names[i]) + '" autocomplete="off"></label>';
    }
    $("names").innerHTML = h;
  }
  function updateSetupNotes() {
    $("mode-note").textContent = coop()
      ? "Semua tim menjadi satu kelas. Kumpulkan " + bossTarget() + " poin bersama sebelum soal habis untuk mengalahkan bos."
      : "Tim berebut skor tertinggi.";
    $("penalty-row").hidden = S.wager;
  }
  function applyGradeAccessControl() {
    var radios = document.querySelectorAll('#setup input[name="grade"]');
    var note = $("grade-note");
    if (!staffOk && lockedGrade) {
      S.grade = lockedGrade;
      radios.forEach(function (r) {
        var isMine = r.value === lockedGrade;
        r.checked = isMine;
        r.disabled = !isMine;
        var span = r.nextElementSibling;
        if (span) {
          var baseTxt = "Kelas " + r.value;
          span.textContent = isMine ? baseTxt : "\ud83d\udd12 " + baseTxt;
          span.title = isMine ? "Kelas akunmu aktif" : "Terkunci — khusus siswa Kelas " + r.value;
        }
      });
      if (note) {
        note.textContent = "\ud83d\udd12 Kelas terkunci otomatis sesuai akunmu (" + (playerKelas || "Kelas " + lockedGrade) + "). Tidak bisa berpindah ke kelas lain.";
      }
      return;
    }
    var radio = document.querySelector('#setup input[name="grade"][value="' + S.grade + '"]');
    if (radio) radio.checked = true;
    if (note) {
      note.textContent = staffOk ? "Mode Guru/Admin: bebas memilih semua jenjang kelas (8, 10, 11, 12)." : "";
    }
  }
  $("names").addEventListener("input", function (e) {
    var m = /^name-(\d)$/.exec(e.target.id || "");
    if (!m) return;
    S.names[+m[1]] = e.target.value;
    S.touched[+m[1]] = true;
  });
  $("setup").addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "grade") {
      if (lockedGrade && t.value !== lockedGrade) {
        applyGradeAccessControl();
        return;
      }
      S.grade = t.value;
    }
    if (t.name === "mode") S.mode = t.value;
    if (t.name === "count") { S.count = +t.value; renderNames(); }
    if (t.name === "limit") S.limit = +t.value;
    if (t.name === "base") S.base = +t.value;
    if (t.id === "wager") S.wager = t.checked;
    if (t.id === "penalty") S.penalty = t.checked;
    updateSetupNotes();
  });
  $("setup").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!staffOk && !studentOk) return;
    if (lockedGrade) S.grade = lockedGrade;
    var teams = [];
    for (var i = 0; i < S.count; i++) {
      teams.push({ name: (S.names[i] || "").trim() || defName(i), score: 0, ok: 0, no: 0, conf: null });
    }
    S.teams = teams;
    startRound();
  });
  function resetTeam(t) {
    t.score = 0; t.ok = 0; t.no = 0;
    t.conf = { 1: { n: 0, ok: 0 }, 2: { n: 0, ok: 0 }, 3: { n: 0, ok: 0 } };
  }
  function startRound() {
    if (lockedGrade) S.grade = lockedGrade;
    S.teams.forEach(resetTeam);
    S.used = {}; S.missed = {}; S.review = null; S.reviewNote = "";
    S.turn = 0; S.cur = null; S.syncedRound = false;
    var sp = $("syncPill");
    if (sp) sp.hidden = true;
    show("board");
    renderBoard();
  }

  /* ---------- Papan ---------- */
  function renderBoard() {
    if (lockedGrade) S.grade = lockedGrade;
    $("b-grade").textContent = "Kelas " + S.grade;
    $("b-left").textContent = usedCount() + " dari " + target() + " soal dijawab";

    var boss = $("boss");
    boss.hidden = !coop();
    if (coop()) {
      var tot = total(), goal = bossTarget();
      var pct = Math.max(0, Math.min(100, tot / goal * 100));
      $("boss-num").textContent = fmt(tot) + " / " + goal + " poin";
      $("boss-fill").style.width = pct + "%";
      var bar = $("boss-bar");
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", String(goal));
      bar.setAttribute("aria-valuenow", String(Math.max(0, tot)));
    }

    var multi = S.teams.length > 1;
    $("score").innerHTML = S.teams.map(function (t, i) {
      var active = multi && i === S.turn;
      return '<div class="team"' + (active ? " data-active" : "") + '><span class="tag">' +
        (active ? "Giliran" : "") + '</span><span class="name">' + esc(t.name) +
        '</span><div class="pts">' + fmt(t.score) + "</div></div>";
    }).join("");

    var h = "";
    BANDS.forEach(function (b, bi) {
      h += '<div class="band lv' + (bi + 1) + '"><div class="band-head"><span class="band-name">' + b.name +
        '</span><span class="band-range">' + b.from + "\u2013" + b.to + ' poin</span></div><div class="tiles">';
      for (var p = b.from; p <= b.to; p++) {
        var r = S.used[p];
        var label = "Poin " + p + ", " + b.name.toLowerCase() +
          (r ? (r === "ok" ? ", sudah dijawab benar" : ", sudah dijawab salah") : "");
        h += '<button type="button" class="tile' + (r ? " " + r : "") + '" data-p="' + p + '"' +
          (r ? " disabled" : "") + ' aria-label="' + label + '">' +
          (r ? '<span class="mark" aria-hidden="true">' + (r === "ok" ? "\u2713" : "\u2717") + "</span>" : "") +
          p + "</button>";
      }
      h += "</div></div>";
    });
    $("grid").innerHTML = h;
  }
  $("grid").addEventListener("click", function (e) {
    var b = e.target.closest(".tile");
    if (!b || b.disabled) return;
    openQ(+b.dataset.p, false);
  });

  $("btn-end").addEventListener("click", function () {
    var b = $("btn-end");
    if (S.endArmed) {
      clearTimeout(S.endArmed); S.endArmed = null;
      b.textContent = "Akhiri permainan";
      showResult();
    } else {
      b.textContent = "Yakin? Tekan lagi untuk mengakhiri";
      S.endArmed = setTimeout(function () { S.endArmed = null; b.textContent = "Akhiri permainan"; }, 3500);
    }
  });

  /* ---------- Soal (native <dialog> Top Layer) ---------- */
  function openQ(p, review) {
    var it = questionFor(p);
    if (!it) return;
    var bi = bandIndex(p);
    var opts = shuffle([{ t: it.a, ok: true }].concat(it.w.map(function (t) { return { t: t, ok: false }; })));
    var limit = (!review && S.base) ? S.base + bi * 5 : 0;
    S.cur = { p: p, bi: bi, opts: opts, answered: false, limit: limit, end: 0, picked: -1, review: !!review };

    var m = $("modal");
    m.style.setProperty("--lv", "var(--l" + (bi + 1) + ")");
    $("q-chip").textContent = review ? "Latihan \u00b7 " + it.m : it.m + " \u00b7 " + p + " poin";
    $("q-team").textContent = review
      ? "Sisa " + S.review.queue.length + " soal"
      : (S.teams.length > 1 ? "Giliran: " + S.teams[S.turn].name : S.teams[S.turn].name);
    $("q-diff").textContent = "Tingkat: " + BANDS[bi].name + (review ? " (angka " + p + ")" : "");
    $("q-text").textContent = it.q;
    $("q-opts").innerHTML = opts.map(function (o, i) {
      return '<button type="button" class="opt" data-i="' + i + '"><span class="ltr">' + LETTERS[i] +
        '</span><span class="txt">' + esc(o.t) + '</span><span class="flag"></span></button>';
    }).join("");
    $("q-feedback").replaceChildren();
    $("q-wager").hidden = true;
    if (S.wager && !review) {
      for (var lv = 1; lv <= 3; lv++) {
        $("wg" + lv).textContent = "Benar +" + (p * lv) + " \u00b7 salah " + (WAGER_LOSS[lv] ? "\u2212" + (p * WAGER_LOSS[lv]) : "0");
      }
    }
    $("q-next").hidden = true;
    $("q-quit").hidden = !review;
    $("timer-row").hidden = !limit;
    if (typeof m.showModal === "function") {
      if (!m.open) m.showModal();
    } else {
      m.setAttribute("open", "");
    }
    m.scrollTop = 0;
    $("q-text").focus();
    if (limit) startTimer();
  }
  function startTimer() {
    var q = S.cur;
    q.end = Date.now() + q.limit * 1000;
    tick();
    S.timerId = setInterval(tick, 100);
  }
  function stopTimer() { if (S.timerId) { clearInterval(S.timerId); S.timerId = null; } }
  function tick() {
    var q = S.cur;
    if (!q || q.answered) return;
    var left = Math.max(0, q.end - Date.now());
    $("timer-bar").style.width = (left / (q.limit * 1000) * 100) + "%";
    var secs = Math.ceil(left / 1000);
    var tt = $("timer-text");
    tt.textContent = secs + " dtk";
    tt.classList.toggle("low", secs <= 5);
    if (left <= 0) answer(q.picked, 1);
  }

  function pick(i) {
    var q = S.cur;
    if (!q || q.answered) return;
    if (S.wager && !q.review) {
      q.picked = i;
      $("q-opts").querySelectorAll(".opt").forEach(function (b, k) { b.classList.toggle("picked", k === i); });
      $("q-wager").hidden = false;
    } else {
      answer(i, 1);
    }
  }
  $("q-opts").addEventListener("click", function (e) {
    var b = e.target.closest(".opt");
    if (b) pick(+b.dataset.i);
  });
  $("q-wager").addEventListener("click", function (e) {
    var b = e.target.closest(".wbtn");
    if (!b || !S.cur || S.cur.answered || S.cur.picked < 0) return;
    answer(S.cur.picked, +b.dataset.lv);
  });
  document.addEventListener("keydown", function (e) {
    var m = $("modal");
    if (!(m.open || m.hasAttribute("open")) || !S.cur || S.cur.answered) return;
    if (e.isComposing || e.keyCode === 229) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
    var k = e.key.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(map, k)) { e.preventDefault(); pick(map[k]); }
  });

  $("modal").addEventListener("cancel", function (e) {
    if (!S.cur || !S.cur.answered) {
      e.preventDefault();
      return;
    }
  });
  $("modal").addEventListener("close", function () {
    if (S.cur) advanceAfterModal();
  });

  function answer(i, lv) {
    var q = S.cur;
    if (!q || q.answered) return;
    q.answered = true;
    stopTimer();
    $("q-wager").hidden = true;
    var ok = i >= 0 && q.opts[i].ok;
    var team = S.teams[S.turn];
    var delta = 0, minus = 0;

    if (ok) goodSfx();
    else badSfx();

    if (q.review) {
      var qu = S.review.queue;
      if (ok) { qu.shift(); delete S.missed[q.p]; }
      else qu.push(qu.shift());
    } else {
      if (S.wager) {
        delta = ok ? q.p * lv : -q.p * WAGER_LOSS[lv];
        team.conf[lv].n++;
        if (ok) team.conf[lv].ok++;
      } else if (ok) {
        delta = q.p;
      } else if (S.penalty) {
        delta = -Math.floor(q.p / 2);
      }
      if (ok) team.ok++; else team.no++;
      team.score += delta;
      S.used[q.p] = ok ? "ok" : "no";
      if (!ok) S.missed[q.p] = true;
      minus = delta < 0 ? -delta : 0;
    }

    var correctIdx = 0;
    var btns = $("q-opts").querySelectorAll(".opt");
    q.opts.forEach(function (o, k) {
      var b = btns[k];
      b.disabled = true;
      b.classList.remove("picked");
      if (o.ok) {
        correctIdx = k;
        b.classList.add("right");
        b.querySelector(".flag").textContent = "Benar";
      } else if (k === i) {
        b.classList.add("wrong");
        b.querySelector(".flag").textContent = "Pilihanmu";
      } else {
        b.classList.add("dim");
      }
    });

    var who = coop() ? "Kelas" : team.name;
    var tag = (S.wager && !q.review) ? " (" + WAGER_NAMES[lv] + ")" : "";
    var html;
    if (ok) {
      html = q.review
        ? '<p class="fb good"><strong>Benar!</strong> Soal ini sudah dikuasai.</p>'
        : '<p class="fb good"><strong>Benar!</strong> ' + esc(who) + " mendapat +" + delta + " poin" + tag + ".</p>";
    } else {
      html = '<p class="fb bad"><strong>' + (i < 0 ? "Waktu habis." : "Belum tepat.") + "</strong> Jawaban yang benar: " +
        LETTERS[correctIdx] + ". " + esc(q.opts[correctIdx].t) +
        (q.review ? ". Soal ini akan muncul lagi." : (minus > 0 ? ". Poin berkurang " + minus + tag + "." : "")) + "</p>";
    }
    var ex = explFor(q.p);
    if (ex) html += '<p class="expl"><strong>Penjelasan.</strong> ' + esc(ex) + "</p>";
    $("q-feedback").innerHTML = html;

    var nx = $("q-next");
    if (q.review) nx.textContent = S.review.queue.length ? "Lanjut" : "Selesai latihan";
    else nx.textContent = gameOver() ? "Lihat hasil" : "Lanjut";
    nx.hidden = false;
    nx.focus();
  }
  function closeModal() {
    var m = $("modal");
    var wasReview = S.cur && S.cur.review;
    S.cur = null;
    if (typeof m.close === "function" && m.open) m.close();
    else m.removeAttribute("open");
    return wasReview;
  }
  function advanceAfterModal() {
    var wasReview = closeModal();
    if (wasReview) {
      if (S.review && S.review.queue.length) { openQ(S.review.queue[0], true); return; }
      S.review = null;
      S.reviewNote = "Semua soal yang tadi salah sudah dijawab benar.";
      showResult();
      return;
    }
    S.turn = (S.turn + 1) % S.teams.length;
    if (gameOver()) { showResult(); return; }
    renderBoard();
    var t = document.querySelector(".tile:not([disabled])");
    if (t) t.focus();
  }
  $("q-next").addEventListener("click", advanceAfterModal);
  $("q-quit").addEventListener("click", function () {
    closeModal();
    S.review = null;
    S.reviewNote = "Latihan dihentikan sebelum semua soal selesai.";
    showResult();
  });

  /* ---------- Hasil ---------- */
  function showResult() {
    show("result");
    var teams = S.teams;
    var tot = total();
    var title, sub = "";
    var best = Math.max.apply(null, teams.map(function (t) { return t.score; }));
    if (coop()) {
      title = bossDown() ? "Kelas menang!" : "Bos menang kali ini";
      sub = "Skor kelas " + fmt(tot) + " dari target " + bossTarget() + " poin.";
    } else {
      var winners = teams.filter(function (t) { return t.score === best; });
      if (teams.length === 1) title = "Skor akhir: " + fmt(teams[0].score);
      else if (winners.length > 1) title = "Hasil seri";
      else title = winners[0].name + " menang!";
    }
    $("r-title").textContent = title;
    $("r-sub").hidden = !sub;
    $("r-sub").textContent = sub;

    var sorted = teams.toSorted(function (a, b) { return b.score - a.score; });
    $("rank").innerHTML = sorted.map(function (t) {
      var rank = 1 + teams.filter(function (o) { return o.score > t.score; }).length;
      var first = rank === 1 && teams.length > 1 && !coop();
      return '<li class="' + (first ? "first" : "") + '"><span class="no">' + rank +
        '</span><span class="who"><b>' + esc(t.name) + "</b><small>" + t.ok + " benar \u00b7 " + t.no +
        ' salah</small></span><span class="total">' + fmt(t.score) + "</span></li>";
    }).join("");

    if (!S.syncedRound) {
      S.syncedRound = true;
      var sumOk = teams.reduce(function (s, t) { return s + t.ok; }, 0);
      var sumNo = teams.reduce(function (s, t) { return s + t.no; }, 0);
      var repScore = coop() ? tot : best;
      recordPortalProgress(repScore, sumOk, sumNo);
    }

    var c = { 1: { n: 0, ok: 0 }, 2: { n: 0, ok: 0 }, 3: { n: 0, ok: 0 } };
    teams.forEach(function (t) {
      if (!t.conf) return;
      for (var lv = 1; lv <= 3; lv++) { c[lv].n += t.conf[lv].n; c[lv].ok += t.conf[lv].ok; }
    });
    var cn = c[1].n + c[2].n + c[3].n;
    var calib = $("r-calib");
    if (S.wager && cn > 0) {
      var rows = "";
      for (var lv = 1; lv <= 3; lv++) {
        rows += "<li><span>" + WAGER_NAMES[lv] + "</span><span>" +
          (c[lv].n ? c[lv].ok + " dari " + c[lv].n + " benar (" + Math.round(c[lv].ok / c[lv].n * 100) + "%)" : "tidak dipilih") +
          "</span></li>";
      }
      calib.innerHTML = "<h3>Ketepatan keyakinan</h3><ul>" + rows + "</ul>" +
        "<p>Patokan: pilih Yakin kalau peluang benarmu di atas sekitar 2 dari 3, dan Cukup yakin kalau di atas separuh. Kalau Yakin sering salah, turunkan keyakinan di soal serupa.</p>";
      calib.hidden = false;
    } else {
      calib.hidden = true;
    }

    var missedN = Object.keys(S.missed).length;
    var box = $("r-review");
    if (missedN > 0 || S.reviewNote) {
      box.hidden = false;
      $("r-review-text").textContent = missedN > 0
        ? (S.reviewNote ? S.reviewNote + " " : "") + "Masih ada " + missedN + " soal yang belum benar. Latihan tidak mengubah skor dan menampilkan penjelasan tiap soal."
        : S.reviewNote;
      $("btn-review").hidden = missedN === 0;
      $("btn-review").textContent = "Latihan " + missedN + " soal yang salah";
    } else {
      box.hidden = true;
    }
    $("r-title").focus();
  }
  $("btn-review").addEventListener("click", function () {
    var list = Object.keys(S.missed).map(Number);
    if (!list.length) return;
    S.review = { queue: shuffle(list) };
    S.reviewNote = "";
    openQ(S.review.queue[0], true);
  });
  $("btn-again").addEventListener("click", startRound);
  $("btn-setup").addEventListener("click", function () { show("setup"); });

  syncPortalChrome();
  if (!staffOk && !studentOk) {
    show("locked");
  } else if (!staffOk && !lockedGrade) {
    $("lock-title").textContent = "Kelas Akun Diperlukan";
    $("lock-desc").textContent = "Akun siswa harus memiliki kelas terdaftar (VIII, X, XI, atau XII) agar soal terkunci otomatis ke jenjangmu.";
    var cta = $("lock-cta");
    if (cta) { cta.href = "/dashboard-murid.html"; cta.textContent = "Buka Dashboard Siswa \u2192"; }
    show("locked");
  } else {
    applyGradeAccessControl();
    renderNames();
    updateSetupNotes();
    show("setup");
  }
})();
