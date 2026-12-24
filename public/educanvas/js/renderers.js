/* EduCanvas HTML — Modular 9 Slide Renderers, Inline SVG Diagrams & Reader Mode */
(function (w, d) {
  'use strict';

  var EC = w.EduCanvas;
  var esc = EC.esc;

  var CUE_MAP = {
    SIMAK: { label: 'SIMAK', icon: 'M12 5C7 5 2.7 8.1 1 12.5 2.7 16.9 7 20 12 20s9.3-3.1 11-7.5C21.3 8.1 17 5 12 5zm0 12a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z' },
    DISKUSI: { label: 'DISKUSI', icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' },
    JAWAB: { label: 'JAWAB', icon: 'M12 2a7 7 0 0 0-7 7c0 2.5 1.3 4.7 3.3 6l.7.5V18h6v-2.5l.7-.5A7 7 0 0 0 12 2zm-3 18h6v2H9z' },
    PRAKTIK: { label: 'PRAKTIK', icon: 'M9 3h6v2l3.5 9.6A2 2 0 0 1 16.6 17H7.4a2 2 0 0 1-1.9-2.4L9 5V3z' }
  };

  function accentClass(acc) {
    if (acc === 'mint' || acc === 'green') return 'ec-card-mint';
    if (acc === 'amber' || acc === 'yellow') return 'ec-card-amber';
    if (acc === 'coral' || acc === 'pink' || acc === 'rose') return 'ec-card-coral';
    if (acc === 'blue') return 'ec-card-blue';
    return '';
  }

  function svgIcon(pathD, size) {
    var sz = size || 18;
    return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + pathD + '"/></svg>';
  }

  function renderCueBadge(cue) {
    var key = CUE_MAP[cue] ? cue : 'SIMAK';
    var info = CUE_MAP[key];
    return '<span class="ec-cue-badge ec-cue-' + key + '">' + svgIcon(info.icon, 16) + ' ' + info.label + '</span>';
  }

  function renderSlideHead(sl) {
    var bookBtn = sl.textbookDrawer
      ? '<button type="button" class="ec-btn ec-btn-sm is-coral ec-no-print" data-action="open-book">📖 Bedah Buku</button>'
      : '';
    return (
      '<header class="ec-slide-head">' +
        '<div>' +
          '<div class="ec-slide-meta">' +
            '<span class="ec-phase-tag">' + esc(sl.phase || 'Materi') + '</span>' +
            (sl.durationMin ? '<span class="ec-dur-tag tabular-nums">⏱ ' + esc(sl.durationMin) + ' menit</span>' : '') +
            bookBtn +
          '</div>' +
          '<h1 class="ec-slide-title">' + esc(sl.title) + '</h1>' +
          (sl.lead ? '<p class="ec-slide-lead">' + esc(sl.lead) + '</p>' : '') +
        '</div>' +
        renderCueBadge(sl.cue) +
      '</header>'
    );
  }

  function renderDiagramSvg(diag) {
    if (!diag) return '';
    if (diag.type === 'compare') {
      var lp = (diag.leftPoints || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
      var rp = (diag.rightPoints || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
      return (
        '<div class="ec-bento ec-bento-2" style="flex:0">' +
          '<div class="ec-bento-card ec-card-blue"><h2 class="ec-card-h">' + esc(diag.leftTitle || 'Konsep A') + '</h2><ul style="margin:0;padding-left:20px;font-size:18px;line-height:1.5">' + lp + '</ul></div>' +
          '<div class="ec-bento-card ec-card-mint"><h2 class="ec-card-h">' + esc(diag.rightTitle || 'Konsep B') + '</h2><ul style="margin:0;padding-left:20px;font-size:18px;line-height:1.5">' + rp + '</ul></div>' +
        '</div>'
      );
    }
    var steps = Array.isArray(diag.steps) ? diag.steps : [];
    if (!steps.length) return '';
    var wSvg = 520;
    var hSvg = 210;
    var count = steps.length;
    var cols = Math.min(4, count);
    var boxW = Math.floor((wSvg - 24 - (cols - 1) * 26) / cols);
    var svgParts = steps.map(function (st, i) {
      var x = 12 + i * (boxW + 26);
      var y = 64;
      var fills = ['#EFF6FF', '#ECFDF5', '#FFFBEB', '#FFF1F2'];
      var strokes = ['#2563EB', '#10B981', '#F59E0B', '#F43F5E'];
      var fill = fills[i % fills.length];
      var stroke = strokes[i % strokes.length];
      var arrow = i < count - 1
        ? '<line x1="' + (x + boxW + 2) + '" y1="' + (y + 38) + '" x2="' + (x + boxW + 22) + '" y2="' + (y + 38) + '" stroke="#1E293B" stroke-width="2.5"/><polyline points="' + (x + boxW + 15) + ',' + (y + 32) + ' ' + (x + boxW + 23) + ',' + (y + 38) + ' ' + (x + boxW + 15) + ',' + (y + 44) + '" fill="none" stroke="#1E293B" stroke-width="2.5"/>'
        : '';
      return (
        '<rect x="' + x + '" y="' + y + '" width="' + boxW + '" height="76" rx="14" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.5"/>' +
        '<text x="' + (x + boxW / 2) + '" y="' + (y + 43) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#0F172A">' + esc(st) + '</text>' +
        arrow
      );
    }).join('');
    return (
      '<div class="ec-svg-box">' +
        (diag.caption ? '<div style="font-size:14px;font-weight:800;color:var(--ink-soft);margin-bottom:4px">' + esc(diag.caption) + '</div>' : '') +
        '<svg viewBox="0 0 ' + wSvg + ' ' + hSvg + '" width="100%" style="max-height:210px" role="img" aria-label="' + esc(diag.caption || 'Diagram alur konsep') + '">' +
          svgParts +
        '</svg>' +
      '</div>'
    );
  }

  function renderSlideCover(sl, meta) {
    var missions = (sl.missions || []).map(function (m, i) {
      return '<li><span class="ec-badge-pill">' + (i + 1) + '</span><span>' + esc(m) + '</span></li>';
    }).join('');
    return (
      '<div class="ec-cover-hero">' +
        '<div>' +
          '<div class="ec-slide-meta">' +
            '<span class="ec-phase-tag">' + esc(meta.subject || 'Mata Pelajaran') + '</span>' +
            '<span class="ec-dur-tag">' + esc(meta.grade || '') + '</span>' +
            '<span class="ec-dur-tag">' + esc(meta.meeting || '') + (meta.durationMinutes ? ' · ' + esc(meta.durationMinutes) + ' mnt' : '') + '</span>' +
          '</div>' +
          '<h1 class="ec-cover-title">' + esc(sl.title || meta.title) + '</h1>' +
          '<p class="ec-slide-lead" style="margin-bottom:16px">' + esc(sl.lead || meta.subtitle) + '</p>' +
          (sl.contextPill ? '<div class="ec-badge-pill ec-card-amber" style="font-size:14px;padding:7px 14px;margin-bottom:16px">' + esc(sl.contextPill) + '</div>' : '') +
          '<div style="display:flex;gap:10px;flex-wrap:wrap" class="ec-no-print">' +
            '<button type="button" class="ec-btn is-primary" data-action="next-slide">Mulai Presentasi &rarr;</button>' +
            (sl.textbookDrawer ? '<button type="button" class="ec-btn is-coral" data-action="open-book">📖 Bedah Buku</button>' : '') +
          '</div>' +
        '</div>' +
        '<div class="ec-bento-card" style="background:var(--surface)">' +
          '<span class="ec-badge-pill ec-card-mint">Misi Belajar Hari Ini</span>' +
          '<h2 class="ec-card-h">Setelah pertemuan ini, kamu bisa:</h2>' +
          '<ul class="ec-mission-list">' + missions + '</ul>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSlideRoadmap(sl) {
    var steps = (sl.steps || []).map(function (st, i) {
      return (
        '<div class="ec-bento-card ' + accentClass(st.accent || 'blue') + '" data-card-idx="' + i + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
            '<span class="ec-step-num tabular-nums">' + esc(st.no || (i + 1)) + '</span>' +
            (st.min ? '<span class="ec-badge-pill tabular-nums">' + esc(st.min) + '</span>' : '') +
          '</div>' +
          '<h2 class="ec-card-h">' + esc(st.label) + '</h2>' +
          '<p class="ec-card-p">' + esc(st.desc) + '</p>' +
        '</div>'
      );
    }).join('');
    return renderSlideHead(sl) + '<div class="ec-roadmap-grid">' + steps + '</div>';
  }

  function renderSlideHook(sl, isReader) {
    var revealed = isReader || !!EC.state.hookRevealed[sl.id];
    return (
      renderSlideHead(sl) +
      '<div class="ec-bento ec-bento-split">' +
        '<div class="ec-bento-card ec-card-amber" data-card-idx="0">' +
          '<span class="ec-badge-pill">Tantangan Pemantik</span>' +
          '<h2 class="ec-card-h" style="font-size:26px">' + esc(sl.promptBox || sl.lead) + '</h2>' +
          '<div style="margin-top:auto" class="ec-no-print">' +
            '<button type="button" class="ec-btn is-primary" data-action="toggle-hook">' + (revealed ? 'Sembunyikan Jawaban' : esc(sl.revealLabel || 'Ungkap Jawaban / Fakta')) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="ec-bento-card" data-card-idx="1">' +
          (revealed
            ? '<div class="ec-hook-reveal"><span class="ec-badge-pill ec-card-mint">Fakta Terungkap</span><h2 class="ec-card-h" style="margin-top:10px">' + esc(sl.revealTitle || 'Aha!') + '</h2><p class="ec-card-p" style="margin-top:8px">' + esc(sl.revealBody || '') + '</p></div>'
            : '<div class="ec-svg-box" style="flex:1;min-height:220px"><div style="text-align:center"><div style="font-size:52px;font-weight:800;color:var(--theme)">?</div><p class="ec-card-p">Diskusikan dulu sebelum membuka jawaban!</p></div></div>') +
        '</div>' +
      '</div>'
    );
  }

  function renderSlideConcept(sl, isReader) {
    var cards = sl.cards || [];
    var revCount = isReader || !sl.progressiveReveal ? cards.length : (EC.state.revealCount || 1);
    var cardsHtml = cards.map(function (c, i) {
      var masked = !isReader && sl.progressiveReveal && i >= revCount;
      var focused = EC.state.spotlightOn && EC.state.spotlightCardIdx === i ? ' is-focused' : '';
      return (
        '<article class="ec-bento-card ' + accentClass(c.accent) + ' ec-reveal-item' + (masked ? ' is-masked' : '') + focused + '" data-card-idx="' + i + '">' +
          (c.badge ? '<span class="ec-badge-pill">' + esc(c.badge) + '</span>' : '') +
          '<h2 class="ec-card-h">' + esc(c.heading) + '</h2>' +
          '<p class="ec-card-p">' + esc(c.body) + '</p>' +
        '</article>'
      );
    }).join('');
    var hasDiag = !!sl.diagram;
    var gridCls = hasDiag ? 'ec-bento ec-bento-split' : 'ec-bento ec-bento-' + Math.min(3, Math.max(2, cards.length));
    var bodyHtml = hasDiag
      ? '<div class="' + gridCls + '"><div style="display:grid;gap:12px">' + cardsHtml + '</div><div class="ec-bento-card" data-card-idx="99">' + renderDiagramSvg(sl.diagram) + (sl.textbookDrawer ? '<p class="ec-card-p" style="font-size:16px">Ingin rumus, kode lengkap, &amp; tabel referensi? Klik <b>📖 Bedah Buku</b> di atas.</p>' : '') + '</div></div>'
      : '<div class="' + gridCls + '">' + cardsHtml + '</div>';

    var revealBar = (!isReader && sl.progressiveReveal && cards.length > 1)
      ? '<div class="ec-reveal-bar ec-no-print">' +
          '<span class="ec-dur-tag tabular-nums">Terbuka: ' + Math.min(revCount, cards.length) + ' / ' + cards.length + ' poin</span>' +
          '<div style="display:flex;gap:8px">' +
            (revCount < cards.length ? '<button type="button" class="ec-btn ec-btn-sm is-primary" data-action="step-reveal">Langkah Berikutnya &rarr;</button>' : '') +
            (revCount < cards.length ? '<button type="button" class="ec-btn ec-btn-sm" data-action="reveal-all">Tampilkan Semua</button>' : '') +
          '</div>' +
        '</div>'
      : '';
    return renderSlideHead(sl) + bodyHtml + revealBar;
  }

  function renderSlideComparison(sl, isReader) {
    var cards = (sl.cards || []).map(function (c, i) {
      var key = sl.id + '_' + i;
      var flipped = !!EC.state.flippedCards[key];
      if (isReader) {
        return (
          '<div class="ec-bento-card ' + accentClass(c.accent) + '">' +
            '<span class="ec-badge-pill">' + esc(c.badge || ('Kartu ' + (i + 1))) + '</span>' +
            '<h2 class="ec-card-h">' + esc(c.frontTitle) + ' &rarr; ' + esc(c.backTitle) + '</h2>' +
            '<p class="ec-card-p">' + esc(c.backBody) + '</p>' +
          '</div>'
        );
      }
      return (
        '<button type="button" class="ec-flip-btn ' + accentClass(c.accent) + (flipped ? ' is-flipped' : '') + '" data-action="flip-card" data-flip-key="' + esc(key) + '" aria-pressed="' + (flipped ? 'true' : 'false') + '">' +
          '<span class="ec-badge-pill">' + esc(c.badge || ('Kartu ' + (i + 1))) + '</span>' +
          (flipped
            ? '<div><h2 class="ec-card-h">' + esc(c.backTitle) + '</h2><p class="ec-card-p" style="margin-top:8px">' + esc(c.backBody) + '</p></div><span style="font-size:13px;font-weight:700;color:var(--theme-ink)">Klik untuk kembali ke depan</span>'
            : '<div><h2 class="ec-card-h" style="font-size:25px">' + esc(c.frontTitle) + '</h2></div><span style="font-size:14px;font-weight:700;color:var(--theme)">' + esc(c.frontHint || 'Klik untuk membalik ->') + '</span>') +
        '</button>'
      );
    }).join('');
    return renderSlideHead(sl) + '<div class="ec-flip-grid">' + cards + '</div>';
  }

  function renderSlideMinilab(sl, isReader) {
    if (isReader) {
      var list = (sl.labTabs || []).map(function (t) {
        return '<div class="ec-bento-card"><strong>' + esc(t.title) + '</strong><p class="ec-card-p">' + esc(t.description || t.prompt || 'Latihan interaktif di mode presentasi.') + '</p></div>';
      }).join('');
      return renderSlideHead(sl) + '<div class="ec-bento ec-bento-2">' + list + '</div>';
    }
    var labs = sl.labTabs || [];
    if (!EC.state.labState[sl.id]) {
      EC.state.labState[sl.id] = {
        activeTab: labs[0] ? labs[0].id : '',
        simItems: ['Data_1', 'Data_2'],
        lastOut: '-',
        classifyPicked: {},
        classifyChecked: false,
        sortOrder: null,
        sortChecked: false
      };
    }
    var st = EC.state.labState[sl.id];
    var activeLab = labs.find(function (x) { return x.id === st.activeTab; }) || labs[0];
    var tabButtons = labs.map(function (t) {
      return '<button type="button" class="ec-btn ec-btn-sm' + (t.id === activeLab.id ? ' is-primary' : '') + '" data-action="lab-tab" data-tab-id="' + esc(t.id) + '">' + esc(t.title) + '</button>';
    }).join('');

    var labBody = '';
    if (activeLab && activeLab.kind === 'flowchart') {
      var nodes = st.simItems.length
        ? st.simItems.map(function (item, idx) {
            return '<div class="ec-sim-node">' + esc(item) + (idx === 0 ? ' <small>(Front)</small>' : '') + (idx === st.simItems.length - 1 ? ' <small>(Top/Rear)</small>' : '') + '</div>';
          }).join('')
        : '<span style="color:var(--ink-muted);font-weight:700">Struktur data kosong (Empty / Underflow jika diambil)</span>';
      labBody =
        '<p class="ec-card-p" style="font-size:17px">' + esc(activeLab.description) + '</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button type="button" class="ec-btn ec-btn-sm is-mint" data-action="sim-push">+ Tambah Data (Push / Enqueue)</button>' +
          '<button type="button" class="ec-btn ec-btn-sm is-primary" data-action="sim-pop">Stack: Pop (Ambil Kanan/Top)</button>' +
          '<button type="button" class="ec-btn ec-btn-sm is-amber" data-action="sim-deq">Queue: Dequeue (Ambil Kiri/Front)</button>' +
          '<button type="button" class="ec-btn ec-btn-sm" data-action="sim-reset">Reset</button>' +
        '</div>' +
        '<div class="ec-sim-slots">' + nodes + '</div>' +
        '<div class="ec-badge-pill ec-card-blue" style="font-size:15px;padding:8px 14px">Data terakhir keluar: <b>' + esc(st.lastOut) + '</b></div>';
    } else if (activeLab && activeLab.kind === 'classify') {
      var buckets = activeLab.buckets || ['Kategori A', 'Kategori B'];
      var items = activeLab.items || [];
      var rows = items.map(function (it) {
        var picked = st.classifyPicked[it.id] || '';
        var status = '';
        if (st.classifyChecked && picked) {
          status = picked === it.answer ? ' ✅ Benar' : ' ❌ Salah';
        }
        return (
          '<div class="ec-sort-row">' +
            '<span>' + esc(it.label) + (status ? ' <b>' + status + '</b>' : '') + '</span>' +
            '<div style="display:flex;gap:6px">' +
              buckets.map(function (bk) {
                return '<button type="button" class="ec-btn ec-btn-sm' + (picked === bk ? ' is-primary' : '') + '" data-action="classify-pick" data-item="' + esc(it.id) + '" data-bucket="' + esc(bk) + '">' + esc(bk) + '</button>';
              }).join('') +
            '</div>' +
          '</div>'
        );
      }).join('');
      labBody = '<div class="ec-lab-items">' + rows + '</div><div><button type="button" class="ec-btn ec-btn-sm is-mint" data-action="classify-check">Periksa Klasifikasi</button></div>';
    } else if (activeLab && activeLab.kind === 'sort') {
      if (!st.sortOrder) {
        var orig = (activeLab.correctOrder || []).slice();
        st.sortOrder = orig.slice().reverse();
      }
      var sRows = st.sortOrder.map(function (txt, idx) {
        var ok = st.sortChecked && activeLab.correctOrder[idx] === txt;
        var bad = st.sortChecked && activeLab.correctOrder[idx] !== txt;
        return (
          '<div class="ec-sort-row" style="' + (ok ? 'background:var(--sem-mint-bg)' : (bad ? 'background:var(--sem-coral-bg)' : '')) + '">' +
            '<span>' + (idx + 1) + '. ' + esc(txt) + '</span>' +
            '<div style="display:flex;gap:6px">' +
              '<button type="button" class="ec-btn ec-btn-sm" data-action="sort-up" data-idx="' + idx + '"' + (idx === 0 ? ' disabled' : '') + ' aria-label="Naikkan langkah">&uarr;</button>' +
              '<button type="button" class="ec-btn ec-btn-sm" data-action="sort-down" data-idx="' + idx + '"' + (idx === st.sortOrder.length - 1 ? ' disabled' : '') + ' aria-label="Turunkan langkah">&darr;</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');
      labBody =
        '<p class="ec-card-p" style="font-size:17px">' + esc(activeLab.prompt || 'Urutkan langkah dengan tepat:') + '</p>' +
        '<div class="ec-lab-items">' + sRows + '</div>' +
        '<div><button type="button" class="ec-btn ec-btn-sm is-mint" data-action="sort-check">Periksa Urutan</button></div>';
    }

    return (
      renderSlideHead(sl) +
      '<div class="ec-lab-box">' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' + tabButtons + '</div>' +
        labBody +
      '</div>'
    );
  }

  function renderSlideQuiz(sl, isReader) {
    var qs = sl.questions || [];
    if (isReader) {
      return renderSlideHead(sl) + '<div class="ec-lab-items">' + qs.map(function (q, i) {
        return '<div class="ec-bento-card"><strong>Soal ' + (i + 1) + ': ' + esc(q.q) + '</strong><div>' + (q.options || []).map(function (o, j) { return '<div>' + 'ABCD'[j] + '. ' + esc(o) + '</div>'; }).join('') + '</div></div>';
      }).join('') + '</div>';
    }
    if (!EC.state.quizState[sl.id]) {
      EC.state.quizState[sl.id] = { idx: 0, picked: null, showHint: false, score: 0, answeredMap: {} };
    }
    var st = EC.state.quizState[sl.id];
    var q = qs[st.idx] || qs[0];
    if (!q) return renderSlideHead(sl);
    var optsHtml = (q.options || []).map(function (opt, i) {
      var cls = 'ec-quiz-opt';
      if (st.picked !== null) {
        if (i === q.answer) cls += ' is-correct';
        else if (i === st.picked) cls += ' is-wrong';
      }
      return (
        '<button type="button" class="' + cls + '" data-action="quiz-pick" data-opt-idx="' + i + '"' + (st.picked !== null ? ' disabled' : '') + '>' +
          '<span class="ec-badge-pill">' + 'ABCD'[i] + '</span>' +
          '<span>' + esc(opt) + '</span>' +
        '</button>'
      );
    }).join('');
    var fbHtml = st.picked !== null && q.feedback && q.feedback[st.picked]
      ? '<div class="ec-bento-card ' + (st.picked === q.answer ? 'ec-card-mint' : 'ec-card-coral') + '">' +
          '<strong>' + (st.picked === q.answer ? '✅ Jawaban Tepat!' : '❌ Kurang Tepat') + '</strong>' +
          '<p class="ec-card-p" style="font-size:17px">' + esc(q.feedback[st.picked]) + '</p>' +
        '</div>'
      : '';
    var doneCount = Object.keys(st.answeredMap).length;
    return (
      renderSlideHead(sl) +
      '<div class="ec-quiz-wrap">' +
        '<div class="ec-bento-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
            '<span class="ec-badge-pill tabular-nums">Soal ' + (st.idx + 1) + ' / ' + qs.length + '</span>' +
            '<span class="ec-badge-pill ec-card-mint tabular-nums">Skor: ' + st.score + ' / ' + qs.length + '</span>' +
          '</div>' +
          '<h2 class="ec-card-h">' + esc(q.q) + '</h2>' +
          '<div class="ec-quiz-opts">' + optsHtml + '</div>' +
          fbHtml +
        '</div>' +
        '<div class="ec-bento-card ec-card-amber">' +
          '<span class="ec-badge-pill">Bantuan &amp; Navigasi</span>' +
          (q.hint ? '<button type="button" class="ec-btn ec-btn-sm is-amber" data-action="quiz-hint">💡 ' + (st.showHint ? 'Tutup Petunjuk' : 'Buka Petunjuk') + '</button>' : '') +
          (st.showHint && q.hint ? '<p class="ec-card-p" style="font-size:17px">' + esc(q.hint) + '</p>' : '<p class="ec-card-p" style="font-size:16px">Klik tombol petunjuk jika membutuhkan arahan sebelum menjawab.</p>') +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto">' +
            (st.idx > 0 ? '<button type="button" class="ec-btn ec-btn-sm" data-action="quiz-prev">&larr; Soal Sebelumnya</button>' : '') +
            (st.idx < qs.length - 1 ? '<button type="button" class="ec-btn ec-btn-sm is-primary" data-action="quiz-next">Soal Berikutnya &rarr;</button>' : '') +
            (doneCount > 0 ? '<button type="button" class="ec-btn ec-btn-sm" data-action="quiz-retry">Ulangi Kuis</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSlideSummary(sl) {
    var glos = (sl.glossary || []).map(function (g) {
      return '<div class="ec-bento-card ec-card-blue" style="padding:14px"><h2 class="ec-card-h" style="font-size:19px">' + esc(g.term) + '</h2><p class="ec-card-p" style="font-size:16px">' + esc(g.def) + '</p></div>';
    }).join('');
    return (
      renderSlideHead(sl) +
      renderDiagramSvg(sl.diagram) +
      '<div class="ec-glossary">' + glos + '</div>'
    );
  }

  function renderSlideReflection(sl, isReader) {
    var refPicked = EC.state.reflectionState[sl.id + '_ref'];
    var tierPicked = EC.state.reflectionState[sl.id + '_tier'];
    var refs = (sl.reflections || []).map(function (r, i) {
      var on = !isReader && refPicked === i;
      return '<button type="button" class="ec-quiz-opt' + (on ? ' is-correct' : '') + '" data-action="ref-pick" data-idx="' + i + '"><span class="ec-badge-pill">' + (i + 1) + '</span><span>' + esc(r) + '</span></button>';
    }).join('');
    var chs = (sl.challenges || []).map(function (c, i) {
      var on = !isReader && tierPicked === i;
      return (
        '<button type="button" class="ec-tier-btn ' + accentClass(c.accent) + (on ? ' is-picked' : '') + '" data-action="tier-pick" data-idx="' + i + '">' +
          '<span class="ec-badge-pill">' + esc(c.tier) + '</span>' +
          '<strong style="font-size:19px">' + esc(c.heading) + '</strong>' +
          '<span style="font-size:16px;color:var(--ink-soft)">' + esc(c.body) + '</span>' +
        '</button>'
      );
    }).join('');
    return (
      renderSlideHead(sl) +
      '<div class="ec-bento ec-bento-split">' +
        '<div class="ec-bento-card"><span class="ec-badge-pill ec-card-amber">Refleksi Diri</span><div class="ec-quiz-opts">' + refs + '</div></div>' +
        '<div class="ec-bento-card"><span class="ec-badge-pill ec-card-coral">Pilih 1 Tingkat Tantangan Mandiri</span><div style="display:grid;gap:10px">' + chs + '</div></div>' +
      '</div>'
    );
  }

  function renderSlideHtml(sl, meta, isReader) {
    if (!sl) return '';
    switch (sl.type) {
      case 'cover': return renderSlideCover(sl, meta);
      case 'roadmap': return renderSlideRoadmap(sl);
      case 'hook': return renderSlideHook(sl, isReader);
      case 'comparison': return renderSlideComparison(sl, isReader);
      case 'minilab': return renderSlideMinilab(sl, isReader);
      case 'quiz': return renderSlideQuiz(sl, isReader);
      case 'summary': return renderSlideSummary(sl);
      case 'reflection': return renderSlideReflection(sl, isReader);
      case 'concept':
      default: return renderSlideConcept(sl, isReader);
    }
  }

  function renderTextbookSectionsHtml(drawer) {
    if (!drawer) return '';
    var secs = (drawer.sections || []).map(function (sec) {
      var tbl = '';
      if (sec.table && Array.isArray(sec.table.headers)) {
        tbl = '<table class="ec-table"><thead><tr>' +
          sec.table.headers.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') +
          '</tr></thead><tbody>' +
          (sec.table.rows || []).map(function (row) {
            return '<tr>' + row.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
          }).join('') +
          '</tbody></table>';
      }
      return (
        '<div class="ec-reader-card">' +
          '<h3 style="margin:0 0 6px;font-size:16px">' + esc(sec.heading || 'Penjelasan') + '</h3>' +
          (sec.content ? '<p style="margin:0 0 10px;line-height:1.55;font-size:15px">' + esc(sec.content) + '</p>' : '') +
          (sec.codeOrFormula ? '<pre class="ec-code"><code>' + esc(sec.codeOrFormula) + '</code></pre>' : '') +
          tbl +
        '</div>'
      );
    }).join('');
    return (
      '<div class="ec-reader-drawer-expand">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">' +
          '<strong>📖 Bedah Buku: ' + esc(drawer.summaryTitle || 'Referensi Lengkap') + '</strong>' +
          (drawer.source ? '<span class="ec-badge-pill ec-card-coral">' + esc(drawer.source) + '</span>' : '') +
        '</div>' +
        secs +
      '</div>'
    );
  }

  function renderStage() {
    var box = d.getElementById('ec-stage-content');
    var frame = d.getElementById('ec-stage-frame');
    if (!box) return;
    var sl = EC.currentSlide();
    var meta = (EC.state.lesson && EC.state.lesson.meta) || {};
    box.innerHTML = renderSlideHtml(sl, meta, false);
    if (frame) frame.classList.toggle('is-spotlight-mode', !!EC.state.spotlightOn);
    if (w.EduCanvas.bindSlideInteractions) w.EduCanvas.bindSlideInteractions(box);
  }

  function renderReader() {
    var list = d.getElementById('ec-reader-list');
    if (!list || !EC.state.lesson) return;
    var meta = EC.state.lesson.meta || {};
    var banner =
      '<div class="ec-reader-banner">' +
        '<div>' +
          '<div style="font-size:12px;font-weight:800;text-transform:uppercase;color:var(--theme-ink)">Mode Baca Siswa &amp; Handout PDF — ' + esc(meta.subject || '') + ' (' + esc(meta.grade || '') + ')</div>' +
          '<h1 style="margin:4px 0 0;font-size:26px">' + esc(meta.title || '') + '</h1>' +
          (meta.textbookRef ? '<div style="font-size:13px;color:var(--ink-soft);margin-top:4px">Sumber: ' + esc(meta.textbookRef) + '</div>' : '') +
        '</div>' +
        '<button type="button" class="ec-btn is-primary ec-no-print" id="ec-reader-print-btn">🖨 Cetak / Simpan PDF</button>' +
      '</div>';
    var slidesHtml = EC.state.lesson.slides.map(function (sl, i) {
      return (
        '<section class="ec-reader-slide">' +
          '<div style="font-size:12px;font-weight:800;color:var(--ink-muted)">SLIDE ' + (i + 1) + ' / ' + EC.state.lesson.slides.length + '</div>' +
          renderSlideHtml(sl, meta, true) +
          renderTextbookSectionsHtml(sl.textbookDrawer) +
        '</section>'
      );
    }).join('');
    list.innerHTML = banner + slidesHtml;
    var pBtn = d.getElementById('ec-reader-print-btn');
    if (pBtn) pBtn.addEventListener('click', function () { w.print(); });
  }

  w.EduCanvas = Object.assign(w.EduCanvas || {}, {
    renderStage: renderStage,
    renderReader: renderReader,
    renderTextbookSectionsHtml: renderTextbookSectionsHtml
  });
})(window, document);
