// The people you can meet, what they ask, what they say about themselves, and your own card.
import type { ReplyLine, StaffId, StaffLine } from './types.ts'

const l = (id: string, topic: string, jp: string, romaji: string, en: string, key: [string, string], by?: StaffId): StaffLine => ({ id, topic, jp, kana: '', romaji, en, key, oneSpeed: true, by })
const r = (id: string, jp: string, romaji: string, en: string): ReplyLine => ({ id, jp, kana: '', romaji, en })

export type PersonId = 'kota' | 'aoi' | 'yumi' | 'master'
export const PEOPLE: Record<PersonId, { name: string; jp: string; where: string; intro: string }> = {
  kota: { name: 'Kota', jp: 'コウタ', where: 'Hostel lounge', intro: 'Someone is making tea in the hostel lounge. They smile and pull out a chair.' },
  aoi: { name: 'Aoi', jp: 'アオイ', where: 'Cafe', intro: 'The cafe is full, so you share a table. The person opposite puts down their book.' },
  yumi: { name: 'Yumi', jp: 'ユミ', where: 'Standing bar', intro: 'You squeeze in at a tiny standing bar. The person next to you raises a glass.' },
  master: { name: 'Kurosawa', jp: '黒沢', where: 'Back-street bar', intro: 'Six stools, one cat, and an owner who has all evening to talk.' },
}

/** What they ask you. Each is its own topic. */
export const THEY_ASK: StaffLine[] = [
  l('q-name', 'name', 'お名前は、なんですか？', 'Onamae wa, nan desu ka?', "What's your name?", ['onamae', 'name']),
  l('q-from-a', 'from', 'どちらから、来ましたか？', 'Dochira kara, kimashita ka?', 'Where are you from?', ['dochira kara', 'from where (polite)']),
  l('q-from-b', 'from', 'ご出身は、どちらですか？', 'Goshusshin wa, dochira desu ka?', 'Where are you from originally?', ['goshusshin', 'where you grew up']),
  l('q-first', 'first', 'にほんは、初めてですか？', 'Nihon wa, hajimete desu ka?', 'Is it your first time in Japan?', ['hajimete', 'first time']),
  l('q-long', 'long', 'どのくらい、にほんにいますか？', 'Dono kurai, nihon ni imasu ka?', 'How long are you in Japan?', ['dono kurai', 'how long']),
  l('q-why', 'why', 'どうして、にほんに来ましたか？', 'Doushite, nihon ni kimashita ka?', 'Why did you come to Japan?', ['doushite', 'why']),
  l('q-job', 'job', 'お仕事は、何をしていますか？', 'Oshigoto wa, nani o shite imasu ka?', 'What do you do for work?', ['oshigoto', 'work']),
  l('q-hobby', 'hobby', 'ご趣味は、なんですか？', 'Goshumi wa, nan desu ka?', 'What are your hobbies?', ['goshumi', 'hobbies']),
  l('q-food', 'food', '好きなにほんの食べ物は、なんですか？', 'Suki na nihon no tabemono wa, nan desu ka?', "What's your favourite Japanese food?", ['tabemono', 'food']),
  l('q-natto', 'natto', '納豆は、食べられますか？', 'Nattou wa, taberaremasu ka?', 'Can you eat natto?', ['taberaremasu', 'can eat']),
  l('q-age', 'age', 'おいくつですか？', 'Oikutsu desu ka?', 'How old are you?', ['oikutsu', 'how old (polite)']),
  l('q-good', 'good', 'にほんご、上手ですね！', 'Nihongo, jouzu desu ne!', 'Your Japanese is good!', ['jouzu', 'good at']),
]
const SMALL_TALK: StaffLine[] = [
  l('hello-a', 'hello', 'はじめまして。', 'Hajimemashite.', 'Nice to meet you.', ['hajimemashite', 'said when you first meet']),
  l('fun-a', 'fun', '話せて、楽しかったです。', 'Hanasete, tanoshikatta desu.', 'It was fun talking to you.', ['tanoshikatta', 'was fun']),
  l('photo-a', 'photo', 'もちろん！撮りましょう。', 'Mochiron! Torimashou.', "Of course! Let's take one.", ['mochiron', 'of course']),
  l('again-a', 'meetagain', 'また、会いましょう。', 'Mata, aimashou.', "Let's meet again.", ['mata', 'again']),
  l('cheers-a', 'cheers', '乾杯しましょう！', 'Kanpai shimashou!', "Let's have a toast!", ['kanpai', 'cheers']),
]
/** Said in passing, in place of what shop staff say. */
export const MEET_AMBIENT: StaffLine[] = [
  l('meet-greet', 'ambient', 'こんにちは！', 'Konnichiwa!', 'Hello!', ['konnichiwa', 'hello']),
  l('meet-ack', 'ambient', 'そうなんですね！', 'Sou nan desu ne!', 'Oh, I see!', ['sou', 'so']),
  l('meet-huh', 'ambient', 'あ、ごめんなさい、なんですか？', 'A, gomen nasai, nan desu ka?', 'Oh, sorry, what was that?', ['nan', 'what']),
  l('meet-bye', 'ambient', 'じゃあ、また！', 'Jaa, mata!', 'See you!', ['mata', 'again']),
]

/** What you can ask. `about` finishes the sentence "You asked..." */
export const QUESTIONS = [
  { ask: 'name', about: 'their name', line: r('ask-name', 'お名前は？', 'Onamae wa?', "What's your name?") },
  { ask: 'from', about: 'where they are from', line: r('ask-from', 'ご出身は、どちらですか？', 'Goshusshin wa, dochira desu ka?', 'Where are you from?') },
  { ask: 'job', about: 'what they do', line: r('ask-job', 'お仕事は、何をしていますか？', 'Oshigoto wa, nani o shite imasu ka?', 'What do you do for work?') },
  { ask: 'dayoff', about: 'their days off', line: r('ask-dayoff', 'お休みの日は、何をしますか？', 'Oyasumi no hi wa, nani o shimasu ka?', 'What do you do on days off?') },
  { ask: 'tip', about: 'somewhere good nearby', line: r('ask-tip', 'このへんで、おすすめの場所はありますか？', 'Kono hen de, osusume no basho wa arimasu ka?', 'Anywhere you recommend around here?') },
  { ask: 'pets', about: 'dogs or cats', line: r('ask-pets', '犬派ですか？猫派ですか？', 'Inu-ha desu ka? Neko-ha desu ka?', 'Are you a dog or a cat person?') },
  { ask: 'karaoke', about: 'karaoke', line: r('ask-karaoke', 'カラオケで、何を歌いますか？', 'Karaoke de, nani o utaimasu ka?', 'What do you sing at karaoke?') },
  { ask: 'fail', about: 'their most embarrassing moment', line: r('ask-fail', '一番恥ずかしかったことは、なんですか？', 'Ichiban hazukashikatta koto wa, nan desu ka?', "What's your most embarrassing moment?") },
] as const
export type Ask = (typeof QUESTIONS)[number]['ask']

type Said = [jp: string, romaji: string, en: string, word: string, means: string]
const bio = (who: PersonId, said: Record<Ask, Said>) => Object.entries(said).map(([ask, [jp, romaji, en, word, means]]) => l(`bio-${who}-${ask}`, `bio-${ask}`, jp, romaji, en, [word, means], who))
export const BIOS: StaffLine[] = [
  ...bio('kota', {
    name: ['コウタです。よろしく！', 'Kouta desu. Yoroshiku!', "I'm Kota. Good to meet you!", 'yoroshiku', 'good to meet you (casual)'], from: ['大阪から、来ました。', 'Oosaka kara, kimashita.', 'From Osaka.', 'kara', 'from'],
    job: ['大学生です。', 'Daigakusei desu.', "I'm a university student.", 'daigakusei', 'university student'], dayoff: ['友達と、サッカーをします。', 'Tomodachi to, sakkaa o shimasu.', 'I play football with friends.', 'tomodachi', 'friends'],
    tip: ['駅の近くの、たこ焼き屋がおすすめです。', 'Eki no chikaku no, takoyaki-ya ga osusume desu.', 'The takoyaki place near the station.', 'eki', 'station'], pets: ['絶対、犬派です！', 'Zettai, inu-ha desu!', 'Definitely dogs!', 'inu', 'dog'],
    karaoke: ['アニメの歌です。下手ですけど。', 'Anime no uta desu. Heta desu kedo.', "Anime songs, but I'm bad at it.", 'heta', 'bad at'], fail: ['先生を、お母さんと呼びました。', 'Sensei o, okaasan to yobimashita.', 'I called my teacher "Mum".', 'okaasan', 'mum'],
  }),
  ...bio('aoi', {
    name: ['アオイと、いいます。', 'Aoi to, iimasu.', "I'm called Aoi.", 'to iimasu', 'am called'], from: ['北海道の、出身です。', 'Hokkaidou no, shusshin desu.', 'From Hokkaido.', 'shusshin', 'from originally'],
    job: ['病院で、働いています。', 'Byouin de, hataraite imasu.', 'I work at a hospital.', 'byouin', 'hospital'], dayoff: ['カフェで、本を読みます。', 'Kafe de, hon o yomimasu.', 'I read books at a cafe.', 'hon', 'book'],
    tip: ['近くに、きれいな公園がありますよ。', 'Chikaku ni, kirei na kouen ga arimasu yo.', "There's a beautiful park nearby.", 'kouen', 'park'], pets: ['猫派です。二匹、います。', 'Neko-ha desu. Nihiki, imasu.', "Cats. I've got two.", 'neko', 'cat'],
    karaoke: ['恥ずかしいので、歌いません。', 'Hazukashii node, utaimasen.', "I'm too shy to sing.", 'hazukashii', 'shy, embarrassed'], fail: ['パジャマで、コンビニに行きました。', 'Pajama de, konbini ni ikimashita.', 'I went to the konbini in my pyjamas.', 'pajama', 'pyjamas'],
  }),
  ...bio('yumi', {
    name: ['ユミです。どうぞよろしく。', 'Yumi desu. Douzo yoroshiku.', "I'm Yumi. Pleased to meet you.", 'yumi desu', "I'm Yumi"], from: ['東京で、生まれました。', 'Toukyou de, umaremashita.', 'I was born in Tokyo.', 'umaremashita', 'was born'],
    job: ['会社員です。毎日、忙しいです。', 'Kaishain desu. Mainichi, isogashii desu.', "I work in an office. It's busy every day.", 'isogashii', 'busy'], dayoff: ['昼まで、寝ています。', 'Hiru made, nete imasu.', 'I sleep until noon.', 'nete', 'sleeping'],
    tip: ['ここの、焼き鳥が最高ですよ。', 'Koko no, yakitori ga saikou desu yo.', 'The yakitori right here is the best.', 'saikou', 'the best'], pets: ['どちらも、好きです。', 'Dochira mo, suki desu.', 'I like both.', 'dochira mo', 'both'],
    karaoke: ['お酒を飲んだら、なんでも歌います！', 'Osake o nondara, nan demo utaimasu!', 'Once I have a drink, anything!', 'nan demo', 'anything'], fail: ['電車で寝て、終点まで行きました。', 'Densha de nete, shuuten made ikimashita.', 'I fell asleep on the train and rode to the last stop.', 'shuuten', 'last stop'],
  }),
  ...bio('master', {
    name: ['黒沢です。マスターと、呼んでください。', 'Kurosawa desu. Masutaa to, yonde kudasai.', "I'm Kurosawa. Call me Master.", 'yonde', 'call'], from: ['九州の、福岡です。', 'Kyuushuu no, fukuoka desu.', 'From Fukuoka, in Kyushu.', 'kyuushuu', 'Kyushu, the southern island'],
    job: ['この店を、二十年やっています。', 'Kono mise o, nijuunen yatte imasu.', "I've run this place for twenty years.", 'nijuunen', 'twenty years'], dayoff: ['海で、釣りをします。', 'Umi de, tsuri o shimasu.', 'I go fishing in the sea.', 'tsuri', 'fishing'],
    tip: ['朝のいちばに、行ってみてください。', 'Asa no ichiba ni, itte mite kudasai.', 'Try the morning market.', 'ichiba', 'market'], pets: ['猫が、店に住んでいます。', 'Neko ga, mise ni sunde imasu.', 'A cat lives in my bar.', 'sunde', 'living'],
    karaoke: ['古い歌だけです。', 'Furui uta dake desu.', 'Only old songs.', 'furui', 'old'], fail: ['お客さんの名前を、間違えました。', 'Okyakusan no namae o, machigaemashita.', "I got a customer's name wrong.", 'machigaemashita', 'got it wrong'],
  }),
]
export const MEET_LINES = [...SMALL_TALK, ...THEY_ASK, ...BIOS]

// ---------- Your card ----------
type Choice = [id: string, jp: string, romaji: string, en: string]
const group = (kind: string, tail: [string, string], en: (x: string) => string, rows: Choice[]) => rows.map(([id, jp, romaji, label]) => ({ id: `${kind}-${id}`, label: label[0].toUpperCase() + label.slice(1), line: r(`${kind}-${id}`, jp + tail[0], romaji[0].toUpperCase() + romaji.slice(1) + tail[1], en(label)) }))
export const CARD_CHOICES = {
  from: group('from', ['から、来ました。', ' kara, kimashita'], (x) => `I'm from ${x}`, [['au', 'オーストラリア', 'oosutoraria', 'Australia'], ['nz', 'ニュージーランド', 'nyuujiirando', 'New Zealand'], ['in', 'インド', 'indo', 'India'], ['uk', 'イギリス', 'igirisu', 'the UK'], ['us', 'アメリカ', 'amerika', 'the US'], ['ca', 'カナダ', 'kanada', 'Canada'], ['sg', 'シンガポール', 'shingapooru', 'Singapore'], ['de', 'ドイツ', 'doitsu', 'Germany'], ['fr', 'フランス', 'furansu', 'France']]),
  job: group('job', ['です。', ' desu'], (x) => `I'm ${x}`, [['designer', 'デザイナー', 'dezainaa', 'a designer'], ['student', '学生', 'gakusei', 'a student'], ['engineer', 'エンジニア', 'enjinia', 'an engineer'], ['teacher', '教師', 'kyoushi', 'a teacher'], ['office', '会社員', 'kaishain', 'an office worker'], ['nurse', '看護師', 'kangoshi', 'a nurse'], ['looking', '求職中', 'kyuushokuchuu', 'looking for work']]),
  hobby: group('hobby', ['が、好きです。', ' ga, suki desu'], (x) => `I like ${x}`, [['games', 'ゲーム', 'geemu', 'games'], ['photo', '写真', 'shashin', 'photography'], ['music', '音楽', 'ongaku', 'music'], ['cooking', '料理', 'ryouri', 'cooking'], ['anime', 'アニメ', 'anime', 'anime'], ['sport', 'スポーツ', 'supootsu', 'sport'], ['travel', '旅行', 'ryokou', 'travel']]),
  food: group('food', ['が、好きです。', ' ga, suki desu'], (x) => `I like ${x}`, [['ramen', 'ラーメン', 'raamen', 'ramen'], ['sushi', 'お寿司', 'osushi', 'sushi'], ['yakitori', '焼き鳥', 'yakitori', 'yakitori'], ['tonkatsu', 'とんかつ', 'tonkatsu', 'pork cutlets'], ['curry', 'カレー', 'karee', 'curry']]),
  stay: group('stay', ['です。', ' desu'], (x) => `For ${x}`, [['days', '五日間', 'itsukakan', 'five days'], ['week', '一週間', 'isshuukan', 'one week'], ['ten', '十日間', 'tookakan', 'ten days'], ['fortnight', '二週間', 'nishuukan', 'two weeks'], ['month', '一か月', 'ikkagetsu', 'one month']]),
  first: [{ id: 'first-yes', label: 'First time', line: r('first-yes', 'はい、初めてです。', 'Hai, hajimete desu', "Yes, it's my first time") }, { id: 'first-no', label: 'Second time', line: r('first-no', 'いいえ、二回目です。', 'Iie, nikaime desu', "No, it's my second time") }],
}
export type CardKind = keyof typeof CARD_CHOICES
export type Card = Record<CardKind, string>
export const CARD_LABEL: Record<CardKind, string> = { from: 'From', job: 'Work', hobby: 'Hobby', food: 'Favourite food', stay: 'Staying', first: 'Japan trips' }
export const CARD_KINDS = Object.keys(CARD_CHOICES) as CardKind[]
const KEY = 'machikado-card-v1'
/** Kept on this device only. Anything missing or unknown falls back to the first choice. */
export function loadCard(): Card {
  let saved: Partial<Card> = {}
  try { saved = (JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Card> | null) ?? {} } catch { /* no storage: use the defaults */ }
  return Object.fromEntries(CARD_KINDS.map((k) => [k, CARD_CHOICES[k].find((c) => c.id === saved[k])?.id ?? CARD_CHOICES[k][0].id])) as Card
}
export function saveCard(c: Card) { try { localStorage.setItem(KEY, JSON.stringify(c)) } catch { /* play on without saving */ } }

export const MEET_REPLIES: ReplyLine[] = [
  r('hajime', 'はじめまして。よろしくお願いします。', 'Hajimemashite. Yoroshiku onegaishimasu', 'Nice to meet you'),
  r('trip', '旅行で、来ました。', 'Ryokou de, kimashita', "I'm here on holiday"),
  r('madamada', 'いえいえ、まだまだです。', 'Ie ie, madamada desu', "No, no, I've a long way to go"),
  r('likeit', 'はい、好きです。', 'Hai, suki desu', 'Yes, I like it'),
  r('secret', '秘密です！', 'Himitsu desu!', "That's a secret!"), r('twenties', '二十代です。', 'Nijuudai desu', "I'm in my twenties"), r('thirties', '三十代です。', 'Sanjuudai desu', "I'm in my thirties"),
  r('hee', 'へえ、そうなんですか。', 'Hee, sou nan desu ka', 'Oh, is that so?'), r('nice', 'いいですね！', 'Ii desu ne!', "That's nice!"), r('wow', 'すごいですね！', 'Sugoi desu ne!', "That's amazing!"),
  r('really', '本当ですか？', 'Hontou desu ka?', 'Really?'), r('metoo', '私もです！', 'Watashi mo desu!', 'Me too!'),
  r('going', 'そろそろ、行きます。', 'Sorosoro, ikimasu', 'I should get going'), r('photo', '一緒に、写真をとってもいいですか？', 'Issho ni, shashin o totte mo ii desu ka?', 'Can we take a photo together?'),
  r('wasfun', '私も、楽しかったです。', 'Watashi mo, tanoshikatta desu', 'I had fun too'), r('kanpai', '乾杯！', 'Kanpai!', 'Cheers!'),
  ...QUESTIONS.map((q) => q.line), ...CARD_KINDS.flatMap((k) => CARD_CHOICES[k].map((c) => c.line)),
]
/** Your own name can't be recorded, so this one is for saying out loud. */
export const MY_NAME: ReplyLine = r('myname', '', '(your name) desu', "I'm (your name). Say it out loud!")
