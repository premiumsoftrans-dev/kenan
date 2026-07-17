/**
 * Yerli AI köməkçisi — xarici API açarı olmadan işləyən
 * teq, SEO və məzmun təklifləri (Azərbaycan dili).
 */

const STOP_WORDS = new Set([
  "və",
  "ilə",
  "üçün",
  "bu",
  "o",
  "bir",
  "ki",
  "də",
  "da",
  "isə",
  "olan",
  "kimi",
  "hər",
  "ən",
  "çok",
  "çok",
  "the",
  "and",
  "or",
  "of",
  "to",
  "in",
  "a",
  "an",
]);

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function topKeywords(text: string, limit = 8): string[] {
  const freq = new Map<string, number>();
  for (const w of tokenize(text)) {
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([w]) => w);
}

export function generateTags(title: string, content: string): string[] {
  const combined = `${title} ${stripHtml(content)}`;
  const keywords = topKeywords(combined, 10);
  const tags = new Set<string>();

  if (title) {
    const titleWords = tokenize(title);
    if (titleWords.length) tags.add(titleWords.slice(0, 2).join(" "));
  }

  for (const kw of keywords) {
    tags.add(kw.charAt(0).toUpperCase() + kw.slice(1));
    if (tags.size >= 6) break;
  }

  // Təhsil konteksti üçün əlavə teqlər
  const lower = combined.toLowerCase();
  if (/riyaz|math/.test(lower)) tags.add("Riyaziyyat");
  if (/tarix|history/.test(lower)) tags.add("Tarix");
  if (/dil|ingilis|azərbaycan/.test(lower)) tags.add("Dil öyrənmə");
  if (/imtahan|sınaq/.test(lower)) tags.add("İmtahan");
  if (/texnolog|proqram|kod/.test(lower)) tags.add("Texnologiya");
  if (/müəllim|pedaqoq/.test(lower)) tags.add("Pedaqogika");

  return [...tags].slice(0, 8);
}

export function generateSeoSuggestions(title: string, content: string, excerpt?: string) {
  const plain = stripHtml(content);
  const keywords = topKeywords(`${title} ${plain}`, 6);
  const seoTitle =
    title.length > 55 ? `${title.slice(0, 52)}…` : title || "Başlıqsız məqalə";
  const descSource = excerpt || plain.slice(0, 160);
  const seoDescription =
    descSource.length > 155 ? `${descSource.slice(0, 152)}…` : descSource;
  const scoreParts = [
    title.length >= 30 && title.length <= 60 ? 20 : 10,
    seoDescription.length >= 120 ? 20 : 10,
    keywords.length >= 4 ? 20 : 10,
    plain.length >= 400 ? 20 : plain.length >= 150 ? 10 : 5,
    /<h2|<h3|## /.test(content) ? 10 : 0,
    /<img|!\[/.test(content) ? 10 : 0,
  ];
  const score = Math.min(100, scoreParts.reduce((a, b) => a + b, 0));

  const suggestions: string[] = [];
  if (title.length < 30) suggestions.push("Başlığı 30–60 simvol arası edin — SEO üçün ideal uzunluq.");
  if (title.length > 60) suggestions.push("Başlıq çox uzundur; axtarış nəticələrində kəsilə bilər.");
  if (seoDescription.length < 120) suggestions.push("Meta təsviri 120–155 simvol edin.");
  if (plain.length < 400) suggestions.push("Məzmunu ən azı 400 sözə yaxınlaşdırın.");
  if (!/<h2|<h3|## /.test(content)) suggestions.push("Alt başlıqlar (H2/H3) əlavə edin.");
  if (!/<img|!\[/.test(content)) suggestions.push("Ən azı bir şəkil və ya qalereya əlavə edin.");
  if (keywords.length) suggestions.push(`Açar sözlər: ${keywords.join(", ")}`);

  return {
    seoTitle,
    seoDescription,
    keywords: keywords.join(", "),
    score,
    suggestions,
  };
}

export function generateContentAssistant(prompt: string, title?: string) {
  const topic = title || prompt || "təhsil";
  const outline = [
    `Giriş: ${topic} mövzusunun əhəmiyyəti`,
    "Əsas anlayışlar və təriflər",
    "Praktik nümunələr və məşğələlər",
    "Tez-tez edilən səhvlər və həll yolları",
    "Nəticə və növbəti addımlar",
  ];

  const draftHtml = `
<h2>Giriş</h2>
<p>${topic} mövzusu müasir təhsildə mühüm yer tutur. Bu məqalədə əsas prinsipləri, praktiki tövsiyələri və şagirdlərə faydalı yanaşmaları izah edirik.</p>
<h2>Əsas anlayışlar</h2>
<p>Mövzunu dərindən anlamaq üçün əsas terminləri aydınlaşdırmaq lazımdır. Müəllimlər dərs planında bu anlayışları mərhələli şəkildə təqdim edə bilər.</p>
<h2>Praktik nümunələr</h2>
<ul>
<li>Gündəlik 15–20 dəqiqəlik məşq sessiyaları</li>
<li>Qrup işi və qarşılıqlı öyrənmə</li>
<li>Rəqəmsal resurslardan istifadə</li>
</ul>
<h2>Nəticə</h2>
<p>Davamlı praktika və düzgün metodika ilə ${topic} sahəsində nəzərəçarpacaq irəliləyiş əldə etmək mümkündür. Oxucularımıza uğurlar arzulayırıq!</p>
`.trim();

  return {
    outline,
    draftHtml,
    tips: [
      "Hər bölməyə konkret nümunə əlavə edin.",
      "Oxuma müddətini 5–8 dəqiqə saxlamağa çalışın.",
      "Şəkil və ya YouTube videosu ilə məzmunu zənginləşdirin.",
      "Sonunda oxucuya sual verərək şərh bölməsini aktivləşdirin.",
    ],
  };
}

export function aiSearchExpand(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const expansions = [q];
  const synonyms: Record<string, string[]> = {
    riyaziyyat: ["cəbr", "həndəsə", "hesablama", "rəqəm"],
    tarix: ["Azərbaycan tarixi", "müharibə", "mədəniyyət"],
    dil: ["ingilis dili", "qrammatika", "lüğət", "yazı"],
    imtahan: ["sınaq", "test", "hazırlıq", "qiymətləndirmə"],
    proqramlaşdırma: ["kod", "python", "algoritm", "IT"],
    müəllim: ["pedaqogika", "dərs", "metodika"],
  };
  for (const [key, vals] of Object.entries(synonyms)) {
    if (q.includes(key) || vals.some((v) => q.includes(v))) {
      expansions.push(key, ...vals);
    }
  }
  return [...new Set(expansions)].slice(0, 12);
}
