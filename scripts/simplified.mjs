// 找出混進繁體文字裡的簡體字。
// Big5 是繁體中文的字集：不在裡面的漢字，在台灣的文章裡幾乎就是簡體字。
// 有些簡體字剛好也收在 Big5 的罕用字區，另外列出來。
const ALSO_SIMPLIFIED = new Set("万与个无礼厂党吨复赶构柜怀机极价茧洁惊据蜡腊篱离怜岭宁苹栖洒圣胜适体涂洼网痒异踊优侄种庄确扰");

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
  return [...new Set(text.match(/\p{Script=Han}/gu) ?? [])].filter((char) => ALSO_SIMPLIFIED.has(char) || !BIG5.has(char));
}
