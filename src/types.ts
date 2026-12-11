export type Category = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  keywords: string[];
  /** Kullanıcı kategoriyi kapatırsa rastgele seçimde kullanılmaz. */
  enabled: boolean;
  /** Uygulamayla gelen (varsayılan) kategori mi? */
  builtIn: boolean;
};

type BaseItem = {
  id: string;
  categoryId: string;
  /** Kullanıcının uygulama içinden eklediği içerik mi? */
  userAdded?: boolean;
};

export type QuoteItem = BaseItem & { type: 'quote'; text: string; author?: string };
export type TextItem = BaseItem & { type: 'text'; title: string; body: string };
export type ImageItem = BaseItem & {
  type: 'image';
  text: string;
  /** Görsel için sabit tohum (aynı tohum = aynı görsel). */
  imageSeed: string;
  /** Kendi görsel adresiniz (isteğe bağlı). Verilirse imageSeed yerine kullanılır. */
  imageUrl?: string;
};
export type YouTubeItem = BaseItem & {
  type: 'youtube';
  videoId: string;
  title: string;
  speaker?: string;
  /** true ise "kısa video" olarak etiketlenir. */
  short?: boolean;
};
/** İnternetten anahtar kelimeyle keşif kartı (içerik olmasa da her kategori için üretilir). */
export type DiscoverItem = BaseItem & { type: 'discover'; keyword: string; imageSeed: string };

export type ContentItem = QuoteItem | TextItem | ImageItem | YouTubeItem | DiscoverItem;

export type AppData = {
  schemaVersion: 1;
  categories: Category[];
  userItems: ContentItem[];
  /** Kullanıcının sildiği varsayılan kategoriler (güncellemede geri gelmesin diye). */
  deletedBuiltInIds: string[];
  /** Hatırlatıcı bildirim ayarları. */
  reminders: ReminderSettings;
  /** Favori içerik kimlikleri (en yeni başta). */
  favorites: string[];
  /** Günün niyetleri (tarih başına bir tane). */
  intentions: Intention[];
  /** Kanıt defteri: gerçekleşen güzel şeyler. */
  evidence: Evidence[];
  /** Frekans kontrolü geçmişi. */
  moods: MoodEntry[];
  /** Hayal panosu. */
  dreams: Dream[];
  /** 21 günlük yolculuklar: kategori kimliği → ilerleme. */
  journeys: Record<string, JourneyProgress>;
  /** Google E-Tablolar'dan indirilen içerik (son başarılı indirme). */
  remote?: { fetchedAt: string; items: ContentItem[]; categories: Omit<Category, 'enabled' | 'builtIn'>[] };
  /** Gün başına yapılan etkinlikler (seri sayacı ve haftalık özet için). */
  activity: Record<string, DayActivity>;
  /** Şükran listeleri (akşam rutini). */
  gratitude: Gratitude[];
  /** Sabah/akşam rutini, haftalık özet ve güncelleme ayarları. */
  settings: AppSettings;
  /** Mini seriler: seri kimliği → ilerleme. */
  series: Record<string, SeriesProgress>;
  /** İlk açılıştaki sorulara göre kişisel tercihler. Yoksa sorular gösterilir. */
  profile?: Profile;
};

export type SeriesProgress = { done: number[]; lastDay?: string };

export type ContentPref = 'yazi' | 'gorsel' | 'video';
export type Profile = {
  /** Öne çıkarılacak kategoriler. */
  focus: string[];
  /** Tercih edilen içerik türleri (boşsa hepsi eşit). */
  types: ContentPref[];
  /** Kullanıcı soruları atladıysa true. */
  skipped?: boolean;
  at: string;
};

export type ActivityKind = 'ilham' | 'nefes' | 'niyet' | 'kanit' | 'sukran' | 'frekans' | 'sabah' | 'aksam' | 'dinle' | 'uyku' | 'seri';
export type DayActivity = Partial<Record<ActivityKind, number>>;

export type Gratitude = { date: string; items: string[] };

export type AppSettings = {
  /** Sabah ve akşam rutini hatırlatıcıları. */
  routineReminders: boolean;
  /** Hangi rutinler hatırlatılsın (varsayılan ikisi). */
  routineWhich?: 'sabah' | 'aksam' | 'ikisi';
  morningTime: string;
  eveningTime: string;
  /** Pazar akşamı haftalık özet bildirimi. */
  weeklySummary: boolean;
  /** Görünüm: yazı boyutu çarpanı (1, 1.15, 1.3). */
  fontScale?: number;
  /** Görünüm: açık, koyu ya da telefona göre. */
  theme?: 'acik' | 'koyu' | 'sistem';
  /** Kullanıcının "şimdilik geç" dediği sürüm. */
  skippedVersion?: string;
};

export type JourneyProgress = { start: string; done: number[] };

export type MoodEntry = { at: string; level: number };
export type Dream = { id: string; text: string; imageUri?: string; createdAt: string };

export type Intention = { date: string; text: string; done: boolean };
export type Evidence = { id: string; at: string; text: string };

export type ReminderSettings = {
  enabled: boolean;
  /** Her gün bu saatlerde ("HH:MM"). */
  times: string[];
  /** 0 = kapalı; aksi halde aralık penceresi içinde her N saatte bir. */
  intervalHours: number;
  /** Aralıklı bildirimlerin gönderileceği saat penceresi ("HH:MM"). */
  windowStart: string;
  windowEnd: string;
};
