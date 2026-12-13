import { describe, expect, it } from '@jest/globals';
import { defaultAppData } from '../defaults';
import { routeFromUrl } from '../deeplink';
import { diaryFor, promptFor, PROMPTS, saveDiary, searchDiary } from '../diary';
import {
  addGoal, addGoalStep, addHabit, goalProgress, habitBest, habitMonthRate, habitStreak, habitWeek, toggleGoalDone, toggleGoalStep, toggleHabitDay,
} from '../habits';
import { backupSummary, makeBackup, parseBackup, restoreInto } from '../journal';
import { isValidPin, shouldRelock } from '../lock';
import { addAffirmation, addFolder, affirmationSteps, editAffirmation, removeFromAllFolders, toggleInFolder } from '../mine';
import { completeProgramDay, isProgramComplete, PROGRAM_LENGTH, PROGRAMS, programToday, saveProgramAnswer, startProgram } from '../programs';
import { compareMonths, monthReport, previousMonth, reportShareText } from '../report';
import { recordUsage, smartMinutes, smartNotifications } from '../smart';

const at = (d: number, h = 10) => new Date(2026, 11, d, h, 0);

describe('alışkanlıklar ve hedefler', () => {
  it('işaretler, seriyi ve haftayı hesaplar', () => {
    let d = addHabit(defaultAppData(), ' Su iç ', '💧', at(1));
    const id = d.habits[0].id;
    expect(d.habits[0].name).toBe('Su iç');
    for (const day of [10, 11, 12]) d = toggleHabitDay(d, id, `2026-12-${day}`, at(day));
    const h = d.habits[0];
    expect(habitStreak(h, at(12))).toBe(3);
    expect(habitStreak(h, at(13))).toBe(3); // bugün henüz işaretlenmedi, seri sürüyor
    expect(habitStreak(h, at(14))).toBe(0);
    expect(habitBest(h)).toBe(3);
    expect(habitWeek(h, at(12)).filter((x) => x.done)).toHaveLength(3);
    expect(d.activity['2026-12-12']?.aliskanlik).toBe(1);
    d = toggleHabitDay(d, id, '2026-12-12', at(12));
    expect(d.habits[0].days).toEqual(['2026-12-10', '2026-12-11']);
  });

  it('aylık oranı alışkanlığın eklendiği günden sayar', () => {
    let d = addHabit(defaultAppData(), 'Yürü', '🚶', at(11));
    const id = d.habits[0].id;
    d = toggleHabitDay(d, id, '2026-12-11', at(11));
    expect(habitMonthRate(d.habits[0], 2026, 11, at(12))).toBeCloseTo(0.5);
  });

  it('hedef adımları ilerlemeyi belirler', () => {
    let d = addGoal(defaultAppData(), '12 kitap', 'Öğrenmek', '', at(1));
    const g = d.goals[0].id;
    d = addGoalStep(d, g, 'Liste yap', at(1));
    d = addGoalStep(d, g, 'İlk kitap', at(2));
    d = toggleGoalStep(d, g, d.goals[0].steps[0].id, at(3));
    expect(goalProgress(d.goals[0])).toBe(0.5);
    d = toggleGoalDone(d, g, at(4));
    expect(goalProgress(d.goals[0])).toBe(1);
    expect(d.activity['2026-12-03']?.hedef).toBe(1);
  });
});

describe('günlük', () => {
  it('her gün farklı soru, kayıt ve arama', () => {
    expect(PROMPTS.length).toBeGreaterThanOrEqual(60);
    expect(promptFor(at(1))).not.toBe(promptFor(at(2)));
    let d = saveDiary(defaultAppData(), ' Bugün güzeldi ', 'Soru?', at(5));
    d = saveDiary(d, 'Değişti', 'Soru?', at(5));
    expect(d.diary).toHaveLength(1);
    expect(diaryFor(d, '2026-12-05')?.text).toBe('Değişti');
    expect(d.activity['2026-12-05']?.gunluk).toBe(1);
    expect(searchDiary(d.diary, 'değiş')).toHaveLength(1);
    expect(searchDiary(d.diary, 'yok')).toHaveLength(0);
  });
});

describe('30 günlük programlar', () => {
  it('içerik eksiksiz', () => {
    expect(PROGRAMS.length).toBeGreaterThanOrEqual(3);
    for (const p of PROGRAMS) {
      expect(p.days).toHaveLength(PROGRAM_LENGTH);
      for (const day of p.days) for (const k of ['title', 'text', 'task', 'question'] as const) expect(day[k].length).toBeGreaterThan(3);
    }
  });

  it('günde bir gün açılır, kaçırılan gün programı bozmaz', () => {
    const id = PROGRAMS[0].id;
    let d = startProgram(defaultAppData(), id, at(1));
    expect(programToday(d.programs[id], at(1))).toBe(1);
    d = completeProgramDay(saveProgramAnswer(d, id, 1, 'cevap'), id, 1, at(1));
    expect(programToday(d.programs[id], at(1))).toBe(1); // aynı gün ikinci gün açılmaz
    expect(completeProgramDay(d, id, 2, at(1)).programs[id].done).toEqual([1]);
    expect(programToday(d.programs[id], at(5))).toBe(2); // birkaç gün sonra kaldığı yerden
    d = completeProgramDay(d, id, 2, at(5));
    expect(d.programs[id].answers['1']).toBe('cevap');
    expect(isProgramComplete(d.programs[id])).toBe(false);
  });
});

describe('akıllı hatırlatıcı', () => {
  it('en sık saati öğrenir', () => {
    let d = defaultAppData();
    expect(smartMinutes(d.usage)).toEqual({ minutes: 20 * 60, learned: false });
    for (let i = 1; i <= 6; i++) d = recordUsage(d, at(i, 8));
    d = recordUsage(d, at(7, 21));
    expect(smartMinutes(d.usage)).toEqual({ minutes: 8 * 60 + 15, learned: true });
    // aynı saat içinde ikinci açılış sayılmaz
    expect(recordUsage(d, at(7, 21), at(7, 21)).usage[21]).toBe(1);
  });

  it('bugün aktifse bugünkü hatırlatıcıyı atlar', () => {
    const d = defaultAppData();
    const n = smartNotifications(d, at(5, 9), 2);
    expect(n.map((x) => x.date.getDate())).toEqual([5, 6, 7]);
    const active = { ...d, activity: { '2026-12-05': { ilham: 1 } } };
    expect(smartNotifications(active, at(5, 9), 2).map((x) => x.date.getDate())).toEqual([6, 7]);
    expect(smartNotifications({ ...d, settings: { ...d.settings, smartReminder: false } }, at(5, 9))).toHaveLength(0);
  });
});

describe('aylık karne', () => {
  it('ay özetini ve kıyası hesaplar', () => {
    let d = defaultAppData();
    d = { ...d, activity: { '2026-12-01': { sabah: 1 }, '2026-12-02': { aksam: 1, nefes: 2 }, '2026-11-05': { ilham: 1 } } };
    d = { ...d, moods: [{ at: at(1).toISOString(), level: 7 }, { at: at(2).toISOString(), level: 9 }] };
    const cur = monthReport(d, 2026, 11, at(10));
    expect(cur.activeDays).toBe(2);
    expect(cur.days).toBe(10);
    expect(cur.routines).toBe(2);
    expect(cur.moodAvg).toBe(8);
    const pm = previousMonth(2026, 11);
    const prev = monthReport(d, pm.year, pm.month, at(10));
    expect(prev.days).toBe(30);
    expect(compareMonths(cur, prev)[0]).toMatchObject({ label: 'Aktif gün', diff: 1, better: true });
    expect(reportShareText(cur)).toContain('Aralık 2026');
    expect(previousMonth(2026, 0)).toEqual({ year: 2025, month: 11 });
  });
});

describe('klasörler ve olumlamalar', () => {
  it('klasöre eklenen içerik favori olur', () => {
    let d = addFolder(defaultAppData(), 'Sabah', '🌅');
    const f = d.folders[0].id;
    d = toggleInFolder(d, f, 'x1');
    expect(d.favorites).toContain('x1');
    expect(d.folders[0].itemIds).toEqual(['x1']);
    expect(removeFromAllFolders(d, 'x1').folders[0].itemIds).toEqual([]);
  });

  it('olumlama ekler, düzenler ve sesli adımlar üretir', () => {
    let d = addAffirmation(defaultAppData(), 'Ben değerliyim');
    d = editAffirmation(d, d.affirmations[0].id, 'Ben çok değerliyim');
    expect(d.affirmations[0].text).toBe('Ben çok değerliyim');
    expect(editAffirmation(d, d.affirmations[0].id, '  ').affirmations).toHaveLength(0);
    expect(affirmationSteps(['a', 'b'], 3)).toHaveLength(6);
  });
});

describe('yedek', () => {
  it('kilit ve içerik önbelleği yedeğe girmez, geri yüklemede korunur', () => {
    const lock = { enabled: true, pinHash: 'h', salt: 's', biometric: false };
    const base = addAffirmation(saveDiary(defaultAppData(), 'yazı', 'soru'), 'olumlama');
    const d = { ...base, settings: { ...base.settings, lock }, remote: { fetchedAt: 'x', items: [], categories: [] } };
    const b = makeBackup(d);
    expect(b.data.settings.lock).toBeUndefined();
    expect(b.data.remote).toBeUndefined();
    const restored = parseBackup(JSON.stringify(b));
    expect(restored.diary).toHaveLength(1);
    expect(restored.affirmations).toHaveLength(1);
    const merged = restoreInto(d, restored);
    expect(merged.settings.lock).toEqual(lock);
    expect(merged.remote?.fetchedAt).toBe('x');
    expect(backupSummary(merged).map((x) => x.label)).toEqual(expect.arrayContaining(['Günlük yazısı', 'Olumlaman']));
  });

  it('eski yedeklerde yeni alanlar boş gelir', () => {
    const old = makeBackup(defaultAppData());
    const raw = JSON.parse(JSON.stringify(old));
    delete raw.data.habits;
    delete raw.data.diary;
    delete raw.data.usage;
    const d = parseBackup(JSON.stringify(raw));
    expect(d.habits).toEqual([]);
    expect(d.diary).toEqual([]);
    expect(d.usage).toHaveLength(24);
  });
});

describe('kilit ve widget bağlantıları', () => {
  it('PIN biçimi ve yeniden kilitleme süresi', () => {
    expect(isValidPin('1234')).toBe(true);
    expect(isValidPin('12a4')).toBe(false);
    expect(isValidPin('123')).toBe(false);
    expect(shouldRelock(null, 100_000)).toBe(false);
    expect(shouldRelock(0, 10_000)).toBe(false);
    expect(shouldRelock(0, 31_000)).toBe(true);
  });

  it('widget bağlantısını bölüme çevirir', () => {
    expect(routeFromUrl('ilham://hizli-nefes')).toBe('quickbreath');
    expect(routeFromUrl('ilham:///nefes')).toBe('breath');
    expect(routeFromUrl('https://x.com')).toBeNull();
    expect(routeFromUrl(null)).toBeNull();
  });
});
