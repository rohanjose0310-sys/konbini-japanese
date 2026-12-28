// What the staff can recommend, and the lines they say about each thing.
import { capital, spoken } from './reading.ts'
import type { BillItem, StaffLine } from './types.ts'

export type Unit = 'stick' | 'plate' | 'piece' | 'bowl' | 'slices' | 'each'
export type Flavour = 'fatty' | 'light' | 'sweet' | 'crunchy' | 'sour' | 'assari' | 'kotteri' | 'creamy' | 'fishy'
export type Dish = {
  id: string; jp: string; romaji: string
  /** Plain English, used as the answer to "what is it?" */
  is: string
  group: 'chicken' | 'meat' | 'other' | 'tuna' | 'fish' | 'shellfish' | 'broth' | 'topping' | 'hot' | 'onigiri' | 'gift'; price: number
  /** How it is counted when you order. */
  unit: Unit
  /** What the staff say when you ask how it tastes. */
  flavour?: Flavour
  explain: [jp: string, romaji: string, en: string, key: [string, string]]
}
type Row = [id: string, jp: string, romaji: string, is: string, price: number, xj: string, xr: string, xe: string, word: string, means: string]
const dishes = (group: Dish['group'], unit: Unit, rows: Row[], flavours: Flavour[] = []): Dish[] => rows.map(([id, jp, romaji, is, price, xj, xr, xe, word, means], i) =>
  ({ id, jp, romaji, is, group, unit, price, flavour: flavours[i], explain: [xj, xr, xe, [word, means]] }))

/** Prices go up in steps of 50 so that every possible bill can be recorded whole. */
export const IZAKAYA_MENU: Dish[] = [
  ...dishes('chicken', 'stick', [
    ['momo', 'もも', 'momo', 'Chicken thigh', 200, 'とりの、もも肉です。ジューシーで、一番人気です。', 'Tori no, momoniku desu. Juushii de, ichiban ninki desu.', "It's chicken thigh. Juicy, and the most popular.", 'momoniku', 'thigh meat'],
    ['negima', 'ねぎま', 'negima', 'Chicken and spring onion', 200, 'とり肉と、ネギの串です。', 'Toriniku to, negi no kushi desu.', "It's a skewer of chicken and spring onion.", 'negi', 'spring onion'],
    ['tsukune', 'つくね', 'tsukune', 'Chicken meatball', 250, 'とりの、ひき肉のお団子です。', 'Tori no, hikiniku no odango desu.', "It's a minced chicken meatball.", 'hikiniku', 'minced meat'],
    ['kawa', 'とり皮', 'torikawa', 'Chicken skin', 150, 'とりの、皮です。パリパリですよ。', 'Tori no, kawa desu. Paripari desu yo.', "It's chicken skin. Nice and crispy.", 'kawa', 'skin'],
    ['sunagimo', '砂ぎも', 'sunagimo', 'Chicken gizzard', 200, 'とりの、胃袋です。コリコリしていますよ。', 'Tori no, ibukuro desu. Korikori shite imasu yo.', "It's chicken stomach (gizzard). It's crunchy.", 'ibukuro', 'stomach'],
    ['hatsu', 'ハツ', 'hatsu', 'Chicken heart', 200, 'とりの、心臓です。塩がおすすめです。', 'Tori no, shinzou desu. Shio ga osusume desu.', "It's chicken heart. I recommend it with salt.", 'shinzou', 'heart'],
    ['reba', 'レバー', 'rebaa', 'Chicken liver', 200, 'とりの、肝臓です。とろっとしていますよ。', 'Tori no, kanzou desu. Torotto shite imasu yo.', "It's chicken liver. It's soft and creamy.", 'kanzou', 'liver'],
    ['bonjiri', 'ぼんじり', 'bonjiri', 'Chicken tail', 200, 'とりの、しっぽのお肉です。脂が多いです。', 'Tori no, shippo no oniku desu. Abura ga ooi desu.', "It's meat from the chicken's tail. It's fatty.", 'shippo', 'tail'],
    ['seseri', 'せせり', 'seseri', 'Chicken neck', 200, 'とりの、首のお肉です。', 'Tori no, kubi no oniku desu.', "It's meat from the chicken's neck.", 'kubi', 'neck'],
    ['nankotsu', '軟骨', 'nankotsu', 'Chicken cartilage', 200, 'とりの、やわらかい骨です。コリコリですよ。', 'Tori no, yawarakai hone desu. Korikori desu yo.', "It's soft chicken bone (cartilage). It's crunchy.", 'hone', 'bone'],
    ['tebasaki', '手羽先', 'tebasaki', 'Chicken wing', 250, 'とりの、羽のお肉です。', 'Tori no, hane no oniku desu.', "It's chicken wing.", 'hane', 'wing'],
    ['sasami', 'ささみ', 'sasami', 'Lean chicken breast fillet', 200, 'とりの、胸のお肉です。脂が少ないです。', 'Tori no, mune no oniku desu. Abura ga sukunai desu.', "It's chicken breast. It's low in fat.", 'mune', 'breast'],
  ]),
  ...dishes('meat', 'plate', [
    ['gyuutan', '牛タン', 'gyuutan', 'Beef tongue', 1000, '牛の、舌です。', 'Ushi no, shita desu.', "It's beef tongue.", 'shita', 'tongue'],
    ['harami', 'ハラミ', 'harami', 'Beef skirt', 900, '牛の、お腹の近くのお肉です。やわらかいですよ。', 'Ushi no, onaka no chikaku no oniku desu. Yawarakai desu yo.', "It's beef from near the belly (skirt). It's tender.", 'onaka no chikaku', 'near the belly'],
    ['karubi', 'カルビ', 'karubi', 'Beef short rib', 950, '牛の、あばらのお肉です。脂が多いです。', 'Ushi no, abara no oniku desu. Abura ga ooi desu.', "It's beef rib meat. It's fatty.", 'abara', 'ribs'],
    ['butabara', '豚バラ', 'butabara', 'Pork belly', 650, '豚の、お腹のお肉です。', 'Buta no, onaka no oniku desu.', "It's pork belly.", 'onaka', 'belly'],
    ['motsu', 'もつ煮込み', 'motsu nikomi', 'Stewed offal', 600, '豚の、腸を煮込んだ料理です。', 'Buta no, chou o nikonda ryouri desu.', "It's stewed pork intestines.", 'chou', 'intestines'],
  ]),
  ...dishes('other', 'plate', [
    ['tamago', 'だし巻き卵', 'dashimaki tamago', 'Rolled omelette', 650, '卵を、くるくる巻いた料理です。', 'Tamago o, kurukuru maita ryouri desu.', "It's egg, rolled up.", 'tamago', 'egg'],
    ['takoyaki', 'たこ焼き', 'takoyaki', 'Octopus balls', 700, 'タコが入った、丸い食べ物です。', 'Tako ga haitta, marui tabemono desu.', "It's a round snack with octopus inside.", 'tako', 'octopus'],
  ]),
]
export const SUSHI_MENU: Dish[] = [
  ...dishes('tuna', 'piece', [
    ['akami', '赤身', 'akami', 'Lean tuna', 300, 'マグロの、赤いところです。脂が少ないです。', 'Maguro no, akai tokoro desu. Abura ga sukunai desu.', "It's the red part of the tuna. It's low in fat.", 'akai tokoro', 'red part'],
    ['chuutoro', '中トロ', 'chuutoro', 'Medium-fatty tuna', 600, 'マグロの、お腹のところです。脂は、大トロより少ないです。', 'Maguro no, onaka no tokoro desu. Abura wa, ootoro yori sukunai desu.', "It's tuna belly. It has less fat than otoro.", 'ootoro yori sukunai', 'less than otoro'],
    ['ootoro', '大トロ', 'ootoro', 'The fattiest tuna belly', 900, 'マグロの、一番脂が多いところです。高いですが、おいしいですよ。', 'Maguro no, ichiban abura ga ooi tokoro desu. Takai desu ga, oishii desu yo.', "It's the fattiest part of the tuna. It's expensive, but delicious.", 'ichiban abura ga ooi', 'the most fat'],
  ], ['light', 'fatty', 'fatty']),
  ...dishes('fish', 'piece', [
    ['engawa', 'えんがわ', 'engawa', 'Flounder fin muscle', 350, 'ヒラメの、ヒレのところです。', 'Hirame no, hire no tokoro desu.', "It's the fin part of a flounder.", 'hire', 'fin'],
    ['hamachi', 'ハマチ', 'hamachi', 'Young yellowtail', 300, '若い、ブリです。', 'Wakai, buri desu.', "It's young yellowtail.", 'wakai', 'young'],
    ['buri', 'ブリ', 'buri', 'Adult yellowtail', 400, '大きくなった、ハマチです。冬が、おいしいです。', 'Ookiku natta, hamachi desu. Fuyu ga, oishii desu.', "It's fully grown hamachi. It's best in winter.", 'ookiku natta', 'grown big'],
    ['aburi', '炙りサーモン', 'aburi saamon', 'Seared salmon', 300, '少し焼いた、サーモンです。', 'Sukoshi yaita, saamon desu.', "It's lightly seared salmon.", 'yaita', 'grilled'],
    ['aji', 'アジ', 'aji', 'Horse mackerel', 300, '青い魚です。生姜と、ネギで食べます。', 'Aoi sakana desu. Shouga to, negi de tabemasu.', "It's a blue-backed fish. You eat it with ginger and spring onion.", 'shouga', 'ginger'],
    ['shimesaba', 'しめ鯖', 'shimesaba', 'Vinegared mackerel', 300, 'お酢に漬けた、サバです。', 'Osu ni tsuketa, saba desu.', "It's mackerel cured in vinegar.", 'osu', 'vinegar'],
    ['anago', '穴子', 'anago', 'Sea eel', 450, '海の、うなぎみたいな魚です。', 'Umi no, unagi mitai na sakana desu.', "It's a fish like eel, from the sea.", 'unagi mitai', 'like eel'],
  ], ['crunchy', 'fatty', 'fatty', 'fatty', 'light', 'sour', 'sweet']),
  ...dishes('shellfish', 'piece', [
    ['ikura', 'イクラ', 'ikura', 'Salmon roe', 500, '鮭の、卵です。', 'Sake no, tamago desu.', "It's salmon eggs.", 'tamago', 'eggs'],
    ['uni', 'ウニ', 'uni', 'Sea urchin', 800, 'トゲトゲの、海の生き物です。', 'Togetoge no, umi no ikimono desu.', "It's a spiky sea creature.", 'togetoge', 'spiky'],
    ['hotate', 'ホタテ', 'hotate', 'Scallop', 350, '大きい、貝です。', 'Ookii, kai desu.', "It's a big shellfish.", 'kai', 'shellfish'],
  ], ['light', 'sweet', 'sweet']),
]
export const RAMEN_MENU: Dish[] = [
  ...dishes('broth', 'bowl', [
    ['shouyu', '醤油ラーメン', 'shouyu raamen', 'Soy sauce broth', 850, '醤油味の、スープです。', 'Shouyu aji no, suupu desu.', "It's a soy sauce soup.", 'shouyu aji', 'soy sauce flavour'],
    ['shio', '塩ラーメン', 'shio raamen', 'Clear salt broth', 850, '塩味の、透明なスープです。', 'Shio aji no, toumei na suupu desu.', "It's a clear, salt-flavoured soup.", 'toumei', 'clear'],
    ['miso', '味噌ラーメン', 'miso raamen', 'Miso broth', 950, '味噌味の、スープです。', 'Miso aji no, suupu desu.', "It's a miso soup.", 'miso aji', 'miso flavour'],
    ['tonkotsu', 'とんこつラーメン', 'tonkotsu raamen', 'White pork bone broth', 900, '豚の骨の、白いスープです。', 'Buta no hone no, shiroi suupu desu.', "It's a white pork bone soup.", 'buta no hone', 'pork bone'],
    ['paitan', 'とりパイタンラーメン', 'tori paitan raamen', 'White chicken broth', 950, 'とりの骨の、白いスープです。', 'Tori no hone no, shiroi suupu desu.', "It's a white chicken bone soup.", 'tori no hone', 'chicken bone'],
    ['gyokai', '魚介とんこつラーメン', 'gyokai tonkotsu raamen', 'Pork bone and fish broth', 1000, '豚の骨と、魚のスープです。', 'Buta no hone to, sakana no suupu desu.', "It's a pork bone and fish soup.", 'sakana', 'fish'],
    ['niboshi', '煮ぼしラーメン', 'niboshi raamen', 'Dried sardine broth', 900, '小さい、干した魚のスープです。', 'Chiisai, hoshita sakana no suupu desu.', "It's a soup made from small dried fish.", 'hoshita sakana', 'dried fish'],
  ], ['assari', 'assari', 'kotteri', 'kotteri', 'creamy', 'kotteri', 'fishy']),
  ...dishes('topping', 'slices', [
    ['bara', 'バラチャーシュー', 'bara chaashuu', 'Pork belly slices', 300, '豚の、お腹のお肉です。とろとろですよ。', 'Buta no, onaka no oniku desu. Torotoro desu yo.', "It's pork belly. It melts in your mouth.", 'onaka', 'belly'],
    ['katarosu', '肩ロースチャーシュー', 'kata roosu chaashuu', 'Pork shoulder slices', 300, '豚の、肩のお肉です。脂は、バラより少ないです。', 'Buta no, kata no oniku desu. Abura wa, bara yori sukunai desu.', "It's pork shoulder. It has less fat than belly.", 'kata', 'shoulder'],
    ['torichashu', 'とりチャーシュー', 'tori chaashuu', 'Chicken breast slices', 250, 'とりの、胸のお肉です。さっぱりですよ。', 'Tori no, mune no oniku desu. Sappari desu yo.', "It's chicken breast. It's light.", 'mune', 'breast'],
  ]),
  ...dishes('topping', 'each', [['ajitama', '味たま', 'ajitama', 'Marinated egg', 120, '醤油に漬けた、卵です。', 'Shouyu ni tsuketa, tamago desu.', "It's an egg soaked in soy sauce.", 'tamago', 'egg']]),
]
export const KONBINI_MENU: Dish[] = [
  ...dishes('hot', 'each', [
    ['karaage', '唐揚げ', 'karaage', 'Fried chicken', 250, 'とりの、揚げ物です。', 'Tori no, agemono desu.', "It's deep-fried chicken.", 'agemono', 'fried food'],
    ['korokke', 'コロッケ', 'korokke', 'Potato croquette', 150, 'じゃがいもの、揚げ物です。', 'Jagaimo no, agemono desu.', "It's deep-fried potato.", 'jagaimo', 'potato'],
    ['corndog', 'アメリカンドッグ', 'amerikan doggu', 'Corn dog', 150, 'ソーセージの、揚げ物です。', 'Sooseeji no, agemono desu.', "It's a deep-fried sausage.", 'sooseeji', 'sausage'],
    ['anman', 'あんまん', 'anman', 'Sweet bean bun', 150, 'あんこが入った、甘い蒸しパンです。', 'Anko ga haitta, amai mushipan desu.', "It's a sweet steamed bun with red bean paste.", 'anko', 'red bean paste'],
  ]),
  ...dishes('onigiri', 'each', [
    ['shake', 'しゃけおにぎり', 'shake onigiri', 'Salmon rice ball', 200, '焼いた、お魚です。ピンクの魚です。', 'Yaita, osakana desu. Pinku no sakana desu.', "It's grilled fish. The pink one.", 'pinku no sakana', 'pink fish'],
    ['ume', '梅おにぎり', 'ume onigiri', 'Pickled plum rice ball', 150, 'すっぱい、梅干しです。', 'Suppai, umeboshi desu.', "It's sour pickled plum.", 'suppai', 'sour'],
    ['mentaiko', '明太子おにぎり', 'mentaiko onigiri', 'Spicy cod roe rice ball', 200, 'からい、魚の卵です。', 'Karai, sakana no tamago desu.', "It's spicy fish eggs.", 'karai', 'spicy'],
    ['konbu', '昆布おにぎり', 'konbu onigiri', 'Sweet kelp rice ball', 150, '甘い、海藻です。', 'Amai, kaisou desu.', "It's sweet seaweed.", 'kaisou', 'seaweed'],
  ]),
]
export const STORE_MENU: Dish[] = dishes('gift', 'each', [
  ['tenugui', '手ぬぐい', 'tenugui', 'Thin cotton hand towel', 900, '薄い、綿のタオルです。', 'Usui, men no taoru desu.', "It's a thin cotton towel.", 'taoru', 'towel'],
  ['furoshiki', '風呂敷', 'furoshiki', 'Wrapping cloth', 1500, '物を包む、布です。', 'Mono o tsutsumu, nuno desu.', "It's a cloth for wrapping things.", 'tsutsumu', 'wrap'],
  ['hashioki', '箸置き', 'hashioki', 'Chopstick rest', 500, 'お箸を置く、小さい台です。', 'Ohashi o oku, chiisai dai desu.', "It's a small stand to put chopsticks on.", 'ohashi o oku', 'put chopsticks down'],
  ['fuurin', '風鈴', 'fuurin', 'Wind chime', 1500, '風で鳴る、夏のベルです。', 'Kaze de naru, natsu no beru desu.', "It's a summer bell that rings in the wind.", 'kaze', 'wind'],
  ['daruma', 'だるま', 'daruma', 'Lucky wishing doll', 900, 'お願いごとをする、赤い人形です。', 'Onegaigoto o suru, akai ningyou desu.', "It's a red doll you make a wish on.", 'onegaigoto', 'a wish'],
  ['kokeshi', 'こけし', 'kokeshi', 'Painted wooden doll', 1500, '木でできた、人形です。', 'Ki de dekita, ningyou desu.', "It's a doll made of wood.", 'ki', 'wood'],
])
export const dishById = Object.fromEntries([...IZAKAYA_MENU, ...SUSHI_MENU, ...RAMEN_MENU, ...KONBINI_MENU, ...STORE_MENU].map((d) => [d.id, d])) as Record<string, Dish>
export const dishOf = (l: StaffLine) => dishById[l.id.split('-')[1]]
export const asBill = (d: Dish, qty: number): BillItem => ({ jp: d.jp, en: `${capital(d.romaji)}, ${d.is.toLowerCase()}`, qty, price: d.price })

const OPENERS = [
  ['今日のおすすめは、X です。', 'Kyou no osusume wa, X desu.', "Today's recommendation is X."],
  ['X が、人気ですよ。', 'X ga, ninki desu yo.', 'X is popular.'],
  ['X は、いかがですか？', 'X wa, ikaga desu ka?', 'How about X?'],
]
const COUNTED: Record<Unit, [jp: string, romaji: string, en: string]> = { stick: ['一本', 'Ippon', 'a stick'], plate: ['一皿', 'Hitosara', 'a plate'], piece: ['一貫', 'Ikkan', 'a piece'],
  bowl: ['一杯', 'Ippai', 'a bowl'], slices: ['三枚', 'Sanmai', 'for three slices'], each: ['一つ', 'Hitotsu', 'each'] }
/** Four lines a dish: recommending it, explaining it, its price, and bringing it to you. */
export const menuLines = (menu: Dish[]): StaffLine[] => menu.flatMap((d, i) => {
  const line = (topic: string, jp: string, romaji: string, en: string, key: [string, string]): StaffLine => ({ id: `${topic}-${d.id}`, topic, jp, kana: '', romaji, en, key, oneSpeed: true })
  const [one, ichi, each] = COUNTED[d.unit], [jp, romaji, en] = OPENERS[i % 3], name = capital(d.romaji), cost = spoken('', d.price, ['円です。', 'エンデス', ' en desu.'])
  return [
    line('open', jp.replace('X ', d.jp), capital(romaji.replace('X', d.romaji)), en.replace('X', name), [d.romaji, d.is.toLowerCase()]),
    line('explain', d.explain[0], d.explain[1], d.explain[2], d.explain[3]),
    line('cost', `${one}、${cost.jp}`, `${ichi}, ${cost.romaji.toLowerCase()}`, `¥${d.price.toLocaleString('en-US')} ${each}`, [cost.romaji.replace(' en desu.', '').toLowerCase(), d.price.toLocaleString('en-US')]),
    ...(['topping', 'hot', 'onigiri', 'gift'].includes(d.group) ? [] : [d.unit === 'piece' ? line('bring', `はい、${d.jp}です。`, `Hai, ${d.romaji} desu.`, `Here you are, ${d.romaji}.`, [d.romaji, d.is.toLowerCase()])
      : line('bring', `お待たせしました、${d.jp}です。`, `Omatase shimashita, ${d.romaji} desu.`, `Sorry to keep you waiting. Here is your ${d.romaji}.`, [d.romaji, d.is.toLowerCase()])]),
  ]
})
/** One line for every bill you can run up. */
export const totalLines = (from: number, to: number) => totalsFor(Array.from({ length: (to - from) / 50 + 1 }, (_, i) => from + i * 50))
export const totalsFor = (totals: number[]): StaffLine[] => totals.map((n) => {
  const l = spoken('', n, ['円になります。', 'エンニナリマス', ' en ni narimasu.'])
  return { id: `total-${n}`, topic: 'total', jp: `お会計、${l.jp}`, kana: `オカイケエ${l.kana}`, romaji: `Okaikei, ${l.romaji.toLowerCase()}`, en: `¥${n.toLocaleString('en-US')}`, key: [l.romaji.replace(' en ni narimasu.', '').toLowerCase(), n.toLocaleString('en-US')], oneSpeed: true }
})
