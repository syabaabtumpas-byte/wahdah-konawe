/* ============================================================
   Halaman detail — data bawaan + renderer
   Dipakai oleh halaman.html dan panel admin (sebagai isi bawaan).
   ============================================================ */

window.WI_PAGES = {
  /* ---------------- AGENDA ---------------- */
  "agenda-1": {
    group: "Agenda",
    anchor: "#agenda",
    kicker: "Ahad",
    title: "Kajian Rutin Malam Ahad",
    titleKey: "agenda.1.title",
    meta: "Ba'da Isya · Terbuka untuk umum",
    image: "assets/img/kajian.jpg",
    related: ["agenda-2", "agenda-3", "pilar-1"],
    body: `
      <p>Setiap malam Ahad, selepas salat Isya, majelis ilmu DPD Wahdah Islamiyah Konawe membuka pintunya untuk siapa saja: santri, mahasiswa, pekerja, ibu-ibu, hingga keluarga yang datang bersama anak-anak.</p>
      <p>Kajian dibawakan secara tematik oleh dai dan asatidz DPD WI Konawe. Tema diambil dari Al-Qur'an, Sunnah, dan persoalan keseharian umat — dari akidah, ibadah, adab keluarga, sampai muamalah — dengan bahasa yang mudah dicerna.</p>
      <h2>Yang perlu diketahui</h2>
      <ul>
        <li><strong>Waktu:</strong> malam Ahad, ba'da salat Isya.</li>
        <li><strong>Tempat:</strong> masjid sekretariat DPD Wahdah Islamiyah Konawe, Unaaha.</li>
        <li><strong>Peserta:</strong> terbuka untuk umum, tanpa pendaftaran.</li>
        <li><strong>Biaya:</strong> gratis; infak sukarela untuk operasional majelis.</li>
      </ul>
      <p>Datanglah lebih awal agar mendapat tempat duduk yang nyaman. Jika membawa kendaraan, silakan memarkir di halaman sekretariat dengan rapi.</p>
    `
  },
  "agenda-2": {
    group: "Agenda",
    anchor: "#agenda",
    kicker: "Rabu",
    title: "Halaqah Muslimah",
    titleKey: "agenda.2.title",
    meta: "Mingguan · Majelis Muslimah Wahdah",
    image: "assets/img/muslimah.jpg",
    related: ["pilar-5", "agenda-1", "kabar-3"],
    body: `
      <p>Halaqah Muslimah adalah ruang belajar khusus perempuan yang dikelola Majelis Muslimah Wahdah Konawe. Pertemuan berlangsung mingguan, membahas ilmu agama yang langsung bersinggungan dengan peran perempuan sebagai hamba, istri, ibu, dan anggota masyarakat.</p>
      <p>Materi disampaikan dengan pendekatan halaqah kecil: ada talaqqi, diskusi, dan tanya jawab sehingga setiap peserta punya kesempatan memahami persoalan yang dihadapi di rumah dan lingkungannya.</p>
      <h2>Kegiatan dalam halaqah</h2>
      <ul>
        <li>Tahsin dan tadabbur Al-Qur'an.</li>
        <li>Fikih perempuan: ibadah, keluarga, dan muamalah.</li>
        <li>Pembinaan adab dan pendidikan anak.</li>
        <li>Keterampilan keluarga dan kegiatan sosial bersama.</li>
      </ul>
      <p>Ibu-ibu yang ingin bergabung dapat menghubungi pengurus Majelis Muslimah Wahdah Konawe melalui sekretariat untuk mengetahui jadwal dan lokasi kelompok halaqah terdekat.</p>
    `
  },
  "agenda-3": {
    group: "Agenda",
    anchor: "#agenda",
    kicker: "Bulanan",
    title: "Safari Dakwah",
    titleKey: "agenda.3.title",
    meta: "Keliling kecamatan & desa di Konawe",
    image: "assets/img/dakwah.jpg",
    related: ["pilar-1", "pilar-3", "kabar-5"],
    body: `
      <p>Safari Dakwah adalah agenda keliling DPD Wahdah Islamiyah Konawe ke kecamatan dan desa di Kabupaten Konawe. Tim dai berangkat bersama pengurus, membawa kajian, silaturahmi, dan kebutuhan dakwah masyarakat setempat.</p>
      <p>Setiap kunjungan biasanya berisi ceramah umum, pertemuan dengan tokoh dan pengurus masjid, pembinaan mualaf, serta penjajakan kerja sama untuk pembinaan jangka panjang di desa tersebut.</p>
      <h2>Bentuk kegiatan</h2>
      <ul>
        <li>Kajian umum dan majelis taklim di masjid desa.</li>
        <li>Silaturahmi dengan pemerintah kecamatan dan tokoh masyarakat.</li>
        <li>Pembinaan mualaf dan distribusi kebutuhan dakwah.</li>
        <li>Pemetaan kebutuhan umat untuk program lanjutan.</li>
      </ul>
      <p>Bagi pengurus masjid atau tokoh masyarakat yang ingin mengundang safari dakwah ke wilayahnya, silakan menyampaikan permohonan melalui sekretariat DPD WI Konawe.</p>
    `
  },
  "agenda-4": {
    group: "Agenda",
    anchor: "#agenda",
    kicker: "Semester",
    title: "Dauroh & Pembinaan Kader",
    titleKey: "agenda.4.title",
    meta: "Intensif · Kader, dai muda & pengurus lembaga",
    image: "assets/img/kaderisasi.jpg",
    related: ["pilar-4", "agenda-1", "kabar-1"],
    body: `
      <p>Dauroh adalah pembinaan intensif bagi kader, dai muda, dan pengurus lembaga DPD Wahdah Islamiyah Konawe. Kegiatan berlangsung beberapa hari dengan materi terstruktur: akidah, manhaj dakwah, kepemimpinan, dan keterampilan mengelola program umat.</p>
      <p>Selain materi kelas, peserta menjalani praktik lapangan, studi kasus, dan evaluasi program. Tujuannya bukan sekadar menambah wawasan, tetapi memastikan setiap kader siap mengambil peran di masyarakat.</p>
      <h2>Materi utama</h2>
      <ul>
        <li>Akidah dan manhaj dakwah Ahlussunnah wal Jamaah.</li>
        <li>Metode dakwah bil hikmah dan pengelolaan majelis.</li>
        <li>Manajemen organisasi dan administrasi lembaga.</li>
        <li>Pembinaan karakter, ukhuwah, dan amal jama'i.</li>
      </ul>
      <p>Dauroh biasanya digelar setiap semester. Pengumuman peserta dan jadwal disampaikan melalui pengurus departemen kaderisasi serta kanal YouTube resmi.</p>
    `
  },

  /* ---------------- PILAR ---------------- */
  "pilar-1": {
    group: "Pilar Gerakan",
    anchor: "#pilar",
    kicker: "Pilar 01",
    title: "Dakwah",
    titleKey: "pilar.1.title",
    meta: "Arah khidmat 01 dari enam",
    image: "assets/img/dakwah.jpg",
    related: ["agenda-1", "lembaga-1", "kabar-5"],
    body: `
      <p>Dakwah adalah pilar pertama gerakan DPD Wahdah Islamiyah Konawe. Semua departemen dan lembaga bergerak dari satu titik yang sama: menyampaikan kebenaran dengan hikmah, cara yang santun, dan teladan yang baik.</p>
      <p>Bentuk kegiatannya beragam — kajian rutin, majelis taklim, safari dakwah ke desa, pembinaan mualaf, hingga pendampingan masyarakat. Kami percaya bahwa dakwah yang baik dimulai dari hubungan yang baik dengan orang yang diajak.</p>
      <h2>Program dakwah</h2>
      <ul>
        <li>Majelis ilmu mingguan di sekretariat dan masjid mitra.</li>
        <li>Safari dakwah ke kecamatan dan desa di Kabupaten Konawe.</li>
        <li>Pembinaan mualaf dan kelas dasar Islam.</li>
        <li>Konten dakwah digital melalui kanal YouTube resmi.</li>
      </ul>
      <p>Jika Anda ingin belajar atau mengundang dai untuk majelis di wilayah Anda, silakan menghubungi sekretariat DPD WI Konawe.</p>
    `
  },
  "pilar-2": {
    group: "Pilar Gerakan",
    anchor: "#pilar",
    kicker: "Pilar 02",
    title: "Pendidikan",
    titleKey: "pilar.2.title",
    meta: "Arah khidmat 02 dari enam",
    image: "assets/img/pendidikan.jpg",
    related: ["lembaga-3", "pilar-4", "kabar-6"],
    body: `
      <p>Pendidikan adalah jalan panjang membentuk generasi. DPD Wahdah Islamiyah Konawe menghadirkan lembaga pendidikan Islam yang menumbuhkan adab sebelum ilmu — dari pendidikan anak usia dini hingga sekolah dasar Islam terpadu.</p>
      <p>Kurikulum menggabungkan capaian pendidikan nasional dengan penguatan Al-Qur'an, akidah, dan pembiasaan ibadah. Guru-guru dibina agar menjadi teladan, bukan hanya penyampai materi.</p>
      <h2>Fokus pendidikan</h2>
      <ul>
        <li>PAUD dan sekolah dasar Islam terpadu.</li>
        <li>Tahsin dan tahfidz Al-Qur'an.</li>
        <li>Pembinaan adab dan karakter siswa.</li>
        <li>Pembinaan guru dan keterlibatan orang tua.</li>
      </ul>
      <p>Informasi pendaftaran, biaya, dan jadwal kunjungan sekolah dapat diperoleh melalui pengelola YPWI Konawe dan sekretariat DPD WI Konawe.</p>
    `
  },
  "pilar-3": {
    group: "Pilar Gerakan",
    anchor: "#pilar",
    kicker: "Pilar 03",
    title: "Sosial & Kemanusiaan",
    titleKey: "pilar.3.title",
    meta: "Arah khidmat 03 dari enam",
    image: "assets/img/sosial.jpg",
    related: ["lembaga-4", "agenda-3", "kabar-4"],
    body: `
      <p>Khidmat sosial adalah wujud nyata kepedulian umat. Melalui Wahdah Peduli, DPD Wahdah Islamiyah Konawe hadir untuk dhuafa, keluarga prasejahtera, korban bencana, dan masyarakat yang membutuhkan pendampingan.</p>
      <p>Program sosial kami tidak berhenti pada bantuan sesaat. Bersama relawan dan donatur, kami berupaya membangun kemandirian: bantuan pendidikan, modal usaha keluarga, dan pendampingan jangka panjang.</p>
      <h2>Program sosial</h2>
      <ul>
        <li>Santunan dhuafa, yatim, dan keluarga prasejahtera.</li>
        <li>Tanggap bencana dan dapur umum.</li>
        <li>Bhakti sosial kesehatan dan kebersihan lingkungan.</li>
        <li>Pemberdayaan ekonomi keluarga melalui usaha kecil.</li>
      </ul>
      <p>Anda dapat ikut berkhidmat sebagai relawan atau menyalurkan donasi melalui sekretariat. Setiap bantuan dicatat dan dilaporkan secara terbuka.</p>
    `
  },
  "pilar-4": {
    group: "Pilar Gerakan",
    anchor: "#pilar",
    kicker: "Pilar 04",
    title: "Kaderisasi",
    titleKey: "pilar.4.title",
    meta: "Arah khidmat 04 dari enam",
    image: "assets/img/kaderisasi.jpg",
    related: ["agenda-4", "pilar-2", "kabar-1"],
    body: `
      <p>Gerakan dakwah tidak berjalan sendiri. Kaderisasi menyiapkan dai muda dan pengurus yang mampu membawa amanah umat dari satu generasi ke generasi berikutnya.</p>
      <p>Pembinaan dilakukan berjenjang: halaqah dasar, dauroh, pendampingan lapangan, sampai penugasan di departemen dan lembaga. Setiap kader dibina ilmunya, dilatih amalnya, dan dijaga ukhuwahnya.</p>
      <h2>Jenjang pembinaan</h2>
      <ul>
        <li>Halaqah tarbiyah dan penguatan dasar keislaman.</li>
        <li>Dauroh kader dan pelatihan kepemimpinan.</li>
        <li>Praktik dakwah dan amal jama'i di masyarakat.</li>
        <li>Evaluasi dan pendampingan berkelanjutan.</li>
      </ul>
      <p>Mahasiswa dan pemuda yang ingin tumbuh bersama gerakan dakwah dapat menghubungi departemen kaderisasi melalui sekretariat.</p>
    `
  },
  "pilar-5": {
    group: "Pilar Gerakan",
    anchor: "#pilar",
    kicker: "Pilar 05",
    title: "Muslimah",
    titleKey: "pilar.5.title",
    meta: "Arah khidmat 05 dari enam",
    image: "assets/img/muslimah.jpg",
    related: ["agenda-2", "kabar-3", "pilar-2"],
    body: `
      <p>Perempuan adalah madrasah pertama bagi generasi. Majelis Muslimah Wahdah Konawe membina ibu, remaja putri, dan keluarga agar tumbuh sebagai pribadi yang berilmu dan berakhlak.</p>
      <p>Kegiatan majelis dirancang ramah dengan peran perempuan: halaqah, kajian tematik, pelatihan keterampilan, dan kegiatan sosial bersama. Anak-anak yang ikut dibawa mendapat pendampingan agar orang tua tetap nyaman belajar.</p>
      <h2>Kegiatan muslimah</h2>
      <ul>
        <li>Halaqah dan kajian fikih perempuan.</li>
        <li>Pembinaan remaja putri dan keluarga muda.</li>
        <li>Pelatihan keterampilan rumahan dan usaha keluarga.</li>
        <li>Kegiatan sosial dan silaturahmi antar majelis.</li>
      </ul>
      <p>Untuk bergabung, silakan menghubungi pengurus Majelis Muslimah Wahdah Konawe atau datang langsung ke sekretariat pada hari kerja.</p>
    `
  },
  "pilar-6": {
    group: "Pilar Gerakan",
    anchor: "#pilar",
    kicker: "Pilar 06",
    title: "Kesehatan",
    titleKey: "pilar.6.title",
    meta: "Arah khidmat 06 dari enam",
    image: "assets/img/kajian.jpg",
    related: ["lembaga-4", "pilar-3", "kabar-4"],
    body: `
      <p>Kesehatan adalah bagian dari khidmat umat. Melalui relawan dan tenaga kesehatan yang bergabung, DPD Wahdah Islamiyah Konawe menghadirkan penyuluhan, pemeriksaan sederhana, dan aksi kemanusiaan hingga ke pelosok Konawe.</p>
      <p>Kami bekerja bersama puskesmas, relawan medis, dan masyarakat setempat agar layanan yang diberikan tepat sasaran — mulai dari penyuluhan gizi, kesehatan ibu dan anak, sampai bantuan air bersih.</p>
      <h2>Bentuk khidmat kesehatan</h2>
      <ul>
        <li>Penyuluhan kesehatan dan pola hidup bersih.</li>
        <li>Pemeriksaan kesehatan gratis bersama relawan medis.</li>
        <li>Dapur sehat dan distribusi air bersih saat bencana.</li>
        <li>Pendampingan kesehatan ibu dan anak.</li>
      </ul>
      <p>Tenaga kesehatan dan relawan yang ingin bergabung dapat menghubungi sekretariat untuk bergabung dalam tim khidmat kesehatan.</p>
    `
  },

  /* ---------------- LEMBAGA ---------------- */
  "lembaga-1": {
    group: "Lembaga",
    anchor: "#lembaga",
    kicker: "Lembaga · L·01",
    title: "LP3Q",
    titleKey: "lembaga.1.title",
    meta: "Lembaga Pengembangan, Pendidikan & Pengajaran Al-Qur'an",
    image: "assets/img/kajian.jpg",
    related: ["pilar-1", "agenda-1", "kabar-5"],
    body: `
      <p>LP3Q adalah lembaga yang mengurus pembinaan dan pengembangan Al-Qur'an di lingkungan DPD Wahdah Islamiyah Konawe. Fokusnya sederhana: memastikan setiap peserta mampu membaca Al-Qur'an dengan benar, memahami maknanya, dan menghafalnya dengan mutqin.</p>
      <p>Program berjalan dalam kelas kecil dengan bimbingan guru tahsin. Peserta anak dan dewasa dipisahkan agar metode pengajaran sesuai dengan kebutuhan masing-masing.</p>
      <h2>Program LP3Q</h2>
      <ul>
        <li>Tahsin: perbaikan makhraj, tajwid, dan kelancaran.</li>
        <li>Tahfidz berjenjang dengan target hafalan terukur.</li>
        <li>Majelis tilawah dan tadabbur Al-Qur'an.</li>
        <li>Pelatihan guru Al-Qur'an untuk masjid dan sekolah.</li>
      </ul>
      <p>Pendaftaran kelas dibuka pada awal semester. Informasi jadwal dan biaya dapat ditanyakan di sekretariat DPD WI Konawe.</p>
    `
  },
  "lembaga-2": {
    group: "Lembaga",
    anchor: "#lembaga",
    kicker: "Lembaga · L·02",
    title: "LP2KS",
    titleKey: "lembaga.2.title",
    meta: "Lembaga Pengembangan & Pengkajian Keilmuan",
    image: "assets/img/pendidikan.jpg",
    related: ["pilar-4", "lembaga-1", "kabar-1"],
    body: `
      <p>LP2KS menghimpun kerja kajian dan pengembangan keilmuan di DPD Wahdah Islamiyah Konawe. Lembaga ini menyiapkan bahan rujukan, menyelenggarakan diskusi ilmiah, dan mendampingi departemen lain dalam menyusun program yang berdasar.</p>
      <p>Kajian yang dilakukan mencakup persoalan akidah, fikih kontemporer, pendidikan, dan isu sosial yang berkembang di masyarakat. Hasilnya dibagikan dalam bentuk majelis, tulisan, maupun materi pelatihan kader.</p>
      <h2>Kegiatan LP2KS</h2>
      <ul>
        <li>Forum kajian ilmiah dan bahtsul masail.</li>
        <li>Penyusunan bahan dakwah dan kurikulum pembinaan.</li>
        <li>Riset sederhana tentang kondisi umat di Konawe.</li>
        <li>Perpustakaan dan pengelolaan rujukan keilmuan.</li>
      </ul>
      <p>Akademisi, santri, dan penulis yang ingin berkontribusi dalam kajian dapat menyampaikan usulan tema melalui sekretariat.</p>
    `
  },
  "lembaga-3": {
    group: "Lembaga",
    anchor: "#lembaga",
    kicker: "Lembaga · L·03 · Pendidikan",
    title: "YPWI Konawe",
    titleKey: "lembaga.3.title",
    meta: "Yayasan Pendidikan Wahdah Islamiyah Konawe",
    image: "assets/img/pendidikan.jpg",
    related: ["pilar-2", "kabar-6", "lembaga-1"],
    body: `
      <p>YPWI Konawe mengelola jaringan sekolah dan lembaga pendidikan Islam di bawah naungan DPD Wahdah Islamiyah Konawe. Jenjang yang dilayani mulai dari pendidikan anak usia dini hingga sekolah dasar Islam terpadu.</p>
      <p>Pendidikan diarahkan agar siswa tumbuh seimbang: kuat akidahnya, baik adabnya, dan mampu mengikuti perkembangan zaman. Pembiasaan salat, tahsin, dan adab keseharian menjadi bagian dari rutinitas sekolah.</p>
      <h2>Layanan pendidikan</h2>
      <ul>
        <li>PAUD dan TK Islam terpadu.</li>
        <li>Sekolah dasar Islam terpadu.</li>
        <li>Program tahsin dan tahfidz siswa.</li>
        <li>Pembinaan guru dan komunikasi dengan orang tua.</li>
      </ul>
      <p>Informasi pendaftaran murid baru, biaya pendidikan, dan kunjungan sekolah dapat diperoleh melalui kantor YPWI Konawe atau sekretariat DPD WI Konawe.</p>
    `
  },
  "lembaga-4": {
    group: "Lembaga",
    anchor: "#lembaga",
    kicker: "Lembaga · L·04",
    title: "Wahdah Peduli",
    titleKey: "lembaga.4.title",
    meta: "Khidmat sosial & kemanusiaan",
    image: "assets/img/sosial.jpg",
    related: ["pilar-3", "kabar-4", "agenda-3"],
    body: `
      <p>Wahdah Peduli adalah lini khidmat sosial dan kemanusiaan DPD Wahdah Islamiyah Konawe. Lembaga ini mengelola santunan, tanggap bencana, bhakti sosial, dan program pemberdayaan keluarga prasejahtera.</p>
      <p>Setiap program dijalankan bersama relawan dari berbagai latar belakang. Data penerima manfaat diverifikasi di lapangan agar bantuan sampai kepada yang benar-benar membutuhkan, bukan sekadar memenuhi daftar.</p>
      <h2>Program Wahdah Peduli</h2>
      <ul>
        <li>Santunan yatim, dhuafa, dan lansia.</li>
        <li>Tanggap bencana: dapur umum dan kebutuhan darurat.</li>
        <li>Bhakti sosial dan layanan kesehatan gratis.</li>
        <li>Pemberdayaan ekonomi keluarga melalui usaha kecil.</li>
      </ul>
      <p>Donasi dan donatur baru dapat disalurkan melalui sekretariat. Laporan penyaluran disampaikan secara berkala kepada para donatur.</p>
    `
  },
  "lembaga-5": {
    group: "Lembaga",
    anchor: "#lembaga",
    kicker: "Lembaga · L·05",
    title: "Medikom",
    titleKey: "lembaga.5.title",
    meta: "Media komunikasi & publikasi",
    image: "assets/img/mukerda.jpg",
    related: ["kabar-2", "kabar-6", "pilar-1"],
    body: `
      <p>Medikom adalah lembaga media komunikasi DPD Wahdah Islamiyah Konawe. Tugasnya mendokumentasikan kegiatan, mengelola publikasi, dan menyampaikan informasi gerakan kepada masyarakat melalui kanal digital maupun media cetak sederhana.</p>
      <p>Tim Medikom mengurus situs web, kanal YouTube, media sosial, dan dokumentasi foto-video. Setiap kegiatan diarsipkan agar jejak langkah gerakan tidak hilang dan dapat menjadi bahan evaluasi.</p>
      <h2>Lingkup kerja</h2>
      <ul>
        <li>Pengelolaan situs resmi dan kanal YouTube.</li>
        <li>Dokumentasi foto dan video kegiatan.</li>
        <li>Penulisan rilis, kabar, dan materi publikasi.</li>
        <li>Pengelolaan arsip digital DPD WI Konawe.</li>
      </ul>
      <p>Kontribusi tulisan, foto, atau video kegiatan dapat dikirim ke sekretariat untuk dipublikasikan.</p>
    `
  },
  "lembaga-6": {
    group: "Lembaga",
    anchor: "#lembaga",
    kicker: "Lembaga · L·06",
    title: "Koperasi Wahdah Ummat Mandiri",
    titleKey: "lembaga.6.title",
    meta: "Pemberdayaan ekonomi umat",
    image: "assets/img/kaderisasi.jpg",
    related: ["pilar-3", "lembaga-4", "kabar-4"],
    body: `
      <p>Koperasi Wahdah Ummat Mandiri bergerak di bidang pemberdayaan ekonomi umat. Lembaga ini mendorong kemandirian usaha keluarga melalui simpan pinjam, penyediaan kebutuhan pokok, dan pendampingan usaha kecil.</p>
      <p>Semangatnya adalah tolong-menolong dalam kebaikan: anggota saling menguatkan, keuntungan usaha kembali kepada kesejahteraan bersama, bukan hanya segelintir pihak.</p>
      <h2>Layanan koperasi</h2>
      <ul>
        <li>Simpanan anggota dan pembiayaan usaha kecil.</li>
        <li>Penyediaan kebutuhan pokok anggota.</li>
        <li>Pelatihan pengelolaan usaha keluarga.</li>
        <li>Pendampingan pemasaran produk anggota.</li>
      </ul>
      <p>Masyarakat yang ingin menjadi anggota atau bekerja sama dapat menghubungi pengurus koperasi melalui sekretariat DPD WI Konawe.</p>
    `
  },

  /* ---------------- KABAR ---------------- */
  "kabar-1": {
    group: "Kabar & Dokumentasi",
    anchor: "#kabar",
    kicker: "Muktamar V",
    title: "Kontingen Konawe",
    titleKey: "kabar.1.title",
    meta: "Dokumentasi kegiatan",
    image: "assets/img/kaderisasi.jpg",
    related: ["kabar-2", "pilar-4", "agenda-4"],
    body: `
      <p>Kontingen DPD Wahdah Islamiyah Konawe mengikuti Muktamar Wahdah Islamiyah sebagai bagian dari perjalanan organisasi. Kehadiran kader Konawe menjadi kesempatan belajar dari pengalaman daerah lain sekaligus memperkuat jaringan dakwah.</p>
      <p>Selama muktamar, kontingen mengikuti sidang, diskusi komisi, dan pertemuan dengan pengurus wilayah serta lembaga otonom. Hasilnya dibawa pulang sebagai bahan penyusunan program DPD.</p>
      <h2>Catatan kegiatan</h2>
      <ul>
        <li>Kehadiran pengurus dan kader utusan DPD WI Konawe.</li>
        <li>Diskusi program dakwah, pendidikan, dan sosial.</li>
        <li>Silaturahmi dengan kontingen daerah lain.</li>
        <li>Penyusunan rencana tindak lanjut di Konawe.</li>
      </ul>
      <p>Dokumentasi lengkap kegiatan tersedia melalui kanal YouTube dan arsip Medikom DPD WI Konawe.</p>
    `
  },
  "kabar-2": {
    group: "Kabar & Dokumentasi",
    anchor: "#kabar",
    kicker: "Januari 2026",
    title: "Mukerda XIV",
    titleKey: "kabar.2.title",
    meta: "Musyawarah Kerja Daerah",
    image: "assets/img/mukerda.jpg",
    related: ["lembaga-5", "kabar-1", "pilar-1"],
    body: `
      <p>Musyawarah Kerja Daerah (Mukerda) XIV DPD Wahdah Islamiyah Konawe menjadi forum evaluasi dan penyusunan program. Pengurus, departemen, dan lembaga duduk bersama membahas capaian periode sebelumnya serta prioritas kerja ke depan.</p>
      <p>Mukerda juga menjadi ruang konsolidasi: menyelaraskan pemahaman tentang arah gerakan, menetapkan target program, dan memperkuat koordinasi antara DPD dengan lembaga otonom.</p>
      <h2>Agenda musyawarah</h2>
      <ul>
        <li>Laporan pertanggungjawaban pengurus.</li>
        <li>Evaluasi program dakwah, pendidikan, dan sosial.</li>
        <li>Penyusunan rencana kerja periode berikutnya.</li>
        <li>Rekomendasi untuk departemen dan lembaga.</li>
      </ul>
      <p>Hasil Mukerda menjadi pedoman kerja seluruh bidang di lingkungan DPD WI Konawe.</p>
    `
  },
  "kabar-3": {
    group: "Kabar & Dokumentasi",
    anchor: "#kabar",
    kicker: "Muslimah",
    title: "Majelis Muslimah",
    titleKey: "kabar.3.title",
    meta: "Pembinaan ibu & remaja putri",
    image: "assets/img/muslimah.jpg",
    related: ["pilar-5", "agenda-2", "lembaga-3"],
    body: `
      <p>Majelis Muslimah Wahdah Konawe kembali menggelar pembinaan bagi ibu dan remaja putri. Kegiatan diisi kajian, tanya jawab, dan sesi silaturahmi antar anggota majelis dari berbagai kecamatan.</p>
      <p>Selain ilmu, majelis menjadi tempat saling menguatkan bagi perempuan yang menjalankan peran ganda di rumah dan masyarakat. Peserta berbagi pengalaman mendidik anak, mengelola keluarga, dan mengatur waktu untuk belajar.</p>
      <h2>Isi pembinaan</h2>
      <ul>
        <li>Kajian fikih perempuan dan adab keluarga.</li>
        <li>Tahsin Al-Qur'an bersama.</li>
        <li>Diskusi pendidikan anak dan pengelolaan rumah tangga.</li>
        <li>Kegiatan sosial bersama antar majelis.</li>
      </ul>
      <p>Jadwal majelis berikutnya diumumkan melalui pengurus Muslimah dan sekretariat DPD WI Konawe.</p>
    `
  },
  "kabar-4": {
    group: "Kabar & Dokumentasi",
    anchor: "#kabar",
    kicker: "Sosial",
    title: "Family Fun Walk",
    titleKey: "kabar.4.title",
    meta: "Kegiatan sosial keluarga",
    image: "assets/img/sosial.jpg",
    related: ["pilar-3", "lembaga-4", "kabar-6"],
    body: `
      <p>Family Fun Walk menjadi ajang silaturahmi keluarga besar DPD Wahdah Islamiyah Konawe bersama masyarakat. Kegiatan jalan sehat ini diisi dengan senam, doorprize, pemeriksaan kesehatan sederhana, dan bazar usaha keluarga.</p>
      <p>Selain menjaga kebugaran, kegiatan seperti ini mempererat hubungan antar jamaah dan memperkenalkan program lembaga kepada masyarakat luas dengan suasana yang ramah dan menyenangkan.</p>
      <h2>Rangkaian acara</h2>
      <ul>
        <li>Jalan sehat bersama dan senam pagi.</li>
        <li>Pemeriksaan kesehatan gratis.</li>
        <li>Bazar produk keluarga dan UMKM anggota.</li>
        <li>Penyaluran santunan bagi keluarga prasejahtera.</li>
      </ul>
      <p>Terima kasih kepada seluruh peserta, relawan, dan donatur yang telah mendukung kegiatan ini.</p>
    `
  },
  "kabar-5": {
    group: "Kabar & Dokumentasi",
    anchor: "#kabar",
    kicker: "Dakwah",
    title: "Majelis Ilmu",
    titleKey: "kabar.5.title",
    meta: "Dokumentasi majelis",
    image: "assets/img/dakwah.jpg",
    related: ["pilar-1", "agenda-1", "lembaga-1"],
    body: `
      <p>Majelis ilmu adalah kegiatan yang paling sering diadakan DPD Wahdah Islamiyah Konawe. Dari masjid ke masjid, dari sekretariat hingga rumah warga, kajian menjadi jalan utama menyampaikan ilmu kepada masyarakat.</p>
      <p>Dokumentasi majelis disimpan oleh Medikom sebagai arsip kegiatan sekaligus bahan publikasi. Setiap foto dan rekaman menjadi saksi bahwa dakwah berjalan dari waktu ke waktu.</p>
      <h2>Bentuk majelis</h2>
      <ul>
        <li>Kajian rutin mingguan di sekretariat.</li>
        <li>Majelis taklim di masjid dan musala mitra.</li>
        <li>Kajian tematik untuk pemuda dan keluarga.</li>
        <li>Siaran langsung melalui kanal YouTube resmi.</li>
      </ul>
      <p>Ingin majelis diadakan di wilayah Anda? Hubungi sekretariat untuk menjadwalkan.</p>
    `
  },
  "kabar-6": {
    group: "Kabar & Dokumentasi",
    anchor: "#kabar",
    kicker: "Pendidikan",
    title: "Upacara & Pembinaan",
    titleKey: "kabar.6.title",
    meta: "Sekolah Islam Wahdah Konawe",
    image: "assets/img/pendidikan.jpg",
    related: ["pilar-2", "lembaga-3", "kabar-4"],
    body: `
      <p>Upacara bendera di sekolah Islam Wahdah Konawe bukan sekadar rutinitas. Momen ini dipakai untuk menanamkan disiplin, cinta tanah air, dan adab kepada siswa sejak dini.</p>
      <p>Setelah upacara, kegiatan dilanjutkan dengan pembinaan akhlak, murajaah hafalan, dan arahan dari guru. Sekolah berupaya menjaga keseimbangan antara capaian akademik dan pembentukan karakter.</p>
      <h2>Kegiatan sekolah</h2>
      <ul>
        <li>Upacara dan pembiasaan pagi.</li>
        <li>Tahsin dan murajaah hafalan siswa.</li>
        <li>Pembinaan adab dan kedisiplinan.</li>
        <li>Kegiatan orang tua dan evaluasi belajar.</li>
      </ul>
      <p>Informasi penerimaan siswa baru dapat diperoleh melalui YPWI Konawe.</p>
    `
  }
};

/* urutan halaman untuk navigasi sebelumnya/berikutnya */
window.WI_PAGE_ORDER = [
  "agenda-1", "agenda-2", "agenda-3", "agenda-4",
  "pilar-1", "pilar-2", "pilar-3", "pilar-4", "pilar-5", "pilar-6",
  "lembaga-1", "lembaga-2", "lembaga-3", "lembaga-4", "lembaga-5", "lembaga-6",
  "kabar-1", "kabar-2", "kabar-3", "kabar-4", "kabar-5", "kabar-6"
];

/* ------------------------------------------------------------ renderer */
(function () {
  "use strict";

  var main = document.getElementById("pageMain");
  if (!main) return; /* panel admin memuat berkas ini hanya untuk data bawaan */

  var PAGES = window.WI_PAGES || {};
  var ORDER = window.WI_PAGE_ORDER || [];
  var params = new URLSearchParams(window.location.search);
  var id = params.get("h") || "";
  var page = PAGES[id];

  var titleEl = document.getElementById("pageTitle");
  var metaEl = document.getElementById("pageMeta");
  var kickerEl = document.getElementById("pageKicker");
  var groupEl = document.getElementById("pageGroupLink");
  var imgEl = document.getElementById("pageImg");
  var bodyEl = document.getElementById("pageBody");
  var prevEl = document.getElementById("pagePrev");
  var nextEl = document.getElementById("pageNext");
  var relatedEl = document.getElementById("pageRelated");

  if (!page) {
    document.title = "Halaman tidak ditemukan — DPD Wahdah Islamiyah Konawe";
    kickerEl.textContent = "404";
    groupEl.textContent = "Beranda";
    groupEl.href = "index.html";
    titleEl.textContent = "Halaman tidak ditemukan";
    metaEl.textContent = "Tautan yang Anda buka tidak tersedia.";
    imgEl.remove();
    bodyEl.innerHTML =
      '<p>Halaman yang Anda cari tidak tersedia. Silakan kembali ke beranda dan pilih menu yang ingin dibuka.</p>' +
      '<p><a class="btn btn-solid" href="index.html">Kembali ke beranda <span aria-hidden="true">↗</span></a></p>';
    if (prevEl) prevEl.hidden = true;
    if (nextEl) nextEl.hidden = true;
    if (relatedEl) relatedEl.parentNode.removeChild(relatedEl.parentNode.querySelector(".page-related"));
    return;
  }

  /* ---------- isi utama ---------- */
  document.title = page.title + " — DPD Wahdah Islamiyah Konawe";
  var description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute("content", page.title + " — " + page.group + " DPD Wahdah Islamiyah Konawe.");

  kickerEl.textContent = page.kicker;
  groupEl.textContent = page.group;
  groupEl.href = "index.html" + (page.anchor || "");

  titleEl.textContent = page.title;
  titleEl.setAttribute("data-field", page.titleKey);

  metaEl.textContent = page.meta || "";

  imgEl.src = page.image;
  imgEl.alt = page.title;
  imgEl.setAttribute("data-field", "hal." + id + ".img");

  bodyEl.innerHTML = page.body;
  bodyEl.setAttribute("data-field", "hal." + id + ".body");
  bodyEl.setAttribute("data-type", "html");

  /* ---------- navigasi halaman ---------- */
  var index = ORDER.indexOf(id);
  var prevId = index > 0 ? ORDER[index - 1] : null;
  var nextId = index >= 0 && index < ORDER.length - 1 ? ORDER[index + 1] : null;

  if (prevId && prevEl) {
    prevEl.href = "halaman.html?h=" + encodeURIComponent(prevId);
    prevEl.textContent = "← " + PAGES[prevId].title;
  } else if (prevEl) {
    prevEl.hidden = true;
  }
  if (nextId && nextEl) {
    nextEl.href = "halaman.html?h=" + encodeURIComponent(nextId);
    nextEl.textContent = PAGES[nextId].title + " →";
  } else if (nextEl) {
    nextEl.hidden = true;
  }

  /* ---------- baca juga ---------- */
  if (relatedEl) {
    page.related.forEach(function (relId) {
      var rel = PAGES[relId];
      if (!rel) return;
      var card = document.createElement("a");
      card.className = "page-card";
      card.href = "halaman.html?h=" + encodeURIComponent(relId);

      var thumb = document.createElement("img");
      thumb.src = rel.image;
      thumb.alt = "";
      thumb.loading = "lazy";

      var label = document.createElement("span");
      label.className = "mono";
      label.textContent = rel.group;

      var title = document.createElement("strong");
      title.textContent = rel.title;
      title.setAttribute("data-field", rel.titleKey);

      card.appendChild(thumb);
      card.appendChild(label);
      card.appendChild(title);
      relatedEl.appendChild(card);
    });
  }

  /* ---------- akses admin langsung ke halaman ini ---------- */
  var editEl = document.getElementById("pageEdit");
  if (editEl) {
    editEl.href = "admin.html#hal-" + encodeURIComponent(id);
    if (window.fetch) {
      fetch("/api/session", { cache: "no-store" })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (session) {
          if (session && session.ok) editEl.hidden = false;
        })
        .catch(function () { /* tanpa server admin, tombol tetap tersembunyi */ });
    }
  }

  /* ---------- penerapan isi dari panel admin ---------- */
  function applyContent(fields) {
    Object.keys(fields).forEach(function (key) {
      var value = fields[key];
      if (typeof value !== "string" || !value) return;
      var targets = document.querySelectorAll('[data-field="' + key + '"]');
      Array.prototype.forEach.call(targets, function (el) {
        var attr = el.getAttribute("data-attr");
        if (attr) { el.setAttribute(attr, value); return; }
        if (el.tagName === "IMG") { el.setAttribute("src", value); return; }
        var prefix = el.getAttribute("data-href");
        if (el.getAttribute("data-type") === "html") el.innerHTML = value;
        else el.textContent = value;
        if (prefix) el.setAttribute("href", prefix + value);
      });
    });
  }

  if (window.fetch) {
    fetch("content.json", { cache: "no-store" })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (fields) { if (fields && typeof fields === "object") applyContent(fields); })
      .catch(function () { /* halaman tetap memakai isi bawaan */ });
  }
})();
