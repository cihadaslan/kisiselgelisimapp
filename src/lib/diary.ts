import type { AppData, DiaryEntry } from '../types';
import { logActivity } from './activity';
import { dayKey } from './dates';

/** Her gün değişen yönlendirici sorular (yılın gününe göre sırayla). */
export const PROMPTS: string[] = [
  'Bugün seni gülümseten küçük bir an neydi?',
  'Şu an hayatında en çok neye minnettarsın?',
  'Bugün kendine hangi nazik sözü söylemek istersin?',
  'Bir yıl sonra kendini nerede görmek istiyorsun? Bir gününü anlat.',
  'Son zamanlarda seni en çok ne yordu? Ondan ne öğrendin?',
  'Bugün attığın ve gurur duyduğun bir adım ne oldu?',
  'Seni gerçekten mutlu eden üç şeyi yaz. Bugün bunlardan birine nasıl yer açabilirsin?',
  'Hangi düşünceyi bırakmaya hazırsın?',
  'Hayatındaki hangi insana teşekkür etmek istersin? Neden?',
  'Kendinde en sevdiğin özellik ne? Bugün onu nasıl kullandın?',
  'Korkun olmasaydı bugün ne yapardın?',
  'Bugün bedenin sana ne söylüyor? Neye ihtiyacı var?',
  'Çocukken hayalin neydi? O hayalin bugün sende yaşayan parçası ne?',
  'Seni zorlayan bir durumu bir arkadaşın yaşasaydı ona ne söylerdin?',
  'Bu hafta kendine verdiğin bir sözü tuttun mu? Nasıl hissettirdi?',
  'Bolluğu hayatının hangi alanında hissediyorsun?',
  'Bugün neye “hayır” dedin ya da demek isterdin?',
  'En son ne zaman zamanın nasıl geçtiğini unuttun? Ne yapıyordun?',
  'Şu an zihnini en çok meşgul eden şey ne? Kontrolünde olan kısmı ne?',
  'Kendini en güçlü hissettiğin anı hatırla ve yaz.',
  'Bugün öğrendiğin yeni bir şey ne?',
  'Hangi alışkanlığın seni hedefine yaklaştırıyor?',
  'Kendine bir mektup yaz: “Sevgili ben, bugün…”',
  'Bugün kimin hayatına küçük de olsa dokundun?',
  'Hangi konuda kendine fazla yükleniyorsun? Biraz yumuşasan ne değişir?',
  'Bugünün en sakin anı hangisiydi?',
  'Hayatında neyi daha az, neyi daha çok istiyorsun?',
  'Başarı senin için ne demek? Kendi tanımını yaz.',
  'Son zamanlarda içinden geçen ama söylemediğin bir şey var mı?',
  'Bugün seni ilhamlandıran bir söz, kişi ya da an neydi?',
  'Geçen yılın sana öğrettiği en önemli ders ne?',
  'Rahatlamak için sana en iyi gelen üç şey ne?',
  'Bugün kendin için yaptığın bir iyilik neydi?',
  'Hangi inancın seni kısıtlıyor olabilir? Yerine hangisini koyardın?',
  'Gelecekteki sen, bugünkü sana ne tavsiye ederdi?',
  'Evinde ya da çevrende seni mutlu eden bir köşeyi anlat.',
  'Bugün hangi duyguyu en çok hissettin? Ona bir isim ver.',
  'Seni sen yapan değerler neler? En önemli üçünü yaz.',
  'Son zamanlarda kimden bir şey öğrendin?',
  'Bu ay mutlaka yapmak istediğin tek şey ne?',
  'Bugün mükemmel olmasa da yeterince iyi olan şey neydi?',
  'Hayatına davet etmek istediğin bir duyguyu tarif et.',
  'Kendini en çok hangi ortamda özgür hissediyorsun?',
  'Bugün neyi erteledin? İlk küçük adımı ne olabilir?',
  'Seni kıskandıran bir şey var mı? Bu sana aslında ne istediğini söylüyor?',
  'Sevdiğin bir anıyı tüm ayrıntılarıyla anlat.',
  'Bugün bedenine nasıl teşekkür edebilirsin?',
  'Bir hayalinin gerçekleştiği günü şimdiki zamanla yaz: “Bugün…”',
  'Seni tüketen ilişkiler ve seni besleyen ilişkiler hangileri?',
  'Bugün daha az düşünüp daha çok hissetseydin ne değişirdi?',
  'Kendini affetmen gereken bir şey var mı?',
  'Bugün dünyaya hangi enerjiyi yaydın?',
  'Hangi küçük ritüel gününü güzelleştiriyor?',
  'Bu hafta kutlamak istediğin bir şey ne?',
  'Seni en çok ne motive ediyor? Neden?',
  'Bir sorunu fırsata çevirdiğin bir zamanı hatırla.',
  'Yarın için tek bir niyet yaz ve nedenini açıkla.',
  'Hangi konuda kendine daha çok güvenmeye başladın?',
  'Bugün sessizliğe ne kadar yer açtın?',
  'Bu ay seni büyüten en önemli an neydi?',
];

/** Yılın gününe göre günün sorusu (her gün farklı). */
export function promptFor(now = new Date()): string {
  const start = new Date(now.getFullYear(), 0, 0);
  const doy = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - start.getTime()) / 86_400_000);
  return PROMPTS[(doy + now.getFullYear()) % PROMPTS.length];
}

export function diaryFor(data: AppData, key: string): DiaryEntry | undefined {
  return data.diary.find((e) => e.date === key);
}

/** Bugünün günlüğünü kaydeder (boşsa siler). İlk kayıt seri sayacına eklenir. */
export function saveDiary(data: AppData, text: string, prompt: string, now = new Date()): AppData {
  const date = dayKey(now);
  const rest = data.diary.filter((e) => e.date !== date);
  const t = text.trim();
  if (!t) return { ...data, diary: rest };
  const had = rest.length !== data.diary.length;
  const next = { ...data, diary: [{ date, prompt, text: t, at: now.toISOString() }, ...rest].sort((a, b) => b.date.localeCompare(a.date)) };
  return had ? next : logActivity(next, 'gunluk', now);
}

export function removeDiary(data: AppData, date: string): AppData {
  return { ...data, diary: data.diary.filter((e) => e.date !== date) };
}

/** Günlükte arama (büyük/küçük harf duyarsız). */
export function searchDiary(entries: DiaryEntry[], q: string): DiaryEntry[] {
  const s = q.trim().toLocaleLowerCase('tr');
  if (!s) return entries;
  return entries.filter((e) => e.text.toLocaleLowerCase('tr').includes(s) || e.prompt.toLocaleLowerCase('tr').includes(s));
}
