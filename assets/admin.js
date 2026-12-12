/* ============================================================
   Panel admin DPD Wahdah Islamiyah Konawe
   ============================================================ */
(function () {
  "use strict";

  var form = document.getElementById("contentForm");
  var nav = document.getElementById("admNav");
  var saveMsg = document.getElementById("saveMsg");
  var dirtyInfo = document.getElementById("dirtyInfo");
  var saveBar = document.querySelector(".adm-savebar");
  var saveBtn = document.getElementById("saveBtn");
  var sessionInfo = document.getElementById("sessionInfo");
  var dirty = false;
  var currentUser = "";

  /* Bawa tujuan #hal-… melewati halaman masuk. */
  function loginRedirect() {
    var hash = /^#hal-/.test(window.location.hash || "") ? window.location.hash : "";
    location.replace("login.html" + (hash ? "?next=" + encodeURIComponent(hash) : ""));
  }

  var HTML_HINT = 'Boleh memakai <em>miring</em>, <span class="hl">teks garis</span>, dan <br> untuk baris baru.';

  function img(key, label, hint) {
    return { key: key, label: label, kind: "image", hint: hint || "" };
  }
  function text(key, label, hint) {
    return { key: key, label: label, kind: "text", hint: hint || "" };
  }
  function area(key, label, hint) {
    return { key: key, label: label, kind: "area", hint: hint || "" };
  }
  function html(key, label, hint) {
    return { key: key, label: label, kind: "html", hint: hint || HTML_HINT };
  }

  var groups = [
    {
      title: "Umum & SEO",
      fields: [
        text("seo.title", "Judul tab browser"),
        area("seo.description", "Deskripsi untuk mesin pencari")
      ]
    },
    {
      title: "Hero (halaman depan)",
      fields: [
        img("hero.img", "Foto latar hero"),
        text("hero.eyebrow", "Label di atas judul"),
        text("hero.arabic", "Teks Arab"),
        html("hero.title1", "Judul besar baris 1"),
        html("hero.title2", "Judul besar baris 2"),
        html("hero.title3", "Judul besar baris 3"),
        html("hero.title4", "Judul besar baris 4"),
        html("hero.lead", "Paragraf pembuka"),
        text("hero.btn1", "Tombol 1"),
        text("hero.btn2", "Tombol 2"),
        text("hero.stat1v", "Statistik 1 — angka"),
        text("hero.stat1l", "Statistik 1 — keterangan"),
        text("hero.stat2v", "Statistik 2 — angka"),
        text("hero.stat2l", "Statistik 2 — keterangan"),
        text("hero.stat3v", "Statistik 3 — angka"),
        text("hero.stat3l", "Statistik 3 — keterangan")
      ]
    },
    {
      title: "Tulisan berjalan",
      fields: [
        text("ticker.items", "Kata berjalan", "Pisahkan setiap kata dengan koma, contoh: Dakwah, Pendidikan, Sosial.")
      ]
    },
    {
      title: "Jejak terbaru (3 foto)",
      fields: [
        img("strip.1.img", "Foto 1"),
        text("strip.1.date", "Foto 1 — label"),
        text("strip.1.title", "Foto 1 — judul"),
        img("strip.2.img", "Foto 2"),
        text("strip.2.date", "Foto 2 — label"),
        text("strip.2.title", "Foto 2 — judul"),
        img("strip.3.img", "Foto 3"),
        text("strip.3.date", "Foto 3 — label"),
        text("strip.3.title", "Foto 3 — judul")
      ]
    },
    {
      title: "Tentang",
      fields: [
        img("about.img", "Foto utama"),
        img("about.smallImg", "Foto kecil"),
        text("about.year", "Angka tahun"),
        text("about.yearLabel", "Keterangan tahun"),
        html("about.title", "Judul bagian"),
        area("about.p1", "Paragraf 1"),
        area("about.p2", "Paragraf 2"),
        area("about.visi", "Teks visi"),
        area("about.misi1", "Misi 1"),
        area("about.misi2", "Misi 2"),
        area("about.misi3", "Misi 3")
      ]
    },
    {
      title: "Agenda",
      fields: [
        html("agenda.title", "Judul bagian"),
        area("agenda.intro", "Paragraf pengantar"),
        text("agenda.1.day", "Agenda 1 — hari"),
        text("agenda.1.title", "Agenda 1 — judul"),
        area("agenda.1.text", "Agenda 1 — keterangan"),
        text("agenda.1.time", "Agenda 1 — waktu"),
        text("agenda.2.day", "Agenda 2 — hari"),
        text("agenda.2.title", "Agenda 2 — judul"),
        area("agenda.2.text", "Agenda 2 — keterangan"),
        text("agenda.2.time", "Agenda 2 — waktu"),
        text("agenda.3.day", "Agenda 3 — hari"),
        text("agenda.3.title", "Agenda 3 — judul"),
        area("agenda.3.text", "Agenda 3 — keterangan"),
        text("agenda.3.time", "Agenda 3 — waktu"),
        text("agenda.4.day", "Agenda 4 — hari"),
        text("agenda.4.title", "Agenda 4 — judul"),
        area("agenda.4.text", "Agenda 4 — keterangan"),
        text("agenda.4.time", "Agenda 4 — waktu")
      ]
    },
    {
      title: "Pilar gerakan",
      fields: [
        html("pilar.title", "Judul bagian"),
        area("pilar.intro", "Paragraf pengantar"),
        img("pilar.1.img", "Pilar 1 — foto"),
        text("pilar.1.title", "Pilar 1 — judul"),
        area("pilar.1.text", "Pilar 1 — keterangan"),
        img("pilar.2.img", "Pilar 2 — foto"),
        text("pilar.2.title", "Pilar 2 — judul"),
        area("pilar.2.text", "Pilar 2 — keterangan"),
        img("pilar.3.img", "Pilar 3 — foto"),
        text("pilar.3.title", "Pilar 3 — judul"),
        area("pilar.3.text", "Pilar 3 — keterangan"),
        img("pilar.4.img", "Pilar 4 — foto"),
        text("pilar.4.title", "Pilar 4 — judul"),
        area("pilar.4.text", "Pilar 4 — keterangan"),
        img("pilar.5.img", "Pilar 5 — foto"),
        text("pilar.5.title", "Pilar 5 — judul"),
        area("pilar.5.text", "Pilar 5 — keterangan"),
        img("pilar.6.img", "Pilar 6 — foto"),
        text("pilar.6.title", "Pilar 6 — judul"),
        area("pilar.6.text", "Pilar 6 — keterangan")
      ]
    },
    {
      title: "Lembaga",
      fields: [
        html("lembaga.title", "Judul bagian"),
        area("lembaga.intro", "Paragraf pengantar"),
        text("lembaga.1.title", "Lembaga 1 — nama"),
        area("lembaga.1.text", "Lembaga 1 — keterangan"),
        text("lembaga.2.title", "Lembaga 2 — nama"),
        area("lembaga.2.text", "Lembaga 2 — keterangan"),
        img("lembaga.3.img", "Lembaga 3 — foto"),
        text("lembaga.3.title", "Lembaga 3 — nama"),
        area("lembaga.3.text", "Lembaga 3 — keterangan"),
        text("lembaga.4.title", "Lembaga 4 — nama"),
        area("lembaga.4.text", "Lembaga 4 — keterangan"),
        text("lembaga.5.title", "Lembaga 5 — nama"),
        area("lembaga.5.text", "Lembaga 5 — keterangan"),
        text("lembaga.6.title", "Lembaga 6 — nama"),
        area("lembaga.6.text", "Lembaga 6 — keterangan")
      ]
    },
    {
      title: "Kabar & dokumentasi",
      fields: [
        html("kabar.title", "Judul bagian"),
        area("kabar.intro", "Paragraf pengantar"),
        img("kabar.1.img", "Kabar 1 — foto"),
        text("kabar.1.meta", "Kabar 1 — label"),
        text("kabar.1.title", "Kabar 1 — judul"),
        img("kabar.2.img", "Kabar 2 — foto"),
        text("kabar.2.meta", "Kabar 2 — label"),
        text("kabar.2.title", "Kabar 2 — judul"),
        img("kabar.3.img", "Kabar 3 — foto"),
        text("kabar.3.meta", "Kabar 3 — label"),
        text("kabar.3.title", "Kabar 3 — judul"),
        img("kabar.4.img", "Kabar 4 — foto"),
        text("kabar.4.meta", "Kabar 4 — label"),
        text("kabar.4.title", "Kabar 4 — judul"),
        img("kabar.5.img", "Kabar 5 — foto"),
        text("kabar.5.meta", "Kabar 5 — label"),
        text("kabar.5.title", "Kabar 5 — judul"),
        img("kabar.6.img", "Kabar 6 — foto"),
        text("kabar.6.meta", "Kabar 6 — label"),
        text("kabar.6.title", "Kabar 6 — judul")
      ]
    },
    {
      title: "YouTube",
      fields: [
        html("youtube.title", "Judul bagian"),
        area("youtube.intro", "Paragraf pengantar"),
        text(
          "youtube.channel",
          "URL / handle channel",
          "Contoh: @wahdahkonawe atau https://www.youtube.com/@wahdahkonawe. Dipakai untuk memeriksa siaran langsung."
        ),
        text("youtube.btn1", "Label tombol channel")
      ]
    },
    {
      title: "Media sosial",
      fields: [
        text(
          "sosmed.facebook",
          "Facebook — tautan",
          "Ikon Facebook di beranda. Contoh: https://www.facebook.com/wahdahislamiyahkonawe"
        ),
        text(
          "sosmed.instagram",
          "Instagram — tautan",
          "Ikon Instagram di beranda. Contoh: https://www.instagram.com/wahdahkonawe/"
        ),
        text(
          "sosmed.youtube",
          "YouTube — tautan",
          "Ikon YouTube di beranda. Contoh: https://www.youtube.com/@wahdahkonawe"
        )
      ]
    },
    {
      title: "Kontak & footer",
      fields: [
        html("kontak.title", "Judul bagian"),
        area("kontak.intro", "Paragraf pengantar"),
        text("kontak.btn1", "Tombol 1"),
        text("kontak.btn2", "Tombol 2"),
        html("kontak.address", "Alamat sekretariat"),
        text("kontak.email", "Alamat surel"),
        html("kontak.media", "Media sosial", 'Isi dengan <span>Nama</span> untuk setiap media.'),
        text("foot.copy", "Hak cipta"),
        text("foot.manage", "Pengelola"),
        text("foot.tagline", "Tagline footer")
      ]
    }
  ];

  /* Halaman detail: satu isian foto + isi untuk setiap agenda, pilar,
     lembaga, dan kabar. Judulnya mengikuti isian bagian masing-masing. */
  var PAGE_GROUPS = [
    {
      title: "Halaman detail — Agenda & Pilar",
      ids: [
        "agenda-1", "agenda-2", "agenda-3", "agenda-4",
        "pilar-1", "pilar-2", "pilar-3", "pilar-4", "pilar-5", "pilar-6"
      ]
    },
    {
      title: "Halaman detail — Lembaga & Kabar",
      ids: [
        "lembaga-1", "lembaga-2", "lembaga-3", "lembaga-4", "lembaga-5", "lembaga-6",
        "kabar-1", "kabar-2", "kabar-3", "kabar-4", "kabar-5", "kabar-6"
      ]
    }
  ];

  if (window.WI_PAGES) {
    PAGE_GROUPS.forEach(function (pageGroup) {
      var subs = [];
      pageGroup.ids.forEach(function (id) {
        var page = window.WI_PAGES[id];
        if (!page) return;
        subs.push({
          id: id,
          title: page.title,
          kicker: page.group + " · " + page.kicker,
          viewHref: "halaman.html?h=" + encodeURIComponent(id),
          fields: [
            img("hal." + id + ".img", "Foto halaman"),
            html(
              "hal." + id + ".body",
              "Isi halaman",
              "Paragraf: <p>…</p>. Subjudul: <h2>…</h2>. Daftar: <ul><li>…</li></ul>. Boleh <strong>tebal</strong> dan <em>miring</em>."
            )
          ]
        });
      });
      groups.push({ title: pageGroup.title, fields: [], subs: subs });
    });
  }

  /* ------------------------------------------------------------ helpers */
  function setDirty(value) {
    dirty = value;
    dirtyInfo.textContent = value ? "Ada perubahan belum disimpan" : "";
  }

  function status(text, tone) {
    saveMsg.textContent = text;
    saveBar.classList.remove("is-ok", "is-error");
    if (tone) saveBar.classList.add(tone);
  }

  function readDefaults(doc) {
    var map = {};
    doc.querySelectorAll("[data-field]").forEach(function (el) {
      var key = el.getAttribute("data-field");
      if (Object.prototype.hasOwnProperty.call(map, key)) return;
      var value = el.getAttribute("data-default") || "";
      if (value) {
        map[key] = value;
        return;
      }
      if (el.tagName === "IMG") {
        value = el.getAttribute("src") || "";
      } else if (el.getAttribute("data-attr")) {
        value = el.getAttribute(el.getAttribute("data-attr")) || "";
      } else if (el.hasAttribute("data-href-only")) {
        value = (el.getAttribute("data-href") || "") + (el.getAttribute("href") || "");
      } else if (el.getAttribute("data-type") === "html") {
        value = el.innerHTML.trim();
      } else {
        value = (el.textContent || "").replace(/\s+/g, " ").trim();
      }
      map[key] = value;
    });
    return map;
  }

  function buildField(def, value) {
    var wrap = document.createElement("div");
    wrap.className = "adm-field" + (def.kind === "text" ? "" : " adm-field--wide");

    var label = document.createElement("span");
    label.className = "adm-field-label";
    label.textContent = def.label;
    wrap.appendChild(label);

    if (def.kind === "image") {
      var frame = document.createElement("div");
      frame.className = "adm-img-frame";
      var preview = document.createElement("img");
      preview.alt = "";
      preview.src = value || "";
      frame.appendChild(preview);

      var tools = document.createElement("div");
      tools.className = "adm-img-tools";

      var uploader = document.createElement("label");
      uploader.className = "adm-upload";
      uploader.textContent = "Ganti foto";
      var file = document.createElement("input");
      file.type = "file";
      file.accept = "image/jpeg,image/png,image/webp,image/gif";
      file.addEventListener("change", function () {
        var picked = file.files && file.files[0];
        if (!picked) return;
        if (picked.size > 8 * 1024 * 1024) {
          status("Foto melebihi 8 MB.", "is-error");
          file.value = "";
          return;
        }
        uploader.classList.add("is-busy");
        uploader.textContent = "Mengunggah…";
        fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": picked.type || "application/octet-stream" },
          body: picked
        })
          .then(function (res) { return res.json().then(function (json) { return { res: res, json: json }; }); })
          .then(function (out) {
            if (!out.res.ok || !out.json.url) throw new Error(out.json.error || "Gagal mengunggah.");
            path.value = out.json.url;
            preview.src = out.json.url;
            setDirty(true);
            status("Foto terunggah. Tekan Simpan Perubahan untuk menerbitkan.", "is-ok");
          })
          .catch(function (err) {
            if (err && err.message && err.message.indexOf("Sesi") >= 0) return loginRedirect();
            status(err.message || "Gagal mengunggah foto.", "is-error");
          })
          .then(function () {
            uploader.classList.remove("is-busy");
            uploader.textContent = "Ganti foto";
            file.value = "";
          });
      });
      uploader.appendChild(file);
      tools.appendChild(uploader);

      var path = document.createElement("input");
      path.type = "text";
      path.className = "adm-img-path";
      path.value = value || "";
      path.setAttribute("data-key", def.key);
      path.setAttribute("data-kind", "image");
      path.addEventListener("input", function () {
        preview.src = path.value.trim();
        setDirty(true);
      });
      tools.appendChild(path);

      wrap.appendChild(frame);
      wrap.appendChild(tools);
    } else if (def.kind === "text") {
      var input = document.createElement("input");
      input.type = "text";
      input.value = value || "";
      input.setAttribute("data-key", def.key);
      input.setAttribute("data-kind", "text");
      input.addEventListener("input", function () { setDirty(true); });
      wrap.appendChild(input);
    } else {
      var box = document.createElement("textarea");
      box.rows = def.kind === "html" ? 3 : 4;
      box.value = value || "";
      box.setAttribute("data-key", def.key);
      box.setAttribute("data-kind", def.kind);
      box.addEventListener("input", function () { setDirty(true); });
      wrap.appendChild(box);
    }

    if (def.hint) {
      var hint = document.createElement("small");
      hint.className = "adm-hint";
      hint.innerHTML = def.hint;
      wrap.appendChild(hint);
    }

    return wrap;
  }

  function renderGroup(group, index, defaults) {
    var section = document.createElement("section");
    section.className = "adm-group";
    section.id = "grup-" + index;

    var total = group.fields.length;
    (group.subs || []).forEach(function (sub) { total += sub.fields.length; });

    var head = document.createElement("div");
    head.className = "adm-group-head";
    var title = document.createElement("h2");
    title.textContent = group.title;
    var count = document.createElement("span");
    count.textContent = String(total).padStart(2, "0");
    head.appendChild(title);
    head.appendChild(count);
    section.appendChild(head);

    if (group.fields.length) {
      var grid = document.createElement("div");
      grid.className = "adm-grid";
      group.fields.forEach(function (def) {
        grid.appendChild(buildField(def, defaults[def.key] || ""));
      });
      section.appendChild(grid);
    }

    (group.subs || []).forEach(function (sub) {
      var block = document.createElement("div");
      block.className = "adm-sub";
      block.id = "hal-" + sub.id;

      var bar = document.createElement("div");
      bar.className = "adm-sub-head";

      var subTitle = document.createElement("h3");
      subTitle.textContent = sub.title;

      var kicker = document.createElement("span");
      kicker.className = "adm-sub-kicker mono";
      kicker.textContent = sub.kicker;

      var view = document.createElement("a");
      view.className = "adm-sub-link";
      view.href = sub.viewHref;
      view.target = "_blank";
      view.rel = "noopener";
      view.textContent = "Lihat halaman ↗";

      bar.appendChild(subTitle);
      bar.appendChild(kicker);
      bar.appendChild(view);
      block.appendChild(bar);

      var subGrid = document.createElement("div");
      subGrid.className = "adm-grid";
      sub.fields.forEach(function (def) {
        subGrid.appendChild(buildField(def, defaults[def.key] || ""));
      });
      block.appendChild(subGrid);
      section.appendChild(block);
    });

    form.appendChild(section);

    var button = document.createElement("button");
    button.type = "button";
    button.textContent = group.title;
    button.setAttribute("data-group", String(index));
    button.addEventListener("click", function () {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
      setActive(button);
    });
    nav.appendChild(button);
  }

  /* Buka langsung isian satu halaman lewat tautan admin.html#hal-<id> */
  function openHash() {
    var match = /^#hal-(.+)$/.exec(window.location.hash || "");
    if (!match) return false;
    var block = document.getElementById("hal-" + decodeURIComponent(match[1]));
    if (!block) return false;
    var section = block.closest ? block.closest(".adm-group") : null;
    if (section) {
      var button = nav.querySelector('[data-group="' + section.id.replace("grup-", "") + '"]');
      if (button) setActive(button);
    }
    block.scrollIntoView({ behavior: "smooth", block: "start" });
    block.classList.add("is-target");
    window.setTimeout(function () { block.classList.remove("is-target"); }, 2600);
    return true;
  }

  function setActive(button) {
    Array.prototype.forEach.call(nav.children, function (child) {
      child.classList.toggle("is-active", child === button);
    });
  }

  function discoverExtras(doc, known) {
    var extras = [];
    doc.querySelectorAll("[data-field]").forEach(function (el) {
      var key = el.getAttribute("data-field");
      if (known[key]) return;
      known[key] = true;
      var isImage = el.tagName === "IMG";
      var isHtml = el.getAttribute("data-type") === "html";
      extras.push({
        key: key,
        label: key,
        kind: isImage ? "image" : isHtml ? "html" : "text",
        hint: ""
      });
    });
    if (extras.length) groups.push({ title: "Isian lainnya", fields: extras });
  }

  /* ------------------------------------------------------------ actions */
  function collect() {
    var fields = {};
    form.querySelectorAll("[data-key]").forEach(function (el) {
      var value = (el.value || "").trim();
      if (value) fields[el.getAttribute("data-key")] = value;
    });
    return fields;
  }

  function save() {
    saveBtn.disabled = true;
    status("Menyimpan…", null);
    fetch("/api/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: collect() })
    })
      .then(function (res) { return res.json().then(function (json) { return { res: res, json: json }; }); })
      .then(function (out) {
        if (out.res.status === 401) { loginRedirect(); return; }
        if (!out.res.ok) throw new Error(out.json.error || "Gagal menyimpan.");
        var now = new Date();
        status(
          "Tersimpan pukul " + now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) +
            " — perubahan sudah tampil di situs.",
          "is-ok"
        );
        setDirty(false);
      })
      .catch(function (err) {
        status(err.message || "Gagal menyimpan.", "is-error");
      })
      .then(function () { saveBtn.disabled = false; });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    save();
  });

  form.addEventListener("input", function () { setDirty(true); });

  window.addEventListener("beforeunload", function (event) {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = "";
  });

  document.getElementById("logoutBtn").addEventListener("click", function () {
    if (dirty && !window.confirm("Ada perubahan belum disimpan. Tetap keluar?")) return;
    fetch("/api/logout", { method: "POST" }).then(function () {
      location.replace("login.html");
    });
  });

  document.getElementById("resetBtn").addEventListener("click", function () {
    if (!window.confirm("Kembalikan semua teks dan foto ke isi bawaan?")) return;
    fetch("/api/reset", { method: "POST" })
      .then(function (res) {
        if (res.status === 401) { loginRedirect(); return null; }
        return res.json();
      })
      .then(function (json) {
        if (json && json.ok) location.reload();
      });
  });

  var dialog = document.getElementById("passwordDialog");
  var passwordMsg = document.getElementById("passwordMsg");

  document.getElementById("passwordBtn").addEventListener("click", function () {
    passwordMsg.textContent = "";
    passwordMsg.classList.remove("is-ok");
    document.getElementById("passCurrent").value = "";
    document.getElementById("passNext").value = "";
    dialog.showModal();
  });

  document.getElementById("passwordCancel").addEventListener("click", function () { dialog.close(); });

  document.getElementById("passwordForm").addEventListener("submit", function (event) {
    event.preventDefault();
    fetch("/api/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        current: document.getElementById("passCurrent").value,
        next: document.getElementById("passNext").value
      })
    })
      .then(function (res) { return res.json().then(function (json) { return { res: res, json: json }; }); })
      .then(function (out) {
        if (!out.res.ok) throw new Error(out.json.error || "Gagal mengubah kata sandi.");
        passwordMsg.textContent = "Kata sandi berhasil diubah.";
        passwordMsg.classList.add("is-ok");
      })
      .catch(function (err) {
        passwordMsg.textContent = err.message || "Gagal mengubah kata sandi.";
        passwordMsg.classList.remove("is-ok");
      });
  });

  window.addEventListener("hashchange", openHash);

  /* -------------------------------------------------------------- start */
  fetch("/api/session", { cache: "no-store" })
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (session) {
      if (!session || !session.ok) { loginRedirect(); return null; }
      currentUser = session.user || "admin";
      sessionInfo.textContent = "Masuk sebagai " + currentUser;

      return Promise.all([
        fetch("index.html", { cache: "no-store" }).then(function (res) { return res.text(); }),
        fetch("/api/content", { cache: "no-store" }).then(function (res) { return res.ok ? res.json() : {}; })
      ]);
    })
    .then(function (result) {
      if (!result) return;
      var doc = new DOMParser().parseFromString(result[0], "text/html");
      var defaults = readDefaults(doc);
      if (window.WI_PAGES) {
        Object.keys(window.WI_PAGES).forEach(function (id) {
          var page = window.WI_PAGES[id];
          if (!defaults["hal." + id + ".img"]) defaults["hal." + id + ".img"] = page.image || "";
          if (!defaults["hal." + id + ".body"]) defaults["hal." + id + ".body"] = (page.body || "").trim();
        });
      }
      if (!defaults["youtube.channel"]) defaults["youtube.channel"] = "@wahdahkonawe";
      if (!defaults["sosmed.facebook"]) defaults["sosmed.facebook"] = "https://www.facebook.com/wahdahkonawe";
      if (!defaults["sosmed.instagram"]) defaults["sosmed.instagram"] = "https://www.instagram.com/wahdahkonawe/";
      if (!defaults["sosmed.youtube"]) defaults["sosmed.youtube"] = "https://www.youtube.com/@wahdahkonawe";
      var saved = result[1] || {};
      Object.keys(saved).forEach(function (key) {
        if (typeof saved[key] === "string") defaults[key] = saved[key];
      });

      var known = {};
      groups.forEach(function (group) {
        group.fields.forEach(function (def) { known[def.key] = true; });
      });
      discoverExtras(doc, known);

      groups.forEach(function (group, index) { renderGroup(group, index, defaults); });
      if (!openHash() && nav.firstElementChild) setActive(nav.firstElementChild);
      setDirty(false);
    })
    .catch(function () {
      status("Gagal memuat panel. Muat ulang halaman.", "is-error");
    });
})();
