/* EduCanvas HTML — JSON Studio Modal, Schema Validation & Host Publishing */
(function (w, d) {
  'use strict';

  var EC = w.EduCanvas;

  function openEditor() {
    if (EC.state.studentSafe) return;
    var ta = d.getElementById('ec-json-input');
    var themeSel = d.getElementById('ec-theme-select');
    var errEl = d.getElementById('ec-json-err');
    var pubBox = d.getElementById('ec-portal-publish-box');
    if (ta && EC.state.lesson) ta.value = JSON.stringify(EC.state.lesson, null, 2);
    if (themeSel && EC.state.lesson && EC.state.lesson.meta) {
      themeSel.value = EC.state.lesson.meta.theme || 'ocean-blue';
    }
    if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
    if (pubBox) {
      var canPub = !!(w.EduCanvasHost && typeof w.EduCanvasHost.publishToPortal === 'function');
      pubBox.hidden = !canPub;
      var pj = d.getElementById('ec-pub-title');
      if (pj && EC.state.lesson && EC.state.lesson.meta) {
        pj.value = EC.state.lesson.meta.title || '';
      }
    }
    EC.openDialog('ec-editor-dlg');
  }

  function applyEditorJson() {
    var ta = d.getElementById('ec-json-input');
    var errEl = d.getElementById('ec-json-err');
    if (!ta) return;
    try {
      var parsed = JSON.parse(ta.value);
      var v = EC.validateLesson(parsed);
      if (!v.ok) {
        if (errEl) { errEl.hidden = false; errEl.textContent = v.errors.join(' | '); }
        return;
      }
      EC.loadLesson(parsed, true);
      EC.closeDialog('ec-editor-dlg');
      EC.toast('Materi JSON berhasil diterapkan');
    } catch (e) {
      if (errEl) { errEl.hidden = false; errEl.textContent = 'Syntax JSON tidak valid: ' + e.message; }
    }
  }

  function init() {
    var btn = d.getElementById('ec-btn-editor');
    if (btn) btn.addEventListener('click', openEditor);

    var applyBtn = d.getElementById('ec-json-apply');
    if (applyBtn) applyBtn.addEventListener('click', applyEditorJson);

    var themeSel = d.getElementById('ec-theme-select');
    if (themeSel) themeSel.addEventListener('change', function () {
      EC.applyTheme(themeSel.value);
      var ta = d.getElementById('ec-json-input');
      if (ta && EC.state.lesson) ta.value = JSON.stringify(EC.state.lesson, null, 2);
      EC.safeSet(EC.STORAGE_KEY, JSON.stringify(EC.state.lesson));
    });

    var resetBtn = d.getElementById('ec-json-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      if (w.EC_SAMPLE_LESSON) {
        EC.loadLesson(w.EC_SAMPLE_LESSON, true);
        var ta = d.getElementById('ec-json-input');
        if (ta) ta.value = JSON.stringify(w.EC_SAMPLE_LESSON, null, 2);
        EC.toast('Dikembalikan ke 10 slide contoh bawaan');
      }
    });

    var dlBtn = d.getElementById('ec-json-download');
    if (dlBtn) dlBtn.addEventListener('click', function () {
      if (!EC.state.lesson) return;
      var blob = new Blob([JSON.stringify(EC.state.lesson, null, 2)], { type: 'application/json;charset=utf-8' });
      var a = d.createElement('a');
      a.href = URL.createObjectURL(blob);
      var slug = (EC.state.lesson.meta.title || 'materi').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      a.download = slug + '.json';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });

    var upIn = d.getElementById('ec-json-upload');
    if (upIn) upIn.addEventListener('change', function () {
      var file = upIn.files && upIn.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var ta = d.getElementById('ec-json-input');
        if (ta) ta.value = String(reader.result || '');
      };
      reader.readAsText(file);
    });

    var pubBtn = d.getElementById('ec-pub-btn');
    if (pubBtn) pubBtn.addEventListener('click', async function () {
      if (!w.EduCanvasHost || !w.EduCanvasHost.publishToPortal) return;
      var pj = d.getElementById('ec-pub-title');
      var pk = d.getElementById('ec-pub-kelas');
      var pm = d.getElementById('ec-pub-mapel');
      var pStat = d.getElementById('ec-pub-status');
      pubBtn.disabled = true;
      if (pStat) pStat.textContent = 'Mengemas & menerbitkan materi interaktif ke kelas...';
      try {
        var msg = await w.EduCanvasHost.publishToPortal({
          title: (pj && pj.value.trim()) || (EC.state.lesson && EC.state.lesson.meta.title) || 'Presentasi Ajar',
          kelas: (pk && pk.value) || 'ALL',
          mapel: (pm && pm.value) || 'Informatika'
        });
        if (pStat) pStat.textContent = msg;
        EC.toast('Materi presentasi berhasil diterbitkan ke Portal Belajar');
      } catch (err) {
        if (pStat) pStat.textContent = 'Gagal menerbitkan: ' + (err && err.message ? err.message : err);
      } finally {
        pubBtn.disabled = false;
      }
    });
  }

  w.EduCanvas = Object.assign(w.EduCanvas || {}, {
    Editor: {
      init: init,
      openEditor: openEditor
    }
  });
})(window, document);
