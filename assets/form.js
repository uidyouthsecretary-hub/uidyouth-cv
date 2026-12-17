/* UID Gençlik Kolları – CV formu: çizim, doğrulama ve veri toplama.
   index.html (başvuru) ve admin.html (düzenleme) aynı formu kullanır. */
(function () {
  'use strict';

  var LEVELS = ['Ana dil', 'Çok iyi (sözlü ve yazılı)', 'İyi (sözlü ve yazılı)', 'Orta (sözlü ve yazılı)', 'Temel düzey', 'Yalnızca sözlü'];
  var EDU = ['Ortaokul', 'Lise', 'Ön Lisans', 'Lisans', 'Yüksek Lisans', 'Doktora'];
  var MIN_LANGS = 2, MAX_LANGS = 8;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function req() { return '<span class="req" aria-hidden="true">*</span>'; }

  function field(id, label, opts) {
    opts = opts || {};
    var type = opts.type || 'text';
    var attrs = ' id="' + id + '" name="' + id + '" type="' + type + '"' +
      (opts.ac ? ' autocomplete="' + opts.ac + '"' : '') +
      (opts.im ? ' inputmode="' + opts.im + '"' : '') +
      (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : '') +
      ' maxlength="' + (opts.max || 120) + '"' +
      ' aria-describedby="' + id + '-e' + (opts.hint ? ' ' + id + '-h' : '') + '"';
    return '<div class="f ' + (opts.cls || '') + '" data-f="' + id + '">' +
      '<label for="' + id + '">' + label + req() + '</label>' +
      (opts.hint ? '<div class="hint" id="' + id + '-h">' + opts.hint + '</div>' : '') +
      '<input' + attrs + '>' +
      '<div class="err" id="' + id + '-e" role="alert"></div></div>';
  }

  function seg(name, label, hint) {
    return '<div class="f" data-f="' + name + '">' +
      '<div class="lbl" id="' + name + '-l">' + label + req() + '</div>' +
      (hint ? '<div class="hint">' + hint + '</div>' : '') +
      '<div class="seg" role="radiogroup" aria-labelledby="' + name + '-l">' +
      '<label><input type="radio" name="' + name + '" value="Evet"><span>Evet</span></label>' +
      '<label><input type="radio" name="' + name + '" value="Hayır"><span>Hayır</span></label>' +
      '</div><div class="err" id="' + name + '-e" role="alert"></div></div>';
  }

  function secH(n, t) {
    return '<div class="sec-h"><b>' + n + '</b><h2>' + t + '</h2><i></i></div>';
  }

  function levelOptions() {
    return '<option value="">Seviye seçiniz</option>' + LEVELS.map(function (l) {
      return '<option>' + esc(l) + '</option>';
    }).join('');
  }

  function template(mode) {
    var admin = mode === 'admin';
    return '' +
      '<div class="summary" id="sum" tabindex="-1" role="alert"></div>' +

      '<div class="step" data-step="1">' +
      '<section class="sec">' + secH('01', 'Kişisel Bilgiler') +
      '<div class="f" data-f="foto" style="margin-bottom:20px">' +
      '<div class="lbl">Fotoğraf' + req() + '</div>' +
      '<div class="photo"><div class="box" id="fotoBox"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#7A8494" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg></div>' +
      '<div style="display:flex;flex-direction:column;align-items:flex-start;gap:8px;flex:1 1 200px"><label class="filebtn"><input type="file" id="foto" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" aria-describedby="foto-h foto-e"><span id="fotoBtnTxt">Fotoğraf seç</span></label>' +
      '<div class="hint" id="foto-h">Vesikalık tarzı, yüzünüz net görünecek bir fotoğraf (JPG veya PNG).</div></div></div>' +
      '<div class="err" id="foto-e" role="alert"></div></div>' +

      '<div class="grid">' +
      field('adSoyad', 'Ad Soyad', { ac: 'name', cls: 'span2', hint: 'Adınız ve soyadınız, kimlikteki gibi.' }) +
      field('dogumTarihi', 'Doğum Tarihi', { im: 'numeric', ph: 'GG.AA.YYYY', max: 10, hint: 'Sadece bu biçimde: 01.12.1999' }) +
      field('memleket', 'Memleket', { max: 40, hint: 'Tek kelime. Türkiye ise şehir (örn. Konya), değilse ülke (örn. Bosna).' }) +
      field('vatandaslik', 'Vatandaşlık', { max: 80, cls: 'span2', hint: 'Birden fazlaysa virgülle ayırın: Türkiye, Almanya' }) +
      '</div>' +

      '<div class="f" style="margin-top:20px"><div class="lbl">İkamet Adresi' + req() + '</div><div class="hint">Tam adres: sokak, numara, posta kodu, şehir, ülke.</div>' +
      '<div class="addr">' +
      field('adrSokak', 'Sokak / Cadde', { ac: 'address-line1', cls: 'street', max: 100 }) +
      field('adrNo', 'No', { cls: 'no', max: 10 }) +
      field('adrPosta', 'Posta Kodu', { ac: 'postal-code', cls: 'pc', max: 10 }) +
      field('adrSehir', 'Şehir', { ac: 'address-level2', cls: 'city', max: 60 }) +
      field('adrUlke', 'Ülke', { ac: 'country-name', cls: 'country', max: 60 }) +
      '</div></div>' +

      '<div class="grid" style="margin-top:20px">' +
      field('telefon', 'Telefon Numarası', { type: 'tel', ac: 'tel', im: 'tel', ph: '+49 151 23456789', max: 22, hint: '+ ve ülke koduyla başlayın: +49…, +90…' }) +
      field('email', 'E-posta Adresi (özel)', { type: 'email', ac: 'email', max: 120, hint: 'Kişisel e-posta adresiniz.' }) +
      '<div class="span2">' + seg('ehliyet', 'Sürücü Belgesi (Ehliyet)') + '</div>' +
      '</div></section>' +

      '<section class="sec">' + secH('02', 'Eğitim Bilgileri') +
      '<div class="grid">' +
      '<div class="f span2" data-f="ogrenim"><label for="ogrenim">Öğrenim Düzeyi' + req() + '</label>' +
      '<select id="ogrenim" aria-describedby="ogrenim-e"><option value="">Seçiniz</option>' +
      EDU.map(function (e) { return '<option>' + e + '</option>'; }).join('') +
      '</select><div class="err" id="ogrenim-e" role="alert"></div></div>' +
      field('sonOkul', 'Son Mezun Olunan Okul', { max: 120 }) +
      field('sonBolum', 'Bölüm / Ağırlık', { max: 120 }) +
      '<div class="span2">' + seg('okulDevam', 'Şu anda bir okula devam ediyor musunuz?') +
      '<div class="reveal grid" id="okulDetay" hidden>' +
      field('guncelOkul', 'Güncel Okul', { max: 120 }) +
      field('guncelBolum', 'Bölüm / Ağırlık', { max: 120 }) +
      '</div></div>' +
      '</div></section>' +

      '<section class="sec">' + secH('03', 'Mesleki Bilgiler') +
      seg('calisma', 'Şu anda çalışıyor musunuz?') +
      '<div class="reveal grid g3" id="isDetay" hidden>' +
      field('meslek', 'Meslek', { max: 80 }) +
      field('kurum', 'Çalıştığı Kurum / Şirket', { max: 120 }) +
      field('pozisyon', 'Pozisyon', { max: 80 }) +
      '</div></section>' +
      (admin ? '' : '<div class="actions"><span></span><button type="button" class="btn" id="next">İleri: Sayfa 2 →</button></div>') +
      '</div>' +

      '<div class="step" data-step="2"' + (admin ? '' : ' hidden') + '>' +
      '<section class="sec">' + secH('04', 'Yabancı Diller') +
      '<div class="f" data-f="diller"><div class="hint">En az iki dil yazın (ana diliniz dahil).</div>' +
      '<div class="langs" id="langs"></div>' +
      '<button type="button" class="add" id="addLang"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Dil ekle</button>' +
      '<div class="err" id="diller-e" role="alert"></div></div></section>' +

      '<section class="sec">' + secH('05', 'Sağlık Bilgisi') +
      seg('saglik', 'Bilmemizi istediğiniz bir sağlık durumunuz var mı?', 'Örneğin etkinliklerde dikkat etmemiz gereken bir alerji veya rahatsızlık.') +
      '<div class="reveal" id="saglikBox" hidden><div class="f" data-f="saglikDetay"><label for="saglikDetay">Lütfen kısaca açıklayınız' + req() + '</label>' +
      '<textarea id="saglikDetay" maxlength="600" aria-describedby="saglikDetay-e"></textarea><div class="err" id="saglikDetay-e" role="alert"></div></div></div>' +
      '</section>' +

      '<section class="sec">' + secH('06', 'Siyasete Katılım') +
      seg('siyaset', 'Daha önce veya şu anda siyasi bir faaliyette, üyelikte ya da görevde bulundunuz mu?') +
      '<div class="reveal" id="siyasetBox" hidden><div class="f" data-f="siyasetDetay"><label for="siyasetDetay">Lütfen detaylandırınız' + req() + '</label>' +
      '<div class="hint">Kurum veya parti, görev ve dönem.</div>' +
      '<textarea id="siyasetDetay" maxlength="600" aria-describedby="siyasetDetay-e"></textarea><div class="err" id="siyasetDetay-e" role="alert"></div></div></div>' +
      '</section>' +

      (admin ? '' :
        '<section class="sec"><label class="consent" data-f="onay" id="onayBox"><input type="checkbox" id="onay">' +
        '<span>Bu formdaki bilgilerin doğru olduğunu onaylıyorum. Sağlık ve siyasi katılım bilgilerim dahil verdiğim bilgilerin yalnızca UID Gençlik Kolları çalışmaları kapsamında saklanmasına ve kullanılmasına açıkça rıza veriyorum.' + req() + '</span></label>' +
        '<div class="err" id="onay-e" role="alert" style="margin-top:6px"></div></section>' +
        '<div class="hp" aria-hidden="true"><label>Web sitesi <input type="text" id="website" tabindex="-1" autocomplete="off"></label></div>' +
        '<div class="actions"><button type="button" class="btn ghost" id="back">← Geri</button><button type="button" class="btn teal" id="save">Kaydet ve gönder</button></div>') +
      '</div>';
  }

  /* ---------- Kurallar ---------- */
  var L = '\\p{L}';
  var RX = {
    name: new RegExp('^' + L + "+(?:[ '\\-]" + L + '+)+$', 'u'),
    oneWord: new RegExp('^' + L + '+(?:-' + L + '+)?$', 'u'),
    countries: new RegExp('^' + L + "+(?:[ \\-]" + L + '+)*(?:\\s*,\\s*' + L + "+(?:[ \\-]" + L + '+)*)*$', 'u'),
    place: new RegExp('^' + L + "+(?:[ .'\\-]+" + L + '+)*\\.?$', 'u'),
    street: new RegExp('^(?=.*' + L + ".{2})[" + '\\p{L}\\p{N}' + " .'\\-/]+$", 'u'),
    houseNo: /^\d{1,5}(?:\s?[a-zA-Z]|\s?[-/]\s?\d{1,5}[a-zA-Z]?)?$/,
    postal: /^[A-Za-z0-9](?:[A-Za-z0-9 -]{1,8}[A-Za-z0-9])$/,
    email: /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[A-Za-z]{2,}$/,
    date: /^(\d{2})\.(\d{2})\.(\d{4})$/
  };

  function checkDate(v) {
    var m = RX.date.exec(v);
    if (!m) return 'Tarihi 01.12.1999 biçiminde yazın (gün.ay.yıl, 4 haneli yıl).';
    var d = +m[1], mo = +m[2], y = +m[3];
    var dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return 'Böyle bir tarih yok. Gün ve ayı kontrol edin.';
    var now = new Date();
    if (y < 1940 || dt > now) return 'Geçerli bir doğum yılı yazın.';
    return '';
  }
  function normPhone(v) { return v.replace(/[\s()\-\/.]/g, ''); }
  function checkPhone(v) {
    if (v.charAt(0) !== '+') return 'Numara + ve ülke koduyla başlamalı (örn. +49 151 23456789).';
    var n = normPhone(v);
    if (/^\+00|^\+0/.test(n)) return 'Ülke kodundan sonra 0 yazmayın: +49 151…, +90 532…';
    if (!/^\+[1-9]\d{7,14}$/.test(n)) return 'Geçerli bir numara yazın: + ülke kodu ve numara, yalnızca rakam.';
    return '';
  }
  function fmtPhone(v) {
    var n = normPhone(v);
    if (!/^\+\d+$/.test(n)) return v.trim();
    return v.replace(/[^\d+ ]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /* ---------- Form ---------- */
  function mount(root, opts) {
    opts = opts || {};
    var mode = opts.mode || 'apply';
    root.innerHTML = template(mode);
    var $ = function (id) { return root.querySelector('#' + id); };
    var photo = { blob: null, existingUrl: opts.photoUrl || null, objUrl: null };

    // Fotoğraf
    $('foto').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      setErr('foto', '');
      if (!/^image\//.test(file.type) && !/\.(heic|heif)$/i.test(file.name)) { setErr('foto', 'Lütfen bir fotoğraf dosyası seçin.'); return; }
      if (file.size > 15 * 1024 * 1024) { setErr('foto', 'Dosya çok büyük (en fazla 15 MB).'); return; }
      resizeImage(file, 640).then(function (blob) {
        photo.blob = blob;
        if (photo.objUrl) URL.revokeObjectURL(photo.objUrl);
        photo.objUrl = URL.createObjectURL(blob);
        showPhoto(photo.objUrl);
      }).catch(function () {
        setErr('foto', 'Bu fotoğraf açılamadı. Lütfen JPG veya PNG bir dosya seçin.');
      });
    });
    function showPhoto(url) {
      var box = $('fotoBox');
      box.textContent = '';
      var img = document.createElement('img');
      img.alt = 'Seçilen fotoğraf';
      img.src = url;
      box.appendChild(img);
      $('fotoBtnTxt').textContent = 'Fotoğrafı değiştir';
    }
    if (photo.existingUrl) showPhoto(photo.existingUrl);

    // Doğum tarihi: noktaları kendisi koyar
    $('dogumTarihi').addEventListener('input', function (e) {
      var segs = e.target.value.split('.').map(function (s) { return s.replace(/\D/g, ''); });
      var d = segs.map(function (s, i) {
        return (i < 2 && i < segs.length - 1 && s.length === 1) ? '0' + s : s;
      }).join('').slice(0, 8);
      var out = d.slice(0, 2);
      if (d.length > 2) out += '.' + d.slice(2, 4);
      if (d.length > 4) out += '.' + d.slice(4);
      e.target.value = out;
    });
    // Telefon: başta + yoksa ekler
    $('telefon').addEventListener('input', function (e) {
      var v = e.target.value.replace(/[^\d+\s]/g, '');
      if (v && v.charAt(0) !== '+') v = '+' + v.replace(/\+/g, '');
      e.target.value = v.charAt(0) + v.slice(1).replace(/\+/g, '');
    });

    // Evet/Hayır açılır alanlar
    function bindReveal(name, boxId) {
      root.querySelectorAll('input[name="' + name + '"]').forEach(function (r) {
        r.addEventListener('change', function () {
          $(boxId).hidden = radio(name) !== 'Evet';
          clearField(name);
        });
      });
    }
    bindReveal('okulDevam', 'okulDetay');
    bindReveal('calisma', 'isDetay');
    bindReveal('saglik', 'saglikBox');
    bindReveal('siyaset', 'siyasetBox');
    root.querySelectorAll('input[name="ehliyet"]').forEach(function (r) { r.addEventListener('change', function () { clearField('ehliyet'); }); });

    // Diller
    var langs = $('langs');
    function addLang(val) {
      var n = langs.children.length;
      if (n >= MAX_LANGS) return;
      var row = document.createElement('div');
      row.className = 'lrow';
      row.innerHTML = '<input type="text" class="ln" maxlength="40" aria-label="Dil" placeholder="Örn. Almanca">' +
        '<select class="lvl" aria-label="Seviye">' + levelOptions() + '</select>' +
        '<button type="button" class="x" aria-label="Bu dili sil"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
      if (val) { row.querySelector('.ln').value = val.dil || ''; row.querySelector('.lvl').value = val.seviye || ''; }
      row.querySelector('.x').addEventListener('click', function () { row.remove(); syncLangs(); });
      langs.appendChild(row);
      syncLangs();
      return row;
    }
    function syncLangs() {
      var rows = langs.children;
      for (var i = 0; i < rows.length; i++) rows[i].querySelector('.x').disabled = rows.length <= MIN_LANGS;
      $('addLang').hidden = rows.length >= MAX_LANGS;
    }
    $('addLang').addEventListener('click', function () { var r = addLang(); if (r) r.querySelector('.ln').focus(); });
    addLang(); addLang();

    // Yazarken hatayı temizle
    root.addEventListener('input', function (e) {
      if (e.target.closest('.lrow')) e.target.setAttribute('aria-invalid', 'false');
      var f = e.target.closest('[data-f]');
      if (f) clearField(f.getAttribute('data-f'));
    });
    root.addEventListener('change', function (e) {
      if (e.target.id === 'onay' && e.target.checked) clearField('onay');
      var f = e.target.closest('[data-f]');
      if (e.target.closest('.lrow')) e.target.setAttribute('aria-invalid', 'false');
      if (f && e.target.tagName === 'SELECT') clearField(f.getAttribute('data-f'));
    });

    function radio(name) {
      var r = root.querySelector('input[name="' + name + '"]:checked');
      return r ? r.value : '';
    }
    function setRadio(name, v) {
      root.querySelectorAll('input[name="' + name + '"]').forEach(function (r) { r.checked = r.value === v; });
    }
    function val(id) { var el = $(id); return el ? el.value.trim() : ''; }

    function setErr(key, msg) {
      var wrap = root.querySelector('[data-f="' + key + '"]');
      var e = $(key + '-e');
      if (e) e.textContent = msg;
      if (wrap) wrap.classList.toggle('bad', !!msg);
      if (key === 'onay') { if (!$('onayBox')) return; $('onayBox').classList.toggle('bad', !!msg); if (e) e.style.display = msg ? 'block' : 'none'; }
      var input = $(key);
      if (input && input.tagName !== 'DIV') input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    function clearField(key) { setErr(key, ''); }

    var LABELS = {
      foto: 'Fotoğraf', adSoyad: 'Ad Soyad', dogumTarihi: 'Doğum Tarihi', memleket: 'Memleket', vatandaslik: 'Vatandaşlık',
      adrSokak: 'Sokak / Cadde', adrNo: 'No', adrPosta: 'Posta Kodu', adrSehir: 'Şehir', adrUlke: 'Ülke',
      telefon: 'Telefon', email: 'E-posta', ehliyet: 'Ehliyet', ogrenim: 'Öğrenim Düzeyi', sonOkul: 'Son Mezun Olunan Okul',
      sonBolum: 'Bölüm / Ağırlık', okulDevam: 'Okula devam', guncelOkul: 'Güncel Okul', guncelBolum: 'Güncel Bölüm / Ağırlık',
      calisma: 'Çalışma durumu', meslek: 'Meslek', kurum: 'Kurum / Şirket', pozisyon: 'Pozisyon', diller: 'Yabancı Diller',
      saglik: 'Sağlık sorusu', saglikDetay: 'Sağlık açıklaması', siyaset: 'Siyasete katılım sorusu', siyasetDetay: 'Siyasete katılım açıklaması', onay: 'Onay'
    };

    function rules(step) {
      var E = [];
      function need(id, check) {
        var v = val(id);
        if (!v) { E.push([id, 'Bu alan zorunludur.']); return; }
        if (check) { var m = check(v); if (m) E.push([id, m]); }
      }
      function rx(r, msg) { return function (v) { return r.test(v) ? '' : msg; }; }
      if (step === 1) {
        if (!photo.blob && !photo.existingUrl) E.push(['foto', 'Lütfen bir fotoğraf yükleyin.']);
        need('adSoyad', rx(RX.name, 'Adınızı ve soyadınızı yazın (en az iki kelime, yalnızca harf).'));
        need('dogumTarihi', checkDate);
        need('memleket', rx(RX.oneWord, 'Tek kelime yazın: Türkiye ise şehir adı (Konya), değilse ülke adı (Bosna).'));
        need('vatandaslik', rx(RX.countries, 'Yalnızca ülke adları yazın, birden fazlaysa virgülle ayırın.'));
        need('adrSokak', rx(RX.street, 'Sokak veya cadde adını yazın.'));
        need('adrNo', rx(RX.houseNo, 'Bina numarasını yazın (örn. 12 veya 12a).'));
        need('adrPosta', rx(RX.postal, 'Geçerli bir posta kodu yazın (örn. 10115).'));
        need('adrSehir', rx(RX.place, 'Şehir adını yazın (yalnızca harf).'));
        need('adrUlke', rx(RX.place, 'Ülke adını yazın (yalnızca harf).'));
        need('telefon', checkPhone);
        need('email', rx(RX.email, 'Geçerli bir e-posta adresi yazın (örn. ad.soyad@mail.com).'));
        if (!radio('ehliyet')) E.push(['ehliyet', 'Evet veya Hayır seçin.']);
        if (!val('ogrenim')) E.push(['ogrenim', 'Öğrenim düzeyinizi seçin.']);
        need('sonOkul');
        need('sonBolum');
        if (!radio('okulDevam')) E.push(['okulDevam', 'Evet veya Hayır seçin.']);
        else if (radio('okulDevam') === 'Evet') { need('guncelOkul'); need('guncelBolum'); }
        if (!radio('calisma')) E.push(['calisma', 'Evet veya Hayır seçin.']);
        else if (radio('calisma') === 'Evet') { need('meslek'); need('kurum'); need('pozisyon'); }
      } else {
        var rows = Array.prototype.slice.call(langs.children), seen = {}, filled = 0, bad = '';
        rows.forEach(function (r) {
          var ln = r.querySelector('.ln'), lv = r.querySelector('.lvl');
          var a = ln.value.trim(), b = lv.value;
          ln.setAttribute('aria-invalid', 'false'); lv.setAttribute('aria-invalid', 'false');
          if (!a && !b && rows.length > MIN_LANGS) return;
          if (!a || !RX.oneWord.test(a.replace(/\s+/g, '-'))) { ln.setAttribute('aria-invalid', 'true'); bad = bad || 'Her satıra bir dil adı yazın.'; }
          if (!b) { lv.setAttribute('aria-invalid', 'true'); bad = bad || 'Her dil için seviye seçin.'; }
          var k = a.toLocaleLowerCase('tr');
          if (a && seen[k]) { ln.setAttribute('aria-invalid', 'true'); bad = bad || 'Aynı dili iki kez yazdınız.'; }
          seen[k] = true;
          if (a && b) filled++;
        });
        if (bad) E.push(['diller', bad]);
        else if (filled < MIN_LANGS) E.push(['diller', 'En az iki dil yazın.']);
        if (!radio('saglik')) E.push(['saglik', 'Evet veya Hayır seçin.']);
        else if (radio('saglik') === 'Evet') need('saglikDetay', function (v) { return v.length < 5 ? 'Lütfen biraz daha açıklayın.' : ''; });
        if (!radio('siyaset')) E.push(['siyaset', 'Evet veya Hayır seçin.']);
        else if (radio('siyaset') === 'Evet') need('siyasetDetay', function (v) { return v.length < 5 ? 'Lütfen biraz daha açıklayın.' : ''; });
        if (mode !== 'admin' && !$('onay').checked) E.push(['onay', 'Devam etmek için onay kutusunu işaretleyin.']);
      }
      return E;
    }

    function validate(step) {
      var steps = step ? [step] : [1, 2];
      var errs = [];
      steps.forEach(function (s) { errs = errs.concat(rules(s)); });
      Object.keys(LABELS).forEach(function (k) { if (steps.indexOf(1) > -1 || ['diller', 'saglik', 'saglikDetay', 'siyaset', 'siyasetDetay', 'onay'].indexOf(k) > -1) setErr(k, ''); });
      errs.forEach(function (e) { setErr(e[0], e[1]); });
      var sum = $('sum');
      if (errs.length) {
        var shown = errs.length > 6 ? errs.slice(0, 5) : errs;
        sum.innerHTML = '<b>' + errs.length + ' alan eksik veya hatalı. Kırmızı işaretli alanları düzeltin.</b><ul>' + shown.map(function (e) {
          return '<li><a href="#' + e[0] + '" data-go="' + e[0] + '">' + esc(LABELS[e[0]] || e[0]) + '</a>: ' + esc(e[1]) + '</li>';
        }).join('') + (shown.length < errs.length ? '<li>… ve ' + (errs.length - shown.length) + ' alan daha</li>' : '') + '</ul>';
        sum.classList.add('on');
        sum.querySelectorAll('a[data-go]').forEach(function (a) {
          a.addEventListener('click', function (ev) { ev.preventDefault(); focusField(a.getAttribute('data-go')); });
        });
        sum.focus({ preventScroll: true });
        sum.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        sum.classList.remove('on');
        sum.textContent = '';
      }
      return errs.length === 0;
    }
    function focusField(key) {
      var el = $(key) || root.querySelector('input[name="' + key + '"]') || root.querySelector('[data-f="' + key + '"] input, [data-f="' + key + '"] select');
      if (key === 'diller') el = root.querySelector('.lrow [aria-invalid=true]') || root.querySelector('.lrow .ln');
      if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    }

    function collect() {
      var tel = val('telefon');
      return {
        adSoyad: val('adSoyad').replace(/\s+/g, ' '),
        dogumTarihi: val('dogumTarihi'),
        memleket: val('memleket'),
        vatandaslik: val('vatandaslik').replace(/\s*,\s*/g, ', '),
        adres: { sokak: val('adrSokak'), no: val('adrNo'), postaKodu: val('adrPosta').toUpperCase(), sehir: val('adrSehir'), ulke: val('adrUlke') },
        telefon: fmtPhone(tel),
        email: val('email').toLowerCase(),
        ehliyet: radio('ehliyet'),
        egitim: {
          duzey: val('ogrenim'), sonOkul: val('sonOkul'), sonBolum: val('sonBolum'),
          devam: radio('okulDevam'),
          guncelOkul: radio('okulDevam') === 'Evet' ? val('guncelOkul') : '',
          guncelBolum: radio('okulDevam') === 'Evet' ? val('guncelBolum') : ''
        },
        meslek: {
          calisiyor: radio('calisma'),
          meslek: radio('calisma') === 'Evet' ? val('meslek') : '',
          kurum: radio('calisma') === 'Evet' ? val('kurum') : '',
          pozisyon: radio('calisma') === 'Evet' ? val('pozisyon') : ''
        },
        diller: Array.prototype.slice.call(langs.children).map(function (r) {
          return { dil: r.querySelector('.ln').value.trim(), seviye: r.querySelector('.lvl').value };
        }).filter(function (l) { return l.dil && l.seviye; }),
        saglik: { cevap: radio('saglik'), detay: radio('saglik') === 'Evet' ? val('saglikDetay') : '' },
        siyaset: { cevap: radio('siyaset'), detay: radio('siyaset') === 'Evet' ? val('siyasetDetay') : '' },
        onay: mode === 'admin' ? true : $('onay').checked
      };
    }

    function fill(d) {
      d = d || {};
      function set(id, v) { var el = $(id); if (el) el.value = v || ''; }
      set('adSoyad', d.adSoyad); set('dogumTarihi', d.dogumTarihi); set('memleket', d.memleket); set('vatandaslik', d.vatandaslik);
      var a = d.adres || {};
      set('adrSokak', a.sokak); set('adrNo', a.no); set('adrPosta', a.postaKodu); set('adrSehir', a.sehir); set('adrUlke', a.ulke);
      set('telefon', d.telefon); set('email', d.email);
      setRadio('ehliyet', d.ehliyet);
      var e = d.egitim || {};
      set('ogrenim', e.duzey); set('sonOkul', e.sonOkul); set('sonBolum', e.sonBolum);
      setRadio('okulDevam', e.devam); $('okulDetay').hidden = e.devam !== 'Evet';
      set('guncelOkul', e.guncelOkul); set('guncelBolum', e.guncelBolum);
      var m = d.meslek || {};
      setRadio('calisma', m.calisiyor); $('isDetay').hidden = m.calisiyor !== 'Evet';
      set('meslek', m.meslek); set('kurum', m.kurum); set('pozisyon', m.pozisyon);
      langs.textContent = '';
      var list = (d.diller && d.diller.length) ? d.diller : [];
      list.forEach(function (l) { addLang(l); });
      while (langs.children.length < MIN_LANGS) addLang();
      var s = d.saglik || {}; setRadio('saglik', s.cevap); $('saglikBox').hidden = s.cevap !== 'Evet'; set('saglikDetay', s.detay);
      var p = d.siyaset || {}; setRadio('siyaset', p.cevap); $('siyasetBox').hidden = p.cevap !== 'Evet'; set('siyasetDetay', p.detay);
    }

    function showStep(n) {
      root.querySelectorAll('.step').forEach(function (s) { s.hidden = +s.getAttribute('data-step') !== n; });
      $('sum').classList.remove('on');
      if (opts.onStep) opts.onStep(n);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (mode !== 'admin') {
      $('next').addEventListener('click', function () { if (validate(1)) showStep(2); });
      $('back').addEventListener('click', function () { showStep(1); });
      $('save').addEventListener('click', function () {
        if (!validate(1)) { showStep(1); validate(1); return; }
        if (!validate(2)) return;
        if (opts.onSubmit) opts.onSubmit(collect(), photo.blob, $('save'), $('website').value);
      });
    }

    return {
      validate: validate, collect: collect, fill: fill, showStep: showStep,
      photoBlob: function () { return photo.blob; },
      showError: function (msg) { var s = $('sum'); s.textContent = msg; s.classList.add('on'); s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    };
  }

  /* Fotoğrafı küçültür, EXIF'i atar, JPEG yapar */
  function resizeImage(file, maxSide) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight;
        var k = Math.min(1, maxSide / Math.max(w, h));
        var c = document.createElement('canvas');
        c.width = Math.round(w * k); c.height = Math.round(h * k);
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? resolve(b) : reject(new Error('blob')); }, 'image/jpeg', 0.8);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('img')); };
      img.src = url;
    });
  }

  window.CVForm = { mount: mount, esc: esc, checkDate: checkDate, checkPhone: checkPhone, RX: RX };
})();
