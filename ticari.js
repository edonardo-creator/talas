"use strict";
/* Talaş Atölye: gelir katmanı (reklam, premium, ortaklık bağlantıları). atolye.js'den sonra yüklenir.
   Mağaza uygulamasında (Capacitor) AdMob ve RevenueCat eklentileri window.Capacitor.Plugins üzerinden kullanılır;
   web'de eklenti yoktur: reklam gösterilmez, premium WEB_ALL_FREE ile belirlenir. Kimlikler TICARI içinde, gerçek
   değerler hesaplar açılınca girilir (boşken ya da test modunda Google'ın herkese açık test kimlikleri kullanılır). */

const TICARI = {
  webUrl: 'https://edonardo-creator.github.io/talas/',
  webAllFree: true,                       // web sürümünde premium özellikler açık, reklam yok
  testAds: { android: true, ios: false }, // iOS: AdMob onaylı (2026-12-12), gerçek reklam. Android: Play herkese açılınca false
  admob: {                                // odul: ödüllü reklam birimi (yapım kılavuzu kilidi); boşsa kılavuz reklamsız açılır
    android: { banner: 'ca-app-pub-6247665234607957/1453767529', odul: 'ca-app-pub-6247665234607957/4518690199' },
    ios: { banner: 'ca-app-pub-6247665234607957/9719445366', odul: 'ca-app-pub-6247665234607957/5844601348' }
  },
  revenuecat: { android: 'goog_ATGAhLmgtBPiDVqHGBsmDwaloQz', ios: 'appl_OnObMBrCNqPAeXFAZhCvvSwaIad' },   // RevenueCat genel SDK anahtarları (goog_... / appl_...)
  entitlement: 'premium',
  affiliate: { amazonTag: '' },           // Amazon Ortaklık takip kimliği (ör. talas-21)
  privacyUrl: 'https://edonardo-creator.github.io/talas/gizlilik.html',
  termsUrl: 'https://edonardo-creator.github.io/talas/kosullar.html'
};
const TEST_BANNER = { android: 'ca-app-pub-3940256099942544/6300978111', ios: 'ca-app-pub-3940256099942544/2934735716' };
const TEST_ODUL = { android: 'ca-app-pub-3940256099942544/5224354917', ios: 'ca-app-pub-3940256099942544/1712485313' };

const CAP = window.Capacitor, NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform()), PLATFORM = NATIVE ? CAP.getPlatform() : 'web';
const testAds = () => !!TICARI.testAds[PLATFORM];
const plug = n => NATIVE && CAP.Plugins ? CAP.Plugins[n] : null;

/* ---------- premium durumu ---------- */
let PREMIUM = !NATIVE && TICARI.webAllFree;
try { if (NATIVE && localStorage.getItem('talas_premium') === '1') PREMIUM = true; } catch (e) {}
/* Google Play inceleme kodu: yalnız Android'de, Premium'u o cihazda açar. Kodun kendisi Play Console'daki erişim notunda; burada yalnız SHA-256 özeti var. */
const REVIEW_HASH = '3fd93fa35eab0c474a948b5b1035b695266fab57519e2bcf2a4d4452a42ef848';
let CODE_OK = false;
try { CODE_OK = localStorage.getItem('talas_kod') === '1'; if (CODE_OK) PREMIUM = true; } catch (e) {}
const isPremium = () => PREMIUM;
function setPremium(v) {
  if (v === PREMIUM) return;
  PREMIUM = v;
  try { localStorage.setItem('talas_premium', v ? '1' : '0'); } catch (e) {}
  if (v) Ads.remove(); else Ads.place();
  if (typeof refresh === 'function' && CUR && CUR.prod) refresh(); else if (location.hash === '#defterim' && typeof viewMine === 'function') viewMine();
}

const Store = {
  ready: false,
  async init() {
    const P = plug('Purchases'), key = TICARI.revenuecat[PLATFORM];
    if (!P || !key) return;
    try {
      await P.configure({ apiKey: key });
      this.ready = true;
      await this.sync();
      P.addCustomerInfoUpdateListener && P.addCustomerInfoUpdateListener(info => this.apply(info));
    } catch (e) { console.warn('RevenueCat', e); }
  },
  apply(res) { const info = res && (res.customerInfo || res); if (info && info.entitlements) setPremium(CODE_OK || !!info.entitlements.active[TICARI.entitlement]); },
  async sync() { const P = plug('Purchases'); if (this.ready) this.apply(await P.getCustomerInfo()); },
  async packages() {
    const P = plug('Purchases'); if (!this.ready) return [];
    const o = await P.getOfferings(); return (o.current && o.current.availablePackages) || [];
  },
  async buy(pkg) { const P = plug('Purchases'); this.apply(await P.purchasePackage({ aPackage: pkg })); },
  async restore() { const P = plug('Purchases'); this.apply(await P.restorePurchases()); }
};

/* ---------- reklam (yalnız mağaza uygulaması, premium değilse) ---------- */
// AEA, Birleşik Krallık, İsviçre: saat dilimine göre ihtiyatlı tahmin (Avrupa'da olmayanlar ayıklanır; saat dilimi okunamazsa Avrupa sayılır)
const formRegion = () => {
  try {
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!z) return true;
    if (/^Europe\/(Istanbul|Moscow|Kaliningrad|Samara|Saratov|Volgograd|Astrakhan|Ulyanovsk|Kirov|Simferopol|Minsk)$/.test(z)) return false;
    return /^(Europe|Arctic)\/|^(Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta|Indian\/(Reunion|Mayotte)|America\/(Cayenne|Guadeloupe|Martinique|Marigot))$|^(UTC|GMT|Etc\/)/.test(z);
  } catch (e) { return true; }
};
const Ads = {
  on: false, margin: null, privacy: false,
  async init() {
    const A = plug('AdMob'); if (!A || PREMIUM) return;
    try {
      if (PLATFORM === 'ios' && A.requestTrackingAuthorization) { const s = await A.trackingAuthorizationStatus(); if (s.status === 'notDetermined') await A.requestTrackingAuthorization(); }
      await A.initialize({ initializeForTesting: testAds() });
      if (!await this.consent(A)) return;
      this.on = true; this.place();
    } catch (e) { console.warn('AdMob', e); }
  },
  // İzin (Google UMP): true ise reklam istenebilir. Sorgu hata verirse (mesaj yok, ağ) reklam yalnız izin formunun zorunlu
  // olduğu Avrupa'da kapalı kalır; eskiden her hata reklamı herkeste kapatıyordu.
  async consent(A) {
    try {
      let ci = await A.requestConsentInfo();
      if (ci.isConsentFormAvailable && ci.status === 'REQUIRED') ci = await A.showConsentForm() || ci;
      this.privacy = ci.privacyOptionsRequirementStatus === 'REQUIRED';
      if (this.privacy && location.hash === '#rehber') viewGuide();
      return ci.canRequestAds !== false;
    } catch (e) { console.warn('AdMob izin', e); return !formRegion(); }
  },
  // Alt menünün ya da ürün sayfasındaki eylem çubuğunun hemen üstüne yerleşir; yapım adımlarında içeriği örtmez
  async place() {
    const A = plug('AdMob'); if (!A || !this.on || PREMIUM) return;
    const bar = document.querySelector(document.body.classList.contains('project-page') ? '.project-actions' : '.nav');
    const m = bar && getComputedStyle(bar).display !== 'none' ? Math.round(bar.getBoundingClientRect().height) : 0;
    if (m === this.margin) return;
    try {
      if (this.margin !== null) await A.removeBanner();
      const id = testAds() || !TICARI.admob[PLATFORM].banner ? TEST_BANNER[PLATFORM] : TICARI.admob[PLATFORM].banner;
      await A.showBanner({ adId: id, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: m, isTesting: testAds() });
      this.margin = m; document.body.classList.add('has-ad');
    } catch (e) { console.warn('AdMob banner', e); }
  },
  async remove() { const A = plug('AdMob'); if (!A || this.margin === null) return; try { await A.removeBanner(); } catch (e) {} this.margin = null; document.body.classList.remove('has-ad'); }
};
const _pageMode = pageMode;
pageMode = function(mode) { _pageMode(mode); setTimeout(() => Ads.place(), 60); };

/* ---------- yapım kılavuzu kilidi (ödüllü reklam) ----------
   Mağaza uygulamasında, Premium değilse: ilk kılavuz hediye, sonrakiler ürün başına bir kısa reklamla kalıcı açılır.
   Reklam yüklenemez ya da gösterilemezse (çevrimdışı, reklam yok) kılavuz yine açılır; yalnız yarıda kapatılan reklam açmaz.
   Daha önce başlanmış projeler (işaretli adımı olanlar) açık sayılır. Kayıt: SAVE.guide = { gift: ürün kimliği, open: { ürün kimliği: 1 } } */
const Guide = {
  busy: false, msg: '', loading: null,
  get data() { const g = SAVE.guide = SAVE.guide || {}; g.open = g.open || {}; return g; },
  locked() {
    if (!NATIVE || PREMIUM || !CUR || !CUR.prod) return false;
    const id = CUR.prod.id, g = this.data;
    if (g.open[id]) return false;
    if (CUR.prod.models.some((m, i) => (SAVE.steps[id + '.' + i] || []).some(Boolean))) { g.open[id] = 1; persist(); return false; }
    return true;
  },
  hasGift() { return !this.data.gift; },
  unlock(id) { this.data.open[id] = 1; persist(); },
  // Reklam, kilit ekranı açılınca önceden yüklenir; sonuç: true (hazır) ya da false
  load() {
    return this.loading = this.loading || (async () => {
      await BOOT;
      const A = plug('AdMob'), adId = testAds() ? TEST_ODUL[PLATFORM] : TICARI.admob[PLATFORM].odul;
      if (!A || !Ads.on || !adId) return false;
      await A.prepareRewardVideoAd({ adId, isTesting: testAds() });
      return true;
    })().catch(e => { console.warn('AdMob ödüllü', e); return false; });
  },
  // 'izlendi' | 'yarim' | 'yok'. Eklenti, reklam yarıda kapatılınca sözü sonuçlandırmaz; kapanma olayı ayrıca dinlenir
  async watch() {
    const ready = await Promise.race([this.load(), new Promise(r => setTimeout(() => r(false), 12000))]);
    this.loading = null;
    if (!ready) return 'yok';
    const A = plug('AdMob'), subs = [];
    try {
      return await new Promise(async done => {
        subs.push(await A.addListener('onRewardedVideoAdDismissed', () => setTimeout(() => done('yarim'), 600)));
        subs.push(await A.addListener('onRewardedVideoAdFailedToShow', () => done('yok')));
        A.showRewardVideoAd().then(() => done('izlendi'), () => done('yok'));
      });
    } catch (e) { return 'yok'; }
    finally { subs.forEach(s => s && s.remove && s.remove()); }
  },
  async open() {
    if (this.busy || !this.locked()) return;
    const id = CUR.prod.id;
    if (this.hasGift()) { this.data.gift = id; this.unlock(id); this.msg = ''; refresh(); return; }
    this.busy = true; this.msg = 'Reklam hazırlanıyor…'; refresh();
    const res = await this.watch();
    this.busy = false;
    this.msg = res === 'yarim' ? 'Reklam tamamlanmadı, kılavuz kapalı kaldı. Hazır olduğunda yeniden deneyebilirsin.' : '';
    if (res !== 'yarim') this.unlock(id);
    if (CUR && CUR.prod) refresh();
  },
  html() {
    const c = CUR.c, gift = this.hasGift(), warns = c.steps.filter(s => s.warn);
    return `<div class="panel guide-lock"><p class="eyebrow">YAPIM KILAVUZU · ${c.steps.length} ADIM</p>
      <h3>${gift ? 'İlk kılavuzun bizden' : 'Bu kılavuzu aç'}</h3>
      <p>${gift ? 'Bir projenin adım adım kılavuzunu hemen, ücretsiz açabilirsin. Sonraki projelerin kılavuzları kısa bir reklamla ya da Premium ile açılır.' : 'Kısa bir reklam izleyince bu projenin adım adım kılavuzu kalıcı olarak açılır. Kesim listesi, malzeme ve planlar her projede ücretsizdir.'}</p>
      <div class="guide-btns"><button class="btn primary" data-guide="1" ${this.busy ? 'disabled' : ''}>${gift ? 'Ücretsiz aç' : 'Reklam izle ve aç'}</button><button class="btn" data-premium="1" ${this.busy ? 'disabled' : ''}>Premium ile reklamsız</button></div>
      <p class="guide-msg" role="status">${esc(this.msg)}</p></div>
      <section class="sec"><header><h2>Kılavuzda neler var?</h2></header><div class="list">${c.steps.map((s, i) => `<div class="row"><div class="t">${i + 1}. ${esc(s.t)}</div></div>`).join('')}</div></section>
      ${warns.length ? `<section class="sec"><header><h2>Güvenlik uyarıları</h2></header>${warns.map(s => `<div class="note warn"><b>Dikkat</b><span>${esc(s.warn)}</span></div>`).join('')}</section>` : ''}`;
  }
};
const _tYapim = TABS.yapim;
TABS.yapim = function() { return Guide.locked() ? Guide.html() : _tYapim(); };
const _refresh = refresh;
refresh = function() {
  _refresh();
  if (CUR.tab !== 'yapim' || !Guide.locked()) return;
  if (!Guide.hasGift() && !Guide.busy) Guide.load();
  const v = document.getElementById('viewer'), act = document.querySelector('#project-actions .btn.primary');
  if (v) v.innerHTML = iso(CUR.c.parts, { gnum: CUR.c.gnum, aria: CUR.pr.name, studio: true }) + '<span class="viewer-label">SEÇTİĞİN ÖLÇÜLERLE · CANLI ÇİZİM</span>';
  if (act) act.outerHTML = `<button class="btn primary" data-guide="1" ${Guide.busy ? 'disabled' : ''}>${Guide.hasGift() ? 'Ücretsiz aç →' : 'Reklam izle ve aç →'}</button>`;
};
document.addEventListener('click', e => { if (e.target.closest('[data-guide]')) Guide.open(); });

/* ---------- premium ekranı ---------- */
const PERKS = [['Bütün yapım kılavuzları açık', 'Her projenin adımlarını reklam izlemeden gör.'], ['Reklamsız kullanım', 'Hiçbir sayfada reklam görmezsin.'], ['Artan parça takibi', 'Kesimden artanları Atölyem’de sakla, yeni projeler önce onlardan kesilsin.'], ['Parça başına maliyet', 'Her parçanın, fire dahil, sana kaça mal olduğunu gör.'], ['Yeni projelere destek', 'Her hafta eklenen yeni ürünlerin üretimine katkı.']];
function lockCard(title, text) {
  return `<div class="lock-card"><span class="lock-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg></span><div><strong>${esc(title)}</strong><p>${esc(text)}</p></div><button class="btn primary sm" data-premium="1">Premium’u incele</button></div>`;
}
async function openPaywall() {
  let dlg = document.getElementById('paywall');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'paywall'; dlg.className = 'paywall'; document.body.appendChild(dlg); }
  const head = `<button class="pw-close" data-pwclose="1" aria-label="Kapat">×</button><p class="eyebrow">TALAŞ PREMIUM</p><h2>Atölyeni bir üst seviyeye taşı</h2>
    <ul class="pw-perks">${PERKS.map(([t, s]) => `<li><b>${esc(t)}</b><span>${esc(s)}</span></li>`).join('')}</ul>`;
  const foot = `<p class="pw-legal">Abonelik, dönem bitmeden en az 24 saat önce iptal edilmezse aynı ücretle yenilenir; ${PLATFORM === 'ios' ? 'App Store' : 'Google Play'} hesap ayarlarından yönetip iptal edebilirsin. <a href="${TICARI.termsUrl}" target="_blank" rel="noopener">Kullanım koşulları</a> · <a href="${TICARI.privacyUrl}" target="_blank" rel="noopener">Gizlilik</a></p>`;
  const code = PLATFORM === 'android' && !PREMIUM ? '<details class="pw-code"><summary>Kodum var</summary><form data-code="1"><input name="kod" aria-label="Kod" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn sm">Uygula</button></form></details>' : '';
  dlg.innerHTML = head + '<div class="pw-plans"><p class="muted">Yükleniyor…</p></div>' + code + foot;
  if (!dlg.open) dlg.showModal();
  const box = dlg.querySelector('.pw-plans');
  if (PREMIUM) { box.innerHTML = '<p class="pw-ok">Premium açık. Teşekkürler!</p>'; return; }
  if (!NATIVE) { box.innerHTML = '<p class="muted">Premium, Talaş Atölye’nin Google Play ve App Store uygulamasında satın alınır.</p>'; return; }
  try {
    const pk = await Store.packages();
    if (!pk.length) { box.innerHTML = '<p class="muted">Şu an satın alma seçeneği yüklenemedi. İnternet bağlantını kontrol edip yeniden dene.</p>'; return; }
    const name = p => ({ ANNUAL: 'Yıllık', MONTHLY: 'Aylık', LIFETIME: 'Ömür boyu' }[p.packageType] || p.product.title);
    box.innerHTML = pk.map((p, i) => `<button class="pw-plan${p.packageType === 'ANNUAL' ? ' best' : ''}" data-buy="${i}"><span>${esc(name(p))}${p.packageType === 'ANNUAL' ? ' <em>en avantajlı</em>' : ''}</span><b>${esc(p.product.priceString)}</b></button>`).join('') + '<button class="text-link link-center" data-restore="1">Satın alımlarımı geri yükle</button>';
    box._pk = pk;
  } catch (e) { box.innerHTML = '<p class="muted">Satın alma seçenekleri yüklenemedi.</p>'; }
}
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-premium],[data-pwclose],[data-buy],[data-restore]'); if (!t) return;
  if (t.dataset.premium) { e.preventDefault(); openPaywall(); return; }
  const dlg = document.getElementById('paywall');
  if (t.dataset.pwclose) { dlg.close(); return; }
  const box = dlg.querySelector('.pw-plans');
  try {
    t.disabled = true;
    if (t.dataset.buy) await Store.buy(box._pk[+t.dataset.buy]);
    if (t.dataset.restore) await Store.restore();
    if (PREMIUM) box.innerHTML = '<p class="pw-ok">Premium açık. Teşekkürler!</p>';
    else if (t.dataset.restore) box.insertAdjacentHTML('beforeend', '<p class="muted">Geri yüklenecek satın alım bulunamadı.</p>');
  } catch (err) { if (!(err && (err.userCancelled || err.code === '1'))) box.insertAdjacentHTML('beforeend', '<p class="muted">İşlem tamamlanamadı, yeniden dene.</p>'); }
  finally { t.disabled = false; }
});

/* ---------- premium kilitleri ---------- */
const _partCostHTML = partCostHTML;
partCostHTML = function() { return PREMIUM ? _partCostHTML() : lockCard('Parça başına maliyet', 'Her parçanın, fire dahil, kaça mal olduğunu Premium ile gör.'); };
const _leftHTML = leftHTML;
leftHTML = function() { return PREMIUM ? _leftHTML() : `<section class="sec mine-section" id="artanlar"><header><h2>Artan parçalarım</h2></header>${lockCard('Artan parça takibi', 'Kesimden artanları sakla; yeni projelerin önce bunlardan kesilsin, daha az malzeme al.')}</section>`; };
const _keepBtn = keepBtn;
keepBtn = function(k, o) { return PREMIUM ? _keepBtn(k, o) : '<button class="keep" data-premium="1">Artanı sakla · Premium</button>'; };

/* ---------- ortaklık (satın alma) bağlantıları ---------- */
const buyUrl = q => `https://www.amazon.com.tr/s?k=${encodeURIComponent(q)}${TICARI.affiliate.amazonTag ? '&tag=' + encodeURIComponent(TICARI.affiliate.amazonTag) : ''}`;
const buyLink = (q, label) => `<a class="buy-link" href="${buyUrl(q)}" target="_blank" rel="sponsored noopener">${label || 'Satın al'} ↗</a>`;
const _tMalzeme = TABS.malzeme;
TABS.malzeme = function() {
  const items = [...new Set([...stock(CUR.c).map(s => s.M.n), ...(CUR.c.hw || []).filter(Boolean).map(h => h[0])])];
  return _tMalzeme() + `<div class="sec buy-sec"><header><h2>Nereden alınır?</h2><span class="muted">Ortaklık bağlantısı</span></header>
    <div class="list">${items.map(n => `<div class="row"><div class="t">${esc(n)}</div>${buyLink(n.replace(/\s*\(.*?\)/g, ''))}</div>`).join('')}</div>
    <p class="cinfo">Bu bağlantılardan alışveriş yaparsan Talaş Atölye küçük bir komisyon alabilir; fiyat sana değişmez. Kereste ve plakayı yakınındaki keresteciden ya da ebatlama servisinden almak çoğu zaman daha uygundur.</p></div>`;
};
const _toolCard = toolCard;
toolCard = function(id, note) { return _toolCard(id, note).replace('<label class="tool-have">', `${buyLink(TOOLS[id].n, 'Satın al')}<label class="tool-have">`); };

/* ---------- uygulama içi düzenlemeler ---------- */
if (NATIVE) {
  document.documentElement.classList.add('native');
}

/* Atölyem'e premium kartı */
const _viewMine = viewMine;
viewMine = function() {
  _viewMine();
  if (!NATIVE) return;
  const stats = document.querySelector('.mine-stats');
  if (stats) stats.insertAdjacentHTML('afterend', PREMIUM ? '<div class="pw-badge">Premium açık ✓</div>' : `<button class="premium-cta" data-premium="1"><span><strong>Talaş Premium</strong><small>Bütün kılavuzlar açık, reklamsız kullanım, artan parça takibi ve parça başına maliyet</small></span><span class="tile-arrow" aria-hidden="true">→</span></button>`);
};

/* Rehber > Hakkında ve gizlilik: izin formunu görenler tercihini buradan değiştirir ya da geri alır */
const _viewGuideAds = viewGuide;
viewGuide = function() {
  _viewGuideAds();
  const about = document.querySelector('#hakkinda .prose');
  if (about && Ads.privacy && !PREMIUM) about.insertAdjacentHTML('beforeend', '<p><button class="btn" data-adprivacy="1">Reklam izinlerini yönet</button></p>');
};
document.addEventListener('click', async e => {
  if (!e.target.closest('[data-adprivacy]')) return;
  try { await plug('AdMob').showPrivacyOptionsForm(); } catch (err) { console.warn('AdMob izin', err); }
});

const BOOT = Store.init().then(() => Ads.init()).catch(() => {});
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-code]'); if (!f) return;
  e.preventDefault();
  const v = f.kod.value.trim().toUpperCase(), old = f.querySelector('.pw-msg'); if (old) old.remove();
  let hex = '';
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)); hex = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (err) {}
  if (hex && hex === REVIEW_HASH) {
    CODE_OK = true; try { localStorage.setItem('talas_kod', '1'); } catch (err) {}
    setPremium(true);
    const dlg = document.getElementById('paywall'); dlg.querySelector('.pw-plans').innerHTML = '<p class="pw-ok">Premium açık. Teşekkürler!</p>'; f.closest('details').remove();
  } else f.insertAdjacentHTML('beforeend', '<p class="pw-msg muted">Kod geçerli değil.</p>');
});
