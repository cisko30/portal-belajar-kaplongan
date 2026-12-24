/* EduCanvas HTML — 10-Slide Rich Textbook Sample Lesson (Informatika Kelas X) */
(function (w) {
  'use strict';

  w.EC_SAMPLE_LESSON = {
    meta: {
      title: 'Struktur Data Antrean (Queue) & Tumpukan (Stack)',
      subtitle: 'Bagaimana komputer mengatur data persis seperti antrean kantin & tumpukan piring di dunia nyata',
      subject: 'Informatika',
      grade: 'Kelas X / Fase E',
      meeting: 'Pertemuan 1',
      durationMinutes: 90,
      theme: 'ocean-blue',
      author: 'Cisko Nurdiyanto, ST · PPDM (Pondok Pesantren Darul Ma\'arif)',
      textbookRef: 'Informatika Kelas X Kurikulum Merdeka (BSKAP), Bab 2: Berpikir Komputasional'
    },
    slides: [
      {
        id: 's1',
        type: 'cover',
        phase: 'Pemantik',
        cue: 'SIMAK',
        durationMin: 4,
        title: 'Mengatur Data dengan Antrean & Tumpukan',
        lead: 'Dari antrean kantin sampai tombol Undo di editor teks—semuanya diatur oleh dua struktur data kunci: Queue dan Stack.',
        contextPill: 'Konteks Nyata: Antrean Kantin Sekolah, Tombol Undo (Ctrl+Z), & Riwayat Browser',
        missions: [
          'Membedakan prinsip kerja FIFO (Antrean) dan LIFO (Tumpukan) lewat kasus nyata.',
          'Menyimulasikan operasi dasar Push/Pop pada Stack dan Enqueue/Dequeue pada Queue.',
          'Memilih struktur data yang tepat untuk memecahkan masalah sehari-hari secara komputasional.'
        ],
        textbookDrawer: {
          source: 'Bab 2, Hlm. 31–33',
          summaryTitle: 'Pengantar Struktur Data Linear',
          sections: [
            {
              heading: 'Mengapa Data Perlu Diatur?',
              content: 'Dalam Berpikir Komputasional, cara kita menyimpan data memengaruhi kecepatan dan ketepatan program. Struktur data linear seperti Stack dan Queue membatasi urutan masuk-keluar agar perilaku sistem dapat diprediksi dan bebas dari kekacauan akses.'
            }
          ]
        },
        teacherGuide: {
          script: 'Selamat pagi semuanya! Sebelum membuka laptop, perhatikan pertanyaan besar hari ini: pernahkah tombol Ctrl+Z menyelamatkan tugas kalian? Atau kesal melihat ada yang menyerobot antrean kantin? Hari ini kita belajar rahasia di balik keduanya.',
          misconception: 'Siswa sering mengira Stack dan Queue hanyalah istilah pemrograman rumit, padahal prinsipnya identik dengan aturan antre dan menumpuk benda.',
          transition: 'Mari kita lihat peta perjalanan belajar kita selama 90 menit ke depan.'
        }
      },
      {
        id: 's2',
        type: 'roadmap',
        phase: 'Pemantik',
        cue: 'SIMAK',
        durationMin: 4,
        title: 'Peta Perjalanan Belajar Hari Ini',
        lead: 'Lima langkah terstruktur dari tebak kasus dunia nyata hingga praktik interaktif.',
        steps: [
          { no: 1, label: 'Tebak Kasus', desc: 'Bandingkan antrean loket vs tumpukan piring.', min: '8 mnt', accent: 'amber' },
          { no: 2, label: 'Konsep Stack', desc: 'Bedah aturan LIFO + Push & Pop.', min: '18 mnt', accent: 'blue' },
          { no: 3, label: 'Konsep Queue', desc: 'Bedah aturan FIFO + Enqueue & Dequeue.', min: '18 mnt', accent: 'blue' },
          { no: 4, label: 'Mini-Lab Simulasi', desc: 'Uji urutan data langsung di papan.', min: '22 mnt', accent: 'mint' },
          { no: 5, label: 'Kuis & Tantangan', desc: 'Uji pemahaman & pilih misi mandiri.', min: '20 mnt', accent: 'coral' }
        ],
        textbookDrawer: {
          source: 'Alur Pembelajaran Mendalam (Deep Learning)',
          summaryTitle: 'Target Pencapaian Kompetensi',
          sections: [
            {
              heading: 'Capaian Pertemuan',
              content: 'Siswa mengalami pembelajaran berkesadaran (mengamati fenomena antre/menumpuk), bermakna (menghubungkan dengan fitur Undo dan antrean layanan), dan menggembirakan lewat simulasi langsung.'
            }
          ]
        },
        teacherGuide: {
          script: 'Tunjukkan alokasi waktu tiap tahap supaya siswa tahu kapan waktunya menyimak dan kapan waktunya praktik.',
          misconception: 'Pastikan siswa tidak langsung melompat ke kode Python sebelum memahami analogi masuk-keluar datanya.',
          transition: 'Sekarang kita mulai dari tantangan pemantik pertama!'
        }
      },
      {
        id: 's3',
        type: 'hook',
        phase: 'Pemantik',
        cue: 'DISKUSI',
        durationMin: 8,
        title: 'Piring Dicuci vs Pembeli di Kantin',
        lead: 'Ibu kantin menumpuk 5 piring bersih dari atas satu per satu. Piring ke berapa yang pertama kali diambil pembeli?',
        promptBox: 'Bandingkan dua situasi: (A) Mengambil piring dari tumpukan atas, dan (B) Siswa datang berurutan ke kasir kantin. Diskusikan 1 menit dengan teman sebangku!',
        revealLabel: 'Ungkap Jawaban & Fakta Komputasi',
        revealTitle: 'Piring #5 Diambil Duluan (LIFO), Pembeli #1 Dilayani Duluan (FIFO)!',
        revealBody: 'Mengambil piring paling bawah berisiko merobohkan seluruh tumpukan—jadi yang terakhir masuk (ke-5) justru keluar pertama. Sebaliknya, di kasir kantin, siapa yang datang lebih dulu wajib dilayani lebih dulu agar adil!',
        textbookDrawer: {
          source: 'Bab 2, Hlm. 33–34',
          summaryTitle: 'Dari Fenomena Fisik ke Abstraksi Komputer',
          sections: [
            {
              heading: 'Abstraksi Berpikir Komputasional',
              content: 'Di dalam sistem operasi dan aplikasi modern, browser mencatat halaman yang baru Anda buka ke dalam tumpukan agar tombol Back mengembalikan halaman terakhir (LIFO). Sementara server printer mengatur dokumen cetak dalam antrean agar berkas yang dikirim lebih awal dicetak lebih dulu (FIFO).'
            }
          ]
        },
        teacherGuide: {
          script: 'Pasang timer 1 menit, minta 2 pasang siswa menyebut jawaban mereka sebelum mengklik tombol Ungkap Jawaban.',
          misconception: 'Sebagian siswa mengira piring ke-1 diambil duluan karena mengasumsikan semua hal harus adil seperti antrean.',
          answerKey: 'Tumpukan piring = Piring ke-5 keluar duluan (LIFO). Kasir kantin = Siswa ke-1 dilayani duluan (FIFO).',
          transition: 'Mari kita bedah nama resmi dari tumpukan piring tersebut: Stack!'
        }
      },
      {
        id: 's4',
        type: 'concept',
        phase: 'Konsep Inti',
        cue: 'SIMAK',
        durationMin: 18,
        title: 'Stack (Tumpukan): Masuk Terakhir, Keluar Pertama',
        lead: 'Semua penambahan dan pengambilan elemen pada Stack hanya terjadi lewat satu pintu yang disebut Top (puncak).',
        progressiveReveal: true,
        cards: [
          {
            badge: 'Prinsip LIFO',
            accent: 'blue',
            heading: 'Last-In, First-Out',
            body: 'Elemen yang paling akhir dimasukkan ke tumpukan pasti menjadi elemen pertama yang diambil keluar.'
          },
          {
            badge: 'Operasi Push & Pop',
            accent: 'mint',
            heading: 'Push (Masuk) & Pop (Keluar)',
            body: 'Push meletakkan data baru di puncak Top; Pop mengangkat dan menghapus data teratas; Peek hanya mengintip tanpa menghapus.'
          },
          {
            badge: 'Waspada Salah Paham',
            accent: 'amber',
            heading: 'Tidak Bisa Menyela di Tengah',
            body: 'Elemen di dasar tumpukan tidak bisa diambil langsung sebelum elemen di atasnya di-Pop terlebih dahulu.'
          }
        ],
        diagram: {
          type: 'flow',
          caption: 'Alur Operasi Stack (LIFO)',
          steps: ['Push("Tugas 1")', 'Push("Tugas 2")', 'Top = "Tugas 2"', 'Pop() -> "Tugas 2"']
        },
        textbookDrawer: {
          source: 'Bab 2, Hlm. 34–38',
          summaryTitle: 'Bedah Buku: Implementasi & Kompleksitas Stack',
          sections: [
            {
              heading: 'Definisi Formal & Operasi Dasar',
              content: 'Stack adalah struktur data linear yang hanya membuka akses penyisipan dan penghapusan pada satu ujung (Top). Kondisi mencoba Pop saat tumpukan kosong disebut Stack Underflow, sedangkan Push saat kapasitas penuh disebut Stack Overflow.',
              codeOrFormula: 'undo_stack = []\nundo_stack.append("Ketik Bab 1")   # Push\nundo_stack.append("Tambah Tabel")  # Push\nterakhir = undo_stack.pop()        # Pop -> "Tambah Tabel"',
              table: {
                headers: ['Operasi', 'Fungsi', 'Kompleksitas Waktu'],
                rows: [
                  ['Push(x)', 'Menaruh elemen x ke puncak Top', 'O(1)'],
                  ['Pop()', 'Mengambil & menghapus elemen puncak', 'O(1)'],
                  ['Peek() / Top()', 'Melihat elemen puncak tanpa menghapus', 'O(1)'],
                  ['isEmpty()', 'Mengecek apakah stack kosong', 'O(1)']
                ]
              }
            }
          ]
        },
        teacherGuide: {
          script: 'Gunakan tombol Langkah Berikutnya satu per satu: (1) Jelaskan LIFO, (2) Peragakan Push & Pop dengan buku di meja guru, (3) Tekankan aturan tidak boleh mengambil bagian tengah. Buka Laci Bedah Buku bila kelas ingin melihat kode Python.',
          misconception: 'Siswa sering menukar nama Push (sering disangka menghapus) atau lupa bahwa Peek tidak mengeluarkan data.',
          transition: 'Sekarang bagaimana jika kita butuh aturan yang adil dari depan? Mari lihat Queue.'
        }
      },
      {
        id: 's5',
        type: 'concept',
        phase: 'Konsep Inti',
        cue: 'SIMAK',
        durationMin: 18,
        title: 'Queue (Antrean): Masuk Pertama, Keluar Pertama',
        lead: 'Queue membuka dua ujung berbeda: Rear/Back untuk masuk, dan Front untuk keluar secara adil.',
        progressiveReveal: true,
        cards: [
          {
            badge: 'Prinsip FIFO',
            accent: 'blue',
            heading: 'First-In, First-Out',
            body: 'Data yang datang lebih awal di pintu masuk Rear akan keluar paling awal saat tiba di pintu Front.'
          },
          {
            badge: 'Enqueue & Dequeue',
            accent: 'mint',
            heading: 'Dua Operasi Inti Antrean',
            body: 'Enqueue menambah data baru ke ekor belakang (Rear), sedangkan Dequeue melayani & mengeluarkan data dari depan (Front).'
          },
          {
            badge: 'Aplikasi Nyata',
            accent: 'amber',
            heading: 'Spooler Printer & Antrean Chat',
            body: 'Dokumen yang dikirim pertama dicetak lebih dahulu; pesan masuk diproses berurutan sesuai waktu kedatangan.'
          }
        ],
        diagram: {
          type: 'flow',
          caption: 'Alur Operasi Queue (FIFO)',
          steps: ['Enqueue("A")', 'Enqueue("B")', 'Front="A", Rear="B"', 'Dequeue() -> "A"']
        },
        textbookDrawer: {
          source: 'Bab 2, Hlm. 39–43',
          summaryTitle: 'Bedah Buku: Antrean Efisien di Python',
          sections: [
            {
              heading: 'Mengapa Memakai collections.deque?',
              content: 'Menghapus elemen indeks 0 pada list biasa memaksa seluruh elemen di belakangnya bergeser sehingga berbiaya O(n). Dengan collections.deque, baik penambahan di kanan maupun pengambilan di kiri berlangsung konstan O(1).',
              codeOrFormula: 'from collections import deque\nantrean = deque(["Berkas_1", "Berkas_2"])\nantrean.append("Berkas_3")   # Enqueue di Rear\ndilayani = antrean.popleft() # Dequeue dari Front -> "Berkas_1"',
              table: {
                headers: ['Operasi', 'Ujung Terlibat', 'Kompleksitas (deque)'],
                rows: [
                  ['Enqueue(x)', 'Rear / Ekor belakang', 'O(1)'],
                  ['Dequeue()', 'Front / Kepala depan', 'O(1)'],
                  ['Front()', 'Melihat elemen paling depan', 'O(1)']
                ]
              }
            }
          ]
        },
        teacherGuide: {
          script: 'Minta siswa membandingkan penanda Front dan Rear. Tunjukkan di laci Bedah Buku kenapa list.pop(0) lambat dibanding deque.popleft() pada data besar.',
          misconception: 'Siswa kerap mengira Dequeue mengambil data dari belakang seperti Pop pada Stack.',
          transition: 'Supaya makin mantap, mari balik kartu perbandingan Stack dan Queue!'
        }
      },
      {
        id: 's6',
        type: 'comparison',
        phase: 'Konsep Inti',
        cue: 'DISKUSI',
        durationMin: 10,
        title: 'Duel Konsep: Balik Kartu Stack vs Queue',
        lead: 'Klik tiap kartu di bawah ini untuk membalik penjelasan dan contoh kasus nyatanya.',
        cards: [
          {
            badge: 'Kartu 1 · Prinsip',
            accent: 'blue',
            frontTitle: 'Arah Masuk & Keluar',
            frontHint: 'Klik untuk membalik ->',
            backTitle: '1 Pintu vs 2 Pintu',
            backBody: 'Stack hanya punya 1 pintu (Top -> LIFO). Queue punya 2 pintu terpisah: masuk di Rear, keluar di Front (FIFO).'
          },
          {
            badge: 'Kartu 2 · Istilah',
            accent: 'mint',
            frontTitle: 'Pasangan Kata Kunci',
            frontHint: 'Klik untuk membalik ->',
            backTitle: 'Push/Pop vs Enqueue/Dequeue',
            backBody: 'Jangan tertukar! Push & Pop khusus Stack; Enqueue (antre masuk) & Dequeue (keluar terdepan) khusus Queue.'
          },
          {
            badge: 'Kartu 3 · Contoh Aplikasi',
            accent: 'amber',
            frontTitle: 'Fitur Undo vs Printer Sekolah',
            frontHint: 'Klik untuk membalik ->',
            backTitle: 'Mana yang LIFO & FIFO?',
            backBody: 'Tombol Back browser & Undo memakai Stack (langkah terakhir dibatalkan dulu). Antrean printer & tiket memakai Queue.'
          },
          {
            badge: 'Kartu 4 · Jebakan Klasik',
            accent: 'coral',
            frontTitle: 'Bolehkah Ambil Tengah?',
            frontHint: 'Klik untuk membalik ->',
            backTitle: 'Akses Ketat = Aman!',
            backBody: 'Baik Stack maupun Queue melarang pengambilan elemen di tengah secara langsung; data harus dikeluarkan berurutan.'
          }
        ],
        textbookDrawer: {
          source: 'Bab 2, Hlm. 44',
          summaryTitle: 'Tabel Ringkas Perbandingan Stack vs Queue',
          sections: [
            {
              heading: 'Matriks Perbandingan',
              content: 'Gunakan tabel berikut saat merancang algoritma untuk menentukan struktur data yang paling tepat.',
              table: {
                headers: ['Aspek', 'Stack (Tumpukan)', 'Queue (Antrean)'],
                rows: [
                  ['Aturan Utama', 'LIFO (Last-In First-Out)', 'FIFO (First-In First-Out)'],
                  ['Ujung Akses', '1 ujung saja (Top)', '2 ujung (Rear masuk, Front keluar)'],
                  ['Operasi Tambah & Ambil', 'Push & Pop', 'Enqueue & Dequeue'],
                  ['Contoh Kehidupan', 'Tumpukan buku, Undo/Back', 'Antrean loket, buffer printer']
                ]
              }
            }
          ]
        },
        teacherGuide: {
          script: 'Tunjuk siswa di bangku belakang untuk menebak sisi balik kartu terlebih dahulu sebelum guru mengklik kartu untuk membalik.',
          misconception: 'Masih ada siswa yang menganggap tombol Undo adalah Queue. Tekankan kembali: perubahan terbaru itulah yang dibatalkan duluan.',
          transition: 'Saatnya menguji tangan kita di Mini-Lab Simulasi interaktif!'
        }
      },
      {
        id: 's7',
        type: 'minilab',
        phase: 'Simulasi',
        cue: 'PRAKTIK',
        durationMin: 20,
        title: 'Mini-Lab: Uji Simulasi, Klasifikasi & Urutan',
        lead: 'Pilih mode lab di bawah untuk mempraktikkan Stack & Queue secara langsung di kelas.',
        labTabs: [
          {
            id: 'flowchart',
            title: '1. Simulator Stack & Queue',
            kind: 'flowchart',
            description: 'Tambah data bernomor dan uji perbedaan hasil keluaran Stack (Pop dari kanan/Top) vs Queue (Dequeue dari kiri/Front).'
          },
          {
            id: 'classify',
            title: '2. Klasifikasi Kasus Nyata',
            kind: 'classify',
            buckets: ['Stack (LIFO)', 'Queue (FIFO)'],
            items: [
              { id: 'c1', label: 'Tombol Back di browser web', answer: 'Stack (LIFO)' },
              { id: 'c2', label: 'Antrean cetak dokumen printer kelas', answer: 'Queue (FIFO)' },
              { id: 'c3', label: 'Fitur Undo (Ctrl+Z) saat mengetik', answer: 'Stack (LIFO)' },
              { id: 'c4', label: 'Antrean panggilan nomor loket bank', answer: 'Queue (FIFO)' }
            ]
          },
          {
            id: 'sort',
            title: '3. Urutkan Algoritma Cetak Printer',
            kind: 'sort',
            prompt: 'Susun langkah kerja antrean printer (Queue) dari paling awal hingga selesai:',
            correctOrder: [
              'Dokumen dikirim ke ekor antrean (Enqueue)',
              'Printer mengecek apakah antrean kosong (isEmpty)',
              'Dokumen paling depan diambil untuk dicetak (Dequeue)',
              'Cetak selesai, lanjut cek dokumen berikutnya'
            ]
          }
        ],
        textbookDrawer: {
          source: 'Bab 2, Hlm. 45–47',
          summaryTitle: 'Trace Eksekusi Data Step-by-Step',
          sections: [
            {
              heading: 'Contoh Trace Gabungan',
              content: 'Jika data "A", "B", "C" dimasukkan berurutan: Stack mengeluarkan "C", sedangkan Queue mengeluarkan "A". Perbedaan satu operasi pintu ini mengubah hasil akhir algoritma seperti DFS (pakai Stack) vs BFS (pakai Queue).',
              codeOrFormula: 'urutan_masuk = ["A", "B", "C"]\n# Stack Pop -> "C", lalu "B", lalu "A"\n# Queue Dequeue -> "A", lalu "B", lalu "C"'
            }
          ]
        },
        teacherGuide: {
          script: 'Minta 3 siswa maju menyentuh papan interaktif/laptop guru: siswa 1 mencoba Simulator, siswa 2 menyelesaikan Klasifikasi, siswa 3 menyusun Urutan Algoritma.',
          misconception: 'Saat siswa mengurutkan algoritma printer, perhatikan apakah mereka lupa mengecek antrean kosong sebelum Dequeue.',
          answerKey: 'Klasifikasi: Back & Undo -> Stack; Printer & Loket -> Queue. Urutan: Enqueue -> isEmpty -> Dequeue -> Ulangi.',
          transition: 'Keren! Sekarang mari uji ketajaman pemahaman kita lewat kuis berpetunjuk.'
        }
      },
      {
        id: 's8',
        type: 'quiz',
        phase: 'Kuis',
        cue: 'JAWAB',
        durationMin: 10,
        title: 'Kuis Cek Pemahaman (Dengan Petunjuk)',
        lead: 'Gunakan tombol Buka Petunjuk bila ragu, lalu simak penjelasan setiap jawaban.',
        questions: [
          {
            q: 'Urutan buku dimasukkan ke kotak sempit: Matematika -> Fisika -> Informatika. Buku apa yang pertama kali terambil keluar?',
            hint: 'Kotak sempit hanya bisa diambil dari paling atas (prinsip LIFO).',
            options: ['Matematika', 'Fisika', 'Informatika', 'Ketiganya bersama-sama'],
            answer: 2,
            feedback: [
              'Matematika berada paling bawah karena masuk pertama, sehingga tertahan di dasar.',
              'Fisika ada di tengah; buku di atasnya harus diangkat terlebih dahulu.',
              'Tepat! Informatika masuk paling akhir ke puncak Top, sehingga keluar pertama (LIFO).',
              'Pada Stack, hanya satu elemen teratas yang dapat diambil setiap kali Pop.'
            ]
          },
          {
            q: 'Sistem antrean panggilan pasien puskesmas harus adil sesuai waktu kedatangan. Operasi memanggil pasien berikutnya disebut...',
            hint: 'Antrean mengeluarkan elemen dari posisi terdepan (Front).',
            options: ['Push', 'Dequeue', 'Pop', 'Overflow'],
            answer: 1,
            feedback: [
              'Push digunakan untuk memasukkan data ke atas Stack, bukan mengeluarkan antrean.',
              'Benar! Dequeue mengambil dan melayani elemen terdepan (Front) pada struktur Queue.',
              'Pop mengeluarkan data teratas Stack (LIFO), yang tidak adil bagi antrean.',
              'Overflow adalah kondisi galat ketika penyimpanan penuh.'
            ]
          },
          {
            q: 'Sebuah Stack menerima operasi: Push(10), Push(20), Pop(), Push(30). Apa isi elemen teratas (Top) sekarang?',
            hint: 'Ikuti satu langkah demi langkah: 20 dikeluarkan sebelum 30 masuk.',
            options: ['10', '20', '30', 'Stack kosong'],
            answer: 2,
            feedback: [
              '10 masih tersimpan di dasar Stack, di bawah 30.',
              '20 sudah dikeluarkan saat operasi Pop() dijalankan.',
              'Tepat! Setelah Push(10) & Push(20), Pop() membuang 20, lalu Push(30) menaruh 30 di Top.',
              'Masih ada dua elemen [10, 30] di dalam Stack.'
            ]
          },
          {
            q: 'Mengapa Python lebih menyarankan collections.deque dibanding list.pop(0) untuk antrean berkapasitas ribuan data?',
            hint: 'Pikirkan apa yang terjadi pada sisa elemen saat index ke-0 dihapus dari array/list.',
            options: [
              'Karena deque memakai warna lebih cerah',
              'Karena pop(0) menggeser semua elemen O(n), sedangkan deque.popleft() berbiaya O(1)',
              'Karena list tidak bisa menyimpan teks',
              'Karena deque otomatis menghapus semua data sekaligus'
            ],
            answer: 1,
            feedback: [
              'Kompleksitas algoritma diukur dari jumlah langkah komputasi, bukan tampilan warna.',
              'Tepat sekali! deque.popleft() langsung memindahkan penunjuk ujung tanpa menggeser ribuan elemen.',
              'List Python bisa menyimpan tipe data apa saja, kendalanya ada pada pergeseran memori O(n).',
              'deque tetap menjaga urutan FIFO satu per satu.'
            ]
          }
        ],
        textbookDrawer: {
          source: 'Bab 2, Hlm. 48–49 (Evaluasi Mandiri)',
          summaryTitle: 'Pembahasan Ringkas Trace Operasi',
          sections: [
            {
              heading: 'Strategi Menjawab Soal Trace',
              content: 'Selalu gambar kotak vertikal untuk Stack dan baris horizontal Front -> Rear untuk Queue setiap kali mengerjakan soal penelusuran (tracing) agar tidak terbalik arah keluar.'
            }
          ]
        },
        teacherGuide: {
          script: 'Ajak siswa mengangkat tangan atau memilih jawaban bersama. Selalu bacakan feedback mengapa opsi salah tidak tepat.',
          misconception: 'Pada soal no. 3, siswa sering lupa bahwa Pop() hanya membuang 20 dan membiarkan 10 tetap berada di dasar.',
          answerKey: '1: Informatika (C), 2: Dequeue (B), 3: 30 (C), 4: deque.popleft O(1) (B).',
          transition: 'Mari rangkum semua istilah inti dalam satu lembar contekan visual.'
        }
      },
      {
        id: 's9',
        type: 'summary',
        phase: 'Rangkuman',
        cue: 'SIMAK',
        durationMin: 4,
        title: 'Rangkuman 1 Halaman & Glosarium Kunci',
        lead: 'Peta konsep cepat dan daftar istilah wajib yang keluar di evaluasi bab.',
        diagram: {
          type: 'compare',
          caption: 'Struktur Data Linear: Satu Pintu vs Dua Pintu',
          leftTitle: 'STACK (LIFO)',
          leftPoints: ['1 Pintu: Top', 'Push (masuk), Pop (keluar)', 'Contoh: Undo, Browser Back'],
          rightTitle: 'QUEUE (FIFO)',
          rightPoints: ['2 Pintu: Rear -> Front', 'Enqueue (masuk), Dequeue (keluar)', 'Contoh: Printer, Antrean Loket']
        },
        glossary: [
          { term: 'LIFO', def: 'Last-In, First-Out — data terakhir masuk keluar pertama (Stack).' },
          { term: 'FIFO', def: 'First-In, First-Out — data pertama masuk keluar pertama (Queue).' },
          { term: 'Peek / Front', def: 'Melihat elemen ujung aktif tanpa menghapusnya dari struktur data.' },
          { term: 'Underflow / Overflow', def: 'Error saat mengambil dari struktur kosong (Underflow) atau mengisi penuh (Overflow).' }
        ],
        textbookDrawer: {
          source: 'Bab 2, Hlm. 50 (Rangkuman Bab)',
          summaryTitle: 'Catatan Tambahan Buku Teks',
          sections: [
            {
              heading: 'Kaitan dengan Algoritma Grafik & Sistem Operasi',
              content: 'Di kelas XI dan XII, Stack menjadi fondasi penelusuran Depth-First Search (DFS) dan Call Stack fungsi rekursif, sedangkan Queue menjadi tulang punggung Breadth-First Search (BFS) dan penjadwalan proses CPU (Round Robin).'
            }
          ]
        },
        teacherGuide: {
          script: 'Ingatkan siswa bahwa mereka dapat mencetak atau menyimpan seluruh rangkuman beserta Laci Bedah Buku lewat Mode Baca & Cetak PDF.',
          misconception: 'Pastikan siswa tidak menyamakan Peek dengan Pop (Peek hanya mengintip).',
          transition: 'Terakhir, pilih level tantangan mandirimu untuk belajar lanjutan!'
        }
      },
      {
        id: 's10',
        type: 'reflection',
        phase: 'Rangkuman',
        cue: 'JAWAB',
        durationMin: 4,
        title: 'Refleksi Kilat & Pilih Tantangan Mandiri',
        lead: 'Pilih perasaan belajarmu hari ini dan tentukan satu misi latihan mandiri.',
        reflections: [
          'Saya paham bedanya LIFO & FIFO dan siap mempraktikkannya',
          'Saya paham konsepnya, masih perlu latihan trace Push/Pop & Enqueue/Dequeue',
          'Saya masih bingung bagian tertentu dan ingin melihat contoh Laci Bedah Buku'
        ],
        challenges: [
          {
            tier: 'Dasar',
            accent: 'mint',
            heading: 'Amati 3 Antrean & 3 Tumpukan',
            body: 'Catat 3 contoh Stack dan 3 contoh Queue di sekolah atau rumah beserta alasan mengapa aturan itu dipakai.'
          },
          {
            tier: 'Standar',
            accent: 'blue',
            heading: 'Simulasi Antrean Python Sederhana',
            body: 'Tulis program Python memakai collections.deque untuk menyimulasikan 4 siswa mengantre ambil rapor hingga kosong.'
          },
          {
            tier: 'Tantangan (HOTS)',
            accent: 'coral',
            heading: 'Pembalik Kata & Cek Kurung Seimbang',
            body: 'Gunakan Stack untuk mengecek apakah tanda kurung "(a + [b * c])" valid seimbang atau tidak, lengkap dengan penjelasannya!'
          }
        ],
        textbookDrawer: {
          source: 'Bab 2, Hlm. 51–52 (Proyek Pengayaan)',
          summaryTitle: 'Rubrik Tantangan Mandiri',
          sections: [
            {
              heading: 'Panduan Pengerjaan Rumah',
              content: 'Siswa bebas memilih tingkat tantangan sesuai kesiapan diri. Tantangan HOTS dapat diunggah ke tugas Portal Belajar sebagai nilai pengayaan.'
            }
          ]
        },
        teacherGuide: {
          script: 'Lakukan voting cepat 3 opsi refleksi bersama kelas. Beri apresiasi bagi yang memilih tingkat Dasar sekalipun selama jujur mengenali kebutuhannya.',
          misconception: 'Ingatkan bahwa tingkat Dasar bukan berarti kalah, melainkan langkah awal sebelum naik ke Standar dan HOTS.',
          transition: 'Pertemuan selesai — silakan ekspor atau bagikan Mode Baca PDF kepada siswa!'
        }
      }
    ]
  };
})(window);
