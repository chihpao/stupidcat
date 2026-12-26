export const number = n => String(n).padStart(2, '0');
export const album = [
  '在沙發上收好兩隻前腳', '蜷成一圈看鏡頭', '抬頭瞇瞇眼', '翻肚躺在床上',
  '在石紋地板上伸懶腰', '攤在灰色床單上', '被抱起來瞇著眼', '趴在兩台電腦前',
  '躲在門邊探頭', '把整張椅子占滿',
].map((description, index) => ({
  alt: 'TaTa ' + description,
  src: width => import.meta.env.BASE_URL + 'album/tata' + number(index + 1) + '-' + width + '.webp',
}));

export function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
