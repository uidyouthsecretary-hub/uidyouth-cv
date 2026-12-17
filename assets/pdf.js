/* Kayıtlı bir CV'yi 2 sayfalık A4 PDF olarak indirir (html2canvas + jsPDF). */
(function () {
  'use strict';
  var esc = function (s) { return window.CVForm.esc(s); };

  var DECO = '<svg class="deco" width="794" height="1123" viewBox="0 0 794 1123" aria-hidden="true">' +
    '<path d="M540 0 C610 40 650 140 705 195 C745 235 772 246 794 250 L794 0 Z" fill="#EAF4F5"/>' +
    '<path d="M0 0 L22 0 C14 160 10 300 8 420 C6 470 4 500 0 520 Z" fill="#1F4268"/>' +
    '<path d="M22 0 L44 0 C26 140 20 260 16 380 C12 470 8 520 0 560 L0 520 C4 500 6 470 8 420 C10 300 14 160 22 0 Z" fill="#4A9BA0"/>' +
    '<path d="M50 0 C34 160 28 330 26 470 C25 540 22 590 16 620" fill="none" stroke="#C9A45C" stroke-width="1.5"/>' +
    '<path d="M0 1092 C180 1086 360 1072 520 1058 C640 1052 730 1046 794 1044 L794 1123 L0 1123 Z" fill="#4A9BA0"/>' +
    '<path d="M0 1112 C200 1108 400 1094 560 1080 C670 1076 740 1072 794 1070 L794 1123 L0 1123 Z" fill="#1F4268"/>' +
    '<path d="M480 1123 C580 1104 680 1086 794 1078" fill="none" stroke="#A9CFD3" stroke-width="1"/></svg>';

  function kv(label, value, wide) {
    return '<div' + (wide ? ' class="w"' : '') + '><span>' + esc(label) + '</span><strong>' + (esc(value) || '–') + '</strong></div>';
  }
  function sec(n, t, body) {
    return '<div class="pdf-sec"><h2><b>' + n + '</b>' + esc(t) + '<i></i></h2>' + body + '</div>';
  }

  function pages(d, photoUrl, logoUrl, savedAt) {
    var a = d.adres || {}, e = d.egitim || {}, m = d.meslek || {};
    var adres = [a.sokak + ' ' + (a.no || ''), (a.postaKodu || '') + ' ' + (a.sehir || ''), a.ulke].map(function (x) { return (x || '').trim(); }).filter(Boolean).join(', ');
    var p1 = '<div class="pdf-page">' + DECO + '<div class="pdf-in">' +
      '<div class="pdf-head"><div><img src="' + logoUrl + '" alt="" style="height:58px;display:block">' +
      '<h1>Özgeçmiş</h1><div class="nm">' + esc(d.adSoyad) + '</div></div>' +
      (photoUrl ? '<img class="pdf-photo" src="' + photoUrl + '" alt="">' : '<div class="pdf-photo"></div>') + '</div>' +
      sec('01', 'Kişisel Bilgiler', '<div class="kv">' +
        kv('Doğum Tarihi', d.dogumTarihi) + kv('Memleket', d.memleket) +
        kv('Vatandaşlık', d.vatandaslik) + kv('Sürücü Belgesi', d.ehliyet) +
        kv('İkamet Adresi', adres, true) +
        kv('Telefon', d.telefon) + kv('E-posta', d.email) + '</div>') +
      sec('02', 'Eğitim Bilgileri', '<div class="kv">' +
        kv('Öğrenim Düzeyi', e.duzey, true) +
        kv('Son Mezun Olunan Okul', e.sonOkul) + kv('Bölüm / Ağırlık', e.sonBolum) +
        (e.devam === 'Evet' ? kv('Güncel Okul', e.guncelOkul) + kv('Bölüm / Ağırlık', e.guncelBolum) : kv('Güncel Okul', 'Şu anda bir okula devam etmiyor', true)) +
        '</div>') +
      sec('03', 'Mesleki Bilgiler', '<div class="kv">' +
        (m.calisiyor === 'Evet' ? kv('Meslek', m.meslek) + kv('Pozisyon', m.pozisyon) + kv('Çalıştığı Kurum / Şirket', m.kurum, true) : kv('Çalışma Durumu', 'Şu anda çalışmıyor', true)) +
        '</div>') +
      '</div><span class="pdf-pn">SAYFA 1 / 2</span></div>';

    var langs = (d.diller || []).map(function (l) { return '<tr><td>' + esc(l.dil) + '</td><td>' + esc(l.seviye) + '</td></tr>'; }).join('');
    var s = d.saglik || {}, p = d.siyaset || {};
    var p2 = '<div class="pdf-page">' + DECO + '<div class="pdf-in">' +
      '<div class="pdf-head"><img src="' + logoUrl + '" alt="" style="height:44px;display:block"><span style="font-size:13px;font-weight:600;color:#2E8086">' + esc(d.adSoyad) + ' · Özgeçmiş</span></div>' +
      sec('04', 'Yabancı Diller', '<table class="pdf-lang"><thead><tr><th>Dil</th><th>Seviye</th></tr></thead><tbody>' + langs + '</tbody></table>') +
      sec('05', 'Sağlık Bilgisi', '<div class="kv">' + kv('Bilmemizi istediği bir sağlık durumu', s.cevap, true) + '</div>' +
        (s.cevap === 'Evet' ? '<div class="pdf-box" style="margin-top:12px">' + esc(s.detay) + '</div>' : '')) +
      sec('06', 'Siyasete Katılım', '<div class="kv">' + kv('Siyasi faaliyet, üyelik veya görev', p.cevap, true) + '</div>' +
        (p.cevap === 'Evet' ? '<div class="pdf-box" style="margin-top:12px">' + esc(p.detay) + '</div>' : '')) +
      '<div style="font-size:12px;color:#5A6475;border-top:2px solid #1F4268;padding-top:12px">Kayıt tarihi: ' + esc(savedAt || '') +
      ' · Başvuru sahibi bilgilerin doğruluğunu ve işlenmesini onaylamıştır.</div>' +
      '</div><span class="pdf-pn">SAYFA 2 / 2</span></div>';
    return [p1, p2];
  }

  function ready() {
    return window.html2canvas && window.jspdf && window.jspdf.jsPDF;
  }

  async function download(d, opts) {
    opts = opts || {};
    if (!ready()) throw new Error('PDF kütüphaneleri yüklenemedi. Sayfayı yenileyip tekrar deneyin.');
    var host = document.createElement('div');
    host.className = 'pdf-host';
    host.innerHTML = pages(d, opts.photoUrl, opts.logoUrl || 'assets/logo.png', opts.savedAt).join('');
    document.body.appendChild(host);
    try {
      var imgs = host.querySelectorAll('img');
      await Promise.all(Array.prototype.map.call(imgs, function (im) {
        return im.complete ? Promise.resolve() : new Promise(function (r) { im.onload = im.onerror = r; });
      }));
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      // Çok uzun içerik sayfaya sığmazsa orantılı küçült (alt dalgaya taşmasın)
      host.querySelectorAll('.pdf-in').forEach(function (el) {
        var h = el.getBoundingClientRect().height, max = 1020;
        if (h > max) {
          var k = max / h;
          el.style.transformOrigin = 'top left';
          el.style.transform = 'scale(' + k.toFixed(4) + ')';
          el.style.width = (794 / k) + 'px';
        }
      });
      var pdf = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4', compress: true });
      var els = host.querySelectorAll('.pdf-page');
      for (var i = 0; i < els.length; i++) {
        var canvas = await window.html2canvas(els[i], { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false });
        if (i > 0) pdf.addPage();
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 595.28, 841.89);
      }
      var name = (d.adSoyad || 'CV').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/İ/g, 'I').replace(/[^A-Za-z0-9]+/g, '_');
      pdf.save('CV_' + name + '.pdf');
    } finally {
      host.remove();
    }
  }

  window.CVPdf = { download: download, pages: pages };
})();
