/**
 * Duygu basamakları: alttan üste doğru. Amaç bir anda en üste sıçramak değil,
 * bulunduğun yerden bir basamak yukarı çıkmaktır.
 */
export type Level = {
  level: number;
  emoji: string;
  name: string;
  /** Bu duygudayken bir üst basamağa taşıyan düşünce. */
  reframe: string;
  /** Şimdi yapılabilecek küçük adım. */
  action: string;
  /** Destek için önerilen kategori. */
  categoryId: string;
};

export const LEVELS: Level[] = [
  { level: 1, emoji: '😔', name: 'Çaresizlik, keder', categoryId: 'oz-sevgi',
    reframe: 'Şu an zor bir yerdeyim ve bunu hissetmem çok insani. Bu his kalıcı değil; geçecek.',
    action: 'Elini kalbine koy ve üç yavaş nefes al. Kendine “Buradayım, seninleyim” de.' },
  { level: 2, emoji: '😨', name: 'Korku, endişe', categoryId: 'oz-guven',
    reframe: 'Korkum beni korumaya çalışıyor. Her şeyi bilmek zorunda değilim; sadece bir sonraki adımı bilmem yeter.',
    action: 'Seni endişelendiren şeyi bir cümleyle yaz. Altına “Şu an kontrolümde olan tek şey: …” diye ekle.' },
  { level: 3, emoji: '😠', name: 'Öfke, kırgınlık', categoryId: 'oz-deger',
    reframe: 'Öfkem, bir sınırımın önemli olduğunu söylüyor. Değerimi korumayı seçebilirim.',
    action: 'Hızlı bir yürüyüş yap ya da 30 saniye ellerini sık-bırak. Enerjiyi bedeninden çıkar.' },
  { level: 4, emoji: '😩', name: 'Hayal kırıklığı, bunalmışlık', categoryId: 'varolus-secimi',
    reframe: 'Bir şeyler istediğim gibi gitmedi; ama hikâyemin kalemi hâlâ bende.',
    action: 'Yapılacaklar listenden sadece birini seç ve 10 dakika ona odaklan.' },
  { level: 5, emoji: '😕', name: 'Şüphe, kararsızlık', categoryId: 'oz-guven',
    reframe: 'Emin olmamak, öğrenmeye açık olmak demek. Mükemmel kararı değil, iyi bir ilk adımı arıyorum.',
    action: 'Daha önce zorlukla başa çıktığın bir anı hatırla ve onu sana neyin yardım ettiğini yaz.' },
  { level: 6, emoji: '😐', name: 'Sıkılmışlık, durgunluk', categoryId: 'rezonans-kanunu',
    reframe: 'Durgunluk, yeni bir şeye yer açıyor olabilir. Küçük bir merak kıvılcımı yeter.',
    action: 'Bugün daha önce hiç yapmadığın küçük bir şey dene: yeni bir yol, yeni bir şarkı, yeni bir tat.' },
  { level: 7, emoji: '🙂', name: 'Sakinlik, kabul', categoryId: 'bereket-bilinci',
    reframe: 'Şu an iyiyim. Bu sakinlik, güzel şeylerin filizlendiği toprak.',
    action: 'Şu an etrafında minnettar olabileceğin üç şeyi say.' },
  { level: 8, emoji: '😊', name: 'Umut, iyimserlik', categoryId: 'cekim-yasasi',
    reframe: 'İyi şeylerin mümkün olduğunu hissediyorum. Dikkatimi istediğim hayata veriyorum.',
    action: 'İstediğin bir şeyi zaten gerçekleşmiş gibi bir cümleyle yaz ve 30 saniye hayal et.' },
  { level: 9, emoji: '🤩', name: 'Coşku, şükran, sevgi', categoryId: 'bolluk-bilinci',
    reframe: 'Bu güzel his benim doğal hâlim. Paylaştıkça çoğalır.',
    action: 'Bu enerjiyi birine aktar: Sevdiğin birine içten bir mesaj gönder.' },
];

/** Seçilen basamağın bir üstü (en üstteyse kendisi). */
export function nextLevel(level: number): Level {
  return LEVELS.find((l) => l.level === Math.min(level + 1, LEVELS.length)) ?? LEVELS[LEVELS.length - 1];
}

export function levelOf(level: number): Level | undefined {
  return LEVELS.find((l) => l.level === level);
}
