import { UnitMeta } from '../types';

export const UNITS_META: UnitMeta[] = [
  {
    id: 1,
    titleAz: '1-ci Bölmə: Tanışlıq, Ailə və Peşələr',
    titleRu: 'Раздел 1',
    colorScheme: 'emerald',
    unitTestTitleAz: '1-ci Bölmə üzrə ümumiləşdirici test',
    lessons: [
      {
        id: 1,
        titleRu: 'Приветствие и прощание',
        titleAz: 'Salamlaşma və vidalaşma',
        letters: ['А', 'М', 'П'],
        hasContent: true,
      },
      {
        id: 2,
        titleRu: 'Давайте познакомимся',
        titleAz: 'Tanış olaq',
        letters: ['О', 'Д', 'Н'],
        hasContent: true,
      },
      {
        id: 3,
        titleRu: 'Наша семья',
        titleAz: 'Ailəmiz',
        letters: ['К', 'С', 'Л'],
        hasContent: true,
      },
      {
        id: 4,
        titleRu: 'Все профессии важны',
        titleAz: 'Bütün peşələr vacibdir',
        letters: ['Г', 'В', 'Й'],
        hasContent: true,
      },
      {
        id: 5,
        titleRu: 'Цифры и числа в нашей жизни',
        titleAz: 'Rəqəm və ədədlər (1–20, onluqlar)',
        letters: [],
        hasContent: false,
        subtitleNote: 'Yeni hərf yoxdur · Rəqəmlər 1–20, onluqlar',
      },
    ],
  },
  {
    id: 2,
    titleAz: '2-ci Bölmə: Məktəb, Sağlamlıq və Geyim',
    titleRu: 'Раздел 2',
    colorScheme: 'sky',
    unitTestTitleAz: '2-ci Bölmə üzrə ümumiləşdirici test',
    lessons: [
      {
        id: 6,
        titleRu: 'В мире знаний',
        titleAz: 'Biliklər aləmində',
        letters: ['И', 'Е', 'Ё'],
        hasContent: false,
      },
      {
        id: 7,
        titleRu: 'Наше здоровье в наших руках',
        titleAz: 'Sağlamlığımız əlimizdədir',
        letters: ['У', 'Ж', 'З'],
        hasContent: false,
      },
      {
        id: 8,
        titleRu: 'Наряди́те себя',
        titleAz: 'Geyim',
        letters: ['Б', 'Р', 'Т'],
        hasContent: false,
      },
      {
        id: 9,
        titleRu: 'Выберите обувь',
        titleAz: 'Ayaqqabı seçin',
        letters: [],
        hasContent: false,
        subtitleNote: 'Yeni hərf yoxdur · Ayaqqabı mövzusu, təkrar',
      },
    ],
  },
  {
    id: 3,
    titleAz: '3-cü Bölmə: Rənglər, Fəsillər və Heyvanlar',
    titleRu: 'Раздел 3',
    colorScheme: 'orange',
    unitTestTitleAz: '3-cü Bölmə üzrə ümumiləşdirici test',
    lessons: [
      {
        id: 10,
        titleRu: 'Улыбнитесь радуге',
        titleAz: 'Rənglər',
        letters: ['Ц', 'Ч', 'Х'],
        hasContent: false,
      },
      {
        id: 11,
        titleRu: 'Когда это бывает?',
        titleAz: 'Fəsillər və bayramlar',
        letters: ['Ф', 'Ш', 'Щ'],
        hasContent: false,
      },
      {
        id: 12,
        titleRu: 'Лесные жители',
        titleAz: 'Meşə heyvanları',
        letters: ['Ъ', 'Ы', 'Ь'],
        hasContent: false,
      },
      {
        id: 13,
        titleRu: 'Домашние животные',
        titleAz: 'Ev heyvanları',
        letters: ['Э', 'Ю', 'Я'],
        hasContent: false,
      },
      {
        id: 14,
        titleRu: 'Наши пернатые друзья',
        titleAz: 'Quşlar',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
    ],
  },
  {
    id: 4,
    titleAz: '4-cü Bölmə: Qida, Bostan və Mətbəx',
    titleRu: 'Раздел 4',
    colorScheme: 'rose',
    unitTestTitleAz: '4-cü Bölmə üzrə ümumiləşdirici test',
    lessons: [
      {
        id: 15,
        titleRu: 'Где найти витамины?',
        titleAz: 'Vitaminləri harada tapmaq olar?',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
      {
        id: 16,
        titleRu: 'Что растёт в огороде?',
        titleAz: 'Bostanda nə bitir?',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
      {
        id: 17,
        titleRu: 'В супермаркете',
        titleAz: 'Supermarketdə',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
      {
        id: 18,
        titleRu: 'Где чистые кастрюли у нашей мамули?',
        titleAz: 'Anamın təmiz qazanları haradadır?',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
    ],
  },
  {
    id: 5,
    titleAz: '5-ci Bölmə: Bayramlar və Ənənələr',
    titleRu: 'Раздел 5',
    colorScheme: 'amber',
    unitTestTitleAz: '5-ci Bölmə üzrə ümumiləşdirici test',
    lessons: [
      {
        id: 19,
        titleRu: 'Праздник мам и бабушек',
        titleAz: 'Analar və nənələr bayramı',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
      {
        id: 20,
        titleRu: 'Праздник Новруз',
        titleAz: 'Novruz bayramı',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
      {
        id: 21,
        titleRu: 'Народные игры',
        titleAz: 'Xalq oyunları',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
      {
        id: 22,
        titleRu: 'Наше гостеприимство',
        titleAz: 'Qonaqpərvərliyimiz',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
    ],
  },
  {
    id: 6,
    titleAz: '6-cı Bölmə: Vətənimiz və Dünya',
    titleRu: 'Раздел 6',
    colorScheme: 'teal',
    unitTestTitleAz: '6-cı Bölmə üzrə ümumiləşdirici test',
    lessons: [
      {
        id: 23,
        titleRu: 'Ичеришехер',
        titleAz: 'İçərişəhər',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
      {
        id: 24,
        titleRu: 'Азербайджан – мой край родной',
        titleAz: 'Azərbaycan – doğma diyarım',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
      {
        id: 25,
        titleRu: 'Столица Азербайджана',
        titleAz: 'Azərbaycanın paytaxtı',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
      {
        id: 26,
        titleRu: 'Берегите природу',
        titleAz: 'Təbiəti qoruyun',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
      {
        id: 27,
        titleRu: 'Главный город России',
        titleAz: 'Rusiyanın baş şəhəri',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
      {
        id: 28,
        titleRu: 'Традиционный русский сувенир',
        titleAz: 'Ənənəvi rus suveniri',
        letters: [],
        hasContent: false,
        subtitleNote: 'Oxu və söz ehtiyatı',
      },
    ],
  },
];

// Full 33 Russian alphabet map ordered alphabetically with their textbook introduction lesson
export const RUSSIAN_ALPHABET_33: {
  letter: string;
  lowercase: string;
  lessonId: number;
  soundAz: string;
}[] = [
  { letter: 'А', lowercase: 'а', lessonId: 1, soundAz: 'a' },
  { letter: 'Б', lowercase: 'б', lessonId: 8, soundAz: 'b' },
  { letter: 'В', lowercase: 'в', lessonId: 4, soundAz: 'v' },
  { letter: 'Г', lowercase: 'г', lessonId: 4, soundAz: 'q / g' },
  { letter: 'Д', lowercase: 'д', lessonId: 2, soundAz: 'd' },
  { letter: 'Е', lowercase: 'е', lessonId: 6, soundAz: 'ye / e' },
  { letter: 'Ё', lowercase: 'ё', lessonId: 6, soundAz: 'yo' },
  { letter: 'Ж', lowercase: 'ж', lessonId: 7, soundAz: 'j' },
  { letter: 'З', lowercase: 'з', lessonId: 7, soundAz: 'z' },
  { letter: 'И', lowercase: 'и', lessonId: 6, soundAz: 'i' },
  { letter: 'Й', lowercase: 'й', lessonId: 4, soundAz: 'y' },
  { letter: 'К', lowercase: 'к', lessonId: 3, soundAz: 'k' },
  { letter: 'Л', lowercase: 'л', lessonId: 3, soundAz: 'l' },
  { letter: 'М', lowercase: 'м', lessonId: 1, soundAz: 'm' },
  { letter: 'Н', lowercase: 'н', lessonId: 2, soundAz: 'n' },
  { letter: 'О', lowercase: 'о', lessonId: 2, soundAz: 'o / a' },
  { letter: 'П', lowercase: 'п', lessonId: 1, soundAz: 'p' },
  { letter: 'Р', lowercase: 'р', lessonId: 8, soundAz: 'r' },
  { letter: 'С', lowercase: 'с', lessonId: 3, soundAz: 's' },
  { letter: 'Т', lowercase: 'т', lessonId: 8, soundAz: 't' },
  { letter: 'У', lowercase: 'у', lessonId: 7, soundAz: 'u' },
  { letter: 'Ф', lowercase: 'ф', lessonId: 11, soundAz: 'f' },
  { letter: 'Х', lowercase: 'х', lessonId: 10, soundAz: 'x' },
  { letter: 'Ц', lowercase: 'ц', lessonId: 10, soundAz: 'ts' },
  { letter: 'Ч', lowercase: 'ч', lessonId: 10, soundAz: 'ç' },
  { letter: 'Ш', lowercase: 'ш', lessonId: 11, soundAz: 'ş' },
  { letter: 'Щ', lowercase: 'щ', lessonId: 11, soundAz: 'şş' },
  { letter: 'Ъ', lowercase: 'ъ', lessonId: 12, soundAz: 'sərt işarə' },
  { letter: 'Ы', lowercase: 'ы', lessonId: 12, soundAz: 'ı' },
  { letter: 'Ь', lowercase: 'ь', lessonId: 12, soundAz: 'yumşaq işarə' },
  { letter: 'Э', lowercase: 'э', lessonId: 13, soundAz: 'e' },
  { letter: 'Ю', lowercase: 'ю', lessonId: 13, soundAz: 'yu' },
  { letter: 'Я', lowercase: 'я', lessonId: 13, soundAz: 'ya' },
];

export interface TrickyLetterEntry {
  letter: string;
  lowercase: string;
  lessonId: number;
  looksLikeLatin: string;
  realSound: string;
  azHint: string;
  exampleWord: string;
  exampleAz: string;
  emoji: string;
}

export const TRICKY_LETTERS: TrickyLetterEntry[] = [
  {
    letter: 'Н',
    lowercase: 'н',
    lessonId: 2,
    looksLikeLatin: 'H (h)',
    realSound: '[n]',
    azHint: 'Latın "H" hərfinə bənzəyir, amma RUS DİLİNDƏ "N" kimi oxunur!',
    exampleWord: 'нос',
    exampleAz: 'burun',
    emoji: '👃',
  },
  {
    letter: 'С',
    lowercase: 'с',
    lessonId: 3,
    looksLikeLatin: 'C (c)',
    realSound: '[s]',
    azHint: 'Latın "C" hərfinə bənzəyir, amma RUS DİLİNDƏ "S" kimi oxunur!',
    exampleWord: 'сок',
    exampleAz: 'meyvə şirəsi',
    emoji: '🧃',
  },
  {
    letter: 'В',
    lowercase: 'в',
    lessonId: 4,
    looksLikeLatin: 'B (b)',
    realSound: '[v]',
    azHint: 'Latın "B" hərfinə bənzəyir, amma RUS DİLİNDƏ "V" kimi oxunur!',
    exampleWord: 'врач',
    exampleAz: 'həkim',
    emoji: '🩺',
  },
  {
    letter: 'У',
    lowercase: 'у',
    lessonId: 7,
    looksLikeLatin: 'Y (y)',
    realSound: '[u]',
    azHint: 'Latın "Y" hərfinə bənzəyir, amma RUS DİLİNDƏ "U" kimi oxunur!',
    exampleWord: 'у́хо',
    exampleAz: 'qulaq',
    emoji: '👂',
  },
  {
    letter: 'Р',
    lowercase: 'р',
    lessonId: 8,
    looksLikeLatin: 'P (p)',
    realSound: '[r]',
    azHint: 'Latın "P" hərfinə bənzəyir, amma RUS DİLİNDƏ "R" kimi oxunur!',
    exampleWord: 'рука́',
    exampleAz: 'əl',
    emoji: '✋',
  },
  {
    letter: 'Х',
    lowercase: 'х',
    lessonId: 10,
    looksLikeLatin: 'X (x/iks)',
    realSound: '[x]',
    azHint: 'İngilis dilində "iks" deyil, Azərbaycan dilindəki "X" səsi kimidir!',
    exampleWord: 'хлеб',
    exampleAz: 'çörək',
    emoji: '🍞',
  },
];

export const BADGES_META: {
  id: string;
  titleAz: string;
  descAz: string;
  emoji: string;
}[] = [
  {
    id: 'first_steps',
    titleAz: 'İlk Addım',
    descAz: '1-ci dərsi uğurla tamamladın!',
    emoji: '🌱',
  },
  {
    id: 'propisi_master',
    titleAz: 'Gözəl Xətt Ustası',
    descAz: 'Əl yazısı (Прописи) məşqində 3 ulduz qazandın!',
    emoji: '✍️',
  },
  {
    id: 'tricky_hunter',
    titleAz: 'Aldadıcı Hərf Ovçusu',
    descAz: 'Aldadıcı hərflər oyununu xətasız tamamladın!',
    emoji: '🕵️',
  },
  {
    id: 'three_star_hero',
    titleAz: '3 Ulduz Qəhrəmanı',
    descAz: 'Bir dərsin testindən maksimum 3 ulduz aldın!',
    emoji: '🌟',
  },
  {
    id: 'alphabet_explorer',
    titleAz: '12 Hərf Kəşfiyyatçısı',
    descAz: 'İlk 12 rus hərfini (Dərs 1–4) öyrəndin!',
    emoji: '🧭',
  },
  {
    id: 'lessons_1_4_champ',
    titleAz: 'Başlanğıc Çempionu',
    descAz: '1–4-cü dərslərin hamısını açdın və bitirdin!',
    emoji: '🏆',
  },
];
