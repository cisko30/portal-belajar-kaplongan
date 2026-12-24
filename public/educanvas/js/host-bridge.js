/* EduCanvas Host Bridge — Portal Belajar PPDM (Pondok Pesantren Darul Ma'arif) (Khusus Guru & Admin) */
(function (w, d) {
  'use strict';

  function rd(k) {
    try {
      var v = w.localStorage ? w.localStorage.getItem(k) : null;
      if (!v) return v;
      try { return JSON.parse(v); } catch (_) { return v; }
    } catch (_) {
      return null;
    }
  }

  function isPortalStaff() {
    var raw = rd('userRole');
    var role = String(raw || '').replace(/^"|"$/g, '').trim().toLowerCase();
    var hasPass = !!(w.localStorage && w.localStorage.getItem('pb.guru.passphrase'));
    var hasToken = !!(w.localStorage && w.localStorage.getItem('pb.session.token'));
    var hasStudentNis = !!(w.localStorage && w.localStorage.getItem('pb.murid.nis'));
    return (role === 'guru' || role === 'admin') && (hasPass || hasToken) && !hasStudentNis;
  }

  function renderAccessGate() {
    var shell = d.getElementById('ec-app-shell');
    if (shell) shell.hidden = true;
    var role = String(rd('userRole') || '').replace(/^"|"$/g, '').trim().toLowerCase();
    var isStudent = role === 'siswa' || role === 'murid';
    var nextUrl = encodeURIComponent('/educanvas/index.html');
    var gate = d.createElement('div');
    gate.className = 'ec-gate';
    gate.innerHTML =
      '<div class="ec-gate-card">' +
        '<div style="font-size:48px;margin-bottom:8px">🔒</div>' +
        '<h1 style="margin:0 0 10px;font-size:24px">EduCanvas Khusus Guru / Admin</h1>' +
        '<p style="margin:0 0 22px;line-height:1.6;color:#CBD5E1;font-size:14.5px">' +
          (isStudent
            ? 'Studio Presentasi EduCanvas HTML hanya untuk Guru / Admin. Siswa dapat membaca materi yang sudah diterbitkan guru langsung lewat menu Materi Belajar di Dashboard Murid.'
            : 'Silakan masuk menggunakan akun Guru atau Admin Portal Belajar untuk membuka dan menerbitkan presentasi ajar interaktif.') +
        '</p>' +
        '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
          (isStudent
            ? '<a class="ec-btn is-primary" href="/dashboard-murid.html">← Kembali ke Dashboard Murid</a>'
            : '<a class="ec-btn is-primary" href="/portal-belajar.html?login=1&role=guru&next=' + nextUrl + '">Masuk Guru &rarr;</a>' +
              '<a class="ec-btn is-amber" href="/portal-belajar.html?login=1&role=admin&next=' + nextUrl + '">🔑 Masuk Admin &rarr;</a>') +
          '<a class="ec-btn" href="/portal-belajar.html">🏠 Home Portal</a>' +
        '</div>' +
      '</div>';
    d.body.appendChild(gate);
  }

  function mountHostNav() {
    var nav = d.getElementById('ec-host-nav');
    if (!nav) return;
    nav.innerHTML =
      '<a class="ec-btn ec-btn-sm ec-no-print" href="/portal-belajar.html" title="Kembali ke Beranda Portal Belajar">🏠 Home</a>' +
      '<a class="ec-btn ec-btn-sm ec-no-print" href="/dashboard-guru.html" title="Kembali ke Dashboard Guru">← Dashboard</a>';
  }

  function loadScriptsSequential(urls) {
    return urls.reduce(function (p, src) {
      return p.then(function () {
        return new Promise(function (resolve) {
          var s = d.createElement('script');
          s.src = src;
          s.onload = resolve;
          s.onerror = resolve;
          d.head.appendChild(s);
        });
      });
    }, Promise.resolve());
  }

  var portalScriptsLoaded = false;
  async function ensurePortalDb() {
    if (!portalScriptsLoaded) {
      portalScriptsLoaded = true;
      await loadScriptsSequential(['/firebase-client.js', '/colab-client.js']);
    }
    if (w.colabDb && w.colabDb.whenReady) {
      await w.colabDb.whenReady().catch(function () {});
    }
  }

  async function publishToPortal(opts) {
    if (!isPortalStaff()) throw new Error('Akses khusus Guru / Admin.');
    await ensurePortalDb();

    var EC = w.EduCanvas;
    var html = await EC.Exporter.buildHtml({ studentSafe: true });
    var cleanTitle = String(opts.title || 'Presentasi Ajar').trim();
    var slug = cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'presentasi';
    var fileName = 'presentasi-' + slug + '.html';
    var fileObj = new File([html], fileName, { type: 'text/html' });

    var pass = w.localStorage.getItem('pb.guru.passphrase') || '';
    var kelas = opts.kelas || 'ALL';
    var mapel = opts.mapel || 'Informatika';
    var fileRecord = null;
    var remoteUsed = false;

    if (w.colabDb && w.colabDb.isReady && w.colabDb.isReady() && w.colabDb.files) {
      var up = await w.colabDb.files.upload(fileObj, kelas, pass);
      fileRecord = {
        name: up.name || fileName,
        size: up.size || html.length,
        type: up.mimeType || 'text/html',
        data: up.viewLink,
        preview: up.previewLink,
        download: up.downloadLink,
        id: up.id,
        drive: !up.firebaseFile,
        firebaseFile: !!up.firebaseFile
      };
      remoteUsed = true;
    } else {
      var b64 = btoa(unescape(encodeURIComponent(html)));
      fileRecord = {
        name: fileName,
        size: html.length,
        type: 'text/html',
        data: 'data:text/html;charset=utf-8;base64,' + b64
      };
    }

    var materiKey = 'pb.guru.materi';
    var list = [];
    try { list = JSON.parse(w.localStorage.getItem(materiKey) || '[]') || []; } catch (_) {}
    list.push({ j: cleanTitle, k: kelas, mapel: mapel, s: 'Terbit', f: fileRecord });
    w.localStorage.setItem(materiKey, JSON.stringify(list));

    if (remoteUsed && w.colabDb.catalog && w.colabDb.catalog.publish) {
      var body = {
        materi: list,
        tugas: rd('pb.guru.tugas') || [],
        lkpd: rd('pb.guru.lkpd') || [],
        quiz: rd('pb.guru.quiz') || [],
        pengumuman: rd('pb.guru.pengumuman') || []
      };
      await w.colabDb.catalog.publish(body, pass);
      return '✅ Terbit ke Materi Kelas (' + kelas + ') & tersinkron ke Cloud!';
    }
    return '✅ Terbit ke Materi lokal kelas ' + kelas + ' (aktif di browser ini).';
  }

  w.EduCanvasHost = {
    name: 'portal-belajar',
    checkAccess: function () {
      if (w.__EC_STANDALONE__ || w.__EC_STUDENT_SAFE__) return true;
      if (!isPortalStaff()) {
        renderAccessGate();
        return false;
      }
      mountHostNav();
      return true;
    },
    publishToPortal: publishToPortal
  };
})(window, document);
