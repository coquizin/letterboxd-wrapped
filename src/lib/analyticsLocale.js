// Keep the original Portuguese labels (including abbreviated weekdays) intact.
const MONTHS_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]
const MONTHS_SHORT_PT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
]
const WEEKDAYS_PT = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

const COPY = {
  'pt-BR': {
    defaultDisplayName: 'Cinéfilo',
    decade: (year) => `${year}s`,
    critics: {
      silent: { label: 'Mistério Silencioso', desc: 'Você assistiu sem deixar rastros de estrelas — puro cinema por instinto.' },
      generous: { label: 'Coração Generoso', desc: 'Você encontra magia quase em toda tela que se acende.' },
      optimistic: { label: 'Curador Otimista', desc: 'Boa curadoria: escolhe bem o que vê e sabe premiar grandes obras.' },
      balanced: { label: 'Crítico Equilibrado', desc: 'Justo com a nota e criterioso na hora de soltar cinco estrelas.' },
      demanding: { label: 'Olhar Exigente', desc: 'Seu 4★ vale ouro — impressionar você exige direção impecável.' },
      rigorous: { label: 'Rigor de Festival', desc: 'Poucos sobrevivem ao seu crivo. Cada obra-prima é conquista rara.' },
    },
    traits: {
      marathon: 'Maratonista Implacável',
      regular: 'Assíduo da Sessão',
      steady: 'Ritmo Constante',
      selective: 'Sessões Selecionadas',
      rewatch: 'Apegado aos Clássicos',
      likes: 'Coração Fácil',
      streak: (days) => `Sequência de ${days} dias`,
      timeTraveler: 'Viajante do Tempo',
      nostalgic: (decade) => `Nostálgico dos ${decade}`,
    },
    personalities: {
      default: { title: 'Cinéfilo de Sofá', subtitle: 'Um ano inteiro guiado por boas histórias na tela.' },
      prolific: { title: 'Projetor Ambulante', subtitle: 'Mais de um filme a cada dois dias. Sua sala já virou festival permanente.' },
      rewatch: { title: 'Guardião dos Rewatches', subtitle: 'Você sabe que um grande filme merece voltar para casa mais de uma vez.' },
      classic: { title: 'Arqueólogo da Película', subtitle: ({ decade }) => `Seu radar apontou forte para os ${decade}, onde mora o charme clássico.` },
      streak: { title: 'Maratonista de Ouro', subtitle: ({ days }) => `${days} dias seguidos sem deixar a tela esfriar. Disciplina digna de Oscar.` },
      critical: { title: 'Jurado de Cannes', subtitle: 'Critério afiado e zero medo de dar nota baixa. Cinema sério se vê aqui.' },
      enthusiast: { title: 'Entusiasta da Sétima Arte', subtitle: 'Você escolhe bem e celebra cada filme que te emociona.' },
      weekend: { title: 'Ritual de Fim de Semana', subtitle: ({ weekday }) => `Quando chega ${weekday.toLowerCase()}, nada supera apertar o play.` },
    },
  },
  en: {
    defaultDisplayName: 'Film lover',
    decade: (year) => `${year}s`,
    critics: {
      silent: { label: 'Silent Mystery', desc: 'You watched without leaving a trail of stars — pure cinema by instinct.' },
      generous: { label: 'Generous Heart', desc: 'You find magic in almost every screen that lights up.' },
      optimistic: { label: 'Optimistic Curator', desc: 'You choose your films well and know how to reward great work.' },
      balanced: { label: 'Balanced Critic', desc: 'Fair with your ratings and thoughtful about handing out five stars.' },
      demanding: { label: 'Discerning Eye', desc: 'Your 4★ is worth its weight in gold — impressing you takes impeccable direction.' },
      rigorous: { label: 'Festival Standards', desc: 'Few films pass your test. Every masterpiece is a rare discovery.' },
    },
    traits: {
      marathon: 'Relentless Marathoner',
      regular: 'Screening Regular',
      steady: 'Steady Pace',
      selective: 'Selective Screenings',
      rewatch: 'Loyal to the Classics',
      likes: 'Easy to Win Over',
      streak: (days) => `${days}-day streak`,
      timeTraveler: 'Time Traveler',
      nostalgic: (decade) => `Nostalgic for the ${decade}`,
    },
    personalities: {
      default: { title: 'Couch Cinephile', subtitle: 'A whole year guided by great stories on screen.' },
      prolific: { title: 'Walking Projector', subtitle: 'More than a film every two days. Your living room is a year-round festival.' },
      rewatch: { title: 'Keeper of Rewatches', subtitle: 'You know a great film deserves to come home more than once.' },
      classic: { title: 'Film Archaeologist', subtitle: ({ decade }) => `Your radar was tuned to the ${decade}, where classic charm lives.` },
      streak: { title: 'Golden Marathoner', subtitle: ({ days }) => `${days} days in a row without letting the screen go cold. Oscar-worthy dedication.` },
      critical: { title: 'Cannes Juror', subtitle: 'Sharp standards and no fear of a low rating. You take cinema seriously.' },
      enthusiast: { title: 'Cinema Enthusiast', subtitle: 'You choose well and celebrate every film that moves you.' },
      weekend: { title: 'Weekend Ritual', subtitle: ({ weekday }) => `When ${weekday} arrives, nothing beats pressing play.` },
    },
  },
  'zh-CN': {
    defaultDisplayName: '影迷',
    decade: (year) => `${year}年代`,
    critics: {
      silent: { label: '沉默的谜', desc: '你看电影却不留下星级评分——全凭直觉，享受纯粹的电影。' },
      generous: { label: '慷慨之心', desc: '几乎每次银幕亮起，你都能发现其中的魔力。' },
      optimistic: { label: '乐观的选片人', desc: '你善于选片，也懂得为佳作送上好评。' },
      balanced: { label: '公正的影评人', desc: '你评分公正，给出五星时也格外慎重。' },
      demanding: { label: '挑剔的眼光', desc: '你的4★弥足珍贵——只有出色的导演功力才能打动你。' },
      rigorous: { label: '电影节级的严苛', desc: '很少有作品能通过你的考验，每部杰作都是难得的发现。' },
    },
    traits: {
      marathon: '不知疲倦的观影马拉松选手',
      regular: '影院常客',
      steady: '稳定的观影节奏',
      selective: '精挑细选的场次',
      rewatch: '钟情经典',
      likes: '容易被打动',
      streak: (days) => `连续观影${days}天`,
      timeTraveler: '时光旅行者',
      nostalgic: (decade) => `怀念${decade}`,
    },
    personalities: {
      default: { title: '沙发上的影迷', subtitle: '这一整年，都有银幕上的好故事相伴。' },
      prolific: { title: '行走的放映机', subtitle: '平均不到两天就看一部电影。你的客厅已是全年无休的电影节。' },
      rewatch: { title: '重温电影的守护者', subtitle: '你知道，一部好电影值得一次又一次带回家。' },
      classic: { title: '胶片考古学家', subtitle: ({ decade }) => `你的雷达锁定了${decade}，那里珍藏着经典的魅力。` },
      streak: { title: '金牌观影马拉松选手', subtitle: ({ days }) => `连续${days}天不让银幕冷场。这份坚持值得一座奥斯卡。` },
      critical: { title: '戛纳评审', subtitle: '眼光犀利，毫不畏惧给出低分。你对电影是认真的。' },
      enthusiast: { title: '第七艺术爱好者', subtitle: '你选片有方，也为每一部打动你的电影喝彩。' },
      weekend: { title: '周末观影仪式', subtitle: ({ weekday }) => `到了${weekday}，没有什么比按下播放键更美好。` },
    },
  },
  ja: {
    defaultDisplayName: '映画好き',
    decade: (year) => `${year}年代`,
    critics: {
      silent: { label: '静かなミステリー', desc: '星の足跡を残さずに鑑賞。直感で味わう、純粋な映画体験。' },
      generous: { label: '寛大な心', desc: 'スクリーンが光るたびに、あなたは魔法を見つけます。' },
      optimistic: { label: '前向きなキュレーター', desc: '作品選びが上手で、名作には惜しみない評価を。' },
      balanced: { label: 'バランス派の批評家', desc: '評価は公平に。星5つを贈るときは、じっくり見極めます。' },
      demanding: { label: '厳しい審美眼', desc: 'あなたの4★は金の価値。心を動かすには見事な演出が必要です。' },
      rigorous: { label: '映画祭級の厳格さ', desc: 'あなたの審査を通る作品はわずか。傑作との出会いは貴重です。' },
    },
    traits: {
      marathon: '不屈の映画マラソンランナー',
      regular: '上映の常連',
      steady: '着実な鑑賞ペース',
      selective: '厳選した鑑賞時間',
      rewatch: '名作を愛するリピーター',
      likes: '心を動かされやすい人',
      streak: (days) => `${days}日連続鑑賞`,
      timeTraveler: 'タイムトラベラー',
      nostalgic: (decade) => `${decade}への郷愁`,
    },
    personalities: {
      default: { title: 'ソファのシネフィル', subtitle: 'スクリーンの素敵な物語に導かれた一年。' },
      prolific: { title: '歩く映写機', subtitle: '二日に一本以上のペース。あなたのリビングは、一年中映画祭です。' },
      rewatch: { title: '再鑑賞の守り人', subtitle: '素晴らしい映画は、何度でも家に迎えたい。あなたはそれを知っています。' },
      classic: { title: 'フィルムの考古学者', subtitle: ({ decade }) => `あなたのアンテナが捉えたのは${decade}。そこにはクラシックの魅力が息づいています。` },
      streak: { title: '金メダル級の映画マラソンランナー', subtitle: ({ days }) => `${days}日間、スクリーンを休ませずに連続鑑賞。オスカー級の情熱です。` },
      critical: { title: 'カンヌの審査員', subtitle: '鋭い基準で、低評価も恐れない。映画と真剣に向き合うあなた。' },
      enthusiast: { title: '第七芸術の愛好家', subtitle: '作品選びが上手で、心を動かした映画を一つひとつ称えます。' },
      weekend: { title: '週末の映画習慣', subtitle: ({ weekday }) => `${weekday}が来たら、再生ボタンを押すのが何よりの楽しみ。` },
    },
  },
}

const localeCache = new Map()

export function getAnalyticsLocale(requestedLocale = 'pt-BR') {
  const locale = Object.hasOwn(COPY, requestedLocale) ? requestedLocale : 'pt-BR'
  if (localeCache.has(locale)) return localeCache.get(locale)

  const monthLong = new Intl.DateTimeFormat(locale, { month: 'long' })
  const monthShort = new Intl.DateTimeFormat(locale, { month: 'short' })
  const weekdayLong = new Intl.DateTimeFormat(locale, { weekday: 'long' })
  const weekdayShort = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const dateFormat = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' })
  const portuguese = locale === 'pt-BR'
  const months = portuguese ? MONTHS_PT : Array.from({ length: 12 }, (_, i) => monthLong.format(new Date(2024, i, 1)))
  const monthsShort = portuguese ? MONTHS_SHORT_PT : Array.from({ length: 12 }, (_, i) => monthShort.format(new Date(2024, i, 1)))
  const weekdays = portuguese ? WEEKDAYS_PT : Array.from({ length: 7 }, (_, i) => weekdayLong.format(new Date(2024, 0, 7 + i)))
  const weekdaysShort = portuguese ? WEEKDAYS_PT.map((day) => day.slice(0, 3)) : Array.from({ length: 7 }, (_, i) => weekdayShort.format(new Date(2024, 0, 7 + i)))

  const result = {
    ...COPY[locale],
    months,
    monthsShort,
    weekdays,
    weekdaysShort,
    formatDate: (date) => dateFormat.format(date),
  }
  localeCache.set(locale, result)
  return result
}
