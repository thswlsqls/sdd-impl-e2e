// URL slug helper.
export function slugify(text, { maxLength } = {}) {
  const slug = text
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (maxLength === undefined || slug.length <= maxLength) return slug;

  let result = "";
  for (const word of slug.split("-")) {
    const next = result === "" ? word : `${result}-${word}`;
    if (next.length > maxLength) break;
    result = next;
  }
  // The first word alone is too long: cut it hard.
  return result === "" ? slug.slice(0, maxLength) : result;
}
