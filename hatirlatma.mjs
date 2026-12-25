// OmniPDR çalışma hatırlatmalarını gönderir. omnipdr-paylasim deposundaki iş akışı bu dosyayı indirip çalıştırır.
// a/ klasöründeki abonelikleri okur; Türkiye saatiyle hafta içi 18-22, hafta sonu 12-22 arasında çift saatlerde bildirim yollar.
import fs from 'node:fs';
import wp from 'web-push';
const D = process.env.DEPO + '/a';
if (!fs.existsSync(D)) { console.log('abone yok'); process.exit(0); }
const t = new Date(Date.now() + 3 * 3600e3 + 600e3), s = t.getUTCHours(), g = t.getUTCDay(), hs = g === 0 || g === 6;
if (process.env.ELLE !== 'true' && !(s % 2 === 0 && s <= 22 && s >= (hs ? 12 : 18))) { console.log('saat disi'); process.exit(0); }
wp.setVapidDetails('https://johanesus12.github.io/omnipdr/', 'BNhBWQrZUkVFa71SuGxdDr0rKnGB0ktPfkN_5G4BpbJvqDjnaBxL3NbGaLmmVSghZYbBqX_MQxgu-MFW_Fo8MXU', process.env.VAPID_OZEL);
const B = ['Çalışma zamanı', 'Sıradaki ders', 'Program seni bekliyor', 'Bugünün payı'];
const M = ['Programdaki sıradaki dersi aç. İlk 25 dakika en zoru, gerisi gelir.', 'Telefonu başka odaya bırak, tek bir dersi bitir, tikle.', 'Bugün tiklediğin her ders haftalık yüzdeni yükseltir. Sıradaki hangisi?', '20 soru çöz, 5 dakika mola ver. Küçük başla.', 'Dün yaptığını bugün de yaparsan serin uzar.', 'Yanlış defterine bugün iki soru ekle. Tekrar günü geldiğinde işine yarayacak.', 'Şimdi masaya oturursan iki saat sonra bugünü bitirmiş olursun.', 'Zor gelen dersi öne al. Kafan dinçken daha kısa sürer.', 'Bir paragraf testi 20 dakika sürer. Şimdi başlarsan çayın soğumadan biter.', 'Koçun haftalık kontrolde tiklere bakacak. Bugününü boş bırakma.', 'Hazır hissetmeyi bekleme. Kitabı aç, ilk soruyu çöz.', 'Bugün az da olsa çalış. Hiç ile bir ders arasındaki fark büyüktür.'];
const GECE = ['Günü kapatmadan yaptığın dersleri tikle, yarının programına bir bak.', 'Bugün bitti sayılır. Tiklerini at, sonra dinlen.', 'Yarın ilk hangi dersle başlayacağına şimdi karar ver, sabah daha kolay olur.'];
const OGLE = ['Hafta sonu deneme günü. Süreyi başlat, telefonu kapat.', 'Günün en uzun çalışma aralığı şimdi. Büyük dersi bu saate koy.', 'Hafta içi kalan dersleri bugün kapatabilirsin. Programı aç.'];
const L = s >= 22 ? GECE : hs && s <= 13 ? OGLE : M, n = Math.floor(Date.now() / 7200e3);
let i = 0, ok = 0;
for (const f of fs.readdirSync(D)) {
  if (!f.endsWith('.json')) continue;
  let a;
  try { a = JSON.parse(fs.readFileSync(D + '/' + f, 'utf8')); } catch { continue; }
  if (!a || typeof a.uc !== 'string' || !a.uc.startsWith('https://') || !a.anahtar) continue;
  i++;
  let b = B[(n + i) % B.length];
  const ad = String(a.ad || '').replace(/[^\p{L} ]/gu, '').slice(0, 20);
  if (ad) b = ad + ', ' + b[0].toLocaleLowerCase('tr') + b.slice(1);
  try { await wp.sendNotification({ endpoint: a.uc, keys: a.anahtar }, JSON.stringify({ baslik: b, govde: L[(n + i) % L.length] }), { TTL: 5400 }); ok++; }
  catch (e) { if (e.statusCode === 404 || e.statusCode === 410) fs.unlinkSync(D + '/' + f); else console.log('hata', e.statusCode || e.message); }
}
console.log('gonderilen', ok);
