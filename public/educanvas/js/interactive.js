/* EduCanvas HTML — Classroom Interactive Controls, Drawers, Timer & Web Audio */
(function (w, d) {
  'use strict';

  var EC = w.EduCanvas;
  var esc = EC.esc;

  // Countdown Timer + Web Audio API Chime (0 external files)
  var timer = {
    totalSec: 120,
    leftSec: 120,
    running: false,
    intervalId: null,
    ac: null
  };

  function playChime() {
    try {
      var Ctx = w.AudioContext || w.webkitAudioContext;
      if (!Ctx) return;
      timer.ac = timer.ac || new Ctx();
      var notes = [587.33, 783.99, 1046.5];
      notes.forEach(function (freq, idx) {
        var t0 = timer.ac.currentTime + idx * 0.14;
        var osc = timer.ac.createOscillator();
        var gain = timer.ac.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.18, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
        osc.connect(gain).connect(timer.ac.destination);
        osc.start(t0);
        osc.stop(t0 + 0.34);
      });
    } catch (_) {}
  }

  function fmtSec(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function paintTimer() {
    var clock = d.getElementById('ec-timer-clock');
    var playBtn = d.getElementById('ec-timer-play');
    if (clock) {
      clock.textContent = fmtSec(timer.leftSec);
      clock.classList.toggle('is-done', timer.leftSec === 0);
    }
    if (playBtn) playBtn.textContent = timer.running ? '⏸ Jeda' : '▶ Mulai';
  }

  function stopTimerInterval() {
    timer.running = false;
    if (timer.intervalId) { clearInterval(timer.intervalId); timer.intervalId = null; }
  }

  function setTimerDuration(sec) {
    stopTimerInterval();
    timer.totalSec = Math.max(5, Math.min(3600, sec));
    timer.leftSec = timer.totalSec;
    paintTimer();
  }

  function toggleTimerPlay() {
    if (timer.running) {
      stopTimerInterval();
      paintTimer();
      return;
    }
    if (timer.leftSec <= 0) timer.leftSec = timer.totalSec;
    timer.running = true;
    paintTimer();
    timer.intervalId = setInterval(function () {
      if (timer.leftSec > 0) {
        timer.leftSec -= 1;
        paintTimer();
        if (timer.leftSec === 0) {
          stopTimerInterval();
          paintTimer();
          playChime();
          EC.toast('⏱ Waktu timer habis!');
        }
      }
    }, 1000);
  }

  function openBookDrawer() {
    var sl = EC.currentSlide();
    if (!sl || !sl.textbookDrawer) return;
    var titleEl = d.getElementById('ec-book-title');
    var srcEl = d.getElementById('ec-book-src');
    var bodyEl = d.getElementById('ec-book-body');
    if (titleEl) titleEl.textContent = sl.textbookDrawer.summaryTitle || 'Bedah Buku';
    if (srcEl) srcEl.textContent = sl.textbookDrawer.source || 'Referensi Buku Teks';
    if (bodyEl) bodyEl.innerHTML = EC.renderTextbookSectionsHtml(sl.textbookDrawer);
    EC.openDialog('ec-book-dlg');
  }

  function openTeacherDrawer() {
    if (EC.state.studentSafe) return;
    var sl = EC.currentSlide();
    if (!sl) return;
    var g = sl.teacherGuide || {};
    var bodyEl = d.getElementById('ec-teacher-body');
    if (bodyEl) {
      bodyEl.innerHTML =
        '<div class="ec-bento-card">' +
          '<span class="ec-badge-pill ec-card-amber">Estimasi: ' + esc(sl.durationMin || '-') + ' menit</span>' +
          '<h3 style="margin:0">🎙 Skrip Arahan Guru</h3>' +
          '<p style="margin:0;font-size:15px;line-height:1.55">' + esc(g.script || 'Belum ada catatan arahan pada slide ini.') + '</p>' +
        '</div>' +
        '<div class="ec-bento-card ec-card-coral">' +
          '<h3 style="margin:0">⚠️ Potensi Miskonsepsi Siswa</h3>' +
          '<p style="margin:0;font-size:15px;line-height:1.55">' + esc(g.misconception || '-') + '</p>' +
        '</div>' +
        (g.answerKey ? '<div class="ec-bento-card ec-card-mint"><h3 style="margin:0">🔑 Kunci Jawaban</h3><p style="margin:0;font-size:15px;line-height:1.55">' + esc(g.answerKey) + '</p></div>' : '') +
        '<div class="ec-bento-card ec-card-blue">' +
          '<h3 style="margin:0">➡ Kalimat Transisi ke Slide Berikutnya</h3>' +
          '<p style="margin:0;font-size:15px;line-height:1.55">' + esc(g.transition || '-') + '</p>' +
        '</div>';
    }
    EC.openDialog('ec-teacher-dlg');
  }

  function bindSlideInteractions(container) {
    var sl = EC.currentSlide();
    if (!sl) return;

    container.querySelectorAll('[data-action]').forEach(function (el) {
      el.addEventListener('click', function () {
        var act = el.getAttribute('data-action');
        if (act === 'next-slide') EC.setSlide(EC.state.slideIndex + 1);
        else if (act === 'open-book') openBookDrawer();
        else if (act === 'step-reveal') EC.stepReveal(false);
        else if (act === 'reveal-all') EC.stepReveal(true);
        else if (act === 'toggle-hook') {
          EC.state.hookRevealed[sl.id] = !EC.state.hookRevealed[sl.id];
          EC.renderStage();
        } else if (act === 'flip-card') {
          var key = el.getAttribute('data-flip-key');
          EC.state.flippedCards[key] = !EC.state.flippedCards[key];
          EC.renderStage();
        } else if (act === 'lab-tab') {
          EC.state.labState[sl.id].activeTab = el.getAttribute('data-tab-id');
          EC.renderStage();
        } else if (act === 'sim-push') {
          var stP = EC.state.labState[sl.id];
          stP.simItems.push('Data_' + (stP.simItems.length + 1 + Math.floor(Math.random() * 9)));
          EC.renderStage();
        } else if (act === 'sim-pop') {
          var stPop = EC.state.labState[sl.id];
          stPop.lastOut = stPop.simItems.length ? stPop.simItems.pop() + ' (Stack Pop / LIFO)' : 'Underflow (Kosong!)';
          EC.renderStage();
        } else if (act === 'sim-deq') {
          var stD = EC.state.labState[sl.id];
          stD.lastOut = stD.simItems.length ? stD.simItems.shift() + ' (Queue Dequeue / FIFO)' : 'Underflow (Kosong!)';
          EC.renderStage();
        } else if (act === 'sim-reset') {
          var stR = EC.state.labState[sl.id];
          stR.simItems = ['Data_1', 'Data_2'];
          stR.lastOut = '-';
          EC.renderStage();
        } else if (act === 'classify-pick') {
          var stC = EC.state.labState[sl.id];
          stC.classifyPicked[el.getAttribute('data-item')] = el.getAttribute('data-bucket');
          stC.classifyChecked = false;
          EC.renderStage();
        } else if (act === 'classify-check') {
          EC.state.labState[sl.id].classifyChecked = true;
          EC.renderStage();
        } else if (act === 'sort-up' || act === 'sort-down') {
          var idx = Number(el.getAttribute('data-idx'));
          var arr = EC.state.labState[sl.id].sortOrder;
          var swapIdx = act === 'sort-up' ? idx - 1 : idx + 1;
          if (swapIdx >= 0 && swapIdx < arr.length) {
            var tmp = arr[idx]; arr[idx] = arr[swapIdx]; arr[swapIdx] = tmp;
            EC.state.labState[sl.id].sortChecked = false;
            EC.renderStage();
          }
        } else if (act === 'sort-check') {
          EC.state.labState[sl.id].sortChecked = true;
          EC.renderStage();
        } else if (act === 'quiz-hint') {
          EC.state.quizState[sl.id].showHint = !EC.state.quizState[sl.id].showHint;
          EC.renderStage();
        } else if (act === 'quiz-pick') {
          var qSt = EC.state.quizState[sl.id];
          var curQ = (sl.questions || [])[qSt.idx];
          var chosen = Number(el.getAttribute('data-opt-idx'));
          qSt.picked = chosen;
          if (!qSt.answeredMap[qSt.idx]) {
            qSt.answeredMap[qSt.idx] = true;
            if (curQ && chosen === curQ.answer) qSt.score += 1;
          }
          EC.renderStage();
        } else if (act === 'quiz-next') {
          var qN = EC.state.quizState[sl.id];
          qN.idx = Math.min((sl.questions || []).length - 1, qN.idx + 1);
          qN.picked = null;
          qN.showHint = false;
          EC.renderStage();
        } else if (act === 'quiz-prev') {
          var qPr = EC.state.quizState[sl.id];
          qPr.idx = Math.max(0, qPr.idx - 1);
          qPr.picked = null;
          qPr.showHint = false;
          EC.renderStage();
        } else if (act === 'quiz-retry') {
          EC.state.quizState[sl.id] = { idx: 0, picked: null, showHint: false, score: 0, answeredMap: {} };
          EC.renderStage();
        } else if (act === 'ref-pick') {
          EC.state.reflectionState[sl.id + '_ref'] = Number(el.getAttribute('data-idx'));
          EC.toast('Pilihan refleksi dicatat!');
          EC.renderStage();
        } else if (act === 'tier-pick') {
          EC.state.reflectionState[sl.id + '_tier'] = Number(el.getAttribute('data-idx'));
          EC.toast('Misi tantangan mandiri dipilih!');
          EC.renderStage();
        }
      });
    });

    if (EC.state.spotlightOn) {
      container.querySelectorAll('.ec-bento-card[data-card-idx]').forEach(function (card) {
        card.addEventListener('click', function () {
          var cIdx = Number(card.getAttribute('data-card-idx'));
          EC.state.spotlightCardIdx = EC.state.spotlightCardIdx === cIdx ? null : cIdx;
          EC.renderStage();
        });
      });
    }
  }

  function bindToolbar() {
    var byId = function (id) { return d.getElementById(id); };
    if (byId('ec-btn-prev')) byId('ec-btn-prev').addEventListener('click', function () { EC.setSlide(EC.state.slideIndex - 1); });
    if (byId('ec-btn-next')) byId('ec-btn-next').addEventListener('click', function () { EC.stepReveal(false); });
    if (byId('ec-btn-spotlight')) byId('ec-btn-spotlight').addEventListener('click', function () {
      EC.state.spotlightOn = !EC.state.spotlightOn;
      EC.state.spotlightCardIdx = null;
      EC.renderStage();
      EC.syncChrome();
    });
    if (byId('ec-btn-mode')) byId('ec-btn-mode').addEventListener('click', function () {
      EC.setMode(EC.state.mode === 'present' ? 'reader' : 'present');
    });
    if (byId('ec-btn-print')) byId('ec-btn-print').addEventListener('click', function () { w.print(); });
    if (byId('ec-btn-teacher')) byId('ec-btn-teacher').addEventListener('click', openTeacherDrawer);
    if (byId('ec-btn-timer')) byId('ec-btn-timer').addEventListener('click', function () {
      var pop = byId('ec-timer-pop');
      var aPop = byId('ec-annot-pop');
      if (aPop) aPop.hidden = true;
      if (pop) pop.hidden = !pop.hidden;
    });
    if (byId('ec-timer-pop')) {
      byId('ec-timer-pop').querySelectorAll('[data-preset-sec]').forEach(function (btn) {
        btn.addEventListener('click', function () { setTimerDuration(Number(btn.getAttribute('data-preset-sec'))); });
      });
      if (byId('ec-timer-play')) byId('ec-timer-play').addEventListener('click', toggleTimerPlay);
      if (byId('ec-timer-reset')) byId('ec-timer-reset').addEventListener('click', function () { setTimerDuration(timer.totalSec); });
      if (byId('ec-timer-custom-btn')) byId('ec-timer-custom-btn').addEventListener('click', function () {
        var mins = Number((byId('ec-timer-custom-min') && byId('ec-timer-custom-min').value) || 0);
        if (mins > 0) setTimerDuration(Math.round(mins * 60));
      });
    }
    paintTimer();
  }

  w.EduCanvas = Object.assign(w.EduCanvas || {}, {
    openBookDrawer: openBookDrawer,
    openTeacherDrawer: openTeacherDrawer,
    bindSlideInteractions: bindSlideInteractions,
    bindToolbar: bindToolbar
  });
})(window, document);
