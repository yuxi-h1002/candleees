import type { L } from "@/lib/types";

/**
 * Studio content for 京蝋燭なかむら (Nakamura Rousoku, Fushimi, Kyoto), curated by hand from
 * data/scrape/raw.json (see scripts/scrape-kyorousoku.mjs). Source: https://www.kyorousoku.jp
 * `ja` keeps the site's Japanese (whitespace/markup cleaned; headings come from <img alt>);
 * `en` is a concise English rendering. Nothing here goes beyond what the site states.
 */

export type Section = { title: L; body: L[] }; // body = paragraphs

export const STUDIO = {
  name: { ja: "京蝋燭なかむら", en: "Kyo-rousoku Nakamura" } as L,
  company: { ja: "有限会社中村ローソク", en: "Nakamura Rousoku Co., Ltd." } as L,
  representative: { ja: "代表取締役 田川 広一", en: "Kōichi Tagawa, Representative Director" } as L,
  postal: "612-8413",
  address: {
    ja: "京都府京都市伏見区竹田三ッ杭町57-8",
    en: "57-8 Takeda Mitsukui-cho, Fushimi-ku, Kyoto 612-8413",
  } as L,
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=%E4%BA%AC%E9%83%BD%E5%BA%9C%E4%BA%AC%E9%83%BD%E5%B8%82%E4%BC%8F%E8%A6%8B%E5%8C%BA%E7%AB%B9%E7%94%B0%E4%B8%89%E3%83%83%E6%9D%AD%E7%94%BA57-8",
  // Approximate: the site gives no coordinates, only "about 3 minutes' walk from Takeda Station exit 3",
  // so the pin sits just beside Takeda Station. Replace with the exact point before going live.
  lat: 34.9652,
  lng: 135.7572,
  access: {
    ja: "地下鉄・近鉄竹田駅下車 3番出口より徒歩約3分。お車の場合はカーナビで京都市立竹田幼稚園を目標にお越しください（ガレージあり）。",
    en: "About 3 minutes’ walk from Exit 3 of Takeda Station (Karasuma subway line / Kintetsu). By car, set your navigation to Kyoto Municipal Takeda Kindergarten; parking is available.",
  } as L,
  hours: { ja: "9:00〜17:30", en: "9:00–17:30" } as L,
  closed: { ja: "不定休", en: "Closed on irregular days" } as L,
  tel: "075-641-9381",
  fax: "075-641-9388",
  email: "info@kyorousoku.jp", // published on /shop and /guide/law.html (JS-obfuscated)
  social: { x: "nakamurarousoku", facebook: "kyorousoku" },
  // /concept and /shop say founded 1887 (明治20年); /knowledge says 1888 (明治21年) as 中村商店.
  founded: { ja: "1887年（明治20年）創業", en: "Founded 1887 (Meiji 20)" } as L,
  business: [
    { ja: "京蝋燭、和蝋燭、「京・絵蝋燭」の製造・販売（寺院向け、家庭向け、ご進物向け）", en: "Making and selling Kyoto candles, Japanese candles and hand-painted Kyoto e-rōsoku (for temples, homes and gifts)" },
    { ja: "香、線香の販売", en: "Incense and incense sticks" },
    { ja: "燭台、芯切りなど蝋燭関連用具の販売", en: "Candle holders, wick trimmers and other candle accessories" },
  ] as L[],
  inquiryNote: {
    ja: "日本語以外のお問い合わせはお断りしております。",
    en: "The contact form only accepts enquiries in Japanese.",
  } as L,
};

export const CONCEPT: Section[] = [
  {
    title: { ja: "京都の伝統工芸「和蝋燭」の技と美をお届けします。", en: "The craft and beauty of Kyoto’s traditional Japanese candles" },
    body: [
      {
        ja: "中村ローソクでは、明治20年の創業以来、和・京蝋燭の製造・販売に携わっております。日本伝統の技と美を職人の手で作り上げる和・京蝋燭は、まさに“逸品”。当社が和蝋燭に込めている想いやその魅力をご紹介いたします。",
        en: "Since our founding in 1887 (Meiji 20), Nakamura Rousoku has made and sold wa-rōsoku (和蝋燭, Japanese candles) and Kyo-rōsoku (京蝋燭, Kyoto candles). Shaped by artisans’ hands with Japan’s traditional skill and sense of beauty, they are true masterpieces. Here is what we put into them, and why we love them.",
      },
    ],
  },
  {
    title: { ja: "京の伝統を守り続けて125年。今後も「和蝋燭」の魅力を伝えてまいります。", en: "125 years of Kyoto tradition, and still sharing the appeal of Japanese candles" },
    body: [
      { ja: "中村ローソクが創業したのは1887年（明治20年）。以降125年以上もの間、和・京蝋燭を作り続けています。", en: "Nakamura Rousoku was founded in 1887 and has made Japanese and Kyoto candles for more than 125 years." },
      {
        ja: "お供えとして使用できる和・京蝋燭は、古くから仏事に用いられてきました。しかし、石油系原料を使った西洋ローソクの普及と共に、その需要は減ってきているのが現状です。また、見た目を似せただけの製品を、本物だと思って使っている方も少なくありません。",
        en: "Japanese candles have long been used as offerings in Buddhist rites, but demand has fallen as petroleum-based Western candles spread. Many people also use look-alike products believing them to be the real thing.",
      },
      {
        ja: "こうした実情を受け、伝統工芸の一端を担う者として危機感を感じ、和・京蝋燭の歴史を廃らせてはいけないと感じています。",
        en: "As keepers of part of a traditional craft, we feel a sense of urgency: the history of Japanese candles must not be allowed to fade.",
      },
      {
        ja: "確かに、手作りの和・京蝋燭は、量産されている西洋ローソクに比べて決して安価ではありません。しかし、西洋ローソクにはない、日本伝統の技や美が表現されている和・京蝋燭の魅力は、筆舌に尽くしがたいものです。",
        en: "Hand-made Japanese candles are certainly not cheap next to mass-produced Western ones. But the traditional skill and beauty they express, which Western candles lack, is hard to put into words.",
      },
      {
        ja: "中村ローソクでは、多くの人が和・京蝋燭の魅力に触れてもらえる機会の創出に努めております。これからも、香り付きの蝋燭やインテリアにも使用できる商品など、伝統を守った製法で新たな和・京蝋燭を生み出し、その魅力を伝えてまいります。",
        en: "We work to give more people the chance to discover them, and will keep creating new candles by traditional methods, from scented candles to pieces for the interior.",
      },
    ],
  },
  {
    title: { ja: "“いいことづくめ” の和蝋燭の特徴", en: "Why Japanese candles are “all good things”" },
    body: [
      {
        ja: "多くの職人による手作り：櫨（ハゼ）の実を摘む「ちぎり子さん」や「製蝋所」「芯屋さん」「木型屋さん」「竹串屋さん」など、多くの職人の伝統の技が、一本一本の蝋燭に込められています。",
        en: "Hand-made by many artisans: the skills of many craftspeople go into every candle: the chigiriko who pick haze (sumac) berries, the wax refinery, the wick maker, the wooden-mould maker and the bamboo-skewer maker.",
      },
      {
        ja: "植物性原料で油煙が少ない：和・京蝋燭に使用されているのは、すべて植物性の原料です。そのため、環境にやさしいことはもちろん、油煙が少なくて、ほんのりと蝋の溶ける香りがします。",
        en: "Plant-based, with little oily smoke: only plant materials are used, so the candles are kind to the environment, give off little oily smoke, and carry a faint scent of melting wax.",
      },
      {
        ja: "室内が汚れにくい：蝋燭を灯したときに出る、液だれやすすが少なく、お仏壇やお部屋をひどく汚すことはありません。もし、汚れたとしても、簡単に拭き取ることができます。",
        en: "Keeps rooms clean: little dripping or soot, so they won’t badly soil an altar or room, and any marks wipe off easily.",
      },
      {
        ja: "ご先祖様の功徳にも：お盆やお彼岸、年忌、月命日など、ご先祖様の大切な日に火を灯せば、功徳になると言われています。仏事のときは、和蝋燭をご使用になってはいかがでしょうか？",
        en: "A merit for your ancestors: lighting a candle on important days such as Obon, Higan, memorial anniversaries and monthly remembrance days is said to bring merit. Why not use Japanese candles for Buddhist rites?",
      },
    ],
  },
  {
    title: { ja: "炎の癒し：大きく揺らめく温かな炎が、心をほっと癒します。", en: "The healing flame: a large, warm, swaying flame that calms the heart" },
    body: [
      {
        ja: "和蝋燭の大きな特徴は、その独特の燃え方。空洞の芯が中に入り空気の流れを作るため、炎が大きくゆっくりと揺らめき、神秘的で情緒のある雰囲気を醸し出すのです。また、風のない場所でもゆらゆらと揺れる炎は、多少の風で消えることはありません。",
        en: "Japanese candles burn in a distinctive way. The hollow wick draws air up through the candle, so the flame sways slowly and grandly, creating a mysterious, evocative mood. It flickers even in still air, yet a little breeze won’t blow it out.",
      },
      {
        ja: "植物性の原料で作られている和蝋燭の光は、西洋ローソクと比べるとほの暗いオレンジ色です。これは、石油系よりも植物性の蝋は融点が低いため、優しく目に映る温かみのある灯火になるのです。",
        en: "Made from plant wax, the light is a softer, dimmer orange than a Western candle’s: plant wax has a lower melting point than petroleum wax, giving a warm light that is gentle on the eyes.",
      },
      {
        ja: "人の心拍の間隔や電車の揺れ、小川のせせらぎの音、蛍の光、ヒーリングミュージックなど、私たちに心地よさを与えてくれるものには、「1/fのゆらぎ」が含まれていると言われています。この「1/fのゆらぎ」に近い波動を、和・京蝋燭の炎が出しているため、灯火を見ていると心がリラックスするのです。",
        en: "Things we find soothing (a heartbeat, a train’s sway, a babbling brook, fireflies, healing music) are said to contain “1/f fluctuation”. The flame of a Japanese candle moves in a rhythm close to it, which is why watching it relaxes the mind.",
      },
    ],
  },
];

export const ABOUT: Section[] = [
  {
    title: { ja: "洋ローソクとは違う、和蝋燭の魅力をご紹介いたします", en: "What makes Japanese candles different from Western candles" },
    body: [
      {
        ja: "一般的に蝋燭（ローソク）と聞くと、和蝋燭も洋ローソクも同じように感じられるかもしれませんが、実は大きく異なります。安価で慣れ親しんでいる洋ローソクと違い、日本独特の情緒・趣深さを有する和蝋燭の魅力をご覧ください。",
        en: "A candle may seem like a candle, but Japanese and Western candles are very different. Unlike the cheap, familiar Western candle, the Japanese candle has a uniquely Japanese depth and atmosphere.",
      },
    ],
  },
  {
    title: { ja: "純植物性の原料のため、油煙が少なく、ススも少ない和蝋燭。", en: "Pure plant materials: little oily smoke and little soot" },
    body: [
      {
        ja: "和蝋燭の大きな特徴として、原料が純植物性である点が挙げられます。そのため、油煙が少なく、ほんのりとロウの溶けた香りがします。点火するとロウは液体となりますが、その液体は芯に吸い上げられ、炎と共に蒸発するため、液だれもほとんどありません。さらにススが少ないため、お仏壇も汚れにくく、汚れた場合でも簡単に拭き取れます。",
        en: "Japanese candles are made from purely plant-based materials, so they give off little oily smoke and a faint scent of melted wax. Once lit, the liquid wax is drawn up the wick and evaporates with the flame, so there is almost no dripping. With little soot, altars stay clean, and any marks wipe off easily.",
      },
    ],
  },
  {
    title: { ja: "ゆらゆらと大きく揺れる炎は、和蝋燭ならではの情緒です。", en: "A large, swaying flame: an atmosphere only a Japanese candle gives" },
    body: [
      {
        ja: "和蝋燭の炎は、一目見て、洋ローソクの炎と異なります。大きくゆらゆらと揺れる炎は、それ自体に意思が宿っているかのような神秘性や情緒があります。この炎の違いは、和蝋燭の構造に秘密があります。中が空洞芯になっている和蝋燭は、空気が蝋燭の中を流れ、その流れによって炎を揺らめかせるのです。",
        en: "You can tell the flame apart at a glance. It sways large and slow, with a mystery as if it had a will of its own. The secret is the structure: the wick is hollow, so air flows up through the candle and makes the flame dance.",
      },
    ],
  },
  {
    title: { ja: "飾って楽しむだけの絵蝋燭もあります。", en: "Some candles, e-rōsoku, are made just to be displayed" },
    body: [
      {
        ja: "和蝋燭は、その用途においても洋ローソクと一線を画します。一般的に灯りとしての意味合いが強い洋ローソクに対し、和蝋燭は灯りとしてだけでなく、お供え・おつかいものとしての意味合いもあります。その一つの形が絵蝋燭です。絵蝋燭は火をつけることなく、お花の代わりにお供えする蝋燭です。こうした想いを乗せることができるのも和蝋燭の魅力です。",
        en: "Their uses differ too. A Western candle is mainly a light; a Japanese candle is also an offering and a gift. One form of this is the e-rōsoku (絵蝋燭, hand-painted candle), offered unlit in place of flowers. Being able to carry such feelings is part of their charm.",
      },
    ],
  },
];

/** The comparison table on /about (和蝋燭 vs 洋ローソク), one point per row. */
export const ABOUT_POINTS: { title: L; body: L }[] = [
  {
    title: { ja: "原料", en: "Material" },
    body: { ja: "和蝋燭：櫨の実（はぜのみ）木蝋などの植物性の蝋／洋ローソク：石油から採れるパラフィン", en: "Japanese: plant wax such as moku-rō from haze (sumac) berries. Western: paraffin from petroleum." },
  },
  {
    title: { ja: "芯", en: "Wick" },
    body: { ja: "和蝋燭：い草の髄から取れる燈芯／洋ローソク：糸", en: "Japanese: a tōshin wick made from the pith of igusa rush (wound on washi paper, hollow at the centre). Western: cotton thread." },
  },
  {
    title: { ja: "製造方法", en: "Production" },
    body: { ja: "和蝋燭：一本一本手作業で、できあがる数も限られる／洋ローソク：機械により大量生産可能", en: "Japanese: made one by one by hand, in limited numbers. Western: mass-produced by machine." },
  },
  {
    title: { ja: "炎", en: "Flame" },
    body: { ja: "和蝋燭：大きく揺らぐ、芯が太いため、消えにくい／洋ローソク：小さい、消えやすい", en: "Japanese: large and swaying; the thick wick makes it hard to blow out. Western: small and easily extinguished." },
  },
  {
    title: { ja: "単位", en: "Unit" },
    body: { ja: "和蝋燭：「匁（もんめ）」一匁…3.75 グラム／洋ローソク：号", en: "Japanese: monme (匁, a traditional weight unit; 1 monme = 3.75 g). Western: gō (号, size numbers)." },
  },
  {
    title: { ja: "価格", en: "Price" },
    body: { ja: "和蝋燭：高価／洋ローソク：安価", en: "Japanese: expensive. Western: inexpensive." },
  },
  {
    title: { ja: "油煙・スス", en: "Smoke and soot" },
    body: { ja: "純植物性の原料のため、油煙が少なく、ススも少ない。液だれもほとんどありません。", en: "Pure plant materials mean little oily smoke, little soot and almost no dripping." },
  },
  {
    title: { ja: "用途", en: "Use" },
    body: { ja: "灯りとしてだけでなく、お供え・おつかいものとしての意味合いもあります。", en: "Not only a light, but also an offering and a gift." },
  },
];

export const HISTORY: { era?: L; title?: L; body: L }[] = [
  {
    era: { ja: "奈良時代", en: "Nara period (710–794)" },
    title: { ja: "仏教と共に伝わった和蝋燭の元祖・蜜蝋燭", en: "Beeswax candles arrive with Buddhism" },
    body: {
      ja: "蝋燭が日本に伝わったのは、奈良時代。仏教と共に、蜜蝋燭が中国からもたらされたのが始まりと言われています。蜜蝋とはその名の通り、ミツバチの巣から採れる蝋で、当時は限られた高貴な方々が使っていたそうです。",
      en: "Candles reached Japan in the Nara period, when beeswax candles came from China together with Buddhism. Made from honeycomb wax, they were used only by a privileged few.",
    },
  },
  {
    era: { ja: "平安時代", en: "Heian period (794–1185)" },
    body: { ja: "平安時代になると、蜜蝋に代わって、松脂蝋燭の製造が始まったと考えられています。", en: "In the Heian period, pine-resin candles are thought to have replaced beeswax." },
  },
  {
    era: { ja: "室町時代", en: "Muromachi period (1336–1573)" },
    title: { ja: "櫨（はぜ）の実を使った和蝋燭の始まり", en: "The first candles of haze (sumac) wax" },
    body: {
      ja: "現在のように、櫨（はぜ）の実を使った和蝋燭が作られ始めたのは、室町時代です。櫨（はぜ）の他にも漆の実などが用いられた木蝋燭は、その後主流となっていきます。",
      en: "Japanese candles made from haze berries, as today, began in the Muromachi period. Tree-wax candles, also using lacquer-tree berries, went on to become the mainstream.",
    },
  },
  {
    era: { ja: "江戸時代後期〜明治時代", en: "Late Edo to Meiji period" },
    title: { ja: "使用量がピークに", en: "Peak use" },
    body: {
      ja: "和蝋燭の使用量がピークを迎えたのは、江戸時代後期から明治時代。とはいえ、江戸時代後期においてもやはり和蝋燭は高級品で、使用できるのは裕福な商人や武家が中心でした。庶民は、菜種油の灯りを使うことが一般的だったそうです。",
      en: "Use peaked from the late Edo period into Meiji. Even then candles were a luxury, mainly for wealthy merchants and samurai households; ordinary people generally used rapeseed-oil lamps.",
    },
  },
  {
    era: { ja: "1887年（明治20年）", en: "1887 (Meiji 20)" },
    title: { ja: "中村ローソク創業", en: "Nakamura Rousoku is founded" },
    body: {
      ja: "有限会社中村ローソクは滋賀県の彦根より京都に移り7代続き京都にて分家。中村ローソクが創業したのは1887年（明治20年）。",
      en: "The Nakamura family moved from Hikone in Shiga to Kyoto, where after seven generations a branch family was established. Nakamura Rousoku was founded in 1887.",
    },
  },
  {
    era: { ja: "明治時代〜現在", en: "Meiji period to today" },
    title: { ja: "西洋ローソクの普及により、苦境に立たされる和蝋燭", en: "Western candles put Japanese candles under pressure" },
    body: {
      ja: "明治時代になると、一気に蝋燭が庶民にまで浸透することになりました。その要因こそ、西洋ローソクの普及です。明治時代になり製造が始まった西洋ローソクは、安価に加え、明るさも安定していたため、一気にシェアを伸ばすことになり、和蝋燭は苦境に立たされました。その状況は、電気の発達した現在において、さらに顕著なものとなり、蝋燭自体のニーズも減ってきているのが現実です。",
      en: "In the Meiji period candles finally reached ordinary people, thanks to Western candles. Cheap and steady in brightness, they quickly took over, leaving Japanese candles struggling. With electricity, demand for candles of any kind has fallen further still.",
    },
  },
  {
    era: { ja: "昭和52年", en: "1977 (Shōwa 52)" },
    body: { ja: "昭和52年法人化。", en: "The business was incorporated." },
  },
  {
    era: { ja: "1991年", en: "1991" },
    title: { ja: "雲仙普賢岳の噴火", en: "The eruption of Mt. Unzen-Fugendake" },
    body: {
      ja: "中村ローソクでは、1991年まで全て櫨（はぜ）を原料とする木蝋を作っておりました。しかし、雲仙普賢岳の噴火により、主産地であった長崎県の櫨（はぜ）が全滅して以来、木蝋だけでなく、米ぬか蝋とパーム椰子蝋のブレンドしたものも作るようになりました。",
      en: "Until 1991 every Nakamura candle was moku-rō made from haze. When the eruption of Mt. Unzen-Fugendake wiped out the haze trees of Nagasaki, the main growing area, the studio began also making candles from a blend of rice-bran wax and palm wax.",
    },
  },
  {
    era: { ja: "平成19年", en: "2007 (Heisei 19)" },
    body: { ja: "平成19年9月26日現在の地に移転しました。", en: "On 26 September 2007 the studio moved to its current site." },
  },
  {
    era: { ja: "現在", en: "Today" },
    title: { ja: "それでも消えることのない、中村ローソクの和蝋燭の灯り。", en: "A light that still has not gone out" },
    body: {
      ja: "それでも昔ながらの製法は変えることなく、丹精込めて1本1本作り続けてきた結果、今なお多くのお寺様をはじめ、一般のお客様にもお使いいただいております。最近では若い人や外国の方にもご購入いただけるようになっており、嬉しい限りです。こうした皆様のためにも、伝統の技法や心を後世にしっかりと伝えていけるよう、魅力的な和・京蝋燭作りに勤しんでまいります。",
      en: "Without changing the old methods, and making every candle with care, we are still used by many temples and households, and lately by young people and visitors from abroad too. For them, we will keep making beautiful candles and pass the techniques and spirit on to future generations.",
    },
  },
];

/** The 7 making steps on /flow (text taken from the image alt attribute). */
export const FLOW: { step: number; title: L; body: L }[] = [
  {
    step: 1,
    title: { ja: "芯差し", en: "Setting the wicks" },
    body: { ja: "あらかじめ和紙にイグサの髄を巻いた芯を、竹串に差していきます。", en: "Wicks, made beforehand by winding rush pith around washi paper, are slid onto bamboo skewers." },
  },
  {
    step: 2,
    title: { ja: "芯を木型に入れる", en: "Placing the wicks in wooden moulds" },
    body: { ja: "次工程で蝋を流し込む際に温度差で固まらないように、適温の湯につけて温めておきます。", en: "The moulds are warmed in hot water so the wax won’t set early from the temperature difference when it is poured in the next step." },
  },
  {
    step: 3,
    title: { ja: "蝋を木型に流し込む", en: "Pouring the wax" },
    body: { ja: "芯を入れた木型の中に、蝋を流し込んでいきます。", en: "Wax is poured into the moulds holding the wicks." },
  },
  {
    step: 4,
    title: { ja: "木型から生地を取り出す", en: "Removing the base candles" },
    body: { ja: "木蝋や植物蝋を流し込んだ状態の蝋燭（生地）を、木型から取り出します。", en: "The moulded candles (kiji, 生地), of tree wax or plant wax, are taken out of the moulds." },
  },
  {
    step: 5,
    title: { ja: "生地に清浄生掛けを施す", en: "Hand-coating (shōjō kigake)" },
    body: {
      ja: "清浄生掛けとは、生地を日光にさらして白くして、ほどよい温度に保ちながら、よく練った上掛け用の蝋を手で生地に擦り付けていく工程です。蝋燭の太さや大きさは、芯の太さ・大きさだけでなく、清浄生掛けの回数によっても変化します。なお、朱色の蝋燭は、清浄生掛けのかわりに朱色の蝋を上掛けします。",
      en: "In shōjō kigake (清浄生掛け), the base candles are bleached white in the sun, then well-kneaded coating wax, kept at just the right temperature, is rubbed onto them by hand. A candle’s thickness and size depend on the wick and on how many coats are applied. Vermilion candles get a coat of vermilion wax instead.",
    },
  },
  {
    step: 6,
    title: { ja: "上切り・下切りを行い、形を整える", en: "Trimming top and bottom" },
    body: { ja: "蝋燭の上部の芯回りと下部についた清浄生掛けの余分な蝋を切って、形を整えます。", en: "Excess coating wax around the wick at the top and at the base is cut away to finish the shape." },
  },
  {
    step: 7,
    title: { ja: "完成", en: "Finished" },
    body: {
      ja: "上切り・下切りを行い、形を整えると完成です。「京・絵蝋燭」の場合、ここから絵付師の下でさまざまな文様が描かれていきます。",
      en: "Once trimmed and shaped, the candle is complete. For Kyō e-rōsoku (hand-painted Kyoto candles), it then goes to a painter, who adds a wide range of designs.",
    },
  },
];

export const KNOWLEDGE: Section[] = [
  {
    title: { ja: "ハンドクリーム 和蝋燭職人からのおすそ分け", en: "Hand cream: a share from the candle maker" },
    body: [
      {
        ja: "ごくごく普通のハンドクリームの馬油や熊油などの動物の油を入れないで、その代わりに和蝋燭の原材料のハゼの蝋を入れて造ったハンドクリームです。伸びに伸びるので、是非体験してください。",
        en: "An everyday hand cream made without animal fats such as horse or bear oil, using haze wax, the raw material of Japanese candles, instead. It spreads wonderfully: do try it.",
      },
    ],
  },
  {
    title: { ja: "中村ローソクの歴史", en: "Nakamura Rousoku’s history" },
    body: [
      {
        ja: "有限会社中村ローソクは滋賀県の彦根より京都に移り7代続き京都にて分家。1888年（明治21年）中村商店として創業、昭和52年法人化、平成19年9月26日現在の地に移転しました。",
        en: "The family moved from Hikone, Shiga, to Kyoto; after seven generations a branch family was formed in Kyoto. Founded in 1888 (Meiji 21) as Nakamura Shōten, incorporated in 1977, and moved to the current site on 26 September 2007.",
      },
      { ja: "私は分家後4代目になります。中村銀吉・中村勝次郎・中村良造・田川広一", en: "I am the fourth generation since the branch was founded: Ginkichi Nakamura, Katsujirō Nakamura, Ryōzō Nakamura, Kōichi Tagawa." },
    ],
  },
  {
    title: { ja: "和蝋燭（わろうそく）使用方法豆知識", en: "How to use a Japanese candle" },
    body: [
      {
        ja: "和蝋燭（わろうそく）の芯は芯だけは燃え進んでも黒く炭化したまま残り蝋が燃え進んでいくとかなり炎が大きくなります。そのため1〜2時間くらい燃え進んだところで火箸や芯切バサミ等の道具を使い芯をつまんでちぎり芯の長さを調節し炎の大きさを加減する作業（芯切り）が必要になります。",
        en: "The wick doesn’t burn away: it stays as black char while the wax burns down, and the flame grows quite large. After about 1–2 hours, pinch off the wick with fire tongs or wick-trimming scissors to adjust its length and the size of the flame. This is called shin-kiri (芯切り, wick trimming).",
      },
      {
        ja: "大きいサイズの和蝋燭（一般的に10号サイズ以上）は必ず必要になります。小さいサイズの和蝋燭でも芯切を行う方が安全です。火箸を使用していただいても大丈夫ですが、専用芯切りハサミをご利用ください。",
        en: "It is essential for large candles (generally size 10 and up) and safer even for small ones. Fire tongs will do, but please use proper wick-trimming scissors.",
      },
      { ja: "ご使用方法が分かりにくい場合は、和蝋燭店（わろうそくてん）や仏壇・仏具店・お香店にお問い合わせください。", en: "If anything is unclear, ask a Japanese candle shop, a Buddhist altar shop or an incense shop." },
    ],
  },
  {
    title: { ja: "数寄屋蝋燭（すきやろうそく）", en: "Sukiya candles" },
    body: [
      {
        ja: "白棒型和蝋燭（はくぼうがたわろうそく）に縦に筋が入って和蝋燭です。サイズは大・小の2種類で大は棒型15匁の大きさで、小はそれより短いサイズです。それ以外の物もオーダーできますので、ご用命ください。お茶席や夜咄（よばなし）にご使用いただきます。",
        en: "A white bo-gata (straight) candle with vertical ridges. Two sizes: large, the size of a 15-monme bo-gata, and a shorter small. Other sizes can be ordered. Used at tea gatherings and yobanashi (evening tea ceremonies).",
      },
    ],
  },
  {
    title: { ja: "本木蝋（ほんもくろう）と米ぬか蝋とパラフィンワックス", en: "Pure moku-rō, rice-bran wax and paraffin" },
    body: [
      {
        ja: "和蝋燭（わろうそく）は煤（すす）が少ないので、一般の方がお部屋でとても大きな和蝋燭を灯される方がおられますが、30匁より大きな蝋燭は、大きなお寺の本堂用なので、20匁までの和蝋燭で十分だと思われます。あまり見栄えだけにとらわれると思われてる以上にモクモクとします。",
        en: "Because Japanese candles make little soot, some people light very large ones at home. But candles above 30 monme are meant for the main halls of large temples; up to 20 monme is plenty. Choose for looks alone and you’ll get more smoke than you expect.",
      },
      {
        ja: "昔よりの和蝋燭(わろうそく）は櫨蝋（はぜろう）100％で作られていたものですので、本物の本物をお求めの方は本木蝋（ほんもくろう）とご指名ください。",
        en: "Traditional Japanese candles were 100% haze-rō (sumac wax). If you want the real thing, ask for hon-mokurō (本木蝋, pure tree wax).",
      },
      {
        ja: "過去に雲仙普賢岳の噴火のために櫨（はぜ）の実の一大産地が被害を受け櫨蝋が激減した時に色々と代用品を各和蝋燭店が試行錯誤して製作しました。そこで仏事には動物の油や石油でできたパラフィンワックスは使用できないので、米ぬか蝋が多く使用されるようになりました。（当店はもっと前から小さな蝋燭には既に使用していました）",
        en: "When the Unzen-Fugendake eruption devastated a major haze-growing area and haze wax became scarce, candle makers experimented with substitutes. Animal fat and petroleum paraffin can’t be used for Buddhist rites, so rice-bran wax became common. (We had already been using it for small candles long before.)",
      },
      {
        ja: "和蝋燭も煤は出ます。ただ払い落したり、洗うことができます。動物の油やパラフィンは洗剤でないと洗い落とせません。初めてご利用の方は、1度お問い合わせください。用途に有ったアドバイスができると思います。（見栄えにこだわり大きい物を使用すると煙は出ます）",
        en: "Japanese candles do make some soot, but it brushes or washes off; animal fat and paraffin need detergent. First-time buyers are welcome to contact us for advice on what suits their use. (Large candles chosen for looks will smoke.)",
      },
      { ja: "絵ろうそくは、お花の代用品なので、火は点さずお花の代わりにお飾りください。", en: "Painted candles stand in for flowers: display them unlit in place of flowers." },
    ],
  },
  {
    title: { ja: "朱色と白色", en: "Vermilion and white" },
    body: [
      {
        ja: "和蝋燭（わろうそく）には朱色（しゅいろ）のものと白色のものがあります。一般的に白色は日々のお光、葬儀、三回忌までの法要に、朱色は報恩講、お正月、お盆、年忌、法要などご先祖様に嬉しい事を報告する、お願い事をするなどの時に使用する、とされています。",
        en: "Japanese candles come in vermilion and white. White is generally for the daily altar light, funerals, and memorial services up to the third anniversary; vermilion for Hōonkō, New Year, Obon, memorial anniversaries and services: times for sharing good news with ancestors or making a wish.",
      },
      { ja: "お仏壇で火を灯して使用する場合には、七回忌までは白色を使用します。朱色は七回忌から火を灯していただけます。", en: "When lighting candles at a home altar, use white until the seventh-year memorial; vermilion may be lit from then on." },
      {
        ja: "手描き絵ろうそくやお花の絵のついた絵ろうそくを、お仏壇に飾っていただくとき（火を灯さない場合）は、絵ろうそくが、お花の代用なので、どちらの色でも飾っていただけます。",
        en: "Hand-painted candles displayed unlit on an altar stand in for flowers, so either colour is fine.",
      },
    ],
  },
  {
    title: { ja: "和蝋燭の消し方", en: "How to put out a Japanese candle" },
    body: [
      {
        ja: "和蝋燭（わろうそく）を消す場合は芯切りを使用しますが、もう1度、火を点けたい場合は芯の先端部を残して消してください。根元まで取ると芯が埋まって次回、火が点きません。",
        en: "Use a wick trimmer. If you want to relight the candle, leave the tip of the wick when you put it out: take it off at the root and the wick gets buried and won’t light next time.",
      },
      {
        ja: "完全に消す場合は芯の根元を芯切りハサミで炎の下を綺麗に切れば残り香や煙が殆ど残りません。（ただし取り除いた芯を入れる芯壺が必要です）",
        en: "To put it out for good, cut the wick cleanly at the root just below the flame with trimming scissors; almost no smell or smoke lingers. (You’ll need a wick pot for the removed wick.)",
      },
    ],
  },
  {
    title: { ja: "燭台のお手入れ", en: "Caring for candle holders" },
    body: [
      {
        ja: "燭台（しょくだい）のお手入れ、本物の和蝋燭（わろうそく）をご使用の場合のみ、燭台を熱めのお湯に浸けると蝋が溶けるので、溶かしてふき取ってください。洗剤を入れるとより良く綺麗になります。ガリガリこぜたり、ごしごし洗って燭台や仏具を傷をつける心配がありません。（熱いお湯には、十分にお気を付けてください）",
        en: "Only if you use genuine Japanese candles: soak the holder in fairly hot water, the wax melts, and you can wipe it away. Detergent helps. No scraping or scrubbing, so no risk of scratching holders or altar fittings. (Take care with hot water.)",
      },
      { ja: "洗浄方法は、ろうそく店や仏壇・仏具店にお問い合わせください。", en: "For cleaning methods, ask a candle shop or Buddhist altar shop." },
    ],
  },
  {
    title: { ja: "有限会社 中村ローソクの外観です。", en: "Visiting the shop" },
    body: [
      {
        ja: "本店は凄く分かりにくい所に有りますがガレージも有りますので是非！見学にお越しください。お車でお越しの際は、カーナビでは、京都市立竹田幼稚園を目標にお越しください。交通機関をご利用の場合は、地下鉄・近鉄竹田駅下車 3番出口より徒歩約3分の所です。",
        en: "Our main shop is very hard to find, but there is parking, so do come and visit! By car, set your navigation to Kyoto Municipal Takeda Kindergarten. By train, it is about 3 minutes’ walk from Exit 3 of Takeda Station (subway / Kintetsu).",
      },
    ],
  },
];

export const CUSTOM_MADE: Section[] = [
  {
    title: { ja: "オーダーメイドの和・京蝋燭は、世界に一つだけの贈り物です。", en: "A made-to-order candle is a gift like no other" },
    body: [
      {
        ja: "「見たことのない販促物を作りたい」「大切な人に心のこもった贈り物をしたい」とお考えの方は、中村ローソクのオーダーメイド和・京蝋燭はいかがでしょうか？実用的でありながら、飾っているだけでも魅力的な商品ですので、ノベルティやプレゼントにもおすすめです。法人様・個人様に関わらず対応可能ですので、お気軽にご相談ください。",
        en: "Want a promotional item nobody has seen before, or a heartfelt gift for someone special? Try a made-to-order candle from Nakamura Rousoku. Practical yet lovely simply on display, they make great novelties and presents. We work with businesses and individuals alike; just ask.",
      },
    ],
  },
  {
    title: { ja: "会社やお店の販促物としておすすめです", en: "For companies and shops" },
    body: [
      {
        ja: "特別感のある販促物になります：和・京蝋燭が販促物というだけで、受け取った方の印象に残ります。更に置いていても良し、もちろん灯りをともしても良しという特別感のある販促物だからこそ、喜んでいただけること請け合いです。",
        en: "A special promotional gift: a Japanese candle is memorable in itself, and lovely whether displayed or lit, so recipients are sure to be delighted.",
      },
      {
        ja: "絵だけではなく、ロゴや文章も絵付けできます：中村ローソクでは、一般的な文様だけでなく、会社のロゴや人物の絵、文章など、ご希望に合わせて絵付けすることができます。世界に一つだけのオリジナリティ溢れる販促物を作ってみませんか。",
        en: "Logos and text, not just pictures: besides traditional patterns, we can paint company logos, portraits, text and more, for a one-of-a-kind item.",
      },
    ],
  },
  {
    title: { ja: "大切な人への贈り物にいかがですか？", en: "As a gift for someone dear" },
    body: [
      {
        ja: "大切な人やペットのご供養に：当社に寄せられるご依頼の中には、「亡くなった大切な人やペットの顔を絵付けしてほしい」というものも少なくありません。より心のこもったご供養のために、オリジナルの和・京蝋燭は最適です。大切な方を思いながら、和・京蝋燭の炎に想いを馳せてみてはいかがでしょうか。",
        en: "In memory of loved ones and pets: we often receive requests to paint the face of a person or pet who has passed away. An original candle makes a heartfelt memorial, its flame a place for your thoughts of them.",
      },
      {
        ja: "和蝋燭の炎は心を癒します：和・京蝋燭の灯りは、西洋ローソクと違い、炎が大きく揺らめきながら幻想的な雰囲気を醸し出します。その炎は見ているだけで、心が癒されるとも言います。癒しグッズの一つとして大切な人に贈られると、きっとお喜びいただけるはずです。",
        en: "A flame that soothes: unlike a Western candle, its large swaying flame creates a dreamlike mood said to calm the heart just by watching it, a gift sure to be appreciated.",
      },
    ],
  },
  {
    title: { ja: "細かな部分まで、オーダーメイドできます", en: "Every detail can be customised" },
    body: [
      {
        ja: "サイズ：碇型は150匁、200匁、300匁、500匁が、棒型は80匁、150匁、200匁、300匁が特注（受注生産）となります。また碇型の600匁や棒型の400匁も対応可能です。お気軽にお問い合わせください。",
        en: "Size: ikari-gata at 150, 200, 300 and 500 monme and bo-gata at 80, 150, 200 and 300 monme are made to order. We can also make 600-monme ikari-gata and 400-monme bo-gata candles.",
      },
      {
        ja: "ご注文本数：上記サイズ以外は、ある程度の数がございますので、事前にお問い合わせいただければ、迅速な対応が可能です。",
        en: "Quantity: other sizes are kept in some stock, so we can respond quickly if you ask in advance.",
      },
      {
        ja: "色：金、銀や特殊な色（緑、黄、ピンクなど）は特注となりますので、お早めにお問い合わせください。白と朱に関してはある程度の在庫がございますので、事前にお問い合わせいただければ、迅速な対応が可能です。",
        en: "Colour: gold, silver and special colours (green, yellow, pink, etc.) are made to order, so please ask early. White and vermilion are kept in some stock.",
      },
      { ja: "絵：絵付けした文様などに関しては、お気軽にご相談ください。一般的な文様以外にも、柔軟に対応可能です。", en: "Painting: feel free to discuss designs; we can go well beyond the standard patterns." },
      { ja: "料金：ご注文ごとのお見積りとなりますので、お気軽にお問い合わせください。", en: "Price: quoted per order." },
      {
        ja: "納品期間：ご注文から数週間で対応いたします。ただし、8月、12月は繁忙期となりますので、その期間の特注に関してはお日にちをいただきます。",
        en: "Lead time: a few weeks from order. August and December are our busy seasons, so custom orders then take longer.",
      },
    ],
  },
];

export const SHOP_INFO: Section[] = [
  {
    title: { ja: "中村ローソクとは：和・京蝋燭の魅力を次代へとつなげる、1887年創業のお店です。", en: "About us: since 1887, carrying Japanese candles to the next generation" },
    body: [
      {
        ja: "中村ローソクの創業は1887年。それから125年以上もの間、和・京蝋燭一筋で製品を作り続けてまいりました。和・京蝋燭は、古くから仏事などに用いられてきましたが、昨今は安価な西洋ローソクの普及により、需要は減ってきているのが現状です。また、和・京蝋燭の原料である櫨（ハゼ）の実の減少など、厳しい状況が続いておりました。",
        en: "Founded in 1887, Nakamura Rousoku has devoted itself to Japanese candles for over 125 years. Long used in Buddhist rites, they have seen demand fall as cheap Western candles spread, and the haze berries they are made from have become scarcer.",
      },
      {
        ja: "そこで、中村ローソクでは櫨（ハゼ）を栽培するプロジェクトへの参加や香り付きのおしゃれな和・京蝋燭を開発するなど、次の世代に和・京蝋燭をつないでいくため、様々な活動に積極的に取り組んでおります。また、和蝋燭を自分で作ることのできる体験教室も実施しており、一人でも多くの人に和・京蝋燭の魅力を伝えていけるよう、これからも精進いたします。",
        en: "So we take part in a project to grow haze trees, develop stylish scented candles, and run hands-on workshops where you can make your own Japanese candle, all to pass the craft on and share it with as many people as possible.",
      },
    ],
  },
  {
    title: { ja: "和・京蝋燭とは：一本一本職人の気持ちが込められた、植物性原料のエコな蝋燭です。", en: "What is a Kyoto candle? An eco-friendly plant-wax candle, made with care one by one" },
    body: [
      {
        ja: "和・京蝋燭と西洋ローソクの一番の違いは原料にあります。西洋ローソクが石油系原料を使っているのに対し、和・京蝋燭の原料はすべて植物性です。そのため、油煙が少なく、環境に優しい蝋燭といえます。また、手作りという点も、魅力の一つです。多くの職人の伝統の技が蝋燭一本一本に込められています。",
        en: "The biggest difference from Western candles is the material: petroleum for Western candles, plants only for ours. So they make little oily smoke and are kind to the environment. Each is also hand-made, carrying the traditional skills of many artisans.",
      },
      { ja: "中村ローソクでは、和・京蝋燭作りの見学・体験も行っております。自分で見て、作って、和・京蝋燭を体感してください。", en: "You can also watch candles being made and try it yourself at the studio: see, make and experience Kyoto candles." },
    ],
  },
];

/** /time — sizes and burn times. "Length" is the length to the wick (芯までの長さ); diameter is top / bottom. */
export const BURN_TIMES: { shape: L; size: L; monme?: number; burnTime: L; dimensions?: L }[] = [
  ...(
    [
      [2, "約7.5", "1.7／1.2", "約50分", "About 50 min"],
      [3, "約10.0", "2.0／1.4", "約1時間", "About 1 h"],
      [4, "約11.5", "2.1／1.5", "約1時間15分", "About 1 h 15 min"],
      [5, "約12.0", "2.2／1.5", "約1時間30分", "About 1 h 30 min"],
      [10, "約15.0", "2.7／2.0", "約2時間", "About 2 h"],
      [15, "約16.5", "3.2／2.2", "約2時間30分", "About 2 h 30 min"],
      [20, "約18.0", "3.8／2.8", "約4時間", "About 4 h"],
      [30, "約19.0", "4.5／2.8", "約5時間", "About 5 h"],
      [50, "約21.0", "5.5／4.1", "約7時間", "About 7 h"],
      [100, "約25.0", "7.5／5.2", "約9時間", "About 9 h"],
    ] as const
  ).map(([m, len, dia, bja, ben]) => ({
    shape: { ja: "碇型", en: "Ikari-gata (flared)" },
    size: { ja: `${m}匁`, en: `${m} monme` },
    monme: m,
    burnTime: { ja: bja, en: ben },
    dimensions: {
      ja: `芯までの長さ${len}cm、直径（上／下）${dia}cm`,
      en: `Length to wick approx. ${len.slice(1)} cm; diameter ${dia.replace("／", " / ")} cm (top / bottom)`,
    },
  })),
  ...(
    [
      [1.5, "約11.0", "1.0／0.9", "約30分", "About 30 min"],
      [3, "約13.0", "1.3／1.0", "約1時間", "About 1 h"],
      [4, "約14.5", "1.4／1.1", "約1時間15分", "About 1 h 15 min"],
      [5, "約16.0", "1.5／1.2", "約1時間30分", "About 1 h 30 min"],
      [10, "約18.5", "2.0／1.5", "約2時間30分", "About 2 h 30 min"],
      [15, "約19.5", "2.5／1.8", "約3時間", "About 3 h"],
      [20, "約20.0", "2.7／2.0", "約4時間", "About 4 h"],
      [30, "約22.0", "3.4／2.5", "約5時間30分", "About 5 h 30 min"],
      [50, "約23.5", "4.2／3.0", "約7時間", "About 7 h"],
      [100, "約27.5", "5.8／3.8", "約9時間", "About 9 h"],
    ] as const
  ).map(([m, len, dia, bja, ben]) => ({
    shape: { ja: "棒型", en: "Bo-gata (straight)" },
    size: { ja: `${m}匁`, en: `${m} monme` },
    monme: m,
    burnTime: { ja: bja, en: ben },
    dimensions: {
      ja: `芯までの長さ${len}cm、直径（上／下）${dia}cm`,
      en: `Length to wick approx. ${len.slice(1)} cm; diameter ${dia.replace("／", " / ")} cm (top / bottom)`,
    },
  })),
  {
    shape: { ja: "スキヤ蝋燭", en: "Sukiya candle" },
    size: { ja: "スキヤ小", en: "Sukiya, small" },
    burnTime: { ja: "約2時間50分", en: "About 2 h 50 min" },
    dimensions: { ja: "芯までの長さ約18.0cm、直径（上／下）2.5／1.8cm", en: "Length to wick approx. 18.0 cm; diameter 2.5 / 1.8 cm (top / bottom)" },
  },
  {
    shape: { ja: "スキヤ蝋燭", en: "Sukiya candle" },
    size: { ja: "スキヤ大", en: "Sukiya, large" },
    burnTime: { ja: "約3時間", en: "About 3 h" },
    dimensions: { ja: "芯までの長さ約19.5cm、直径（上／下）2.5／1.8cm", en: "Length to wick approx. 19.5 cm; diameter 2.5 / 1.8 cm (top / bottom)" },
  },
];

export const BURN_TIMES_NOTES: L[] = [
  { ja: "燃焼時間は最短30分から9時間以上のものまで、多種多様です。", en: "Burn times range from 30 minutes to over 9 hours." },
  {
    ja: "中村ローソクでは、櫨（ハゼ）蝋（木蝋）100％のものと、バーム蝋（バーム椰子蝋）とライスワックス（米ぬか蝋）をブレンドした植物蝋100％のものと2種類の碇型を製造しております。",
    en: "Ikari-gata candles come in two kinds: 100% haze-rō (tree wax), and 100% plant wax blending palm wax and rice-bran wax.",
  },
  { ja: "棒型は櫨（ハゼ）蝋（木蝋）100％のものを製造しております。", en: "Bo-gata candles are made of 100% haze-rō (tree wax)." },
  { ja: "スキヤ蝋燭とは、茶の湯を行うときや夜噺のときに用いる蝋燭です。", en: "Sukiya candles are used for the tea ceremony and evening tea gatherings." },
  { ja: "150匁以上の碇型・棒型和蝋燭に関しては、特注（受注生産）となります。", en: "Ikari-gata and bo-gata candles of 150 monme and above are made to order." },
];

export const SHOPPING = {
  payment: [
    { ja: "クレジットカード（VISA・MASTER・AMEX・JCB・DINERSとその提携カード）", en: "Credit card (VISA, Mastercard, AMEX, JCB, Diners and affiliated cards)" },
    { ja: "銀行振込（前払い）", en: "Bank transfer (prepayment)" },
    { ja: "代金引換", en: "Cash on delivery" },
  ] as L[],
  // /guide/kiyaku.html says 11,000円以上; the site-wide header banner still says 10,800円 (税込) 以上.
  freeShippingThreshold: 11000,
  shipping: {
    title: { ja: "配送・送料について", en: "Shipping" },
    body: [
      {
        ja: "送料一覧表（税込）：北海道 1,980円／北東北・南東北 1,500円／関東・信越 1,050円／東海・北陸・近畿・中国 880円／四国 1,050円／九州 1,500円／沖縄 2,310円",
        en: "Shipping (tax incl.): Hokkaido ¥1,980; Tohoku ¥1,500; Kanto and Shin’etsu ¥1,050; Tokai, Hokuriku, Kinki and Chugoku ¥880; Shikoku ¥1,050; Kyushu ¥1,500; Okinawa ¥2,310.",
      },
      { ja: "運送会社：ヤマト運輸、日本郵便。11,000円以上のお買い物で送料が無料になります。", en: "Carriers: Yamato Transport and Japan Post. Free shipping on orders of ¥11,000 or more." },
      {
        ja: "ご注文、もしくはご入金確認後、商品在庫がある場合は7営業日以内、商品在庫がない場合は14営業日以内に発送いたします。※特注品の発送は別途ご相談となりますのでご了承ください。※年末年始など、休業日が連続する場合は発送に日数がかかる場合もございます。",
        en: "Orders ship within 7 business days of order or payment confirmation if in stock, or within 14 business days if not. Shipping of custom items is arranged separately; consecutive holidays such as New Year may add time.",
      },
    ],
  } as Section,
  terms: {
    title: { ja: "ご利用規約", en: "Terms of use" },
    body: [
      { ja: "商品はすべて税込価格です。", en: "All prices include tax." },
      {
        ja: "銀行振込：現金一括の前払いとなります。商品のご注文から7日（銀行営業日）以内に指定口座へ合計金額をお振り込みください。入金を確認後、商品を発送させていただきます。（振込手数料はお客様のご負担となります）",
        en: "Bank transfer: full prepayment within 7 bank business days of ordering; goods ship once payment is confirmed. Transfer fees are paid by the customer.",
      },
      {
        ja: "代金引換：商品到着の際に、商品と引き換えに代金をお支払いいただきます。代引き手数料：1万円以下 390円／3万円以下 490円／10万円以下 710円／20万円以下 1,200円／30万円以下 2,400円（税込）",
        en: "Cash on delivery: pay on arrival. COD fee (tax incl.): up to ¥10,000 ¥390; up to ¥30,000 ¥490; up to ¥100,000 ¥710; up to ¥200,000 ¥1,200; up to ¥300,000 ¥2,400.",
      },
      {
        ja: "返品について：発送中に破損・汚損した商品、不良品、あるいはご注文と違う商品が届いた場合、商品到着後7日以内に当社までご連絡の上、着払いでご返品ください。ただちに、良品と交換、もしくは返金させていただきます。",
        en: "Returns: if an item arrives damaged, defective or wrong, contact us within 7 days of arrival and return it carriage forward; we will promptly exchange or refund it.",
      },
      {
        ja: "お客様のご都合による返品・交換は未開封、未使用のものに限らせていただきます。商品到着後、7日以内にご返送ください。ただし、送料はお客様のご負担でお願いいたします。お客様の元での破損・汚損は、返品・交換はお受けいたしかねます。",
        en: "Returns for personal reasons are accepted only for unopened, unused items sent back within 7 days of arrival, at the customer’s expense. Items damaged after delivery cannot be returned or exchanged.",
      },
    ],
  } as Section,
  legal: {
    title: { ja: "特定商取引法に基づく表記", en: "Legal notice (Specified Commercial Transactions Act)" },
    body: [
      { ja: "販売業者：有限会社 中村ローソク／運営統括責任者：田川 広一", en: "Seller: Nakamura Rousoku Co., Ltd.; responsible manager: Kōichi Tagawa." },
      {
        ja: "代金の支払い：銀行振込はご注文後7日（銀行営業日）以内。代金引換は商品到着時に運送会社へ。クレジットカード決済は商品注文時に課金対象となります。期日までにご入金いただけない場合、ご注文はキャンセルとさせていただきます。",
        en: "Payment: bank transfer within 7 bank business days of ordering; COD paid to the carrier on arrival; credit cards are charged at the time of order. Unpaid bank-transfer orders are cancelled after the deadline.",
      },
      { ja: "販売数量：1点から。ご注文後、確認のメールをお送りいたします。", en: "Minimum order: one item. A confirmation email is sent after ordering." },
      { ja: "商品代金以外の費用：送料、代引き手数料、金融機関に支払う振込手数料。", en: "Other costs: shipping, COD fees and bank transfer fees." },
    ],
  } as Section,
  privacy: {
    title: { ja: "個人情報保護方針", en: "Privacy policy" },
    body: [
      {
        ja: "有限会社中村ローソク（以下当社）は、個人情報の保護に関する法令及びその他の規範を遵守し個人情報を適正に取り扱います。当社が個人情報を取得する際にはあらかじめ利用目的の告知を行い、適法かつ公正な手段によって個人情報を取得します。",
        en: "Nakamura Rousoku complies with Japan’s personal-information laws and handles personal data properly. We state the purpose before collecting any personal data and collect it only by lawful, fair means.",
      },
      {
        ja: "利用目的：a) お客様から寄せられたお問い合わせに対応する場合 b) お客様からご注文いただいた商品を発送する場合",
        en: "Purposes: (a) answering your enquiries; (b) shipping the items you order.",
      },
      {
        ja: "当社は、お客様（ご本人様）が個人情報について、開示、訂正、利用停止、消去などを求める権利を有していることを認識し、これらの要求がある場合には、法令に基づき合理的な範囲内において速やかに対応します。",
        en: "You have the right to request disclosure, correction, suspension of use or deletion of your data; we will respond promptly within reason as the law requires.",
      },
      {
        ja: "警察や司法など法的効力のある機関から個人情報の開示要求があった場合、その請求元へ情報を提供いたします。",
        en: "If the police, courts or another legally empowered body request disclosure, we will provide the information to them.",
      },
    ],
  } as Section,
  /** Other footer guide pages. */
  extra: [
    {
      title: { ja: "お買い物の流れ", en: "How to order" },
      body: [
        {
          ja: "ご希望商品の詳細画面にて「カートに入れる」ボタンをクリックし、カートの中身をご確認ください。",
          en: "1. On a product page, click “Add to cart” and check the items and quantities in your cart.",
        },
        {
          ja: "初めてご利用の方は、個人情報保護方針に同意の上、新規メンバー登録を行い、配送先などの必要事項を入力してください。以前にご購入されたことがある方は、メールアドレスとパスワードを入力してください。",
          en: "2. First-time customers agree to the privacy policy, register as a member and enter delivery details; returning customers sign in with their email and password.",
        },
        { ja: "最終確認画面で内容をご確認の上、「上記の内容で申し込む」ボタンをクリックしてください。", en: "3. Check the order on the final confirmation screen and submit it." },
        {
          ja: "登録されたメールアドレスにご注文の確認メールをお送りいたします。クレジットカードを選択された方は、続いてクレジット決済を行います。「@kyorousoku.jp」を受信設定してください。",
          en: "4. A confirmation email is sent to your address; card payers then complete payment. Please allow mail from “@kyorousoku.jp”.",
        },
      ],
    },
  ] as Section[],
  legalRows: [
    { label: { ja: "販売業者", en: "Seller" }, value: { ja: "有限会社 中村ローソク", en: "Nakamura Rousoku Co., Ltd." } },
    { label: { ja: "運営統括責任者", en: "Responsible manager" }, value: { ja: "田川 広一", en: "Kōichi Tagawa" } },
    { label: { ja: "所在地", en: "Address" }, value: { ja: "〒612-8413 京都府京都市伏見区竹田三ッ杭町57-8", en: "57-8 Takeda Mitsukui-cho, Fushimi-ku, Kyoto 612-8413" } },
    { label: { ja: "電話番号", en: "Telephone" }, value: { ja: "075-641-9381（代）", en: "075-641-9381 (main)" } },
    { label: { ja: "ファックス番号", en: "Fax" }, value: { ja: "075-641-9388", en: "075-641-9388" } },
    { label: { ja: "メールアドレス", en: "Email" }, value: { ja: "info@kyorousoku.jp", en: "info@kyorousoku.jp" } },
    { label: { ja: "販売価格", en: "Prices" }, value: { ja: "商品一覧ページを参照", en: "See the product listings" } },
    {
      label: { ja: "代金支払い方法及び期限", en: "Payment method and deadline" },
      value: {
        ja: "銀行振込：ご注文後7日（銀行営業日）以内に代金をお振り込みください。代金引換：商品到着時に、運送会社の方に代金をお支払いください。クレジットカード決済：商品注文時に課金対象となります。",
        en: "Bank transfer: within 7 bank business days of ordering. Cash on delivery: pay the carrier on arrival. Credit card: charged when you order.",
      },
    },
    {
      label: { ja: "商品代金以外の費用", en: "Costs besides the price" },
      value: { ja: "送料：ご利用規約をご覧ください。代引き手数料：ご利用規約をご覧ください。※金融機関に支払う振込手数料はお客様のご負担となります。", en: "Shipping and COD fees: see the terms of use. Bank transfer fees are paid by the customer." },
    },
    {
      label: { ja: "申込の有効期限", en: "Order validity" },
      value: {
        ja: "銀行振込の場合：ご注文後7日（銀行営業日）以内に代金をお振り込みください。期日までにご入金いただけない場合、ご注文はキャンセルとさせていただきます。",
        en: "Bank transfer: pay within 7 bank business days of ordering, or the order is cancelled.",
      },
    },
    { label: { ja: "販売数量", en: "Quantity" }, value: { ja: "1点から。ご注文後、確認のメールをお送りいたします。", en: "From one item. A confirmation email is sent after ordering." } },
    {
      label: { ja: "商品の発送時期", en: "Shipping time" },
      value: {
        ja: "ご注文、もしくはご入金確認後、商品在庫がある場合は7営業日以内、商品在庫がない場合は14営業日以内に発送いたします。※特注品の発送は別途ご相談となりますのでご了承ください。",
        en: "Within 7 business days of order or payment confirmation if in stock, 14 business days if not. Custom items are arranged separately.",
      },
    },
    {
      label: { ja: "返品について", en: "Returns" },
      value: {
        ja: "発送中に破損・汚損した商品、不良品、あるいはご注文と違う商品が届いた場合：商品到着後、7日以内に当社までご連絡の上、着払いでご返品ください。お客様のご都合による場合：未開封、未使用のものに限り、商品到着後7日以内にご返送ください（送料はお客様のご負担）。お客様の元での破損・汚損：返品・交換はお受けいたしかねます。",
        en: "Damaged, defective or wrong items: contact us within 7 days of arrival and return carriage forward. Personal reasons: unopened, unused items within 7 days, at your expense. Damage after delivery: no returns or exchanges.",
      },
    },
  ] as { label: L; value: L }[],
};
