/* EduCanvas HTML — Visual Lesson Studio, Level-Adaptive Slide Adjuster & JSON Importer */
(function (w, d) {
  'use strict';

  var EC = w.EduCanvas;
  var esc = EC.esc;

  var LEVEL_PROFILES = {
    VIII: {
      code: 'VIII',
      grade: 'Kelas VIII / Fase D',
      recommendedCount: 6,
      durationPerSlide: 8,
      hint: 'Saran SMP Kelas VIII: 5–8 slide ringkas, bahasa konkret & aktivitas terbimbing.'
    },
    X: {
      code: 'X',
      grade: 'Kelas X / Fase E',
      recommendedCount: 10,
      durationPerSlide: 9,
      hint: 'Saran SMA Kelas X: 8–10 slide lengkap dengan analogi nyata, Mini-Lab, & kuis berpetunjuk.'
    },
    XI: {
      code: 'XI',
      grade: 'Kelas XI / Fase F Lanjut',
      recommendedCount: 12,
      durationPerSlide: 9,
      hint: 'Saran SMA Kelas XI: 10–12 slide dengan studi kasus perbandingan & latihan analisis.'
    },
    XII: {
      code: 'XII',
      grade: 'Kelas XII / Fase F Akhir',
      recommendedCount: 15,
      durationPerSlide: 9,
      hint: 'Saran SMA Kelas XII: 12–15 slide mendalam dengan tantangan HOTS & perancangan proyek.'
    }
  };

  var LEVEL_STARTERS = {
    VIII: {
      subject: 'Koding & Kecerdasan Artifisial',
      title: 'Berpikir Komputasional & Jejak Digital Sehat',
      subtitle: 'Memecah masalah harian secara logis sambil menjaga keamanan diri di internet'
    },
    X: {
      subject: 'Informatika',
      title: 'Struktur Data Antrean (Queue) & Tumpukan (Stack)',
      subtitle: 'Bagaimana komputer mengatur data persis seperti antrean kantin & tumpukan piring di dunia nyata'
    },
    XI: {
      subject: 'Informatika & KKA',
      title: 'Pemrograman Berorientasi Objek & Klasifikasi Data',
      subtitle: 'Merancang kelas modular dan melatih model klasifikasi data secara sistematis'
    },
    XII: {
      subject: 'Koding & Kecerdasan Artifisial',
      title: 'Integrasi Prompt Engineering & Pengembangan Aplikasi',
      subtitle: 'Merancang alur aplikasi web berbasis API & evaluasi keandalan keluaran LLM'
    }
  };

  var TYPE_LABELS = {
    cover: 'Sampul',
    roadmap: 'Peta Belajar',
    hook: 'Pemantik',
    concept: 'Konsep Inti',
    comparison: 'Bandingkan',
    minilab: 'Mini-Lab',
    quiz: 'Kuis',
    summary: 'Rangkuman',
    reflection: 'Refleksi'
  };

  var draft = null;
  var editIdx = 0;
  var editQuizIdx = 0;

  function detectLevel(gradeStr) {
    var s = String(gradeStr || '').toUpperCase();
    if (/XII|12/.test(s)) return 'XII';
    if (/XI|11/.test(s)) return 'XI';
    if (/VIII|\b8\b/.test(s)) return 'VIII';
    return 'X';
  }

  function nextUniqueId(base, slides) {
    var used = {};
    (slides || []).forEach(function (sl) { if (sl && sl.id) used[sl.id] = true; });
    var n = 1;
    var candidate = base + '-' + n;
    while (used[candidate]) { n += 1; candidate = base + '-' + n; }
    return candidate;
  }

  function createSlideTemplate(type, levelCode, slides) {
    var lvl = LEVEL_PROFILES[levelCode] || LEVEL_PROFILES.X;
    var num = (slides ? slides.length : 0) + 1;
    var id = nextUniqueId('s' + num, slides);
    var baseGuide = {
      script: 'Arahkan siswa mengikuti langkah pada slide ini (' + lvl.grade + ').',
      misconception: 'Pastikan istilah kunci dipahami lewat contoh nyata sebelum lanjut.',
      transition: 'Mari lanjut ke tahap berikutnya.'
    };
    var baseBook = {
      source: 'Referensi ' + lvl.grade,
      summaryTitle: 'Pendalaman Materi Tambahan',
      sections: [{ heading: 'Penjelasan Ringkas', content: 'Tambahkan ringkasan teori, rumus, atau contoh kode pada bagian Laci Bedah Buku.' }]
    };

    if (type === 'cover') {
      return {
        id: id, type: 'cover', phase: 'Pemantik', cue: 'SIMAK', durationMin: 4,
        title: (draft && draft.meta && draft.meta.title) || 'Judul Pertemuan Baru',
        lead: 'Pengantar topik utama dan relevansi di dunia nyata.',
        contextPill: 'Konteks Nyata (' + lvl.grade + ')',
        missions: ['Memahami konsep utama materi.', 'Mempraktikkan keterampilan inti di kelas.', 'Menyelesaikan evaluasi & refleksi mandiri.'],
        textbookDrawer: baseBook, teacherGuide: baseGuide
      };
    }
    if (type === 'roadmap') {
      return {
        id: id, type: 'roadmap', phase: 'Pemantik', cue: 'SIMAK', durationMin: 4,
        title: 'Peta Perjalanan Belajar',
        lead: 'Tahapan aktivitas yang akan dijalani selama pertemuan.',
        steps: [
          { no: 1, label: 'Pemantik', desc: 'Mengamati kasus kontekstual.', min: '10 mnt', accent: 'amber' },
          { no: 2, label: 'Konsep Inti', desc: 'Membedah prinsip utama.', min: '25 mnt', accent: 'blue' },
          { no: 3, label: 'Praktik', desc: 'Simulasi & diskusi kelompok.', min: '25 mnt', accent: 'mint' },
          { no: 4, label: 'Evaluasi', desc: 'Kuis & refleksi mandiri.', min: '15 mnt', accent: 'coral' }
        ],
        textbookDrawer: baseBook, teacherGuide: baseGuide
      };
    }
    if (type === 'hook') {
      return {
        id: id, type: 'hook', phase: 'Pemantik', cue: 'DISKUSI', durationMin: 8,
        title: 'Tantangan Pemantik (' + lvl.grade + ')',
        lead: 'Amati kasus nyata sebelum membahas definisi formal.',
        promptBox: 'Apa masalah nyata yang bisa dipecahkan oleh konsep pertemuan ini? Diskusikan 1 menit!',
        revealLabel: 'Ungkap Jawaban & Analisis',
        revealTitle: 'Insight Kunci Pertemuan',
        revealBody: 'Konsep inti membantu kita menyusun solusi yang sistematis dan dapat diuji kebenarannya.',
        textbookDrawer: baseBook, teacherGuide: baseGuide
      };
    }
    if (type === 'comparison') {
      return {
        id: id, type: 'comparison', phase: 'Konsep Inti', cue: 'DISKUSI', durationMin: 10,
        title: 'Perbandingan Konsep Kunci (' + lvl.grade + ')',
        lead: 'Klik kartu untuk membalik penjelasan dan perbedaannya.',
        cards: [
          { badge: 'Kartu 1', accent: 'blue', frontTitle: 'Pendekatan A', frontHint: 'Klik untuk membalik ->', backTitle: 'Karakteristik A', backBody: 'Cocok untuk kondisi masalah pertama.' },
          { badge: 'Kartu 2', accent: 'mint', frontTitle: 'Pendekatan B', frontHint: 'Klik untuk membalik ->', backTitle: 'Karakteristik B', backBody: 'Lebih efektif saat skala data membesar.' }
        ],
        textbookDrawer: baseBook, teacherGuide: baseGuide
      };
    }
    if (type === 'minilab') {
      return {
        id: id, type: 'minilab', phase: 'Simulasi', cue: 'PRAKTIK', durationMin: 15,
        title: 'Mini-Lab Praktik Interaktif',
        lead: 'Uji pemahaman langkah dan klasifikasi kasus secara langsung.',
        labTabs: [
          {
            id: 'sort',
            title: 'Urutkan Langkah Kerja',
            kind: 'sort',
            prompt: 'Susun urutan langkah penyelesaian masalah dari awal sampai akhir:',
            correctOrder: ['Identifikasi masalah', 'Rancang model solusi', 'Uji hasil pada data contoh', 'Evaluasi & perbaiki']
          },
          {
            id: 'classify',
            title: 'Klasifikasi Contoh',
            kind: 'classify',
            buckets: ['Sesuai Konsep', 'Perlu Perbaikan'],
            items: [
              { id: 'i1', label: 'Langkah terstruktur dan dapat diulang', answer: 'Sesuai Konsep' },
              { id: 'i2', label: 'Keputusan acak tanpa aturan', answer: 'Perlu Perbaikan' }
            ]
          }
        ],
        textbookDrawer: baseBook, teacherGuide: baseGuide
      };
    }
    if (type === 'quiz') {
      return {
        id: id, type: 'quiz', phase: 'Kuis', cue: 'JAWAB', durationMin: 10,
        title: 'Kuis Cek Pemahaman (' + lvl.grade + ')',
        lead: 'Manfaatkan tombol Buka Petunjuk bila ragu sebelum memilih jawaban.',
        questions: [
          {
            q: 'Manakah pernyataan yang paling tepat menggambarkan tujuan materi ini?',
            hint: 'Perhatikan kembali kata kunci pada slide konsep inti.',
            options: [
              'Menyelesaikan masalah secara sistematis dan terukur',
              'Menghafal definisi tanpa memahami penerapannya',
              'Menghindari pengujian solusi pada kasus nyata',
              'Mengabaikan efisiensi langkah kerja'
            ],
            answer: 0,
            feedback: [
              'Tepat! Sistematis dan terukur adalah inti pembelajaran materi ini.',
              'Hafalan saja belum cukup tanpa memahami penerapan nyatanya.',
              'Pengujian penting agar solusi terbukti valid.',
              'Efisiensi langkah menentukan kualitas penyelesaian masalah.'
            ]
          }
        ],
        textbookDrawer: baseBook, teacherGuide: baseGuide
      };
    }
    if (type === 'summary') {
      return {
        id: id, type: 'summary', phase: 'Rangkuman', cue: 'SIMAK', durationMin: 6,
        title: 'Rangkuman & Glosarium Kunci',
        lead: 'Ringkasan perbandingan konsep dan daftar istilah penting.',
        diagram: {
          type: 'compare',
          caption: 'Peta Ringkas Konsep',
          leftTitle: 'Poin Utama',
          leftPoints: ['Definisi inti materi', 'Alur penerapan di dunia nyata'],
          rightTitle: 'Hal yang Dihindari',
          rightPoints: ['Salah paham konsep dasar', 'Melewati langkah uji coba']
        },
        glossary: [
          { term: 'Konsep Inti', def: 'Gagasan pokok yang menjadi dasar pemecahan masalah pada pertemuan ini.' },
          { term: 'Evaluasi', def: 'Proses memeriksa ketepatan dan efisiensi solusi yang dibuat.' }
        ],
        textbookDrawer: baseBook, teacherGuide: baseGuide
      };
    }
    if (type === 'reflection') {
      return {
        id: id, type: 'reflection', phase: 'Rangkuman', cue: 'JAWAB', durationMin: 5,
        title: 'Refleksi & Pilihan Tantangan Mandiri',
        lead: 'Pilih tingkat pemahamanmu dan ambil satu misi lanjutan.',
        reflections: [
          'Saya menguasai konsep utama dan siap mencoba tantangan mandiri',
          'Saya cukup paham, masih ingin mengulang latihan di Mini-Lab',
          'Saya perlu membaca ulang Laci Bedah Buku atau bertanya ke guru'
        ],
        challenges: [
          { tier: 'Dasar', accent: 'mint', heading: 'Contoh Sehari-hari', body: 'Catat 3 contoh penerapan materi ini di lingkungan sekolah/rumah.' },
          { tier: 'Standar', accent: 'blue', heading: 'Praktik Terpandu', body: 'Susun langkah penyelesaian masalah sederhana secara tertulis.' },
          { tier: 'Tantangan (HOTS)', accent: 'coral', heading: 'Proyek Mini Kreatif', body: 'Rancang solusi inovatif dan presentasikan ke teman sebangku.' }
        ],
        textbookDrawer: baseBook, teacherGuide: baseGuide
      };
    }
    return {
      id: id, type: 'concept', phase: 'Konsep Inti', cue: 'SIMAK', durationMin: 12,
      title: 'Pendalaman Konsep (' + lvl.grade + ')',
      lead: 'Buka poin konsep satu per satu agar fokus siswa terjaga.',
      progressiveReveal: true,
      cards: [
        { badge: 'Poin 1', accent: 'blue', heading: 'Prinsip Utama', body: 'Jelaskan konsep dasar dengan analogi yang dekat dengan pengalaman siswa ' + lvl.grade + '.' },
        { badge: 'Poin 2', accent: 'mint', heading: 'Cara Kerja & Contoh', body: 'Tunjukkan langkah penerapan nyata beserta perubahan input menjadi output.' },
        { badge: 'Waspada Keliru', accent: 'amber', heading: 'Hal yang Sering Tertukar', body: 'Tegaskan batasan konsep agar siswa tidak keliru saat mengerjakan latihan.' }
      ],
      textbookDrawer: baseBook, teacherGuide: baseGuide
    };
  }

  function adjustLessonToCount(lessonObj, levelCode, targetCount) {
    var count = Math.max(3, Math.min(20, Number(targetCount) || 10));
    var lvl = LEVEL_PROFILES[levelCode] || LEVEL_PROFILES.X;
    var out = EC.deepClone(lessonObj || w.EC_SAMPLE_LESSON);
    out.meta = out.meta || {};
    out.meta.grade = lvl.grade;
    out.meta.durationMinutes = count * lvl.durationPerSlide;
    out.slides = Array.isArray(out.slides) ? out.slides.slice() : [];

    if (!out.slides.length) {
      out.slides.push(createSlideTemplate('cover', levelCode, out.slides));
    }

    var expandPool = ['concept', 'comparison', 'minilab', 'quiz', 'concept'];
    if (levelCode === 'VIII') expandPool = ['hook', 'concept', 'minilab', 'quiz'];
    if (levelCode === 'XI' || levelCode === 'XII') expandPool = ['concept', 'comparison', 'minilab', 'concept', 'quiz'];

    if (out.slides.length < count) {
      var tailStart = out.slides.length;
      for (var t = out.slides.length - 1; t >= 0; t--) {
        if (out.slides[t].type === 'summary' || out.slides[t].type === 'reflection') tailStart = t;
        else break;
      }
      var idxPool = 0;
      while (out.slides.length < count) {
        var nextType = expandPool[idxPool % expandPool.length];
        idxPool += 1;
        var extraSlide = createSlideTemplate(nextType, levelCode, out.slides);
        extraSlide.title = extraSlide.title + ' #' + out.slides.length;
        out.slides.splice(tailStart, 0, extraSlide);
        tailStart += 1;
      }
    } else if (out.slides.length > count) {
      // Pertahankan slide pembuka (indeks 0) dan bagian penutup selama muat
      var keptHead = [out.slides[0]];
      var tailSlides = [];
      for (var k = out.slides.length - 1; k >= 1 && tailSlides.length < Math.min(2, count - 2); k--) {
        if (out.slides[k].type === 'reflection' || out.slides[k].type === 'summary') {
          tailSlides.unshift(out.slides[k]);
        }
      }
      var middleNeed = Math.max(0, count - keptHead.length - tailSlides.length);
      var usedRef = {};
      tailSlides.forEach(function (s) { usedRef[s.id] = true; });
      var middle = out.slides.slice(1).filter(function (s) { return !usedRef[s.id]; }).slice(0, middleNeed);
      out.slides = keptHead.concat(middle, tailSlides).slice(0, count);
    }

    return out;
  }

  function buildLeveledStarter(levelCode, targetCount) {
    var lvl = LEVEL_PROFILES[levelCode] || LEVEL_PROFILES.X;
    var starter = LEVEL_STARTERS[levelCode] || LEVEL_STARTERS.X;
    var count = Math.max(3, Math.min(20, Number(targetCount) || lvl.recommendedCount));
    if (levelCode === 'X' && w.EC_SAMPLE_LESSON) {
      return adjustLessonToCount(w.EC_SAMPLE_LESSON, 'X', count);
    }
    var baseSeq = ['cover', 'roadmap', 'hook', 'concept', 'minilab', 'quiz', 'summary', 'reflection'];
    if (count <= 6) baseSeq = ['cover', 'hook', 'concept', 'minilab', 'quiz', 'reflection'];
    var fresh = {
      meta: {
        title: starter.title,
        subtitle: starter.subtitle,
        subject: starter.subject,
        grade: lvl.grade,
        meeting: 'Pertemuan 1',
        durationMinutes: count * lvl.durationPerSlide,
        theme: (draft && draft.meta && draft.meta.theme) || 'ocean-blue',
        author: 'Guru Pengampu · PPDM',
        textbookRef: 'Kurikulum Nasional · ' + starter.subject + ' (' + lvl.grade + ')'
      },
      slides: []
    };
    for (var i = 0; i < Math.min(baseSeq.length, count); i++) {
      var sl = createSlideTemplate(baseSeq[i], levelCode, fresh.slides);
      if (i === 0) {
        sl.title = starter.title;
        sl.lead = starter.subtitle;
      }
      fresh.slides.push(sl);
    }
    return adjustLessonToCount(fresh, levelCode, count);
  }

  function byId(id) { return d.getElementById(id); }

  function setStatus(txt) {
    var el = byId('ec-visual-status');
    if (el) el.textContent = txt;
  }

  function syncJsonTextareaFromDraft() {
    var ta = byId('ec-json-input');
    if (ta && draft) ta.value = JSON.stringify(draft, null, 2);
  }

  function syncMetaFromForm() {
    if (!draft) return;
    draft.meta = draft.meta || {};
    var mt = byId('ec-meta-title');
    var ms = byId('ec-meta-sub');
    var msub = byId('ec-meta-subject');
    var mmeet = byId('ec-meta-meeting');
    var lvlSel = byId('ec-level-select');
    var thSel = byId('ec-theme-select');
    if (mt) draft.meta.title = mt.value.trim() || 'Materi Presentasi';
    if (ms) draft.meta.subtitle = ms.value.trim();
    if (msub) draft.meta.subject = msub.value.trim() || 'Informatika';
    if (mmeet) draft.meta.meeting = mmeet.value.trim() || 'Pertemuan 1';
    if (lvlSel && LEVEL_PROFILES[lvlSel.value]) draft.meta.grade = LEVEL_PROFILES[lvlSel.value].grade;
    if (thSel) draft.meta.theme = thSel.value || 'ocean-blue';
  }

  function paintMetaToForm() {
    if (!draft) return;
    var meta = draft.meta || {};
    var mt = byId('ec-meta-title');
    var ms = byId('ec-meta-sub');
    var msub = byId('ec-meta-subject');
    var mmeet = byId('ec-meta-meeting');
    var lvlSel = byId('ec-level-select');
    var cntIn = byId('ec-slide-count-input');
    var thSel = byId('ec-theme-select');
    var hintEl = byId('ec-level-hint');

    if (mt) mt.value = meta.title || '';
    if (ms) ms.value = meta.subtitle || '';
    if (msub) msub.value = meta.subject || '';
    if (mmeet) mmeet.value = meta.meeting || '';
    if (thSel) thSel.value = meta.theme || 'ocean-blue';

    var lvlCode = detectLevel(meta.grade);
    if (lvlSel) lvlSel.value = lvlCode;
    if (cntIn) cntIn.value = String((draft.slides && draft.slides.length) || LEVEL_PROFILES[lvlCode].recommendedCount);
    if (hintEl) hintEl.textContent = LEVEL_PROFILES[lvlCode].hint;
  }

  function paintSlideNavList() {
    var listEl = byId('ec-slide-nav-list');
    var cntEl = byId('ec-nav-count');
    var slides = (draft && draft.slides) || [];
    if (cntEl) cntEl.textContent = String(slides.length);
    if (!listEl) return;

    listEl.innerHTML = slides.map(function (sl, idx) {
      var active = idx === editIdx ? ' is-selected' : '';
      return (
        '<button type="button" class="ec-slide-item' + active + '" data-edit-idx="' + idx + '">' +
          '<span class="ec-slide-item-top"><span>Slide ' + (idx + 1) + ' · ' + esc(TYPE_LABELS[sl.type] || sl.type) + '</span><span>' + esc(sl.cue || 'SIMAK') + '</span></span>' +
          '<span class="ec-slide-item-ttl">' + esc(sl.title || '(Tanpa judul)') + '</span>' +
        '</button>'
      );
    }).join('');

    listEl.querySelectorAll('[data-edit-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        syncCurrentSlideFromForm();
        editIdx = Number(btn.getAttribute('data-edit-idx')) || 0;
        editQuizIdx = 0;
        paintSlideNavList();
        paintSlideForm();
      });
    });

    var delBtn = byId('ec-del-slide-btn');
    var upBtn = byId('ec-up-slide-btn');
    var dnBtn = byId('ec-down-slide-btn');
    if (delBtn) delBtn.disabled = slides.length <= 1;
    if (upBtn) upBtn.disabled = editIdx <= 0;
    if (dnBtn) dnBtn.disabled = editIdx >= slides.length - 1;
  }

  function renderQuizQuestionFields(sl) {
    var qs = sl.questions || [];
    if (!qs.length) {
      sl.questions = [{
        q: 'Pertanyaan baru...', hint: '', options: ['Opsi A', 'Opsi B', 'Opsi C', 'Opsi D'], answer: 0,
        feedback: ['Benar.', 'Kurang tepat.', 'Kurang tepat.', 'Kurang tepat.']
      }];
    }
    if (editQuizIdx >= sl.questions.length) editQuizIdx = sl.questions.length - 1;
    if (editQuizIdx < 0) editQuizIdx = 0;
    var q = sl.questions[editQuizIdx];
    var opts = q.options || ['', '', '', ''];
    var pills = sl.questions.map(function (_item, idx) {
      return '<button type="button" class="ec-btn ec-btn-sm' + (idx === editQuizIdx ? ' is-primary' : '') + '" data-quiz-pick-edit="' + idx + '">Soal ' + (idx + 1) + '</button>';
    }).join('');

    return (
      '<div class="ec-field">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<label>Daftar Soal Kuis</label>' +
          '<div style="display:flex;gap:6px">' +
            '<button type="button" class="ec-btn ec-btn-sm is-mint" id="ec-q-add-btn">+ Soal</button>' +
            '<button type="button" class="ec-btn ec-btn-sm is-coral" id="ec-q-del-btn"' + (sl.questions.length <= 1 ? ' disabled' : '') + '>Hapus Soal</button>' +
          '</div>' +
        '</div>' +
        '<div class="ec-preset-row">' + pills + '</div>' +
      '</div>' +
      '<div class="ec-field"><label for="ec-sf-q-text">Teks Pertanyaan Soal ' + (editQuizIdx + 1) + '</label><textarea id="ec-sf-q-text">' + esc(q.q || '') + '</textarea></div>' +
      '<div class="ec-field"><label for="ec-sf-q-hint">Petunjuk (Hint) Opsional</label><input type="text" id="ec-sf-q-hint" value="' + esc(q.hint || '') + '"></div>' +
      '<div class="ec-form-grid-2">' +
        '<div class="ec-field"><label for="ec-sf-q-o0">Opsi A</label><input type="text" id="ec-sf-q-o0" value="' + esc(opts[0] || '') + '"></div>' +
        '<div class="ec-field"><label for="ec-sf-q-o1">Opsi B</label><input type="text" id="ec-sf-q-o1" value="' + esc(opts[1] || '') + '"></div>' +
        '<div class="ec-field"><label for="ec-sf-q-o2">Opsi C</label><input type="text" id="ec-sf-q-o2" value="' + esc(opts[2] || '') + '"></div>' +
        '<div class="ec-field"><label for="ec-sf-q-o3">Opsi D</label><input type="text" id="ec-sf-q-o3" value="' + esc(opts[3] || '') + '"></div>' +
      '</div>' +
      '<div class="ec-form-grid-2">' +
        '<div class="ec-field"><label for="ec-sf-q-ans">Kunci Jawaban Benar</label><select id="ec-sf-q-ans">' +
          ['A', 'B', 'C', 'D'].map(function (ltr, idx) {
            return '<option value="' + idx + '"' + (Number(q.answer) === idx ? ' selected' : '') + '>Opsi ' + ltr + '</option>';
          }).join('') +
        '</select></div>' +
        '<div class="ec-field"><label for="ec-sf-q-fb">Penjelasan Jawaban Benar</label><input type="text" id="ec-sf-q-fb" value="' + esc((q.feedback && q.feedback[q.answer]) || '') + '"></div>' +
      '</div>'
    );
  }

  function paintSlideForm() {
    var slides = (draft && draft.slides) || [];
    var sl = slides[editIdx];
    if (!sl) return;

    var hd = byId('ec-slide-form-heading');
    var tb = byId('ec-sf-type-badge');
    if (hd) hd.textContent = 'Edit Slide ' + (editIdx + 1) + ' — ' + (TYPE_LABELS[sl.type] || sl.type);
    if (tb) tb.textContent = sl.type;

    if (byId('ec-sf-title')) byId('ec-sf-title').value = sl.title || '';
    if (byId('ec-sf-lead')) byId('ec-sf-lead').value = sl.lead || '';
    if (byId('ec-sf-phase')) byId('ec-sf-phase').value = sl.phase || 'Konsep Inti';
    if (byId('ec-sf-cue')) byId('ec-sf-cue').value = sl.cue || 'SIMAK';
    if (byId('ec-sf-dur')) byId('ec-sf-dur').value = String(sl.durationMin || 8);

    // Textbook drawer fields
    var td = sl.textbookDrawer || {};
    var firstSec = (td.sections && td.sections[0]) || {};
    if (byId('ec-sf-book-src')) byId('ec-sf-book-src').value = td.source || '';
    if (byId('ec-sf-book-title')) byId('ec-sf-book-title').value = td.summaryTitle || '';
    if (byId('ec-sf-book-content')) byId('ec-sf-book-content').value = firstSec.content || '';
    if (byId('ec-sf-book-code')) byId('ec-sf-book-code').value = firstSec.codeOrFormula || '';

    // Teacher guide fields
    var tg = sl.teacherGuide || {};
    if (byId('ec-sf-tg-script')) byId('ec-sf-tg-script').value = tg.script || '';
    if (byId('ec-sf-tg-misc')) byId('ec-sf-tg-misc').value = tg.misconception || '';
    if (byId('ec-sf-tg-key')) byId('ec-sf-tg-key').value = tg.answerKey || '';
    if (byId('ec-sf-tg-trans')) byId('ec-sf-tg-trans').value = tg.transition || '';

    // Dynamic slide-type specific form
    var spec = byId('ec-sf-specific');
    if (!spec) return;
    var html = '';

    if (sl.type === 'cover') {
      html =
        '<div class="ec-field"><label for="ec-sf-cover-pill">Konteks Nyata (Pill Kuning)</label><input type="text" id="ec-sf-cover-pill" value="' + esc(sl.contextPill || '') + '"></div>' +
        '<div class="ec-field"><label for="ec-sf-cover-missions">Misi Belajar Hari Ini (1 baris = 1 poin)</label><textarea id="ec-sf-cover-missions">' + esc((sl.missions || []).join('\n')) + '</textarea></div>';
    } else if (sl.type === 'roadmap') {
      var stepLines = (sl.steps || []).map(function (st) { return [st.label || '', st.desc || '', st.min || ''].join(' | '); }).join('\n');
      html = '<div class="ec-field"><label for="ec-sf-roadmap-steps">Langkah Peta Belajar (1 baris per tahap: Judul | Penjelasan | Durasi)</label><textarea id="ec-sf-roadmap-steps" style="min-height:110px">' + esc(stepLines) + '</textarea></div>';
    } else if (sl.type === 'hook') {
      html =
        '<div class="ec-field"><label for="ec-sf-hook-prompt">Pertanyaan / Tantangan Pemantik</label><textarea id="ec-sf-hook-prompt">' + esc(sl.promptBox || '') + '</textarea></div>' +
        '<div class="ec-form-grid-2">' +
          '<div class="ec-field"><label for="ec-sf-hook-btn">Label Tombol Ungkap</label><input type="text" id="ec-sf-hook-btn" value="' + esc(sl.revealLabel || 'Ungkap Jawaban') + '"></div>' +
          '<div class="ec-field"><label for="ec-sf-hook-title">Judul Fakta Terungkap</label><input type="text" id="ec-sf-hook-title" value="' + esc(sl.revealTitle || '') + '"></div>' +
        '</div>' +
        '<div class="ec-field"><label for="ec-sf-hook-body">Penjelasan Jawaban Pemantik</label><textarea id="ec-sf-hook-body">' + esc(sl.revealBody || '') + '</textarea></div>';
    } else if (sl.type === 'comparison') {
      var cmpLines = (sl.cards || []).map(function (c) {
        return [c.frontTitle || '', c.backTitle || '', c.backBody || ''].join(' | ');
      }).join('\n');
      html = '<div class="ec-field"><label for="ec-sf-cmp-cards">Kartu Balik (1 baris per kartu: Judul Depan | Judul Belakang | Penjelasan Belakang)</label><textarea id="ec-sf-cmp-cards" style="min-height:116px">' + esc(cmpLines) + '</textarea></div>';
    } else if (sl.type === 'minilab') {
      var tabs = sl.labTabs || [];
      var activeLab = tabs.find(function (t) { return t.kind === 'sort'; }) || tabs[0] || { title: 'Aktivitas Mini-Lab', kind: 'flowchart', description: '' };
      var linesText = activeLab.kind === 'sort'
        ? (activeLab.correctOrder || []).join('\n')
        : (activeLab.kind === 'classify' ? (activeLab.items || []).map(function (x) { return x.label + ' | ' + x.answer; }).join('\n') : '');
      html =
        '<div class="ec-field"><label for="ec-sf-lab-title">Judul Tab Lab Utama</label><input type="text" id="ec-sf-lab-title" value="' + esc(activeLab.title || '') + '"></div>' +
        '<div class="ec-field"><label for="ec-sf-lab-desc">' + (activeLab.kind === 'sort' ? 'Instruksi Susun Urutan' : 'Instruksi Simulasi') + '</label><input type="text" id="ec-sf-lab-desc" value="' + esc(activeLab.prompt || activeLab.description || '') + '"></div>' +
        (activeLab.kind !== 'flowchart'
          ? '<div class="ec-field"><label for="ec-sf-lab-lines">' + (activeLab.kind === 'sort' ? 'Urutan Langkah Benar (1 baris = 1 langkah)' : 'Daftar Soal Klasifikasi (1 baris: Pernyataan | Kategori)') + '</label><textarea id="ec-sf-lab-lines" style="min-height:96px">' + esc(linesText) + '</textarea></div>'
          : '');
    } else if (sl.type === 'quiz') {
      html = renderQuizQuestionFields(sl);
    } else if (sl.type === 'summary') {
      var dg = sl.diagram || {};
      var glosLines = (sl.glossary || []).map(function (g) { return (g.term || '') + ' : ' + (g.def || ''); }).join('\n');
      html =
        '<div class="ec-form-grid-2">' +
          '<div class="ec-field"><label for="ec-sf-sum-ltitle">Judul Kolom Kiri</label><input type="text" id="ec-sf-sum-ltitle" value="' + esc(dg.leftTitle || 'Konsep A') + '"></div>' +
          '<div class="ec-field"><label for="ec-sf-sum-rtitle">Judul Kolom Kanan</label><input type="text" id="ec-sf-sum-rtitle" value="' + esc(dg.rightTitle || 'Konsep B') + '"></div>' +
        '</div>' +
        '<div class="ec-form-grid-2">' +
          '<div class="ec-field"><label for="ec-sf-sum-lpts">Poin Kolom Kiri (1 baris = 1 poin)</label><textarea id="ec-sf-sum-lpts">' + esc((dg.leftPoints || []).join('\n')) + '</textarea></div>' +
          '<div class="ec-field"><label for="ec-sf-sum-rpts">Poin Kolom Kanan (1 baris = 1 poin)</label><textarea id="ec-sf-sum-rpts">' + esc((dg.rightPoints || []).join('\n')) + '</textarea></div>' +
        '</div>' +
        '<div class="ec-field"><label for="ec-sf-sum-glos">Glosarium Kunci (1 baris: Istilah : Pengertian)</label><textarea id="ec-sf-sum-glos" style="min-height:96px">' + esc(glosLines) + '</textarea></div>';
    } else if (sl.type === 'reflection') {
      var chLines = (sl.challenges || []).map(function (c) { return [c.tier || '', c.heading || '', c.body || ''].join(' | '); }).join('\n');
      html =
        '<div class="ec-field"><label for="ec-sf-ref-list">Pilihan Refleksi Siswa (1 baris = 1 opsi)</label><textarea id="ec-sf-ref-list">' + esc((sl.reflections || []).join('\n')) + '</textarea></div>' +
        '<div class="ec-field"><label for="ec-sf-ref-tiers">3 Misi Tantangan (1 baris: Tingkat | Judul | Deskripsi)</label><textarea id="ec-sf-ref-tiers" style="min-height:96px">' + esc(chLines) + '</textarea></div>';
    } else {
      // concept (default)
      var cLines = (sl.cards || []).map(function (c) {
        return [c.badge || '', c.heading || '', c.body || ''].join(' | ');
      }).join('\n');
      var diagSteps = (sl.diagram && Array.isArray(sl.diagram.steps)) ? sl.diagram.steps.join(' -> ') : '';
      html =
        '<label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;cursor:pointer">' +
          '<input type="checkbox" id="ec-sf-concept-prog"' + (sl.progressiveReveal ? ' checked' : '') + '>' +
          'Tampilkan kartu poin satu per satu saat klik Lanjut (Progressive Reveal)' +
        '</label>' +
        '<div class="ec-field"><label for="ec-sf-concept-cards">Kartu Materi (1 baris per kartu: Label | Judul Kartu | Penjelasan)</label><textarea id="ec-sf-concept-cards" style="min-height:112px">' + esc(cLines) + '</textarea></div>' +
        '<div class="ec-field"><label for="ec-sf-concept-diag">Langkah Diagram Alur (opsional, pisahkan dengan -&gt;)</label><input type="text" id="ec-sf-concept-diag" placeholder="Input -> Proses -> Output" value="' + esc(diagSteps) + '"></div>';
    }

    spec.innerHTML = html;

    if (sl.type === 'quiz') {
      spec.querySelectorAll('[data-quiz-pick-edit]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncCurrentSlideFromForm();
          editQuizIdx = Number(btn.getAttribute('data-quiz-pick-edit')) || 0;
          paintSlideForm();
        });
      });
      var qAdd = byId('ec-q-add-btn');
      var qDel = byId('ec-q-del-btn');
      if (qAdd) qAdd.addEventListener('click', function () {
        syncCurrentSlideFromForm();
        sl.questions.push({
          q: 'Pertanyaan tambahan ' + (sl.questions.length + 1),
          hint: 'Gunakan petunjuk konsep inti.',
          options: ['Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D'],
          answer: 0,
          feedback: ['Jawaban tepat!', 'Kurang tepat.', 'Kurang tepat.', 'Kurang tepat.']
        });
        editQuizIdx = sl.questions.length - 1;
        paintSlideForm();
      });
      if (qDel) qDel.addEventListener('click', function () {
        if (sl.questions.length <= 1) return;
        syncCurrentSlideFromForm();
        sl.questions.splice(editQuizIdx, 1);
        editQuizIdx = Math.max(0, editQuizIdx - 1);
        paintSlideForm();
      });
    }
  }

  function nonEmptyLines(val) {
    return String(val || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
  }

  function syncCurrentSlideFromForm() {
    var slides = (draft && draft.slides) || [];
    var sl = slides[editIdx];
    if (!sl) return;

    if (byId('ec-sf-title')) sl.title = byId('ec-sf-title').value.trim() || 'Slide ' + (editIdx + 1);
    if (byId('ec-sf-lead')) sl.lead = byId('ec-sf-lead').value.trim();
    if (byId('ec-sf-phase')) sl.phase = byId('ec-sf-phase').value.trim() || 'Materi';
    if (byId('ec-sf-cue')) sl.cue = byId('ec-sf-cue').value || 'SIMAK';
    if (byId('ec-sf-dur')) sl.durationMin = Math.max(1, Number(byId('ec-sf-dur').value) || 8);

    // Textbook drawer sync
    var bSrc = byId('ec-sf-book-src') ? byId('ec-sf-book-src').value.trim() : '';
    var bTtl = byId('ec-sf-book-title') ? byId('ec-sf-book-title').value.trim() : '';
    var bCnt = byId('ec-sf-book-content') ? byId('ec-sf-book-content').value.trim() : '';
    var bCode = byId('ec-sf-book-code') ? byId('ec-sf-book-code').value.trim() : '';
    if (bSrc || bTtl || bCnt || bCode) {
      sl.textbookDrawer = sl.textbookDrawer || { source: '', summaryTitle: '', sections: [] };
      sl.textbookDrawer.source = bSrc || 'Referensi Materi';
      sl.textbookDrawer.summaryTitle = bTtl || 'Bedah Buku';
      var sec0 = (sl.textbookDrawer.sections && sl.textbookDrawer.sections[0]) || { heading: 'Penjelasan Konsep' };
      sec0.content = bCnt;
      if (bCode) sec0.codeOrFormula = bCode;
      else delete sec0.codeOrFormula;
      sl.textbookDrawer.sections = [sec0].concat((sl.textbookDrawer.sections || []).slice(1));
    }

    // Teacher guide sync
    if (byId('ec-sf-tg-script')) {
      sl.teacherGuide = sl.teacherGuide || {};
      sl.teacherGuide.script = byId('ec-sf-tg-script').value.trim();
      sl.teacherGuide.misconception = byId('ec-sf-tg-misc') ? byId('ec-sf-tg-misc').value.trim() : '';
      var kVal = byId('ec-sf-tg-key') ? byId('ec-sf-tg-key').value.trim() : '';
      if (kVal) sl.teacherGuide.answerKey = kVal;
      sl.teacherGuide.transition = byId('ec-sf-tg-trans') ? byId('ec-sf-tg-trans').value.trim() : '';
    }

    // Type-specific fields
    if (sl.type === 'cover') {
      if (byId('ec-sf-cover-pill')) sl.contextPill = byId('ec-sf-cover-pill').value.trim();
      if (byId('ec-sf-cover-missions')) sl.missions = nonEmptyLines(byId('ec-sf-cover-missions').value);
    } else if (sl.type === 'roadmap' && byId('ec-sf-roadmap-steps')) {
      var accents = ['amber', 'blue', 'mint', 'coral'];
      sl.steps = nonEmptyLines(byId('ec-sf-roadmap-steps').value).map(function (ln, i) {
        var p = ln.split('|').map(function (s) { return s.trim(); });
        return { no: i + 1, label: p[0] || ('Tahap ' + (i + 1)), desc: p[1] || '', min: p[2] || '10 mnt', accent: accents[i % accents.length] };
      });
    } else if (sl.type === 'hook') {
      if (byId('ec-sf-hook-prompt')) sl.promptBox = byId('ec-sf-hook-prompt').value.trim();
      if (byId('ec-sf-hook-btn')) sl.revealLabel = byId('ec-sf-hook-btn').value.trim() || 'Ungkap Jawaban';
      if (byId('ec-sf-hook-title')) sl.revealTitle = byId('ec-sf-hook-title').value.trim();
      if (byId('ec-sf-hook-body')) sl.revealBody = byId('ec-sf-hook-body').value.trim();
    } else if (sl.type === 'comparison' && byId('ec-sf-cmp-cards')) {
      var cAcc = ['blue', 'mint', 'amber', 'coral'];
      sl.cards = nonEmptyLines(byId('ec-sf-cmp-cards').value).map(function (ln, i) {
        var p = ln.split('|').map(function (s) { return s.trim(); });
        return {
          badge: 'Kartu ' + (i + 1),
          accent: cAcc[i % cAcc.length],
          frontTitle: p[0] || ('Kartu ' + (i + 1)),
          frontHint: 'Klik untuk membalik ->',
          backTitle: p[1] || (p[0] || 'Penjelasan'),
          backBody: p[2] || ''
        };
      });
    } else if (sl.type === 'minilab') {
      sl.labTabs = sl.labTabs || [];
      var targetLab = sl.labTabs.find(function (t) { return t.kind === 'sort'; }) || sl.labTabs[0];
      if (targetLab) {
        if (byId('ec-sf-lab-title')) targetLab.title = byId('ec-sf-lab-title').value.trim() || targetLab.title;
        if (byId('ec-sf-lab-desc')) {
          var dTxt = byId('ec-sf-lab-desc').value.trim();
          if (targetLab.kind === 'sort') targetLab.prompt = dTxt;
          else targetLab.description = dTxt;
        }
        if (byId('ec-sf-lab-lines')) {
          var lns = nonEmptyLines(byId('ec-sf-lab-lines').value);
          if (targetLab.kind === 'sort') {
            targetLab.correctOrder = lns;
          } else if (targetLab.kind === 'classify') {
            targetLab.items = lns.map(function (ln, i) {
              var p = ln.split('|').map(function (s) { return s.trim(); });
              return { id: 'it' + (i + 1), label: p[0] || ln, answer: p[1] || (targetLab.buckets && targetLab.buckets[0]) || 'Kategori A' };
            });
          }
        }
      }
    } else if (sl.type === 'quiz' && sl.questions && sl.questions[editQuizIdx] && byId('ec-sf-q-text')) {
      var q = sl.questions[editQuizIdx];
      q.q = byId('ec-sf-q-text').value.trim() || 'Pertanyaan';
      q.hint = byId('ec-sf-q-hint') ? byId('ec-sf-q-hint').value.trim() : '';
      q.options = [
        byId('ec-sf-q-o0') ? byId('ec-sf-q-o0').value.trim() : 'Opsi A',
        byId('ec-sf-q-o1') ? byId('ec-sf-q-o1').value.trim() : 'Opsi B',
        byId('ec-sf-q-o2') ? byId('ec-sf-q-o2').value.trim() : 'Opsi C',
        byId('ec-sf-q-o3') ? byId('ec-sf-q-o3').value.trim() : 'Opsi D'
      ];
      q.answer = Math.max(0, Math.min(3, Number(byId('ec-sf-q-ans') ? byId('ec-sf-q-ans').value : 0)));
      var fbGood = byId('ec-sf-q-fb') ? byId('ec-sf-q-fb').value.trim() : '';
      q.feedback = [0, 1, 2, 3].map(function (idx) {
        if (idx === q.answer) return fbGood || 'Tepat sekali!';
        return (q.feedback && q.feedback[idx]) || 'Kurang tepat, coba tinjau kembali konsep utamanya.';
      });
    } else if (sl.type === 'summary') {
      if (byId('ec-sf-sum-ltitle')) {
        sl.diagram = sl.diagram || { type: 'compare', caption: 'Peta Ringkas Konsep' };
        sl.diagram.leftTitle = byId('ec-sf-sum-ltitle').value.trim();
        sl.diagram.rightTitle = byId('ec-sf-sum-rtitle') ? byId('ec-sf-sum-rtitle').value.trim() : '';
        sl.diagram.leftPoints = nonEmptyLines(byId('ec-sf-sum-lpts') ? byId('ec-sf-sum-lpts').value : '');
        sl.diagram.rightPoints = nonEmptyLines(byId('ec-sf-sum-rpts') ? byId('ec-sf-sum-rpts').value : '');
      }
      if (byId('ec-sf-sum-glos')) {
        sl.glossary = nonEmptyLines(byId('ec-sf-sum-glos').value).map(function (ln) {
          var idx = ln.indexOf(':');
          if (idx === -1) return { term: ln, def: '' };
          return { term: ln.slice(0, idx).trim(), def: ln.slice(idx + 1).trim() };
        });
      }
    } else if (sl.type === 'reflection') {
      if (byId('ec-sf-ref-list')) sl.reflections = nonEmptyLines(byId('ec-sf-ref-list').value);
      if (byId('ec-sf-ref-tiers')) {
        var tAcc = ['mint', 'blue', 'coral'];
        sl.challenges = nonEmptyLines(byId('ec-sf-ref-tiers').value).map(function (ln, i) {
          var p = ln.split('|').map(function (s) { return s.trim(); });
          return { tier: p[0] || ('Tingkat ' + (i + 1)), accent: tAcc[i % tAcc.length], heading: p[1] || '', body: p[2] || '' };
        });
      }
    } else if (byId('ec-sf-concept-cards')) {
      if (byId('ec-sf-concept-prog')) sl.progressiveReveal = !!byId('ec-sf-concept-prog').checked;
      var kAcc = ['blue', 'mint', 'amber', 'coral'];
      sl.cards = nonEmptyLines(byId('ec-sf-concept-cards').value).map(function (ln, i) {
        var p = ln.split('|').map(function (s) { return s.trim(); });
        if (p.length === 1) return { badge: 'Poin ' + (i + 1), accent: kAcc[i % kAcc.length], heading: 'Poin ' + (i + 1), body: p[0] };
        if (p.length === 2) return { badge: 'Poin ' + (i + 1), accent: kAcc[i % kAcc.length], heading: p[0], body: p[1] };
        return { badge: p[0], accent: kAcc[i % kAcc.length], heading: p[1], body: p.slice(2).join(' | ') };
      });
      if (byId('ec-sf-concept-diag')) {
        var rawD = byId('ec-sf-concept-diag').value.trim();
        var stepsD = rawD ? rawD.split(/->|\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean) : [];
        if (stepsD.length) sl.diagram = { type: 'flow', caption: 'Alur ' + sl.title, steps: stepsD };
        else delete sl.diagram;
      }
    }
  }

  function switchTab(tabName) {
    var vTab = byId('ec-tab-visual');
    var jTab = byId('ec-tab-json');
    var vPanel = byId('ec-panel-visual');
    var jPanel = byId('ec-panel-json');
    var showJson = tabName === 'json';

    if (showJson) {
      syncMetaFromForm();
      syncCurrentSlideFromForm();
      syncJsonTextareaFromDraft();
    } else {
      var ta = byId('ec-json-input');
      if (ta && ta.value.trim()) {
        try {
          var parsed = JSON.parse(ta.value);
          if (EC.validateLesson(parsed).ok) {
            draft = parsed;
            if (editIdx >= draft.slides.length) editIdx = 0;
            paintMetaToForm();
            paintSlideNavList();
            paintSlideForm();
          }
        } catch (_) {}
      }
    }

    if (vTab) vTab.setAttribute('aria-selected', showJson ? 'false' : 'true');
    if (jTab) jTab.setAttribute('aria-selected', showJson ? 'true' : 'false');
    if (vPanel) vPanel.hidden = showJson;
    if (jPanel) jPanel.hidden = !showJson;
  }

  function refreshAllStudio() {
    paintMetaToForm();
    paintSlideNavList();
    paintSlideForm();
    syncJsonTextareaFromDraft();
  }

  function openEditor() {
    if (EC.state.studentSafe) return;
    draft = EC.deepClone(EC.state.lesson || w.EC_SAMPLE_LESSON);
    editIdx = Math.max(0, Math.min(draft.slides.length - 1, EC.state.slideIndex || 0));
    editQuizIdx = 0;

    var errEl = byId('ec-json-err');
    if (errEl) { errEl.hidden = true; errEl.textContent = ''; }

    var pubBox = byId('ec-portal-publish-box');
    if (pubBox) {
      var canPub = !!(w.EduCanvasHost && typeof w.EduCanvasHost.publishToPortal === 'function');
      pubBox.hidden = !canPub;
      var pj = byId('ec-pub-title');
      if (pj && draft && draft.meta) pj.value = draft.meta.title || '';
    }

    switchTab('visual');
    refreshAllStudio();
    setStatus('Total ' + draft.slides.length + ' slide (' + (draft.meta.grade || 'Kelas X') + '). Edit langsung di form lalu klik Simpan.');
    EC.openDialog('ec-editor-dlg');
  }

  function applyVisualChanges(closeAfter) {
    if (!draft) return;
    syncMetaFromForm();
    syncCurrentSlideFromForm();
    var v = EC.validateLesson(draft);
    if (!v.ok) {
      setStatus('⚠️ Periksa isian: ' + v.errors[0]);
      EC.toast(v.errors[0]);
      return;
    }
    var keepIdx = Math.max(0, Math.min(draft.slides.length - 1, editIdx));
    EC.loadLesson(draft, true);
    EC.setSlide(keepIdx);
    syncJsonTextareaFromDraft();
    var pj = byId('ec-pub-title');
    if (pj && draft.meta) pj.value = draft.meta.title || '';
    if (closeAfter) EC.closeDialog('ec-editor-dlg');
    EC.toast('✅ Materi & ' + draft.slides.length + ' slide berhasil disimpan!');
  }

  function applyEditorJson() {
    var ta = byId('ec-json-input');
    var errEl = byId('ec-json-err');
    if (!ta) return;
    try {
      var parsed = JSON.parse(ta.value);
      var v = EC.validateLesson(parsed);
      if (!v.ok) {
        if (errEl) { errEl.hidden = false; errEl.textContent = v.errors.join(' | '); }
        return;
      }
      draft = EC.deepClone(parsed);
      EC.loadLesson(parsed, true);
      EC.closeDialog('ec-editor-dlg');
      EC.toast('Materi JSON berhasil diterapkan');
    } catch (e) {
      if (errEl) { errEl.hidden = false; errEl.textContent = 'Syntax JSON tidak valid: ' + e.message; }
    }
  }

  function init() {
    var btn = byId('ec-btn-editor');
    if (btn) btn.addEventListener('click', openEditor);

    if (byId('ec-tab-visual')) byId('ec-tab-visual').addEventListener('click', function () { switchTab('visual'); });
    if (byId('ec-tab-json')) byId('ec-tab-json').addEventListener('click', function () { switchTab('json'); });

    var lvlSel = byId('ec-level-select');
    if (lvlSel) lvlSel.addEventListener('change', function () {
      var prof = LEVEL_PROFILES[lvlSel.value] || LEVEL_PROFILES.X;
      var hintEl = byId('ec-level-hint');
      if (hintEl) hintEl.textContent = prof.hint;
      var cntIn = byId('ec-slide-count-input');
      if (cntIn && draft) cntIn.value = String(prof.recommendedCount);
    });

    d.querySelectorAll('[data-preset-count]').forEach(function (pBtn) {
      pBtn.addEventListener('click', function () {
        var n = Number(pBtn.getAttribute('data-preset-count')) || 10;
        var cntIn = byId('ec-slide-count-input');
        if (cntIn) cntIn.value = String(n);
      });
    });

    var applyCountBtn = byId('ec-apply-count-btn');
    if (applyCountBtn) applyCountBtn.addEventListener('click', function () {
      if (!draft) return;
      syncMetaFromForm();
      syncCurrentSlideFromForm();
      var code = (lvlSel && lvlSel.value) || 'X';
      var count = Number((byId('ec-slide-count-input') && byId('ec-slide-count-input').value) || 10);
      draft = adjustLessonToCount(draft, code, count);
      editIdx = Math.max(0, Math.min(draft.slides.length - 1, editIdx));
      refreshAllStudio();
      setStatus('✅ Disesuaikan ke ' + draft.slides.length + ' slide (' + LEVEL_PROFILES[code].grade + '). Klik Simpan untuk menerapkan.');
    });

    var loadLevelBtn = byId('ec-load-level-btn');
    if (loadLevelBtn) loadLevelBtn.addEventListener('click', function () {
      var code = (lvlSel && lvlSel.value) || 'X';
      var prof = LEVEL_PROFILES[code] || LEVEL_PROFILES.X;
      var count = Number((byId('ec-slide-count-input') && byId('ec-slide-count-input').value) || prof.recommendedCount);
      draft = buildLeveledStarter(code, count);
      editIdx = 0;
      editQuizIdx = 0;
      refreshAllStudio();
      setStatus('✅ Contoh ' + draft.slides.length + ' slide ' + prof.grade + ' dimuat. Silakan sesuaikan isi lalu Simpan.');
    });

    var addSlideBtn = byId('ec-add-slide-btn');
    if (addSlideBtn) addSlideBtn.addEventListener('click', function () {
      if (!draft) return;
      syncMetaFromForm();
      syncCurrentSlideFromForm();
      var tp = (byId('ec-add-slide-type') && byId('ec-add-slide-type').value) || 'concept';
      var code = (lvlSel && lvlSel.value) || 'X';
      var newSl = createSlideTemplate(tp, code, draft.slides);
      draft.slides.splice(editIdx + 1, 0, newSl);
      editIdx = editIdx + 1;
      if (byId('ec-slide-count-input')) byId('ec-slide-count-input').value = String(draft.slides.length);
      refreshAllStudio();
      setStatus('➕ Slide baru (' + (TYPE_LABELS[tp] || tp) + ') ditambahkan di urutan ' + (editIdx + 1) + '.');
    });

    var dupBtn = byId('ec-dup-slide-btn');
    if (dupBtn) dupBtn.addEventListener('click', function () {
      if (!draft || !draft.slides[editIdx]) return;
      syncCurrentSlideFromForm();
      var copySl = EC.deepClone(draft.slides[editIdx]);
      copySl.id = nextUniqueId('copy', draft.slides);
      copySl.title = (copySl.title || 'Slide') + ' (Salinan)';
      draft.slides.splice(editIdx + 1, 0, copySl);
      editIdx += 1;
      if (byId('ec-slide-count-input')) byId('ec-slide-count-input').value = String(draft.slides.length);
      refreshAllStudio();
    });

    var upBtn = byId('ec-up-slide-btn');
    if (upBtn) upBtn.addEventListener('click', function () {
      if (!draft || editIdx <= 0) return;
      syncCurrentSlideFromForm();
      var tmp = draft.slides[editIdx - 1];
      draft.slides[editIdx - 1] = draft.slides[editIdx];
      draft.slides[editIdx] = tmp;
      editIdx -= 1;
      refreshAllStudio();
    });

    var dnBtn = byId('ec-down-slide-btn');
    if (dnBtn) dnBtn.addEventListener('click', function () {
      if (!draft || editIdx >= draft.slides.length - 1) return;
      syncCurrentSlideFromForm();
      var tmp = draft.slides[editIdx + 1];
      draft.slides[editIdx + 1] = draft.slides[editIdx];
      draft.slides[editIdx] = tmp;
      editIdx += 1;
      refreshAllStudio();
    });

    var delBtn = byId('ec-del-slide-btn');
    if (delBtn) delBtn.addEventListener('click', function () {
      if (!draft || draft.slides.length <= 1) return;
      draft.slides.splice(editIdx, 1);
      editIdx = Math.max(0, Math.min(draft.slides.length - 1, editIdx));
      if (byId('ec-slide-count-input')) byId('ec-slide-count-input').value = String(draft.slides.length);
      refreshAllStudio();
      setStatus('🗑 Slide dihapus. Total sekarang ' + draft.slides.length + ' slide.');
    });

    if (byId('ec-visual-save')) byId('ec-visual-save').addEventListener('click', function () { applyVisualChanges(true); });
    if (byId('ec-json-apply')) byId('ec-json-apply').addEventListener('click', applyEditorJson);

    var themeSel = byId('ec-theme-select');
    if (themeSel) themeSel.addEventListener('change', function () {
      if (draft && draft.meta) draft.meta.theme = themeSel.value;
      EC.applyTheme(themeSel.value);
      syncJsonTextareaFromDraft();
      EC.safeSet(EC.STORAGE_KEY, JSON.stringify(draft || EC.state.lesson));
    });

    var resetBtn = byId('ec-json-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      if (w.EC_SAMPLE_LESSON) {
        draft = EC.deepClone(w.EC_SAMPLE_LESSON);
        editIdx = 0;
        EC.loadLesson(w.EC_SAMPLE_LESSON, true);
        refreshAllStudio();
        EC.toast('Dikembalikan ke 10 slide contoh bawaan');
      }
    });

    var dlBtn = byId('ec-json-download');
    if (dlBtn) dlBtn.addEventListener('click', function () {
      syncMetaFromForm();
      syncCurrentSlideFromForm();
      var target = draft || EC.state.lesson;
      if (!target) return;
      var blob = new Blob([JSON.stringify(target, null, 2)], { type: 'application/json;charset=utf-8' });
      var a = d.createElement('a');
      a.href = URL.createObjectURL(blob);
      var slug = ((target.meta && target.meta.title) || 'materi').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      a.download = slug + '.json';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });

    var upIn = byId('ec-json-upload');
    if (upIn) upIn.addEventListener('change', function () {
      var file = upIn.files && upIn.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var ta = byId('ec-json-input');
        if (ta) ta.value = String(reader.result || '');
      };
      reader.readAsText(file);
    });

    var pubBtn = byId('ec-pub-btn');
    if (pubBtn) pubBtn.addEventListener('click', async function () {
      if (!w.EduCanvasHost || !w.EduCanvasHost.publishToPortal) return;
      // Terapkan dulu suntingan visual bila sedang dibuka
      if (draft && EC.validateLesson(draft).ok) {
        syncMetaFromForm();
        syncCurrentSlideFromForm();
        EC.loadLesson(draft, true);
      }
      var pj = byId('ec-pub-title');
      var pk = byId('ec-pub-kelas');
      var pm = byId('ec-pub-mapel');
      var pStat = byId('ec-pub-status');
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
      openEditor: openEditor,
      adjustLessonToCount: adjustLessonToCount,
      buildLeveledStarter: buildLeveledStarter
    }
  });
})(window, document);
