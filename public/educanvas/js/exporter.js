/* EduCanvas HTML — 1-File Standalone Offline HTML Exporter (Teacher & Student-Safe) */
(function (w, d) {
  'use strict';

  var EC = w.EduCanvas;

  function safeJsonForHtml(obj) {
    return JSON.stringify(obj).replace(/<\//g, '<\\/');
  }

  async function collectStyles() {
    var inlineTags = [].slice.call(d.querySelectorAll('style[data-ec-css]'));
    if (inlineTags.length) {
      return inlineTags.map(function (el) { return el.textContent; }).join('\n');
    }
    var links = [].slice.call(d.querySelectorAll('link[rel="stylesheet"][data-ec-asset]'));
    var parts = [];
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href');
      try {
        var r = await fetch(href, { cache: 'no-store' });
        if (r.ok) {
          parts.push('/* ' + href + ' */\n' + (await r.text()));
          continue;
        }
      } catch (_) {}
      // Fallback for file:// via CSSOM if readable
      try {
        var sheet = links[i].sheet;
        if (sheet && sheet.cssRules) {
          var rules = [];
          for (var j = 0; j < sheet.cssRules.length; j++) rules.push(sheet.cssRules[j].cssText);
          parts.push(rules.join('\n'));
        }
      } catch (_) {}
    }
    return parts.join('\n\n');
  }

  async function collectScripts(studentSafe) {
    var inlineTags = [].slice.call(d.querySelectorAll('script[data-ec-js]'));
    if (inlineTags.length) {
      return inlineTags
        .filter(function (el) { return !(studentSafe && el.getAttribute('data-ec-js') === 'editor-modal'); })
        .map(function (el) { return { name: el.getAttribute('data-ec-js') || 'bundle', code: el.textContent }; });
    }
    var srcs = [].slice.call(d.querySelectorAll('script[data-ec-asset]'));
    var out = [];
    for (var i = 0; i < srcs.length; i++) {
      var name = srcs[i].getAttribute('data-ec-asset');
      if (name === 'host-bridge') continue;
      if (studentSafe && name === 'editor-modal') continue;
      var src = srcs[i].getAttribute('src');
      var r = await fetch(src, { cache: 'no-store' });
      if (!r.ok) throw new Error('Gagal memuat skrip ' + src);
      out.push({ name: name, code: await r.text() });
    }
    return out;
  }

  async function buildHtml(opts) {
    opts = opts || {};
    var studentSafe = !!opts.studentSafe;
    if (!EC.state.lesson) throw new Error('Belum ada materi yang dimuat.');

    var lessonCopy = EC.deepClone(EC.state.lesson);
    if (studentSafe && Array.isArray(lessonCopy.slides)) {
      lessonCopy.slides.forEach(function (sl) { delete sl.teacherGuide; });
    }

    var cssText = await collectStyles();
    var jsItems = await collectScripts(studentSafe);

    var mainHtml = (d.getElementById('ec-app-shell') || d.body).outerHTML;
    // Strip transient dialogs open states / host-only elements
    var temp = d.createElement('div');
    temp.innerHTML = mainHtml;
    temp.querySelectorAll('dialog').forEach(function (dlg) { dlg.removeAttribute('open'); });
    temp.querySelectorAll('#ec-host-nav').forEach(function (n) { n.innerHTML = ''; });
    ['ec-timer-pop', 'ec-annot-pop', 'ec-json-err', 'ec-portal-publish-box', 'ec-btn-print'].forEach(function (id) {
      var pop = temp.querySelector('#' + id);
      if (pop) pop.setAttribute('hidden', '');
    });
    if (studentSafe) {
      ['ec-btn-teacher', 'ec-btn-editor', 'ec-btn-export', 'ec-teacher-dlg', 'ec-editor-dlg'].forEach(function (id) {
        var el = temp.querySelector('#' + id);
        if (el) el.remove();
      });
    }
    var stageContent = temp.querySelector('#ec-stage-content');
    if (stageContent) stageContent.innerHTML = '';
    var readerList = temp.querySelector('#ec-reader-list');
    if (readerList) readerList.innerHTML = '';

    var title = EC.esc((lessonCopy.meta && lessonCopy.meta.title) || 'EduCanvas HTML');
    var theme = EC.esc((lessonCopy.meta && lessonCopy.meta.theme) || 'ocean-blue');

    var closeScriptRe = new RegExp('<' + '/script>', 'gi');
    var scriptsHtml = jsItems.map(function (item) {
      return '<script data-ec-js="' + EC.esc(item.name) + '">\n' + item.code.replace(closeScriptRe, '<\\/' + 'script>') + '\n</' + 'script>';
    }).join('\n');

    return (
      '<!doctype html>\n' +
      '<html lang="id" data-theme="' + theme + '">\n' +
      '<head>\n' +
      '<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>' + title + ' — EduCanvas HTML</title>\n' +
      '<style data-ec-css="bundle">\n' + cssText + '\n</style>\n' +
      '</head>\n' +
      '<body data-mode="present">\n' +
      '<script>\nwindow.__EC_STANDALONE__ = true;\nwindow.__EC_STUDENT_SAFE__ = ' + (studentSafe ? 'true' : 'false') + ';\n</' + 'script>\n' +
      temp.innerHTML + '\n' +
      '<script id="ec-embedded-lesson" type="application/json">' + safeJsonForHtml(lessonCopy) + '</' + 'script>\n' +
      scriptsHtml + '\n' +
      '</body>\n</html>'
    );
  }

  async function downloadStandalone(studentSafe) {
    try {
      EC.toast('Menyiapkan file HTML mandiri...');
      var html = await buildHtml({ studentSafe: !!studentSafe });
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var a = d.createElement('a');
      a.href = URL.createObjectURL(blob);
      var meta = (EC.state.lesson && EC.state.lesson.meta) || {};
      var slug = [meta.meeting || 'pertemuan', meta.title || 'materi']
        .join('-')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 64);
      a.download = (slug || 'educanvas-materi') + '.html';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
      EC.toast('Berhasil mengekspor 1 file HTML mandiri (100% offline)!');
    } catch (err) {
      EC.toast('Export gagal: ' + (err && err.message ? err.message : 'Buka via HTTP localhost/Portal untuk mengemas skrip.'));
    }
  }

  function init() {
    if (w.EduCanvas && typeof w.EduCanvas.init === 'function') {
      w.EduCanvas.init();
    }
    var btn = d.getElementById('ec-btn-export');
    if (btn && !btn.dataset.ecBound) {
      btn.dataset.ecBound = '1';
      btn.addEventListener('click', function () { downloadStandalone(false); });
    }
  }

  w.EduCanvas = Object.assign(w.EduCanvas || {}, {
    Exporter: {
      buildHtml: buildHtml,
      downloadStandalone: downloadStandalone
    }
  });

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init);
  else init();
})(window, document);
