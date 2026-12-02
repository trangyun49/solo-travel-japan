'use strict';
/**
 * Cities supported by the trip search.
 *  airports : IATA codes used for flight search (first = main airport)
 *  tripCode : Trip.com city code
 *  bus      : prefecture slug used by バス比較なび (bushikaku.net)
 *  station  : main station / hub used for rail directions
 *  island   : reachable only by air (or ferry) from the mainland
 *  airportVia: city whose airports are used when the destination has none nearby (shown as a note)
 *  agoda    : Agoda city-page slug when it differs from the key
 * Coordinates are approximate city-centre positions, used only to compute straight-line distance.
 */
const CITIES = [
  { key: 'sapporo',   name: '札幌',   en: 'Sapporo',   region: 'hokkaido', lat: 43.068, lng: 141.350, airports: ['CTS'], tripCode: 'spk', bus: 'hokkaido', station: '札幌駅' },
  { key: 'hakodate',  name: '函館',   en: 'Hakodate',  region: 'hokkaido', lat: 41.773, lng: 140.726, airports: ['HKD'], tripCode: 'hkd', bus: 'hokkaido', station: '函館駅' },
  { key: 'aomori',    name: '青森',   en: 'Aomori',    region: 'tohoku',   lat: 40.828, lng: 140.734, airports: ['AOJ'], tripCode: 'aoj', bus: 'aomori', station: '新青森駅' },
  { key: 'akita',     name: '秋田',   en: 'Akita',     region: 'tohoku',   lat: 39.717, lng: 140.129, airports: ['AXT'], tripCode: 'axt', bus: 'akita', station: '秋田駅' },
  { key: 'sendai',    name: '仙台',   en: 'Sendai',    region: 'tohoku',   lat: 38.260, lng: 140.882, airports: ['SDJ'], tripCode: 'sdj', bus: 'miyagi', station: '仙台駅' },
  { key: 'tokyo',     name: '東京',   en: 'Tokyo',     region: 'kanto',    lat: 35.681, lng: 139.767, airports: ['HND', 'NRT'], tripCode: 'tyo', bus: 'tokyo', station: '東京駅' },
  { key: 'yokohama',  name: '横浜',   en: 'Yokohama',  region: 'kanto',    lat: 35.466, lng: 139.622, airports: ['HND'], tripCode: 'tyo', bus: 'kanagawa', station: '横浜駅' },
  { key: 'niigata',   name: '新潟',   en: 'Niigata',   region: 'chubu',    lat: 37.912, lng: 139.061, airports: ['KIJ'], tripCode: 'kij', bus: 'niigata', station: '新潟駅' },
  { key: 'kanazawa',  name: '金沢',   en: 'Kanazawa',  region: 'chubu',    lat: 36.578, lng: 136.648, airports: ['KMQ'], tripCode: 'kmq', bus: 'ishikawa', station: '金沢駅' },
  { key: 'matsumoto', name: '松本',   en: 'Matsumoto', region: 'chubu',    lat: 36.231, lng: 137.964, airports: ['MMJ'], tripCode: 'mmj', bus: 'nagano', station: '松本駅' },
  { key: 'takayama',  name: '高山',   en: 'Takayama',  region: 'chubu',    lat: 36.141, lng: 137.252, airports: [], tripCode: '', bus: 'gifu', station: '高山駅' },
  { key: 'kawaguchiko', name: '河口湖', en: 'Kawaguchiko', region: 'chubu', lat: 35.498, lng: 138.769, airports: [], tripCode: '', bus: 'yamanashi', station: '河口湖駅', agoda: 'fujikawaguchiko' },
  { key: 'nagoya',    name: '名古屋', en: 'Nagoya',    region: 'chubu',    lat: 35.170, lng: 136.881, airports: ['NGO'], tripCode: 'ngo', bus: 'aichi', station: '名古屋駅' },
  { key: 'kyoto',     name: '京都',   en: 'Kyoto',     region: 'kansai',   lat: 34.985, lng: 135.758, airports: ['ITM', 'KIX'], tripCode: 'osa', bus: 'kyoto', station: '京都駅', airportVia: 'osaka' },
  { key: 'osaka',     name: '大阪',   en: 'Osaka',     region: 'kansai',   lat: 34.702, lng: 135.495, airports: ['ITM', 'KIX'], tripCode: 'osa', bus: 'osaka', station: '大阪駅' },
  { key: 'kobe',      name: '神戸',   en: 'Kobe',      region: 'kansai',   lat: 34.694, lng: 135.195, airports: ['UKB'], tripCode: 'ukb', bus: 'hyogo', station: '三ノ宮駅' },
  { key: 'nara',      name: '奈良',   en: 'Nara',      region: 'kansai',   lat: 34.685, lng: 135.805, airports: ['ITM', 'KIX'], tripCode: 'osa', bus: 'nara', station: '近鉄奈良駅', airportVia: 'osaka' },
  { key: 'okayama',   name: '岡山',   en: 'Okayama',   region: 'chugoku',  lat: 34.666, lng: 133.918, airports: ['OKJ'], tripCode: 'okj', bus: 'okayama', station: '岡山駅' },
  { key: 'hiroshima', name: '広島',   en: 'Hiroshima', region: 'chugoku',  lat: 34.397, lng: 132.475, airports: ['HIJ'], tripCode: 'hij', bus: 'hiroshima', station: '広島駅' },
  { key: 'takamatsu', name: '高松',   en: 'Takamatsu', region: 'shikoku',  lat: 34.351, lng: 134.047, airports: ['TAK'], tripCode: 'tak', bus: 'kagawa', station: '高松駅' },
  { key: 'matsuyama', name: '松山',   en: 'Matsuyama', region: 'shikoku',  lat: 33.837, lng: 132.751, airports: ['MYJ'], tripCode: 'myj', bus: 'ehime', station: '松山駅' },
  { key: 'kochi',     name: '高知',   en: 'Kochi',     region: 'shikoku',  lat: 33.567, lng: 133.544, airports: ['KCZ'], tripCode: 'kcz', bus: 'kochi', station: '高知駅' },
  { key: 'fukuoka',   name: '福岡',   en: 'Fukuoka',   region: 'kyushu',   lat: 33.590, lng: 130.421, airports: ['FUK'], tripCode: 'fuk', bus: 'fukuoka', station: '博多駅' },
  { key: 'nagasaki',  name: '長崎',   en: 'Nagasaki',  region: 'kyushu',   lat: 32.752, lng: 129.870, airports: ['NGS'], tripCode: 'ngs', bus: 'nagasaki', station: '長崎駅' },
  { key: 'kumamoto',  name: '熊本',   en: 'Kumamoto',  region: 'kyushu',   lat: 32.790, lng: 130.689, airports: ['KMJ'], tripCode: 'kmj', bus: 'kumamoto', station: '熊本駅' },
  { key: 'oita',      name: '大分・別府', en: 'Oita', region: 'kyushu',    lat: 33.233, lng: 131.606, airports: ['OIT'], tripCode: 'oit', bus: 'oita', station: '大分駅' },
  { key: 'miyazaki',  name: '宮崎',   en: 'Miyazaki',  region: 'kyushu',   lat: 31.915, lng: 131.432, airports: ['KMI'], tripCode: 'kmi', bus: 'miyazaki', station: '宮崎駅' },
  { key: 'kagoshima', name: '鹿児島', en: 'Kagoshima', region: 'kyushu',   lat: 31.584, lng: 130.541, airports: ['KOJ'], tripCode: 'koj', bus: 'kagoshima', station: '鹿児島中央駅' },
  { key: 'naha',      name: '那覇（沖縄）', en: 'Naha', region: 'okinawa', lat: 26.212, lng: 127.679, airports: ['OKA'], tripCode: 'oka', bus: '', station: '那覇空港', island: true },
  { key: 'ishigaki',  name: '石垣島', en: 'Ishigaki',  region: 'okinawa',  lat: 24.340, lng: 124.156, airports: ['ISG'], tripCode: 'isg', bus: '', station: '石垣空港', island: true },
  // ── added: one destination for every remaining prefecture ──
  { key: 'morioka',   name: '盛岡',   en: 'Morioka',   region: 'tohoku',   lat: 39.702, lng: 141.154, airports: ['HNA'], tripCode: 'hna', bus: 'iwate', station: '盛岡駅' },
  { key: 'yamagata',  name: '山形',   en: 'Yamagata',  region: 'tohoku',   lat: 38.248, lng: 140.328, airports: ['GAJ'], tripCode: 'gaj', bus: 'yamagata', station: '山形駅' },
  { key: 'aizu',      name: '会津若松', en: 'Aizuwakamatsu', region: 'tohoku', lat: 37.495, lng: 139.930, airports: ['FKS'], tripCode: 'fks', bus: 'fukushima', station: '会津若松駅', agoda: 'aizuwakamatsu' },
  { key: 'mito',      name: '水戸',   en: 'Mito',      region: 'kanto',    lat: 36.371, lng: 140.476, airports: ['IBR'], tripCode: 'ibr', bus: 'ibaraki', station: '水戸駅' },
  { key: 'nikko',     name: '日光',   en: 'Nikko',     region: 'kanto',    lat: 36.750, lng: 139.598, airports: ['HND', 'NRT'], tripCode: 'tyo', bus: 'tochigi', station: '東武日光駅', airportVia: 'tokyo' },
  { key: 'kusatsu',   name: '草津温泉', en: 'Kusatsu Onsen', region: 'kanto', lat: 36.622, lng: 138.596, airports: ['HND', 'NRT'], tripCode: 'tyo', bus: 'gunma', station: '長野原草津口駅', airportVia: 'tokyo' },
  { key: 'kawagoe',   name: '川越',   en: 'Kawagoe',   region: 'kanto',    lat: 35.925, lng: 139.486, airports: ['HND', 'NRT'], tripCode: 'tyo', bus: 'saitama', station: '川越駅', airportVia: 'tokyo' },
  { key: 'chiba',     name: '千葉・成田', en: 'Chiba & Narita', region: 'kanto', lat: 35.613, lng: 140.113, airports: ['NRT', 'HND'], tripCode: 'tyo', bus: 'chiba', station: '千葉駅' },
  { key: 'toyama',    name: '富山',   en: 'Toyama',    region: 'chubu',    lat: 36.701, lng: 137.213, airports: ['TOY'], tripCode: 'toy', bus: 'toyama', station: '富山駅' },
  { key: 'fukui',     name: '福井',   en: 'Fukui',     region: 'chubu',    lat: 36.062, lng: 136.223, airports: ['KMQ'], tripCode: 'kmq', bus: 'fukui', station: '福井駅', airportVia: 'kanazawa' },
  { key: 'shizuoka',  name: '静岡',   en: 'Shizuoka',  region: 'chubu',    lat: 34.972, lng: 138.389, airports: ['FSZ'], tripCode: 'fsz', bus: 'shizuoka', station: '静岡駅' },
  { key: 'ise',       name: '伊勢',   en: 'Ise',       region: 'kansai',   lat: 34.488, lng: 136.709, airports: ['NGO'], tripCode: 'ngo', bus: 'mie', station: '伊勢市駅', airportVia: 'nagoya' },
  { key: 'otsu',      name: '大津・彦根', en: 'Otsu & Hikone', region: 'kansai', lat: 35.004, lng: 135.868, airports: ['ITM', 'KIX'], tripCode: 'osa', bus: 'shiga', station: '大津駅', airportVia: 'osaka', agoda: 'otsu' },
  { key: 'wakayama',  name: '和歌山', en: 'Wakayama',  region: 'kansai',   lat: 34.230, lng: 135.171, airports: ['KIX'], tripCode: 'osa', bus: 'wakayama', station: '和歌山駅', airportVia: 'osaka' },
  { key: 'tottori',   name: '鳥取',   en: 'Tottori',   region: 'chugoku',  lat: 35.494, lng: 134.226, airports: ['TTJ'], tripCode: 'ttj', bus: 'tottori', station: '鳥取駅' },
  { key: 'matsue',    name: '松江・出雲', en: 'Matsue & Izumo', region: 'chugoku', lat: 35.468, lng: 133.049, airports: ['IZO'], tripCode: 'izo', bus: 'shimane', station: '松江駅', agoda: 'matsue' },
  { key: 'yamaguchi', name: '山口',   en: 'Yamaguchi', region: 'chugoku',  lat: 34.178, lng: 131.474, airports: ['UBJ'], tripCode: 'ubj', bus: 'yamaguchi', station: '新山口駅' },
  { key: 'tokushima', name: '徳島',   en: 'Tokushima', region: 'shikoku',  lat: 34.070, lng: 134.554, airports: ['TKS'], tripCode: 'tks', bus: 'tokushima', station: '徳島駅' },
  { key: 'saga',      name: '佐賀',   en: 'Saga',      region: 'kyushu',   lat: 33.249, lng: 130.299, airports: ['HSG'], tripCode: 'hsg', bus: 'saga', station: '佐賀駅' },
];

const byKey = Object.fromEntries(CITIES.map((c) => [c.key, c]));

function distanceKm(a, b) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

module.exports = { CITIES, byKey, distanceKm };
