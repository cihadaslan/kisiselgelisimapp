import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Linking, Modal, View, useColorScheme } from 'react-native';
import { applyAppearance } from './src/components/Sheet';
import { AppearanceScreen } from './src/screens/AppearanceScreen';
import { SeriesScreen } from './src/screens/SeriesScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { toggleFavorite } from './src/lib/journal';
import { onNotificationTap, rescheduleReminders } from './src/lib/notifications';
import { useAppData } from './src/lib/useAppData';
import { refreshWidget } from './src/widget/updateWidget';
import { Image } from 'expo-image';
import { applyRemote, fetchRemote, imageUrlsToCache, needsRefresh } from './src/lib/remote';
import { BackupScreen } from './src/screens/BackupScreen';
import { BreathScreen } from './src/screens/BreathScreen';
import { DreamsScreen } from './src/screens/DreamsScreen';
import { FrequencyScreen } from './src/screens/FrequencyScreen';
import { CategoriesScreen } from './src/screens/CategoriesScreen';
import { EvidenceScreen } from './src/screens/EvidenceScreen';
import { FavoritesScreen } from './src/screens/FavoritesScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { IntentionScreen } from './src/screens/IntentionScreen';
import { JourneysScreen } from './src/screens/JourneysScreen';
import { MenuScreen, type SheetName } from './src/screens/MenuScreen';
import { RemindersScreen } from './src/screens/RemindersScreen';
import { RoutineScreen } from './src/screens/RoutineScreen';
import { StatsScreen } from './src/screens/StatsScreen';
import { UpdateScreen } from './src/screens/UpdateScreen';
import { logActivity } from './src/lib/activity';
import { pickRandom } from './src/lib/random';
import { baseItems } from './src/lib/remote';
import { speak } from './src/lib/speech';
import { ListenScreen } from './src/screens/ListenScreen';
import { MoodScreen } from './src/screens/MoodScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { SleepScreen } from './src/screens/SleepScreen';
import { CHECK_EVERY_MS, type UpdateInfo } from './src/lib/updateCheck';
import { checkForUpdate } from './src/lib/updater';
import { routeFromUrl } from './src/lib/deeplink';
import { shouldRelock } from './src/lib/lock';
import { recordUsage, smartMinutes } from './src/lib/smart';
import { dayKey } from './src/lib/dates';
import { AffirmationsScreen } from './src/screens/AffirmationsScreen';
import { DiaryScreen } from './src/screens/DiaryScreen';
import { HabitsScreen } from './src/screens/HabitsScreen';
import { LockScreen } from './src/screens/LockScreen';
import { ProgramsScreen } from './src/screens/ProgramsScreen';
import { ReportScreen } from './src/screens/ReportScreen';
import { SecurityScreen } from './src/screens/SecurityScreen';
import { ShareCardScreen, type CardRequest } from './src/screens/ShareCardScreen';

export default function App() {
  const { data, update, reset } = useAppData();
  const scheme = useColorScheme();
  const themePref = data?.settings.theme ?? 'acik';
  const dark = themePref === 'koyu' || (themePref === 'sistem' && scheme === 'dark');
  // Koyu tema ve yazı boyutu: ortak stiller yerinde güncellenir, ekranlar yeniden çizilir.
  applyAppearance(dark, data?.settings.fontScale ?? 1);
  const appearanceKey = `${dark}-${data?.settings.fontScale ?? 1}`;
  const [sheet, setSheet] = useState<SheetName | null>(null);
  const [openRequest, setOpenRequest] = useState<{ itemId: string; at: number } | null>(null);
  const dataRef = useRef(data);
  dataRef.current = data;

  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  // Söz kartı: hangi metin, kapatınca hangi sayfaya dönülecek.
  const [card, setCard] = useState<{ req: CardRequest; back: SheetName | null } | null>(null);
  const openCard = (req: CardRequest, back: SheetName | null) => {
    setCard({ req, back });
    setSheet('kart');
  };
  // Uygulama kilidi: açılışta ve 30 sn'den uzun arka planda kaldıktan sonra.
  const [locked, setLocked] = useState(false);
  const backgroundAt = useRef<number | null>(null);
  const lastUsage = useRef<Date | undefined>(undefined);
  const noteUsage = () => {
    const now = new Date();
    update((d) => recordUsage(d, now, lastUsage.current));
    lastUsage.current = now;
  };
  const lastUpdateCheck = useRef(0);

  const openItem = (itemId: string) => {
    setSheet(null);
    setOpenRequest({ itemId, at: Date.now() });
  };

  // Bildirime dokunulunca o içeriği ya da bölümü (rutin, haftalık özet) göster.
  useEffect(
    () =>
      onNotificationTap(({ itemId, open }) => {
        if (open === 'sabah' || open === 'aksam' || open === 'ozet') setSheet(open);
        else if (itemId) openItem(itemId);
      }),
    [],
  );

  // Widget düğmeleri (ilham://hizli-nefes gibi) ilgili bölümü açar.
  useEffect(() => {
    const go = (url: string | null | undefined) => {
      const r = routeFromUrl(url);
      if (r) setSheet(r as SheetName);
    };
    Linking.getInitialURL().then(go).catch(() => undefined);
    const sub = Linking.addEventListener('url', (e) => go(e.url));
    return () => sub.remove();
  }, []);

  // GitHub'da yeni sürüm var mı? (açılışta ve öne gelince, en fazla 6 saatte bir)
  const checkUpdate = () => {
    if (Date.now() - lastUpdateCheck.current < CHECK_EVERY_MS) return;
    lastUpdateCheck.current = Date.now();
    checkForUpdate().then((i) => i && setUpdateInfo(i));
  };
  const visibleUpdate = updateInfo && data?.settings.skippedVersion !== updateInfo.version ? updateInfo : null;

  // Ayarlar ya da içerikler değişince hatırlatıcıları yeniden planla (kısa gecikmeyle).
  const planKey = data
    ? JSON.stringify([
        data.reminders,
        data.categories.map((c) => [c.id, c.enabled, c.name, c.emoji]),
        data.userItems.length,
        data.remote?.fetchedAt,
        data.settings.smartReminder,
        smartMinutes(data.usage).minutes,
        // Bugün bir şey yapılınca bugünkü akıllı hatırlatıcı iptal edilsin.
        !!data.activity[dayKey()],
      ])
    : '';
  useEffect(() => {
    if (!data) return;
    const t = setTimeout(() => {
      rescheduleReminders(data).catch(() => undefined);
      refreshWidget(data);
    }, 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planKey]);

  // İçerik tablosunu (Google E-Tablolar) arka planda indir; internet yoksa son veriyle devam et.
  const syncing = useRef(false);
  const syncRemote = () => {
    const d = dataRef.current;
    if (!d || syncing.current || !needsRefresh(d)) return;
    syncing.current = true;
    fetchRemote()
      .then((remote) => {
        if (remote) {
          update((prev) => applyRemote(prev, remote));
          // Görselleri arka planda diske al: internet yokken de olumlamalar görselleriyle açılır.
          Image.prefetch(imageUrlsToCache(remote.items), 'disk').catch(() => undefined);
        }
      })
      .finally(() => {
        syncing.current = false;
      });
  };
  const loaded = data !== null;
  useEffect(() => {
    if (loaded) {
      if (dataRef.current?.settings.lock?.enabled) setLocked(true);
      noteUsage();
      syncRemote();
      checkUpdate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // Uygulama öne geldiğinde planı ileriye doğru tazele ve içerikleri güncelle.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background') backgroundAt.current = Date.now();
      if (s !== 'active' || !dataRef.current) return;
      if (dataRef.current.settings.lock?.enabled && shouldRelock(backgroundAt.current, Date.now())) setLocked(true);
      backgroundAt.current = null;
      noteUsage();
      rescheduleReminders(dataRef.current).catch(() => undefined);
      syncRemote();
      checkUpdate();
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = () => setSheet(null);
  const back = () => setSheet('menu');
  const logBreath = () => update((d) => logActivity(d, 'nefes'));
  const logMood = (level: number) =>
    update((d) => logActivity({ ...d, moods: [{ at: new Date().toISOString(), level }, ...d.moods].slice(0, 400) }, 'frekans'));
  const suggestFrom = (categoryId: string) => {
    if (!data) return;
    const p = pickRandom({ categories: data.categories, builtInItems: baseItems(data), userItems: data.userItems, focusId: categoryId });
    if (p) openItem(p.item.id);
  };

  const renderSheet = () => {
    if (!data) return null;
    switch (sheet) {
      case 'categories':
        return <CategoriesScreen data={data} update={update} reset={reset} onClose={close} />;
      case 'reminders':
        return <RemindersScreen data={data} update={update} onClose={close} />;
      case 'favorites':
        return (
          <FavoritesScreen
            data={data}
            update={update}
            onClose={close}
            onBack={back}
            onOpen={openItem}
            onShareCard={(req) => openCard(req, 'favorites')}
            onAffirmations={() => setSheet('olumlamalar')}
          />
        );
      case 'olumlamalar':
        return (
          <AffirmationsScreen
            data={data}
            update={update}
            onClose={close}
            onBack={back}
            onListened={() => update((d) => logActivity(d, 'dinle'))}
            onShareCard={(text) => openCard({ text, label: 'Olumlamam' }, 'olumlamalar')}
          />
        );
      case 'kart':
        return card ? <ShareCardScreen card={card.req} onClose={close} onBack={() => setSheet(card.back ?? null)} /> : null;
      case 'hedefler':
        return <HabitsScreen data={data} update={update} onClose={close} onBack={back} />;
      case 'gunluk':
        return <DiaryScreen data={data} update={update} onClose={close} onBack={back} />;
      case 'karne':
        return <ReportScreen data={data} onClose={close} onBack={back} />;
      case 'programlar':
        return <ProgramsScreen data={data} update={update} onClose={close} onBack={back} />;
      case 'kilit':
        return <SecurityScreen data={data} update={update} onClose={close} onBack={back} />;
      case 'quickbreath':
        return <BreathScreen onClose={close} onBack={back} initial="sakin" autoStart={!locked} onComplete={logBreath} />;
      case 'intention':
        return <IntentionScreen data={data} update={update} onClose={close} onBack={back} />;
      case 'evidence':
        return <EvidenceScreen data={data} update={update} onClose={close} onBack={back} />;
      case 'backup':
        return <BackupScreen data={data} update={update} onClose={close} onBack={back} />;
      case 'breath':
        return <BreathScreen onClose={close} onBack={back} onComplete={logBreath} />;
      case 'belly':
        return <BreathScreen onClose={close} onBack={back} initial="karin" onComplete={logBreath} />;
      case 'sabah':
      case 'aksam':
        return <RoutineScreen key={sheet} kind={sheet} data={data} update={update} onClose={close} onBack={back} speak={(t) => speak(t)} />;
      case 'dinle':
        return <ListenScreen data={data} onClose={close} onBack={back} onComplete={() => update((d) => logActivity(d, 'dinle'))} />;
      case 'uyku':
        return <SleepScreen onClose={close} onComplete={() => update((d) => logActivity(d, 'uyku'))} />;
      case 'ruhhali':
        return (
          <MoodScreen data={data} onPick={logMood} onClose={close} onBack={back} onFrequency={() => setSheet('frequency')} onSuggest={suggestFrom} />
        );
      case 'seriler':
        return <SeriesScreen data={data} update={update} onClose={close} onBack={back} />;
      case 'gorunum':
        return <AppearanceScreen data={data} update={update} onClose={close} onBack={back} />;
      case 'tercihler':
        return <OnboardingScreen data={data} update={update} onDone={back} />;
      case 'ozet':
        return <StatsScreen data={data} update={update} onClose={close} onBack={back} />;
      case 'guncelleme':
        return <UpdateScreen info={updateInfo} setInfo={setUpdateInfo} onClose={close} onBack={back} />;
      case 'frequency':
        return (
          <FrequencyScreen data={data} update={update} onClose={close} onBack={back} onOpen={openItem} onBreath={() => setSheet('breath')} />
        );
      case 'journeys':
        return <JourneysScreen data={data} update={update} onClose={close} onBack={back} />;
      case 'dreams':
        return <DreamsScreen data={data} update={update} onClose={close} onBack={back} />;
      default:
        return <MenuScreen data={data} go={setSheet} onClose={close} hasUpdate={!!updateInfo} />;
    }
  };

  return (
    <SafeAreaProvider>
      <StatusBar style={sheet && !dark && !locked && !['breath', 'belly', 'uyku', 'tercihler', 'quickbreath'].includes(sheet) ? 'dark' : 'light'} />
      {data ? (
        <>
          <HomeScreen
            data={data}
            onOpenMenu={() => setSheet('menu')}
            onOpenIntention={() => setSheet('intention')}
            onToggleFavorite={(id) => update((d) => toggleFavorite(d, id))}
            openRequest={openRequest}
            onOpenRoutine={(k) => setSheet(k)}
            onOpenStats={() => setSheet('ozet')}
            update={visibleUpdate}
            onOpenUpdate={() => setSheet('guncelleme')}
            onDismissUpdate={() =>
              updateInfo && update((d) => ({ ...d, settings: { ...d.settings, skippedVersion: updateInfo.version } }))
            }
            onInspired={() => update((d) => logActivity(d, 'ilham'))}
            onMood={logMood}
            onSpoken={() => undefined}
            onShareCard={(req) => openCard(req, null)}
          />
          <Modal visible={!data.profile && sheet === null} animationType="fade" onRequestClose={() => undefined}>
            <SafeAreaProvider>
              <OnboardingScreen data={data} update={update} onDone={() => undefined} />
            </SafeAreaProvider>
          </Modal>
          <Modal visible={sheet !== null} animationType="slide" onRequestClose={() => setSheet(sheet === 'menu' ? null : 'menu')}>
            <SafeAreaProvider key={appearanceKey}>{renderSheet()}</SafeAreaProvider>
          </Modal>
          {data.settings.lock?.enabled ? (
            <Modal visible={locked} animationType="fade" onRequestClose={() => undefined}>
              <SafeAreaProvider>
                <LockScreen lock={data.settings.lock} onUnlock={() => setLocked(false)} />
              </SafeAreaProvider>
            </Modal>
          ) : null}
        </>
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0EA5E9' }}>
          <ActivityIndicator color="#fff" />
        </View>
      )}
    </SafeAreaProvider>
  );
}
