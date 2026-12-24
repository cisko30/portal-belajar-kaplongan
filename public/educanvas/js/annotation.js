/* EduCanvas HTML — Pointer Events Canvas Annotation Overlay (1280x720 Scaled Coords) */
(function (w, d) {
  'use strict';

  var EC = w.EduCanvas;
  var canvas = null;
  var ctx = null;
  var isDrawing = false;
  var lastPt = null;
  var undoStacks = {};

  function getCanvasPos(e) {
    var rect = canvas.getBoundingClientRect();
    var sx = 1280 / (rect.width || 1280);
    var sy = 720 / (rect.height || 720);
    return {
      x: (e.clientX - rect.left) * sx,
      y: (e.clientY - rect.top) * sy
    };
  }

  function pushUndoSnapshot() {
    if (!ctx) return;
    var key = String(EC.state.slideIndex);
    var list = (undoStacks[key] = undoStacks[key] || []);
    list.push(canvas.toDataURL());
    if (list.length > 20) list.shift();
  }

  function saveCurrent() {
    if (!canvas || !ctx) return;
    EC.state.annotations[String(EC.state.slideIndex)] = canvas.toDataURL();
  }

  function restoreCurrent() {
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, 1280, 720);
    var saved = EC.state.annotations[String(EC.state.slideIndex)];
    if (!saved) return;
    var img = new Image();
    img.onload = function () { ctx.drawImage(img, 0, 0, 1280, 720); };
    img.src = saved;
  }

  function clearSlide() {
    if (!canvas || !ctx) return;
    pushUndoSnapshot();
    ctx.clearRect(0, 0, 1280, 720);
    delete EC.state.annotations[String(EC.state.slideIndex)];
    EC.toast('Coretan slide dibersihkan');
  }

  function undoSlide() {
    var key = String(EC.state.slideIndex);
    var list = undoStacks[key];
    if (!list || !list.length || !ctx) return;
    var prevUrl = list.pop();
    ctx.clearRect(0, 0, 1280, 720);
    var img = new Image();
    img.onload = function () {
      ctx.drawImage(img, 0, 0, 1280, 720);
      saveCurrent();
    };
    img.src = prevUrl;
  }

  function setTool(toolName) {
    EC.state.drawTool = toolName || 'none';
    if (canvas) canvas.classList.toggle('is-drawing', EC.state.drawTool !== 'none');
    var btn = d.getElementById('ec-btn-annot');
    if (btn) btn.classList.toggle('is-active', EC.state.drawTool !== 'none');
    var pop = d.getElementById('ec-annot-pop');
    if (pop) {
      pop.querySelectorAll('[data-tool]').forEach(function (b) {
        b.classList.toggle('is-primary', b.getAttribute('data-tool') === EC.state.drawTool);
      });
    }
  }

  function togglePalette() {
    var pop = d.getElementById('ec-annot-pop');
    var tPop = d.getElementById('ec-timer-pop');
    if (tPop) tPop.hidden = true;
    if (!pop) return;
    pop.hidden = !pop.hidden;
    if (!pop.hidden && EC.state.drawTool === 'none') setTool('pen');
    else if (pop.hidden) setTool('none');
  }

  function init() {
    canvas = d.getElementById('ec-annot-canvas');
    if (!canvas) return;
    canvas.width = 1280;
    canvas.height = 720;
    ctx = canvas.getContext('2d');

    canvas.addEventListener('pointerdown', function (e) {
      if (EC.state.drawTool === 'none') return;
      isDrawing = true;
      canvas.setPointerCapture(e.pointerId);
      pushUndoSnapshot();
      lastPt = getCanvasPos(e);
    });

    canvas.addEventListener('pointermove', function (e) {
      if (!isDrawing || !lastPt || EC.state.drawTool === 'none') return;
      var pt = getCanvasPos(e);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (EC.state.drawTool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = 28;
      } else if (EC.state.drawTool === 'highlighter') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.28;
        ctx.strokeStyle = EC.state.drawColor;
        ctx.lineWidth = 22;
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.strokeStyle = EC.state.drawColor;
        ctx.lineWidth = 4.5;
      }
      ctx.beginPath();
      ctx.moveTo(lastPt.x, lastPt.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
      lastPt = pt;
    });

    var endStroke = function () {
      if (!isDrawing) return;
      isDrawing = false;
      lastPt = null;
      saveCurrent();
    };
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    var annotBtn = d.getElementById('ec-btn-annot');
    if (annotBtn) annotBtn.addEventListener('click', togglePalette);

    var pop = d.getElementById('ec-annot-pop');
    if (pop) {
      pop.querySelectorAll('[data-tool]').forEach(function (b) {
        b.addEventListener('click', function () { setTool(b.getAttribute('data-tool')); });
      });
      pop.querySelectorAll('[data-color]').forEach(function (sw) {
        sw.addEventListener('click', function () {
          EC.state.drawColor = sw.getAttribute('data-color');
          pop.querySelectorAll('[data-color]').forEach(function (x) { x.classList.toggle('is-on', x === sw); });
          if (EC.state.drawTool === 'none' || EC.state.drawTool === 'eraser') setTool('pen');
        });
      });
      var undoBtn = d.getElementById('ec-annot-undo');
      var clrBtn = d.getElementById('ec-annot-clear');
      var doneBtn = d.getElementById('ec-annot-done');
      if (undoBtn) undoBtn.addEventListener('click', undoSlide);
      if (clrBtn) clrBtn.addEventListener('click', clearSlide);
      if (doneBtn) doneBtn.addEventListener('click', function () { pop.hidden = true; setTool('none'); });
    }
  }

  w.EduCanvas = Object.assign(w.EduCanvas || {}, {
    Annotation: {
      init: init,
      saveCurrent: saveCurrent,
      restoreCurrent: restoreCurrent,
      clearSlide: clearSlide,
      setTool: setTool,
      togglePalette: togglePalette
    }
  });
})(window, document);
