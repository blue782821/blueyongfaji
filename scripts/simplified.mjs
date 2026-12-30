// 找出混進繁體文字裡的簡體字。
// Big5 是繁體中文的字集：不在裡面的漢字，在台灣的文章裡幾乎就是簡體字。
// 有些簡體字剛好也收在 Big5 的罕用字區，另外列出來。
const ALSO_SIMPLIFIED = new Set("万与个无礼厂党吨复赶构柜怀机极价茧洁惊据蜡腊篱离怜岭宁苹栖洒圣胜适体涂洼网痒异踊优侄种庄确扰" + "并虫儿丰杠挂坏荐帘么扑仆尸虱听涌愿于");
// 這幾個字繁體也會用（公里、皇后、茶几、風采、姓范），要看前後文才知道是不是簡體。
const SIMPLIFIED_IN_CONTEXT =
  /(?<!茶)几|(?<![人云])云(?!云|亦)|[以之最然今背前]后|后[来來面续續台果悔端期]|[这這那哪手心家夜城眼]里|里[面头頭]|采[用取集购購访訪]|干[什活掉净淨]|能干|特征|征[求集收]|建筑|[规規示模]范|范[围圍例本]|[战戰奋奮]斗|夸[张張奖獎]|舍不得/g;

function big5Characters() {
  const decoder = new TextDecoder("big5");
  const found = new Set();
  for (let high = 0xa4; high <= 0xf9; high += 1) {
    if (high === 0xc7 || high === 0xc8) continue; // 後來擴充的區域，混有簡體字
    for (let low = 0x40; low <= 0xfe; low += 1) {
      if (low > 0x7e && low < 0xa1) continue;
      if (high === 0xc6 && low > 0x7e) continue;
      if (high === 0xf9 && low > 0xd5) continue;
      found.add(decoder.decode(new Uint8Array([high, low])));
    }
  }
  return found;
}

const BIG5 = big5Characters();

export function simplifiedCharacters(text) {
  const characters = [...new Set(text.match(/\p{Script=Han}/gu) ?? [])].filter((char) => ALSO_SIMPLIFIED.has(char) || !BIG5.has(char));
  return [...characters, ...new Set(text.match(SIMPLIFIED_IN_CONTEXT) ?? [])];
}
