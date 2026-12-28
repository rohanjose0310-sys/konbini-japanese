// Every spoken line in the game. Voices are generated from this file by scripts/make-audio.mjs.
import type { ReplyLine, StaffId, StaffLine } from './types.ts'

const s = (
  id: string, topic: string, jp: string, kana: string, romaji: string, en: string,
  key: [string, string],
): StaffLine => ({ id, topic, jp, kana, romaji, en, key })

/** Said in more than one place. */
const PAY: StaffLine[] = [
  s('pay-a', 'pay', 'お支払いはどうなさいますか？', 'オシハライワドオナサイマスカ', 'Oshiharai wa dou nasaimasu ka?', 'How would you like to pay?', ['oshiharai', 'payment']),
  s('pay-b', 'pay', 'お支払い方法は？', 'オシハライホオホオワ', 'Oshiharai houhou wa?', 'Payment method?', ['oshiharai', 'payment']),
]
export const AMBIENT: StaffLine[] = [
  s('greet', 'ambient', 'いらっしゃいませ！', 'イラッシャイマセ', 'Irasshaimase!', 'Welcome!', ['irasshaimase', 'welcome (no reply needed)']),
  s('ack', 'ambient', 'かしこまりました。', 'カシコマリマシタ', 'Kashikomarimashita.', 'Certainly.', ['kashikomarimashita', 'certainly']),
  s('wait', 'ambient', '少々お待ちください。', 'ショオショオオマチクダサイ', 'Shoushou omachi kudasai.', 'One moment, please.', ['omachi', 'wait']),
  s('confused', 'ambient', 'えっと…、すみません。', 'エットスミマセン', 'Etto... sumimasen.', 'Um... sorry?', ['sumimasen', 'sorry / excuse me']),
  s('bye', 'ambient', 'ありがとうございました。またお越しください。', 'アリガトオゴザイマシタマタオコシクダサイ', 'Arigatou gozaimashita. Mata okoshi kudasai.', 'Thank you. Please come again.', ['mata', 'again']),
  s('go-ahead', 'ambient', 'はい、どうぞ！', 'ハイドオゾ', 'Hai, douzo!', 'Yes, go ahead!', ['douzo', 'please / go ahead']),
]
export const KONBINI_LINES: StaffLine[] = [
  s('points-a', 'points', 'ポイントカードはありますか？', 'ポイントカアドワアリマスカ', 'Pointo kaado wa arimasu ka?', 'Do you have a point card?', ['pointo kaado', 'point card']),
  s('points-b', 'points', 'ポイントカードはお持ちですか？', 'ポイントカアドワオモチデスカ', 'Pointo kaado wa omochi desu ka?', 'Do you have a point card?', ['pointo kaado', 'point card']),
  s('heat-a', 'heat', '温めますか？', 'アタタメマスカ', 'Atatamemasu ka?', 'Would you like it heated up?', ['atatame', 'heat up']),
  s('heat-b', 'heat', 'こちら、温めますか？', 'コチラアタタメマスカ', 'Kochira, atatamemasu ka?', 'Would you like this heated up?', ['atatame', 'heat up']),
  s('bag-a', 'bag', '袋は要りますか？', 'フクロワイリマスカ', 'Fukuro wa irimasu ka?', 'Do you need a bag?', ['fukuro', 'bag']),
  s('bag-b', 'bag', '袋はご利用ですか？', 'フクロワゴリヨオデスカ', 'Fukuro wa goriyou desu ka?', 'Would you like a bag?', ['fukuro', 'bag']),
  s('bag-c', 'bag', 'レジ袋はご利用ですか？', 'レジブクロワゴリヨオデスカ', 'Rejibukuro wa goriyou desu ka?', 'Would you like a shopping bag?', ['rejibukuro', 'shopping bag']),
  s('chop-a', 'chopsticks', 'お箸は要りますか？', 'オハシワイリマスカ', 'Ohashi wa irimasu ka?', 'Do you need chopsticks?', ['ohashi', 'chopsticks']),
  s('chop-b', 'chopsticks', 'お箸はお付けしますか？', 'オハシワオツケシマスカ', 'Ohashi wa otsuke shimasu ka?', 'Shall I add chopsticks?', ['ohashi', 'chopsticks']),
  s('age-a', 'age', '画面のタッチをお願いします。', 'ガメンノタッチオオネガイシマス', 'Gamen no tacchi o onegaishimasu.', 'Please touch the screen.', ['gamen', 'screen']),
  s('tap-a', 'tap', 'こちらにタッチしてください。', 'コチラニタッチシテクダサイ', 'Kochira ni tacchi shite kudasai.', 'Please tap your card here.', ['tacchi', 'touch / tap']),
  s('receipt-a', 'receipt', 'レシートは要りますか？', 'レシイトワイリマスカ', 'Reshiito wa irimasu ka?', 'Do you need the receipt?', ['reshiito', 'receipt']),
  s('receipt-b', 'receipt', 'レシートはご利用ですか？', 'レシイトワゴリヨオデスカ', 'Reshiito wa goriyou desu ka?', 'Would you like the receipt?', ['reshiito', 'receipt']),
  s('total-650-a', 'total', '六百五十円です。', 'ロッピャクゴジュウエンデス', 'Roppyaku gojuu en desu.', '¥650', ['roppyaku gojuu', '650']),
  s('total-650-b', 'total', 'お会計、六百五十円になります。', 'オカイケエロッピャクゴジュウエンニナリマス', 'Okaikei, roppyaku gojuu en ni narimasu.', '¥650', ['roppyaku gojuu', '650']),
  s('total-420-a', 'total', '四百二十円です。', 'ヨンヒャクニジュウエンデス', 'Yonhyaku nijuu en desu.', '¥420', ['yonhyaku nijuu', '420']),
  s('total-420-b', 'total', 'お会計、四百二十円になります。', 'オカイケエヨンヒャクニジュウエンニナリマス', 'Okaikei, yonhyaku nijuu en ni narimasu.', '¥420', ['yonhyaku nijuu', '420']),
  s('total-480-a', 'total', '四百八十円です。', 'ヨンヒャクハチジュウエンデス', 'Yonhyaku hachijuu en desu.', '¥480', ['yonhyaku hachijuu', '480']),
  s('total-480-b', 'total', 'お会計、四百八十円になります。', 'オカイケエヨンヒャクハチジュウエンニナリマス', 'Okaikei, yonhyaku hachijuu en ni narimasu.', '¥480', ['yonhyaku hachijuu', '480']),
  s('total-1130-a', 'total', '千百三十円です。', 'センヒャクサンジュウエンデス', 'Sen hyaku sanjuu en desu.', '¥1,130', ['sen hyaku sanjuu', '1,130']),
  s('total-1130-b', 'total', 'お会計、千百三十円になります。', 'オカイケエセンヒャクサンジュウエンニナリマス', 'Okaikei, sen hyaku sanjuu en ni narimasu.', '¥1,130', ['sen hyaku sanjuu', '1,130']),
  ...PAY,
]
export const IZAKAYA_LINES: StaffLine[] = [
  s('party-a', 'party', '何名様ですか？', 'ナンメエサマデスカ', 'Nanmei-sama desu ka?', 'How many people?', ['nanmei', 'how many people']),
  s('party-b', 'party', '何名様でしょうか？', 'ナンメエサマデショオカ', 'Nanmei-sama deshou ka?', 'How many people?', ['nanmei', 'how many people']),
  s('seat-a', 'seat', 'カウンター席でもよろしいですか？', 'カウンタアセキデモヨロシイデスカ', 'Kauntaa-seki demo yoroshii desu ka?', 'Is a counter seat okay?', ['kauntaa-seki', 'counter seat']),
  s('guide-a', 'guide', 'こちらへどうぞ。', 'コチラエドオゾ', 'Kochira e douzo.', 'This way, please.', ['kochira', 'this way']),
  s('drink-a', 'drink', 'お飲み物はお決まりですか？', 'オノミモノワオキマリデスカ', 'Onomimono wa okimari desu ka?', 'Have you decided on drinks?', ['onomimono', 'drinks']),
  s('drink-b', 'drink', '先に、お飲み物をお伺いします。', 'サキニオノミモノオオウカガイシマス', 'Saki ni, onomimono o oukagai shimasu.', "I'll take your drinks order first.", ['onomimono', 'drinks']),
  s('otoshi-a', 'otoshi', 'こちら、お通しです。', 'コチラオトオシデス', 'Kochira, otooshi desu.', 'Here is your starter (added to the bill).', ['otooshi', 'small starter, charged per person']),
  s('food-a', 'food', 'ご注文はお決まりですか？', 'ゴチュウモンワオキマリデスカ', 'Gochuumon wa okimari desu ka?', 'Have you decided what to order?', ['gochuumon', 'order']),
  s('food-b', 'food', 'お食事はお決まりですか？', 'オショクジワオキマリデスカ', 'Oshokuji wa okimari desu ka?', 'Have you decided on food?', ['oshokuji', 'food / meal']),
  s('rec-yakitori', 'recommend', '今日のおすすめは、焼き鳥です。', 'キョオノオススメワヤキトリデス', 'Kyou no osusume wa, yakitori desu.', "Today's recommendation is yakitori.", ['osusume', 'recommendation']),
  s('rec-tamago', 'recommend', '今日のおすすめは、だし巻き卵です。', 'キョオノオススメワダシマキタマゴデス', 'Kyou no osusume wa, dashimaki tamago desu.', "Today's recommendation is rolled omelette.", ['tamago', 'egg']),
  s('rec-takoyaki', 'recommend', '今日のおすすめは、たこ焼きです。', 'キョオノオススメワタコヤキデス', 'Kyou no osusume wa, takoyaki desu.', "Today's recommendation is takoyaki.", ['tako', 'octopus']),
  s('sauce-a', 'sauce', 'タレと塩、どちらにしますか？', 'タレトシオドチラニシマスカ', 'Tare to shio, dochira ni shimasu ka?', 'Sauce or salt, which would you like?', ['shio', 'salt (tare = sauce)']),
  s('confirm-a', 'confirm', '以上でよろしいですか？', 'イジョオデヨロシイデスカ', 'Ijou de yoroshii desu ka?', 'Is that everything?', ['ijou', "that's all"]),
  s('refill-a', 'refill', 'おかわりはいかがですか？', 'オカワリワイカガデスカ', 'Okawari wa ikaga desu ka?', 'Would you like another drink?', ['okawari', 'refill / another one']),
  s('clear-a', 'clear', 'こちら、お下げしてもよろしいですか？', 'コチラオサゲシテモヨロシイデスカ', 'Kochira, osage shite mo yoroshii desu ka?', 'May I clear these plates?', ['osage', 'take away']),
  s('last-a', 'last', 'ラストオーダーですが、ご注文はございますか？', 'ラストオオダアデスガゴチュウモンワゴザイマスカ', 'Rasuto oodaa desu ga, gochuumon wa gozaimasu ka?', "It's last orders. Would you like anything?", ['rasuto oodaa', 'last orders']),
  s('split-a', 'split', 'お会計は、ご一緒ですか？別々ですか？', 'オカイケエワゴイッショデスカベツベツデスカ', 'Okaikei wa, goissho desu ka? Betsubetsu desu ka?', 'Paying together, or separately?', ['betsubetsu', 'separately']),
  s('cashonly-a', 'cashonly', 'お支払いは、現金のみですが、よろしいですか？', 'オシハライワゲンキンノミデスガヨロシイデスカ', 'Oshiharai wa, genkin nomi desu ga, yoroshii desu ka?', "It's cash only. Is that okay?", ['genkin nomi', 'cash only']),
  s('total-2380-a', 'total', '二千三百八十円です。', 'ニセンサンビャクハチジュウエンデス', 'Nisen sanbyaku hachijuu en desu.', '¥2,380', ['nisen sanbyaku hachijuu', '2,380']),
  s('total-2380-b', 'total', 'お会計、二千三百八十円になります。', 'オカイケエニセンサンビャクハチジュウエンニナリマス', 'Okaikei, nisen sanbyaku hachijuu en ni narimasu.', '¥2,380', ['nisen sanbyaku hachijuu', '2,380']),
  s('total-3430-a', 'total', '三千四百三十円です。', 'サンゼンヨンヒャクサンジュウエンデス', 'Sanzen yonhyaku sanjuu en desu.', '¥3,430', ['sanzen yonhyaku sanjuu', '3,430']),
  s('total-3430-b', 'total', 'お会計、三千四百三十円になります。', 'オカイケエサンゼンヨンヒャクサンジュウエンニナリマス', 'Okaikei, sanzen yonhyaku sanjuu en ni narimasu.', '¥3,430', ['sanzen yonhyaku sanjuu', '3,430']),
  s('total-2080-a', 'total', '二千八十円です。', 'ニセンハチジュウエンデス', 'Nisen hachijuu en desu.', '¥2,080', ['nisen hachijuu', '2,080']),
  s('total-2080-b', 'total', 'お会計、二千八十円になります。', 'オカイケエニセンハチジュウエンニナリマス', 'Okaikei, nisen hachijuu en ni narimasu.', '¥2,080', ['nisen hachijuu', '2,080']),
  s('total-3060-a', 'total', '三千六十円です。', 'サンゼンロクジュウエンデス', 'Sanzen rokujuu en desu.', '¥3,060', ['sanzen rokujuu', '3,060']),
  s('total-3060-b', 'total', 'お会計、三千六十円になります。', 'オカイケエサンゼンロクジュウエンニナリマス', 'Okaikei, sanzen rokujuu en ni narimasu.', '¥3,060', ['sanzen rokujuu', '3,060']),
  ...PAY,
]

export const RAMEN_LINES: StaffLine[] = [
  s('ticket-a', 'ticket', '先に、食券をお買い求めください。', 'サキニショッケンオオカイモトメクダサイ', 'Saki ni, shokken o okaimotome kudasai.', 'Please buy a meal ticket first.', ['shokken', 'meal ticket']),
  s('ticket-b', 'ticket', 'すみません、先に食券をお願いします。', 'スミマセンサキニショッケンオオネガイシマス', 'Sumimasen, saki ni shokken o onegaishimasu.', 'Sorry, your meal ticket first, please.', ['shokken', 'meal ticket']),
  s('notes-a', 'notes', 'こちらの券売機は、千円札しか使えません。', 'コチラノケンバイキワセンエンサツシカツカエマセン', 'Kochira no kenbaiki wa, sen-en satsu shika tsukaemasen.', 'This machine only takes 1,000 yen notes.', ['sen-en satsu', '1,000 yen note']),
  s('notes-b', 'notes', 'すみません、一万円札は使えません。', 'スミマセンイチマンエンサツワツカエマセン', 'Sumimasen, ichiman-en satsu wa tsukaemasen.', "Sorry, it doesn't take 10,000 yen notes.", ['tsukaemasen', "can't be used"]),
  s('how-a', 'how', 'お金を入れて、ボタンを押してください。', 'オカネオイレテボタンオオシテクダサイ', 'Okane o irete, botan o oshite kudasai.', 'Put your money in, then press a button.', ['botan', 'button']),
  s('popular-tl', 'popular', '一番人気は、左上のボタンです。', 'イチバンニンキワヒダリウエノボタンデス', 'Ichiban ninki wa, hidari ue no botan desu.', 'The most popular one is the top left button.', ['hidari ue', 'top left']),
  s('popular-tr', 'popular', '一番人気は、右うえのボタンです。', 'イチバンニンキワミギウエノボタンデス', 'Ichiban ninki wa, migi ue no botan desu.', 'The most popular one is the top right button.', ['migi ue', 'top right']),
  s('popular-bl', 'popular', '一番人気は、左下のボタンです。', 'イチバンニンキワヒダリシタノボタンデス', 'Ichiban ninki wa, hidari shita no botan desu.', 'The most popular one is the bottom left button.', ['hidari shita', 'bottom left']),
  s('popular-br', 'popular', '一番人気は、右下のボタンです。', 'イチバンニンキワミギシタノボタンデス', 'Ichiban ninki wa, migi shita no botan desu.', 'The most popular one is the bottom right button.', ['migi shita', 'bottom right']),
  s('sit-a', 'sit', 'お好きな席へどうぞ。', 'オスキナセキエドオゾ', 'Osuki na seki e douzo.', 'Sit anywhere you like.', ['osuki na', 'whichever you like']),
  s('sit-b', 'sit', '奥の席へどうぞ。', 'オクノセキエドオゾ', 'Oku no seki e douzo.', 'Please take the seat at the back.', ['oku', 'the back']),
  s('take-a', 'take', '食券をお預かりします。', 'ショッケンオオアズカリシマス', 'Shokken o oazukari shimasu.', "I'll take your meal ticket.", ['oazukari', 'take / look after']),
  s('firm-a', 'firm', '麺の硬さは、どうしますか？', 'メンノカタサワドオシマスカ', 'Men no katasa wa, dou shimasu ka?', 'How firm would you like your noodles?', ['katasa', 'firmness']),
  s('firm-b', 'firm', '麺の硬さのお好みは？', 'メンノカタサノオコノミワ', 'Men no katasa no okonomi wa?', 'How do you like your noodles?', ['men', 'noodles']),
  s('rich-a', 'rich', '味の濃さは、どうしますか？', 'アジノコサワドオシマスカ', 'Aji no kosa wa, dou shimasu ka?', 'How strong would you like the soup?', ['aji no kosa', 'strength of flavour']),
  s('garlic-a', 'garlic', 'ニンニク、入れますか？', 'ニンニクイレマスカ', 'Ninniku, iremasu ka?', 'Would you like garlic in it?', ['ninniku', 'garlic']),
  s('garlic-b', 'garlic', 'ニンニクは、お入れしますか？', 'ニンニクワオイレシマスカ', 'Ninniku wa, oire shimasu ka?', 'Shall I add garlic?', ['ninniku', 'garlic']),
  s('rice-a', 'rice', 'ライスは無料ですが、いかがですか？', 'ライスワムリョオデスガイカガデスカ', 'Raisu wa muryou desu ga, ikaga desu ka?', 'Rice is free. Would you like some?', ['muryou', 'free']),
  s('bib-a', 'bib', '紙エプロンはご利用ですか？', 'カミエプロンワゴリヨオデスカ', 'Kami epuron wa goriyou desu ka?', 'Would you like a paper bib?', ['kami epuron', 'paper apron']),
  s('water-a', 'water', 'お水はセルフサービスです。', 'オミズワセルフサアビスデス', 'Omizu wa serufu saabisu desu.', 'Water is self-service.', ['omizu', 'water']),
  s('serve-shoyu', 'serve', 'お待たせしました、醤油ラーメンです。', 'オマタセシマシタショオユラアメンデス', 'Omatase shimashita, shouyu raamen desu.', 'Sorry to keep you waiting. Soy sauce ramen.', ['shouyu', 'soy sauce']),
  s('serve-miso', 'serve', 'お待たせしました、味噌ラーメンです。', 'オマタセシマシタミソラアメンデス', 'Omatase shimashita, miso raamen desu.', 'Sorry to keep you waiting. Miso ramen.', ['omatase shimashita', 'sorry for the wait']),
  s('serve-tonkotsu', 'serve', 'お待たせしました、とんこつラーメンです。', 'オマタセシマシタトンコツラアメンデス', 'Omatase shimashita, tonkotsu raamen desu.', 'Sorry to keep you waiting. Pork bone ramen.', ['tonkotsu', 'pork bone']),
  s('serve-shio', 'serve', 'お待たせしました、塩ラーメンです。', 'オマタセシマシタシオラアメンデス', 'Omatase shimashita, shio raamen desu.', 'Sorry to keep you waiting. Salt ramen.', ['shio', 'salt']),
  s('hot-a', 'hot', '器が熱いので、お気をつけください。', 'ウツワガアツイノデオキオツケクダサイ', 'Utsuwa ga atsui node, oki o tsuke kudasai.', 'Careful, the bowl is hot.', ['atsui', 'hot']),
  s('more-a', 'more', '替え玉はいかがですか？', 'カエダマワイカガデスカ', 'Kaedama wa ikaga desu ka?', 'Would you like extra noodles?', ['kaedama', 'a second serving of noodles']),
]

const r = (id: string, jp: string, kana: string, romaji: string, en: string): ReplyLine =>
  ({ id, jp, kana, romaji, en })

export const REPLIES: ReplyLine[] = [
  r('yes', 'はい、お願いします。', 'ハイオネガイシマス', 'Hai, onegaishimasu', 'Yes, please'),
  r('no', 'いいえ、大丈夫です。', 'イイエダイジョオブデス', 'Iie, daijoubu desu', 'No, thank you'),
  r('none', 'ありません。', 'アリマセン', 'Arimasen', "I don't have one"),
  r('card', 'カードでお願いします。', 'カアドデオネガイシマス', 'Kaado de onegaishimasu', 'By card, please'),
  r('cash', '現金でお願いします。', 'ゲンキンデオネガイシマス', 'Genkin de onegaishimasu', 'Cash, please'),
  r('suica', 'スイカでお願いします。', 'スイカデオネガイシマス', 'Suica de onegaishimasu', 'By Suica, please'),
  r('notyet', 'まだです。', 'マダデス', 'Mada desu', 'Not yet'),
  r('recommend', 'おすすめはなんですか？', 'オススメワナンデスカ', 'Osusume wa nan desu ka?', 'What do you recommend?'),
  r('one', '一人です。', 'ヒトリデス', 'Hitori desu', 'One person'),
  r('two', '二人です。', 'フタリデス', 'Futari desu', 'Two people'),
  r('fine', 'はい、大丈夫です。', 'ハイダイジョオブデス', 'Hai, daijoubu desu', "Yes, that's fine"),
  r('beer1', 'とりあえず、生で。', 'トリアエズナマデ', 'Toriaezu, nama de', 'A draft beer for now'),
  r('beer2', 'なまを二つください。', 'ナマオフタツクダサイ', 'Nama o futatsu kudasai', 'Two draft beers, please'),
  r('tea1', 'ウーロン茶を一つください。', 'ウウロンチャオヒトツクダサイ', 'Uuron-cha o hitotsu kudasai', 'One oolong tea, please'),
  r('tea2', 'ウーロン茶を二つください。', 'ウウロンチャオフタツクダサイ', 'Uuron-cha o futatsu kudasai', 'Two oolong teas, please'),
  r('call', 'すみません、注文いいですか？', 'スミマセンチュウモンイイデスカ', 'Sumimasen, chuumon ii desu ka?', 'Excuse me, can I order?'),
  r('this', 'これ、お願いします。', 'コレオネガイシマス', 'Kore, onegaishimasu', 'This one, please'),
  r('tare', 'タレでお願いします。', 'タレデオネガイシマス', 'Tare de onegaishimasu', 'With sauce, please'),
  r('shio', '塩でお願いします。', 'シオデオネガイシマス', 'Shio de onegaishimasu', 'With salt, please'),
  r('omakase', 'おまかせでお願いします。', 'オマカセデオネガイシマス', 'Omakase de onegaishimasu', "I'll leave it to you"),
  r('thatsall', 'はい、以上です。', 'ハイイジョオデス', 'Hai, ijou desu', "Yes, that's all"),
  r('refill', '生、おかわりお願いします。', 'ナマオカワリオネガイシマス', 'Nama, okawari onegaishimasu', 'Another draft beer, please'),
  r('bill', 'お会計お願いします。', 'オカイケエオネガイシマス', 'Okaikei onegaishimasu', 'The bill, please'),
  r('together', '一緒でお願いします。', 'イッショデオネガイシマス', 'Issho de onegaishimasu', 'Together, please'),
  r('separate', '別々でお願いします。', 'ベツベツデオネガイシマス', 'Betsubetsu de onegaishimasu', 'Separately, please'),
  r('gochisou', 'ごちそうさまでした。', 'ゴチソオサマデシタ', 'Gochisousama deshita', 'Thank you for the meal'),
  r('itadaki', 'いただきます。', 'イタダキマス', 'Itadakimasu', "Let's eat (said before a meal)"),
  r('change', '両替できますか？', 'リョオガエデキマスカ', 'Ryougae dekimasu ka?', 'Can you change this note?'),
  r('howto', '使い方がわかりません。', 'ツカイカタガワカリマセン', 'Tsukaikata ga wakarimasen', "I don't know how to use it"),
  r('firm', '硬めでお願いします。', 'カタメデオネガイシマス', 'Katame de onegaishimasu', 'Firm, please'),
  r('soft', '柔らかめでお願いします。', 'ヤワラカメデオネガイシマス', 'Yawarakame de onegaishimasu', 'Soft, please'),
  r('regular', '普通でお願いします。', 'フツウデオネガイシマス', 'Futsuu de onegaishimasu', 'Regular, please'),
  r('strong', '濃いめでお願いします。', 'コイメデオネガイシマス', 'Koime de onegaishimasu', 'Strong, please'),
  r('light', '薄めでお願いします。', 'ウスメデオネガイシマス', 'Usume de onegaishimasu', 'Light, please'),
  r('nogarlic', 'ニンニク抜きでお願いします。', 'ニンニクヌキデオネガイシマス', 'Ninniku nuki de onegaishimasu', 'No garlic, please'),
  r('kaedama', '替え玉お願いします。', 'カエダマオネガイシマス', 'Kaedama onegaishimasu', 'Extra noodles, please'),
  r('again', 'もう一度お願いします。', 'モオイチドオネガイシマス', 'Mou ichido onegaishimasu', 'Once more, please'),
  r('slowly', 'ゆっくりお願いします。', 'ユックリオネガイシマス', 'Yukkuri onegaishimasu', 'Slowly, please'),
  r('thanks', 'ありがとうございます。', 'アリガトオゴザイマス', 'Arigatou gozaimasu', 'Thank you'),
]

export const lineById = Object.fromEntries([...KONBINI_LINES, ...IZAKAYA_LINES, ...RAMEN_LINES, ...AMBIENT].map((l) => [l.id, l])) as Record<string, StaffLine>
export const replyById = Object.fromEntries(REPLIES.map((l) => [l.id, l])) as Record<string, ReplyLine>

/** VOICEVOX style ids. Credits for each voice are shown on the credits screen. */
export const VOICES: Record<StaffId | 'you', { style: number; credit: string; label: string; slip: string }> = {
  sora: { style: 16, credit: 'VOICEVOX:九州そら', label: 'Konbini, woman', slip: 'そら' },
  takehiro: { style: 11, credit: 'VOICEVOX:玄野武宏', label: 'Konbini, man', slip: 'たけひろ' },
  ryusei: { style: 13, credit: 'VOICEVOX:青山龍星', label: 'Izakaya, man', slip: 'りゅうせい' },
  tsumugi: { style: 8, credit: 'VOICEVOX:春日部つむぎ', label: 'Izakaya, woman', slip: 'つむぎ' },
  sorin: { style: 53, credit: 'VOICEVOX:麒ヶ島宗麟', label: 'Ramen shop, man', slip: 'そうりん' },
  himari: { style: 14, credit: 'VOICEVOX:冥鳴ひまり', label: 'Ramen shop, woman', slip: 'ひまり' },
  you: { style: 2, credit: 'VOICEVOX:四国めたん', label: 'You', slip: '' },
}
/** Which staff say which lines, so only the audio the game uses is generated. */
export const CAST: [staff: StaffId[], lines: StaffLine[]][] = [
  [['sora', 'takehiro'], [...KONBINI_LINES, ...AMBIENT]],
  [['ryusei', 'tsumugi'], [...IZAKAYA_LINES, ...AMBIENT]],
  [['sorin', 'himari'], [...RAMEN_LINES, ...AMBIENT]],
]
