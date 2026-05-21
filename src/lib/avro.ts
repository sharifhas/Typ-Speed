/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// A dictionary of the exact phonetic mappings for our training vocabulary
// to ensure 100% precision on default lesson words, paired with a generic converter fallback.
const BANGLA_COMMON_DICT: Record<string, string> = {
  // Basic vocabulary
  "ami": "আমি",
  "tumi": "তুমি",
  "amra": "আমরা",
  "tara": "তারা",
  "kaj": "কাজ",
  "khobor": "খবর",
  "bhalo": "ভালো",
  "shundor": "সুন্দর",
  "sundor": "সুন্দর",
  "desh": "দেশ",
  "bhasha": "ভাষা",
  "mati": "মাটি",
  "pani": "পানি",
  "kotha": "কথা",
  "manush": "মানুষ",
  "boi": "বই",
  "kolom": "কলম",
  "din": "দিন",
  "rat": "রাত",
  "sokal": "সকাল",
  "akash": "আকাশ",
  "batash": "বাতাস",
  "nodi": "নদী",
  "pahar": "পাহাড়",
  "mon": "মন",
  "ghor": "ঘর",
  "poth": "পথ",
  "phul": "ফুল",
  "pata": "পাতা",
  "gach": "গাছ",
  "phol": "ফল",
  "gan": "গান",
  "shur": "সুর",
  "sur": "সুর",
  "jibon": "জীবন",
  "shukh": "সুখ",
  "sukh": "সুখ",
  "dukh": "দুখ",
  "alo": "আলো",
  "chaya": "ছায়া",
  "megh": "মেঘ",
  "brishti": "বৃষ্টি",
  "shohor": "শহর",
  "sohor": "শহর",

  // Medium lessons vocabulary
  "amader": "আমাদের",
  "matribhasha": "মাতৃভাষা",
  "ebong": "এবং",
  "ei": "এই",
  "otonto": "অত্যন্ত",
  "misti": "মিষ্টি",
  "o": "ও",
  "shrutimodhur": "শ্রুতিমধুর",
  "niyomit": "নিয়মিত",
  "typing": "টাইপিং",
  "onushilon": "অনুশীলন",
  "korle": "করলে",
  "apnar": "আপনার",
  "hater": "হাতের",
  "goti": "গতি",
  "nirbhulta": "নির্ভুলতা",
  "onek": "অনেক",
  "briddhi": "বৃদ্ধি",
  "pabe": "পাবে",
  "leayout": "লেআউট",
  "baboharkari": "ব্যবহারকারীকে",
  "baboharkarike": "ব্যবহারকারীকে",
  "chomokkar": "চমৎকার",
  "oviggota": "অভিজ্ঞতা",
  "prodan": "প্রদান",
  "kore": "করে",
  "platformer": "প্ল্যাটফর্মের",
  "madhyome": "মাধ্যমে",
  "apni": "আপনি",
  "khub": "খুব",
  "shohojej": "সহজেই",
  "shohoje": "সহজেই",
  "notun": "নতুন",
  "dokhhota": "দক্ষতা",
  "orjon": "অর্জন",
  "korte": "করতে",
  "paren": "paren",
  "baranor": "বাড়ানোর",
  "bage": "আগে",
  "shobshomoy": "সবসময়",
  "sobshomoy": "সবসময়",
  "nirvhulbhabe": "নির্ভুলভাবে",
  "nirbhulbhabe": "নির্ভুলভাবে",
  "dike": "দিকে",
  "monojog": "মনোযোগ",
  "deya": "দেওয়া",
  "uchit": "উচিত",

  // Advanced lessons vocabulary
  "21she": "২১শে",
  "february": "ফেব্রুয়ারি",
  "antorjotik": "আন্তর্জাতিক",
  "dibosh": "দিবস",
  "eti": "এটি",
  "bangali": "বাঙালি",
  "jator": "জাতির",
  "gorver": "গর্বের",
  "din!": "দিন!",
  "salem": "সালাম,",
  "salamp": "সালাম,",
  "rofik": "রফিক",
  "borkot": "বরকত",
  "buker": "বুকের",
  "rokto": "রক্ত",
  "dhele": "ঢেলে",
  "diyechilen": "দিয়েছিলেন।",
  "kiborder": "কীবোর্ডের",
  "home-row": "হোম-রো",
  "cabigulote": "চাবিগুলোতে",
  "pajishon": "পজিশন",
  "gune": "গুণ",
  "projukti": "প্রযুক্তি",
  "nirdisto": "নির্দিষ্ট",

  // Pro symbols
  "rabindranath": "রবীন্দ্রনাথ",
  "thakurer": "ঠাকুরের",
  "ukti": "উক্তি",
  "kazi": "কাজী",
  "nazrul": "নজরুল",
  "islamer": "ইসলামের",
  "kobita": "কবিতা",
  "bol": "বল",
  "bir": "বীর",
  "unnoto": "উন্নত",
  "mom": "মম",
  "shir": "শির",
  "ushnota": "উষ্ণতা",
  "krishnochura": "কৃষ্ণচূড়া",
  "brahmanbaria": "ব্রাহ্মণবাড়িয়া",
  "tottvabodhayok": "তত্ত্বাবধায়ক",
  "sristikorta": "সৃষ্টিকর্তা",
  "shukkhota": "সূক্ষ্মতা",
  "buddhimotta": "বুদ্ধিমত্তা"
};

// Stateless mappings mapping standard English keys to Bijoy/National layout equivalents.
export const BIJOY_KEY_MAP: Record<string, string> = {
  "j": "ক", "J": "খ",
  "o": "গ", "O": "ঘ",
  "q": "ঙ", "Q": "ং",
  "y": "চ", "Y": "ছ",
  "u": "জ", "U": "ঝ",
  "i": "হ", "I": "ঞ",
  "t": "ট", "T": "ঠ",
  "r": "প", "R": "ফ",
  "e": "ড", "E": "ঢ",
  "b": "ন", "B": "ণ",
  "k": "ত", "K": "থ",
  "l": "দ", "L": "ধ",
  "m": "ম", "M": "শ",
  "n": "স", "N": "ষ",
  "p": "ড়", "P": "ঢ়",
  "v": "র", "V": "ল",
  "w": "য", "W": "য়",
  "x": "ও", "X": "ঔ",
  "a": "ৃ", "A": "র্",
  "s": "ু", "S": "ূ",
  "d": "ি", "D": "ী",
  "f": "া", "F": "অ",
  "g": "্", "G": "ূ",
  "z": "্য", "Z": "ঃ"
};

/**
 * Phonetically translates English text into Bangla (Avro-style).
 */
export function convertToBanglaPhonetic(englishText: string): string {
  if (!englishText) return "";

  // Split word into subparts if punctuation present
  const wordsArray = englishText.split(/(\s+)/);

  const translatedWords = wordsArray.map((part) => {
    if (/^\s+$/.test(part)) return part;

    // Remove surrounding punctuation for dictionary lookup
    const rawWord = part.replace(/^[.,\/#!$%\^&\*;:{}=\-_`~()?"';]+|[.,\/#!$%\^&\*;:{}=\-_`~()?"';]+$/g, "");
    const lowerRaw = rawWord.toLowerCase();

    let converted = "";

    if (BANGLA_COMMON_DICT[lowerRaw]) {
      converted = BANGLA_COMMON_DICT[lowerRaw];
    } else {
      // Core spelling parser
      let temp = "";
      let idx = 0;
      let prevConsonant = false;

      const isCons = (charStr: string) => {
        if (!charStr) return false;
        return "bcdfghjklmnpqrstvwxyz".includes(charStr.toLowerCase());
      };

      while (idx < rawWord.length) {
        const char = rawWord[idx];
        const lowerChar = char.toLowerCase();

        // 3-char lookahead
        if (idx + 2 < rawWord.length) {
          const three = rawWord.substring(idx, idx + 3).toLowerCase();
          if (three === "rri") {
            temp += prevConsonant ? "ৃ" : "ঋ";
            prevConsonant = false;
            idx += 3;
            continue;
          }
          if (three === "cch") {
            if (prevConsonant) temp += "্";
            temp += "চ্ছ";
            prevConsonant = true;
            idx += 3;
            continue;
          }
        }

        // 2-char lookahead
        if (idx + 1 < rawWord.length) {
          const two = rawWord.substring(idx, idx + 2).toLowerCase();

          const dualConsonants: Record<string, string> = {
            "kh": "খ", "gh": "ঘ", "ch": "চ", "Ch": "ছ", "jh": "ঝ",
            "th": "থ", "Th": "ঠ", "dh": "ধ", "Dh": "ঢ", "ph": "ফ",
            "bh": "ভ", "sh": "শ", "Sh": "ষ", "ng": "ঙ", "ks": "ক্ষ",
            "jn": "জ্ঞ", "nt": "ন্ত", "nd": "ন্দ", "mp": "ম্প", "ld": "ল্ড"
          };

          if (two === "ou") {
            temp += prevConsonant ? "ৌ" : "ঔ";
            prevConsonant = false;
            idx += 2;
            continue;
          }
          if (two === "oi") {
            temp += prevConsonant ? "ৈ" : "ঐ";
            prevConsonant = false;
            idx += 2;
            continue;
          }

          if (dualConsonants[two]) {
            if (prevConsonant && !["ks", "jn", "nt", "nd", "mp", "ld"].includes(two)) {
              temp += "্";
            }
            temp += dualConsonants[two];
            prevConsonant = true;
            idx += 2;
            continue;
          }
        }

        // Single mappings
        const vowelsMap: Record<string, string> = {
          "a": "া", "e": "ে", "i": "ি", "o": "ো", "u": "ু",
          "A": "া", "E": "ে", "I": "ী", "O": "ো", "U": "ূ",
          "y": "্য"
        };

        const indVowelsMap: Record<string, string> = {
          "a": "অ", "e": "এ", "i": "ই", "o": "ও", "u": "উ",
          "A": "আ", "E": "এ", "I": "ঈ", "O": "ও", "U": "ঊ"
        };

        const consonantsMap: Record<string, string> = {
          "b": "ব", "c": "চ", "d": "দ", "f": "ফ", "g": "গ", "h": "হ",
          "j": "জ", "k": "ক", "l": "ল", "m": "ম", "n": "ন", "p": "প",
          "q": "ক", "r": "র", "s": "স", "t": "ত", "v": "ভ", "w": "ও",
          "x": "ক্স", "y": "য়", "z": "য", "T": "ট", "D": "ড", "N": "ণ", "S": "ষ"
        };

        if (vowelsMap[char]) {
          if (prevConsonant) {
            temp += lowerChar === "y" ? "্য" : vowelsMap[char];
          } else {
            temp += indVowelsMap[char];
          }
          prevConsonant = false;
        } else if (consonantsMap[char]) {
          if (prevConsonant) {
            temp += "্";
          }
          temp += consonantsMap[char];
          prevConsonant = true;
        } else {
          temp += char;
          prevConsonant = false;
        }

        idx++;
      }

      converted = temp;
    }

    // Put leading/trailing punctuation back
    const leadingMatch = part.match(/^[.,\/#!$%\^&\*;:{}=\-_`~()?"';]+/);
    const trailingMatch = part.match(/[.,\/#!$%\^&\*;:{}=\-_`~()?"';]+$/);

    const leadingPunc = leadingMatch ? leadingMatch[0] : "";
    const trailingPunc = trailingMatch ? trailingMatch[0] : "";

    return leadingPunc + converted + trailingPunc;
  });

  return translatedWords.join("");
}
