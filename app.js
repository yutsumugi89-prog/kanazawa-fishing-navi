(() => {
  "use strict";

  // =========================================================================
  // Built-in fallback snapshot (JMA official data captured 2026-12-31 22:20 JST)
  // On normal browsers, the app automatically refreshes live data from JMA!
  // =========================================================================
  const TIDE_DATA = {
    "2026-12-31": { hourly: [12,10,8,8,10,12,14,16,16,15,14,12,11,9,9,9,10,13,16,18,20,20,18,16], highs: [{time:"07:57",cm:16},{time:"20:33",cm:20}], lows: [{time:"02:36",cm:8},{time:"14:16",cm:9}] },
    "2027-01-01": { hourly: [14,11,9,7,6,7,8,10,12,13,14,14,13,13,13,13,14,15,17,19,21,22,21,19], highs: [{time:"10:12",cm:14},{time:"21:06",cm:22}], lows: [{time:"03:59",cm:6},{time:"14:22",cm:13}] },
    "2027-01-02": { hourly: [17,14,11,8,6,4,5,6,8,10,12,14,15,15,16,16,17,18,19,21,22,24,24,23], highs: [{time:"21:39",cm:24}], lows: [{time:"05:18",cm:4}] },
    "2027-01-03": { hourly: [20,17,14,10,7,5,3,4,5,8,10,13,15,16,18,19,19,20,21,22,23,24,25,25], highs: [{time:"22:17",cm:25}], lows: [{time:"06:20",cm:3}] },
    "2027-01-04": { hourly: [23,21,17,13,9,6,4,3,3,5,8,11,14,17,18,19,20,21,22,22,23,25,26,26], highs: [{time:"22:59",cm:26}], lows: [{time:"07:08",cm:3}] },
    "2027-01-05": { hourly: [26,24,20,16,12,8,4,2,2,3,6,9,13,16,18,19,20,21,21,22,23,24,26,27], highs: [{time:"23:45",cm:27}], lows: [{time:"07:48",cm:2}] },
    "2027-01-06": { hourly: [27,26,23,20,15,10,6,3,1,1,3,7,11,14,17,19,20,20,20,21,21,23,24,26], highs: [], lows: [{time:"08:24",cm:1}] },
    "2027-01-07": { hourly: [27,27,26,22,18,13,7,3,0,-1,1,4,8,12,15,17,19,19,19,19,19,20,22,24], highs: [{time:"00:31",cm:27}], lows: [{time:"08:58",cm:-1}] },
    "2027-01-08": { hourly: [26,27,27,24,20,15,10,4,0,-2,-2,0,4,9,13,15,17,17,17,17,17,18,19,21], highs: [{time:"01:15",cm:27},{time:"16:52",cm:17}], lows: [{time:"09:32",cm:-2},{time:"19:14",cm:17}] },
    "2027-01-09": { hourly: [23,26,26,25,22,18,12,6,1,-2,-3,-2,1,5,9,13,15,16,15,15,14,15,16,17], highs: [{time:"01:58",cm:26},{time:"17:08",cm:16}], lows: [{time:"10:06",cm:-3},{time:"20:04",cm:14}] },
    "2027-01-10": { hourly: [20,23,24,25,23,19,14,8,3,-1,-4,-4,-2,2,6,10,13,14,14,13,13,12,13,14], highs: [{time:"02:38",cm:25},{time:"17:28",cm:14}], lows: [{time:"10:39",cm:-4},{time:"20:54",cm:12}] },
    "2027-01-11": { hourly: [16,19,21,23,22,20,16,10,5,0,-3,-4,-3,-1,4,8,11,13,13,13,12,11,11,11], highs: [{time:"03:17",cm:23},{time:"17:48",cm:13}], lows: [{time:"11:10",cm:-4},{time:"21:53",cm:10}] },
    "2027-01-12": { hourly: [12,14,17,19,20,19,16,12,7,3,-1,-3,-3,-1,2,6,10,12,13,13,11,10,9,9], highs: [{time:"03:56",cm:20},{time:"18:08",cm:13}], lows: [{time:"11:38",cm:-3},{time:"23:00",cm:9}] },
    "2027-01-13": { hourly: [9,11,13,16,17,18,16,13,9,5,2,0,-1,0,2,6,10,12,14,14,12,11,9,8], highs: [{time:"04:37",cm:18},{time:"18:26",cm:14}], lows: [{time:"12:04",cm:-1}] },
    "2027-01-14": { hourly: [8,8,9,12,14,15,15,14,11,8,5,3,2,2,4,7,10,13,15,15,14,12,10,8], highs: [{time:"05:26",cm:15},{time:"18:45",cm:15}], lows: [{time:"00:08",cm:8},{time:"12:24",cm:2}] }
  };

  const TIDE_META_OVERRIDES = {
    "2026-12-31": { phase: "下弦の月", tide: "小潮" },
    "2027-01-08": { phase: "朔（新月）", tide: "大潮" }
  };

  const WIND_DIRS = ["静穏","北北東","北東","東北東","東","東南東","南東","南南東","南","南南西","南西","西南西","西","西北西","北西","北北西","北"];
  const WIND_DEG = [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5, 0];

  const LIVE_STATE = {
    sourceLabel: "初期データ 12/31",
    busy: false,
    obsTime: "2026-12-31 22:20",
    published: "2026-12-31 17:00 発表",
    obs: {
      shinbori: { station: "小松アメダス", temp: 4.5, humidity: 96, wind: 1.5, windDirCode: 7, pressure: 1002.4, precip24: 3.0 },
      kanazawa: { station: "金沢アメダス", temp: 6.0, humidity: 93, wind: 0.7, windDirCode: 6, pressure: 1002.4, precip24: 0.5 }
    },
    threeDay: [
      { date: "2026-12-31", label: "今日 12/31(木)", weather: "雨", weatherCode: "300", wind: "東後南（海上 南西やや強）", wave: "1m 後 1.5m", pop: "90%", temp: "6.0℃(実測)", level: "caution" },
      { date: "2027-01-01", label: "明日 1/1(金)", weather: "雨 昼過ぎから雪（雷伴う）", weatherCode: "406", wind: "西の強風（海上 非常に強く）", wave: "2m 後 6m", pop: "90%", temp: "4〜6℃", level: "danger" },
      { date: "2027-01-02", label: "明後日 1/2(土)", weather: "雪", weatherCode: "406", wind: "西の風 強く", wave: "6m", pop: "90%", temp: "0〜5℃", level: "danger" }
    ],
    weekly: [
      { date: "2027-01-01", code: "406", pop: "90", min: "-", max: "6" },
      { date: "2027-01-02", code: "406", pop: "90", min: "0", max: "5" },
      { date: "2027-01-03", code: "205", pop: "80", min: "1", max: "4" },
      { date: "2027-01-04", code: "207", pop: "80", min: "2", max: "7" },
      { date: "2027-01-05", code: "270", pop: "80", min: "3", max: "7" },
      { date: "2027-01-06", code: "206", pop: "60", min: "2", max: "7" },
      { date: "2027-01-07", code: "270", pop: "70", min: "2", max: "5" }
    ],
    alertLevel: "danger",
    alertTitle: "波浪・強風・雷に警戒",
    alertBody: "気象庁の加賀地方予報を確認してください（波が高い日・雷注意時は釣行中止推奨）。"
  };

  const SPOTS = {
    shinbori: {
      id: "shinbori",
      name: "新堀川河口",
      area: "石川県加賀市（柴山潟放水路河口）",
      coords: { lat: 36.3667, lon: 136.3467 },
      coordText: "36°22.0'N, 136°20.8'E",
      type: "河口堤防・サーフ",
      recentCatch: "秋〜初冬はシーバス、フクラギ・ガンド、サゴシ・サワラ、ブリ系、タイ類の実績が豊富です。",
      advice: [
        { title: "荒天時の出撃判断を最優先", body: "日本海に直接面する河口堤防・サーフは波をかぶりやすく大変危険です。予報波高1.5m超や西〜北西の強風・雷の予報がある日は中止・待機をおすすめします。" },
        { title: "青物・シーバスの王道タイミング", body: "落ち着いた凪〜やや波気のある日の朝マズメ（日の出前後45分）が本命。潮が少し動き始めるタイミングや濁りの境目を狙うのが定番です。" },
        { title: "立ち位置と飛距離のコツ", body: "右岸・左岸の堤防と隣接サーフが人気。混雑時はキャスト方向を周囲に合わせ、オマツリ防止と無理なテトラ立ち入り回避を徹底しましょう。" }
      ],
      rules: [
        { level: "warn", title: "波浪・越波への注意", text: "日本海に直接開けた河口のため、西〜北西風が強まると急激にウネリと高波が発生します。特に冬期（11〜3月）は予報波高1.5m超での堤防先端立ち入りを避けてください。" },
        { level: "info", title: "駐車場・混雑マナー", text: "青物シーズン（秋〜初冬・春）の週末朝マズメは大変混雑します。路上駐車を避け、漁業・通行・工事の妨げにならない場所へ駐車しましょう。" },
        { level: "info", title: "河川増水・濁りに注意", text: "柴山潟の放水路のため、大雨や雪解け時は河口の流れが急激に強まります。流れ込み付近の足元・転落に注意し、ライフジャケットを必ず着用してください。" }
      ],
      points: [
        { name: "右岸堤防・テトラ脇", depth: "3〜6m目安", desc: "ライトショアジギングの人気ポイント。潮目やベイトの回遊次第でサゴシ・フクラギ・シーバスが狙えます。波が高い日は絶対NG。" },
        { name: "左岸堤防", depth: "3〜5m目安", desc: "回遊ルートにあたり、右岸側と同様に青物・シーバス実績が高いエリア。朝夕マズメはミノーやジグで広範囲に探れます。" },
        { name: "河口流れ込み・隣接サーフ", depth: "1〜4m目安", desc: "河口から払い出す流れにベイトが寄る一級エリア。マゴチ・ヒラメ・シーバス、シーズンによりクロダイやハゼも狙えます。" }
      ],
      links: [
        { label: "アングラーズ｜新堀川河口の最新釣果", url: "https://anglers.jp/areas/1092" },
        { label: "気象庁｜潮位表 金沢(T1)", url: "https://www.data.jma.go.jp/kaiyou/db/tide/suisan/suisan.php?stn=T1" },
        { label: "海上保安庁｜第九管区 海の安全情報", url: "https://www6.kaiho.mlit.go.jp/09kanku/" },
        { label: "気象庁｜石川県の警報・注意報", url: "https://www.jma.go.jp/bosai/warning/#area_type=offices&area_code=170000" }
      ]
    },
    kanazawa: {
      id: "kanazawa",
      name: "金沢港エリア",
      area: "石川県金沢市（大野地区・大浜地区周辺）",
      coords: { lat: 36.6167, lon: 136.6000 },
      coordText: "36°37.0'N, 136°36.0'E",
      type: "港湾護岸・釣り施設",
      recentCatch: "春〜秋はアジ・キス・ハゼ・アオリイカ・クロダイ・シーバスが好調。冬期（11〜3月）は開放期間外となるエリアがあるためルール確認が必須です。",
      advice: [
        { title: "開放期間ルールの確認", body: "石川県金沢港湾事務所の公式案内により、大浜地区ふれあい広場の利用期間は4月〜10月です。冬期（11〜3月）は風浪の安全確保のため立入できません。" },
        { title: "開放シーズン（4〜10月）の攻略", body: "大野地区釣り護岸（全長655m）は手すり付きで足場が良く、ファミリーのサビキ・ちょい投げから、朝夕のシーバス・アオリイカまで多彩に楽しめます。" },
        { title: "荒天時の安全確保", body: "金沢港周辺も西風・高波・突風時は非常に危険です。転落防止柵（防護柵）の外側などの立入禁止区域には絶対に入らないでください。" }
      ],
      rules: [
        { level: "danger", title: "大浜地区ふれあい広場：4月〜10月のみ開放", text: "石川県金沢港湾事務所の公式情報により、冬期風浪の安全確保のため11月〜3月は立入禁止です。" },
        { level: "danger", title: "防護柵の外側は立入禁止", text: "転落防止柵（防護柵）の外側は大変危険なため立入禁止です。港湾作業エリア・立入禁止の防波堤へは絶対に入らないでください。" },
        { level: "warn", title: "ゴミ持ち帰り・施設保護", text: "釣り施設を傷つけない、ゴミや釣り糸を放置しないなど、みんなが気持ちよく使えるようマナーを守りましょう。事故防止のため各自で安全装備を。" }
      ],
      points: [
        { name: "大野地区釣り護岸（L=655m）", depth: "2〜6m目安", desc: "石川県整備の釣り専用護岸（からくり記念館〜お台場公園前）。足場良好でサビキのアジ・ちょい投げキス・カレイ・シーバスなど魚種豊富。冬期は安全確認を徹底。" },
        { name: "大浜地区ふれあい広場（L=300m）", depth: "3〜7m目安", desc: "開放期間4月〜10月（冬期立入禁止）。アジ・キス・ヒラメ・クロダイ・サゴシなどの実績がある人気ポイント。" }
      ],
      links: [
        { label: "石川県金沢港湾事務所｜釣り施設公式案内", url: "https://www.pref.ishikawa.lg.jp/kanazawakouwan/p05b.html" },
        { label: "気象庁｜潮位表 金沢(T1)", url: "https://www.data.jma.go.jp/kaiyou/db/tide/suisan/suisan.php?stn=T1" },
        { label: "海上保安庁｜第九管区 海の安全情報", url: "https://www6.kaiho.mlit.go.jp/09kanku/" },
        { label: "気象庁｜石川県の警報・注意報", url: "https://www.jma.go.jp/bosai/warning/#area_type=offices&area_code=170000" }
      ]
    }
  };

  const FISH_DATA = {
    shinbori: [
      { name: "サゴシ / サワラ", season: [3,4,5,9,10,11,12], peak: [4,5,10,11], tags: ["春","秋","冬"], method: "ライトショアジギング・ミノー", bestTime: "朝マズメ・夕マズメ", tide: "動き始め〜上げ潮", tackle: "9.6〜10ft ML〜M / PE1〜1.2号 / リーダー20〜25lb / ジグ20〜40g", tip: "歯が鋭くラインブレイクしやすい魚種。表層〜中層の高速ただ巻きやワンピッチジャークが効きます。太めのリーダーまたはショートワイヤーがあると安心。", badge: "定番青物" },
      { name: "ブリ系（コゾクラ・フクラギ・ガンド）", season: [5,6,9,10,11,12], peak: [10,11,12], tags: ["春","秋","冬"], method: "ライトショアジギング・ナブラ撃ち", bestTime: "朝マズメ・ベイト接岸時", tide: "上げ潮・潮目が効く時間", tackle: "9.6〜10ft M〜MH / PE1.2〜1.5号 / ジグ30〜40g", tip: "晩秋〜初冬も40cmクラスのフクラギ実績あり。鳥山やナブラが出たら表層早巻き、静かな時は底〜中層を丁寧にシャクるのが定番です。", badge: "人気" },
      { name: "シーバス（スズキ）", season: [1,2,3,4,5,6,7,8,9,10,11,12], peak: [4,5,10,11,12], tags: ["春","夏","秋","冬"], method: "ルアー（ミノー・シンペン・バイブ）", bestTime: "夕マズメ〜夜・荒れ後", tide: "下げ潮・河口払い出し時", tackle: "9ft前後 ML〜M / PE0.8〜1.2号 / リーダー16〜20lb", tip: "河口の流れと波がぶつかる払い出しや濁りの境目を丁寧に通すとバイトが集中します。冬はハタハタ・コノシロなど大型ベイトも意識。", badge: "通年" },
      { name: "クロダイ（チヌ）", season: [4,5,6,7,8,9,10,11], peak: [5,6,9,10], tags: ["春","夏","秋"], method: "フカセ・落とし込み・チニング", bestTime: "朝夕・少し波気のある日", tide: "上げ潮・濁り入り時", tackle: "磯竿1〜1.5号 または チニングロッドML", tip: "河口の流れと汽水環境が好条件。少し濁りが残る日やテトラ際、底の石周りを探ると反応が良くなります。" },
      { name: "マゴチ / ヒラメ（フラット）", season: [5,6,7,8,9,10,11], peak: [6,7,9,10], tags: ["夏","秋"], method: "サーフルアー（ワーム・ヘビーシンペン）", bestTime: "朝マズメ・日中", tide: "潮が動く時間帯", tackle: "9.6〜10ft M / PE1号 / ジグヘッド20〜30g", tip: "隣接サーフや河口脇のブレイク（かけ上がり）が狙い目。ボトム付近をリフト＆フォールやスローただ巻きで探ります。" },
      { name: "ハゼ / キス", season: [6,7,8,9,10,11], peak: [7,8,9,10], tags: ["夏","秋"], method: "ちょい投げ（砂イソメ・青イソメ）", bestTime: "日中〜夕方", tide: "上げ潮", tackle: "コンパクトロッド / 天秤オモリ5〜10号 / キス針7〜9号", tip: "家族でも楽しみやすいターゲット。河口内の砂地でハゼ、外のサーフ側でキスが狙えます。" }
    ],
    kanazawa: [
      { name: "アジ", season: [4,5,6,7,8,9,10,11], peak: [5,6,9,10], tags: ["春","夏","秋"], method: "サビキ釣り・アジング", bestTime: "朝マズメ・夕マズメ", tide: "潮が動く時間", tackle: "サビキ竿2.7〜3.6m / ピンクスキン4〜6号 / アジングは1〜2gジグ単", tip: "大野・大浜の定番人気魚種。開放期間（4〜10月）の朝夕は群れが入りやすく、底〜中層にタナを合わせると釣果が伸びます。", badge: "開放期定番" },
      { name: "シーバス（スズキ）", season: [3,4,5,6,7,8,9,10,11,12], peak: [4,5,9,10,11], tags: ["春","夏","秋","冬"], method: "ルアー（ミノー・バイブレーション・ワーム）", bestTime: "朝夕マズメ・夜", tide: "下げ潮・上げ潮の効き始め", tackle: "8.6〜9.6ft ML〜M / PE0.8〜1.2号", tip: "港内のベイト溜まりや明暗部、護岸際を丁寧にトレース。小場所ではプレッシャー対策にワームや小型シンペンも効果的です。" },
      { name: "シロギス", season: [5,6,7,8,9,10], peak: [6,7,8,9], tags: ["夏","秋"], method: "ちょい投げ・投げ釣り", bestTime: "朝〜日中", tide: "上げ潮", tackle: "投げ竿2.7〜3.9m / 天秤オモリ8〜15号 / ジャリメ・青イソメ", tip: "護岸から砂地へ軽くキャストし、ゆっくりサビいてアタリを待ちます。連掛けが楽しい夏〜秋の定番ターゲット。" },
      { name: "カレイ", season: [3,4,10,11,12], peak: [4,10,11], tags: ["春","秋","冬"], method: "投げ釣り（青イソメ房掛け）", bestTime: "朝〜昼過ぎ", tide: "上げ潮〜満潮前後", tackle: "投げ竿3.6〜4.2m / オモリ15〜25号 / カレイ針11〜13号", tip: "待ちの釣りで置き竿が基本。砂泥の駆け上がりを狙い、こまめに誘いを入れてアピールしましょう。※冬期閉鎖エリアに注意。" },
      { name: "アオリイカ", season: [4,5,6,9,10,11], peak: [5,9,10], tags: ["春","秋"], method: "エギング", bestTime: "朝夕マズメ", tide: "上げ潮・潮止まり前後", tackle: "エギングロッド8.3〜8.6ft / PE0.6〜0.8号 / 春3.5号・秋2.5〜3号", tip: "春は大型の親イカ、秋は数釣りの新子シーズン。シモリや藻場の近くをフォール中心に見せて抱かせます。" },
      { name: "クロダイ（チヌ）", season: [4,5,6,7,8,9,10,11], peak: [5,6,9,10], tags: ["春","夏","秋"], method: "フカセ釣り・前打ち・ヘチ", bestTime: "早朝・夕方・曇天", tide: "上げ潮", tackle: "磯竿1〜1.2号 または 落とし込み竿", tip: "護岸のキワやカキ瀬周りを丁寧に探るとヒット率アップ。警戒心が強いため静かにアプローチしましょう。" },
      { name: "カサゴ・メバル（根魚）", season: [1,2,3,4,5,10,11,12], peak: [11,12,1,2,3], tags: ["春","秋","冬"], method: "ライトゲーム（ジグ単・穴釣り）", bestTime: "夕マズメ〜夜", tide: "潮止まり前後もOK", tackle: "ライトロッド7ft前後 / PE0.3〜0.4号 / 1〜3gジグヘッド＋ワーム", tip: "水温が低い時期でも港内の足元や敷石周りで反応が出やすいターゲット。冬期は開放ルールと強風・高波に十分注意を。" },
      { name: "ハゼ", season: [7,8,9,10,11], peak: [8,9,10], tags: ["夏","秋"], method: "ちょい投げ・ウキ釣り", bestTime: "日中", tide: "上げ潮", tackle: "コンパクトロッド / ナス型オモリ3〜5号 / 青イソメ", tip: "秋口は良型が混じり初心者や子どもにも大人気。護岸からすぐの砂地で十分に狙えます。" }
    ]
  };

  const CHECKLIST_TEMPLATES = {
    common: {
      label: "安全・冬装備",
      items: [
        "ライフジャケット（膨張式/固型）",
        "滑りにくい靴・スパイク/長靴",
        "防寒ジャケット・インナー",
        "フィッシンググローブ（指先開閉）",
        "ニット帽・ネックウォーマー・カイロ",
        "レインウェア（日本海の急変対策）",
        "ヘッドライト（予備電池）",
        "プライヤー・フィッシュグリップ・ハサミ",
        "ゴミ袋・タオル（持ち帰り徹底）",
        "スマホ防水ケース・モバイルバッテリー"
      ]
    },
    shinbori: {
      label: "新堀川（青物/シーバス）",
      items: [
        "ロッド 9.6〜10ft（ML〜MH）",
        "リール 3000〜4000番（PE1〜1.5号）",
        "ショックリーダー（20〜25lb）",
        "メタルジグ 20〜40g（ブルピン/シルバー等）",
        "ミノー・シンペン・バイブレーション",
        "スナップ・アシストフック予備",
        "タモ網（5m以上）",
        "クーラーボックス・保冷剤・〆ナイフ"
      ]
    },
    kanazawa: {
      label: "金沢港（サビキ/ちょい投げ）",
      items: [
        "万能竿 / サビキ竿 / 投げ竿",
        "サビキ仕掛け（4〜6号）＆ドンブリカゴ",
        "アミエビ（チューブタイプが便利）",
        "ちょい投げ天秤・オモリ・キス針",
        "エサ（青イソメ等）＆エサバサミ",
        "水汲みバケツ（ロープ付き）",
        "折りたたみチェア・竿立て",
        "クーラーボックス・ジップ袋"
      ]
    }
  };

  // =========================================================================
  // Helpers (JST date, Moon phase, Tide names, Sunrise/Sunset)
  // =========================================================================
  function getNowJST() {
    const now = new Date();
    const jstMs = now.getTime() + (now.getTimezoneOffset() * 60000) + (9 * 3600000);
    return new Date(jstMs);
  }

  function toDateStr(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function getTodayJSTStr() {
    return toDateStr(getNowJST());
  }

  function getCurrentHourJST() {
    const j = getNowJST();
    return j.getHours() + j.getMinutes() / 60;
  }

  function normalizeDigits(str) {
    return String(str || "").replace(/[０-９．]/g, ch =>
      ch === "．" ? "." : String.fromCharCode(ch.charCodeAt(0) - 0xFEE0)
    );
  }

  function extractMaxWave(waveText) {
    const norm = normalizeDigits(waveText);
    const nums = norm.match(/\d+(\.\d+)?/g);
    if (!nums) return null;
    return Math.max(...nums.map(Number));
  }

  function getMoonInfo(dateStr) {
    if (TIDE_META_OVERRIDES[dateStr]) return TIDE_META_OVERRIDES[dateStr];
    const [y, m, d] = dateStr.split("-").map(Number);
    const targetMs = Date.UTC(y, m - 1, d, 3, 0, 0); // 12:00 JST
    // Reference new moon: 2027-01-08 05:24 JST = 2027-01-07 20:24 UTC (approx)
    const refNewMoonMs = Date.UTC(2027, 0, 7, 20, 24, 0);
    const synodic = 29.530588853;
    let age = ((targetMs - refNewMoonMs) / 86400000) % synodic;
    if (age < 0) age += synodic;

    let phase = `月齢 ${age.toFixed(1)}`;
    if (age < 0.7 || age > synodic - 0.7) phase = "新月（朔）";
    else if (Math.abs(age - 7.4) < 0.6) phase = "上弦の月";
    else if (Math.abs(age - 14.8) < 0.7) phase = "満月（望）";
    else if (Math.abs(age - 22.1) < 0.6) phase = "下弦の月";

    // Traditional Japanese tide cycle (Kyu-reki day approximation)
    const lunarDay = Math.floor(age) + 1;
    let tide = "中潮";
    if ([1, 2, 14, 15, 16, 17, 29, 30].includes(lunarDay)) tide = "大潮";
    else if ([3, 4, 5, 6, 12, 13, 18, 19, 20, 21, 27, 28].includes(lunarDay)) tide = "中潮";
    else if ([7, 8, 9, 22, 23, 24].includes(lunarDay)) tide = "小潮";
    else if ([10, 25].includes(lunarDay)) tide = "長潮";
    else if ([11, 26].includes(lunarDay)) tide = "若潮";

    return { phase, tide };
  }

  function calcSunTimes(dateStr, lat, lon) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const start = new Date(Date.UTC(y, 0, 1));
    const curr = new Date(Date.UTC(y, m - 1, d));
    const dayOfYear = Math.floor((curr - start) / 86400000) + 1;
    const rad = Math.PI / 180;
    const deg = 180 / Math.PI;
    const tz = 9;

    function solve(isSunrise) {
      const lngHour = lon / 15;
      const t = dayOfYear + (((isSunrise ? 6 : 18) - lngHour) / 24);
      const M = (0.9856 * t) - 3.289;
      let L = M + (1.916 * Math.sin(M * rad)) + (0.020 * Math.sin(2 * M * rad)) + 282.634;
      L = (L + 360) % 360;
      let RA = deg * Math.atan(0.91764 * Math.tan(L * rad));
      RA = (RA + 360) % 360;
      const Lquad = Math.floor(L / 90) * 90;
      const RAquad = Math.floor(RA / 90) * 90;
      RA = (RA + (Lquad - RAquad)) / 15;
      const sinDec = 0.39782 * Math.sin(L * rad);
      const cosDec = Math.cos(Math.asin(sinDec));
      const cosH = (Math.cos(90.833 * rad) - (sinDec * Math.sin(lat * rad))) / (cosDec * Math.cos(lat * rad));
      let H = isSunrise ? (360 - deg * Math.acos(cosH)) : (deg * Math.acos(cosH));
      H /= 15;
      const T = H + RA - (0.06571 * t) - 6.622;
      let UT = (T - lngHour) % 24;
      if (UT < 0) UT += 24;
      let local = (UT + tz) % 24;
      if (local < 0) local += 24;
      return local;
    }
    return { sunrise: solve(true), sunset: solve(false) };
  }

  function fmtHour(h) {
    let total = Math.round(h * 60);
    total = ((total % 1440) + 1440) % 1440;
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  }

  function fmtDateJP(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const w = ["日","月","火","水","木","金","土"][dt.getDay()];
    return `${m}/${d}(${w})`;
  }

  function weatherInfo(code) {
    const c = String(code);
    if (c === "100") return { icon: "☀️", label: "晴", score: "◎" };
    if (["101","102","110","111"].includes(c)) return { icon: "🌤️", label: "晴時々曇", score: "○" };
    if (["200","201","202","203"].includes(c)) return { icon: "☁️", label: "曇", score: "○" };
    if (["204","205","206","207"].includes(c)) return { icon: "🌨️", label: "曇時々雪/雨", score: "△" };
    if (c === "270") return { icon: "❄️", label: "曇一時雪", score: "△" };
    if (["300","301","302","303"].includes(c)) return { icon: "🌧️", label: "雨", score: "△" };
    if (c === "406") return { icon: "🌨️", label: "雪（荒天）", score: "×" };
    if (c.startsWith("4")) return { icon: "❄️", label: "雪", score: "×" };
    if (c.startsWith("3")) return { icon: "🌧️", label: "雨", score: "△" };
    return { icon: "☁️", label: "曇/変化", score: "△" };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]));
  }

  function parseJmaTideText(txt) {
    const parsed = {};
    const lines = txt.split(/\r?\n/);
    for (const l of lines) {
      if (l.length < 136) continue;
      const hourly = [];
      let valid = true;
      for (let i = 0; i < 24; i++) {
        const v = parseInt(l.slice(i * 3, (i + 1) * 3), 10);
        if (Number.isNaN(v)) { valid = false; break; }
        hourly.push(v);
      }
      if (!valid) continue;
      const yy = parseInt(l.slice(72, 74), 10);
      const mm = parseInt(l.slice(74, 76), 10);
      const dd = parseInt(l.slice(76, 78), 10);
      if ([yy, mm, dd].some(Number.isNaN)) continue;
      const key = `${2000 + yy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
      const highs = [];
      const lows = [];
      for (let i = 0; i < 4; i++) {
        const hs = l.slice(80 + i * 7, 87 + i * 7);
        if (hs.length === 7 && hs.slice(0, 4).trim() !== "9999") {
          const hh = hs.slice(0, 2).trim().padStart(2, "0");
          const mn = hs.slice(2, 4).trim().padStart(2, "0");
          const cm = parseInt(hs.slice(4, 7), 10);
          if (!Number.isNaN(cm)) highs.push({ time: `${hh}:${mn}`, cm });
        }
        const ls = l.slice(108 + i * 7, 115 + i * 7);
        if (ls.length === 7 && ls.slice(0, 4).trim() !== "9999") {
          const hh = ls.slice(0, 2).trim().padStart(2, "0");
          const mn = ls.slice(2, 4).trim().padStart(2, "0");
          const cm = parseInt(ls.slice(4, 7), 10);
          if (!Number.isNaN(cm)) lows.push({ time: `${hh}:${mn}`, cm });
        }
      }
      parsed[key] = { hourly, highs, lows };
    }
    return parsed;
  }

  // =========================================================================
  // App State
  // =========================================================================
  const todayStr = getTodayJSTStr();
  let dateList = Object.keys(TIDE_DATA).sort();
  const initialDate = TIDE_DATA[todayStr] ? todayStr : dateList[0];

  const state = {
    spot: "shinbori",
    tab: "tide",
    date: initialDate,
    scrubHour: initialDate === todayStr ? Math.min(23.5, Math.max(0, getCurrentHourJST())) : 6.5,
    seasonFilter: "all",
    checklistCat: "common",
    logs: [],
    checked: {},
    theme: "auto"
  };

  try {
    const savedSpot = localStorage.getItem("kaga_kanazawa_spot_v1");
    if (savedSpot === "shinbori" || savedSpot === "kanazawa") state.spot = savedSpot;
    const savedLogs = localStorage.getItem("kaga_kanazawa_fishing_logs_v1");
    if (savedLogs) state.logs = JSON.parse(savedLogs);
    const savedChk = localStorage.getItem("kaga_kanazawa_fishing_chk_v1");
    if (savedChk) state.checked = JSON.parse(savedChk);
    const savedTheme = localStorage.getItem("kaga_kanazawa_theme_v1");
    if (savedTheme === "light" || savedTheme === "dark") {
      state.theme = savedTheme;
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
  } catch (e) {}

  function getActiveMonth() {
    const m = parseInt(state.date.split("-")[1], 10);
    return Number.isNaN(m) ? 12 : m;
  }

  function getTideAtHour(dateStr, hourFloat) {
    const row = TIDE_DATA[dateStr];
    if (!row) return { cm: 0, status: "—" };
    const arr = row.hourly;
    const h = Math.max(0, Math.min(23.99, hourFloat));
    const i0 = Math.floor(h);
    const frac = h - i0;
    const i1 = Math.min(23, i0 + 1);
    let v1 = arr[i1];
    if (i0 === 23) {
      const idx = dateList.indexOf(dateStr);
      if (idx >= 0 && idx < dateList.length - 1) {
        v1 = TIDE_DATA[dateList[idx + 1]].hourly[0];
      }
    }
    const val = arr[i0] + (v1 - arr[i0]) * frac;
    const prev = arr[Math.max(0, i0 - 1)];
    const slope = v1 - prev;
    let status = "潮止まり";
    if (slope > 1.2) status = "上げ潮";
    else if (slope < -1.2) status = "下げ潮";
    return { cm: val, status };
  }

  // =========================================================================
  // Theme Toggle
  // =========================================================================
  function toggleTheme() {
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const currDark = state.theme === "dark" || (state.theme === "auto" && prefersDark);
    state.theme = currDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", state.theme);
    try { localStorage.setItem("kaga_kanazawa_theme_v1", state.theme); } catch (e) {}
    if (state.tab === "tide") {
      const spot = SPOTS[state.spot];
      drawTideSvg(calcSunTimes(state.date, spot.coords.lat, spot.coords.lon));
    }
  }

  // =========================================================================
  // Rendering
  // =========================================================================
  function setSpot(spotId) {
    state.spot = spotId;
    state.seasonFilter = "all";
    try { localStorage.setItem("kaga_kanazawa_spot_v1", spotId); } catch (e) {}
    renderAll();
  }

  function setTab(tabId) {
    state.tab = tabId;
    renderHeaderControls();
    if (tabId === "tide") {
      const spot = SPOTS[state.spot];
      drawTideSvg(calcSunTimes(state.date, spot.coords.lat, spot.coords.lon));
    }
  }

  function selectDate(d) {
    if (!TIDE_DATA[d]) return;
    state.date = d;
    state.scrubHour = d === getTodayJSTStr() ? Math.min(23.5, Math.max(0, getCurrentHourJST())) : 6.5;
    renderAlerts();
    renderTideSection();
    renderFishSection();
  }

  function shiftDate(delta) {
    const idx = dateList.indexOf(state.date);
    const next = idx + delta;
    if (next >= 0 && next < dateList.length) selectDate(dateList[next]);
  }

  function renderHeaderControls() {
    const sBtn = document.getElementById("spotBtnShinbori");
    const kBtn = document.getElementById("spotBtnKanazawa");
    sBtn.classList.toggle("active", state.spot === "shinbori");
    sBtn.setAttribute("aria-selected", String(state.spot === "shinbori"));
    kBtn.classList.toggle("active", state.spot === "kanazawa");
    kBtn.setAttribute("aria-selected", String(state.spot === "kanazawa"));

    document.querySelectorAll(".nav-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === state.tab);
    });

    ["tide", "fish", "guide", "log"].forEach(t => {
      document.getElementById(`panel-${t}`).classList.toggle("hidden", state.tab !== t);
    });

    document.getElementById("dataBadgeText").textContent = LIVE_STATE.sourceLabel;
    document.getElementById("statusDot").classList.toggle("busy", LIVE_STATE.busy);
  }

  function renderAlerts() {
    const items = [];
    const cls = LIVE_STATE.alertLevel === "danger" ? "danger" : LIVE_STATE.alertLevel === "warning" ? "warning" : "ok";
    const tag = LIVE_STATE.alertLevel === "danger" ? "⚠ 荒天警戒" : LIVE_STATE.alertLevel === "warning" ? "! 注意" : "✓ 気象目安";
    items.push(`
      <div class="alert-box ${cls}">
        <span class="alert-tag">${tag}</span>
        <div><strong>${escapeHtml(LIVE_STATE.alertTitle)}</strong> <span class="alert-muted">— ${escapeHtml(LIVE_STATE.alertBody)}</span></div>
      </div>
    `);

    if (state.spot === "kanazawa") {
      const m = getActiveMonth();
      const closed = m >= 11 || m <= 3;
      if (closed) {
        items.push(`
          <div class="alert-box warning">
            <span class="alert-tag">! 施設ルール</span>
            <div><strong>大浜地区ふれあい広場は冬期閉鎖中（開放期間：4月〜10月）</strong> <span class="alert-muted">— 11月〜3月は風浪の安全確保のため立入禁止。防護柵の外側も立入禁止です（石川県金沢港湾事務所）。</span></div>
          </div>
        `);
      } else {
        items.push(`
          <div class="alert-box ok">
            <span class="alert-tag">✓ 開放期間</span>
            <div><strong>金沢港の釣り施設 開放期間中（4月〜10月）</strong> <span class="alert-muted">— ただし防護柵（転落防止柵）の外側は通年立入禁止です。</span></div>
          </div>
        `);
      }
    }
    document.getElementById("alertBanner").innerHTML = items.join("");
  }

  function renderKpis() {
    const o = LIVE_STATE.obs[state.spot];
    const dirName = WIND_DIRS[o.windDirCode] || "不明";
    const deg = WIND_DEG[o.windDirCode] || 0;
    const tideNow = getTideAtHour(state.date, state.scrubHour);
    const t0 = LIVE_STATE.threeDay[0] || { wave: "—" };
    const t1 = LIVE_STATE.threeDay[1] || { wave: "—" };
    const t1WaveNum = extractMaxWave(t1.wave);
    const waveDanger = t1WaveNum !== null && t1WaveNum >= 3;

    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">気温 / 湿度（${escapeHtml(o.station)}）</div>
        <div class="kpi-value-row"><span class="kpi-value num">${o.temp.toFixed(1)}<span class="kpi-unit">℃</span></span></div>
        <div class="kpi-sub num">湿度 ${o.humidity}% ・ 24h降水 ${o.precip24.toFixed(1)}mm</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">風速 / 風向</div>
        <div class="kpi-value-row">
          <span class="kpi-value num">${o.wind.toFixed(1)}<span class="kpi-unit">m/s</span></span>
          <span class="wind-compass" title="${dirName}からの風（矢印は風が吹いていく向き）">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="transform: rotate(${(deg + 180) % 360}deg)">
              <path d="M12 19V5M12 5l-5 5M12 5l5 5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
        </div>
        <div class="kpi-sub">${dirName}の風（矢印は風下）</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">波高予報（加賀沿岸）</div>
        <div class="kpi-value-row"><span class="kpi-value compact num">${escapeHtml(t0.wave)}</span></div>
        <div class="kpi-sub num ${waveDanger ? "danger" : ""}">明日: ${escapeHtml(t1.wave)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">海面気圧 / 予測潮位</div>
        <div class="kpi-value-row"><span class="kpi-value num">${o.pressure.toFixed(1)}<span class="kpi-unit">hPa</span></span></div>
        <div class="kpi-sub num">${tideNow.cm.toFixed(0)}cm（${tideNow.status}）</div>
      </div>
    `;
  }

  function renderTideSection() {
    const sel = document.getElementById("dateSelect");
    const currentVal = state.date;
    sel.innerHTML = dateList.map(d => {
      const m = getMoonInfo(d);
      return `<option value="${d}">${fmtDateJP(d)} ${m.tide}</option>`;
    }).join("");
    sel.value = currentVal;

    const idx = dateList.indexOf(state.date);
    document.getElementById("prevDayBtn").disabled = idx <= 0;
    document.getElementById("nextDayBtn").disabled = idx >= dateList.length - 1;

    const meta = getMoonInfo(state.date);
    const spot = SPOTS[state.spot];
    const sun = calcSunTimes(state.date, spot.coords.lat, spot.coords.lon);

    document.getElementById("tideTypeBadge").textContent = `${meta.tide}・${meta.phase}`;
    document.getElementById("tideMetaLine").textContent = `${spot.name}（${spot.coordText}）｜日の出 ${fmtHour(sun.sunrise)} ・ 日の入り ${fmtHour(sun.sunset)}`;

    const td = TIDE_DATA[state.date];
    const hRows = td.highs.length
      ? td.highs.map(h => `<div class="hl-item"><span class="high">満潮</span><span>${h.time} <strong>${h.cm}cm</strong></span></div>`).join("")
      : `<div class="hl-item"><span class="low">満潮なし</span></div>`;
    const lRows = td.lows.length
      ? td.lows.map(l => `<div class="hl-item"><span class="low">干潮</span><span>${l.time} <strong>${l.cm}cm</strong></span></div>`).join("")
      : `<div class="hl-item"><span class="low">干潮なし</span></div>`;
    document.getElementById("highLowList").innerHTML = `<div class="hl-col">${hRows}</div><div class="hl-col">${lRows}</div>`;

    document.getElementById("mazumeList").innerHTML = `
      <div class="mazume-item">
        <div class="mazume-label">朝マズメ</div>
        <div class="mazume-time">${fmtHour(sun.sunrise - 0.75)} – ${fmtHour(sun.sunrise + 0.75)}</div>
      </div>
      <div class="mazume-item">
        <div class="mazume-label">夕マズメ</div>
        <div class="mazume-time">${fmtHour(sun.sunset - 0.75)} – ${fmtHour(sun.sunset + 0.75)}</div>
      </div>
    `;

    drawTideSvg(sun);
    updateScrubUI();
  }

  function drawTideSvg(sun) {
    const svg = document.getElementById("tideSvg");
    const td = TIDE_DATA[state.date];
    if (!svg || !td) return;

    const W = 720, H = 264;
    const padL = 42, padR = 18, padT = 28, padB = 34;
    const cW = W - padL - padR;
    const cH = H - padT - padB;

    const pts = [...td.hourly];
    const nextIdx = dateList.indexOf(state.date) + 1;
    pts.push(nextIdx < dateList.length ? TIDE_DATA[dateList[nextIdx]].hourly[0] : td.hourly[23]);

    const dataMin = Math.min(...pts);
    const dataMax = Math.max(...pts);
    const minY = Math.min(-8, Math.floor((dataMin - 4) / 5) * 5);
    const maxY = Math.max(32, Math.ceil((dataMax + 5) / 5) * 5);

    const xOf = h => padL + (h / 24) * cW;
    const yOf = v => padT + (1 - (v - minY) / (maxY - minY)) * cH;

    let lineD = `M ${xOf(0).toFixed(1)} ${yOf(pts[0]).toFixed(1)}`;
    for (let i = 0; i < 24; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(24, i + 2)];
      const cp1x = xOf(i + 1 / 3);
      const cp1y = yOf(p1 + (p2 - p0) / 6);
      const cp2x = xOf(i + 2 / 3);
      const cp2y = yOf(p2 - (p3 - p1) / 6);
      lineD += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${xOf(i + 1).toFixed(1)} ${yOf(p2).toFixed(1)}`;
    }
    const areaD = `${lineD} L ${xOf(24).toFixed(1)} ${yOf(minY).toFixed(1)} L ${xOf(0).toFixed(1)} ${yOf(minY).toFixed(1)} Z`;

    const yTicks = [];
    for (let v = Math.ceil(minY / 10) * 10; v <= maxY; v += 10) yTicks.push(v);
    const yGrid = yTicks.map(v => `
      <line x1="${padL}" y1="${yOf(v).toFixed(1)}" x2="${W - padR}" y2="${yOf(v).toFixed(1)}" stroke="var(--border)" stroke-width="1" ${v === 0 ? 'stroke-dasharray="4 3"' : 'opacity="0.65"'} />
      <text x="${padL - 8}" y="${(yOf(v) + 4).toFixed(1)}" text-anchor="end" font-size="12" fill="var(--text-muted)">${v}</text>
    `).join("");

    const xTicks = [0, 3, 6, 9, 12, 15, 18, 21, 24];
    const xGrid = xTicks.map(h => `
      <line x1="${xOf(h).toFixed(1)}" y1="${padT}" x2="${xOf(h).toFixed(1)}" y2="${H - padB}" stroke="var(--border)" stroke-width="1" opacity="0.38" />
      <text x="${xOf(h).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="12" fill="var(--text-muted)">${h}時</text>
    `).join("");

    const amX1 = xOf(Math.max(0, sun.sunrise - 0.75));
    const amX2 = xOf(Math.min(24, sun.sunrise + 0.75));
    const pmX1 = xOf(Math.max(0, sun.sunset - 0.75));
    const pmX2 = xOf(Math.min(24, sun.sunset + 0.75));

    const mazumeBands = `
      <rect x="${amX1.toFixed(1)}" y="${padT}" width="${(amX2 - amX1).toFixed(1)}" height="${cH}" fill="var(--warning)" opacity="0.16" />
      <rect x="${pmX1.toFixed(1)}" y="${padT}" width="${(pmX2 - pmX1).toFixed(1)}" height="${cH}" fill="var(--warning)" opacity="0.16" />
      <text x="${((amX1 + amX2) / 2).toFixed(1)}" y="${padT - 8}" text-anchor="middle" font-size="12" fill="var(--warning)" font-weight="700">朝マズメ</text>
      <text x="${((pmX1 + pmX2) / 2).toFixed(1)}" y="${padT - 8}" text-anchor="middle" font-size="12" fill="var(--warning)" font-weight="700">夕マズメ</text>
    `;

    const toH = str => { const [hh, mm] = str.split(":").map(Number); return hh + mm / 60; };
    const highMarks = td.highs.map(h => {
      const hx = xOf(toH(h.time)), hy = yOf(h.cm);
      return `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="4.5" fill="var(--link)" stroke="var(--surface)" stroke-width="2" />
        <text x="${hx.toFixed(1)}" y="${Math.max(padT + 14, hy - 10).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--link)">${h.cm}</text>`;
    }).join("");
    const lowMarks = td.lows.map(l => {
      const lx = xOf(toH(l.time)), ly = yOf(l.cm);
      return `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4" fill="var(--surface)" stroke="var(--text-muted)" stroke-width="2" />
        <text x="${lx.toFixed(1)}" y="${Math.min(H - padB - 4, ly + 17).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text-muted)">${l.cm}</text>`;
    }).join("");

    const curX = xOf(state.scrubHour);
    const curTide = getTideAtHour(state.date, state.scrubHour);
    const curY = yOf(curTide.cm);

    svg.innerHTML = `
      <defs>
        <linearGradient id="tideGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--chart-1)" stop-opacity="0.34" />
          <stop offset="100%" stop-color="var(--chart-1)" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      ${yGrid}
      ${xGrid}
      ${mazumeBands}
      <path d="${areaD}" fill="url(#tideGrad)" />
      <path d="${lineD}" fill="none" stroke="var(--chart-1)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      ${highMarks}
      ${lowMarks}
      <g>
        <line id="scrubLine" x1="${curX.toFixed(1)}" y1="${padT}" x2="${curX.toFixed(1)}" y2="${H - padB}" stroke="var(--text)" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.8" />
        <circle id="scrubDot" cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="6" fill="var(--primary)" stroke="var(--surface)" stroke-width="2" />
      </g>
    `;

    const handlePoint = clientX => {
      const rect = svg.getBoundingClientRect();
      const svgX = ((clientX - rect.left) / rect.width) * W;
      const h = Math.max(0, Math.min(23.95, ((svgX - padL) / cW) * 24));
      state.scrubHour = h;
      const t = getTideAtHour(state.date, h);
      const line = document.getElementById("scrubLine");
      const dot = document.getElementById("scrubDot");
      if (line && dot) {
        const cx = xOf(h).toFixed(1);
        line.setAttribute("x1", cx);
        line.setAttribute("x2", cx);
        dot.setAttribute("cx", cx);
        dot.setAttribute("cy", yOf(t.cm).toFixed(1));
      }
      updateScrubUI();
    };

    svg.onpointerdown = e => { svg.setPointerCapture(e.pointerId); handlePoint(e.clientX); };
    svg.onpointermove = e => { if (e.buttons === 1 || e.pointerType === "mouse") handlePoint(e.clientX); };
  }

  function updateScrubUI() {
    const t = getTideAtHour(state.date, state.scrubHour);
    document.getElementById("scrubTime").textContent = fmtHour(state.scrubHour);
    document.getElementById("scrubLevel").textContent = `${t.cm.toFixed(1)} cm`;
    const st = document.getElementById("scrubState");
    st.textContent = t.status;
    st.className = "chip " + (t.status === "上げ潮" ? "rising" : t.status === "下げ潮" ? "falling" : "slack");
  }

  function renderForecast() {
    document.getElementById("forecastPublished").textContent = LIVE_STATE.published;
    document.getElementById("threeDayCards").innerHTML = LIVE_STATE.threeDay.map(d => {
      const w = weatherInfo(d.weatherCode);
      const color = d.level === "danger" ? "var(--error)" : d.level === "caution" ? "var(--warning)" : "var(--success)";
      const lvlText = d.level === "danger" ? "危険・中止推奨" : d.level === "caution" ? "注意して判断" : "良好";
      return `
        <div class="day-card">
          <div class="day-card-top">
            <strong>${escapeHtml(d.label)}</strong>
            <span style="color:${color};font-weight:800">${lvlText}</span>
          </div>
          <div class="day-weather-row">
            <span class="day-icon">${w.icon}</span>
            <span>${escapeHtml(d.weather)}</span>
          </div>
          <div class="day-meta num">
            <div>波: <strong>${escapeHtml(d.wave || "—")}</strong></div>
            <div>風: ${escapeHtml(d.wind || "—")}</div>
            <div>降水 ${escapeHtml(d.pop)} ・ 気温 ${escapeHtml(d.temp)}</div>
          </div>
        </div>
      `;
    }).join("");

    document.getElementById("weeklyTableBody").innerHTML = LIVE_STATE.weekly.map(w => {
      const info = weatherInfo(w.code);
      const scoreColor = info.score === "×" ? "var(--error)" : info.score === "△" ? "var(--warning)" : "var(--success)";
      return `
        <tr>
          <td><strong>${fmtDateJP(w.date)}</strong></td>
          <td>${info.icon} ${info.label}</td>
          <td class="right" style="color:var(--text-muted)">${w.pop ? `${w.pop}%` : "—"}</td>
          <td class="right">${w.min || "—"}℃ / ${w.max || "—"}℃</td>
          <td class="right" style="color:${scoreColor};font-weight:800">${info.score}</td>
        </tr>
      `;
    }).join("");

    const spot = SPOTS[state.spot];
    document.getElementById("spotAdviceBox").innerHTML = `
      <div class="advice-item">
        <strong>シーズン釣果の傾向</strong>
        <p>${spot.recentCatch}</p>
      </div>
      ${spot.advice.map(a => `
        <div class="advice-item">
          <strong>${a.title}</strong>
          <p>${a.body}</p>
        </div>
      `).join("")}
    `;
  }

  function renderFishSection() {
    const spot = SPOTS[state.spot];
    const activeMonth = getActiveMonth();
    document.getElementById("fishSectionTitle").textContent = `${spot.name}で釣れる魚・シーズンガイド`;
    document.getElementById("fishSectionHint").textContent = `カードをタップすると仕掛け・狙い目・コツが開きます（強調月：${activeMonth}月）`;

    const filters = [
      { id: "all", label: "すべて" },
      { id: "now", label: `${activeMonth}月の旬◎` },
      { id: "春", label: "春" },
      { id: "夏", label: "夏" },
      { id: "秋", label: "秋" },
      { id: "冬", label: "冬" }
    ];
    document.getElementById("seasonFilters").innerHTML = filters.map(f =>
      `<button type="button" class="filter-btn ${state.seasonFilter === f.id ? "active" : ""}" data-filter="${f.id}">${f.label}</button>`
    ).join("");
    document.querySelectorAll("#seasonFilters .filter-btn").forEach(btn => {
      btn.onclick = () => { state.seasonFilter = btn.dataset.filter; renderFishSection(); };
    });

    const list = FISH_DATA[state.spot].filter(f => {
      if (state.seasonFilter === "all") return true;
      if (state.seasonFilter === "now") return f.season.includes(activeMonth);
      return f.tags.includes(state.seasonFilter);
    });

    const months = [1,2,3,4,5,6,7,8,9,10,11,12];
    document.getElementById("fishGrid").innerHTML = list.map(f => {
      const originalIdx = FISH_DATA[state.spot].indexOf(f);
      const bars = months.map(m => {
        const isPeak = f.peak.includes(m);
        const isOn = f.season.includes(m);
        const isNow = m === activeMonth;
        const bg = isPeak ? "var(--chart-1)" : isOn ? "var(--chart-2)" : "var(--border)";
        const op = isOn ? (isPeak ? 1 : 0.58) : 0.25;
        return `
          <div class="month-col" title="${m}月">
            <div class="month-pill ${isNow ? "now" : ""}" style="background:${bg};opacity:${op}"></div>
            <span class="month-lbl num ${isNow ? "now" : ""}">${[1,4,7,10,12].includes(m) ? m : ""}</span>
          </div>
        `;
      }).join("");

      return `
        <button type="button" class="fish-card" data-idx="${originalIdx}">
          <div class="fish-card-head">
            <div>
              <h3>${f.name}</h3>
              <p class="fish-card-method">${f.method}</p>
            </div>
            <div class="fish-badges">
              ${f.badge ? `<span class="chip ok">${f.badge}</span>` : ""}
              <span class="chip">詳細 →</span>
            </div>
          </div>
          <div class="month-bar">${bars}</div>
          <div class="fish-card-foot">
            <span>狙い時: <strong>${f.bestTime}</strong></span>
            <span>${f.tide}</span>
          </div>
        </button>
      `;
    }).join("") || `<div class="log-empty">該当する魚種がありません。</div>`;

    document.querySelectorAll("#fishGrid .fish-card").forEach(btn => {
      btn.onclick = () => openFishModal(Number(btn.dataset.idx));
    });
  }

  function openFishModal(idx) {
    const f = FISH_DATA[state.spot][idx];
    if (!f) return;
    document.getElementById("modalBadge").textContent = `${SPOTS[state.spot].name}｜${f.method}`;
    document.getElementById("modalTitle").textContent = f.name;
    document.getElementById("modalBody").innerHTML = `
      <div class="modal-kv-grid">
        <div class="sub-box"><div class="sub-box-title">ベスト時間帯</div><strong>${f.bestTime}</strong></div>
        <div class="sub-box"><div class="sub-box-title">狙い目の潮回り</div><strong>${f.tide}</strong></div>
      </div>
      <div class="sub-box">
        <div class="sub-box-title">タックル・仕掛け目安</div>
        <div>${f.tackle}</div>
      </div>
      <div class="sub-box">
        <div class="sub-box-title">現地でのコツ・注意点</div>
        <div>${f.tip}</div>
      </div>
      <div class="form-actions">
        <button type="button" class="primary-btn" id="prefillBtn">この魚の釣果をログに記録</button>
      </div>
    `;
    document.getElementById("prefillBtn").onclick = () => {
      closeFishModal();
      setTab("log");
      document.getElementById("logSpot").value = state.spot === "shinbori" ? "新堀川河口" : "金沢港エリア";
      document.getElementById("logFish").value = f.name.split("（")[0];
      document.getElementById("logFish").focus();
    };
    document.getElementById("fishModal").classList.remove("hidden");
  }

  function closeFishModal() {
    document.getElementById("fishModal").classList.add("hidden");
  }

  function renderGuideSection() {
    const spot = SPOTS[state.spot];
    const otherId = state.spot === "shinbori" ? "kanazawa" : "shinbori";
    const other = SPOTS[otherId];

    document.getElementById("guideContent").innerHTML = `
      <article class="card">
        <div class="card-head">
          <div>
            <h2>${spot.name}</h2>
            <p class="meta-line">${spot.area} ・ ${spot.type} ・ ${spot.coordText}</p>
          </div>
          <button type="button" class="secondary-btn" onclick="setSpot('${otherId}')">${other.name}を見る →</button>
        </div>
        <div class="point-grid">
          ${spot.points.map(p => `
            <div class="point-card">
              <div class="point-head">
                <strong>${p.name}</strong>
                <span class="chip">${p.depth}</span>
              </div>
              <p>${p.desc}</p>
            </div>
          `).join("")}
        </div>
      </article>

      <div class="guide-two-col">
        <article class="card">
          <div class="card-head tight"><h2>ルール・安全チェック事項</h2></div>
          <div class="advice-stack">
            ${spot.rules.map(r => {
              const color = r.level === "danger" ? "var(--error)" : r.level === "warn" ? "var(--warning)" : "var(--link)";
              return `<div class="rule-item"><strong style="color:${color}">${r.title}</strong><p>${r.text}</p></div>`;
            }).join("")}
          </div>
        </article>

        <article class="card">
          <div class="card-head tight">
            <h2>公式情報・リアルタイム確認リンク</h2>
            <p class="meta-line">出撃前の警報・立入制限・最新釣果はこちらもご確認ください。</p>
          </div>
          <div class="link-list">
            ${spot.links.map(l => `
              <a class="ext-link" href="${l.url}" target="_blank" rel="noopener noreferrer">
                <span>${l.label}</span>
                <span aria-hidden="true">↗</span>
              </a>
            `).join("")}
          </div>
        </article>
      </div>
    `;
  }

  function renderLogSection() {
    const dateInput = document.getElementById("logDate");
    if (!dateInput.value) dateInput.value = getTodayJSTStr();

    const totalCount = state.logs.reduce((s, l) => s + (Number(l.count) || 1), 0);
    const maxSize = state.logs.reduce((m, l) => Math.max(m, Number(l.size) || 0), 0);
    document.getElementById("logStats").innerHTML = `
      <span class="stat-pill">記録 <strong>${state.logs.length}件</strong></span>
      <span class="stat-pill">合計 <strong>${totalCount}匹</strong></span>
      ${maxSize > 0 ? `<span class="stat-pill">最大 <strong>${maxSize}cm</strong></span>` : ""}
    `;

    const listEl = document.getElementById("logList");
    if (state.logs.length === 0) {
      listEl.innerHTML = `<div class="log-empty">まだ釣果ログはありません。上のフォームから新堀川河口・金沢港の釣行記録を残せます。</div>`;
    } else {
      listEl.innerHTML = state.logs.map((l, i) => `
        <div class="log-entry">
          <div>
            <div class="log-entry-top">
              <strong>${escapeHtml(l.fish)}</strong>
              ${l.size ? `<span class="chip num">${escapeHtml(l.size)}cm</span>` : ""}
              <span class="meta-line num" style="margin:0">${Number(l.count) || 1}匹</span>
              <span class="chip">${escapeHtml(l.spot)}</span>
            </div>
            <div class="log-entry-meta num">${escapeHtml(l.date)}${l.lure ? ` ・ ${escapeHtml(l.lure)}` : ""}</div>
            ${l.note ? `<p class="log-entry-note">${escapeHtml(l.note)}</p>` : ""}
          </div>
          <button type="button" class="del-btn" onclick="deleteCatchLog(${i})">削除</button>
        </div>
      `).join("");
    }

    document.getElementById("checklistTabs").innerHTML = Object.entries(CHECKLIST_TEMPLATES).map(([k, v]) =>
      `<button type="button" class="filter-btn ${state.checklistCat === k ? "active" : ""}" data-cat="${k}">${v.label}</button>`
    ).join("");
    document.querySelectorAll("#checklistTabs .filter-btn").forEach(btn => {
      btn.onclick = () => { state.checklistCat = btn.dataset.cat; renderLogSection(); };
    });

    const cat = CHECKLIST_TEMPLATES[state.checklistCat];
    let done = 0;
    document.getElementById("checklistItems").innerHTML = cat.items.map((item, idx) => {
      const key = `${state.checklistCat}_${idx}`;
      const isChk = !!state.checked[key];
      if (isChk) done++;
      return `
        <label class="check-row ${isChk ? "done" : ""}">
          <input type="checkbox" ${isChk ? "checked" : ""} onchange="toggleCheck('${key}')" />
          <span>${item}</span>
        </label>
      `;
    }).join("");
    document.getElementById("checklistProgress").textContent = `${cat.label}: ${done} / ${cat.items.length} 完了`;
  }

  function addCatchLog(e) {
    e.preventDefault();
    state.logs.unshift({
      date: document.getElementById("logDate").value,
      spot: document.getElementById("logSpot").value,
      fish: document.getElementById("logFish").value.trim(),
      size: document.getElementById("logSize").value.trim(),
      count: Number(document.getElementById("logCount").value) || 1,
      lure: document.getElementById("logLure").value.trim(),
      note: document.getElementById("logNote").value.trim()
    });
    try { localStorage.setItem("kaga_kanazawa_fishing_logs_v1", JSON.stringify(state.logs)); } catch (err) {}
    document.getElementById("logFish").value = "";
    document.getElementById("logSize").value = "";
    document.getElementById("logCount").value = "1";
    document.getElementById("logLure").value = "";
    document.getElementById("logNote").value = "";
    renderLogSection();
  }

  function deleteCatchLog(i) {
    state.logs.splice(i, 1);
    try { localStorage.setItem("kaga_kanazawa_fishing_logs_v1", JSON.stringify(state.logs)); } catch (err) {}
    renderLogSection();
  }

  function exportLogs() {
    if (state.logs.length === 0) {
      alert("保存できる釣果ログがまだありません。");
      return;
    }
    const blob = new Blob([JSON.stringify(state.logs, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `kanazawa-fishing-logs-${getTodayJSTStr()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function toggleCheck(key) {
    state.checked[key] = !state.checked[key];
    try { localStorage.setItem("kaga_kanazawa_fishing_chk_v1", JSON.stringify(state.checked)); } catch (err) {}
    renderLogSection();
  }

  function resetChecklist() {
    const cat = CHECKLIST_TEMPLATES[state.checklistCat];
    cat.items.forEach((_, idx) => { delete state.checked[`${state.checklistCat}_${idx}`]; });
    try { localStorage.setItem("kaga_kanazawa_fishing_chk_v1", JSON.stringify(state.checked)); } catch (err) {}
    renderLogSection();
  }

  // =========================================================================
  // Live JMA Fetch (CORS enabled on JMA public endpoints!)
  // =========================================================================
  async function refreshLiveData(isAuto) {
    const btn = document.getElementById("refreshBtn");
    LIVE_STATE.busy = true;
    LIVE_STATE.sourceLabel = "最新データ取得中…";
    btn.disabled = true;
    renderHeaderControls();

    const nowJst = getNowJST();
    const yr = nowJst.getFullYear();
    const tideYears = nowJst.getMonth() >= 10 ? [yr, yr + 1] : [yr];

    try {
      const [fcRes, latestRes, ...tideResList] = await Promise.all([
        fetch("https://www.jma.go.jp/bosai/forecast/data/forecast/170000.json", { cache: "no-store" }),
        fetch("https://www.jma.go.jp/bosai/amedas/data/latest_time.txt", { cache: "no-store" }),
        ...tideYears.map(y => fetch(`https://www.data.jma.go.jp/kaiyou/data/db/tide/suisan/txt/${y}/T1.txt`).catch(() => null))
      ]);

      // 1. Forecast & Weekly
      if (fcRes && fcRes.ok) {
        const fc = await fcRes.json();
        const kaga = fc[0].timeSeries[0].areas.find(a => a.area.code === "170010") || fc[0].timeSeries[0].areas[0];
        const popArea = fc[0].timeSeries[1]?.areas?.find(a => a.area.code === "170010") || fc[0].timeSeries[1]?.areas?.[0];
        const tempArea = fc[0].timeSeries[2]?.areas?.find(a => a.area.code === "56227") || fc[0].timeSeries[2]?.areas?.[0];

        LIVE_STATE.published = `${fc[0].reportDatetime.slice(0, 16).replace("T", " ")} 発表`;
        LIVE_STATE.threeDay = kaga.weathers.slice(0, 3).map((w, i) => {
          const dtStr = fc[0].timeSeries[0].timeDefines[i].slice(0, 10);
          const wave = (kaga.waves?.[i] || "—").replace(/　/g, " ");
          const wNum = extractMaxWave(wave);
          const hasThunder = w.includes("雷");
          const level = (wNum !== null && wNum >= 3) || hasThunder ? "danger" : (wNum !== null && wNum >= 1.5) || w.includes("雨") || w.includes("雪") ? "caution" : "ok";
          const popsForDay = [];
          if (fc[0].timeSeries[1]?.timeDefines && popArea?.pops) {
            fc[0].timeSeries[1].timeDefines.forEach((td, pi) => {
              if (td.slice(0, 10) === dtStr && popArea.pops[pi]) popsForDay.push(Number(popArea.pops[pi]));
            });
          }
          const popMax = popsForDay.length ? `${Math.max(...popsForDay)}%` : "—";
          let tempStr = "—";
          if (i === 0) tempStr = `${LIVE_STATE.obs[state.spot].temp.toFixed(1)}℃(実測)`;
          else if (i === 1 && tempArea?.temps?.length >= 2) tempStr = `${tempArea.temps[0]}〜${tempArea.temps[1]}℃`;

          return {
            date: dtStr,
            label: `${i === 0 ? "今日" : i === 1 ? "明日" : "明後日"} ${fmtDateJP(dtStr)}`,
            weather: w.replace(/　/g, " "),
            weatherCode: kaga.weatherCodes[i],
            wind: (kaga.winds?.[i] || "—").replace(/　/g, " "),
            wave,
            pop: popMax,
            temp: tempStr,
            level
          };
        });

        // Weekly
        if (fc[1]?.timeSeries?.[0] && fc[1]?.timeSeries?.[1]) {
          const wDates = fc[1].timeSeries[0].timeDefines;
          const wArea = fc[1].timeSeries[0].areas[0];
          const tArea = fc[1].timeSeries[1].areas.find(a => a.area.code === "56227") || fc[1].timeSeries[1].areas[0];
          LIVE_STATE.weekly = wDates.map((d, i) => ({
            date: d.slice(0, 10),
            code: wArea.weatherCodes[i],
            pop: wArea.pops[i],
            min: tArea.tempsMin[i] || "",
            max: tArea.tempsMax[i] || ""
          }));
        }

        // Dynamic alert banner
        const maxW = Math.max(...LIVE_STATE.threeDay.map(d => extractMaxWave(d.wave) || 0));
        const thunderSoon = LIVE_STATE.threeDay.slice(0, 2).some(d => d.weather.includes("雷"));
        if (maxW >= 3 || thunderSoon) {
          LIVE_STATE.alertLevel = "danger";
          LIVE_STATE.alertTitle = `波高最大 ${maxW}m 予報${thunderSoon ? "・雷注意" : ""}（加賀地方）`;
          LIVE_STATE.alertBody = "高波・越波・落雷のおそれがあります。荒天時間帯の釣行はお控えください。";
        } else if (maxW >= 1.5) {
          LIVE_STATE.alertLevel = "warning";
          LIVE_STATE.alertTitle = `波高最大 ${maxW}m の予報（加賀地方）`;
          LIVE_STATE.alertBody = "うねりや風の変化に注意し、堤防先端やテトラでは無理をしないでください。";
        } else {
          LIVE_STATE.alertLevel = "ok";
          LIVE_STATE.alertTitle = "直近の予想波高は比較的穏やかです";
          LIVE_STATE.alertBody = "急な天候変化や局地的な強風に注意し、ライフジャケットを着用してお楽しみください。";
        }
      }

      // 2. AMeDAS observations
      if (latestRes && latestRes.ok) {
        const latestStr = (await latestRes.text()).trim();
        const ts = latestStr.replace(/[-:T]/g, "").slice(0, 12) + "00";
        const amRes = await fetch(`https://www.jma.go.jp/bosai/amedas/data/map/${ts}.json`, { cache: "no-store" });
        if (amRes.ok) {
          const am = await amRes.json();
          if (am["56227"]) {
            const k = am["56227"];
            LIVE_STATE.obs.kanazawa.temp = k.temp?.[0] ?? LIVE_STATE.obs.kanazawa.temp;
            LIVE_STATE.obs.kanazawa.humidity = k.humidity?.[0] ?? LIVE_STATE.obs.kanazawa.humidity;
            LIVE_STATE.obs.kanazawa.wind = k.wind?.[0] ?? LIVE_STATE.obs.kanazawa.wind;
            LIVE_STATE.obs.kanazawa.windDirCode = k.windDirection?.[0] ?? LIVE_STATE.obs.kanazawa.windDirCode;
            LIVE_STATE.obs.kanazawa.pressure = k.normalPressure?.[0] ?? LIVE_STATE.obs.kanazawa.pressure;
            LIVE_STATE.obs.kanazawa.precip24 = k.precipitation24h?.[0] ?? LIVE_STATE.obs.kanazawa.precip24;
          }
          if (am["56301"]) {
            const c = am["56301"];
            LIVE_STATE.obs.shinbori.temp = c.temp?.[0] ?? LIVE_STATE.obs.shinbori.temp;
            LIVE_STATE.obs.shinbori.humidity = c.humidity?.[0] ?? LIVE_STATE.obs.shinbori.humidity;
            LIVE_STATE.obs.shinbori.wind = c.wind?.[0] ?? LIVE_STATE.obs.shinbori.wind;
            LIVE_STATE.obs.shinbori.windDirCode = c.windDirection?.[0] ?? LIVE_STATE.obs.shinbori.windDirCode;
            LIVE_STATE.obs.shinbori.pressure = LIVE_STATE.obs.kanazawa.pressure;
          }
          if (am["56346"]) {
            LIVE_STATE.obs.shinbori.precip24 = am["56346"].precipitation24h?.[0] ?? LIVE_STATE.obs.shinbori.precip24;
          }
          LIVE_STATE.obsTime = `${latestStr.slice(0, 10)} ${latestStr.slice(11, 16)}`;
        }
      }

      // 3. Official JMA T1 Tide Table (current day + next 29 days)
      let mergedCount = 0;
      for (const tr of tideResList) {
        if (tr && tr.ok) {
          const parsed = parseJmaTideText(await tr.text());
          const allKeys = Object.keys(parsed);
          if (allKeys.length > 0) {
            const today = getTodayJSTStr();
            const startDate = new Date(today + "T00:00:00");
            for (let i = 0; i < 30; i++) {
              const d = new Date(startDate.getTime() + i * 86400000);
              const k = toDateStr(d);
              if (parsed[k]) {
                TIDE_DATA[k] = parsed[k];
                mergedCount++;
              }
            }
          }
        }
      }
      if (mergedCount > 0) {
        const today = getTodayJSTStr();
        const futureDates = Object.keys(TIDE_DATA).filter(d => d >= today).sort().slice(0, 30);
        if (futureDates.length >= 10) {
          dateList = futureDates;
          if (!dateList.includes(state.date)) state.date = dateList[0];
        }
      }

      LIVE_STATE.sourceLabel = `気象庁ライブ ${LIVE_STATE.obsTime.slice(11, 16)}`;
      document.getElementById("footerSource").textContent = `気象庁ライブ取得済（アメダス ${LIVE_STATE.obsTime} / ${LIVE_STATE.published}）`;
    } catch (err) {
      LIVE_STATE.sourceLabel = isAuto ? "内蔵データ 12/31" : "オフライン（内蔵データ表示）";
    } finally {
      LIVE_STATE.busy = false;
      btn.disabled = false;
      renderAll();
    }
  }

  function renderAll() {
    renderHeaderControls();
    renderAlerts();
    renderKpis();
    renderTideSection();
    renderForecast();
    renderFishSection();
    renderGuideSection();
    renderLogSection();
  }

  // Expose inline HTML handlers
  window.setSpot = setSpot;
  window.setTab = setTab;
  window.selectDate = selectDate;
  window.shiftDate = shiftDate;
  window.toggleTheme = toggleTheme;
  window.refreshLiveData = refreshLiveData;
  window.closeFishModal = closeFishModal;
  window.addCatchLog = addCatchLog;
  window.deleteCatchLog = deleteCatchLog;
  window.exportLogs = exportLogs;
  window.toggleCheck = toggleCheck;
  window.resetChecklist = resetChecklist;

  window.addEventListener("keydown", e => {
    if (e.key === "Escape") closeFishModal();
  });

  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (state.theme === "auto" && state.tab === "tide") {
        const spot = SPOTS[state.spot];
        drawTideSvg(calcSunTimes(state.date, spot.coords.lat, spot.coords.lon));
      }
    });
  }

  renderAll();
  // Automatically fetch the latest live JMA weather, AMeDAS, and tide table
  refreshLiveData(true);
})();
