/* EduCanvas HTML — Core State Engine, 16:9 Stage Scaler, Shortcuts & Validator */
(function (w, d) {
  'use strict';

  var STORAGE_KEY = 'educanvas.draft.v1';
  var VALID_THEMES = ['ocean-blue', 'royal-violet', 'emerald-tech', 'sunset-orange'];
  var VALID_TYPES = ['cover', 'roadmap', 'hook', 'concept', 'comparison', 'minilab', 'quiz', 'summary', 'reflection'];
  var VALID_CUES = ['SIMAK', 'DISKUSI', 'JAWAB', 'PRAKTIK'];

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function safeGet(key) {
    try { return w.localStorage ? w.localStorage.getItem(key) : null; } catch (_) { return null; }
  }

  function safeSet(key, val) {
    try { if (w.localStorage) w.localStorage.setItem(key, val); } catch (_) {}
  }

  function deepClone(obj) {
    if (typeof structuredClone === 'function') return structuredClone(obj);
    return JSON.parse(JSON.stringify(obj));
  }

  function validateLesson(data) {
    var errs = [];
    if (!data || typeof data !== 'object') {
      return { ok: false, errors: ['Root JSON harus berupa objek.'] };
    }
    if (!data.meta || typeof data.meta !== 'object') errs.push('Properti meta wajib ada.');
    else {
      if (!data.meta.title) errs.push('meta.title wajib diisi.');
      if (data.meta.theme && VALID_THEMES.indexOf(data.meta.theme) === -1) {
        errs.push('meta.theme harus salah satu dari: ' + VALID_THEMES.join(', '));
      }
    }
    if (!Array.isArray(data.slides) || !data.slides.length) {
      errs.push('slides harus berupa array dengan minimal 1 slide.');
    } else {
      data.slides.forEach(function (sl, idx) {
        var prefix = 'slides[' + idx + ']';
        if (!sl || typeof sl !== 'object') { errs.push(prefix + ' bukan objek valid.'); return; }
        if (VALID_TYPES.indexOf(sl.type) === -1) {
          errs.push(prefix + '.type "' + sl.type + '" tidak dikenal (' + VALID_TYPES.join('/') + ').');
        }
        if (!sl.title) errs.push(prefix + '.title wajib diisi.');
        if (sl.cue && VALID_CUES.indexOf(sl.cue) === -1) {
          errs.push(prefix + '.cue harus: ' + VALID_CUES.join(', '));
        }
      });
    }
    return { ok: errs.length === 0, errors: errs };
  }

  var state = {
    lesson: null,
    slideIndex: 0,
    revealCount: 0,
    mode: 'present',
    spotlightOn: false,
    spotlightCardIdx: null,
    studentSafe: !!w.__EC_STUDENT_SAFE__,
    standalone: !!w.__EC_STANDALONE__,
    scale: 1,
    flippedCards: {},
    hookRevealed: {},
    quizState: {},
    labState: {},
    reflectionState: {},
    annotations: {},
    drawTool: 'none',
    drawColor: '#EF4444'
  };

  function toast(msg) {
    var old = d.getElementById('ec-toast');
    if (old) old.remove();
    var el = d.createElement('div');
    el.id = 'ec-toast';
    el.className = 'ec-toast';
    el.setAttribute('role', 'status');
    el.textContent = msg;
    d.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 2800);
  }

  function applyTheme(themeName) {
    var t = VALID_THEMES.indexOf(themeName) !== -1 ? themeName : 'ocean-blue';
    d.documentElement.setAttribute('data-theme', t);
    if (state.lesson && state.lesson.meta) state.lesson.meta.theme = t;
  }

  function getMaxSteps(slide) {
    if (!slide) return 0;
    if (slide.progressiveReveal && Array.isArray(slide.cards)) return slide.cards.length;
    return 0;
  }

  function currentSlide() {
    if (!state.lesson || !Array.isArray(state.lesson.slides)) return null;
    return state.lesson.slides[state.slideIndex] || state.lesson.slides[0] || null;
  }

  function scaleStage() {
    var vp = d.getElementById('ec-viewport');
    var frame = d.getElementById('ec-stage-frame');
    if (!vp || !frame || state.mode !== 'present') return;
    var cs = w.getComputedStyle(vp);
    var padX = parseFloat(cs.paddingLeft || 0) + parseFloat(cs.paddingRight || 0);
    var padY = parseFloat(cs.paddingTop || 0) + parseFloat(cs.paddingBottom || 0);
    var availW = Math.max(280, vp.clientWidth - padX);
    var availH = Math.max(200, vp.clientHeight - padY);
    var s = Math.min(availW / 1280, availH / 720, 1.35);
    state.scale = s;
    frame.style.transform = 'translate(-50%, -50%) scale(' + s.toFixed(4) + ')';
  }

  function setMode(nextMode) {
    state.mode = nextMode === 'reader' ? 'reader' : 'present';
    d.body.setAttribute('data-mode', state.mode);
    if (state.mode === 'reader') {
      if (w.EduCanvas.Annotation) w.EduCanvas.Annotation.setTool('none');
      if (w.EduCanvas.renderReader) w.EduCanvas.renderReader();
    } else {
      scaleStage();
      if (w.EduCanvas.renderStage) w.EduCanvas.renderStage();
    }
    syncChrome();
  }

  function setSlide(idx) {
    if (!state.lesson || !state.lesson.slides.length) return;
    var max = state.lesson.slides.length - 1;
    var next = Math.max(0, Math.min(max, idx));
    if (w.EduCanvas.Annotation) w.EduCanvas.Annotation.saveCurrent();
    state.slideIndex = next;
    state.spotlightCardIdx = null;
    var sl = currentSlide();
    var steps = getMaxSteps(sl);
    state.revealCount = steps > 0 ? 1 : 0;
    if (w.EduCanvas.renderStage) w.EduCanvas.renderStage();
    if (w.EduCanvas.Annotation) w.EduCanvas.Annotation.restoreCurrent();
    syncChrome();
  }

  function stepReveal(all) {
    var sl = currentSlide();
    var maxSteps = getMaxSteps(sl);
    if (!maxSteps) {
      setSlide(state.slideIndex + 1);
      return;
    }
    if (all) {
      state.revealCount = maxSteps;
    } else if (state.revealCount < maxSteps) {
      state.revealCount += 1;
    } else {
      setSlide(state.slideIndex + 1);
      return;
    }
    if (w.EduCanvas.renderStage) w.EduCanvas.renderStage();
    syncChrome();
  }

  function syncChrome() {
    var meta = (state.lesson && state.lesson.meta) || {};
    var slides = (state.lesson && state.lesson.slides) || [];
    var bt = d.getElementById('ec-brand-title');
    var bs = d.getElementById('ec-brand-sub');
    var cnt = d.getElementById('ec-slide-counter');
    if (bt) bt.textContent = meta.title || 'EduCanvas HTML';
    if (bs) bs.textContent = [meta.subject, meta.grade, meta.meeting].filter(Boolean).join(' · ');
    if (cnt) cnt.textContent = (state.slideIndex + 1) + ' / ' + slides.length;

    // Phase progress pills
    var phaseWrap = d.getElementById('ec-phases');
    if (phaseWrap && slides.length) {
      var seen = [];
      slides.forEach(function (sl, idx) {
        var ph = sl.phase || 'Materi';
        var existing = seen.find(function (x) { return x.name === ph; });
        if (!existing) seen.push({ name: ph, firstIdx: idx, lastIdx: idx });
        else existing.lastIdx = idx;
      });
      phaseWrap.innerHTML = seen.map(function (p) {
        var isCur = state.slideIndex >= p.firstIdx && state.slideIndex <= p.lastIdx;
        var isDone = state.slideIndex > p.lastIdx;
        return '<button type="button" class="ec-phase-pill' + (isCur ? ' is-active' : '') + (isDone ? ' is-done' : '') + '" data-jump-idx="' + p.firstIdx + '">' + esc(p.name) + '</button>';
      }).join('');
      phaseWrap.querySelectorAll('[data-jump-idx]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          setSlide(Number(btn.getAttribute('data-jump-idx')));
        });
      });
    }

    var prevBtn = d.getElementById('ec-btn-prev');
    var nextBtn = d.getElementById('ec-btn-next');
    if (prevBtn) prevBtn.disabled = state.slideIndex <= 0;
    if (nextBtn) nextBtn.disabled = state.slideIndex >= slides.length - 1;

    var modeBtn = d.getElementById('ec-btn-mode');
    if (modeBtn) {
      var span = modeBtn.querySelector('.ec-btn-label');
      if (span) span.textContent = state.mode === 'present' ? 'Baca & PDF' : 'Presentasi';
      modeBtn.setAttribute('aria-pressed', state.mode === 'reader' ? 'true' : 'false');
    }

    var spotBtn = d.getElementById('ec-btn-spotlight');
    if (spotBtn) {
      spotBtn.classList.toggle('is-active', state.spotlightOn);
      spotBtn.setAttribute('aria-pressed', state.spotlightOn ? 'true' : 'false');
    }

    var printBtn = d.getElementById('ec-btn-print');
    if (printBtn) printBtn.hidden = state.mode !== 'reader';

    var teacherBtn = d.getElementById('ec-btn-teacher');
    var editorBtn = d.getElementById('ec-btn-editor');
    var exportBtn = d.getElementById('ec-btn-export');
    if (state.studentSafe) {
      if (teacherBtn) teacherBtn.hidden = true;
      if (editorBtn) editorBtn.hidden = true;
      if (exportBtn) exportBtn.hidden = true;
    }
  }

  function loadLesson(lessonObj, persistDraft) {
    var v = validateLesson(lessonObj);
    if (!v.ok) {
      toast('JSON materi belum valid: ' + v.errors[0]);
      return false;
    }
    var copy = deepClone(lessonObj);
    if (state.studentSafe && Array.isArray(copy.slides)) {
      copy.slides.forEach(function (sl) { delete sl.teacherGuide; });
    }
    state.lesson = copy;
    state.slideIndex = 0;
    state.flippedCards = {};
    state.hookRevealed = {};
    state.quizState = {};
    state.labState = {};
    state.reflectionState = {};
    state.annotations = {};
    applyTheme(copy.meta && copy.meta.theme);
    if (persistDraft && !state.studentSafe && !state.standalone) {
      safeSet(STORAGE_KEY, JSON.stringify(copy));
    }
    var titleEl = d.querySelector('title');
    if (titleEl && copy.meta && copy.meta.title) {
      titleEl.textContent = copy.meta.title + ' — EduCanvas HTML';
    }
    setSlide(0);
    if (state.mode === 'reader' && w.EduCanvas.renderReader) w.EduCanvas.renderReader();
    return true;
  }

  function wireDialogDismiss(dlg) {
    if (!dlg || dlg.dataset.ecWired) return;
    dlg.dataset.ecWired = '1';
    if (typeof HTMLDialogElement === 'undefined' || !('closedBy' in HTMLDialogElement.prototype)) {
      var pressedOutside = false;
      var outside = function (e) {
        var r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      dlg.addEventListener('pointerdown', function (e) { pressedOutside = outside(e); });
      dlg.addEventListener('pointerup', function (e) { if (pressedOutside && outside(e)) dlg.close(); });
    }
  }

  function openDialog(id) {
    var dlg = d.getElementById(id);
    if (!dlg) return;
    wireDialogDismiss(dlg);
    if (!dlg.open && typeof dlg.showModal === 'function') dlg.showModal();
  }

  function closeDialog(id) {
    var dlg = d.getElementById(id);
    if (dlg && dlg.open) dlg.close();
  }

  function initInitialLesson() {
    var embeddedEl = d.getElementById('ec-embedded-lesson');
    if (embeddedEl && embeddedEl.textContent.trim()) {
      try {
        var parsed = JSON.parse(embeddedEl.textContent);
        if (loadLesson(parsed, false)) return;
      } catch (_) {}
    }
    if (!state.standalone && !state.studentSafe) {
      var hostInitial = safeGet('educanvas.rpp.lesson');
      if (hostInitial) {
        try {
          if (loadLesson(JSON.parse(hostInitial), true)) return;
        } catch (_) {}
      }
      var draft = safeGet(STORAGE_KEY);
      if (draft) {
        try {
          if (loadLesson(JSON.parse(draft), false)) return;
        } catch (_) {}
      }
    }
    if (w.EC_SAMPLE_LESSON) loadLesson(w.EC_SAMPLE_LESSON, false);
  }

  function bindGlobalEvents() {
    var vp = d.getElementById('ec-viewport');
    if (vp && typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(scaleStage).observe(vp);
    }
    w.addEventListener('resize', scaleStage);

    d.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;
      var anyOpen = d.querySelector('dialog[open]');
      if (anyOpen) return;

      if (e.key === 'ArrowRight' || (e.key === ' ' && tag !== 'BUTTON')) {
        if (state.mode !== 'present') return;
        e.preventDefault();
        stepReveal(false);
      } else if (e.key === 'ArrowLeft') {
        if (state.mode !== 'present') return;
        e.preventDefault();
        setSlide(state.slideIndex - 1);
      } else if ((e.key === 'g' || e.key === 'G') && !state.studentSafe) {
        e.preventDefault();
        if (w.EduCanvas.openTeacherDrawer) w.EduCanvas.openTeacherDrawer();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        if (w.EduCanvas.Annotation) w.EduCanvas.Annotation.togglePalette();
      } else if (e.key === 'Escape' && state.spotlightOn) {
        state.spotlightOn = false;
        state.spotlightCardIdx = null;
        if (w.EduCanvas.renderStage) w.EduCanvas.renderStage();
        syncChrome();
      }
    });
  }

  var _initialized = false;
  function init() {
    if (_initialized) return;
    if (!w.EduCanvas || typeof w.EduCanvas.renderStage !== 'function') return;
    _initialized = true;
    if (w.EduCanvasHost && typeof w.EduCanvasHost.checkAccess === 'function') {
      if (!w.EduCanvasHost.checkAccess()) return;
    }
    bindGlobalEvents();
    if (w.EduCanvas.bindToolbar) w.EduCanvas.bindToolbar();
    if (w.EduCanvas.Annotation && w.EduCanvas.Annotation.init) w.EduCanvas.Annotation.init();
    if (w.EduCanvas.Editor && w.EduCanvas.Editor.init) w.EduCanvas.Editor.init();
    initInitialLesson();
    scaleStage();
  }

  w.EduCanvas = Object.assign(w.EduCanvas || {}, {
    state: state,
    esc: esc,
    safeGet: safeGet,
    safeSet: safeSet,
    deepClone: deepClone,
    validateLesson: validateLesson,
    applyTheme: applyTheme,
    currentSlide: currentSlide,
    getMaxSteps: getMaxSteps,
    scaleStage: scaleStage,
    setMode: setMode,
    setSlide: setSlide,
    stepReveal: stepReveal,
    syncChrome: syncChrome,
    loadLesson: loadLesson,
    openDialog: openDialog,
    closeDialog: closeDialog,
    toast: toast,
    init: init,
    STORAGE_KEY: STORAGE_KEY,
    VALID_THEMES: VALID_THEMES
  });

  if (d.readyState === 'loading') {
    d.addEventListener('DOMContentLoaded', init);
  } else {
    d.addEventListener('DOMContentLoaded', init);
    setTimeout(init, 0);
  }
})(window, document);
