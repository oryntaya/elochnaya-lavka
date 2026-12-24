/**
 * Модель последней строкой пишет «КАРТОЧКИ: id, id» — какие найденные товары показать.
 * Показать можно только то, что вернула функция: чужие id отбрасываются.
 */
export function pickCards(text: string, found: string[], fallback?: string): { answer: string; products: string[] } {
  const line = /\**КАРТОЧКИ\**\s*:\**([^\n]*)/i.exec(text);
  const answer = (line ? text.replace(line[0], "") : text).trim();

  let products = found;
  if (line) {
    const named = new Set(line[1].match(/[a-z0-9-]+/g));
    const picked = found.filter((id) => named.has(id));
    if (picked.length) products = picked;
    else if (/нет/i.test(line[1])) products = [];
  }
  return { answer: answer || fallback || (products.length ? "Вот что нашлось:" : "В каталоге ничего не нашлось."), products };
}
