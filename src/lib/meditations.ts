/** Sesli kısa meditasyonlar: her adım okunur, ardından `pause` saniye sessizlik. */
export type Meditation = { id: string; emoji: string; title: string; minutes: number; desc: string; steps: { text: string; pause: number }[] };

const s = (text: string, pause = 4) => ({ text, pause });

export const MEDITATIONS: Meditation[] = [
  {
    id: 'an',
    emoji: '🌿',
    title: 'Şimdiye dön',
    minutes: 3,
    desc: 'Dağınık zihni toparlayan kısa bir farkındalık molası.',
    steps: [
      s('Rahat bir pozisyon al. İstersen gözlerini kapat.', 5),
      s('Burnundan derin bir nefes al... ve ağzından yavaşça bırak.', 6),
      s('Bir kez daha. Nefes alırken omuzlarının yükseldiğini, verirken gevşediğini hisset.', 8),
      s('Şimdi dikkatini ayaklarına getir. Yere temas eden noktaları fark et.', 8),
      s('Ellerini fark et. Sıcak mı, serin mi? Sadece gözlemle.', 8),
      s('Etrafındaki sesleri dinle. Uzaktaki sesleri... ve yakındakileri.', 10),
      s('Zihnin başka yerlere gidebilir. Bu çok doğal. Fark ettiğinde nazikçe nefesine dön.', 12),
      s('Şu an, burada, nefes alıyorsun. Bundan başka yapman gereken hiçbir şey yok.', 12),
      s('Bir sonraki nefeste kendine içinden şunu söyle: Şu an buradayım ve bu yeterli.', 10),
      s('Yavaşça parmaklarını oynat. Hazır olduğunda gözlerini aç. Güzel bir moladı.', 2),
    ],
  },
  {
    id: 'oz-deger',
    emoji: '💎',
    title: 'Öz değer meditasyonu',
    minutes: 4,
    desc: 'Kendine şefkatle bakmak ve değerini hatırlamak için.',
    steps: [
      s('Rahatça otur ve bir elini kalbinin üzerine koy.', 5),
      s('Derin bir nefes al... ve bırak. Elinin altındaki sıcaklığı hisset.', 7),
      s('Bu kalp, sen doğduğundan beri hiç durmadan senin için çalışıyor. Sen hiçbir şey kanıtlamadan önce de değerliydin.', 10),
      s('Kendine içinden söyle: Olduğum halimle değerliyim.', 8),
      s('Bugüne kadar aştığın zorlukları düşün. Her birinden geçip buraya geldin.', 10),
      s('Kendine içinden söyle: Gücümün farkındayım.', 8),
      s('Bir hatanı hatırlarsan, ona bir arkadaşına bakar gibi şefkatle bak. Hepimiz öğreniyoruz.', 10),
      s('Kendine içinden söyle: Kendime nazik davranmayı seçiyorum.', 8),
      s('Nefes alırken sevgiyi içine çek. Verirken yargıyı bırak.', 10),
      s('Bir kez daha: Olduğum halimle değerliyim. Gücümün farkındayım. Kendime nazik davranıyorum.', 8),
      s('Elini kalbinde biraz daha tut. Hazır olduğunda gözlerini aç.', 2),
    ],
  },
  {
    id: 'bolluk',
    emoji: '🌊',
    title: 'Bolluk ve şükran',
    minutes: 4,
    desc: 'Eksik olana değil, var olana odaklanmak için.',
    steps: [
      s('Gözlerini kapat ve nefesinin doğal ritmini fark et.', 6),
      s('Şu an aldığın bu nefes bile bir armağan. Hava bol, her an yeniden geliyor.', 8),
      s('Hayatında şükran duyduğun bir insanı düşün. Yüzünü gözünün önüne getir.', 10),
      s('Ona içinden teşekkür et. Bu sıcaklığın göğsünde yayıldığını hisset.', 10),
      s('Şimdi bugün yaşadığın küçük bir güzelliği hatırla. Bir tat, bir söz, bir manzara.', 10),
      s('Kendine içinden söyle: Hayatım güzelliklerle dolu ve ben onları fark ediyorum.', 8),
      s('İstediğin bir şeyi düşün. Onun zaten hayatında olduğunu hayal et. Nasıl hissettiriyor?', 14),
      s('Bu hissi bedeninde biraz daha tut. Bolluk önce içeride başlar.', 10),
      s('Kendine içinden söyle: Bolluğa açığım, aldıkça paylaşıyorum.', 8),
      s('Derin bir nefes al... ve bırak. Hazır olduğunda gözlerini aç.', 2),
    ],
  },
  {
    id: 'kaygi',
    emoji: '🕊️',
    title: 'Kaygıyı yumuşat',
    minutes: 3,
    desc: 'Endişeli anlarda bedeni ve zihni sakinleştirir.',
    steps: [
      s('Şu an endişeli hissediyorsan, bu çok insani. Birlikte biraz yavaşlayalım.', 5),
      s('Dört sayarak nefes al... bir, iki, üç, dört.', 2),
      s('Altı sayarak bırak... bir, iki, üç, dört, beş, altı.', 4),
      s('Tekrar. Dört sayarak al... ve altı sayarak yavaşça bırak.', 10),
      s('Etrafında gördüğün beş şeyi içinden say.', 12),
      s('Dokunabildiğin dört şeyi fark et.', 10),
      s('Duyabildiğin üç sesi dinle.', 10),
      s('Endişen bir bulut gibi. Gökyüzü ise sensin. Bulutlar gelir ve geçer.', 10),
      s('Kendine içinden söyle: Şu an güvendeyim. Sadece bir sonraki adımı bilmem yeter.', 8),
      s('Bir derin nefes daha. Omuzlarını bırak. Hazır olduğunda gözlerini aç.', 2),
    ],
  },
];

/** Uyku modu başında okunan rehber. */
export const SLEEP_GUIDE: { text: string; pause: number }[] = [
  s('Uyku zamanı. Telefonu yanına bırak ve rahatça uzan.', 5),
  s('Gözlerini kapat. Bugün yaptığın her şey için kendine teşekkür et.', 6),
  s('Alnını gevşet... çeneni gevşet... omuzlarını yatağa bırak.', 8),
  s('Kollarının ve bacaklarının ağırlaştığını hisset.', 8),
  s('Birazdan yumuşak bir nefes sesi başlayacak. Ona eşlik etmeye çalışma; sadece dinle.', 6),
  s('Her nefes verişinde biraz daha derine, biraz daha huzura bırak kendini. İyi uykular.', 2),
];
