/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Time-Based Word Count Matrix
// Row represents test duration (15s, 30s, 60s, 120s)
// Col represents difficulty level index (Beginner=0, Basic=1, Medium=2, Advanced=3, Pro=4)
export const WORD_COUNT_MATRIX: Record<number, number[]> = {
  15: [12, 16, 20, 28, 35],
  30: [22, 30, 40, 55, 70],
  60: [40, 60, 80, 110, 140],
  120: [80, 120, 160, 220, 280]
};

// Expanded premium story catalog and realistic passages
export const ENGLISH_VOCAB = {
  beginner: [
    "asdf", "jkl;", "fdsa", "lkj;", "asdfg", "hjkl;", "adsf", "jlk;", 
    "asdfgh", "lkjhg", "a;sd", "fjkl", "gfdsa", "hjkl", "fg", "hj", "as", "jk"
  ],
  basic: [
    "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", 
    "for", "not", "on", "with", "he", "as", "you", "do", "at", "this", 
    "but", "his", "by", "from", "they", "we", "say", "her", "she", "or", 
    "an", "will", "my", "one", "all", "would", "there", "their", "what", 
    "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
    "when", "make", "can", "like", "time", "no", "just", "him", "know", 
    "take", "people", "into", "year", "your", "good", "some", "could", 
    "them", "see", "other", "than", "then", "now", "look", "only", "come", 
    "its", "over", "think", "also", "back", "after", "use", "two", "how",
    "our", "work", "first", "well", "way", "even", "new", "want", "because"
  ],
  medium: [
    "The grandfather clock chimed in the dark hallway of the library, its sound echoing through towering rows of leather-bound novels.",
    "A cool night breeze swept through the tranquil valley carrying the fresh scent of mountain pines and golden autumn wildflowers.",
    "James paused on the rickety wooden harbor, watching the distant sails of the explorer ship sink slowly below the crimson horizon.",
    "Designing pristine interfaces with balanced negative space, subtle borders, and intentional typography makes digital systems feel deeply human.",
    "Amara unlocked the heavy wooden chest in the attic, only to find a single glowing blue pebble resting atop faded cartography maps.",
    "Developing high accuracy touch typing requires conscious focus, steady breathing, and trusting the nerve endpoints in your fingers."
  ],
  advanced: [
    "Beneath the deep canopy of the redwood trees, the ancient ruins stood silent, untouched for centuries. Clara carefully brushed away moss from the stone door, revealing a beautifully carved compass symbol that still pointed due north.",
    "In the mid-twentieth century, pioneers across the globe revolutionized literature by mapping out kinetic stories. Did you think speed alone sufficed? Accuracy remains the ultimate filter in high WPM ranges.",
    "The setting sun cast long, amber shadows across the desert sands as the caravan made its final approach toward the hidden oasis. After three long weeks of parched travel, the sound of bubbling water was a welcome melody."
  ],
  pro: [
    "const renderGlowEffect = (ctx: CanvasRenderingContext2D, x: number, y: number) => { ctx.shadowBlur = 15; ctx.shadowColor = '#E2B714'; ctx.fillRect(x, y, 4, 4); }",
    "export default function useTypingEngine({ duration = 30, level = 'basic' }: HookProps) { const [state, dispatch] = useReducer(typingReducer) }",
    "git commit -m \"fix: resolve home-row letter detection latency by executing requestAnimationFrame cycles\" && git push main",
    "tailwindcss build -i src/index.css -o dist/bundle.css --optimize --minify --port 3000 --host 0.0.0.0"
  ]
};

export const BANGLA_VOCAB = {
  beginner: [
    "কখ", "গঘ", "ঙক", "খগ", "ঘঙ", "কখগ", "ঘঙক", "কগ", "খঘ", "ঙখ", "কখগঘ", "ঙঘগখ", "কঙ", "গখ", "ঘক", "কঘ", "খঙ"
  ],
  basic: [
    "আমি", "তুমি", "আমরা", "তারা", "কাজ", "খবর", "ভালো", "সুন্দর", "দেশ", "ভাষা", 
    "মাটি", "পানি", "কথা", "মানুষ", "বই", "কলম", "দিন", "রাত", "সকাল", "আকাশ",
    "বাতাস", "নদী", "পাহাড়", "মন", "ঘর", "পথ", "ফুল", "পাতা", "গাছ", "ফল",
    "গান", "সুর", "জীবন", "সুখ", "দুখ", "আলো", "ছায়া", "মেঘ", "বৃষ্টি", "শহর"
  ],
  medium: [
    "সন্ধ্যার শান্ত আলোয় পদ্মা নদীর পাড়ে বসে বিভূতিভূষণ চোখ বুজলেন। বাতাসে ভেসে আসছিল বুনো ফুলের সুবাস আর মাঝির ভাটিয়ালি গান।",
    "পাহাড়ের চূড়ায় কুয়াশার চাদরে ঢাকা ছোট্ট একটি গ্রাম। সেখানে সকাল নামে পাখিদের কলকাকলিতে, আর সূর্যিমামা পাহাড়ের কোল ঘেঁষে আস্তে আস্তে লাল আভা ছড়িয়ে দেয়।",
    "রুপালী চাঁদের আলো যখন জানলা দিয়ে এসে রাসেলের পড়ার টেবিলের ওপর পড়ল, সে তখন কীবোর্ডে একের পর এক শব্দ বুনে নতুন জগত গড়ে তোলার চেষ্টা করছিল।",
    "ছেলেটি তার ধুলো জমা জীর্ণ ডায়েরিটা খুলল। স্মৃতির পাতায় জমে থাকা সেই বিকেলটা ছিল একদম সতেজ, যখন ট্রেনের হুইসেল বাজিয়ে তারা চিরতরে বিদায় নিয়েছিল।"
  ],
  advanced: [
    "১৯৫২ সালের ২১শে ফেব্রুয়ারি আমাদের বাঙালি জাতির ইতিহাসে এক গৌরবোজ্জ্বল অধ্যায়। সালাম, বরকত ও রফিকের আত্মত্যাগের বিনিময়ে আমরা পেয়েছি আমাদের মায়ের ভাষা। বাংলা ভাষার এই অমর শ্রুতিমধুরতা বিশ্ব দরবারে এখন অতি সমাদৃত ও সম্মানিত দক্ষতা হিসেবে পরিগণিত হয়।",
    "টাইপিং কীবোর্ডের চাবিগুলোতে হাত সচল রাখাই দ্রুত গতির প্রথম চাবিকাঠি। নিয়মিত বিরতিতে হোম-রো অভ্যাস করা অত্যন্ত জরুরি, যা ধীরে ধীরে আঙ্গুলের সংবেদনশীল মাংসপেশীর স্মৃতিতে চিরস্থায়ী রূপে জায়গা করে নেবে এবং আপনাকে দিবে স্বাচ্ছন্দ্যবোধ।"
  ],
  pro: [
    "রবীন্দ্রনাথ ঠাকুরের অমর উক্তি: \"সীমার মাঝে, অসীম, তুমি বাজাও আপন সুর। আমার মধ্যে তোমার প্রকাশ তাই এত মধুর।\" জীবনের প্রতিটি মুহূর্ত যেন এক একটি সুরের ধারা।",
    "বিদ্রোহী কবি কাজী নজরুল ইসলামের কবিতা: \"বল বীর - বল উন্নত মম শির! শির নেহারি’ আমারি, নত-শির ওই শিখর হিমাদ্রির!\" বাঙালি জাতির চিরকালীন সাহসের প্রতীক।",
    "বাংলা জটিল যুক্তাক্ষর লেআউট অনুশীলন: ‘উষ্ণতা’, ‘কৃষ্ণচূড়া’, ‘ব্রাহ্মণবাড়িয়া’, ‘তত্ত্বাবধায়ক’, ‘সৃষ্টিকর্তা’, ‘সূক্ষ্মতা’, ‘বুদ্ধিমত্তা’, ‘উচ্ছ্বাস’, ‘দ্বন্দ্ব’।"
  ]
};

/**
 * Generates an array of words for a specific level, language, and duration.
 */
export function generateTypingWords(
  level: 'beginner' | 'basic' | 'medium' | 'advanced' | 'pro',
  language: 'english' | 'bangla',
  duration: number = 30
): string[] {
  const isBangla = language === 'bangla';
  const vocab = isBangla ? BANGLA_VOCAB : ENGLISH_VOCAB;
  
  // Find appropriate word count
  const indexMap = { beginner: 0, basic: 1, medium: 2, advanced: 3, pro: 4 };
  const lvlIndex = indexMap[level];
  const countArray = WORD_COUNT_MATRIX[duration] || WORD_COUNT_MATRIX[30];
  const targetCount = countArray[lvlIndex];

  // For medium, advanced, pro standard sentence/paragraph list
  if (level === 'medium' || level === 'advanced' || level === 'pro') {
    const sentences = vocab[level];
    
    // Choose randomly or join to fit
    let combinedText = "";
    while (combinedText.split(" ").length < targetCount) {
      const randomSentence = sentences[Math.floor(Math.random() * sentences.length)];
      combinedText += (combinedText ? " " : "") + randomSentence;
    }
    
    // Slice or adjust to match word target count approx
    const words = combinedText.split(" ");
    if (words.length > targetCount) {
      return words.slice(0, targetCount);
    }
    return words;
  } else {
    // For beginner / basic: shuffle words to construct text
    const sourceWords = vocab[level];
    const resultWords: string[] = [];
    
    for (let i = 0; i < targetCount; i++) {
      const idx = Math.floor(Math.random() * sourceWords.length);
      resultWords.push(sourceWords[idx]);
    }
    
    return resultWords;
  }
}
