
'use strict';
/* Demo profiles and contacts. Meeting summaries come from the group history. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const DEFAULT_THEME='cosmos';
const STORAGE_PREFIX='nebo-pokoleniya.v1.';
const store = {
  get(k, d) { try { const v = localStorage.getItem(STORAGE_PREFIX + k); return v === null ? d : JSON.parse(v) } catch (e) { return d } },
  set(k, v) { try { localStorage.setItem(STORAGE_PREFIX + k, JSON.stringify(v));return true } catch (e) {return false} }
};
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const INTERESTS = ['Спорт', 'Чтение', 'Сон', 'Английский', 'Инвестиции', 'Привычки', 'Карьера', 'Путешествия', 'Творчество', 'Цели'];
const KEYS = {
  'Спорт': /спорт|бег|марафон|трениров|плаван|футбол/,
  'Чтение': /чтени|читат|читал|книг/,
  'Сон': /сон|спать|сплю|высып|режим дня/,
  'Английский': /англ|язык|ielts|toefl/,
  'Инвестиции': /инвест|накоплен|деньг|акци|бюджет|финанс/,
  'Привычки': /привыч|трекер|дисциплин/,
  'Карьера': /карьер|работ|професс|резюме|собес/,
  'Путешествия': /путешеств|поездк|заграниц|переезд/,
  'Творчество': /творч|рисова|писат|снимат|музык|видео/,
  'Цели': /цел[иьея]|план|мечт|харад/
};
const folded = t => String(t).toLowerCase().replaceAll('\u0451','е');
const topicsFromText = t => { t = folded(t); return INTERESTS.filter(n => KEYS[n].test(t) || t.includes(folded(n))) };

let h0 = 0;
const HUES = ['#8fe0ff', '#a9b8ff', '#c3a2ff', '#7f9bff', '#dff4ff', '#b48cff'];
const NOWS = ['Пробует первый свой проект', 'Выбирает, куда двигаться дальше', 'Учится держать режим', 'Ищет первую работу по душе', 'Готовится к большому экзамену', 'Копит опыт в команде', 'Возвращается к спорту', 'Разбирается в инвестициях', 'Пишет и снимает свое', 'Переезжает и обживается', 'Растит новую привычку', 'Ищет наставника в профессии'];
const HELPS = { 'Спорт': 'Составить план тренировок', 'Чтение': 'Подобрать книгу под цель', 'Сон': 'Наладить режим сна', 'Английский': 'Подтянуть разговорный', 'Инвестиции': 'Разобраться с первым вложением', 'Привычки': 'Собрать трекер привычек', 'Карьера': 'Разобрать резюме и собеседование', 'Путешествия': 'Спланировать поездку или учебу за границей', 'Творчество': 'Дать отзыв на текст или видео', 'Цели': 'Разложить цель на шаги' };
const GOALS_BY = { 'Спорт': 'Пробежать полумарафон', 'Чтение': 'Читать по тридцать минут в день', 'Сон': 'Ложиться до полуночи', 'Английский': 'Сдать IELTS на семь баллов', 'Инвестиции': 'Собрать подушку на полгода', 'Привычки': 'Держать утреннюю привычку сто дней', 'Карьера': 'Выйти на новую роль к лету', 'Путешествия': 'Поехать учиться за границу', 'Творчество': 'Выпустить первый видеоролик', 'Цели': 'Расписать цели на десять лет' };
const NAMES = [['Анна', 'anna'], ['Борис', 'boris'], ['Вера', 'vera'], ['Глеб', 'gleb'], ['Дарья', 'darya'], ['Егор', 'egor'], ['Жанна', 'zhanna'], ['Игорь', 'igor'], ['Ксения', 'ksenia'], ['Лев', 'lev'], ['Мария', 'maria'], ['Никита', 'nikita'], ['Оксана', 'oksana'], ['Павел', 'pavel'], ['Рита', 'rita'], ['Семен', 'semen'], ['Таисия', 'taisia'], ['Ульяна', 'ulyana'], ['Федор', 'fedor'], ['Алина', 'alina'], ['Давид', 'david'], ['Елена', 'elena'], ['Захар', 'zahar'], ['Инна', 'inna'], ['Леся', 'lesya'], ['Матвей', 'matvey'], ['Нина', 'nina'], ['Олег', 'oleg'], ['Полина', 'polina'], ['Руслан', 'ruslan'], ['Софья', 'sofya'], ['Тимур', 'timur'], ['Ярослав', 'yaroslav'], ['Эмиль', 'emil'], ['Юлия', 'yulia'], ['Арина', 'arina'], ['Богдан', 'bogdan']];

const meState = Object.assign({ now: '', interestsText: '', interests: [], help: '', tg: '@you_demo', born: '', city: '', uni: '', course: '', field: '' }, store.get('me', {}));
const settings = Object.assign({ visCard: 'group', nEvents: true, nSummary: true, theme: DEFAULT_THEME }, store.get('settings', {}));
const VIS = { self:'Только я', mentor: 'Я и наставник', group: 'Вся группа' };
const CITIES = ['Москва', 'Казань', 'Тюмень', 'Самара', 'Пермь', 'Новосибирск', 'Омск', 'Екатеринбург'], UNIS = ['Технический университет', 'Педагогический университет', 'Медицинский университет', 'Экономический университет', 'Классический университет'], FIELDS = ['Информатика', 'Психология', 'Менеджмент', 'Лингвистика', 'Биология'];
const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const NOW_M = 11;
const MG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const EX = [['Тагир', 'tagir', 3], ['Злата', 'zlata', 5], ['Вадим', 'vadim', 7], ['Мира', 'mira', 9]];

const people = [];
{
  const N = NAMES.length + EX.length + 1;
  const mk = i => {
    const k = (i + .5) / N, phi = Math.acos(1 - 2 * k), th = Math.PI * (1 + Math.sqrt(5)) * i, rad = .62 + rnd() * .42;
    return { i, x: Math.sin(phi) * Math.cos(th) * rad, y: Math.cos(phi) * rad * .78, z: Math.sin(phi) * Math.sin(th) * rad, hi: (h0 = Math.floor(rnd() * HUES.length)), color: HUES[h0], freq: 4 + rnd() * 9, ph: rnd() * TAU, spin: .6 + rnd() * 1.4, sx: 0, sy: 0, sr: 0, sa: 0, depth: 1, vis: 1, act: .5, act0: .2 + rnd() * .75, aph: rnd() * TAU, join: 0, leave: null, goals: [], vis2: 1 };
  };
  const me = Object.assign(mk(0), { x: .06, y: .1, z: .5, color: '#ffffff', name: 'Ты', me: true, off: .08 });
  Object.defineProperties(me, { interests: { get: () => meState.interests }, now: { get: () => meState.now }, help: { get: () => meState.help }, city: { get: () => meState.city }, uni: { get: () => meState.uni ? meState.uni + (meState.course ? ', ' + meState.course + ' курс' : '') : '' }, tg: { get: () => meState.tg } });
  people.push(me);
  const make = (name, tg, i) => {
    const p = mk(i), a = (i * 3 + Math.floor(i / 3)) % 10, set = new Set([INTERESTS[a], INTERESTS[(a + 3 + i % 5) % 10]]);
    if (i % 3 === 0) set.add(INTERESTS[(a + 5 + i % 2) % 10]);
    const interests = [...set];
    return Object.assign(p, { name, interests, now: i % 9 === 0 ? '' : NOWS[(i * 5) % 12], help: i % 5 === 0 ? '' : HELPS[interests[0]], tg: i % 7 === 0 ? '' : '@' + tg + '_demo', tg0: tg, city: CITIES[i % 8], uni: UNIS[i % 5] + ', ' + (1 + i % 5) + ' курс' });
  };
  NAMES.forEach(([name, tg], n) => {
    const i = n + 1, p = make(name, tg, i), noGoals = i % 8 === 3 || i % 8 === 6 || i % 8 === 0 || i === 1;
    p.goals = noGoals ? [] : [GOALS_BY[p.interests[0]]];
    p.join = i <= 20 ? 0 : 1 + Math.floor((i - 21) * 10.5 / 17);
    people.push(p);
  });
  EX.forEach(([name, tg, leave], n) => { const p = make(name, tg, NAMES.length + 1 + n); Object.assign(p, { ex: true, leave, join: 0, now: '', help: '', tg: '' }); people.push(p) });
}
const present = (p, m) => m >= p.join && (p.leave == null || m < p.leave);
const presence = (p, m) => (p.join <= 0 ? 1 : clamp((m - p.join) / .6, 0, 1)) * (p.leave == null ? 1 : 1 - clamp((m - p.leave) / .6, 0, 1));
const NOW_V = NOW_M + .45;
const actAt = (p, m) => clamp(p.act0 * (.55 + .6 * (.55 + .45 * Math.sin(m * .9 + p.aph))) + (m === p.join && m > 0 ? .3 : 0), .08, 1);
const members = people.filter(p => !p.ex);
const fillOf = p => ([p.now, p.interests.length, p.help, p.tg].filter(Boolean).length) / 4;

// Встречи из материалов группы, в календарном порядке.
const MEETINGS = [
  {
    id:'first', date:'2025-07-22', title:'Первая встреча группы',
    short:'Участники познакомились с наставником и разделились на малые группы.',
    details:['К первой встрече участники готовили презентации о себе. После нее наставник предложил прочитать «Атомные привычки» Джеймса Клира, выбрать одну привычку и раз в месяц рассказывать о своем прогрессе.'],
    keywords:'знакомство книги чтение привычки малые группы'
  },
  {
    id:'teams', date:'2025-10-29', title:'Презентации малых групп', place:'Лофт Prosvet Hall',
    short:'Каждая малая группа рассказала, что объединяет ее участников и чем каждый из них отличается от остальных.',
    details:['На презентацию у каждой команды было четыре-пять минут. Формат ребята выбирали сами. После встречи участники начали формулировать цели на десять лет по разным сферам жизни.'],
    keywords:'общие черты уникальность цели'
  },
  {
    id:'newyear', date:'2025-12-18', title:'Новый год с группой',
    short:'Участники вместе отпраздновали Новый год.',
    details:['Праздник придумали и организовали сами участники. На следующий день наставник поблагодарил команду, которая подготовила вечер.'],
    keywords:'новогодний праздник Новый год'
  },
  {
    id:'january', date:'2026-01-29', title:'Встреча с наставником', place:'SOK Рыбаков Тауэр',
    short:'Группа собралась на первую общую встречу года.',
    details:['На следующий день в чате появилась презентация «Свойства успешной личности». Позже участники вернулись в переписке к тесту Клифтона, который обсуждали на встрече.'],
    keywords:'группа сильные стороны Клифтон'
  },
  {
    id:'theatre', date:'2026-03-30', title:'Поход в театр',
    short:'Участники вместе сходили на спектакль о новаторах.',
    details:['После спектакля в чате предложили продолжить совместные походы в театр.'],
    keywords:'театр культура творчество'
  },
  {
    id:'may', date:'2026-05-20', title:'Встреча группы', place:'SOK Рыбаков Тауэр',
    short:'На встрече выбирали темы для второго года группы.',
    details:['В тот же день в чате появилась презентация встречи. После основной программы прошел отдельный онлайн-разговор об инвестициях с Алексом Бланком.'],
    keywords:'темы второго года инвестиции'
  },
  {
    id:'tbank', date:'2026-06-18', title:'В гостях у Т-Банка', place:'Офис Т-Банка',
    short:'Группа встретилась с директором по человеческому капиталу Т-Банка.',
    details:['После поездки наставник предложил каждому поделиться в чате мыслью, которую хочется проверить, и рассказать, что захотелось сделать после разговора.'],
    keywords:'т банк т-банк тбанк поездка карьера'
  },
  {
    id:'anniversary', date:'2026-07-20', title:'Год вместе',
    preview:'Группа отметила первую годовщину и обсудила, как проявлять себя',
    short:'Группа отметила первую годовщину. На встрече говорили о том, как проявлять себя.',
    details:['После встречи каждый получил задание выбрать личный вызов на следующий год.'],
    keywords:'день рождения группы годовщина проявленность'
  },
  {
    id:'ges', date:'2026-10-18', title:'Знакомство в ГЭС-2', place:'Дом культуры «ГЭС-2»',
    short:'Группа встретилась с новыми участниками в ГЭС-2.',
    details:['До общей встречи оставалось почти две недели. В воскресенье собрались отдельно, чтобы познакомиться и пообщаться вживую.'],
    keywords:'новички знакомство новые участники гэс 2'
  },
  {
    id:'october', date:'2026-10-30', title:'Встреча группы', place:'SOK Рыбаков Тауэр',
    short:'К встрече участники вернулись к своим целям на десять лет.',
    details:['Наставник предложил найти прошлогодние записи и ответить на два вопроса. В чем удалось продвинуться за год? Какие цели хочется сохранить, уточнить или изменить?','К этой встрече присоединились новые участники группы.'],
    keywords:'новые участники цели на 10 лет наставник'
  }
];
const eventDateFormat = new Intl.DateTimeFormat('ru-RU',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
const meetDate = m => eventDateFormat.format(new Date(m.date)).replace(/\s*г\.$/,'');
const lastEvent=MEETINGS.length-1;
// A whole month always spans one unit. Day positions account for leap years.
const firstYear=Number(MEETINGS[0].date.slice(0,4)),firstMonth=Number(MEETINGS[0].date.slice(5,7))-1;
const baseMonth=firstYear*12+firstMonth;
function calendarMonth(iso){
  const [year,month,day]=iso.split('-').map(Number);
  const days=new Date(Date.UTC(year,month,0)).getUTCDate();
  return year*12+month-1-baseMonth+(day-1)/days;
}
const meetingMonths=MEETINGS.map(m=>calendarMonth(m.date));
const meetT=m=>meetingMonths[MEETINGS.indexOf(m)];
// «Небо» использует месяцы 2026 года. История охватывает и встречи 2025 года.
const skyOffset=2026*12-baseMonth;
const historyStart=meetingMonths[0],historyEnd=Math.max(skyOffset+NOW_V,meetingMonths[lastEvent]);
let historyTime=historyEnd,shownHistory=historyEnd,eventIndex=lastEvent;

const NEWS = [
  { id: 'n1', day: '20', mon: 'декабря', date: '20 декабря', time: '19:00', fmt: 'Онлайн', title: 'Разговорный клуб по английскому', text: 'Двадцать минут практики в парах', desc: ['Практикуем разговорный английский в парах. Двадцать минут на одну тему, потом меняем партнера и тему.', 'Уровень любой. Готовиться не нужно, достаточно прийти и говорить.'], where: 'Видеозвонок, ссылку пришлем в чат группы за час до начала', contact: ['Алина', '@alina_demo'] },
  { id: 'n2', day: '22', mon: 'декабря', date: '22 декабря', time: '20:30', fmt: 'Онлайн', title: 'Созвон малых групп', text: 'Короткий отчет по привычкам за декабрь', desc: ['Каждая малая группа рассказывает, как прошел месяц: какие привычки держатся, что не получилось.', 'На созвон хватит пятнадцати минут на группу.'], where: 'Видеозвонок, ссылку пришлем в чат группы', contact: ['Мария', '@maria_demo'] },
  { id: 'n3', reg: 'forms.example/newyear', day: '28', mon: 'декабря', date: '28 декабря', time: '18:00', fmt: 'Офлайн', title: 'Новогодняя встреча группы', text: 'Подведем итоги года и загадаем цели', desc: ['Вспоминаем, что было за год, смотрим на небо группы и загадываем цели на следующий.', 'Будет неформальная часть с чаем и играми. Можно привести с собой друга, предупреди организатора.'], where: 'Адрес уточняется, сообщим в чате группы', contact: ['Таисия', '@taisia_demo'] },
  { id: 'n4', day: 'Февраль', mon: '2027', date: 'Февраль 2027', time: '', fmt: 'Офлайн', title: 'Встреча группы', text: 'Показываем харнесс и вносим цели вместе', desc: ['Покажем, как устроено небо группы, и вместе внесем цели и метрики.', 'Точную дату и место сообщим позже.'], where: 'Дата и место уточняются', contact: ['Мария', '@maria_demo'] }
];
const OTHER = [
  { id:'o1', title:'Команда на Новый год', text:'Ищем ведущего и трех помощников',
    desc:'28 декабря пройдет новогодняя встреча группы. Если хочешь помочь, напиши Таисии, что тебе интересно взять на себя',
    need:['Сценарий и программа вечера','Поиск площадки','Подарки и призы','Ведение вечера'], heading:'Чем можно помочь',
    cta:'Хочу в команду', to:'Таисии', contact:['Таисия','@taisia_demo'] },
  { id:'o2', title:'Английский в парах', text:'Ищем партнеров для разговорного клуба',
    desc:'Будем созваниваться раз в неделю и говорить по-английски по 20 минут. Алина подберет тебе пару, первый созвон уже на этой неделе',
    need:['Подойдет любой уровень английского','Напиши, в какие дни тебе удобно созваниваться'], heading:'Как присоединиться',
    cta:'Откликнуться', to:'Алине', contact:['Алина','@alina_demo'] },
  { id:'o3', title:'Что обсудим в феврале?', text:'Предложи тему или формат встречи',
    desc:'Мария собирает идеи для февральской встречи. Предложи одну или две, а потом группа выберет лучшие голосованием',
    need:['Тему для общего обсуждения','Формат, который хочешь попробовать'], heading:'Что можно предложить',
    cta:'Предложить идею', to:'Марии', contact:['Мария','@maria_demo'] }
];
// Keep the full goal tracker available for a later version, with all prior data untouched.
const GOALS_ENABLED=false;
const DEFAULT_GOALS = [
  { id: 1, title: 'Бегать три раза в неделю', why: 'Хочу больше энергии и ровный сон', vis: 'group', metrics: [{ name: 'Пробежки за неделю', unit: '', cur: 1, target: 3, step: 1, period:'week' }] },
  { id: 2, title: 'Прочитать двенадцать книг за год', why: '', vis: 'mentor', metrics: [{ name: 'Прочитано книг', unit: '', cur: 3, target: 12, step: 1, period:'total' }] }
];

/* Daily habits, stored by local calendar day. */
const dayKey = off => { const d = new Date(); d.setDate(d.getDate()-off); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-') };
const DEFAULT_HABITS = ['Английский 20 минут', 'Прогулка', 'Читать 15 минут'].map((name, k) => ({ id: 'h' + k, name, days: Object.fromEntries(Array.from({ length: 29 }, (_, n) => n + 1).filter(n => ((n * 7 + k * 13) % 10) < 6).map(n => [dayKey(n), true])) }));
/* Store active and archived items together. A move needs only one write
   to the original collection, so a note, goal or habit keeps its identity. */
const archived={goals:[],habits:[],notes:[]};
function readItems(kind,defaults){
  const all=store.get(kind,null)??defaults;
  archived[kind]=all.filter(x=>x.archivedAt);
  return all.filter(x=>!x.archivedAt);
}
function saveItems(kind,items){
  return store.set(kind,items.concat(archived[kind]));
}
function localDateKey(d){
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function dayFromKey(key){
  const [year,month,day]=key.split('-').map(Number);
  return new Date(year,month-1,day,12);
}
function moveDate(key,days){
  const d=dayFromKey(key);
  d.setDate(d.getDate()+days);
  return localDateKey(d);
}
function mondayKey(){
  const d=new Date();
  d.setHours(12,0,0,0);
  d.setDate(d.getDate()-(d.getDay()+6)%7);
  return localDateKey(d);
}
function weekText(key){
  const start=dayFromKey(key),end=dayFromKey(moveDate(key,6));
  const short=d=>d.toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
  if(start.getFullYear()!==end.getFullYear())return short(start)+' '+start.getFullYear()+' – '+short(end)+' '+end.getFullYear();
  const year=end.getFullYear()===new Date().getFullYear()?'':' '+end.getFullYear();
  return (start.getMonth()===end.getMonth()?start.getDate()+'–':short(start)+' – ')+short(end)+year;
}
const isWeeklyText=name=>/((за|в|на)\s+недел[юи]|каждую\s+неделю|еженедельн)/i.test(name);
function prepareMetric(m,title){
  if(!m.period)m.period=isWeeklyText(m.name+' '+title)?'week':'total';
  if(m.period==='week'&&!m.weeks){
    // Legacy values have no timestamps. Keep only the known total in the
    // initial week instead of generating an artificial history.
    m.weeks={[mondayKey()]:m.cur||0};
  }
  if(m.period==='total'&&!Object.keys(m.history||{}).length){
    m.startValue=m.cur||0;
    m.history={[dayKey(0)]:m.startValue};
  }
}
function goalProgress(m,key=mondayKey()){
  const weekly=m.period==='week';
  return {cur:weekly?(m.weeks[key]??0):m.cur,target:m.target,weekly,weekLabel:weekly?weekText(key):''};
}
let habits=readItems('habits',DEFAULT_HABITS);
const saveHabits=()=>saveItems('habits',habits);
let goals=GOALS_ENABLED ? readItems('goals',DEFAULT_GOALS) : [];
const saveGoals=()=>GOALS_ENABLED&&saveItems('goals',goals);
let notes=readItems('notes',[]);
const saveNotes=()=>saveItems('notes',notes);
let goalsMigrated=false;
for(const g of goals.concat(archived.goals)){
  for(const m of g.metrics){
    if(!m.period||(m.period==='week'?!m.weeks:!Object.keys(m.history||{}).length))goalsMigrated=true;
    prepareMetric(m,g.title);
  }
}
if(goalsMigrated)saveGoals();
let calendarDay=dayKey(0), calendarWeek=mondayKey(),calendarTimer;
function refreshCalendar(){
  const today=dayKey(0);
  if(today!==calendarDay){
    calendarDay=today;
    if(mondayKey()!==calendarWeek){
      calendarWeek=mondayKey();
      renderGoals();
      if(!$('#pane-archive').hidden)renderArchive();
    }
    renderHabits();
    if(entry?.item&&entry.kind!=='notes'){
      const scroll=entryPane.querySelector('.entry-scroll').scrollTop;
      if(entry.kind==='habits')delete entry.month;
      drawEntry();
      entryPane.querySelector('.entry-scroll').scrollTop=scroll;
    }
  }
  clearTimeout(calendarTimer);
  const next=new Date();
  next.setHours(24,0,0,60);
  calendarTimer=setTimeout(refreshCalendar,Math.max(1000,next.getTime()-Date.now()));
}
/* The sky: people as lights on a slowly turning sphere (the look of the first "Небо Поколения" prototype) */
const sky=$('#sky'),gx=sky.getContext('2d');
const motionPref=matchMedia('(prefers-reduced-motion:reduce)');
let still=motionPref.matches||!!settings.still;
motionPref.addEventListener?.('change',e=>{still=e.matches||!!settings.still;if(still){shoot=null;stopPlay()}});
let W = 0, H = 0, DPR = 1, bgStars = [];
const back = document.createElement('canvas');
/* ---------- themes: palettes for the canvas (the page colours live in CSS: body[data-theme]) ---------- */
// The same sky is painted behind every section. Only the foreground changes.
const night={
  dark:true,k:1,blend:'lighter',vert:true,bgA:.84,dustA:.9,mistA:.46,
  base:[[0,'#090d24'],[.46,'#111937'],[1,'#080d23']],
  clouds:[[.81,.20,.46,'#524697',.33],[.4,.75,.44,'#314da0',.26],[0,.8,.42,'#51377e',.27],[1,.81,.26,'#265b9c',.19]],
  mist:['#6253d8','#567bef'],dust:'229,235,255',star:'#ffffff',core:'#ffffff',coreRgb:'255,255,255',flash:'#ffffff',
  ink:'248,248,255',lblShadow:'rgba(4,5,26,.98)',orbit:'#c4d2ff',center:'#6754d8',centerCore:'#dee7ff',link:'#cfdcff',
  hues:['#cfdeff','#abbfff','#e4d8ff','#b4c6ff','#f4f6ff','#c6bdff'],
  meColor:'#ffffff',meGlow:'#d7d1ff',spark:'#ffdeb7',sparkCore:'#fff6e8',future:'#c3b4ff',
  grid:'rgba(208,219,255,.09)',nowLine:'rgba(241,242,255,.24)',ring:'rgba(255,255,255,.75)',shoot:true
};
const THEMES={
  violet:night,
  cosmos:{...night,
    base:[[0,'#040813'],[.62,'#0b1530'],[1,'#050a19']],
    clouds:[[.65,.24,.46,'#305292',.25],[.38,.8,.5,'#25447b',.21],[.95,.99,.48,'#a57436',.2]],
    mist:['#455caa','#967344'],mistA:.36,orbit:'#d5caac',center:'#405ca5',link:'#f5d399',spark:'#ffce7e',
    hues:['#ffffff','#d5dfff','#fcebd4','#b1caff','#bccdff','#ffe2ad'],meGlow:'#ffe0a6',future:'#fae4b4'
  },
  dawn:{...night,
    dark:false,blend:'source-over',bgA:1.55,mistA:.32,dustA:1.15,
    base:[[0,'#e3e5ff'],[.43,'#f7f4ff'],[.77,'#fff5f1'],[1,'#ffe3cf']],
    clouds:[[.03,.31,.51,'#c6c2fd',.34],[.97,.30,.42,'#ffbdd3',.36],[.18,.86,.46,'#ffc6d1',.22],[.84,.93,.46,'#ffcc9a',.26]],
    mist:['#ebc4d6','#b7b2e8'],dust:'255,255,255',orbit:'#776297',center:'#7859b4',centerCore:'#ffffff',
    link:'#705194',meColor:'#7557a8',meGlow:'#9375d4',spark:'#b06487',sparkCore:'#7e435e',future:'#b6709d',
    hues:['#9570bd','#8185c1','#bc79a3','#8476bb','#c48391','#9587cd'],
    ink:'46,36,71',lblShadow:'rgba(255,255,255,.92)',ring:'rgba(89,61,126,.86)',
    grid:'rgba(107,73,125,.16)',nowLine:'rgba(92,52,119,.44)'
  }

};
for (const palette of Object.values(THEMES)){
  palette.sw='radial-gradient(circle at 68% 28%,#fff 0 1px,transparent 1.7px),radial-gradient(circle at 38% 68%,#fff 0 1.5px,transparent 2.2px),radial-gradient(ellipse at 75% 65%,'+palette.center+'88,transparent 75%),linear-gradient(155deg,'+palette.base.map(([o,c])=>c).join(',')+')';
}


const THEME_NAMES = { violet: 'Основное', cosmos: 'Темное', dawn: 'Светлое' };
if(!Object.hasOwn(THEMES,settings.theme))settings.theme=DEFAULT_THEME;
let TH = THEMES[settings.theme];
$('#theme-toggle').onclick=()=>{
  const next=TH.dark?'dawn':settings.lastDark==='violet'?'violet':DEFAULT_THEME;
  const i=Object.keys(THEMES).indexOf(next);
  themeButtons[i].click();
};
const ra = (c, a) => rgba(c, Math.min(1, a * TH.k));
function applyTheme(name) {
  if (!Object.hasOwn(THEMES,name)) name = DEFAULT_THEME;
  TH = THEMES[name]; document.body.dataset.theme = name; settings.theme = name;
  if (TH.dark) settings.lastDark = name;
  const quick=$('#theme-toggle');
  quick.title=TH.dark?'Включить светлую тему':'Вернуть темную тему';
  quick.setAttribute('aria-label',quick.title);
  const root = document.documentElement.style; TH.hues.forEach((c, i) => root.setProperty('--h' + i, c)); root.setProperty('--hm', TH.meColor);
  sprites.clear(); people.forEach(p => { p.color = p.me ? TH.meColor : TH.hues[p.hi % TH.hues.length] });
  if (W) paintBack();
}

const sprites = new Map();
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] };
const rgba = (c, a) => `rgba(${hex(c).join(',')},${a})`;
function sprite(color) {
  let s = sprites.get(color); if (s) return s;
  s = document.createElement('canvas'); s.width = s.height = 128;
  const g = s.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64), rgb = hex(color).join(',');
  gr.addColorStop(0, `rgba(${TH.coreRgb},1)`); gr.addColorStop(.09, `rgba(${rgb},.95)`); gr.addColorStop(.28, `rgba(${rgb},.28)`);
  gr.addColorStop(.6, `rgba(${rgb},.07)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); sprites.set(color, s); return s;
}
function glow(x, y, r, color, a = 1) {
  if (a <= .004 || r <= 0) return;
  gx.globalAlpha = Math.min(1, a); gx.drawImage(sprite(color), x - r, y - r, r * 2, r * 2); gx.globalAlpha = 1;
}
// Compact white center with four tapered tips, inside the existing halo.
const dawnCore = new Path2D(
  'M0 -1 C.025 -.095 .095 -.025 1 0 C.095 .025 .025 .095 0 1 ' +
  'C-.025 .095 -.095 .025 -1 0 C-.095 -.025 -.025 -.095 0 -1 Z'
);
function softRays(x, y, L, c, a) {
  const b = hex(c).join(',');
  for (const rot of [0, Math.PI / 2]) {
    gx.save(); gx.translate(x, y); gx.rotate(rot); gx.scale(L, L * .17);
    const g = gx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(${TH.coreRgb},${a})`); g.addColorStop(.12, `rgba(${b},${a * .8})`); g.addColorStop(.35, `rgba(${b},${a * .32})`); g.addColorStop(.65, `rgba(${b},${a * .08})`); g.addColorStop(1, `rgba(${b},0)`);
    gx.fillStyle = g; gx.beginPath(); gx.arc(0, 0, 1, 0, TAU); gx.fill(); gx.restore();
  }
  if (!TH.dark) {
    const radius = L * .31;
    gx.save();
    gx.translate(x, y);
    gx.scale(radius, radius);
    gx.globalAlpha = Math.min(.83, a * 2.5);
    gx.fillStyle = TH.core;
    gx.fill(dawnCore);
    gx.restore();
  }
}
// The white center and tapered rays are shared by members and the small profile stars.
function orbitLight(x, y, core, rays, opacity, brightness) {
  glow(x, y, core, TH.core, opacity);
  softRays(x, y, rays, TH.core, brightness);
}
function paintBack() {
  const w = back.width = Math.ceil(W * 1.16), h = back.height = Math.ceil(H * 1.16), g = back.getContext('2d');
  let s2 = 5; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
  const base = TH.vert ? g.createLinearGradient(0, 0, 0, h) : g.createLinearGradient(0, 0, w, h);
  TH.base.forEach(([o, c]) => base.addColorStop(o, c));
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const cloud = (x, y, r, c, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(0, 0, w, h) };
  g.globalCompositeOperation = TH.dark ? 'screen' : 'source-over';
  TH.clouds.forEach(([x, y, r, c, a]) => cloud(w * x, h * y, w * r, c, a));
  for (let i = 0; i < 46; i++) { const t = i / 46; cloud(w * (.08 + t * .9) + (r2() - .5) * w * .09, h * (.9 - t * .78) + (r2() - .5) * h * .16, 40 + r2() * 110, i % 3 ? TH.mist[0] : TH.mist[1], (.05 + r2() * .07) * TH.mistA) }
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < w * h / 1500; i++) { g.fillStyle = `rgba(${TH.dust},${(.12 + r2() * .38) * TH.dustA})`; g.fillRect(r2() * w, r2() * h, r2() > .94 ? 1.6 : .9, .9) }
  bgStars = Array.from({ length: Math.min(160, Math.round(W * H / 7000)) }, () => ({ x: r2() * W, y: r2() * H, d: .2 + r2(), ph: r2() * TAU, s: r2() * 1.5 + .4 }));
}
function resize() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; sky.width = W * DPR; sky.height = H * DPR; paintBack() }
addEventListener('resize', resize);

const narrow = () => W <= 800;
const SKY_ROTATION = .034;
const cam = { yaw: .5, pitch: -.18, vyaw: 0, vpitch: 0 };
const st = { cx: 0, cy: 0, r: 0 };
let sel = -1, hover = -1, drag = null, dragMoved = 0, active = null, dragging = false;
const mouse = { x: -999, y: -999, px: 0, py: 0 };
const onSky = () => document.body.hasAttribute('data-sky') && !document.body.hasAttribute('data-list');
let viewM = NOW_V, shownM = NOW_V;
const onHist = () => document.body.hasAttribute('data-hist');
const compactProfile=matchMedia('(max-width:559px) and (max-height:470px)');
const onMe=()=>document.body.hasAttribute('data-me') && !$('#me-stage').hidden && !compactProfile.matches;
function mapBounds(){
  const map=$('#sky-map').getBoundingClientRect();
  const sheet=sel>=0&&narrow()&&!sideways.matches;
  const bottom=sheet?Math.min(map.bottom,$('#card').getBoundingClientRect().top):map.bottom;
  return {left:map.left,right:map.right,top:map.top,bottom,width:map.width,height:Math.max(0,bottom-map.top)};
}
const sideways=matchMedia('(max-height:470px) and (min-width:560px)');
function stage() {
  const b=mapBounds();
  const radius=Math.min(b.width*.45,b.height*.49,420);
  return {cx:(b.left+b.right)/2,cy:b.top+b.height/2,r:Math.max(radius,1)};
}
function label(text, x, y, a = 1, size = 12, weight = 500, align = 'center') {
  gx.globalCompositeOperation = 'source-over';
  gx.font = `${weight} ${size}px "Golos Text",system-ui,sans-serif`; gx.textAlign = align; gx.textBaseline = 'middle';
  gx.shadowColor = TH.lblShadow; gx.shadowBlur = 8; gx.fillStyle = `rgba(${TH.ink},${a})`;
  gx.fillText(text, x, y); gx.fillText(text, x, y); gx.shadowBlur = 0; gx.globalCompositeOperation = TH.blend;
}
function dashedOrbit(cx, cy, rx, ry, rot, a, dash, t) {
  gx.save(); gx.setLineDash(dash); gx.lineDashOffset = -t * 6; gx.strokeStyle = rgba(TH.orbit, a); gx.lineWidth = 1;
  gx.beginPath(); gx.ellipse(cx, cy, rx, ry, rot, 0, TAU); gx.stroke(); gx.restore();
}

let last = performance.now(), T0 = last, shoot = null;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const t = still ? 0 : (now - T0) / 1000, k = still ? 1 : 1 - Math.pow(.0012, dt);
  const target = onSky() ? stage() : st;
  if (!onSky()) st.r=0; else if (!st.r) Object.assign(st, target);
  for (const p of ['cx', 'cy', 'r']) st[p] = lerp(st[p], target[p], k);
  gx.setTransform(DPR, 0, 0, DPR, 0, 0); gx.globalCompositeOperation = 'source-over';
  const mx = mouse.x < 0 ? 0 : mouse.x / W - .5, my = mouse.y < 0 ? 0 : mouse.y / H - .5;
  mouse.px = lerp(mouse.px, still ? 0 : mx, k * .5); mouse.py = lerp(mouse.py, still ? 0 : my, k * .5);
  gx.drawImage(back, -W * .08 - mouse.px * 24, -H * .08 - mouse.py * 24);
  gx.globalCompositeOperation = TH.blend;
  for (const s of bgStars) glow(s.x - mouse.px * 46 * s.d, s.y - mouse.py * 46 * s.d, s.s * 4 * s.d, TH.star, (.25 + .45 * Math.abs(Math.sin(t * .6 * s.d + s.ph))) * TH.bgA);
  if (TH.shoot && !still && !shoot && Math.random() < dt * .15) shoot = { x: W * (.3 + Math.random() * .7), y: H * Math.random() * .4, life: 0 };
  if (shoot) {
    shoot.life += dt * 1.3;
    const x = shoot.x - shoot.life * 420, y = shoot.y + shoot.life * 190, gr = gx.createLinearGradient(x, y, x + 120, y - 54);
    gr.addColorStop(0, `rgba(215,235,255,${Math.sin(Math.min(1, shoot.life) * Math.PI)})`); gr.addColorStop(1, 'rgba(215,235,255,0)');
    gx.strokeStyle = gr; gx.lineWidth = 1.4; gx.beginPath(); gx.moveTo(x, y); gx.lineTo(x + 120, y - 54); gx.stroke();
    if (shoot.life > 1) shoot = null;
  }
  shownM = still ? viewM : lerp(shownM, viewM, 1 - Math.pow(.02, dt));
  if (onSky()) drawPeople(t, dt, k); else if (onHist()) {
    shownHistory=still||playing||Math.abs(historyTime-shownHistory)<.001?historyTime:lerp(shownHistory,historyTime,1-Math.pow(.00001,dt));
    zoom = lerp(zoom, decade ? 1 : 0, still ? 1 : k * .8); drawTime(t) } else if (onMe()) drawMe(t, dt, k);
  gx.globalCompositeOperation = 'source-over';
  requestAnimationFrame(frame);
}

// Recompute connections only when the target or group changes, not on each frame.
let linkedPeople = [];
function eligiblePeer(p) {
  return present(p, monthIdx(viewM)) && (!active || active.has(p.i)) && presence(p, viewM) > .5;
}
function previewPeer(i) {
  if (sel >= 0 || hover === i) return;
  hover = i;
  refreshSkyTies();
}
function refreshSkyTies() {
  const who = sel >= 0 ? sel : hover;
  if (who < 0 || !onSky()) { linkedPeople = []; return }
  const owner = people[who];
  if (!eligiblePeer(owner)) {
    if (sel >= 0) closeCard();
    else { hover = -1; linkedPeople = [] }
    return;
  }
  const peers = people.filter(p => p !== owner && eligiblePeer(p));
  let topics = owner.interests, caption = 'Похожие интересы';
  if (owner.me && !topics.length) {
    // Match locally, without adding inferred interests to the public profile.
    topics = topicsFromText(habits.map(h => h.name).join(' '));
    caption = 'По твоим привычкам';
  }
  let choices = peers.map(p => ({p, score: topics.filter(t => p.interests.includes(t)).length}))
    .filter(c => c.score);
  if (!choices.length && owner.me) {
    caption = 'С кем можно познакомиться';
    choices = peers.map(p => ({p, score: 0}));
  }
  // Break ties in 3D so rotating the sky never changes the ranking.
  const anchors = [owner];
  while (choices.length && anchors.length < 6) {
    let best = 0, top = -1;
    choices.forEach(({p, score}, i) => {
      const room = Math.min(...anchors.map(a => Math.hypot(p.x-a.x,p.y-a.y,p.z-a.z)));
      const rank = score + room / 3;
      if (rank > top) { top = rank; best = i }
    });
    anchors.push(choices.splice(best, 1)[0].p);
  }
  linkedPeople = anchors.slice(1);
  if (sel < 0) return;
  const el = $('#card .sky-ties');
  if (!el) return;
  el.hidden = !linkedPeople.length && !active;
  const names = linkedPeople.map(p => p.name).join(', ');
  el.replaceChildren(h('dt', {}, linkedPeople.length ? caption : 'Связи'),
    h('dd', {}, names || 'Сними фильтр или очисти поиск, чтобы увидеть связи'));
}
function drawPeople(t, dt, k) {
  if (!dragging) {
    cam.yaw += cam.vyaw; cam.pitch = clamp(cam.pitch + cam.vpitch, -.8, .8); cam.vyaw *= .93; cam.vpitch *= .93;
    if (!still) cam.yaw += dt * (sel < 0 ? SKY_ROTATION : .014);
  }
  const { cx, cy, r } = st;
  const bounds=mapBounds(),limitTop=bounds.top+9,limitBottom=bounds.bottom-9;
  skyLabels=[];
  if(bounds.height<35||bounds.width<40)return;
  const stretch=bounds.height<210?clamp(bounds.width*.41/r,1,4):1;
  const cY = Math.cos(cam.yaw), sY = Math.sin(cam.yaw), cP = Math.cos(cam.pitch), sP = Math.sin(cam.pitch);
  glow(cx, cy, r * .95, TH.center, .34); glow(cx, cy, 26 + Math.sin(t * .5) * 2, TH.centerCore, .55);
  dashedOrbit(cx,cy,r*stretch*1.12,r*.43,-.32/stretch,.36,[2,7],t*.3);
  dashedOrbit(cx,cy,r*stretch*.86,r*.98,.5/stretch,.22,[2,9],-t*.3);
  for (const L of people) {
    L.vis = presence(L, shownM); L.act = actAt(L, shownM);
    const x1 = L.x * cY - L.z * sY, z1 = L.x * sY + L.z * cY, y1 = L.y * cP - z1 * sP, z2 = L.y * sP + z1 * cP, p = 2.7 / (2.7 - z2);
    let x = cx + x1 * r * stretch * p * .98, y = cy + y1 * r * p * .98 + Math.sin(t * L.spin * .3 + L.ph) * 1.6;
    L.depth = clamp((z2 + 1.1) / 2.2, 0, 1);
    const hit = active ? (active.has(L.i) ? 1 : .13) : 1, shimmer = still ? 1 : .93 + .07 * Math.sin(t * .35 + L.ph);
    L.sx = x; L.sy = y; L.sr = (9 + 15 * p * p * .62) * (.58 + L.act * 1.1) * (active && active.has(L.i) ? 1.25 : 1);
    L.sa = (.45 + L.depth * .55) * hit * (.3 + .7 * L.act) * shimmer * L.vis;
  }
  const order = people.filter(L => L.vis > .02).sort((a, b) => a.depth - b.depth);
  // Gently separate coincident projections without changing anyone's 3D position.
  const visible=active?order.filter(p=>active.has(p.i)):order;
  const separation=clamp(r*Math.sqrt(stretch)*.18,14,26);
  for(let pass=0;pass<4;pass++){
    for(let i=0;i<visible.length;i++){
      const a=visible[i];
      for(let j=0;j<i;j++){
        const b=visible[j],dx=a.sx-b.sx,dy=a.sy-b.sy;
        if(Math.abs(dx)>=separation||Math.abs(dy)>=separation)continue;
        const d=Math.hypot(dx,dy),push=(separation-d)*.5*Math.min(a.vis,b.vis);
        if(push<=0)continue;
        const x=d<.001?push:push*dx/d,y=d<.001?0:push*dy/d;
        a.sx+=x;a.sy+=y;b.sx-=x;b.sy-=y;
      }
    }
  }
  for(const p of visible){
    p.sx=clamp(p.sx,bounds.left+12,bounds.right-12);
    p.sy=clamp(p.sy,bounds.top+9,bounds.bottom-9);
  }
  // Never pick a new star under a stationary mouse while the sky is rotating.
  if (hover >= 0 && Math.hypot(people[hover].sx - mouse.x, people[hover].sy - mouse.y) > 40) {
    previewPeer(-1);
    sky.style.cursor = 'grab';
  }
  const fi = sel >= 0 ? sel : hover;
  let nb = null;
  if (fi >= 0 && people[fi].vis > .5 && linkedPeople.length) {
    const A = people[fi];
    nb = new Set([fi]);
    for (const B of linkedPeople) {
      if (B.vis <= .5) continue;
      nb.add(B.i);
      const mx = (A.sx + B.sx) / 2 + (cx - (A.sx + B.sx) / 2) * .22, my = (A.sy + B.sy) / 2 + (cy - (A.sy + B.sy) / 2) * .22;
      const gr = gx.createLinearGradient(A.sx, A.sy, B.sx, B.sy);
      const lk = TH.dark ? 1 : .83; gr.addColorStop(0, ra(TH.link, .7 * lk)); gr.addColorStop(1, ra(TH.link, .38 * lk));
      gx.strokeStyle = gr; gx.lineWidth = 1.3;
      gx.beginPath(); gx.moveTo(A.sx, A.sy); gx.quadraticCurveTo(mx, my, B.sx, B.sy); gx.stroke();
      if (!still) { const u = (t * .3 + B.i * .13) % 1, v = 1 - u; glow(v * v * A.sx + 2 * v * u * mx + u * u * B.sx, v * v * A.sy + 2 * v * u * my + u * u * B.sy, 6, TH.link, .5 * (1 - u)) }
    }
  }
  for (const L of order) {
    const focus = L.i === fi;
    const dm = nb ? (nb.has(L.i) ? 1 : .26) : 1, near = nb && nb.has(L.i) && !focus ? 1.35 : 1;
    const big = (focus ? 1.50 : 1) * near * clamp(r/155,.54,1), lit = L.act, sa = L.sa * dm;
    if (TH.dark) {
      glow(L.sx, L.sy, L.sr * big * 1.05, L.color, sa * .9);
      glow(L.sx, L.sy, (2.8 + lit * 4.4) * big, TH.core, sa);
      if (!active||active.has(L.i)) glow(L.sx,L.sy,6,TH.core,.55*dm*L.vis);
      if (lit > .2) softRays(L.sx, L.sy, L.sr * 1.43 * (.6 + lit * .6) * big * (narrow() ? .85 : 1), L.color, .55 * (.4 + lit * .6) * sa);
      if (L.me) glow(L.sx, L.sy, L.sr * (1.7 + Math.sin(t * .6) * .12), TH.meGlow, .5 * L.sa);
    } else {
      // Keep even selected stars within the glow of an active profile tab.
      const halo = Math.min(37, L.sr * big);
      glow(L.sx, L.sy, halo, L.color, sa * .72);
      glow(L.sx, L.sy, halo * .65, L.color, sa * .75);
      if (L.me) {
        const pulse = .945 + .055 * Math.sin(t * .6);
        glow(L.sx, L.sy, Math.min(37, halo * 1.15) * pulse, TH.meGlow, .36 * L.sa);
      }
      const light = Math.min(1, sa * 1.36);
      orbitLight(L.sx, L.sy, Math.min(12, halo * .38), halo * .52, light, (.6 + .24 * lit) * light);
    }
    { const since = shownM - L.join; if (!L.ex && L.join > 0 && since >= 0 && since < .9) glow(L.sx, L.sy, L.sr * 2.2, TH.flash, .4 * (1 - since / .9)) }
    if (L.i === sel) {
      gx.strokeStyle = TH.ring; gx.lineWidth = 1.4; gx.beginPath();
      gx.arc(L.sx, L.sy, clamp(L.sr * .62 * Math.min(1,r/155), 8, 24), 0, TAU);
      gx.stroke();
    }
  }
  const labels=skyLabels;
  // In the resting sky the only permanent label is "Ты".
  const priority=L=>L.i===fi?3:L.me?2:1;
  for (const L of [...order].sort((a,b)=>priority(b)-priority(a)||a.i-b.i)) {
    const match = active && active.size<=5 && active.has(L.i), focus = L.i===fi;
    const named = fi>=0 ? nb?.has(L.i) : match;
    if (L.vis>.5 && (!active||active.has(L.i)) && (focus||L.me||named)) {
      const w=L.name.length*(focus?4.6:4)+3;
      const x=clamp(L.sx,bounds.left+w+6,bounds.right-w-6), d=focus&&sel>=0
        ? clamp(L.sr*.62*Math.min(1,r/155),8,24)+11 : clamp(L.sr*.58*Math.min(1,r/155),6,24)+10;
      const head=sel>=0?people[sel]:null;
      const candidates=[[x,L.sy+d],[x,L.sy-d],[x+w+12,L.sy],[x-w-12,L.sy],
        [x,L.sy+d+18],[x,L.sy-d-18],[x+w+12,L.sy+d],[x-w-12,L.sy-d]];
      const fits=([cx,cy],gap)=>{
        if(cy<limitTop||cy>limitBottom||cx-w<bounds.left+2||cx+w>bounds.right-2)return false;
        if(head&&!focus&&Math.hypot(Math.max(0,Math.abs(head.sx-cx)-w),head.sy-cy)<clamp(head.sr*.62*Math.min(1,r/155),8,24)+9)return false;
        if(labels.some(b=>Math.abs(cx-b.x)<b.w+w&&Math.abs(cy-b.y)<18))return false;
        return !visible.some(p=>p!==L&&p.vis>.5&&(!nb||nb.has(p.i))&&Math.abs(p.sx-cx)<w+gap*.6&&Math.abs(p.sy-cy)<gap);
      };
      const spot=candidates.find(p=>fits(p,12))||((focus||L.me||match)&&candidates.find(p=>fits(p,7)));
      if(spot){
        const [x,y]=spot;
        labels.push({x,y,w,i:L.i});
        label(L.name,x,y,focus || match || L.me ? .98 : .72, focus ? 14 : 12, focus ? 600 : 500);
      }
    }
  }
}

/* One calendar coordinate for graph, labels, hit testing and playback. */
const SPAN=historyEnd+2.35,LASTM=120;
const mlabels=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
let histBox=null,zoom=0,decade=false;
function setDecade(on){
  decade=on;
  if(on){stopPlay();setHistory(historyEnd);shownHistory=historyEnd}
  const b=$('#decade');
  b.setAttribute('aria-pressed',String(on));
  b.textContent=on?'Месяцы':'10 лет';
  b.title=on?'Вернуться к шкале по месяцам':'Показать путь группы за десять лет';
  b.setAttribute('aria-label',b.title);
}
$('#decade').onclick=()=>setDecade(!decade);
function histGeom(){
  const r=$('#hist-stage').getBoundingClientRect();
  const inset=clamp(r.width*.047,14,30),l=r.left+inset,w=r.width-inset*2;
  const band=clamp(r.height*.10,15,36);
  const cy=r.top+r.height*.48, A=Math.max(1,Math.min((r.height-2*band)/3.3, w*.34,190));
  const scale=zoom;
  const tx=v=>{
    const near=clamp(v/SPAN,0,1);
    const far=v<=historyEnd?v/historyEnd*.36:.36+(v-historyEnd)/(LASTM-historyEnd)*.64;
    return l+clamp(lerp(near,far,scale),0,1)*w;
  };
  return {r,l,w,cy,A,tx,top:cy-1.6*A-band*.46,bottom:cy+1.6*A+band*.48};
}
// Narrow the overlap for two meetings held in the same month.
const meetingSpread=meetingMonths.map((v,i)=>Math.min(.43,
  (v-(meetingMonths[i-1]??-Infinity))*.4,((meetingMonths[i+1]??Infinity)-v)*.4));
function threadY(L,v,cy,A){
  let pinch=0;
  for(let i=0;i<meetingMonths.length;i++){
    const d=(v-meetingMonths[i])/meetingSpread[i];
    if(Math.abs(d)<3)pinch=Math.max(pinch,Math.exp(-d*d));
  }
  const base=L.me?.12:((L.i*37)%41)/41*2-1;
  const offset=base+Math.sin(v/12*L.freq+L.ph)*.34+Math.sin(v/12*L.freq*.37+L.ph*2)*.2;
  return cy+offset*A*(1-pinch*.89);
}
// Sample each curve on a fixed grid. Moving the cursor only changes what is
// revealed, so the part of the curve already drawn cannot wobble or shift.
const samplesPerMonth=24,curveCache=new WeakMap();
function pastPath(person,from,to,chart){
  if(!curveCache.has(person)){
    const data=Float32Array.from({length:Math.ceil(historyEnd*samplesPerMonth)+1},
      (_,n)=>threadY(person,n/samplesPerMonth,0,1));
    curveCache.set(person,data);
  }
  const {tx,l,cy,A}=chart,data=curveCache.get(person);
  const dx=(tx(historyEnd)-l)/historyEnd/samplesPerMonth;
  gx.beginPath();
  gx.moveTo(tx(from),threadY(person,from,cy,A));
  const stop=to*samplesPerMonth;
  for(let i=Math.floor(from*samplesPerMonth)+1;i<stop;i++)gx.lineTo(l+dx*i,cy+A*data[i]);
  gx.lineTo(tx(to),threadY(person,to,cy,A));
  gx.stroke();
}
function drawTime(t){
  const g=histGeom(), {r,l,w,cy,A,tx}=g;
  if(r.width<60||r.height<48){histBox=null;return}
  histBox=g;
  const T=shownHistory,tight=w<520;
  gx.save();
  // Track actual text bounds, including the first/last tick during zoom.
  const occupied=[];
  function caption(text,x,y,a=1,size=12,weight=500){
    if(a<=.01)return;
    gx.font=weight+' '+size+'px "Golos Text",system-ui,sans-serif';
    const half=gx.measureText(text).width*.5+3;
    x=clamp(x,r.left+half+2,r.right-half-2);
    y=clamp(y,r.top+size*.7+2,r.bottom-size*.7-2);
    if(occupied.some(b=>Math.abs(x-b.x)<b.half+half+5&&Math.abs(y-b.y)<(size+b.size)*.6))return;
    occupied.push({x,y,half,size});
    label(text,x,y,a,size,weight);
  }
  function guide(x,alpha){
    gx.save();gx.globalCompositeOperation='source-over';gx.strokeStyle=TH.grid;gx.globalAlpha=alpha;
    gx.setLineDash([2,6]);gx.lineWidth=1;gx.beginPath();gx.moveTo(x,cy-A*1.35);gx.lineTo(x,cy+A*1.35);gx.stroke();gx.restore();
  }
  const yearA=clamp(1-zoom*2.7,0,1),tenA=clamp((zoom-.50)*2,0,1);
  if(yearA){
    const showYear=r.height>=138;
    const captionY=Math.min(g.bottom-(showYear?5:0),r.bottom-(showYear?28:11));
    const stride=w/SPAN>=41?1:w/SPAN>=21?2:3;
    for(let i=0;i<=Math.floor(historyEnd);i++){
      const x=tx(i),month=(firstMonth+i)%12;
      const printed=i%stride===0;
      guide(x,(month===0?.97:printed?.72:.29)*yearA);
      if(!printed)continue;
      caption(mlabels[month],x,captionY,.72*yearA,12);
      if(showYear&&(!i||!month)){
        const year=firstYear+Math.floor((firstMonth+i)/12);
        caption(String(year),x,captionY+16,.58*yearA,11);
      }
    }
    caption('Дальше',tx(SPAN),captionY,.80*yearA,12);
  }
  if(tenA&&r.height>66){
    if(r.height>=128&&T>=historyEnd-.01){
      const markerY=Math.max(r.top+12,cy-A*1.35-21);
      caption('Сейчас',tx(historyEnd),markerY,tenA*.78,tight?13:14,500);
    }
    const step=w<370?4:w<750?2:1;
    const years=[0,10,1];
    for(let i=1+step;i<10;i+=step)years.push(i);
    for(const i of years){
      const x=tx(i*12);
      guide(x,tenA);caption(String(firstYear+i),x,g.bottom,tenA*.76);
    }
  }
  const until=lerp(SPAN,LASTM,zoom);
  const futurePath=L=>{
    const y0=threadY(L,historyEnd,cy,A);
    // Keep the outer dotted paths clear of the caption and the year labels.
    const spread=A-.44*Math.abs(y0-cy);
    const dir=L.me?-.40:((L.i*37)%41)/41*2-1;
    const n=96;
    gx.beginPath();
    for(let i=0;i<=n;i++){
      const u=i/n,x=lerp(tx(historyEnd),l+w,u);
      const bend=dir+.32*Math.sin(L.ph+u*5+t*.12);
      const far=lerp(y0,cy,u)+Math.sin(Math.PI*u)*spread*bend;
      const y=lerp(threadY(L,lerp(historyEnd,until,u),cy,A),far,zoom);
      i?gx.lineTo(x,y):gx.moveTo(x,y);
    }
    gx.stroke();
  };
  gx.globalCompositeOperation='source-over';
  const futureAlpha=clamp(1-(historyEnd-T)/.28,0,1);
  for(const L of people){
    const start=L.join>0?skyOffset+L.join:0;
    const left=L.leave==null?Infinity:skyOffset+L.leave;
    const end=Math.min(T,left);
    const color=L.me?TH.meColor:L.color;
    if(start<T && end>start){
      gx.strokeStyle=rgba(color,L.me?.93:(L.ex&&left<=T?.16:.36));
      gx.lineWidth=L.me?2.1:1;
      pastPath(L,start,end,g);
      if(!still && L.i%3===0 && !(L.ex&&left<=T)){
        const v=lerp(start,end,(t*.067+L.aph)%1);
        glow(tx(v),threadY(L,v,cy,A),6,color,.9);
      }
    }
    if(!L.ex&&T<historyEnd && start<historyEnd){
      gx.lineWidth=1;gx.strokeStyle=rgba(color,.085);
      pastPath(L,Math.max(T,start),historyEnd,g);
    }
    if(!L.ex&&futureAlpha){
      gx.save();gx.setLineDash(L.me?[3,5]:[1.2,6]);gx.lineDashOffset=-t*4+L.i*1.12;
      gx.lineWidth=L.me?1.7:1;gx.strokeStyle=rgba(color,L.me?.84:.25);
      gx.globalAlpha=futureAlpha;futurePath(L);gx.restore();
    }
  }
  gx.globalCompositeOperation=TH.blend;
  if(futureAlpha)glow(l+w,cy,30+zoom*38+Math.sin(t*.55)*3,TH.future,.65*futureAlpha);
  const cursor=tx(T);
  gx.strokeStyle=TH.nowLine;gx.lineWidth=1;gx.beginPath();gx.moveTo(cursor,cy-A*1.35);gx.lineTo(cursor,cy+A*1.35);gx.stroke();
  for(const v of meetingMonths){
    const x=tx(v),passed=v<=T+.0001;
    if(passed){glow(x,cy,19,TH.spark,.73);glow(x,cy,5,TH.core,1)}
    gx.save();gx.globalAlpha=passed?1:.42;
    gx.beginPath();gx.arc(x,cy,passed?2.45:1.9,0,TAU);gx.fillStyle=TH.sparkCore;gx.fill();gx.restore();
  }
  const y=threadY(people[0],T,cy,A);
  glow(cursor,y,17,TH.core,.8);glow(cursor,y,5,TH.core,1);
  if(!tenA&&yearA>.01&&r.height>=100){
    const lx=cursor+14,ly=Math.min(cy-15,y-Math.min(22,A*.47));
    gx.save();gx.globalCompositeOperation='source-over';
    gx.font='600 13px "Golos Text",system-ui,sans-serif';gx.textAlign='center';gx.textBaseline='middle';
    gx.strokeStyle=TH.lblShadow;gx.globalAlpha=yearA*.88;gx.lineJoin='round';gx.lineWidth=3.5;
    gx.strokeText('Ты',lx,ly);gx.restore();
    caption('Ты',lx,ly,yearA,13,600);
  }
  gx.restore();
}
function histPick(px,py){
  if(!histBox || $('#hist-stage').clientHeight===0)return null;
  const {tx,cy}=histBox;let best=null,bd=24;
  for(const m of MEETINGS){
    const mt=meetT(m);
    const d=Math.hypot(tx(mt)-px,cy-py);
    if(d<bd){bd=d;best=m}
  }
  return best;
}

let skyLabels=[];
function pick(x, y) {
  const b=mapBounds();
  if(x<b.left||x>b.right||y<b.top||y>b.bottom||b.height<35)return -1;
  const name=skyLabels.find(p=>Math.abs(x-p.x)<p.w&&Math.abs(y-p.y)<10);
  let best = -1, bd = 1e9;
  for (const L of people) { const d = Math.hypot(L.sx - x, L.sy - y), lim = Math.max(26, L.sr * .8); if (L.vis > .5 && d < lim && d < bd && (!active || active.has(L.i))) { bd = d; best = L.i } }
  if(bd>6&&name&&(!active||active.has(name.i)))return name.i;
  return best;
}
sky.addEventListener('pointerdown', e => { if (!onSky()) return; drag = { x: e.clientX, y: e.clientY }; dragMoved = 0; dragging = true; sky.setPointerCapture(e.pointerId) });
sky.addEventListener('pointermove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  if (drag) { previewPeer(-1); const dx = e.clientX - drag.x, dy = e.clientY - drag.y; dragMoved += Math.abs(dx) + Math.abs(dy); cam.vyaw = -dx * .005; cam.vpitch = dy * .004; cam.yaw += cam.vyaw; cam.pitch = clamp(cam.pitch + cam.vpitch, -.8, .8); drag = { x: e.clientX, y: e.clientY }; hideHint(); return }
  const target = e.pointerType !== 'touch' && onSky() ? pick(e.clientX, e.clientY) : -1;
  previewPeer(target);
  sky.style.cursor = target >= 0 ? 'pointer' : 'grab';
});
sky.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; previewPeer(-1) });
const endDrag = e => { if (!drag) return; const was = dragMoved < 6; drag = null; dragging = false; if (was) { const i = pick(e.clientX, e.clientY); if (i >= 0) { openCard(i); hideHint() } else if (sel >= 0) closeCard() } };
sky.addEventListener('pointerup', endDrag); sky.addEventListener('pointercancel', () => { drag = null; dragging = false });
applyTheme(settings.theme); resize(); requestAnimationFrame(frame);


/* The same projected position drives both the star and its tab.
   Use a shared phase so that the four targets never overtake each other. */
const ME_SECTIONS=[['about','О себе'],['goals','Цели'],['habits','Привычки'],['homework','Задания'],['notes','Заметки']];
const profileStage=$('#me-stage');
let profileLayout=null,orbitPaths=[],mePlanets=[],orbitPhase=0;
let pointerNear=false,pressed=false,holdUntil=0;
function projectOrbit(o,a){
  const c=Math.cos(a),s=Math.sin(a);
  const k=o.offset/Math.hypot(o.b*c,o.a*s);
  const u=c*(o.a+o.b*k),v=s*(o.b+o.a*k);
  return {x:u*o.cos-v*o.sin,y:u*o.sin+v*o.cos};
}
function ringPath(a,b,tilt,offset){
  const o={a,b,offset,cos:Math.cos(tilt),sin:Math.sin(tilt),path:new Path2D()};
  for(let i=0;i<360;i++){
    const p=projectOrbit(o,i*TAU/360);
    if(i)o.path.lineTo(p.x,p.y);else o.path.moveTo(p.x,p.y);
  }
  o.path.closePath();
  return o;
}
function alignTabs(){
  if(!profileLayout)return;
  for(const p of mePlanets){
    const point=projectOrbit(orbitPaths[p.idx],p.a+orbitPhase);
    p.x=profileLayout.cx+point.x;p.y=profileLayout.cy+point.y;
    p.btn.style.transform='translate3d('+(p.x-profileLayout.halfWidth)+'px,'+(p.y-13)+'px,0)';
  }
}
function placeOrbits(){
  const b=profileStage.getBoundingClientRect();
  if(!b.width||!b.height)return;
  const small=b.height<205;
  const halfWidth=profileStage.querySelector('button').offsetWidth/2;
  const rx=Math.min(b.width/2-halfWidth,b.height*1.04),ry=Math.min(b.height/2-(small?26:31),rx*1.13);
  const tilt=small?-.065:-.10;
  profileLayout={halfWidth,cx:b.width/2,cy:b.height/2-9,height:b.height,width:b.width};
  // The straight sides of a flat ellipse need the same clearance as its ends.
  const gap=Math.min(29,.27*Math.min(rx,ry));
  const ring=d=>ringPath(rx-gap,ry-gap,tilt,d);
  orbitPaths=[ring(gap),ring(0)];
  mePlanets=ME_SECTIONS.map(([key,name],i)=>({
    i,key,name,a:-Math.PI*.7+i*TAU/ME_SECTIONS.length,idx:i%2,
    btn:$('#me-tabs [data-k="'+key+'"]')
  }));
  alignTabs();
}
new ResizeObserver(placeOrbits).observe(profileStage);
profileStage.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;
  const b=profileStage.getBoundingClientRect();
  pointerNear=mePlanets.some(p=>Math.abs(p.x-e.clientX+b.left)<58&&Math.abs(p.y+8-e.clientY+b.top)<44);
});
profileStage.addEventListener('pointerleave',()=>{pointerNear=false});
profileStage.addEventListener('pointerdown',()=>{pressed=true;holdUntil=performance.now()+700});
for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>{pressed=false});
function drawMe(t,dt){
  const box=profileStage.getBoundingClientRect();
  if(!box.height)return;
  if(!profileLayout || profileLayout.height!==box.height || profileLayout.width!==box.width)placeOrbits();
  const {cx,cy}=profileLayout,x=box.left+cx,y=box.top+cy;
  const focused=profileStage.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
  if(!still&&!pressed&&!focused&&!pointerNear&&!$('#me').querySelector('input:focus,textarea:focus')&&performance.now()>=holdUntil){
    orbitPhase=(orbitPhase+SKY_ROTATION*dt)%TAU;
    alignTabs();
  }
  gx.save();
  const wave=still?.45:(1-Math.cos(t*TAU/3.6))*.5;
  gx.globalCompositeOperation=TH.blend;
  glow(x,y,cy*1.14,TH.center,TH.dark?.31:.24);
  gx.save();gx.translate(x,y);
  gx.strokeStyle=rgba(TH.orbit,.31);
  gx.lineWidth=.85;
  for(const o of orbitPaths)gx.stroke(o.path);
  gx.restore();
  for(const L of people){
    if(L.me||L.ex)continue;
    const a=L.ph+t*.013*L.spin,d=.78+(L.i*13%25)/25*.22;
    glow(x+Math.cos(a)*cx*d,y+Math.sin(a)*cy*d,4.6,TH.star,.15+L.act*.25);
  }
  const size=Math.min(1,box.height/212);
  glow(x,y,(40+wave*26)*size,TH.meGlow,.55+.39*wave);
  if(!TH.dark)glow(x,y,(27+wave*14)*size,TH.center,.92);
  softRays(x,y,(20+wave*13)*size,TH.core,.55+.36*wave);
  glow(x,y,(8.5+wave*5)*size,TH.core,1);
  for(const p of mePlanets){
    const active=p.key===meTab,px=box.left+p.x,py=box.top+p.y;
    const pulse=still?0:Math.sin(t*1.1+p.i);
    const o=orbitPaths[p.idx];
    for(let i=1;i<=27;i++){
      const point=projectOrbit(o,p.a+orbitPhase-i*.014);
      glow(x+point.x,y+point.y,3.8-i*.09,TH.orbit,(1-i/27)*(active?.58:.32));
    }
    glow(px,py,active?37+pulse*3:21+pulse*2,TH.meGlow,active?.97:.72);
    if(!TH.dark)glow(px,py,active?21:15,TH.center,.96);
    orbitLight(px,py,active?12:8,active?19:11,1,active?.84:.68);
    if(active) {
      gx.save();gx.lineWidth=1;gx.strokeStyle=rgba(TH.dark?TH.core:TH.orbit,.73);
      gx.beginPath();gx.arc(px,py,10,0,TAU);gx.stroke();gx.restore();
    }
  }
  gx.restore();
}
/* ---------- helpers ---------- */
function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const k in props) { const v = props[k]; if (v == null) continue; if (k === 'class') e.className = v; else if (k === 'innerHTML') e.innerHTML = v; else if (k.startsWith('on')) e[k] = v; else if(k.startsWith('aria-')) e.setAttribute(k,String(v)); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v) }
  kids.flat().forEach(c => c != null && c !== false && e.append(c.nodeType ? c : document.createTextNode(c)));
  return e;
}
const X_ICON = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const BACK_ICON = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
const PREP = /(^|[\s(«"„])(в|во|на|до|с|со|и|а|но|по|за|для|не|к|ко|о|об|у|из|от|что|как|уже|же|ли|бы|или|про|без|при|над|под|ни)\s+/gi;
const nb = s => s.replace(PREP,'$1$2\u00a0').replace(PREP,'$1$2\u00a0');
function fix(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && (/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentElement.tagName) || n.parentElement.closest('.note-copy,.note-page h2,.archive-row>p')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const a = []; while (w.nextNode()) a.push(w.currentNode);
  a.forEach(n => { const v = nb(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v });
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) fix(n); else if (n.nodeType === 3) { const v = nb(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v } }))).observe(document.body, { childList: true, subtree: true });
const fmt = n => String(Math.round(n * 100) / 100).replace('.', ',');
const lc = s => s ? s[0].toLowerCase() + s.slice(1) : s;
const plural = (n, a, b, c) => { const m = n % 100, d = n % 10; return m > 10 && m < 15 ? c : d === 1 ? a : d > 1 && d < 5 ? b : c };
let toastT;
function dismissToast(){clearTimeout(toastT);const t=$('#toast');t.classList.remove('on');t.textContent=''}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400) }
function hideHint() {}
const tgApp = window.Telegram && window.Telegram.WebApp; if (tgApp) { tgApp.ready(); tgApp.expand() }

/* ---------- pages and tabs ---------- */
let grp = 'sky', meTab = 'about', entry = null;
function syncSky() { document.body.toggleAttribute('data-me', document.body.dataset.page === 'me'); const g = document.body.dataset.page === 'group'; document.body.toggleAttribute('data-sky', g && grp === 'sky'); document.body.toggleAttribute('data-hist', g && grp === 'hist'); placeTime() }
function placeTime() { const t = $('#time'); if (!t) return; const host = grp === 'hist' ? $('#hist-main') : $('#pane-sky'), ref = grp === 'hist' ? $('#hist-scroll') : null; if (t.parentNode !== host) host.insertBefore(t, ref) }
function go(id, keepCard) {
  if(entry&&!closeEntry(false))return;
  dismissToast();
  if (playing) stopPlay();
  if (id!=='me' && (!$('#pane-set').hidden||!$('#pane-archive').hidden))showSettings(false,false);
  $('#settings-open').hidden=id!=='me'||$('#me-stage').hidden;
  if(id!=='me'){pointerNear=false;pressed=false}
  document.body.dataset.page = id;
  $$('main>section').forEach(s => s.hidden = s.dataset.s !== id);
  $$('nav button').forEach(b => b.dataset.go === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (!keepCard) closeCard(false);
  syncSky();
  document.title=($('nav button[aria-current]').textContent.trim())+' — Небо Поколения';
  const hd = document.querySelector('main>section[data-s='+id+']'); hd.tabIndex = -1; hd.focus({ preventScroll: true });
}
$$('nav button').forEach(b => b.onclick = () => go(b.dataset.go));
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#card').hidden) { e.preventDefault(); closeCard() } });
function tabs(boxId, items, panePrefix, onPick) {
  const box = $('#' + boxId); let cur = items[0][0];
  const set = (k, focus) => {
    if(cur!==k)dismissToast();
    cur = k;
    items.forEach(([key]) => { $('#' + panePrefix + key).hidden = key !== k });
    $$('#' + boxId + ' button').forEach(b => { const on = b.dataset.k === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus() });
    onPick(k);
  };
  items.forEach(([k, l]) => box.append(h('button', { type: 'button', role: 'tab', 'data-k': k, 'aria-controls': panePrefix + k, onclick: () => set(k), onkeydown: e => {
    if(e.key==='Home'||e.key==='End'){e.preventDefault();set(items[e.key==='Home'?0:items.length-1][0],true);return}
    const i = items.findIndex(x => x[0] === cur), d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); set(items[(i + d + items.length) % items.length][0], true) } } }, l)));
  for(const [key] of items){
    const tab=box.querySelector('[data-k="'+key+'"]');
    tab.id=boxId+'-'+key;
    $('#'+panePrefix+key).setAttribute('aria-labelledby',tab.id);
  }
  return set;
}

const setGroup=tabs('group-tabs',[['sky','Небо'],['hist','История']],'pane-',k=>{
  const change=grp!==k;
  if(change)closeCard();
  grp=k;
  syncSky();
  if(change)configureTimeline(grp==='hist');
  if(grp==='hist')showMeetList();
});
const setNews=tabs('news-tabs',[['events','Мероприятия'],['other','Объявления']],'pane-',()=>showNewsList());
const pickMe=tabs('me-tabs',ME_SECTIONS,'pane-',k=>{meTab=k});
$('#me-tabs [data-k=homework]').setAttribute('aria-label','Домашние задания');
function setMe(k,focus=false){
  if(entry&&!closeEntry(false))return;
  if(!$('#pane-set').hidden||!$('#pane-archive').hidden)showSettings(false,false);
  pickMe(k,focus);
}
function showSettings(show,focus=true){
  dismissToast();
  if(!show)closePasswordForm();
  const btn=$('#settings-open');
  $('#pane-set').hidden=!show;
  $('#pane-archive').hidden=true;
  $('#archive-open').setAttribute('aria-expanded','false');
  $('#me-stage').hidden=show;
  $('#pane-'+meTab).hidden=show;
  btn.hidden=show||document.body.dataset.page!=='me';
  btn.setAttribute('aria-expanded',String(show));
  if(show)$('#pane-set').scrollTop=0;
  if(focus)(show?$('#settings-back'):btn).focus({preventScroll:true});
}
$('#settings-open').onclick=()=>showSettings(true);
$('#settings-back').onclick=()=>showSettings(false);
setGroup('sky');setMe('about');setNews('events');

/* ---------- news ---------- */
const fmtTag = f => h('span', { class: 'fmt ' + (f === 'Онлайн' ? 'on' : 'off') }, f);
/* An event has one personal status. Legacy announcement bookmarks never count as events. */
function readEventChoices() {
  const saved=store.get('eventChoices',null);
  const old=saved===null ? store.get('going',{}) : null;
  const choices={};
  for(const {id} of NEWS){
    const value=saved?.[id] ?? (old?.[id]===true?'going':null);
    if(value==='going')choices[id]=value;
  }
  return choices;
}
let eventChoices=readEventChoices();
function paintEventStatus(label,value) {
  label.hidden=!value;
  label.replaceChildren();
  if(!value){delete label.dataset.state;return}
  label.dataset.state=value;
  label.append('Иду');
}
function eventAction(n) {
  const box=h('div',{class:'event-action'});
  const controls=h('div',{class:'event-controls'});
  const note=h('p',{class:'hint event-note',role:'status','aria-live':'polite'});
  const isGoing=h('span',{class:'confirmed-choice'});
  const yes=h('button',{class:'go',type:'button','data-go-id':n.id,onclick:()=>change('going',true)},'Я иду');
  const clear=h('button',{class:'clear-choice',type:'button',onclick:()=>change(null,true)},'Снять отметку');
  controls.append(yes,isGoing,clear);
  box.append(controls,note);
  if(n.reg){
    const reg=h('p',{id:'registration-info',class:'registration-info'},'Нужна отдельная регистрация. В демо форма недоступна');
    box.prepend(reg);
    yes.setAttribute('aria-describedby',reg.id);
  }
  function update(){
    const value=eventChoices[n.id];
    const confirmed=value==='going';
    yes.hidden=confirmed;
    clear.hidden=isGoing.hidden=!confirmed;
    isGoing.textContent=confirmed?'Иду':'';
    note.textContent=confirmed?'Отметка сохранена на этом устройстве':'Эту отметку видишь только ты';
    setRowStatus($('#going-'+n.id),value);
  }
  function change(value,moveFocus=false){
    const next={...eventChoices};
    if(value)next[n.id]=value;
    else delete next[n.id];
    if(!store.set('eventChoices',next)){
      note.textContent='Не удалось сохранить отметку на устройстве. Попробуй еще раз.';
      return;
    }
    eventChoices=next;
    update();
    if(moveFocus)(value==='going'?clear:yes).focus({preventScroll:true});
  }
  update();
  return box;
}

const rightMark=()=>h('span',{class:'to-detail','aria-hidden':'true',innerHTML:'<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>'});
function eventLabel(n){
  return h('div',{class:'day'+(!n.time?' month':'')},h('strong',{},n.day),h('small',{},n.mon));
}
function senderLabel(n){
  return h('div',{class:'day sender'},
    h('span',{class:'sender-star','aria-hidden':'true'},h('span',{class:'sender-core'})),h('small',{},n.contact[0]));
}
function listRow(n){
  const event=!!n.date;
  const label=event?eventLabel(n):senderLabel(n);
  label.id='date-'+n.id;
  const status=event?h('span',{'data-going':n.id,id:'going-'+n.id}):null;
  if(event)paintEventStatus(status,eventChoices[n.id]);
  const title=h('button',{class:'ecard-open',type:'button'},n.title);
  title.onclick=()=>openNews(n,title);
  const meta=h('div',{class:'meta',id:'meta-'+n.id});
  if(event){
    if(n.time)meta.append(h('time',{},n.time));
    meta.append(fmtTag(n.fmt));
  }else meta.textContent=n.text;
  title.setAttribute('aria-describedby',label.id+' '+meta.id+(n.reg?' reg-'+n.id:'')+(status&&!status.hidden?' '+status.id:''));
  return h('article',{class:event?'ecard':'ecard other'},label,h('div',{class:'ebody'},h('h2',{},title),meta,
    n.reg?h('span',{class:'reg-label',id:'reg-'+n.id},'Нужна регистрация'):null,status),rightMark());
}
function setRowStatus(el,value){
  paintEventStatus(el,value);
  const row=el.closest('.ecard');
  const label=row.querySelector('.day'),meta=row.querySelector('.meta');
  row.querySelector('.ecard-open').setAttribute('aria-describedby',label.id+' '+meta.id+(row.querySelector('.reg-label')?' '+row.querySelector('.reg-label').id:'')+(value?' '+el.id:''));
}
function renderNews(){
  $('#news-list').replaceChildren(...NEWS.map(listRow));
  $('#other-list').replaceChildren(...OTHER.map(listRow));
}
let previousEvent=null,previousOffset=0,newsOrigin=null;
function showNewsList(back=false){
  dismissToast();
  $('#news-detail').hidden=true;
  $('#news-list').hidden=false;
  $('#other-list').hidden=false;
  if(back&&newsOrigin?.isConnected){
    go('chat');newsOrigin.focus({preventScroll:true});newsOrigin.scrollIntoView({block:'nearest'});
  }else if(back&&previousEvent){
    const pane=previousEvent.closest('.pane');
    if(pane){pane.scrollTop=previousOffset;previousEvent.focus({preventScroll:true})}
  }
}
// Announcements show a contact. No message is composed or sent.
function announcementContact(n){
  const box=h('div',{class:'announcement-action'});
  const contact=h('span',{class:'contact-handle'},n.contact[1]);
  const copy=h('button',{class:'copy-contact',type:'button','aria-label':'Скопировать ник '+n.contact[1]},'Скопировать ник');
  const panel=h('div',{class:'contact-panel',id:'announcement-contact',hidden:true},
    h('h3',{},'Напиши '+n.to+' в Telegram'),
    h('div',{class:'contact-line'},contact,copy),h('p',{class:'hint'},'В демо указан вымышленный контакт'));
  const action=h('button',{class:'go',type:'button','aria-expanded':'false','aria-controls':panel.id},n.cta);
  action.onclick=()=>{
    panel.hidden=!panel.hidden;
    action.setAttribute('aria-expanded',!panel.hidden);
    if(!panel.hidden)panel.scrollIntoView({block:'nearest'});
  };
  copy.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(n.contact[1]);
      toast('Ник скопирован');
    }catch{
      const range=document.createRange(),selection=window.getSelection();
      range.selectNodeContents(contact);
      selection.removeAllRanges();selection.addRange(range);
      toast('Ник выделен. Выбери «Скопировать»');
    }
  };
  box.append(action,panel);
  return box;
}

function openNews(n,from,origin=null) {
  newsOrigin=origin;
  const box=$('#news-detail'),ev=!!n.date;
  previousEvent=from;
  previousOffset=from.closest('.pane').scrollTop;
  const pane=ev?$('#pane-events'):$('#pane-other');
  pane.append(box);
  box.replaceChildren(
    h('button',{class:'back',type:'button',onclick:()=>showNewsList(true)},h('span',{innerHTML:BACK_ICON}),origin?'К чату':ev?'К мероприятиям':'К объявлениям'),
    h('h2',{id:'nd-t',tabindex:'-1'},n.title));
  if(ev){
    box.append(h('div',{class:'meta big'},h('span',{},n.date+(n.time?', '+n.time:'')),fmtTag(n.fmt)),
      ...n.desc.map(t=>h('p',{class:'desc'},t)),h('h3',{},n.fmt==='Онлайн'?'Где':'Адрес'),h('p',{},n.where));
  }else{
    box.append(h('p',{class:'desc'},n.desc),h('h3',{},n.heading),h('ul',{},n.need.map(x=>h('li',{},x))));
  }
  if(ev)box.append(h('h3',{},'Контакты'),h('p',{},n.contact[0]+', '+n.contact[1]),eventAction(n));
  else box.append(announcementContact(n));
  $('#news-list').hidden=true;$('#other-list').hidden=true;
  box.hidden=false;pane.scrollTop=0;$('#nd-t').focus({preventScroll:true});
}
renderNews();
/* ---------- sky: search, list, time ---------- */
let query = '', topicFilter = '';
const topicSel = $('#topic');
topicSel.append(h('option', { value: '' }, 'Все интересы'), ...INTERESTS.map(n => h('option', { value: n }, n)));
function setFilter() {
  if(sel>=0 && document.body.dataset.page==='group')closeCard(false);
  const qq = folded(query.trim());
  $('#people').scrollTop=0;
  if (!qq && !topicFilter) active = null;
  else {
    const qt = topicsFromText(qq);
    active = new Set(people.filter(p => {
      if (topicFilter && !p.interests.includes(topicFilter)) return false;
      if (!qq) return true;
      return [p.name,p.tg,p.city,p.uni,p.help,p.now,...p.interests,p.me?meState.interestsText:'']
        .some(value=>value&&folded(value).includes(qq)) || qt.some(n => p.interests.includes(n));
    }).map(p => p.i));
  }
  hover=-1;
  renderList();
  refreshSkyTies();
}
function renderList() {
  const box = $('#people'), on = $('#mode').hasAttribute('data-on');
  box.hidden = !on; document.body.toggleAttribute('data-list', on); box.replaceChildren();
  const month=monthIdx(viewM);
  const members=people.filter(p=>present(p,month));
  const list=members.filter(p=>!active||active.has(p.i));
  const q=folded(query.trim());
  if(q)list.sort((a,b)=>Number([folded(b.name),folded(b.tg)].includes(q))-Number([folded(a.name),folded(a.tg)].includes(q)));
  const count=active?list.length+' из '+members.length:members.length+' '+plural(members.length,'человек','человека','человек');
  $('#time-count').textContent=count;
  $('#list-meta').hidden=!on;
  $('#latest').hidden=month===NOW_M;
  $('#list-count').textContent=MONTHS[month]+' 2026, '+count;
  $('#no-people').hidden=on||!!list.length;
  if(!on)return;
  if(!list.length)box.append(h('p',{class:'empty-state'},'Никого не нашли. Попробуй изменить запрос или фильтр'));
  for(const p of list){
    const detail=[p.tg,p.city,p.uni,p.help,p.now].find(v=>q&&v&&folded(v).includes(q));
    const interests=p.me&&meState.interestsText?meState.interestsText:p.interests.slice(0,2).join(', ');
    box.append(h('button',{type:'button','data-person':p.i,onclick:()=>openCard(p.i)},
      h('i',{'aria-hidden':'true',style:'--c:var(--'+(p.me?'hm':'h'+p.hi)+')'}),
      h('b',{},p.me?'Ты':p.name),h('span',{},detail||interests),rightMark()));
  }
}
$('#latest').onclick=()=>{setMonth(NOW_V,true);$('#people').scrollTop=0;$('#mode').focus({preventScroll:true})};
$('#find').oninput=e=>{query=e.target.value;setFilter()};
$('#find').onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){
    e.preventDefault();
    if(!$('#mode').hasAttribute('data-on'))$('#mode').click();
    ($('#people button')||$('#mode')).focus();
  }
};
topicSel.onchange=()=>{topicFilter=topicSel.value;setFilter()};
const listIcon=$('#mode svg').outerHTML;
const skyIcon='<svg viewBox="0 0 24 24"><path d="M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10Z"/></svg>';
function viewSwitch(b,icon,label,description){
  b.innerHTML=icon;
  b.append(h('span',{},label));
  b.setAttribute('aria-label',description);
  b.title=description;
}
$('#mode').onclick=e=>{
  if(sel>=0)closeCard(false);
  const b=e.currentTarget,on=b.toggleAttribute('data-on');
  b.setAttribute('aria-pressed',String(on));
  viewSwitch(b,on?skyIcon:listIcon,on?'К звездам':'Список',on?'К звездам':'Список участников');
  stopPlay();renderList();
};

let playing = false, lastTs = 0, shownIdx = -1, playHandle;
const names = a => a.length > 3 ? a.slice(0, 3).map(p => p.name).join(', ') + ` и еще ${a.length - 3}` : a.map(p => p.name).join(', ');
/* The two columns stay in place as the month changes. */
function showChanges(month,joined,left) {
  const box=$('#time-diff');
  box.replaceChildren();
  if(month===0){box.append(h('span',{class:'group-start'},'Группа собралась'));return}
  const change=(title,people,add)=>{
    const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.5" cy="7.5" r="3.7"/><path d="M2 20v-1.3c0-2.8 2.9-4.8 6.5-4.8s6.5 2 6.5 4.8V20M15.5 10H22'+(add?'M18.75 6.75v6.5':'')+'"/></svg>';
    if(!people.length)return;
    const label=h('span',{class:'change-label'},title);
    const list=h('strong',{},names(people));
    box.append(h('span',{class:'change '+(add?'enter':'leave')},h('span',{class:'change-icon',innerHTML:icon}),label,list));
  };
  change('Пришли',joined,true);
  change('Вышли',left,false);
  if(!joined.length&&!left.length)box.append(h('span',{class:'map-hint'},'Нажми на звезду, чтобы открыть карточку'));
}

const monthIdx = v => clamp(Math.floor(v + .0001), 0, NOW_M);
function setMonth(v, force) {
  viewM = clamp(v, 0, NOW_V);
  const sl = $('#slider'); sl.value = viewM; sl.style.setProperty('--p', (viewM / NOW_V * 100) + '%');
  hover=-1;
  refreshSkyTies();
  const m = monthIdx(viewM); if (m === shownIdx && !force) return; shownIdx = m;
  sl.setAttribute('aria-valuetext', MONTHS[m] + ' 2026');
  $('#time-label').textContent = MONTHS[m] + ' 2026';
  const joined=people.filter(p=>!p.ex && p.join===m && m>0);
  const left=people.filter(p=>p.ex && p.leave===m);
  showChanges(m,joined,left);
  if (sel >= 0 && !present(people[sel], m)) closeCard();
  renderList();
}
// The thumb moves continuously. Only the caption changes at an event boundary.
const eventTitleButton=$('#current-event'),timelineInput=$('#slider');
const timeLabel=$('#time-label'),timeDate=$('#event-date'),timeCount=$('#time-count');
function setHistory(v,force=false){
  historyTime=clamp(v,historyStart,historyEnd);
  const fraction=(historyTime-historyStart)/(historyEnd-historyStart||1);
  timelineInput.value=String(historyTime);
  timelineInput.style.setProperty('--p',fraction*100+'%');
  let i=lastEvent;
  while(i>0&&meetingMonths[i]>historyTime+1e-6)i--;
  if(i===eventIndex&&!force)return;
  eventIndex=i;
  const event=MEETINGS[i],date=meetDate(event);
  timeLabel.textContent=event.title;
  timeDate.dateTime=event.date;timeDate.textContent=date;
  eventTitleButton.setAttribute('aria-label','Открыть мероприятие «'+event.title+'», '+date);
  timelineInput.setAttribute('aria-valuetext',event.title+', '+date+', '+(i+1)+' из '+MEETINGS.length);
}
function selectEvent(index){
  setHistory(meetingMonths[clamp(index,0,lastEvent)]);
  shownHistory=historyTime;
}
function configureTimeline(events){
  stopPlay();
  setDecade(false);zoom=0;
  eventTitleButton.hidden=!events;
  $('#time label[for="slider"]').textContent=events?'История группы по месяцам':'Месяц';
  timelineInput.step=events?'any':'0.01';
  timelineInput.min=events?historyStart:0;
  timelineInput.max=events?historyEnd:NOW_V;
  if(events){
    timelineInput.removeAttribute('aria-describedby');
    eventTitleButton.prepend(timeLabel);
    shownHistory=historyTime;setHistory(historyTime,true);
  }else{
    timelineInput.setAttribute('aria-describedby','time-diff');
    timeCount.before(timeLabel);
    shownM=viewM;setMonth(viewM,true);
  }
}
eventTitleButton.onclick=()=>openMeeting(MEETINGS[eventIndex].id,eventTitleButton);
const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 6.5v11l9-5.5z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24"><path d="M8 6v12M16 6v12"/></svg>';
$('#play').innerHTML=PLAY;
function stopPlay(){
  cancelAnimationFrame(playHandle);
  playing=false;
  $('#play').innerHTML=PLAY;
  $('#play').setAttribute('aria-label',grp==='hist'?'Проиграть историю мероприятий':'Проиграть год');
}
function tick(ts){
  if(!playing)return;
  const dt=clamp((ts-lastTs)/1000,0,.25);lastTs=ts;
  if(grp==='hist'){
    // Give the two October dates time to be read without pausing the thumb.
    let rate=1.15;
    for(let i=0;i<lastEvent;i++){
      const gap=meetingMonths[i+1]-meetingMonths[i];
      if(gap>=1.15)continue;
      const outside=Math.max(0,meetingMonths[i]-historyTime,historyTime-meetingMonths[i+1]);
      const u=clamp(outside/.36,0,1);
      rate=Math.min(rate,lerp(gap/1.2,1.15,u*u*(3-2*u)));
    }
    setHistory(historyTime+dt*rate);
    shownHistory=historyTime;
    if(historyTime>=historyEnd)return stopPlay();
  }else{
    setMonth(viewM+dt*1.15);
    if(viewM>=NOW_V)return stopPlay();
  }
  playHandle=requestAnimationFrame(tick);
}
timelineInput.oninput=e=>{
  stopPlay();
  if(grp==='hist'){
    if(decade)setDecade(false);
    setHistory(+e.target.value);
  }else setMonth(+e.target.value);
};
timelineInput.onkeydown=e=>{
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,PageUp:3,PageDown:-3}[e.key];
  if(!delta&&!['Home','End'].includes(e.key))return;
  e.preventDefault();stopPlay();
  if(grp==='hist'){
    if(decade)setDecade(false);
    if(e.key==='Home')setHistory(historyStart);
    else if(e.key==='End')setHistory(historyEnd);
    else if(Math.abs(delta)>1)setHistory(historyTime+delta);
    else if(delta>0&&eventIndex===lastEvent)setHistory(historyEnd);
    else selectEvent(eventIndex+delta);
    return;
  }
  const step=e.key==='Home'?0:e.key==='End'?NOW_M:clamp(monthIdx(viewM)+delta,0,NOW_M);
  setMonth(step===NOW_M?NOW_V:step+.85);
};
$('#play').onclick=()=>{
  if(playing)return stopPlay();
  if(grp==='hist'){
    if(decade)setDecade(false);
    if(historyTime>=historyEnd-.01)selectEvent(0);
  }else if(viewM>=NOW_V-.01){shownM=0;setMonth(0)}
  playing=true;$('#play').innerHTML=PAUSE;
  $('#play').setAttribute('aria-label','Остановить');
  lastTs=performance.now();playHandle=requestAnimationFrame(tick);
};
setMonth(NOW_V, true);

/* ---------- person card ---------- */
let lastFocus = null;
function openCard(i) {
  if (onSky() && !eligiblePeer(people[i])) return;
  stopPlay();
  if(GOALS_ENABLED)people[0].goals=goals.filter(g=>settings.visCard==='self'||g.vis==='group'||(settings.visCard==='mentor' && g.vis==='mentor')).map(g=>g.title);
  if ($('#card').hidden) lastFocus = document.activeElement;
  $$('#people [aria-current]').forEach(row=>row.removeAttribute('aria-current'));
  $('#people [data-person="'+i+'"]')?.setAttribute('aria-current','true');
  sel = i; hover = -1; renderCard(i); $('#card').hidden = false; $('#card').scrollTop=0; document.body.setAttribute('data-card', '');
  const t = $('#card-t'); if (t) t.focus({ preventScroll: true });
}
function closeCard(restore=true) {
  const card=$('#card'),was=!card.hidden;
  sel=hover=-1;linkedPeople=[];
  document.body.removeAttribute('data-card');
  card.hidden=true;card.replaceChildren();
  $('#people [aria-current]')?.removeAttribute('aria-current');
  if(was&&restore){
    const from=lastFocus?.isConnected&&lastFocus!==document.body?lastFocus:null;
    const target=from?.getClientRects().length?from:(onSky()?$('#mode'):null);
    if(target)target.focus({preventScroll:true});
  }
  lastFocus=null;
}
$('#card').addEventListener('keydown',e=>{
  if(e.key!=='Tab')return;
  const buttons=$$('#card button:not(:disabled)');
  const i=buttons.indexOf(document.activeElement);
  if(e.shiftKey&&i<=0){e.preventDefault();buttons.at(-1)?.focus()}
  else if(!e.shiftKey&&i===buttons.length-1){e.preventDefault();buttons[0]?.focus()}
});
document.addEventListener('pointerdown',e=>{
  if(sel>=0&&!$('#card').contains(e.target)&&!(e.target===sky&&onSky()))closeCard(false);
},true);
function cardInterests(p){
  if(!p.me||!meState.interestsText?.trim())return p.interests;
  return meState.interestsText.split(/[,;\\n]+/).map(x=>x.trim()).filter(Boolean);
}
function renderCard(i) {
  const p = people[i], box = $('#card'); box.replaceChildren();
  box.append(h('div', { class: 'who' },
    h('i', { 'aria-hidden':'true',class: 'orb', style: `--c:${p.me ? 'var(--hm)' : 'var(--h' + p.hi + ')'};--o:${.5 + .5 * fillOf(p)}` }),
    h('h3', { id: 'card-t', tabindex: '-1' }, p.me ? 'Моя карточка' : p.name),
    h('button', { class: 'x', type: 'button', 'aria-label': 'Закрыть карточку', onclick: closeCard, innerHTML: X_ICON })));
  box.setAttribute('aria-labelledby', 'card-t');
  if(onSky()){
    box.append(h('dl',{class:'facts sky-ties'}));
    refreshSkyTies();
  }
  if(p.me)box.append(h('p',{class:'audience'},'Видимость — '+lc(VIS[settings.visCard]||VIS.self)));
  const displayed=cardInterests(p);
  const mine = people[0].interests, shared = p.me ? [] : p.interests.filter(n => mine.includes(n));
  const row = (t, v, empty) => h('div', {}, h('dt', {}, t), h('dd', empty ? { class: 'empty' } : {}, v));
  const tenure = p.ex ? `${p.join ? 'С ' + MG[p.join] + ' ' : ''}${p.join ? 'до' : 'До'} ${MG[p.leave]}` : p.join ? 'С ' + MG[p.join] : 'С января';
  box.append(h('p', { class: 'now' }, p.now || (p.me ? 'Пока не заполнено' : 'Пока не рассказал о себе')));
  box.append(h('dl', { class: 'facts' },
    row(shared.length ? `Общие интересы: ${shared.length}` : 'Интересы', !displayed.length ? 'Пока не указаны' : h('div', { class: 'tags' }, displayed.map(n => h('span', { class: 'tag' + (shared.includes(n) ? ' shared' : '') }, n)))),
    row('Может помочь', p.help || 'Пока не заполнено', !p.help),
    p.city ? row('Откуда', p.city) : null,
    p.uni ? row('Учеба', p.uni) : null,
    GOALS_ENABLED&&row('Цели', p.goals.length ? p.goals.join(', ') : 'Пока не внесены', !p.goals.length),
    row('Telegram', p.tg || 'Пока не указан', !p.tg),
    row('В группе', tenure)));
  if (p.me) box.append(h('button', { class: 'btn', type: 'button', onclick: () => { closeCard(); go('me'); setMe('about') } }, 'Править профиль'));
  else if (!p.ex) box.append(h('button', { class: 'btn', type: 'button', disabled: !p.tg, onclick: () => toast('В демо переход в Telegram отключен') }, 'Написать в Telegram'));
}

/* ---------- history and meetings ---------- */
function mark(text, q) {
  if (!q) return text; const out = [], low = folded(text), ql = folded(q); let i = 0, j;
  while ((j = low.indexOf(ql, i)) >= 0) { out.push(text.slice(i, j), h('mark', {}, text.slice(j, j + q.length))); i = j + q.length }
  out.push(text.slice(i)); return out;
}
const mText = m => folded([m.title,meetDate(m),m.date, m.date.split('-').reverse().join('.'),m.short,m.place || '',m.keywords,...m.details].join(' '));
let historyList=false,meetingOrigin=null;
const chartIcon='<svg viewBox="0 0 24 24"><path d="M3 4v16h18M6 14l4-5 4 3 6-7"/></svg>';
$('#hist-mode').onclick=()=>{
  const results=historyList||!!$('#meet-q').value.trim();
  historyList=!results;
  if(results)$('#meet-q').value='';
  renderHist();
};
function renderHist(q=''){
  const qq=q.trim(),ql=folded(qq).replace(/\s+/g,' '),box=$('#hist-list');
  const searching=!!ql||historyList;
  viewSwitch($('#hist-mode'),searching?chartIcon:listIcon,searching?'График':'Список',searching?'График мероприятий':'Список мероприятий');
  $('#hist-main').classList.toggle('searching',searching);
  $('#hist-scroll').hidden=!searching;
  $('#hist-scroll').scrollTop=0;
  $('#meet-reset').hidden=!q.length;
  $('#meet-count').textContent='';
  box.replaceChildren();
  if(!searching)return;
  stopPlay();
  const found=MEETINGS.filter(m=>mText(m).includes(ql)).reverse();
  $('#meet-count').textContent=found.length?(ql?'Нашлось мероприятий':'Все мероприятия')+' — '+found.length:'Ничего не нашли';
  if(!found.length){
    box.append(h('p',{class:'empty-state'},'Попробуй другое слово или очисти поиск'));
    return;
  }
  const list=h('div',{class:'hist'});
  for(const x of found){
    const row=h('button',{class:'meetlink',type:'button',onclick:e=>openMeeting(x.id,e.currentTarget)},
      h('b',{},mark(x.title,qq)),h('span',{},mark(meetDate(x)+(x.place?', '+x.place:''),qq)));
    const extra=ql&&[x.short,...x.details].find(line=>folded(line).includes(ql));
    if(extra)row.append(h('em',{},mark(extra,qq)));
    list.append(row);
  }
  box.append(list);
}
$('#meet-reset').onclick=()=>{$('#meet-q').value='';renderHist();$('#meet-q').focus()};
$('#meet-q').oninput=e=>renderHist(e.target.value);
function showMeetList(restore=false){
  $('#hist-main').hidden=false;$('#meet-detail').hidden=true;placeTime();
  if(restore){
    const target=meetingOrigin?.isConnected?meetingOrigin:eventTitleButton;
    if(target.closest('#chat'))go('chat');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest'});
  }
  meetingOrigin=null;
}
function openMeeting(id,source=eventTitleButton){
  const m=MEETINGS.find(x=>x.id===id);
  if(!m)return;
  stopPlay();
  const fromChat=source.closest('#chat'),fromList=source.closest('#hist-list');
  const box=$('#meet-detail');
  box.replaceChildren(
    h('button',{class:'back',type:'button',onclick:()=>showMeetList(true)},h('span',{innerHTML:BACK_ICON}),
      fromChat?'К чату':fromList?'К списку мероприятий':'К истории'),
    h('h2',{id:'md-t',tabindex:'-1'},m.title),
    h('time',{datetime:m.date},meetDate(m)+(m.place?', '+m.place:'')),
    h('p',{class:'event-lead'},m.short),...m.details.map(s=>h('p',{class:'event-text'},s)),
    h('button',{class:'btn',type:'button',onclick:()=>{
      showMeetList();go('chat');ask_('Что было на мероприятии «'+m.title+'» '+meetDate(m)+'?',m);
    }},'Спросить в чате'));
  go('group',true);setGroup('hist');
  if(source!==eventTitleButton||m!==MEETINGS[eventIndex])selectEvent(MEETINGS.indexOf(m));
  meetingOrigin=source;
  $('#hist-main').hidden=true;box.hidden=false;box.scrollTop=0;
  $('#md-t').focus({preventScroll:true});
}
renderHist();
$('#hist-stage').onclick=e=>{
  const m=histPick(e.clientX,e.clientY);
  if(m){selectEvent(MEETINGS.indexOf(m));openMeeting(m.id)}
};
$('#hist-stage').onmousemove=e=>{
  $('#hist-stage').style.cursor=histPick(e.clientX,e.clientY)?'pointer':'default';
};

/* ---------- chat ---------- */
const log = $('#log');
let answerSeq = 0;
function reply(q, meet) {
  const clean = s => folded(s).replace(/\s+/g, ' ').trim();
  const t = clean(q);
  // Match a past event before interpreting the common title «Встреча группы» as a future date.
  const key=topicsFromText(t)[0],recent=[...MEETINGS].reverse();
  const byID=id=>MEETINGS.find(m=>m.id===id);
  const eventSource=m=>({label:m.title+', '+meetDate(m),meet:m.id});
  const withDate=recent.find(m=>t.includes(clean(meetDate(m)))||t.includes(m.date)||t.includes(m.date.split('-').reverse().join('.')));
  const when=recent.find(m=>t.includes(clean(meetDate(m).slice(0,-5))));
  const historic=/прошел|прош[лш]|состоял|был[оаи]? |вчера|вспом|перв[аоуе]|последн|ранее|обсуждал|решил|истори|2025|итог[иа] встреч/.test(t);
  const futureName=NEWS.find(n=>n.id!=='n4'&&t.includes(clean(n.title)));
  const named=recent.find(m=>m.title!=='Встреча группы'&&t.includes(clean(m.title)));
  const future=meet||withDate||when||named?null:futureName||
    (/феврал|когда (?:будет )?(?:следующая )?встреча группы/.test(t)&&!historic?NEWS.find(n=>n.id==='n4'):
    /новогодн|нов[ыо]м? год|28 декабря/.test(t)&&!historic?NEWS.find(n=>n.id==='n3'):
    /разговорн.+клуб|20 декабря/.test(t)?NEWS.find(n=>n.id==='n1'):
    /созвон.+мал|22 декабря/.test(t)?NEWS.find(n=>n.id==='n2'):
    /(?:ближайш|следующ|предстоящ).*(встреч|мероприят|событи)|когда (?:будет )?встреч/.test(t)&&!historic?NEWS[0]:null);
  if(future){
    const stamp=future.date+(future.time?', '+future.time:'');
    return {text:future.title+' — '+stamp+', '+lc(future.fmt)+(future.reg?', по отдельной регистрации':''),event:future};
  }
  let meeting=meet||withDate||when||named;
  if(!meeting){
    if(/т[ -]?банк/.test(t))meeting=byID('tbank');
    else if(/гэс|знакомств.*(?:нов|октябр)/.test(t))meeting=byID('ges');
    else if(/театр|спектакл/.test(t))meeting=byID('theatre');
    else if(/годовщин|первый год группы/.test(t))meeting=byID('anniversary');
    else if(/новогодн|нов[ыо]м? год/.test(t)&&historic)meeting=byID('newyear');
    else if(/презентаци.*малых групп/.test(t))meeting=byID('teams');
    else if(/перв(ой|ую|ая|ое|ом).*(встреч|мероприят)/.test(t))meeting=MEETINGS[0];
    else if(/последн.*(встреч|мероприят|событи)|(?:встреч|мероприят).*последн/.test(t))meeting=recent[0];
    else if(/встреч|мероприят|событи/.test(t)){
      const month=recent.find(m=>t.split(/[^а-я]+/).some(word=>word.startsWith(clean(MONTHS[+m.date.slice(5,7)-1]).slice(0,3))));
      if(month)meeting=month;
      else if(!key&&/^(встреча группы|что (?:решили|было|обсуждали) на встрече(?: группы)?)\??$/.test(t))meeting=recent[0];
    }
  }
  if(meeting){
    const dated=/когда|какого числа|какой дат/.test(t);
    const withDay=s=>dated?meetDate(meeting)+' года '+lc(s):s;
    return {text:withDay(meeting.short),preview:withDay(meeting.preview||meeting.short),details:meeting.details,source:eventSource(meeting)};
  }
  if(/(?:домашн[а-я]* (?:задан|работ)|домашк|(?:^|\s)дз(?:\s|$|[?.!]))/.test(t))return {text:'Домашние задания скоро появятся в профиле.'};

  if (/мо[ияею]\s+цел|моим цел|моих цел|прогресс|метрик|^цели\??$/.test(t)) {
    if (!GOALS_ENABLED) return {text:'Раздел «Цели» скоро появится в профиле.'};
    if (!goals.length) return {
      text:'Сейчас нет активных целей',
      details:['В разделе «Цели» можно записать, чего хочется достичь. Если уже понятно, как отслеживать результат, добавь показатель и желаемое значение.',
        'Например, можно поставить цель прочитать двенадцать книг за год. После каждой книги увеличивай счетчик на один. Так ты увидишь, сколько книг уже прочитано и сколько осталось.'],
      profile:true
    };
    const records = goals.map(g=>({g, metrics:g.metrics.map(m=>({name:m.name, unit:m.unit, ...goalProgress(m)}))}));
    const all = records.flatMap(r=>r.metrics);
    const value = m => fmt(m.cur)+' из '+fmt(m.target)+(m.unit?' '+m.unit:'');
    const parts = all.slice(0,2).map(m=>m.name+' — '+value(m));
    if (all.length>2) parts.push('Еще '+(all.length-2)+' '+plural(all.length-2,'показатель','показателя','показателей'));
    const details = records.map(({g,metrics})=>{
      const sentences = ['Твоя цель — «'+g.title+'».'];
      if(g.why)sentences.push('Вот как ты объяснила свой выбор — «'+g.why+'».');
      if (!metrics.length) sentences.push(g.doneAt?'Ты отметила выполнение '+dateText(g.doneAt)+'.':'Открой цель в профиле, чтобы отметить выполнение.');
      for (const m of metrics) {
        const period = m.weekly ? (m.weekLabel?' за неделю '+m.weekLabel:' за эту неделю') : '';
        const remaining = Math.max(0,Math.round((m.target-m.cur)*100)/100);
        if (m.name==='Пробежки за неделю' && m.weekly && Number.isInteger(m.cur) && Number.isInteger(m.target)) {
          sentences.push('В твоих записях'+period+' — '+fmt(m.cur)+' '+plural(m.cur,'пробежка','пробежки','пробежек')+'.');
          sentences.push(remaining?'До недельной цели '+plural(remaining,'осталась еще','осталось еще','осталось еще')+' '+fmt(remaining)+' '+plural(remaining,'пробежка','пробежки','пробежек')+'.':'План на эту неделю выполнен.');
        } else if (m.name==='Прочитано книг' && !m.weekly && Number.isInteger(m.cur) && Number.isInteger(m.target)) {
          sentences.push('Ты прочитала '+fmt(m.cur)+' '+plural(m.cur,'книгу','книги','книг')+' из '+fmt(m.target)+'.');
          sentences.push(remaining?'До цели осталось прочитать еще '+fmt(remaining)+' '+plural(remaining,'книгу','книги','книг')+'.':'План по чтению выполнен.');
        } else {
          sentences.push('По показателю «'+m.name+'»'+period+' отмечено '+value(m)+'.');
          sentences.push(remaining?'До цели осталось '+fmt(remaining)+(m.unit?' '+m.unit:'')+'.':'Цель по этому показателю достигнута.');
        }
      }
      if(metrics.some(m=>m.weekly))sentences.push('В понедельник начнется новая неделя. Если ты пропустила отметку на прошлой неделе, открой ее стрелкой в разделе «Цели» и добавь пропущенное. Это не повлияет на счетчик текущей недели.');
      else if(metrics.length)sentences.push('Этот результат сохранится и в понедельник, потому что ты считаешь прогресс за все время.');
      return sentences.join(' ');
    });
    return {text:parts.join('. ') || 'У активных целей пока нет показателей',preview:parts.join(', ')||undefined,details,profile:true};
  }

  if(key){
    const who=members.filter(p=>!p.me&&p.interests.includes(key)).slice(0,2).map(p=>p.i);
    if(/кто|с кем|кого|найти напарник/.test(t)&&who.length){
      const text=who.length===1?'В группе есть участник с интересом «'+key+'»':who.map(i=>people[i].name).join(' и ')+' указали «'+key+'» в своих интересах';
      return {text,who,details:['Нажми на имя, чтобы открыть карточку участника и посмотреть, чем он может помочь.'],source:{label:'Карточки участников'}};
    }
    const topicEvents={'Чтение':'first','Привычки':'first','Инвестиции':'may','Цели':'october','Карьера':'tbank','Творчество':'theatre'};
    const related=byID(topicEvents[key]);
    if(/встреч|мероприят|когда обсуждал/.test(t)&&(!related||/харад/.test(t))){
      return {text:'В истории группы нет отдельного мероприятия на эту тему',suggest:true};
    }
    const topics={
      'Спорт':['В апреле в группе прошла спортивная неделя','Участники делились фотографиями со своих тренировок. В чате, например, писали о теннисе и походе в горы.'],
      'Сон':['В истории группы нет отдельной встречи о сне','Если хочешь отслеживать режим, можно добавить в «Привычки» одно конкретное действие, например «Начать готовиться ко сну в 23 часа».'],
      'Чтение':['Первой книгой по заданию наставника были «Атомные привычки» Джеймса Клира','После первой встречи нужно было прочитать книгу и записать основные мысли.'],
      'Английский':['Для разговорной практики можно найти напарника в группе','Открой список участников и выбери «Английский» в фильтре интересов. Для первого созвона можно выбрать одну тему и поговорить по десять минут на каждого.'],
      'Инвестиции':['20 мая 2026 года после общей встречи прошел отдельный разговор об инвестициях','Разговор с Алексом Бланком прошел онлайн. На следующий день в чате группы поделились записью и материалами.'],
      'Привычки':['После первой встречи каждый выбирал привычку, которую хотел развить','Сначала предлагалось прочитать «Атомные привычки» Джеймса Клира. В профиле можно записать свою привычку и каждый день отмечать ее выполнение.'],
      'Карьера':['В июне группа побывала в офисе Т-Банка','Там участники встретились с директором по человеческому капиталу. Чтобы найти собеседника по вопросам работы, выбери «Карьера» в интересах группы.'],
      'Путешествия':['Попутчиков можно поискать по интересам','В разделе «Группа» открой список и выбери «Путешествия». Нажми на имя участника, чтобы открыть его профиль.'],
      'Творчество':['Весной группа сходила в театр на спектакль о новаторах','После спектакля в чате предложили продолжать совместные походы.'],
      'Цели':['На октябрьской встрече группа вернулась к целям на десять лет','Перед встречей наставник попросил найти прошлогодние записи, отметить свой прогресс и решить, какие цели по-прежнему важны.']
    };
    if(/харад/.test(t))return {text:'Метод Харады был заданием для работы со своими целями',details:['В феврале в группу прислали материал о методе и предложили попробовать его для одной или двух целей.'],source:{label:'Задание от 27 февраля 2026'}};
    const [text,...details]=topics[key];
    return {text,details,who,source:related?eventSource(related):key==='Спорт'?{label:'Чат группы, апрель 2026'}:undefined};
  }
  return {
    text:'В материалах группы такого не нашлось — попробуй назвать тему или встречу',suggest:true
  };
}
const expandArrows='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="open-icon" d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7"/><path class="close-icon" d="M20 4l-6.5 6.5m0-6.5v6.5H20M4 20l6.5-6.5M4 13.5h6.5V20"/></svg>';
function answerSentence(value) {
  const text=String(value??'').trimEnd();
  return !text||/[.!?…]$/u.test(text)||/[!?…]»$/u.test(text)?text:text+'.';
}
function botMsg(r) {
  // The compact chat line has no final full stop. Expanded paragraphs use complete sentences.
  const full=answerSentence(r.text);
  const preview=String(r.preview??r.text??'').trimEnd().replace(/([^.])\.$/u,'$1');
  r={...r,text:preview,details:r.details?.map(answerSentence)};
  if(r.event){
    const link=h('button',{class:'link',type:'button',onclick:()=>{
      go('news');setNews('events');
      const target=$('#going-'+r.event.id).closest('.ecard').querySelector('.ecard-open');
      target.scrollIntoView({block:'nearest'});
      openNews(r.event,target,link);
    }},'Открыть мероприятие');
    return h('div',{class:'msg bot'},h('p',{},r.text),link);
  }
  if(r.suggest){
    const prompts=$$('#prompts .prompt').slice(0,2).map(p=>h('button',{type:'button',class:'prompt',onclick:()=>ask_(p.textContent)},p.textContent));
    return h('div',{class:'msg bot'},h('p',{},r.text),prompts);
  }
  if(!r.details?.length)return h('div',{class:'msg bot'},h('p',{},r.text));
  const id='answer-'+ ++answerSeq;
  const detail=h('div',{class:'answer-detail',id,hidden:true},r.details.map(s=>h('p',{},s)));
  const link=(text,onclick)=>h('button',{class:'link',type:'button',onclick},text);
  const info=h('dl',{class:'answer-info'});
  const row=(caption,contents)=>info.append(h('div',{class:'row'},h('dt',{},caption),h('dd',{},contents)));
  if(r.who?.length){
    const contacts=[];
    r.who.forEach((i,j)=>{
      if(j)contacts.push(', ');
      contacts.push(link(people[i].name,()=>openCard(i)));
    });
    row('С кем обсудить',contacts);
  }
  if(r.source){
    const src=r.source;
    row('Источник',src.meet?link(src.label,e=>openMeeting(src.meet,e.currentTarget)):src.label);
  }
  if(r.profile)row('Источник',link('Мои цели',()=>{go('me');setMe('goals')}));
  const tip=h('span',{class:'answer-tip','aria-hidden':'true'});
  const toggle=h('button',{class:'answer-toggle',type:'button','aria-controls':id,
    innerHTML:expandArrows},tip);
  const summary=h('p',{});
  const msg=h('div',{class:'msg bot'},h('div',{class:'answer-head'},summary,toggle),detail);
  if(info.children.length)msg.append(info);
  const setOpen=open=>{
    detail.hidden=!open;
    summary.textContent=open?full:preview;
    tip.textContent=open?'Свернуть ответ':'Развернуть ответ';
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',tip.textContent);
  };
  setOpen(false);
  toggle.onclick=()=>{
    toggle.setAttribute('data-dismiss','');
    setOpen(detail.hidden);
    const top=msg.getBoundingClientRect().top-log.getBoundingClientRect().top;
    if(top<0||top+msg.offsetHeight>log.clientHeight)log.scrollTop+=top-12;
  };
  const prepareTip=()=>{
    toggle.removeAttribute('data-dismiss');
    const b=toggle.getBoundingClientRect(),box=log.getBoundingClientRect();
    const below=b.top-box.top<31;
    tip.style.top=below?Math.max(b.height+3,toggle.parentNode.offsetHeight-3)+'px':'auto';
    tip.style.bottom=below?'auto':'calc(100% + 3px)';
  };
  toggle.onpointerenter=toggle.onfocus=prepareTip;
  toggle.onpointerleave=toggle.onblur=()=>toggle.removeAttribute('data-dismiss');
  toggle.onkeydown=e=>{if(e.key==='Escape')toggle.setAttribute('data-dismiss','')};
  return msg;
}
function ask_(q,meet) {
  $('#chat-empty').hidden=true;log.hidden=false;
  const response=botMsg(reply(q,meet));
  log.append(h('div',{class:'msg me'},q),response);
  log.scrollTop=log.scrollHeight;
  const question=response.previousElementSibling;
  const total=response.getBoundingClientRect().bottom-question.getBoundingClientRect().top;
  if(total<=log.clientHeight-16)question.scrollIntoView({block:'nearest'});
  else response.scrollIntoView({block:'start'});
  if(document.activeElement!==$('#q')){
    response.tabIndex=-1;
    response.focus({preventScroll:true});
  }
}
log.hidden=true;
['Что было на последней встрече?', GOALS_ENABLED?'Как идут мои цели?':'Кто учит английский?', 'Кто занимается спортом?', 'Когда мы были в театре?'].forEach(q=>$('#prompts').append(h('button',{class:'prompt',type:'button',onclick:()=>ask_(q)},q)));
$('#form').onsubmit=e=>{
  e.preventDefault();
  const i=$('#q'),q=i.value.trim();
  if(!q){i.focus();return}
  ask_(q);i.value='';
};

/* ---------- me: about ---------- */
let saveT;
function renderAbout() {
  const ms = meState, box = $('#about-box'); box.replaceChildren();
  const KEYS_ = ['born', 'city', 'uni', 'course', 'field', 'now', 'interestsText', 'help'];
  const meter = h('div', { class: 'meter', role: 'img' });
  const upd = () => { const n = KEYS_.filter(k => ms[k]).length; meter.replaceChildren(...KEYS_.map((_, k) => h('i', { class: k < n ? 'on' : '' })), h('span', {}, `Заполнено ${n} из ${KEYS_.length}`)); meter.setAttribute('aria-label', `Заполнено ${n} из ${KEYS_.length}`) };
  const saved = h('p', { class: 'saved',role:'status' }, 'Изменения сохраняются на этом устройстве');
  const save=()=>{
    clearTimeout(saveT);
    upd();
    const ok=store.set('me',meState);
    saved.classList.toggle('failed',!ok);
    saved.textContent=ok?'':'Не удалось сохранить профиль. Проверь доступ к хранилищу браузера';
    if(ok)saveT=setTimeout(()=>{saved.textContent='Сохранено на этом устройстве'},350);
    setFilter();
  };
  const fld = (id, label, key, ph, o = {}) => {
    const tag = o.tag || 'input', f = h(tag, { class: 'field', id, placeholder: ph, maxlength: tag === 'textarea' ? null : (o.max || 100), rows: tag === 'textarea' ? 3 : null, type: o.type || null, autocomplete: 'off' }); f.value = ms[key] || '';
    const issue=h('p',{class:'err',hidden:true,role:'alert',id:id+'-error'});
    if(key==='born')f.max=dayKey(0);
    f.oninput=()=>{
      if(key==='born'){
        const invalid=f.validity.rangeOverflow;
        issue.hidden=!invalid;
        issue.textContent=invalid?'Дата рождения не может быть в будущем':'';
        if(invalid){
          f.setAttribute('aria-invalid','true');f.setAttribute('aria-describedby',issue.id);
          clearTimeout(saveT);
          saved.textContent='Дата не сохранена';
          return;
        }
        f.removeAttribute('aria-invalid');f.removeAttribute('aria-describedby');
        if(f.validity.badInput)return;
      }
      ms[key]=f.value;
      if(key==='interestsText')ms.interests=topicsFromText(f.value);
      save();
    };
    const caption=h('label',{for:id},label);
    let head=caption;
    if(tag==='textarea'){
      const resize=h('button',{class:'field-size',type:'button','aria-controls':id,innerHTML:expandArrows});
      let expanded=false,lastWidth=0;
      const fit=()=>{
        if(!expanded||!f.offsetWidth)return;
        const pane=$('#pane-about'),top=pane.scrollTop;
        f.style.height='auto';
        f.style.height=(f.scrollHeight+f.offsetHeight-f.clientHeight+1)+'px';
        pane.scrollTop=top;
        f.scrollTop=0;
      };
      const setSize=large=>{
        expanded=large;
        resize.setAttribute('aria-expanded',String(large));
        resize.title=large?'Свернуть поле':'Увеличить поле';
        resize.setAttribute('aria-label',resize.title+' «'+label+'»');
        f.rows=large?5:3;
        f.style.height='';
        f.classList.toggle('expanded',large);
        fit();
      };
      setSize(false);
      f.addEventListener('input',()=>{
        if(!expanded)return;
        fit();
        if(document.activeElement!==f||f.selectionEnd!==f.value.length)return;
        const pane=$('#pane-about'),edge=pane.getBoundingClientRect().bottom;
        const over=f.getBoundingClientRect().bottom-edge+20;
        if(over>0)pane.scrollTop+=over;
      });
      if(window.ResizeObserver)new ResizeObserver(()=>{
        if(lastWidth===f.offsetWidth)return;
        lastWidth=f.offsetWidth;fit();
      }).observe(f);
      resize.onclick=()=>{
        setSize(!expanded);
        if(expanded){
          const pane=$('#pane-about'),area=pane.getBoundingClientRect();
          const over=f.getBoundingClientRect().bottom-area.bottom+20;
          const space=head.getBoundingClientRect().top-area.top-12;
          if(over>0&&space>0)pane.scrollTop+=Math.min(over,space);
        }
      };
      head=h('div',{class:'field-head'},caption,resize);
    }
    return h('div',{class:'f'},head,f,issue,o.hint?h('p',{class:'hint'},o.hint):null);
  };
  box.append(meter,saved,
    h('section', { class: 'blk' }, h('h3', {}, 'Основное'), fld('m-born', 'Дата рождения', 'born', '', { type: 'date' }), fld('m-city', 'Откуда ты', 'city', 'Например, Тюмень')),
    h('section', { class: 'blk' }, h('h3', {}, 'Учеба'), fld('m-uni', 'Вуз', 'uni', 'Название вуза'), h('div', { class: 'two' }, fld('m-course', 'Курс', 'course', '3', { max: 12 }), fld('m-field', 'Направление', 'field', 'Психология'))),
    h('section', { class: 'blk' }, h('h3', {}, 'О тебе'), fld('m-now', 'Чем занимаюсь сейчас', 'now', 'Например, работаю и готовлюсь к экзамену', { tag: 'textarea' }), fld('m-int', 'Интересы', 'interestsText', 'Спорт, чтение, английский', { tag: 'textarea' }), fld('m-help', 'Чем могу помочь', 'help', 'С чем к тебе можно прийти', { tag: 'textarea' })));
  upd();
}
renderAbout();

/* A single profile archive. There is no permanent deletion command. */

const types={
  goals:{rows:goals,title:'Цель',noun:'цель',save:saveGoals,render:renderGoals},
  habits:{rows:habits,title:'Привычка',noun:'привычку',save:saveHabits,render:renderHabits},
  notes:{rows:notes,title:'Заметка',noun:'заметку',save:saveNotes,render:renderNotes}
};
function archiveButton(kind,item){
  const label='Архивировать';
  const desc=label+' '+types[kind].noun+' «'+(item.title||item.name||item.t.slice(0,55))+'»';
  return h('button',{class:'archive-item',type:'button','aria-label':desc,onclick:()=>moveToArchive(kind,item)},
    h('span',{'aria-hidden':'true',innerHTML:'<svg viewBox="0 0 24 24"><path d="M3 4h18v5H3zM5 9v11h14V9M10 13h4"/></svg>'}),label);
}
function moveToArchive(kind,item){
  if(entry?.commit&&!entry.commit(true))return;
  const type=types[kind],pos=type.rows.indexOf(item);
  if(pos===-1)return;
  type.rows.splice(pos,1);
  item.archivedAt=Date.now();
  item.archivePosition=pos;
  archived[kind].unshift(item);
  if(!type.save()){
    archived[kind].shift();delete item.archivedAt;delete item.archivePosition;
    type.rows.splice(pos,0,item);
    toast('Не удалось сохранить архив на устройстве');
    return;
  }
  type.render();
  if(entry)closeEntry(true,true);
  offerUndo(type.title+' в архиве',()=>restoreItem(kind,item));
}
function offerUndo(message,onUndo){
  dismissToast();
  const t=$('#toast');
  const undo=h('button',{class:'undo',type:'button',onclick:()=>{dismissToast();onUndo()}},'Вернуть');
  t.append(message,undo);t.classList.add('on');
  const hide=h('button',{class:'hide-undo',type:'button','aria-label':'Закрыть уведомление',innerHTML:X_ICON,onclick:dismissToast});
  t.append(hide);
  toastT=setTimeout(()=>{if(!t.contains(document.activeElement))dismissToast()},8000);
}
function restoreItem(kind,item){
  const i=archived[kind].indexOf(item);if(i<0)return;
  const type=types[kind];
  const {archivedAt,archivePosition}=item;
  const at=Math.min(type.rows.length,archivePosition??0);
  archived[kind].splice(i,1);delete item.archivedAt;delete item.archivePosition;
  type.rows.splice(at,0,item);
  if(!type.save()){
    type.rows.splice(at,1);item.archivedAt=archivedAt;item.archivePosition=archivePosition;
    archived[kind].splice(i,0,item);
    toast('Не удалось восстановить запись');
    return;
  }
  type.render();
  if(!$('#pane-archive').hidden)renderArchive();
  dismissToast();
  toast(type.title+' восстановлена');
}
function renderArchive(){
  const box=$('#archive-list');
  const all=Object.entries(archived).flatMap(([kind,rows])=>rows.map(item=>({kind,item})));
  all.sort((a,b)=>b.item.archivedAt-a.item.archivedAt);
  box.replaceChildren();
  if(!all.length){
    box.append(h('p',{class:'empty-state'},GOALS_ENABLED?'Здесь появятся цели, привычки и заметки, которые ты отправишь в архив':'Здесь появятся привычки и заметки, которые ты отправишь в архив'));
    return;
  }
  for(const {kind,item} of all){
    const type=types[kind],title=item.title||item.name||item.t;
    const stamp=new Date(item.archivedAt);
    const when=stamp.toLocaleDateString('ru-RU',{day:'numeric',month:'long'})+(stamp.getFullYear()===new Date().getFullYear()?'':' '+stamp.getFullYear());
    const restore=h('button',{class:'restore',type:'button','aria-label':'Восстановить '+type.noun+' — '+title.slice(0,55),onclick:()=>restoreItem(kind,item)},'Восстановить');
    const caption=h('div',{class:'archive-caption'},h('span',{},type.title+', '+when),restore);
    const row=h('article',{class:'archive-row'},caption,h(kind==='notes'?'p':'h3',{},title));
    if(item.why)row.append(h('p',{class:'why'},item.why));
    if(item.date)row.append(h('p',{class:'note-date'},'Записано '+item.date));
    box.append(row);
  }
}
function showArchive(show){
  dismissToast();
  if(show)closePasswordForm();
  const btn=$('#archive-open');
  $('#pane-archive').hidden=!show;
  $('#pane-set').hidden=show;
  btn.setAttribute('aria-expanded',String(show));
  if(show){renderArchive();$('#pane-archive').scrollTop=0}
  (show?$('#archive-back'):btn).focus({preventScroll:true});
}
$('#archive-open').onclick=()=>showArchive(true);
$('#archive-back').onclick=()=>showArchive(false);

/* Rows use the same chevron and navigation pattern as an event. */
const entryPane=$('#pane-entry');
const backLabels={goals:'К целям',habits:'К привычкам',notes:'К заметкам'};
function recordRow(kind,item,title,meta,mark=''){
  const label=h('span',{class:'record-text'},h('strong',{},title),meta?h('span',{class:'record-meta'},meta):null);
  const button=h('button',{class:'record-row',type:'button','data-item':item.id,onclick:()=>openEntry(kind,item)},
    label,mark?h('span',{class:'record-mark'},mark):null,rightMark());
  return button;
}
function listTitle(title,id,action,fn){
  return h('div',{class:'goals-head'},h('h2',{},title),h('button',{id,type:'button',class:'add-record',onclick:fn},action));
}
function reportIssue(box,text){
  box.textContent=text;
  box.hidden=false;
  box.scrollIntoView({block:'nearest'});
}
function closeEntry(focus=true,skipSave=false){
  if(!entry)return true;
  if(!skipSave&&entry.commit&&!entry.commit(false))return false;
  const {kind,item,offset}=entry;
  const pane=$('#pane-'+kind);
  entry=null;
  entryPane.hidden=true;
  entryPane.replaceChildren();
  $('#me-stage').hidden=pane.hidden=false;
  $('#settings-open').hidden=document.body.dataset.page!=='me';
  pane.scrollTop=offset;
  if(focus){
    const row=[...pane.querySelectorAll('.record-row')].find(x=>x.dataset.item===String(item?.id));
    const target=row||pane.querySelector('.add-record, #add-goal')||pane;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest'});
  }
  return true;
}
function openEntry(kind,item){
  if(kind==='goals'&&!GOALS_ENABLED)return;
  dismissToast();
  const pane=$('#pane-'+kind);
  entry={kind,item,offset:pane.scrollTop};
  $('#me-stage').hidden=pane.hidden=true;
  $('#settings-open').hidden=true;
  entryPane.hidden=false;
  drawEntry(true);
}
function drawEntry(focus=false){
  if(!entry)return;
  const {kind,item}=entry;
  entry.commit=null;
  const back=h('button',{class:'back',type:'button',onclick:()=>closeEntry()},h('span',{innerHTML:BACK_ICON}),backLabels[kind]);
  const top=h('div',{class:'entry-bar'},back);
  const body=h('div',{class:'entry-body'});
  const content=h('div',{class:'scroll entry-scroll'},body);
  entryPane.replaceChildren(top,content);
  if(kind==='notes')noteDetail(item,top,body);
  else if(kind==='habits')habitDetail(item,body);
  else if(item)goalDetail(item,body);
  else newGoal(body);
  if(item)content.append(h('footer',{class:'entry-end'},archiveButton(kind,item)));
  if(focus){
    (entryPane.querySelector('[data-autofocus]')||entryPane.querySelector('h2')||back).focus({preventScroll:true});
  }
}
function entryTitle(text){return h('h2',{id:'entry-title',tabindex:'-1'},text)}
function dateText(key){
  const d=dayFromKey(key);
  return d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'});
}
function daysText(n){return n+' '+plural(n,'день','дня','дней')}
function dateButton(className,caption,fn){
  return h('button',{type:'button',class:className,'aria-label':caption,innerHTML:BACK_ICON,onclick:fn});
}
function monthStart(key){return key.slice(0,7)+'-01'}
function shiftMonth(key,step){
  const date=dayFromKey(monthStart(key));
  date.setMonth(date.getMonth()+step);
  return localDateKey(date);
}
function streak(hb){
  let count=0,start=hb.days[dayKey(0)]?0:1;
  while(hb.days[dayKey(start+count)])count++;
  return count;
}
function changeHabitDay(hb,key){
  if(key!==dayKey(0))return false;
  const was=!!hb.days[key];
  if(was)delete hb.days[key];else hb.days[key]=true;
  if(saveHabits())return true;
  if(was)hb.days[key]=true;else delete hb.days[key];
  return false;
}
function renderHabits(){
  const box=$('#habits');
  box.replaceChildren(listTitle('Привычки','add-habit','Добавить',()=>openEntry('habits',null)));
  if(!habits.length){
    box.append(h('p',{class:'empty-state'},'Добавь привычку, которую хочешь повторять каждый день'));
    return;
  }
  const status=h('p',{class:'today-count',role:'status'});
  const summary=()=>{status.textContent='Сегодня выполнено '+habits.filter(hb=>hb.days[dayKey(0)]).length+' из '+habits.length};
  summary();box.append(status);
  for(const hb of habits){
    const row=recordRow('habits',hb,hb.name,null);
    const check=h('button',{type:'button',class:'quick-mark',
      innerHTML:'<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-7"/></svg>'});
    const sync=()=>{
      const done=!!hb.days[dayKey(0)];
      check.setAttribute('aria-pressed',String(done));
      check.title=(done?'Снять отметку':'Отметить сегодня')+' — '+hb.name;
      check.setAttribute('aria-label','Выполнено сегодня — '+hb.name);
    };
    check.onclick=()=>{
      if(!changeHabitDay(hb,dayKey(0))){toast('Не удалось сохранить отметку на устройстве');return}
      sync();summary();
    };
    sync();box.append(h('div',{class:'habit-line'},check,row));
  }
}
function habitDetail(hb,body){
  if(!hb){
    const input=h('input',{id:'hb-new',class:'field',placeholder:'Например, прогулка',maxlength:80,'data-autofocus':''});
    const err=h('p',{class:'err',role:'alert',hidden:true,id:'habit-issue'});
    const form=h('form',{class:'add-habit-form'},h('div',{class:'f'},h('label',{for:'hb-new'},'Название'),input),err,
      h('button',{class:'btn',type:'submit'},'Добавить привычку'));
    body.append(entryTitle('Новая привычка'),form);
    input.oninput=()=>{
      err.hidden=true;
      input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');
    };
    form.onsubmit=e=>{
      e.preventDefault();
      const name=input.value.trim();
      if(!name){input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby',err.id);reportIssue(err,'Напиши название привычки');input.focus();return}
      const item={id:'h'+Date.now(),name,days:{}};
      habits.unshift(item);
      if(!saveHabits()){habits.shift();reportIssue(err,'Не удалось сохранить. Освободи место на устройстве и попробуй снова');return}
      entry.item=item;entry.offset=0;
      renderHabits();drawEntry(true);
    };
    return;
  }
  const today=dayKey(0),current=monthStart(today);
  let month=entry.month||current;
  const control=h('button',{class:'go habit-today',type:'button',onclick:()=>toggle(today)});
  const notice=h('p',{class:'sr',role:'status'});
  const action=h('div',{class:'today-line'},h('p',{},'Сегодня, '+dateText(today)),control);
  const grid=h('div',{class:'calendar-days',role:'group','aria-label':'Отметки по дням'});
  const summary=h('div',{class:'habit-summary'});
  const title=h('h3',{class:'month-title','aria-live':'polite'});
  const prev=dateButton('week-prev','Предыдущий месяц',()=>browse(-1));
  const next=dateButton('week-next','Следующий месяц',()=>browse(1));
  const controls=h('div',{class:'week-nav month-nav'},prev,title,next);
  const now=h('button',{class:'week-now',type:'button',onclick:()=>{month=current;paint();prev.focus({preventScroll:true})}},'К текущему месяцу');
  const err=h('p',{class:'err',role:'alert',hidden:true});
  body.append(entryTitle(hb.name),action,err,notice,controls,
    h('div',{class:'calendar-days weekdays','aria-hidden':'true'},['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>h('span',{},d))),
    grid,summary,now);
  function paint(){
    entry.month=month;
    const done=!!hb.days[today];
    control.setAttribute('aria-pressed',String(done));
    control.textContent=done?'Отмечено':'Отметить';
    control.setAttribute('aria-label',done?'Отмечено сегодня, снять отметку':'Отметить сегодня');
    title.textContent=dayFromKey(month).toLocaleDateString('ru-RU',{month:'long',year:'numeric'}).replace(/\s*г\.$/,'');
    next.disabled=month===current;now.hidden=next.disabled;
    const end=shiftMonth(month,1),start=(dayFromKey(month).getDay()+6)%7;
    let count=0;
    grid.replaceChildren();
    for(let d=month;d<end;d=moveDate(d,1)){
      const marked=!!hb.days[d],future=d>today;
      if(marked&&!future)count++;
      const button=h('button',{class:'calendar-day'+(future?' future':''),type:'button','data-date':d,'aria-label':dateText(d),
        'aria-pressed':String(marked),'aria-current':d===today?'date':null,disabled:d!==today,
        onclick:d===today?()=>toggle(d,true):null},h('span',{},String(dayFromKey(d).getDate())));
      if(d===month)button.style.gridColumnStart=start+1;
      grid.append(button);
    }
    summary.replaceChildren(
      h('div',{},h('span',{},month===current?'За этот месяц':'За месяц'),h('strong',{},daysText(count))),
      h('div',{},h('span',{},'Серия сейчас'),h('strong',{},daysText(streak(hb)))));
  }
  function browse(step){
    const dest=shiftMonth(month,step);if(dest>current)return;
    month=dest;paint();
    if(next.disabled&&step>0)prev.focus({preventScroll:true});
  }
  function toggle(key,fromGrid=false){
    if(key!==dayKey(0)){refreshCalendar();return}
    const had=!!hb.days[key];
    if(!changeHabitDay(hb,key)){
      reportIssue(err,'Не удалось сохранить отметку. Освободи место и попробуй снова');return;
    }
    err.hidden=true;
    if(!fromGrid)month=current;
    paint();renderHabits();
    notice.textContent=(had?'Отметка снята за ':'Отмечено за ')+dateText(key);
    if(fromGrid)grid.querySelector('[data-date="'+key+'"]').focus({preventScroll:true});
  }
  paint();
}

/* Weekly totals are keyed by Monday. A cumulative value is recorded
   once per local date. Dates before the first observation stay unknown. */
function cumulativeAt(m,key){
  const found=Object.keys(m.history).filter(d=>d<=key).sort().pop();
  return found?m.history[found]:null;
}
function metricStep(cur,target){
  const values=[cur,target];
  if(values.every(Number.isInteger))return target>=100&&target%10===0&&cur%10===0?10:1;
  return values.every(n=>Math.abs(n*10-Math.round(n*10))<1e-8) ? .1 : .01;
}
function metricSummary(m){
  const {cur,target,weekly}=goalProgress(m);
  return fmt(cur)+' из '+fmt(target)+(m.unit?' '+m.unit:'')+(weekly?' за эту неделю':'');
}
function renderGoals(){
  if(!GOALS_ENABLED)return;
  const box=$('#goals-list');
  box.replaceChildren(...goals.map(g=>{
    const meta=g.metrics.length===1?metricSummary(g.metrics[0]):
      g.metrics.length?g.metrics.map(m=>m.name+' — '+metricSummary(m)).join(' / '):g.doneAt?'Выполнена':g.why;
    return recordRow('goals',g,g.title,meta);
  }));
  if(!goals.length)box.append(h('p',{class:'empty-state'},'Добавь цель, чтобы отмечать прогресс'));
}
function goalDetail(g,body){
  body.append(entryTitle(g.title));
  if(g.why)body.append(h('p',{class:'why'},g.why));
  if(g.metrics.length){
    g.metrics.forEach((m,k)=>body.append(metricNode(m,k)));
  }else{
    const done=h('button',{class:'go goal-done',type:'button'});
    const status=h('p',{class:'hint',role:'status'});
    const paint=()=>{
      done.textContent=g.doneAt?'Выполнена':'Отметить выполнение';
      done.setAttribute('aria-pressed',String(!!g.doneAt));
      status.textContent=g.doneAt?'Дата выполнения — '+dateText(g.doneAt):'';
    };
    done.onclick=()=>{
      const old=g.doneAt;
      if(old)delete g.doneAt;else g.doneAt=dayKey(0);
      if(!saveGoals()){
        g.doneAt=old;
        status.textContent='Не удалось сохранить. Освободи место и попробуй снова';return;
      }
      paint();renderGoals();
    };
    paint();body.append(done,status);
  }
  body.append(h('p',{class:'vis goal-access'},'Видимость — '+lc(VIS[g.vis]||VIS.self)));
}
function metricNode(m,k){
  const node=h('section',{class:'metric','aria-label':m.name});
  const weekly=m.period==='week';
  let cursor=mondayKey(),until=dayKey(0);
  const caption=h('div',{class:'metric-caption'},h('h3',{},m.name));
  const count=h('strong',{'aria-live':'polite','aria-atomic':'true'});
  const minus=h('button',{class:'step',type:'button','data-k':k+'-','aria-label':'Уменьшить — '+m.name},'−');
  const plus=h('button',{class:'step',type:'button','data-k':k+'+','aria-label':'Увеличить — '+m.name},'+');
  const bar=h('i');
  const track=h('div',{class:'track',role:'progressbar','aria-label':m.name,'aria-valuemin':'0','aria-valuemax':m.target},bar);
  const values=h('div',{class:'mval'},minus,count,plus);
  const chart=h('div',{class:'trend-bars'});
  const summary=h('p',{class:'trend-summary','aria-live':'polite'});
  const header=h('h4',{class:'trend-title'},weekly?'По неделям':'По дням');
  const error=h('p',{class:'err',hidden:true,role:'alert'});
  const prev=dateButton('week-prev','Назад',()=>shift(-1));
  const next=dateButton('week-next','Вперед',()=>shift(1));
  const label=h('span',{class:'week-label','aria-live':'polite'});
  const nav=h('div',{class:'week-nav'},prev,label,next);
  const reset=h('button',{class:'week-now',type:'button',hidden:true,onclick:()=>{
    cursor=mondayKey();until=dayKey(0);paint();prev.focus({preventScroll:true});
  }},weekly?'На эту неделю':'Сегодня');
  function shift(n){
    if(weekly)cursor=moveDate(cursor,n*7);else until=moveDate(until,n*7);
    paint();
    if(next.disabled&&n>0)prev.focus({preventScroll:true});
    else if(prev.disabled&&n<0)next.focus({preventScroll:true});
  }
  function chartData(){
    const today=dayKey(0),start=mondayKey();
    const length=weekly?6:7;
    const final=weekly?(cursor<moveDate(start,-35)?moveDate(cursor,35):start):until;
    const first=Object.keys(weekly?m.weeks:m.history).sort()[0];
    const rows=Array.from({length},(_,i)=>{
      const key=moveDate(final,(i-length+1)*(weekly?7:1));
      const value=weekly?m.weeks[key]??(key===start?0:null):cumulativeAt(m,key);
      return {key,value};
    });
    let text='';
    if(weekly){
      const recorded=rows.filter(x=>x.value!=null);
      const completed=recorded.filter(x=>x.value>=m.target).length;
      const total=recorded.reduce((n,x)=>n+x.value,0);
      text='Всего за 6 недель — '+fmt(total)+(m.unit?' '+m.unit:'');
      if(completed)text+='. План выполнен '+completed+' '+plural(completed,'раз','раза','раз');
      if(recorded.length<2)text='Нажми на дату, чтобы выбрать неделю';
    }else{
      const initial=m.startValue??m.history[first]??m.cur;
      const prior=cumulativeAt(m,moveDate(rows[0].key,-1))??initial;
      const delta=Math.round(((rows.at(-1).value??prior)-prior)*100)/100;
      const unit=m.unit?' '+m.unit:'';
      text=rows[0].key<=first?'На старте '+dateText(first)+' — '+fmt(initial)+unit:'За 7 дней без изменений';
      if(delta)text='За период '+(delta>0?'+':'')+fmt(delta)+unit+(rows[0].key<=first?'. На старте — '+fmt(initial)+unit:'');
    }
    const max=Math.max(m.target,...rows.map(x=>x.value||0));
    chart.classList.toggle('by-week',weekly);
    chart.style.setProperty('--count',length);
    chart.style.setProperty('--plan',(m.target/max*100)+'%');
    const plot=rows.map(({key,value})=>{
      const d=dayFromKey(key);
      const period=weekly?weekText(key):dateText(key);
      const tick=weekly?key.slice(8)+'.'+key.slice(5,7):String(d.getDate());
      const amount=value==null?'—':fmt(value);
      const lab=period+', '+(value==null?'нет записи':amount+(m.unit?' '+m.unit:''));
      const props={class:'trend-col',title:lab,'aria-label':lab,'data-empty':value==null};
      if(weekly)Object.assign(props,{type:'button','data-week':key,'aria-pressed':String(key===cursor),onclick:()=>{
        cursor=key;paint();
        chart.querySelector('[data-week="'+key+'"]').focus({preventScroll:true});
      }});
      else props.role='img';
      const fill=h('i',{class:'bar-fill',style:'height:'+((value||0)/max*100)+'%'});
      return h(weekly?'button':'div',props,
        h('span',{class:'bar-value'},amount),h('span',{class:'bar-well'},fill),
        h('span',{class:'bar-tick'},tick));
    });
    chart.replaceChildren(...plot);
    summary.textContent=text;
    reset.hidden=weekly?cursor===start:until===today;
    next.disabled=reset.hidden;
    prev.disabled=!weekly&&rows[0].key<=first;
    label.textContent=weekly?weekText(cursor):weekText(rows[0].key);
    prev.setAttribute('aria-label',weekly?'Предыдущая неделя':'Предыдущие 7 дней');
    next.setAttribute('aria-label',weekly?'Следующая неделя':'Следующие 7 дней');
  }
  function paint(animate=false){
    const {cur,target,weekLabel}=goalProgress(m,cursor);
    const total='из '+fmt(target)+(m.unit?' '+m.unit:'');
    count.replaceChildren(fmt(cur),' ',h('small',{},total));
    minus.disabled=cur<=0;
    track.setAttribute('aria-valuenow',Math.min(cur,target));
    track.setAttribute('aria-valuetext',fmt(cur)+' '+total+(weekly?', '+weekLabel:''));
    track.classList.toggle('changed',animate);
    bar.style.transform='scaleX('+clamp(cur/target,0,1)+')';
    chartData();
  }
  const trend=h('section',{class:'trend'},h('div',{class:'trend-head'},header,reset));
  if(!weekly)trend.append(nav);
  trend.append(chart,summary);
  node.append(caption);
  if(weekly)node.append(nav);
  node.append(values,track,error,trend);
  function change(delta,pointer){
    const day=dayKey(0),key=weekly?cursor:day;
    const map=weekly?m.weeks:m.history,previous=map[key],old=m.cur;
    const value=Math.max(0,Math.round((goalProgress(m,cursor).cur+delta)*100)/100);
    map[key]=value;
    m.cur=weekly?goalProgress(m).cur:value;
    if(!saveGoals()){
      if(previous==null)delete map[key];else map[key]=previous;
      m.cur=old;
      reportIssue(error,'Не удалось сохранить. Освободи место и попробуй снова');return;
    }
    error.hidden=true;
    until=day;
    paint(pointer);renderGoals();
    if(minus.disabled&&delta<0)plus.focus({preventScroll:true});
  }
  const step=m.step||1;
  minus.onclick=e=>change(-step,e.detail>0);
  plus.onclick=e=>change(step,e.detail>0);
  paint();
  return node;
}

/* Store the original text as one string, including internal line breaks. */
function noteParts(note){
  const [first,...rest]=note.t.split(/\r?\n/);
  return {title:first,body:rest.join('\n')};
}
function renderNotes(){
  const box=$('#notes-list');
  box.replaceChildren(listTitle('Заметки','add-note','Написать',()=>openEntry('notes',null)));
  if(!notes.length)box.append(h('p',{class:'empty-state'},'Запиши мысль или вывод со встречи. Заметки видишь только ты'));
  notes.forEach(note=>{
    const {title,body}=noteParts({t:note.t.trim()});
    const preview=h('span',{class:'note-preview'},h('time',{},note.date),body?h('span',{},body):null);
    box.append(recordRow('notes',note,title,preview));
  });
}
function noteDetail(note,top,body){
  const editing=!note||entry.editing;
  const action=h('button',{class:'text-action',type:'button'},editing?'Сохранить':'Править');
  top.append(action);
  body.classList.add('note-page');
  const date=h('p',{class:'note-date'},note?.date||dateText(dayKey(0)));
  if(!editing){
    const parts=noteParts(note);
    const heading=entryTitle(parts.title||'Заметка');
    if(!parts.title)heading.classList.add('sr');
    body.append(date,heading);
    if(parts.body)body.append(h('p',{class:'note-copy'},parts.body));
    action.onclick=()=>{entry.editing=true;drawEntry(true)};
    return;
  }
  // Keep the existing storage format so earlier notes and drafts open in place.
  const title=h('textarea',{id:'note-title',rows:1,'aria-label':'Заголовок заметки',
    placeholder:'Заголовок',enterkeyhint:'next','data-autofocus':'',spellcheck:'true'});
  const input=h('textarea',{id:'note-t',rows:1,'aria-label':'Текст заметки',
    placeholder:'Текст заметки',spellcheck:'true'});
  const err=h('p',{class:'err',id:'note-issue',hidden:true,role:'alert'});
  const draftKey=STORAGE_PREFIX+'draft.'+(note?.id??'new');
  const clearDraft=()=>{try{sessionStorage.removeItem(draftKey)}catch{}};
  let text=note?.t||'';
  try{text=sessionStorage.getItem(draftKey)??text}catch{}
  const initial=noteParts({t:text});
  title.value=initial.title;
  input.value=initial.body;
  body.append(h('h2',{class:'sr',id:'entry-title'},note?'Правка заметки':'Новая заметка'),date,err,title,input);
  const fields=[title,input];
  const nativeFit=CSS.supports('field-sizing:content');
  function fit(){
    if(!body.isConnected||nativeFit)return;
    const scroller=body.parentElement,top=scroller.scrollTop;
    for(const field of fields){
      field.style.height='auto';
      field.style.height=Math.ceil(field.scrollHeight)+'px';
    }
    scroller.scrollTop=top;
  }
  if(!nativeFit){
    let lastWidth=0;
    const observer=new ResizeObserver(([change])=>{
      if(!body.isConnected){observer.disconnect();return}
      if(lastWidth===change.contentRect.width)return;
      lastWidth=change.contentRect.width;fit();
    });
    observer.observe(body);
    document.fonts.ready.then(fit);
  }
  fit();
  function edited(){
    err.hidden=true;
    fields.forEach(field=>field.removeAttribute('aria-invalid'));
    fit();
    const raw=title.value+'\n'+input.value;
    try{
      if(raw.trim())sessionStorage.setItem(draftKey,raw);
      else clearDraft();
    }catch{}
  }
  function toBody(rest,caret){
    if(rest)input.value=rest+(input.value?'\n':'')+input.value;
    edited();
    input.focus();input.setSelectionRange(caret,caret);
  }
  function splitTitle(){
    const at=title.value.indexOf('\n');
    if(at===-1)return edited();
    const rest=title.value.slice(at+1),caret=Math.max(0,title.selectionEnd-at-1);
    title.value=title.value.slice(0,at);
    toBody(rest,caret);
  }
  title.oninput=e=>{if(!e.isComposing)splitTitle()};
  title.oncompositionend=splitTitle;
  input.oninput=edited;
  for(const field of fields){
    field.setAttribute('aria-describedby','note-issue');
    field.onkeydown=e=>{
      if(e.isComposing)return;
      if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();action.click();return}
      if(field===title&&e.key==='Enter'){
        e.preventDefault();
        const rest=title.value.slice(title.selectionEnd);
        title.value=title.value.slice(0,title.selectionStart);
        toBody(rest,0);
      }else if(field===input&&e.key==='Backspace'&&!input.selectionEnd){
        e.preventDefault();title.focus();title.setSelectionRange(title.value.length,title.value.length);
      }
    };
  }
  entry.commit=explicit=>{
    const heading=title.value.trim(),copy=input.value.trimEnd();
    const t=heading+(copy.trim()?'\n'+copy:'');
    if(!t){
      if(!explicit)return true;
      title.setAttribute('aria-invalid','true');reportIssue(err,'Напиши заголовок или текст заметки');title.focus();return false;
    }
    if(t===note?.t){clearDraft();return true}
    const when=Date.now();
    const item=note||{id:when};
    const old={...item},pos=note?notes.indexOf(note):-1;
    if(pos>=0)notes.splice(pos,1);
    Object.assign(item,{t,date:dateText(dayKey(0)),updatedAt:when});
    notes.unshift(item);
    if(!saveNotes()){
      notes.shift();
      if(pos>=0){
        Object.assign(item,old);if(old.updatedAt==null)delete item.updatedAt;
        notes.splice(pos,0,item);
      }
      reportIssue(err,'Не удалось сохранить заметку. Скопируй текст и освободи место на устройстве');
      return false;
    }
    clearDraft();entry.item=item;entry.offset=0;
    renderNotes();return true;
  };
  action.onclick=()=>{if(entry.commit(true))closeEntry(true,true)};

}

function numVal(v){const n=Number(String(v).replace(',','.'));return Number.isFinite(n)?n:NaN}
function newGoal(body){
  const f=h('form',{id:'goal-form',class:'panel'});
  body.append(entryTitle('Новая цель'),f);
  const inp=(id,label,ph,extra={})=>h('div',{class:'f'},h('label',{for:id},label),
    h('input',Object.assign({class:'field',id,placeholder:ph,autocomplete:'off',maxlength:80},extra)));
  const title=inp('g-title','Название','Бегать три раза в неделю',{'data-autofocus':''});
  const why=inp('g-why','Зачем мне это','Одной фразой');
  let vis=settings.visCard,second=false;
  const meterForms=[1,2].map(n=>{
    const titleText=n===1?'Что считаем':'Второй показатель';
    const name=inp('g-n'+n,titleText,n===1?'Например, пробежки':'Например, километры',{maxlength:60});
    const group=h('div',{class:'pick frequency',role:'group','aria-label':'Как считать — '+titleText.toLowerCase()});
    const current=inp('g-c'+n,'Сейчас','0',{inputmode:'decimal'});
    const target=inp('g-t'+n,'Нужно набрать',n===1?'3':'15',{inputmode:'decimal'});
    const hint=h('p',{class:'weekly-hint',hidden:true},'С понедельника счет начинается заново. Итоги прошлых недель сохраняются');
    let explicit=false;
    const select=mode=>{
      group.dataset.period=mode;
      for(const bt of group.children)bt.setAttribute('aria-pressed',String(bt.dataset.period===mode));
      hint.hidden=mode!=='week';
      current.querySelector('label').textContent=mode==='week'?'За эту неделю':'Сейчас';
      target.querySelector('label').textContent=mode==='week'?'План на неделю':'Нужно набрать';
    };
    for(const [mode,label] of [['total','За все время'],['week','По неделям']]){
      group.append(h('button',{type:'button','data-period':mode,onclick:()=>{explicit=true;select(mode)}},label));
    }
    const infer=()=>{
      if(!explicit)select(isWeeklyText(title.querySelector('input').value+' '+name.querySelector('input').value)?'week':'total');
    };
    name.querySelector('input').oninput=infer;
    title.querySelector('input').addEventListener('input',infer);
    select('total');
    return {group,box:h('div',{class:'metric-form',hidden:n===2},name,group,hint,h('div',{class:'two'},current,target))};
  });
  const more=h('button',{class:'more-metric',type:'button','aria-expanded':'false',onclick:()=>{
    second=!second;meterForms[1].box.hidden=!second;
    more.setAttribute('aria-expanded',String(second));
    more.textContent=second?'Убрать второй показатель':'Добавить второй показатель';
  }},'Добавить второй показатель');
  const pick=h('div',{class:'pick',role:'group','aria-label':'Кто видит цель'});
  Object.entries(VIS).forEach(([k,v])=>pick.append(h('button',{type:'button','data-vis':k,'aria-pressed':k===vis,onclick:()=>{
    vis=k;$$('#goal-form [data-vis]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.vis===k));
  }},v)));
  const err=h('p',{class:'err',hidden:true,role:'alert'});
  f.append(title,why,meterForms[0].box,more,meterForms[1].box,h('div',{class:'f'},h('span',{},'Кто видит цель'),pick),err,h('button',{class:'btn',type:'submit'},'Сохранить цель'));
  f.onsubmit=e=>{
    e.preventDefault();
    const val=id=>$('#'+id).value.trim();
    const fail=text=>{err.textContent=text;err.hidden=false;err.scrollIntoView({block:'nearest'})};
    if(!val('g-title'))return fail('Напиши, какую цель хочешь поставить');
    const metrics=[];
    for(const k of second?[1,2]:[1]){
      const name=val('g-n'+k);
      if(!name&&k===1){
        if(second||val('g-c1')||val('g-t1')||meterForms[0].group.dataset.period==='week')return fail('Укажи, что будем считать');
        continue;
      }
      if(!name)return fail('Назови второй показатель или убери его');
      const target=numVal(val('g-t'+k)),cur=val('g-c'+k)?numVal(val('g-c'+k)):0;
      if(!Number.isFinite(target)||target<=0)return fail('Укажи, сколько нужно набрать, числом больше нуля');
      if(!Number.isFinite(cur)||cur<0)return fail('Укажи текущее значение от нуля');
      if([target,cur].some(n=>Math.abs(n*100-Math.round(n*100))>1e-7))return fail('Укажи число с точностью до сотых');
      const period=meterForms[k-1].group.dataset.period;
      const m={name,period,unit:'',cur,target,step:metricStep(cur,target)};
      prepareMetric(m,val('g-title'));
      metrics.push(m);
    }
    goals.unshift({id:Date.now(),title:val('g-title'),why:val('g-why'),vis,metrics});
    if(!saveGoals()){goals.shift();return fail('Не удалось сохранить цель. Освободи место на устройстве и попробуй снова')}
    entry.item=goals[0];entry.offset=0;
    renderGoals();drawEntry(true);
  };
}
if(GOALS_ENABLED){
  $('#pane-goals').replaceChildren(listTitle('Мои цели','add-goal','Добавить',()=>openEntry('goals',null)),h('div',{id:'goals-list'}));
  renderGoals();
}

renderNotes();renderHabits();
refreshCalendar();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshCalendar()});
window.addEventListener('focus',refreshCalendar);
/* ---------- me: settings ---------- */
let closePasswordForm=()=>{};
function renderSettings() {
  const box = $('#set-box'); box.replaceChildren(); box.className = 'set';
  const save=()=>{
    const ok=store.set('settings',settings);
    if(!ok)toast('Настройка действует до перезагрузки. Сохранить не удалось');
    return ok;
  };
  const sw = (label, key) => { const b = h('button', { class: 'sw', type: 'button', role: 'switch', 'aria-checked': String(!!settings[key]), 'aria-label': label, onclick: () => { settings[key]=!settings[key];b.setAttribute('aria-checked',String(settings[key]));
    if(key==='still'){
      still=motionPref.matches||settings.still;
      if(still){shoot=null;stopPlay()}
      document.body.toggleAttribute('data-still',still);
    }
    save() } }); return h('div', { class: 'srow' }, h('span', {}, label), b) };
  const sel_ = h('select', { id: 'v-card' }, Object.entries(VIS).map(([k, v]) => h('option', { value: k, selected: settings.visCard === k }, v))); sel_.onchange = () => { settings.visCard=sel_.value;if(save())toast('Сохранено на этом устройстве') };
  const pw=h('form',{id:'password-form',class:'panel',hidden:true,novalidate:true});
  const err=h('p',{class:'err',id:'password-issue',hidden:true,role:'alert'});
  const clearError=()=>{
    err.hidden=true;err.textContent='';
    for(const input of pw.querySelectorAll('input')){
      input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');
    }
  };
  pw.oninput=clearError;
  const pwb=h('button',{class:'btn quiet',type:'button','aria-controls':pw.id,'aria-expanded':'false'},'Сменить');
  closePasswordForm=()=>{
    pw.reset();clearError();pw.hidden=true;
    pwb.setAttribute('aria-expanded','false');pwb.textContent='Сменить';
  };
  pwb.onclick=()=>{
    if(!pw.hidden){closePasswordForm();return}
    pw.hidden=false;pwb.setAttribute('aria-expanded','true');pwb.textContent='Закрыть';
    $('#pw-old').focus();
  };
  const pf = (id, label) => h('div', { class: 'f' }, h('label', { for: id }, label), h('input', { class: 'field', id, type: 'password', autocomplete: id === 'pw-old' ? 'current-password' : 'new-password' }));
  pw.append(h('p',{class:'saved'},'Демо. Используй вымышленные пароли'),pf('pw-old', 'Текущий пароль'), pf('pw-new', 'Новый пароль, от 8 знаков'), pf('pw-rep', 'Новый пароль еще раз'), err, h('button', { class: 'btn', type: 'submit' }, 'Сохранить пароль'));
  pw.onsubmit = e => {
    e.preventDefault();clearError();
    const old=$('#pw-old'),next=$('#pw-new'),repeat=$('#pw-rep');
    function fail(field,msg){
      field.after(err);
      field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',err.id);
      err.hidden=false;err.textContent=msg;
      field.focus({preventScroll:true});
      field.parentElement.scrollIntoView({block:'center'});
    }
    if(!old.value)return fail(old,'Введи текущий пароль');
    if(next.value.length<8)return fail(next,'Нужно не меньше 8 знаков');
    if(next.value!==repeat.value)return fail(repeat,'Пароли не совпадают');
    closePasswordForm();pwb.focus();toast('В демо пароль не меняется');
  };
  const themes = h('div', { class: 'themes', role: 'radiogroup', 'aria-label': 'Оформление' }, Object.entries(THEME_NAMES).map(([k, name]) => {
    const b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(settings.theme === k), onclick: () => { applyTheme(k); save(); $$('.themes button').forEach(x => x.setAttribute('aria-checked', String(x === b))) } }, h('i', { style: `background:${THEMES[k].sw}` }), name);
    return b;
  }));
  box.append(h('section', { class: 'blk' }, h('h3', {}, 'Оформление'), themes,sw('Остановить движение звезд','still')),
    h('section', { class: 'blk' }, h('h3', {}, 'Приватность'), h('div', { class: 'srow' }, h('label', { for: 'v-card' }, 'Кто видит мою карточку'), sel_)),
    h('section', { class: 'blk' }, h('h3', {}, 'Вход'), h('div', { class: 'srow' }, h('span', {}, 'Пароль'), pwb), pw),
    h('section', { class: 'blk' }, h('h3', {}, 'Уведомления'), sw('О новых мероприятиях', 'nEvents'), sw('Об итогах встреч', 'nSummary')),
    h('section', { class: 'blk' }, h('div', { class: 'srow' }, h('span', {}, 'Аккаунт'), h('button', { class: 'btn quiet', type: 'button', onclick: () => toast('В демо выход отключен') }, 'Выйти'))));
}
renderSettings();
document.body.toggleAttribute('data-still',still);
/* Single choice controls share one keyboard and touch interaction.
   The original selects supply the values for the filters and settings. */
function enhanceChoices() {
  let opened=null;
  function close(restore=true) {
    if(!opened)return;
    const {trigger,popup}=opened;
    opened=null;
    popup.hidden=true;
    trigger.setAttribute('aria-expanded','false');
    if(restore)trigger.focus({preventScroll:true});
  }
  function position(trigger,popup) {
    const r=trigger.getBoundingClientRect();
    const view=window.visualViewport;
    const top=(view?.offsetTop || 0)+10, left=(view?.offsetLeft || 0)+12;
    const w=view?.width||innerWidth, h=view?.height||innerHeight;
    const edge=left+w-24, bottom=top+h-20;
    const nav=document.querySelector('nav').getBoundingClientRect();
    const floor=nav.top>r.bottom && nav.top<bottom?nav.top-8:bottom;
    const width=Math.min(w-24,Math.max(trigger.id==='v-card-toggle'?224:222,r.width));
    popup.style.width=width+'px';
    popup.style.left=clamp(r.right-width,left,edge-width)+'px';
    const below=floor-r.bottom-6,above=r.top-6-top;
    const interests=trigger.id==='topic-toggle';
    const up=!interests && popup.scrollHeight+2>below && above>below;
    let available=up?above:below;
    if(interests){
      const time=$('#time').getBoundingClientRect();
      let space=time.height?Math.min(available,time.top-r.bottom-16):available;
      if(space<195)space=available;
      // Preserve whole rows and keep the time controls visible when possible.
      const fit=Math.floor((space-19)/popup.children.length);
      const row=fit>=37?Math.min(44,fit):44;
      popup.style.setProperty('--item',row+'px');
      available=space>63?Math.floor((space-19)/row)*row+19:space;
    }
    popup.style.maxHeight=Math.min(528,Math.max(1,available))+'px';
    const y=up?r.top-6-popup.offsetHeight:r.bottom+6;
    popup.style.top=clamp(y,top,bottom-popup.offsetHeight)+'px';
    popup.classList.toggle('up',up);
  }
  function bind(select) {
    const key=select.id, label=select.labels[0];
    const value=h('span',{id:key+'-value'});
    const trigger=h('button',{class:'choice',id:key+'-toggle',type:'button',
      'aria-haspopup':'listbox','aria-expanded':'false','aria-controls':key+'-options'},
      value,h('span',{class:'choice-mark','aria-hidden':'true',innerHTML:'<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>'}));
    label.id=key+'-label';
    label.htmlFor=trigger.id;
    trigger.setAttribute('aria-labelledby',label.id+' '+value.id);
    select.hidden=true;
    select.after(trigger);
    const popup=h('div',{class:'choice-list',role:'listbox',id:key+'-options','aria-labelledby':label.id,hidden:true});
    document.body.append(popup);
    const options=Array.from(select.options,(o,i)=>{
      const item=h('button',{role:'option',type:'button',tabindex:'-1','data-value':o.value},o.textContent,
        h('span',{'aria-hidden':'true',innerHTML:'<svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></svg>'}));
      item.onclick=()=>{
        close();
        if(select.selectedIndex!==i){
          select.selectedIndex=i;
          select.dispatchEvent(new Event('change',{bubbles:true}));
        }
      };
      return item;
    });
    popup.append(...options);
    const sync=()=>{
      value.textContent=select.selectedOptions[0]?.textContent || '';
      trigger.classList.toggle('chosen',key==='topic' && !!select.value);
      options.forEach((b,i)=>b.setAttribute('aria-selected',String(i===select.selectedIndex)));
    };
    sync();
    select.addEventListener('change',sync);
    const focus=i=>{
      const b=options[(options.length+i)%options.length];
      b.focus({preventScroll:true});
      const t=b.offsetTop,end=t+b.offsetHeight;
      if(t<popup.scrollTop+5)popup.scrollTop=t-5;
      if(end>popup.scrollTop+popup.clientHeight-5)popup.scrollTop=end-popup.clientHeight+5;
    };
    let typed='',timer=0;
    const open=()=>{
      close(false);
      typed='';dismissToast();
      if(key==='topic' && playing)stopPlay();
      if(key==='topic' && !$('#card').hidden)closeCard();
      trigger.focus({preventScroll:true});
      opened={popup,trigger};
      trigger.setAttribute('aria-expanded','true');
      popup.hidden=false;
      position(trigger,popup);
      focus(Math.max(0,select.selectedIndex));
    };
    trigger.onclick=()=>opened?.trigger===trigger?close():open();
    trigger.onkeydown=e=>{
      if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)) {
        e.preventDefault();open();
        if(e.key==='Home'||e.key==='End')focus(e.key==='Home'?0:options.length-1);
      }
    };
    popup.onkeydown=e=>{
      const i=options.indexOf(document.activeElement);
      if(e.key==='Tab'){close();return}
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
      const next={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:options.length-1};
      if(Object.hasOwn(next,e.key)){e.preventDefault();focus(next[e.key]);return}
      if(e.key.length!==1||e.key===' '||e.ctrlKey||e.altKey||e.metaKey)return;
      e.preventDefault();clearTimeout(timer);
      typed+=folded(e.key);
      const j=options.findIndex(o=>folded(o.textContent).startsWith(typed));
      if(j>=0)focus(j);
      timer=setTimeout(()=>typed='',650);
    };
  }
  bind($('#topic'));bind($('#v-card'));
  const outside=e=>opened&&!opened.popup.contains(e.target)&&!opened.trigger.contains(e.target);
  document.addEventListener('pointerdown',e=>{
    if(!outside(e))return;
    if(e.target===sky){e.stopPropagation();e.preventDefault();close();return}
    close(false);
  },true);
  document.addEventListener('focusin',e=>{if(outside(e))close(false)});
  document.addEventListener('scroll',e=>{
    if(!opened||opened.popup.contains(e.target))return;
    const {trigger,popup}=opened;
    const rect=trigger.getBoundingClientRect();
    const area=trigger.closest('.scroll')?.getBoundingClientRect();
    if(area && (rect.top<area.top-1 || rect.bottom>area.bottom+1))close(false);
    else position(trigger,popup);
  },true);
  window.addEventListener('resize',()=>{if(opened)position(opened.trigger,opened.popup)});
  window.visualViewport?.addEventListener('resize',()=>{if(opened)position(opened.trigger,opened.popup)});
  window.addEventListener('blur',()=>close(false));
}
enhanceChoices();
const themeButtons=$$('.themes button');
function syncThemeFocus(){
  themeButtons.forEach(btn=>{btn.tabIndex=btn.getAttribute('aria-checked')==='true'?0:-1});
}
themeButtons.forEach((btn,i)=>{
  btn.addEventListener('click',syncThemeFocus);
  btn.addEventListener('keydown',e=>{
    const d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];
    if(!d)return;
    e.preventDefault();
    const pick=themeButtons[(i+d+themeButtons.length)%themeButtons.length];
    pick.click();pick.focus({preventScroll:true});
  });
});
syncThemeFocus();

// Fade only an edge which currently has more content beyond it.
const scrollAreas='.scroll:not(#pane-entry),#hist-scroll,#card,.log,#people,#chat-empty';
function scrollEdges(node){
  if(!node.matches?.(scrollAreas)||!node.clientHeight)return;
  node.toggleAttribute('data-above',node.scrollTop>1);
  node.toggleAttribute('data-below',node.scrollTop+node.clientHeight<node.scrollHeight-2);
}
let edgesFrame=0;
function refreshEdges(){
  if(!edgesFrame)edgesFrame=requestAnimationFrame(()=>{
    edgesFrame=0;$$(scrollAreas).forEach(scrollEdges);
  });
}
document.addEventListener('scroll',e=>scrollEdges(e.target),true);
window.addEventListener('resize',refreshEdges);
if(window.ResizeObserver)new ResizeObserver(refreshEdges).observe($('#about-box'));
new MutationObserver(refreshEdges).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','aria-expanded']});
document.fonts.ready.then(refreshEdges);
fix(document.body);


go('news');
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented || e.key!=='Escape' || !$('#card').hidden) return;
  if(entry)closeEntry();
  else if(!$('#me').hidden&&!$('#pane-set').hidden)showSettings(false);
  else if(!$('#me').hidden&&!$('#pane-archive').hidden)showArchive(false);
  else if(onHist()&&!$('#meet-detail').hidden)showMeetList(true);
  else if(!$('#news').hidden&&!$('#news-detail').hidden)showNewsList(true);
});
