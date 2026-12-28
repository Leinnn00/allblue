/* =====================================================
   プランデータ(ここを書き換えると plan.html / apply.html の表示・料金が変わります)
   料金の元データ: all blue新規料金表.xlsx (2026-12)。通貨はフィリピンペソ
   price: 販売価格 / regular: 通常料金(取り消し線で表示。無ければ書かない)
   cur: "JPY" のプラン(クルージング)は、まだ円の仮料金
   courses: 本数・日数・時間などの選択肢 [{ id, name, price, regular, days, group, label, sub }]
     group/label/sub は選択ボタンの見出し・大きい文字・小さい文字(無ければ name を表示)
   titleBr: 詳細ページの見出しで改行してよい位置に <wbr> を入れた題名(無ければ title)
   rating / reviews: 口コミの星と件数。reviews が 0 なら表示しない(本物の数字が用意できたら入れる)
   tiers: 1組の人数別の1名あたり料金 [{ min: 何名から, price }]
   kidsNote: 人数欄の下に出す、お子さま料金の案内(無ければ出さない)
   starts: 集合時間の選択肢 / timelineNote: タイムスケジュールの説明
   imgs: 上部のスライド写真 / gallery: スライド横にチラ見せし、押すと拡大する写真(無ければスライドだけ) [{ src, alt }]
   fees: 必ずかかる別途料金 [{ name, price, per }]
   options の per: "person"=人数分 / "personDay"=人数×日数 / "seat"=定員(cap)ごとに1台・1艇(unit)
     人数はオプションごとにお客様が選ぶ。最初は全員分(台・艇で数えるプランでは1名)
     price: null は「料金はお問い合わせ」(合計に入れない) / checked: true は最初から選択
     single: そのオプションを使うのが1名だけのとき足すシングルチャージ(複数名の申し込みでも、使うのが1名なら足す)
     age: 対象年齢(選択肢の下に小さく表示)
   ===================================================== */


var COMMON_PICKUP_FAQ = ["Q. ホテルへの送迎はありますか？", "A. マクタン島内のホテルは無料で送迎します。それ以外のエリアはご相談ください。"];

/* マリンスポーツのオプション(単品の販売価格) */
var MARINE_PHP = [
  { id: "para", name: "パラセーリング", price: 3600, per: "person", age: "小学生から" },
  { id: "banana", name: "バナナボート(15分)", price: 3600, per: "seat", cap: 8, unit: "艇", age: "小学生から" },
  { id: "jet", name: "ジェットスキー(30分)", price: 3600, per: "seat", cap: 2, unit: "台", age: "小学生から" },
  { id: "jet60", name: "ジェットスキー(1時間)", price: 7200, per: "seat", cap: 2, unit: "台", age: "小学生から" },
  { id: "wake", name: "ウェイクボード(20分)", price: 5000, per: "person", age: "中学生から" }
];
/* アイランドホッピングと一緒に申し込むと、マリンスポーツは販売価格からさらに10%off */
var ISLAND_MARINE = MARINE_PHP.map(function (o) {
  return { id: o.id, name: o.name, price: Math.round(o.price * 0.9), regular: o.price, per: o.per, cap: o.cap, unit: o.unit, age: o.age };
});
var ALCOHOL = { id: "alcohol", name: "お酒の飲み放題", price: 500, per: "person" };
var ISLAND_OPTIONS = [
  { id: "trial", name: "体験ダイビング", price: 2000, per: "person", age: "10歳から" },
  { id: "fun", name: "ファンダイビング(認定ライセンス保持者のみ)", price: 2500, per: "person" },
  { id: "skin", name: "スキンダイビング", price: 1000, per: "person" },
  ALCOHOL
].concat(ISLAND_MARINE);
/* 器材はフルレンタルのみ(1日1,000ペソ) */
var GEAR = { id: "gear", name: "器材フルレンタル", price: 1000, per: "personDay", checked: true };
var EXTRA_DIVE = { id: "extradive", name: "午後の追加1dive", price: 1500, per: "person", single: 1000 };
var TRIAL_EXTRA = { id: "extradive", name: "体験ダイビング 追加1dive", price: 1800, per: "person" };
var NITROX = { id: "nitrox", name: "ナイトロックス(エンリッチドエア)", price: null, per: "person" };
var SEA_FEE = [{ name: "入海料・出港税", price: 400, per: "personDay" }];
var NIGHT_FAQ = ["Q. 早朝ダイビングやナイトダイビングはできますか？", "A. お問い合わせください。LINEでご案内します。"];
/* マリンスポーツ単品：集合時間は 9:00〜15:00 の1時間ごと、体験は約30分後から */
var MARINE_STARTS = ["9:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"];
var MARINE_TIME_NOTE = "10:00に集合する場合の例です。集合時間は9:00〜15:00の1時間ごとに選べます。時刻は状況により前後します。";
var MARINE_PICKUP_FAQ = ["Q. ホテルへの送迎はありますか？", "A. マクタン島内のホテルは無料で送迎します。1名でのご参加や、前日14:00以降に確定したご予約は無料送迎の対象外です。それ以外のエリアはご相談ください。"];
/* マリンスポーツのうち、exclude を除いたもの */
function marineExcept(exclude) {
  return MARINE_PHP.filter(function (o) { return exclude.indexOf(o.id) === -1; });
}

/* クルージング用(円の仮料金のまま) */
var MARINE_OPTIONS = [
  { id: "alcohol", name: "お酒の飲み放題", price: 1300, per: "person" },
  { id: "para", name: "パラセーリング", price: 4000, per: "person", age: "小学生から" },
  { id: "banana", name: "バナナボート", price: 2500, per: "person", age: "小学生から" },
  { id: "jet", name: "ジェットスキー", price: 4500, per: "seat", cap: 2, unit: "台", age: "小学生から" }
];
var CRUISE_MARINE_FAQ = ["Q. マリンスポーツも追加できますか？", "A. はい。パラセーリング・バナナボート・ジェットスキーをオプションで追加いただけます。"];
var CRUISE_TIMELINE_BASE = [["08:30", "ホテルお迎え"], ["09:00", "出港"], ["10:00", "クルージング"], ["12:00", "船上ランチ"], ["14:00", "帰港に向けて出発"], ["15:00", "帰港・ホテルへ送迎"]];
function CRUISE_TIMELINE_WATER(act) {
  return [["08:30", "ホテルお迎え"], ["09:00", "出港"], ["10:00", "クルージング"], ["10:40", act], ["12:00", "船上ランチ"], ["14:00", "帰港に向けて出発"], ["15:00", "帰港・ホテルへ送迎"]];
}

/* ジンベエザメ・アイランドホッピングの人数欄の下に出す案内 */
var KIDS_NOTE = "9歳以下のお子さまは料金が変わります。LINEでご相談ください。";

/* ジンベエザメ：1組の人数で1名あたりの料金が変わる。各プランの price は一番安い料金(4名以上) */
var JINBE_TIERS = [{ min: 1, price: 15000 }, { min: 2, price: 8000 }, { min: 3, price: 6500 }, { min: 4, price: 5500 }];
/* スミロン島 + ツマログの滝 */
var JINBE_SUMILON_TIERS = [{ min: 1, price: 16500 }, { min: 2, price: 9500 }, { min: 3, price: 8000 }, { min: 4, price: 7000 }];
/* オスロブ・スミロン島ダイビング(上の料金 + ダイビング2本分 4,000) */
var JINBE_DIVE_TIERS = [{ min: 1, price: 20500 }, { min: 2, price: 13500 }, { min: 3, price: 12000 }, { min: 4, price: 11000 }];
var JINBE_OPTIONS = [];
var JINBE_DIVE_OPTIONS = [{ id: "dive1", name: "ダイビング 1本(認定ライセンス保持者のみ)", price: 2000, per: "person" }];
var JINBE_FAQ = [
  ["Q. 泳げなくても参加できますか？", "A. 泳ぎが苦手な方でも、ライフジャケットを使用するため問題なくご参加いただけます。"],
  ["Q. スノーケリング未経験でも参加できますか？", "A. はい、大丈夫です。日本人インストラクターが丁寧にレクチャーします。"],
  ["Q. 写真データはいつもらえますか？", "A. 当日中にAirDropやギガファイル便などで共有いたします。"],
  ["Q. 小さな子どもも参加できますか？", "A. 0歳からご参加いただけます。9歳以下のお子さまは料金が変わりますので、LINEでご相談ください。早朝出発の長い移動になりますので、ご不安な点は事前にご相談ください。"]
];

var PLANS = {

  "jinbe-tumalog": {
    genre: "ジンベエザメツアー", genreUrl: "tours/jinbe-packs.html",
    title: "ジンベエザメ・ツマログの滝ツアー", badge: "定番", img: "photos/jinbe_2.jpeg",
    facts: [["所要時間", "1日"], ["集合場所", "お泊りのホテル"], ["対象年齢", "0歳〜"], ["催行人数", "1名〜"]],
    overview: "セブ島オスロブで、世界最大の魚「ジンベエザメ」と一緒に泳ぐ感動体験。遭遇率は驚異の99%。日本人インストラクターがすぐそばで決定的瞬間を撮影します。泳いだ後はツマログの滝で涼しく遊べる、満足度の高い定番プランです。",
    tags: ["遭遇率99%", "水中写真無料", "ホテル無料送迎", "日本人インストラクター同行"],
    recommend: ["セブ島で一番の思い出を作りたい方", "友人や家族、カップルでの特別な体験を探している方", "SNS映えする写真をしっかり残したい方"],
    timeline: [["02:00", "ホテルお迎え"], ["05:30", "オスロブ到着・準備"], ["06:30", "ジンベエザメと一緒にスノーケリング"], ["07:30", "ツマログの滝"], ["12:00", "昼食"], ["15:00", "ホテルへ到着・解散"]],
    included: ["ホテル往復送迎", "器材一式レンタル", "日本人インストラクター同行", "水中写真データ", "昼食", "入場料・保険料"],
    excluded: ["個人的な飲食代", "ホテル以外への送迎"],
    faq: JINBE_FAQ,
    rating: 0, reviews: 0, price: 5500, tiers: JINBE_TIERS, childPrice: null, kidsNote: KIDS_NOTE, unit: "名", peopleLabel: "人数",
    options: JINBE_DIVE_OPTIONS
  },

  "jinbe-tumalog-sumilon": {
    genre: "ジンベエザメツアー", genreUrl: "tours/jinbe-packs.html",
    title: "ジンベエザメ + ツマログの滝 + スミロン島ツアー", badge: "一番人気", img: "photos/jinbe_2.jpeg",
    facts: [["所要時間", "1日"], ["集合場所", "お泊りのホテル"], ["対象年齢", "0歳〜"], ["催行人数", "1名〜"]],
    overview: "ジンベエザメとのスノーケリング、ツマログの滝、白い砂浜のスミロン島を1日で巡る欲張りプラン。感動・絶景・のんびりビーチ時間まで、セブ南部の魅力をぎゅっと詰め込んだ一番人気のコースです。",
    tags: ["遭遇率99%", "ツマログの滝", "スミロン島", "ホテル無料送迎"],
    recommend: ["せっかくなら全部楽しみたい方", "友人や家族、カップルでの特別な1日にしたい方", "SNS映えする写真をたくさん残したい方"],
    timeline: [["02:00", "ホテルお迎え"], ["05:30", "オスロブ到着・準備"], ["06:30", "ジンベエザメと一緒にスノーケリング"], ["07:30", "スミロン島へ移動"], ["09:30", "ツマログの滝"], ["13:00", "昼食"], ["16:00", "ホテルへ到着・解散"]],
    included: ["ホテル往復送迎", "器材一式レンタル", "日本人インストラクター同行", "水中写真データ", "昼食", "入場料・保険料"],
    excluded: ["個人的な飲食代", "ホテル以外への送迎"],
    faq: JINBE_FAQ,
    rating: 0, reviews: 0, price: 7000, tiers: JINBE_SUMILON_TIERS, childPrice: null, kidsNote: KIDS_NOTE, unit: "名", peopleLabel: "人数",
    options: JINBE_DIVE_OPTIONS
  },

  /* 時刻・含まれるものは未確定。timeline が空の間は、日程を表示しない */
  "jinbe-dive": {
    genre: "ジンベエザメツアー", genreUrl: "tours/jinbe-packs.html",
    title: "ジンベエザメ + スミロン島ダイビングツアー", badge: "NEW", img: "photos/jinbe_2.jpeg",
    notice: "このツアーは認定ライセンス(Cカード)をお持ちの方限定です。ライセンスをお持ちでない方は、スノーケリングのジンベエザメツアーをご利用ください。",
    facts: [["所要時間", "1日(2ダイブ)"], ["集合場所", "お泊りのホテル"], ["参加条件", "認定ライセンス保持者"], ["催行人数", "1名〜"]],
    overview: "ジンベエザメで有名なオスロブと、白い砂浜のスミロン島でダイビングを楽しむ1日ツアー。日本人インストラクターが同行します。",
    tags: ["オスロブ", "スミロン島", "ダイビング2本", "日本人インストラクター同行"],
    recommend: ["ジンベエザメの海で潜ってみたい方", "セブ南部の海を1日で楽しみたい方", "いつもと違うポイントで潜りたい方"],
    timeline: [],
    included: ["ホテル往復送迎", "ダイビング2本", "日本人インストラクター同行"],
    excluded: ["個人的な飲食代", "ホテル以外への送迎", "ダイビング器材のレンタル(お問い合わせください)"],
    faq: [
      ["Q. どんなライセンスが必要ですか？", "A. 認定ライセンス(Cカード)が必要です。お持ちのランクや経験本数によってご案内が変わる場合がありますので、LINEでご相談ください。"],
      ["Q. ライセンスを持っていない人も一緒に行けますか？", "A. LINEでご相談ください。スノーケリングのジンベエザメツアーもございます。"]
    ],
    rating: 0, reviews: 0, price: 11000, tiers: JINBE_DIVE_TIERS, childPrice: null, unit: "名", peopleLabel: "人数",
    options: JINBE_OPTIONS
  },

  /* ---- 一旦非表示(2026-12-28)：カワサン滝 / スミロン島のみ。料金は旧料金のまま ----
     戻すとき：この囲みを外し、tours/jinbe-packs.html のカードと gas/Code.gs の PLAN_LIST のコメントも外す
  "jinbe-kawasan": {
    genre: "ジンベエザメツアー", genreUrl: "tours/jinbe-packs.html",
    title: "ジンベエザメ・カワサン滝ツアー", badge: "", img: "photos/jinbe_2.jpeg",
    facts: [["所要時間", "1日"], ["集合場所", "お泊りのホテル"], ["対象年齢", "0歳〜"], ["催行人数", "1名〜"]],
    overview: "ジンベエザメとのスノーケリングに、セブ島を代表する絶景スポット・カワサン滝をセットにした1日プラン。エメラルドグリーンの滝つぼで泳げる、人気のコースです。",
    tags: ["遭遇率99%", "カワサン滝", "ホテル無料送迎", "日本人インストラクター同行"],
    recommend: ["ジンベエザメも滝も両方楽しみたい方", "絶景の写真を残したい方", "ご家族・友人グループでの旅行に"],
    timeline: [["02:00", "ホテルお迎え"], ["05:30", "オスロブ到着・準備"], ["06:30", "ジンベエザメと一緒にスノーケリング"], ["09:00", "カワサン滝へ移動"], ["12:00", "昼食"], ["13:00", "カワサン滝で自由時間"], ["18:00", "ホテルへ到着・解散"]],
    included: ["ホテル往復送迎", "器材一式レンタル", "日本人インストラクター同行", "水中写真データ", "昼食", "入場料・保険料"],
    excluded: ["個人的な飲食代", "ホテル以外への送迎"],
    faq: JINBE_FAQ,
    rating: 0, reviews: 0, price: 5500, tiers: JINBE_TIERS, childPrice: null, kidsNote: KIDS_NOTE, unit: "名", peopleLabel: "人数",
    options: [
      { id: "canyoning", name: "キャニオニング", price: null, per: "person" }
    ]
  },

  "jinbe-sumilon": {
    genre: "ジンベエザメツアー", genreUrl: "tours/jinbe-packs.html",
    title: "ジンベエザメ + スミロン島ツアー", badge: "", img: "photos/jinbe_2.jpeg",
    facts: [["所要時間", "1日"], ["集合場所", "お泊りのホテル"], ["対象年齢", "0歳〜"], ["催行人数", "1名〜"]],
    overview: "ジンベエザメとのスノーケリングに、真っ白な砂浜が広がるスミロン島をセットにした1日プラン。透明度抜群の海でのんびり過ごせる、リゾート気分たっぷりのコースです。",
    tags: ["遭遇率99%", "スミロン島", "ホテル無料送迎", "日本人インストラクター同行"],
    recommend: ["海の景色をたっぷり楽しみたい方", "ビーチでのんびり過ごしたい方", "ご家族・カップルでの旅行に"],
    timeline: [["02:00", "ホテルお迎え"], ["05:30", "オスロブ到着・準備"], ["06:30", "ジンベエザメと一緒にスノーケリング"], ["09:00", "スミロン島へ移動"], ["13:00", "昼食"], ["16:00", "ホテルへ到着・解散"]],
    included: ["ホテル往復送迎", "器材一式レンタル", "日本人インストラクター同行", "水中写真データ", "昼食", "入場料・保険料"],
    excluded: ["個人的な飲食代", "ホテル以外への送迎"],
    faq: JINBE_FAQ,
    rating: 0, reviews: 0, price: 5500, tiers: JINBE_TIERS, childPrice: null, kidsNote: KIDS_NOTE, unit: "名", peopleLabel: "人数",
    options: JINBE_OPTIONS
  },
  ---- ここまで非表示 ---- */

  "island-3": {
    genre: "アイランドホッピング", genreUrl: "tours/island-packs.html",
    title: "アイランドホッピング3島めぐり", badge: "映え度No.1", img: "photos/beach_hut.jpg",
    facts: [["所要時間", "7時間(9:00〜16:00)"], ["集合場所", "お泊りのホテル"], ["対象年齢", "制限なし"], ["催行人数", "1名〜"]],
    overview: "コバルトブルーの海に浮かぶナルスアン島・パンダノン島・ヒルトゥガン島の離島3島を1日で巡る、一番満足度の高い欲張りツアー。透明度抜群の海洋保護区でのシュノーケリングはもちろん、上陸してのBBQランチやフリードリンクも付いて大満足の内容です。日本人インストラクターが同行するので、島の魅力を存分に楽しんでいただけます。",
    tags: ["離島3島めぐり", "BBQランチ付き", "海洋保護区でスノーケル", "日本人インストラクター同行"],
    recommend: ["SNS映えする離島の絶景を残したい方", "友人や家族、グループでリゾート気分を味わいたい方", "シュノーケリングもBBQも欲張りに楽しみたい方"],
    timeline: [["08:30", "ホテルお迎え"], ["09:00", "出港"], ["09:40", "ヒルトゥガン島・スノーケリング or ダイビング"], ["10:30", "ヒルトゥガン島からナルスアン島に出航"], ["11:00", "ナルスアン島散策"], ["11:30", "ナルスアン島からパンダノン島に出航"], ["12:30", "パンダノン島上陸、BBQランチ(フルーツ盛り合わせ付き)"], ["14:30", "パンダノン島を出港"], ["15:30", "帰港・ホテルへ送迎"]],
    included: ["ホテル往復送迎(マクタン島内)", "シュノーケリング器材レンタル", "BBQランチ(フルーツ盛り合わせ付き)", "フリードリンク(お菓子付き)", "日本人インストラクター同行", "入場料・保険料"],
    excluded: ["個人的な飲食代", "お酒(オプションで飲み放題)", "ダイビング・マリンスポーツ(オプション)"],
    faq: [["Q. ダイビングやマリンスポーツも追加できますか？", "A. はい。体験ダイビングや、パラセーリング・バナナボートなどのマリンスポーツをオプションで追加いただけます。"], ["Q. お酒は飲めますか？", "A. オプションでお酒を含むフリードリンク(飲み放題)にアップグレードできます。"], ["Q. 子供も参加できますか？", "A. はい、お子様も参加いただけます。9歳以下のお子さまは料金が変わりますので、LINEでご相談ください。"]],
    rating: 0, reviews: 0, price: 5500, regular: 6000, childPrice: null, kidsNote: KIDS_NOTE, unit: "名", peopleLabel: "人数",
    options: ISLAND_OPTIONS
  },

  "island-2": {
    genre: "アイランドホッピング", genreUrl: "tours/island-packs.html",
    title: "アイランドホッピング2島めぐり", badge: "", img: "photos/beach_hut.jpg",
    facts: [["所要時間", "約6時間"], ["集合場所", "お泊りのホテル"], ["対象年齢", "制限なし"], ["催行人数", "1名〜"]],
    overview: "ヒルトゥガン島とパンダノン島の2島をのんびり巡るアイランドホッピング。透明度抜群の海でシュノーケリングを楽しんだあとは、ビーチでBBQランチ。少しゆったりめのスケジュールで楽しみたい方におすすめです。",
    tags: ["離島2島めぐり", "BBQランチ付き", "海洋保護区でスノーケル", "日本人インストラクター同行"],
    recommend: ["ゆったりしたスケジュールで楽しみたい方", "お子様連れのご家族", "島の海でのんびり過ごしたい方"],
    timeline: [["08:30", "ホテルお迎え"], ["09:00", "出港"], ["09:40", "ヒルトゥガン島・スノーケリング or ダイビング"], ["11:00", "パンダノン島へ移動"], ["12:00", "パンダノン島上陸、BBQランチ(フルーツ盛り合わせ付き)"], ["14:00", "パンダノン島を出港"], ["15:00", "帰港・ホテルへ送迎"]],
    included: ["ホテル往復送迎(マクタン島内)", "シュノーケリング器材レンタル", "BBQランチ(フルーツ盛り合わせ付き)", "フリードリンク(お菓子付き)", "日本人インストラクター同行", "入場料・保険料"],
    excluded: ["個人的な飲食代", "お酒(オプションで飲み放題)", "ダイビング・マリンスポーツ(オプション)"],
    faq: [["Q. 2島と3島の違いは？", "A. 3島コースはナルスアン島散策が加わります。2島コースは移動が少なく、ゆったり過ごせます。"], ["Q. お酒は飲めますか？", "A. オプションでお酒を含むフリードリンク(飲み放題)にアップグレードできます。"]],
    rating: 0, reviews: 0, price: 4500, regular: 5000, childPrice: null, kidsNote: KIDS_NOTE, unit: "名", peopleLabel: "人数",
    options: ISLAND_OPTIONS
  },

  "island-olango": {
    genre: "アイランドホッピング", genreUrl: "tours/island-packs.html",
    title: "オランゴ島カリビアンリゾートツアー + イワシトルネードスノーケリング",
    titleBr: "オランゴ島<wbr>カリビアン<wbr>リゾート<wbr>ツアー + <wbr>イワシトルネード<wbr>スノーケリング", badge: "NEW", img: "photos/caribbean/beach_parasol.jpg",
    imgs: ["photos/caribbean/beach_parasol.jpg", "photos/caribbean/sardine_tornado.jpg", "photos/caribbean/garden.jpg", "photos/caribbean/sardine_school.jpg", "photos/caribbean/blue_stairs.jpg"],
    gallery: [
      { src: "photos/caribbean/beach_parasol.jpg", alt: "パラソルとソファが並ぶビーチ" },
      { src: "photos/caribbean/sardine_tornado.jpg", alt: "太陽の光の中で渦を巻くイワシの大群" },
      { src: "photos/caribbean/garden.jpg", alt: "芝生の広場とかやぶき屋根の建物" },
      { src: "photos/caribbean/swing.jpg", alt: "海に面したブランコ" },
      { src: "photos/caribbean/sardine_reef.jpg", alt: "サンゴのそばを泳ぐイワシの大群" },
      { src: "photos/caribbean/blue_stairs.jpg", alt: "空へ続く青い階段" },
      { src: "photos/caribbean/palm.jpg", alt: "ヤシの木と青空" },
      { src: "photos/caribbean/sardine_school.jpg", alt: "海を埋めつくすイワシの群れ" }
    ],
    facts: [["所要時間", "約6時間(仮)"], ["集合場所", "お泊りのホテル"], ["対象年齢", "制限なし"], ["催行人数", "1名〜"]],
    overview: "オランゴ島のカリビアンリゾートでのんびり過ごし、イワシの大群が渦を巻く「イワシトルネード」をスノーケリングで見に行くツアー。日本人インストラクターが同行します。※スケジュールなどの内容は仮のものです。",
    tags: ["オランゴ島", "イワシトルネード", "スノーケリング", "日本人インストラクター同行"],
    recommend: ["リゾートでゆったり過ごしたい方", "イワシの大群を間近で見たい方", "ダイビングをしなくても海の中を楽しみたい方"],
    timeline: [["08:30", "ホテルお迎え(仮)"], ["09:00", "出港(仮)"], ["10:00", "イワシトルネードスノーケリング(仮)"], ["11:30", "オランゴ島カリビアンリゾートへ(仮)"], ["14:00", "オランゴ島を出港(仮)"], ["15:00", "帰港・ホテルへ送迎(仮)"]],
    included: ["ホテル往復送迎(マクタン島内)", "スノーケリング器材レンタル", "日本人インストラクター同行", "※含まれるものは仮です"],
    excluded: ["個人的な飲食代", "ダイビング・マリンスポーツ(オプション)"],
    faq: [["Q. 泳げなくても参加できますか？", "A. ライフジャケットを着用し、インストラクターがサポートします。(仮)"]],
    rating: 0, reviews: 0, price: 3500, regular: 4000, childPrice: null, kidsNote: KIDS_NOTE, unit: "名", peopleLabel: "人数",
    options: ISLAND_OPTIONS
  },

  "fun-island": {
    genre: "ファンダイビング", genreUrl: "tours/fun-packs.html",
    title: "離島(海洋保護区)ファンダイビング", badge: "海洋保護区", img: "photos/sardine_run.jpg",
    notice: "ファンダイビングは認定ライセンス(Cカード)をお持ちの方限定です。ライセンスをお持ちでない方は体験ダイビングをご利用ください。",
    facts: [["所要時間", "1日2ダイブ(1〜3日)"], ["集合場所", "お泊りのホテル"], ["参加条件", "認定ライセンス保持者"], ["催行人数", "1名〜"]],
    overview: "透明度抜群の離島の海洋保護区で、2本たっぷり潜るファンダイビング。魚影の濃いポイントを、経験豊富な日本人インストラクターが案内します。器材はフルレンタル(別料金)があるので手ぶらでOK。2日・3日のコースもあります。",
    tags: ["海洋保護区で1日2本", "器材フルレンタルあり", "ホテル無料送迎", "日本人インストラクター同行"],
    recommend: ["透明度の高い海でのんびり潜りたい方", "魚の多いポイントを楽しみたい方", "世界有数のダイビングスポットを経験したい方"],
    timeline: [["08:30", "ホテルお迎え"], ["09:00", "出港"], ["10:00", "1本目のダイビング"], ["12:00", "2本目のダイビング"], ["14:00", "帰港・ホテルへ送迎"]],
    included: ["ホテル往復送迎", "ダイビング(コースの本数)", "日本人インストラクター同行", "ランチ", "保険料"],
    excluded: ["個人的な飲食代", "器材フルレンタル(1日1,000ペソ)", "入海料・出港税(1日400ペソ)", "追加ダイブ(オプション)"],
    faq: [["Q. ブランクがあっても潜れますか？", "A. 久しぶりの方は、インストラクターが安全に配慮してご案内します。ご不安な点は事前にご相談ください。"], NIGHT_FAQ, COMMON_PICKUP_FAQ],
    rating: 0, reviews: 0, price: 4500, childPrice: null, unit: "名", peopleLabel: "人数",
    courseLabel: "コース",
    courses: [
      { id: "d2", group: "オランゴ島 / ヒルトゥガン島", label: "2dive", sub: "1日", name: "オランゴ島/ヒルトゥガン島 2dive", price: 4500, days: 1 },
      { id: "d4", group: "オランゴ島 / ヒルトゥガン島", label: "4dive", sub: "2日間", name: "オランゴ島/ヒルトゥガン島 4dive(2日間)", price: 8500, days: 2 },
      { id: "d6", group: "オランゴ島 / ヒルトゥガン島", label: "6dive", sub: "3日間", name: "オランゴ島/ヒルトゥガン島 6dive(3日間)", price: 12000, days: 3 },
      { id: "nal2", group: "ナルスアン島", label: "2dive", sub: "1日", name: "ナルスアン島 2dive", price: 5000, days: 1 }
    ],
    fees: SEA_FEE,
    options: [GEAR, EXTRA_DIVE, NITROX].concat(MARINE_PHP)
  },

  "fun-mactan": {
    genre: "ファンダイビング", genreUrl: "tours/fun-packs.html",
    title: "マクタン島近郊ファンダイビング", badge: "手軽に潜る", img: "photos/sardine_run.jpg",
    notice: "ファンダイビングは認定ライセンス(Cカード)をお持ちの方限定です。ライセンスをお持ちでない方は体験ダイビングをご利用ください。",
    facts: [["所要時間", "半日(2ダイブ)"], ["集合場所", "お泊りのホテル"], ["参加条件", "認定ライセンス保持者"], ["催行人数", "1名〜"]],
    overview: "ホテルから近く、移動が短くて楽ちんな半日ファンダイビング。旅行の合間や、午後の予定がある日にもぴったりです。器材はフルレンタル(別料金)があります。4本潜る2日コースもあります。",
    tags: ["半日で2本", "器材フルレンタルあり", "ホテル無料送迎", "日本人インストラクター同行"],
    recommend: ["短い滞在でも潜りたい方", "午後に別の予定を入れたい方", "移動時間を短くしたい方"],
    timeline: [["08:30", "ホテルお迎え"], ["09:00", "出港"], ["09:30", "1本目のダイビング"], ["11:30", "2本目のダイビング"], ["13:00", "帰港・ホテルへ送迎"]],
    included: ["ホテル往復送迎", "ダイビング(コースの本数)", "日本人インストラクター同行", "保険料"],
    excluded: ["個人的な飲食代", "器材フルレンタル(1日1,000ペソ)", "追加ダイブ(オプション)"],
    faq: [["Q. 器材は持ち込めますか？", "A. もちろん可能です。オプションの「器材フルレンタル」のチェックを外してください。"], NIGHT_FAQ, COMMON_PICKUP_FAQ],
    rating: 0, reviews: 0, price: 4000, childPrice: null, unit: "名", peopleLabel: "人数",
    courseLabel: "コース",
    courses: [
      { id: "d2", label: "2dive", sub: "1日", name: "2dive", price: 4000, days: 1 },
      { id: "d4", label: "4dive", sub: "2日間", name: "4dive(2日間)", price: 7500, days: 2 }
    ],
    options: [GEAR, EXTRA_DIVE].concat(MARINE_PHP)
  },

  "fun-beach": {
    genre: "ファンダイビング", genreUrl: "tours/fun-packs.html",
    title: "ビーチ1dive", badge: "", img: "photos/sardine_run.jpg",
    notice: "ファンダイビングは認定ライセンス(Cカード)をお持ちの方限定です。ライセンスをお持ちでない方は体験ダイビングをご利用ください。",
    facts: [["ダイビング", "1本"], ["集合場所", "要確認"], ["参加条件", "認定ライセンス保持者"], ["催行人数", "1名〜"]],
    overview: "ビーチから気軽に1本だけ潜るファンダイビング。日本人インストラクターが案内します。",
    tags: ["ビーチで1本", "器材フルレンタルあり", "日本人インストラクター同行"],
    recommend: ["1本だけ気軽に潜りたい方", "滞在時間が短い方"],
    timeline: [],
    included: ["ダイビング1本", "日本人インストラクター同行"],
    excluded: ["器材フルレンタル(1日1,000ペソ)", "個人的な飲食代"],
    faq: [NIGHT_FAQ, COMMON_PICKUP_FAQ],
    rating: 0, reviews: 0, price: 2000, childPrice: null, unit: "名", peopleLabel: "人数",
    options: [GEAR].concat(MARINE_PHP)
  },

  "ow-padi": {
    genre: "スクーバダイビングライセンス講習", genreUrl: "tours/license-packs.html",
    title: "PADI オープンウォーターライセンス講習", badge: "40%OFF", img: "photos/diving_beach_entry.jpg",
    facts: [["所要時間", "最短2日"], ["集合場所", "ショップ/ホテル送迎"], ["対象年齢", "12歳〜"], ["催行人数", "1名〜"]],
    overview: "世界共通の潜水ライセンス「PADI オープンウォーターダイバー」を、セブ島で取得する講習です。全員日本人インストラクターが日本語で丁寧に指導。学科はe-learningで行うため、講習の前にe-learningを終わらせてからお越しください。",
    tags: ["世界共通ライセンス", "日本人インストラクター", "e-learning対応", "器材レンタル込み"],
    recommend: ["初めてダイビングを始めたい方", "留学・旅行中にライセンスを取りたい方", "一生モノの資格を取りたい方"],
    timeline: [["1日目", "限定水域講習(2 dive)"], ["2日目", "海洋実習(2 dive)"]],
    included: ["器材一式レンタル", "講習・海洋実習(計4ダイブ)", "水中写真データ", "ホテル往復送迎", "保険料"],
    excluded: ["教科書・申請代(PADI 6,700 ペソ)", "個人的な飲食代"],
    faq: [["Q. 泳げなくても取得できますか？", "A. 基本的な水慣れができれば大丈夫です。ご不安な方はご相談ください。"], ["Q. 日程は調整できますか？", "A. ご希望の日程に合わせて組みます。LINEでご相談ください。"]],
    rating: 0, reviews: 0, price: 9600, regular: 16000, childPrice: null, unit: "名", peopleLabel: "人数",
    fees: [{ name: "教科書・申請代(PADI)", price: 6700, per: "person" }],
    options: MARINE_PHP
  },

  "ow-ssi": {
    genre: "スクーバダイビングライセンス講習", genreUrl: "tours/license-packs.html",
    title: "SSI オープンウォーターライセンス講習", badge: "40%OFF", img: "photos/diving_beach_entry.jpg",
    facts: [["所要時間", "最短2日"], ["集合場所", "ショップ/ホテル送迎"], ["対象年齢", "12歳〜"], ["催行人数", "1名〜"]],
    overview: "世界共通の潜水ライセンス「SSI オープンウォーターダイバー」を、セブ島で取得する講習です。SSI公式トレーニングセンターのオールブルーで、日本人インストラクターが日本語で指導。学科はアプリで学べるデジタル教材(e-learning)で行うため、講習の前に終わらせてからお越しください。",
    tags: ["世界共通ライセンス", "日本人インストラクター", "デジタル教材", "器材レンタル込み"],
    recommend: ["初めてダイビングを始めたい方", "留学・旅行中にライセンスを取りたい方", "スマホで気軽に学科を進めたい方"],
    timeline: [["1日目", "限定水域講習(2 dive)"], ["2日目", "海洋実習(2 dive)"]],
    included: ["器材一式レンタル", "講習・海洋実習(計4ダイブ)", "水中写真データ", "ホテル往復送迎", "保険料"],
    excluded: ["教科書・申請代(SSI 4,600 ペソ)", "個人的な飲食代"],
    faq: [["Q. PADIとSSIの違いは？", "A. どちらも世界共通で通用するライセンスです。内容や進め方の違いは、LINEでお気軽にご相談ください。"], ["Q. 日程は調整できますか？", "A. ご希望の日程に合わせて組みます。LINEでご相談ください。"]],
    rating: 0, reviews: 0, price: 9600, regular: 16000, childPrice: null, unit: "名", peopleLabel: "人数",
    fees: [{ name: "教科書・申請代(SSI)", price: 4600, per: "person" }],
    options: MARINE_PHP
  },

  "aow-padi": {
    genre: "スクーバダイビングライセンス講習", genreUrl: "tours/license-packs.html",
    title: "PADI アドバンスドオープンウォーターライセンス講習", badge: "ステップアップ 30%OFF", img: "photos/diving_beach_entry.jpg",
    facts: [["所要時間", "最短2日"], ["集合場所", "ショップ/ホテル送迎"], ["参加条件", "OWライセンス保持者"], ["催行人数", "1名〜"]],
    overview: "オープンウォーターの次のステップ。いろいろなタイプのダイビングを体験しながら、潜れる範囲を広げるアドバンス講習です。日本人インストラクターが丁寧にサポートします。学科はe-learningで行うため、講習の前に終わらせてからお越しください。",
    tags: ["潜れる範囲が広がる", "日本人インストラクター", "多彩なダイビング", "ボート1日 + ビーチ1日"],
    recommend: ["OWライセンスを取得したばかりの方", "もっと深い海・いろいろな海を見たい方", "ダイビングの自信をつけたい方"],
    timeline: [["1日目", "海洋実習(2 dive)"], ["2日目", "海洋実習(3 dive)"]],
    included: ["海洋実習5ダイブ", "水中写真データ", "ホテル往復送迎", "保険料"],
    excluded: ["教科書・申請代(PADI 6,700 ペソ)", "器材フルレンタル(1日1,000ペソ)", "個人的な飲食代"],
    faq: [["Q. OWを取ってから間が空いていても受講できますか？", "A. ブランクがある場合はリフレッシュも可能です。ご相談ください。"], COMMON_PICKUP_FAQ],
    rating: 0, reviews: 0, price: 11200, regular: 16000, childPrice: null, unit: "名", peopleLabel: "人数",
    fees: [{ name: "教科書・申請代(PADI)", price: 6700, per: "person" }],
    days: 2,
    options: [GEAR].concat(MARINE_PHP)
  },

  "aow-ssi": {
    genre: "スクーバダイビングライセンス講習", genreUrl: "tours/license-packs.html",
    title: "SSI アドバンスドオープンウォーターライセンス講習", badge: "ステップアップ 30%OFF", img: "photos/diving_beach_entry.jpg",
    facts: [["所要時間", "最短2日"], ["集合場所", "ショップ/ホテル送迎"], ["参加条件", "OWライセンス保持者"], ["催行人数", "1名〜"]],
    overview: "SSIのアドバンスド講習。いろいろなタイプのダイビングを体験しながら、潜れる範囲を広げます。SSI公式トレーニングセンターのオールブルーで、日本人インストラクターが丁寧にサポートします。学科はデジタル教材(e-learning)で行うため、講習の前に終わらせてからお越しください。",
    tags: ["潜れる範囲が広がる", "日本人インストラクター", "多彩なダイビング", "ボート1日 + ビーチ1日"],
    recommend: ["OWライセンスを取得したばかりの方", "もっと深い海・いろいろな海を見たい方", "ダイビングの自信をつけたい方"],
    timeline: [["1日目", "海洋実習(2 dive)"], ["2日目", "海洋実習(3 dive)"]],
    included: ["海洋実習5ダイブ", "水中写真データ", "ホテル往復送迎", "保険料"],
    excluded: ["教科書・申請代(SSI 4,600 ペソ)", "器材フルレンタル(1日1,000ペソ)", "個人的な飲食代"],
    faq: [["Q. 他団体のOWでも受講できますか？", "A. 多くの場合受講できます。認定証を確認させてください。"], COMMON_PICKUP_FAQ],
    rating: 0, reviews: 0, price: 11200, regular: 16000, childPrice: null, unit: "名", peopleLabel: "人数",
    fees: [{ name: "教科書・申請代(SSI)", price: 4600, per: "person" }],
    days: 2,
    options: [GEAR].concat(MARINE_PHP)
  },

  "para": {
    genre: "マリンスポーツ", genreUrl: "tours/marine-packs.html",
    title: "パラセーリング", badge: "絶景", img: "photos/banana_boat.jpg",
    facts: [["所要時間", "約1時間"], ["集合場所", "Vistamarリゾート施設内"], ["対象年齢", "小学生〜"], ["催行人数", "1名〜"]],
    overview: "空から眺めるセブの海は格別。リゾート施設内から出発するので、移動もなくお手軽に楽しめます。ご家族やカップルにも人気のアクティビティです。",
    tags: ["空から絶景", "家族・カップルに人気", "集合時間が選べる", "マクタン島内無料送迎"],
    recommend: ["旅行の思い出に絶景を残したい方", "空中散歩を楽しみたい方", "ご家族・カップルで盛り上がりたい方"],
    starts: MARINE_STARTS, timelineNote: MARINE_TIME_NOTE,
    timeline: [["10:00", "集合・受付(マクタン島内のホテルは無料送迎)"], ["10:30", "パラセーリング"], ["11:00", "終了"]],
    included: ["ホテル往復送迎(マクタン島内)", "パラセーリング1回", "ライフジャケット", "スタッフ同行", "保険料"],
    excluded: ["マクタン島以外からの送迎", "個人的な飲食代"],
    faq: [["Q. 泳げなくても大丈夫ですか？", "A. ライフジャケットを着用するので大丈夫です。"], MARINE_PICKUP_FAQ, ["Q. 悪天候の場合は？", "A. 安全のため中止または日程変更となる場合があります。"]],
    rating: 0, reviews: 0, price: 3600, regular: 4500, childPrice: null, unit: "名", peopleLabel: "人数",
    options: marineExcept(["para"])
  },

  "jet": {
    genre: "マリンスポーツ", genreUrl: "tours/marine-packs.html",
    title: "ジェットスキー", badge: "スリル満点", img: "photos/banana_boat.jpg",
    facts: [["所要時間", "30分 / 1時間"], ["集合場所", "Vistamarリゾート施設内"], ["対象年齢", "小学生〜"], ["催行人数", "1台〜"]],
    overview: "海を駆け抜ける爽快感を味わえるジェットスキー。スタッフがしっかりレクチャーするので、初めての方も安心です。",
    tags: ["爽快感", "レクチャーあり", "集合時間が選べる", "マクタン島内無料送迎"],
    recommend: ["スリルを楽しみたい方", "友人や家族とワイワイ楽しみたい方", "思い出に残るアクティビティを探している方"],
    starts: MARINE_STARTS, timelineNote: MARINE_TIME_NOTE,
    timeline: [["10:00", "集合・受付(マクタン島内のホテルは無料送迎)"], ["10:30", "ジェットスキー体験"], ["11:00", "終了(1時間コースは30分後)"]],
    included: ["ホテル往復送迎(マクタン島内)", "ジェットスキー1台(1回)", "ライフジャケット", "スタッフ同行", "保険料"],
    excluded: ["マクタン島以外からの送迎", "個人的な飲食代"],
    faq: [["Q. 1台に何人乗れますか？", "A. 1台2名までです。"], MARINE_PICKUP_FAQ, ["Q. 悪天候の場合は？", "A. 安全のため中止または日程変更となる場合があります。"]],
    rating: 0, reviews: 0, price: 3600, regular: 4500, childPrice: null, unit: "台", peopleLabel: "台数",
    courseLabel: "時間",
    courses: [
      { id: "m30", name: "30分", price: 3600, regular: 4500 },
      { id: "m60", name: "1時間", price: 7200, regular: 9000 }
    ],
    options: marineExcept(["jet", "jet60"])
  },

  "banana": {
    genre: "マリンスポーツ", genreUrl: "tours/marine-packs.html",
    title: "バナナボート", badge: "グループにおすすめ", img: "photos/banana_boat.jpg",
    facts: [["所要時間", "15分"], ["集合場所", "Vistamarリゾート施設内"], ["対象年齢", "小学生〜"], ["催行人数", "1艇(8名まで)"]],
    overview: "みんなで盛り上がる定番のマリンアクティビティ。1艇8名まで乗れて、ご家族やお友達グループにぴったりです。",
    tags: ["定番アクティビティ", "1艇8名まで", "集合時間が選べる", "マクタン島内無料送迎"],
    recommend: ["グループで盛り上がりたい方", "ご家族での旅行思い出づくりに", "手軽にマリンスポーツを楽しみたい方"],
    starts: MARINE_STARTS, timelineNote: MARINE_TIME_NOTE,
    timeline: [["10:00", "集合・受付(マクタン島内のホテルは無料送迎)"], ["10:30", "バナナボート"], ["11:00", "終了"]],
    included: ["ホテル往復送迎(マクタン島内)", "バナナボート1艇(15分)", "ライフジャケット", "スタッフ同行", "保険料"],
    excluded: ["マクタン島以外からの送迎", "個人的な飲食代"],
    faq: [["Q. 小さな子供も乗れますか？", "A. 小学生からご参加いただけます。"], MARINE_PICKUP_FAQ, ["Q. 悪天候の場合は？", "A. 安全のため中止または日程変更となる場合があります。"]],
    rating: 0, reviews: 0, price: 3600, regular: 4500, childPrice: null, unit: "艇", peopleLabel: "艇数",
    options: marineExcept(["banana"])
  },

  "wake": {
    genre: "マリンスポーツ", genreUrl: "tours/marine-packs.html",
    title: "ウェイクボード", badge: "", img: "photos/banana_boat.jpg",
    facts: [["所要時間", "20分"], ["集合場所", "Vistamarリゾート施設内"], ["対象年齢", "中学生〜"], ["催行人数", "1名〜"]],
    overview: "ボートに引かれて海の上を滑るマリンスポーツ。20分間、1名ずつ楽しめます。",
    tags: ["20分", "1名から", "集合時間が選べる", "マクタン島内無料送迎"],
    recommend: ["体を動かして遊びたい方", "新しいマリンスポーツに挑戦したい方"],
    starts: MARINE_STARTS, timelineNote: MARINE_TIME_NOTE,
    timeline: [["10:00", "集合・受付(マクタン島内のホテルは無料送迎)"], ["10:30", "ウェイクボード"], ["11:00", "終了"]],
    included: ["ホテル往復送迎(マクタン島内)", "ウェイクボード1回(20分)"],
    excluded: ["マクタン島以外からの送迎", "個人的な飲食代"],
    faq: [MARINE_PICKUP_FAQ, ["Q. 悪天候の場合は？", "A. 安全のため中止または日程変更となる場合があります。"]],
    rating: 0, reviews: 0, price: 5000, childPrice: null, unit: "名", peopleLabel: "人数",
    options: marineExcept(["wake"])
  },

  "trial-2dive": {
    genre: "体験ダイビング", genreUrl: "tours/trial-packs.html",
    title: "マクタン島近郊 体験ダイビング2dive", badge: "初心者歓迎", img: "photos/diving_boat_group.jpg",
    facts: [["所要時間", "半日(2ダイブ)"], ["集合場所", "お泊りのホテル"], ["対象年齢", "10歳〜"], ["催行人数", "1名〜"]],
    overview: "泳げない方、初めての方でも安心して楽しめる体験ダイビング。日本人インストラクターが丁寧にサポートします。器材はすべて込み、水中写真データも無料でプレゼント。",
    tags: ["初めてでも安心", "器材すべて込み", "水中写真無料", "日本人インストラクター"],
    recommend: ["泳げないけど海の中を見てみたい方", "初めてのダイビングで不安な方", "ご家族・カップルで思い出を作りたい方"],
    timeline: [["08:30", "ホテルお迎え"], ["09:00", "出港(船内で説明・器材装着)"], ["09:40", "練習・1本目の体験ダイビング"], ["11:30", "2本目の体験ダイビング"], ["13:00", "帰港・ホテルへ送迎・解散"]],
    included: ["ホテル往復送迎", "器材一式レンタル", "体験ダイビング2本", "水中写真データ", "日本人インストラクター同行", "保険料"],
    excluded: ["個人的な飲食代"],
    faq: [["Q. 泳げなくても参加できますか？", "A. はい、大丈夫です。浅いところから丁寧に慣らします。"], ["Q. 写真はもらえますか？", "A. 水中写真データを無料でお渡しします。"]],
    rating: 0, reviews: 0, price: 3000, childPrice: null, unit: "名", peopleLabel: "人数",
    options: [TRIAL_EXTRA].concat(MARINE_PHP)
  },

  "trial-beach": {
    genre: "体験ダイビング", genreUrl: "tours/trial-packs.html",
    title: "ビーチ体験ダイビング1dive", badge: "", img: "photos/diving_boat_group.jpg",
    facts: [["ダイビング", "1本"], ["集合場所", "要確認"], ["対象年齢", "10歳〜"], ["催行人数", "1名〜"]],
    overview: "ビーチから入る、1本だけの体験ダイビング。日本人インストラクターが丁寧にサポートします。",
    tags: ["初めてでも安心", "ビーチで1本", "日本人インストラクター"],
    recommend: ["まずは1本だけ試してみたい方", "初めてのダイビングで不安な方"],
    timeline: [],
    included: ["体験ダイビング1本", "器材一式レンタル", "日本人インストラクター同行"],
    excluded: ["個人的な飲食代"],
    faq: [["Q. 泳げなくても参加できますか？", "A. はい、大丈夫です。浅いところから丁寧に慣らします。"], COMMON_PICKUP_FAQ],
    rating: 0, reviews: 0, price: 1500, childPrice: null, unit: "名", peopleLabel: "人数",
    options: [TRIAL_EXTRA].concat(MARINE_PHP)
  },

  "trial-remote": {
    genre: "体験ダイビング", genreUrl: "tours/trial-packs.html",
    title: "離島 体験ダイビング1dive", badge: "", img: "photos/diving_boat_group.jpg",
    facts: [["ダイビング", "1本"], ["集合場所", "要確認"], ["対象年齢", "10歳〜"], ["催行人数", "1名〜"]],
    overview: "離島の海で楽しむ、1本の体験ダイビング。日本人インストラクターが丁寧にサポートします。",
    tags: ["初めてでも安心", "離島で1本", "日本人インストラクター"],
    recommend: ["離島のきれいな海で体験したい方", "初めてのダイビングに挑戦したい方"],
    timeline: [],
    included: ["体験ダイビング1本", "器材一式レンタル", "日本人インストラクター同行"],
    excluded: ["入海料・出港税(1日400ペソ)", "個人的な飲食代"],
    faq: [["Q. 泳げなくても参加できますか？", "A. はい、大丈夫です。浅いところから丁寧に慣らします。"], COMMON_PICKUP_FAQ],
    rating: 0, reviews: 0, price: 4000, regular: 4500, childPrice: null, unit: "名", peopleLabel: "人数",
    fees: SEA_FEE,
    options: [TRIAL_EXTRA].concat(MARINE_PHP)
  },

  "trial-island2": {
    genre: "体験ダイビング", genreUrl: "tours/trial-packs.html",
    title: "体験ダイビング1dive + アイランドホッピング2島めぐり", badge: "欲張りセット", img: "photos/diving_boat_group.jpg",
    facts: [["所要時間", "1日"], ["集合場所", "お泊りのホテル"], ["対象年齢", "10歳〜"], ["催行人数", "1名〜"]],
    overview: "体験ダイビング1本と、離島2島めぐりをセットにした1日プラン。透明度抜群の海でスクーバダイビングをし、BBQランチも楽しめます。ダイビングが初めての方にもおすすめです。",
    tags: ["体験ダイビング1本", "離島2島めぐり", "BBQランチ付き", "ホテル無料送迎"],
    recommend: ["ダイビングも島巡りもどちらも楽しみたい方", "初めてのダイビングに挑戦したい方", "ご家族・カップルでの旅行に"],
    timeline: [["08:30", "ホテルお迎え"], ["09:00", "出港"], ["09:40", "ヒルトゥガン島・体験ダイビング(1本)"], ["11:00", "パンダノン島へ移動"], ["12:00", "パンダノン島上陸、BBQランチ(フルーツ盛り合わせ付き)"], ["14:00", "パンダノン島を出港"], ["15:00", "帰港・ホテルへ送迎"]],
    included: ["ホテル往復送迎", "器材一式レンタル", "体験ダイビング1本", "島めぐり", "BBQランチ", "フリードリンク", "日本人インストラクター同行", "保険料"],
    excluded: ["個人的な飲食代", "お酒(オプション)"],
    faq: [["Q. 泳げなくても参加できますか？", "A. はい、大丈夫です。インストラクターがサポートし、セブの海を堪能することが出来ます。"], ["Q. お酒は飲めますか？", "A. オプションで飲み放題に変更できます。体験ダイビングをお申し込みの方は体験ダイビング終了後にお酒をお飲み頂けます。"]],
    rating: 0, reviews: 0, price: 6500, regular: 7000, childPrice: null, unit: "名", peopleLabel: "人数",
    options: [ALCOHOL].concat(ISLAND_MARINE)
  },

  "trial-island3": {
    genre: "体験ダイビング", genreUrl: "tours/trial-packs.html",
    title: "体験ダイビング1dive + アイランドホッピング3島めぐり", badge: "一番満足", img: "photos/diving_boat_group.jpg",
    facts: [["所要時間", "1日"], ["集合場所", "お泊りのホテル"], ["対象年齢", "10歳〜"], ["催行人数", "1名〜"]],
    overview: "体験ダイビング1本と、離島3島めぐりをセットにした、一番満足度の高い1日プラン。ナルスアン島・パンダノン島・ヒルトゥガン島を巡り、BBQランチやフリードリンクも楽しめます。",
    tags: ["体験ダイビング1本", "離島3島めぐり", "BBQランチ付き", "ホテル無料送迎"],
    recommend: ["ダイビングも島巡りも全部楽しみたい方", "初めてのダイビングに挑戦したい方", "SNS映えする写真を残したい方"],
    timeline: [["08:30", "ホテルお迎え"], ["09:00", "出港"], ["09:40", "ヒルトゥガン島・体験ダイビング(1本)"], ["10:30", "ヒルトゥガン島からナルスアン島に出航"], ["11:00", "ナルスアン島散策"], ["11:30", "ナルスアン島からパンダノン島に出航"], ["12:30", "パンダノン島上陸、BBQランチ(フルーツ盛り合わせ付き)"], ["14:30", "パンダノン島を出港"], ["15:30", "帰港・ホテルへ送迎"]],
    included: ["ホテル往復送迎", "器材一式レンタル", "体験ダイビング1本", "3島めぐり", "BBQランチ", "フリードリンク", "日本人インストラクター同行", "保険料"],
    excluded: ["個人的な飲食代", "お酒(オプション)"],
    faq: [["Q. 泳げなくても参加できますか？", "A. はい、大丈夫です。インストラクターがサポートし、セブの海を堪能することが出来ます。"], ["Q. お酒は飲めますか？", "A. オプションで飲み放題に変更できます。体験ダイビングをお申し込みの方は体験ダイビング終了後にお酒をお飲み頂けます。"]],
    rating: 0, reviews: 0, price: 7500, regular: 8000, childPrice: null, unit: "名", peopleLabel: "人数",
    options: [ALCOHOL].concat(ISLAND_MARINE)
  },

  /* ---------- クルージングツアー(価格・内容はすべて仮) ---------- */

  "cruise-only": {
    genre: "クルージング", genreUrl: "tours/cruise-packs.html",
    title: "クルージングのみ", badge: "のんびり", img: "photos/boat_calm_sea.jpg",
    facts: [["所要時間", "約6時間"], ["集合場所", "お泊りのホテル"], ["対象年齢", "制限なし"], ["催行人数", "1名〜"]],
    overview: "船に乗って、セブの海をのんびり満喫するクルージングツアー。潮風と景色を楽しみながら、ゆったり過ごしたい方におすすめです。",
    tags: ["クルージング", "フリードリンク付き", "ホテル無料送迎", "日本人インストラクター同行"],
    recommend: ["のんびり過ごしたい方", "お子様連れのご家族", "海に入らず景色を楽しみたい方"],
    timeline: CRUISE_TIMELINE_BASE,
    included: ["ホテル往復送迎", "クルージング", "船上ランチ", "フリードリンク(お菓子付き)", "日本人インストラクター同行", "保険料"],
    excluded: ["個人的な飲食代", "お酒(オプションで飲み放題)", "マリンスポーツ(オプション)"],
    faq: [["Q. 泳げなくても参加できますか？", "A. はい、大丈夫です。船上でのんびり過ごすプランなので、泳げなくても楽しめます。"], CRUISE_MARINE_FAQ, COMMON_PICKUP_FAQ],
    rating: 0, reviews: 0, price: 5500, childPrice: null, cur: "JPY", unit: "名", peopleLabel: "人数",
    options: MARINE_OPTIONS
  },

  "cruise-snorkel": {
    genre: "クルージング", genreUrl: "tours/cruise-packs.html",
    title: "クルージング + スノーケル", badge: "", img: "photos/boat_calm_sea.jpg",
    facts: [["所要時間", "約6時間"], ["集合場所", "お泊りのホテル"], ["対象年齢", "制限なし"], ["催行人数", "1名〜"]],
    overview: "クルージングを楽しみながら、途中のポイントでスノーケリングも。色とりどりの魚を間近で観察できます。泳ぎに自信がない方も、ライフジャケットがあるので安心です。",
    tags: ["クルージング", "スノーケリング付き", "フリードリンク付き", "ホテル無料送迎"],
    recommend: ["景色も海の中も楽しみたい方", "お子様連れのご家族", "スノーケリング初心者の方"],
    timeline: CRUISE_TIMELINE_WATER("スノーケリング"),
    included: ["ホテル往復送迎", "クルージング", "スノーケリング器材レンタル", "船上ランチ", "フリードリンク(お菓子付き)", "日本人インストラクター同行", "保険料"],
    excluded: ["個人的な飲食代", "お酒(オプションで飲み放題)", "マリンスポーツ(オプション)"],
    faq: [["Q. スノーケリング未経験でも参加できますか？", "A. はい、大丈夫です。日本人インストラクターが丁寧にレクチャーします。"], CRUISE_MARINE_FAQ, COMMON_PICKUP_FAQ],
    rating: 0, reviews: 0, price: 6500, childPrice: null, cur: "JPY", unit: "名", peopleLabel: "人数",
    options: MARINE_OPTIONS
  },

  "cruise-skin": {
    genre: "クルージング", genreUrl: "tours/cruise-packs.html",
    title: "クルージング + スキンダイビング", badge: "", img: "photos/boat_calm_sea.jpg",
    facts: [["所要時間", "約6時間"], ["集合場所", "お泊りのホテル"], ["対象年齢", "10歳〜"], ["催行人数", "1名〜"]],
    overview: "クルージングに、息を止めて潜るスキンダイビングをプラス。ボンベを使わず、身ひとつで海と一体になる体験ができます。インストラクターが基本から丁寧に指導します。",
    tags: ["クルージング", "スキンダイビング付き", "フリードリンク付き", "ホテル無料送迎"],
    recommend: ["もっと自由に海を楽しみたい方", "スノーケリングの次のステップに挑戦したい方", "ボンベを使わない潜水に興味がある方"],
    timeline: CRUISE_TIMELINE_WATER("スキンダイビング"),
    included: ["ホテル往復送迎", "クルージング", "スキンダイビング器材レンタル", "船上ランチ", "フリードリンク(お菓子付き)", "日本人インストラクター同行", "保険料"],
    excluded: ["個人的な飲食代", "お酒(オプションで飲み放題)", "マリンスポーツ(オプション)"],
    faq: [["Q. 泳ぎが苦手でも参加できますか？", "A. 基本的な水慣れが必要です。ご不安な場合は事前にご相談ください。"], CRUISE_MARINE_FAQ, COMMON_PICKUP_FAQ],
    rating: 0, reviews: 0, price: 8000, childPrice: null, cur: "JPY", unit: "名", peopleLabel: "人数",
    options: MARINE_OPTIONS
  },

  "cruise-trial": {
    genre: "クルージング", genreUrl: "tours/cruise-packs.html",
    title: "クルージング + 体験ダイビング", badge: "初めてのダイビングに", img: "photos/boat_calm_sea.jpg",
    facts: [["所要時間", "約6時間"], ["集合場所", "お泊りのホテル"], ["対象年齢", "10歳〜"], ["催行人数", "1名〜"]],
    overview: "クルージングを楽しみながら、体験ダイビングにも挑戦できるプラン。ダイビングが初めての方でも、日本人インストラクターがマンツーマンでサポートするので安心です。",
    tags: ["クルージング", "体験ダイビング1本", "フリードリンク付き", "ホテル無料送迎"],
    recommend: ["初めてのダイビングに挑戦したい方", "のんびりも冒険もどちらも楽しみたい方", "ご家族・カップルでの旅行に"],
    timeline: CRUISE_TIMELINE_WATER("体験ダイビング(1本)"),
    included: ["ホテル往復送迎", "クルージング", "器材一式レンタル", "体験ダイビング1本", "船上ランチ", "フリードリンク(お菓子付き)", "日本人インストラクター同行", "保険料"],
    excluded: ["個人的な飲食代", "お酒(オプションで飲み放題)", "マリンスポーツ(オプション)"],
    faq: [["Q. 泳げなくても参加できますか？", "A. はい、大丈夫です。インストラクターがサポートし、セブの海を堪能することが出来ます。"], CRUISE_MARINE_FAQ, COMMON_PICKUP_FAQ],
    rating: 0, reviews: 0, price: 11200, childPrice: null, cur: "JPY", unit: "名", peopleLabel: "人数",
    options: MARINE_OPTIONS
  },

  "cruise-fun": {
    genre: "クルージング", genreUrl: "tours/cruise-packs.html",
    title: "クルージング + ファンダイビング", badge: "ライセンス保持者向け", img: "photos/boat_calm_sea.jpg",
    notice: "ファンダイビングは認定ライセンス(Cカード)をお持ちの方限定です。ライセンスをお持ちでない方は体験ダイビングのプランをご利用ください。",
    facts: [["所要時間", "約6時間"], ["集合場所", "お泊りのホテル"], ["参加条件", "認定ライセンス保持者"], ["催行人数", "1名〜"]],
    overview: "クルージングを楽しみながら、ファンダイビングも満喫できるプラン。船上でのんびり過ごす時間と、海の中の時間のどちらも味わえます。器材はすべてレンタル完備です。",
    tags: ["クルージング", "ファンダイビング1本", "フリードリンク付き", "ホテル無料送迎"],
    recommend: ["ダイビングも船の時間も楽しみたい方", "ダイバーと、ダイビングをしない同行者のグループ", "のんびり潜りたい方"],
    timeline: CRUISE_TIMELINE_WATER("ファンダイビング(1本)"),
    included: ["ホテル往復送迎", "クルージング", "器材一式レンタル", "ファンダイビング1本", "船上ランチ", "フリードリンク(お菓子付き)", "日本人インストラクター同行", "保険料"],
    excluded: ["個人的な飲食代", "お酒(オプションで飲み放題)", "マリンスポーツ(オプション)"],
    faq: [["Q. ブランクがあっても潜れますか？", "A. 久しぶりの方は、インストラクターが安全に配慮してご案内します。ご不安な点は事前にご相談ください。"], CRUISE_MARINE_FAQ, COMMON_PICKUP_FAQ],
    rating: 0, reviews: 0, price: 11000, childPrice: null, cur: "JPY", unit: "名", peopleLabel: "人数",
    options: MARINE_OPTIONS
  }

};

/* ---- 全プラン共通のよくある質問(水中を楽しむプランのみ。マリンスポーツ単体は除く) ---- */
var CAMERA_FAQ = ["Q. 水中カメラのレンタルは可能ですか？", "A. レンタルはございませんが、水中カメラの扱いに長けたインストラクターが同行し、撮影いたします。"];
var NO_CAMERA_FAQ_IDS = ["para", "jet", "banana", "cruise-only"];
Object.keys(PLANS).forEach(function (k) {
  if (NO_CAMERA_FAQ_IDS.indexOf(k) === -1) PLANS[k].faq = PLANS[k].faq.concat([CAMERA_FAQ]);
});

/* ---- 詳細ページのスライド画像。各プランに imgs: [...] を書けば複数枚になる(無ければ img の1枚だけ) ---- */
Object.keys(PLANS).forEach(function (k) {
  if (!PLANS[k].imgs) PLANS[k].imgs = [PLANS[k].img];
});

/* ---- 料金の表示と計算(plan.html と apply.html で共通) ---- */
function money(plan, n) { return (plan.cur === "JPY" ? "¥" : "₱") + Number(n).toLocaleString("ja-JP"); }
function planCourse(plan, id) {
  var cs = plan.courses || [];
  return cs.filter(function (c) { return c.id === id; })[0] || cs[0] || null;
}
function peopleWord(plan) { return plan.unit === "名" ? "人数" : plan.unit + "数"; }
/* override: 日別料金(スプレッドシートの Price Rules)。コースがあるプランでは、先頭コースの料金だけを上書きする。
   人数別料金(tiers)のプランでは、その日は人数に関係なく override が1名あたりの料金になる */
function planBase(plan, courseId, override, count) {
  var c = planCourse(plan, courseId);
  if (override != null && (!c || c === plan.courses[0])) return override;
  if (c) return c.price;
  if (plan.tiers && count) return plan.tiers.filter(function (t) { return count >= t.min; }).pop().price;
  return plan.price;
}
/* オプションの人数。n: 申し込み人数(台・艇で数えるプランでは台数なので、人数は1〜20名から選ぶ) */
function optMax(plan, n) { return plan.unit === "名" ? n : 20; }
function optDefault(plan, n) { return plan.unit === "名" ? n : 1; }
/* optIds の中身は "id:人数"。"id" だけなら最初の人数。選ばれていなければ 0 */
function optCount(plan, optIds, o, n) {
  var hit = optIds.filter(function (s) { return s.split(":")[0] === o.id; })[0];
  if (!hit) return 0;
  var q = parseInt(hit.split(":")[1], 10) || optDefault(plan, n);
  return Math.max(1, Math.min(q, optMax(plan, n)));
}
function optCountText(o, q) { return q + "名" + (o.per === "seat" ? "(" + Math.ceil(q / o.cap) + o.unit + ")" : ""); }
/* sel: { count, course, optIds } */
function planQuote(plan, sel, override) {
  var c = planCourse(plan, sel.course), n = sel.count, days = (c && c.days) || plan.days || 1;
  var base = planBase(plan, sel.course, override, n), lines = [], total = 0;
  function add(label, amt) { lines.push([label, amt]); if (amt != null) total += amt; }
  add((c ? c.name : "料金") + " × " + n + plan.unit, base * n);
  (plan.fees || []).forEach(function (f) {
    if (f.per !== "personDay") return add(f.name + " × " + n + "名", f.price * n);
    for (var d = 1; d <= days; d++) add(f.name + (days > 1 ? "(" + d + "日目)" : "") + " × " + n + "名", f.price * n);
  });
  (plan.options || []).forEach(function (o) {
    var q = optCount(plan, sel.optIds, o, n);
    if (!q) return;
    var label = o.name + (o.per === "personDay" && days > 1 ? "(" + days + "日分)" : "") + " × " + optCountText(o, q);
    if (o.price == null) return add(label, null);
    add(label, o.price * (o.per === "personDay" ? q * days : o.per === "seat" ? Math.ceil(q / o.cap) : q));
    if (o.single && q === 1) add("シングルチャージ(追加ダイブが1名のみ)", o.single);
  });
  return { lines: lines, total: total };
}
