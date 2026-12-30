// Public, deliberately simple and deterministic sun-sign illustration.
// This is not the private matching engine or a measured relationship prediction.
export const MODEL_VERSION = "1.0";
/** @type {ReadonlyArray<Readonly<{name:string, symbol:string, element:string, modality:string}>>} */
export const signs = Object.freeze([
  { name: "Aries", symbol: "♈", element: "Fire", modality: "Cardinal" },
  { name: "Taurus", symbol: "♉", element: "Earth", modality: "Fixed" },
  { name: "Gemini", symbol: "♊", element: "Air", modality: "Mutable" },
  { name: "Cancer", symbol: "♋", element: "Water", modality: "Cardinal" },
  { name: "Leo", symbol: "♌", element: "Fire", modality: "Fixed" },
  { name: "Virgo", symbol: "♍", element: "Earth", modality: "Mutable" },
  { name: "Libra", symbol: "♎", element: "Air", modality: "Cardinal" },
  { name: "Scorpio", symbol: "♏", element: "Water", modality: "Fixed" },
  { name: "Sagittarius", symbol: "♐", element: "Fire", modality: "Mutable" },
  { name: "Capricorn", symbol: "♑", element: "Earth", modality: "Cardinal" },
  { name: "Aquarius", symbol: "♒", element: "Air", modality: "Fixed" },
  { name: "Pisces", symbol: "♓", element: "Water", modality: "Mutable" },
].map(sign => Object.freeze(sign)));
const complementary = new Set(["Air|Fire", "Earth|Water"]);
/** @param {string} first @param {string} second */
export function zodiacCompatibility(first, second) {
  const a = signs.find(s => s.name === first), b = signs.find(s => s.name === second);
  if (!a || !b) throw new Error("Choose two recognized zodiac signs.");
  const sameElement = a.element === b.element;
  const pairing = [a.element, b.element].sort().join("|");
  const complement = complementary.has(pairing);
  const sameModality = a.modality === b.modality;
  const element = sameElement ? 90 : complement ? 80 : 55;
  const modality = sameModality ? 65 : 85;
  const steps = Math.abs(signs.indexOf(a) - signs.indexOf(b));
  const distance = Math.min(steps, 12 - steps);
  // Illustrative angular categories, not actual astronomical aspects.
  const pattern = [85, 60, 80, 55, 90, 60, 75][distance];
  const score = Math.round(0.45 * element + 0.25 * modality + 0.30 * pattern);
  return {
    a, b, score, element, modality, pattern, distance,
    elementNote: sameElement ? "Shared element — a prompt to explore familiar ways of connecting." : complement ? "Traditionally complementary elements — a prompt to explore what you bring to each other." : "Different element styles — a prompt to ask about each other's needs.",
    modalityNote: sameModality ? "Matching modalities — discuss how you each initiate, sustain or adapt to change." : "Different modalities — discuss how you can share initiative and flexibility.",
    patternNote: "Symbolic separation on the 12-sign wheel: " + distance + " " + (distance === 1 ? "step" : "steps") + ". Not a measured planetary aspect.",
    prompts: [
      sameElement ? "Where do we feel most understood, and where do we still need to ask questions?" : "What helps each of us feel heard when we approach a situation differently?",
      sameModality ? "When we both want to lead or both want to wait, how should we decide together?" : "How do we balance making plans with changing them when life happens?",
      "What do we each want from a relationship, independent of astrology?",
    ]
  };
}
export function zodiacMatrix() {
  return signs.flatMap(a => signs.map(b => zodiacCompatibility(a.name, b.name)));
}
export function zodiacCsv() {
  return ["model_version,first_sign,second_sign,element_score,modality_score,sign_pattern_score,illustrative_score",
    ...zodiacMatrix().map(r => [MODEL_VERSION,r.a.name,r.b.name,r.element,r.modality,r.pattern,r.score].join(","))].join("\n") + "\n";
}
