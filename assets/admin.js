/* Yönetim paneli (Firebase): giriş, liste, düzenleme, silme, PDF. */
{
  const cfg = window.FIREBASE_CONFIG || {};
  const configured = cfg.apiKey && !/BURAYA/.test(cfg.apiKey) && cfg.projectId && !/PROJE-ID/.test(cfg.projectId);
  const $ = (id) => document.getElementById(id);
  const show = (id) => ['login', 'listView', 'editView'].forEach((v) => { $(v).hidden = v !== id; });

  if (!configured || !window.firebase) {
    $('cfgWarn').hidden = false;
  } else {
    firebase.initializeApp(cfg);
    const auth = firebase.auth();
    const db = firebase.firestore();
    const col = db.collection('cvs');
    let rows = [];
    let current = null;
    let editApi = null;

    const toDate = (ts) => (ts && ts.toDate ? ts.toDate() : null);
    const fmt = (ts) => { const d = toDate(ts); return d ? d.toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }) : ''; };
    const edited = (r) => { const a = toDate(r.createdAt), b = toDate(r.updatedAt); return a && b && b - a > 1000; };
    const toDataUrl = (blob) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(blob); });

    function toast(msg) {
      const t = $('toast');
      t.textContent = msg;
      t.hidden = false;
      clearTimeout(toast.t);
      toast.t = setTimeout(() => { t.hidden = true; }, 3200);
    }

    auth.onAuthStateChanged((user) => {
      if (!user) { show('login'); $('logout').hidden = true; return; }
      $('logout').hidden = false;
      show('listView');
      load();
    });

    $('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      $('lErr').textContent = '';
      $('lBtn').disabled = true;
      try {
        await auth.signInWithEmailAndPassword($('lEmail').value.trim(), $('lPass').value);
        $('lPass').value = '';
      } catch (err) {
        $('lErr').textContent = 'Giriş yapılamadı: e-posta veya şifre hatalı.';
      } finally {
        $('lBtn').disabled = false;
      }
    });
    $('logout').addEventListener('click', async () => { await auth.signOut(); location.reload(); });

    async function load() {
      $('listBox').innerHTML = '<div class="empty">Yükleniyor…</div>';
      try {
        const snap = await col.orderBy('createdAt', 'desc').get();
        rows = snap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
        render();
      } catch (err) {
        console.error(err);
        const msg = err && err.code === 'permission-denied'
          ? 'Bu hesabın CV\'leri görme yetkisi yok. firestore.rules dosyasındaki UID\'nin bu kullanıcıya ait olduğunu kontrol edin.'
          : 'Liste yüklenemedi. Sayfayı yenileyin.';
        $('listBox').textContent = '';
        const d = document.createElement('div'); d.className = 'empty'; d.textContent = msg;
        $('listBox').appendChild(d);
      }
    }
    $('refresh').addEventListener('click', load);
    $('q').addEventListener('input', render);

    function render() {
      const q = $('q').value.trim().toLocaleLowerCase('tr');
      const list = rows.filter((r) => {
        if (!q) return true;
        const d = r.data || {};
        return [d.adSoyad, d.memleket, d.adres && d.adres.sehir, d.email].join(' ').toLocaleLowerCase('tr').includes(q);
      });
      $('count').textContent = rows.length + ' CV' + (q ? ' · ' + list.length + ' sonuç' : '');
      const box = $('listBox');
      box.textContent = '';
      if (!list.length) {
        const e = document.createElement('div');
        e.className = 'empty';
        e.textContent = rows.length ? 'Aramanızla eşleşen CV yok.' : 'Henüz gelen CV yok. Form linkini paylaştığınızda kayıtlar burada görünür.';
        box.appendChild(e);
        return;
      }
      const tbl = document.createElement('table');
      tbl.className = 'list';
      tbl.innerHTML = '<thead><tr><th></th><th>Ad Soyad</th><th>Memleket</th><th>Telefon</th><th>Dolduruldu</th><th>Son düzenleme</th><th></th></tr></thead><tbody></tbody>';
      const tb = tbl.querySelector('tbody');
      list.forEach((r) => {
        const d = r.data || {};
        const tr = document.createElement('tr');
        const td = (txt, cls) => { const c = document.createElement('td'); if (cls) c.className = cls; if (txt != null) c.textContent = txt; tr.appendChild(c); return c; };
        const tdi = td(null);
        const img = document.createElement('img');
        img.className = 'thumb'; img.alt = '';
        if (typeof r.photo === 'string' && r.photo.indexOf('data:image/jpeg;base64,') === 0) img.src = r.photo;
        tdi.appendChild(img);
        td(d.adSoyad || '–', 'nm');
        td(d.memleket || '');
        td(d.telefon || '');
        td(fmt(r.createdAt));
        td(edited(r) ? fmt(r.updatedAt) : '–');
        const act = td(null, 'act');
        const b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'btn ghost sm'; b1.textContent = 'Aç / düzenle';
        b1.addEventListener('click', () => openRow(r));
        const b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'btn sm'; b2.textContent = 'PDF'; b2.style.marginLeft = '6px';
        b2.addEventListener('click', () => pdfFor(r, d, b2));
        act.appendChild(b1); act.appendChild(b2);
        tb.appendChild(tr);
      });
      box.appendChild(tbl);
    }

    async function pdfFor(r, d, btn) {
      const old = btn.textContent;
      btn.disabled = true; btn.textContent = 'Hazırlanıyor…';
      try {
        await window.CVPdf.download(d, { photoUrl: r.photo || null, savedAt: fmt(r.updatedAt || r.createdAt) });
      } catch (e) {
        console.error(e);
        toast(e.message || 'PDF oluşturulamadı.');
      } finally {
        btn.disabled = false; btn.textContent = old;
      }
    }

    function metaText() {
      $('editMeta').textContent = 'Dolduruldu: ' + fmt(current.createdAt) + (edited(current) ? ' · Son düzenleme: ' + fmt(current.updatedAt) : '');
    }

    function openRow(r) {
      current = r;
      editApi = window.CVForm.mount($('editForm'), { mode: 'admin', photoUrl: r.photo || null });
      editApi.fill(r.data || {});
      metaText();
      show('editView');
      window.scrollTo({ top: 0 });
    }
    $('backList').addEventListener('click', () => { show('listView'); render(); });

    async function saveCurrent(btn) {
      if (!current || !editApi) return;
      if (!editApi.validate()) return;
      const old = btn.textContent;
      btn.disabled = true; btn.textContent = 'Kaydediliyor…';
      try {
        const patch = { data: editApi.collect(), updatedAt: firebase.firestore.FieldValue.serverTimestamp() };
        const blob = editApi.photoBlob();
        if (blob) patch.photo = await toDataUrl(blob);
        await col.doc(current.id).update(patch);
        const fresh = await col.doc(current.id).get();
        current = Object.assign({ id: fresh.id }, fresh.data());
        const i = rows.findIndex((x) => x.id === current.id);
        if (i > -1) rows[i] = current;
        metaText();
        toast('Değişiklikler kaydedildi.');
      } catch (e) {
        console.error(e);
        toast('Kaydedilemedi. Bağlantıyı kontrol edip tekrar deneyin.');
      } finally {
        btn.disabled = false; btn.textContent = old;
      }
    }
    $('saveOne').addEventListener('click', (e) => saveCurrent(e.currentTarget));
    $('saveOne2').addEventListener('click', (e) => saveCurrent(e.currentTarget));
    $('pdfOne').addEventListener('click', (e) => {
      if (!current || !editApi) return;
      const blob = editApi.photoBlob();
      const go = (photo) => window.CVPdf.download(editApi.collect(), { photoUrl: photo, savedAt: fmt(current.updatedAt || current.createdAt) });
      const btn = e.currentTarget, old = btn.textContent;
      btn.disabled = true; btn.textContent = 'Hazırlanıyor…';
      (blob ? toDataUrl(blob).then(go) : go(current.photo || null))
        .catch((err) => { console.error(err); toast(err.message || 'PDF oluşturulamadı.'); })
        .then(() => { btn.disabled = false; btn.textContent = old; });
    });

    $('delOne').addEventListener('click', () => {
      $('dlgP').textContent = '"' + ((current.data || {}).adSoyad || 'Bu kişi') + '" adlı kişinin CV\'si kalıcı olarak silinecek.';
      $('dlg').hidden = false;
      $('dlgNo').focus();
    });
    $('dlgNo').addEventListener('click', () => { $('dlg').hidden = true; });
    $('dlgYes').addEventListener('click', async () => {
      $('dlg').hidden = true;
      const r = current;
      try {
        await col.doc(r.id).delete();
      } catch (e) {
        toast('Silinemedi.');
        return;
      }
      rows = rows.filter((x) => x.id !== r.id);
      current = null;
      show('listView');
      render();
      toast('CV silindi.');
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('dlg').hidden) $('dlg').hidden = true; });
  }
}
