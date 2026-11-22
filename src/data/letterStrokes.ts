import { LetterStrokeSpec } from '../types';

// Notebook coordinate guide (200x200 SVG):
// Ascender top: y = 35
// X-height top: y = 85
// Baseline: y = 145
// Descender bottom: y = 185
// Authentic Russian school slant (~65 deg) is built into the path coordinates.

export const LETTER_STROKES: Record<string, LetterStrokeSpec> = {
  // === LESSON 1: А, М, П ===
  А: {
    char: 'А',
    isUpper: true,
    baseLetter: 'А',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 60,
        startY: 142,
        directionHint: 'Aşağı sol qarmaqdan yuxarıya doğru maili çıx',
        d: 'M 60 142 C 74 146, 86 112, 118 38',
      },
      {
        label: '2',
        startX: 118,
        startY: 38,
        directionHint: 'Yuxarı zirvədən düz maili xətlə aşağı en və sağa qarmaq çək',
        d: 'M 118 38 L 98 145 C 97 148, 108 148, 118 136',
      },
      {
        label: '3',
        startX: 74,
        startY: 102,
        directionHint: 'Ortadan zərif dalğalı xətlə hər iki ayağı birləşdir',
        d: 'M 74 102 Q 95 96, 116 104',
      },
    ],
  },
  а: {
    char: 'а',
    isUpper: false,
    baseLetter: 'А',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 118,
        startY: 94,
        directionHint: 'Yuxarı sağdan başlayıb sola yumru oval çək və bağla',
        d: 'M 118 94 C 106 82, 82 88, 76 115 C 72 136, 86 146, 104 142 C 114 138, 120 112, 122 88',
      },
      {
        label: '2',
        startX: 122,
        startY: 88,
        directionHint: 'Sağ tərəfdən aşağı enib sağa birləşdirici qarmaq çək',
        d: 'M 122 88 L 110 138 C 109 146, 120 147, 134 134',
      },
    ],
  },
  М: {
    char: 'М',
    isUpper: true,
    baseLetter: 'М',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 46,
        startY: 138,
        directionHint: 'Aşağıda qıvrım qoyub yuxarıya doğru maili çıx',
        d: 'M 46 138 C 56 148, 70 132, 92 38',
      },
      {
        label: '2',
        startX: 92,
        startY: 38,
        directionHint: 'Aşağı orta nöqtəyə qədər en və ikinci zirvəyə qalx',
        d: 'M 92 38 L 90 142 L 136 38',
      },
      {
        label: '3',
        startX: 136,
        startY: 38,
        directionHint: 'İkinci zirvədən aşağı en və sağa qarmaqla bitir',
        d: 'M 136 38 L 116 138 C 115 147, 128 147, 142 134',
      },
    ],
  },
  м: {
    char: 'м',
    isUpper: false,
    baseLetter: 'М',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 54,
        startY: 138,
        directionHint: 'Kiçik qarmaqdan orta xəttə qalx, aşağı en, yenidən qalx',
        d: 'M 54 138 C 62 146, 72 132, 84 86 L 82 140 C 82 146, 94 140, 114 86',
      },
      {
        label: '2',
        startX: 114,
        startY: 86,
        directionHint: 'Sağ xətdən aşağı en və birləşdirici qarmaq qoy',
        d: 'M 114 86 L 102 138 C 101 146, 114 146, 128 134',
      },
    ],
  },
  П: {
    char: 'П',
    isUpper: true,
    baseLetter: 'П',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 84,
        startY: 42,
        directionHint: 'Sol ayağı yuxarıdan aşağı maili endir və qarmaqla bitir',
        d: 'M 84 42 L 66 138 C 64 146, 54 146, 52 136',
      },
      {
        label: '2',
        startX: 126,
        startY: 42,
        directionHint: 'Sağ ayağı maili aşağı endir və sağa qarmaq çək',
        d: 'M 126 42 L 108 138 C 107 146, 118 146, 132 134',
      },
      {
        label: '3',
        startX: 68,
        startY: 44,
        directionHint: 'Üst qapağı soldan sağa zərif qövslə bağla',
        d: 'M 68 44 C 82 32, 118 36, 144 40',
      },
    ],
  },
  п: {
    char: 'п',
    isUpper: false,
    baseLetter: 'П',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 78,
        startY: 86,
        directionHint: 'Sol xətti yuxarıdan aşağı en, sonra ortadan qövslə sağa keç',
        d: 'M 78 86 L 66 144 M 72 114 C 84 88, 108 84, 116 88',
      },
      {
        label: '2',
        startX: 116,
        startY: 88,
        directionHint: 'Sağ xətdən aşağı en və sağa qarmaq çək',
        d: 'M 116 88 L 104 138 C 103 146, 116 146, 130 134',
      },
    ],
  },

  // === LESSON 2: О, Д, Н ===
  О: {
    char: 'О',
    isUpper: true,
    baseLetter: 'О',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 114,
        startY: 40,
        directionHint: 'Yuxarıdan sola doğru böyük maili oval çək və yuxarıda bağla',
        d: 'M 114 40 C 86 38, 66 84, 70 124 C 74 146, 98 148, 118 128 C 136 108, 142 42, 114 40',
      },
    ],
  },
  о: {
    char: 'о',
    isUpper: false,
    baseLetter: 'О',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 112,
        startY: 90,
        directionHint: 'Sola yumru oval çək, yuxarıda bağla və kiçik çıxış qoy',
        d: 'M 112 90 C 94 84, 76 104, 78 130 C 80 146, 104 146, 116 126 C 126 106, 122 92, 112 90 L 134 114',
      },
    ],
  },
  Д: {
    char: 'Д',
    isUpper: true,
    baseLetter: 'Д',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 108,
        startY: 38,
        directionHint: 'Yuxarıdan sola maili en, aşağıda kiçik ilgək qoyub sağa apar',
        d: 'M 108 38 L 72 138 C 66 148, 52 144, 58 134 C 66 124, 96 144, 116 144',
      },
      {
        label: '2',
        startX: 116,
        startY: 144,
        directionHint: 'Aşağıdan böyük qövslə sağdan yuxarı qalx və içəri qıvrıl',
        d: 'M 116 144 C 138 142, 146 82, 128 46 C 118 32, 92 36, 86 54',
      },
    ],
  },
  д: {
    char: 'д',
    isUpper: false,
    baseLetter: 'Д',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 116,
        startY: 92,
        directionHint: 'Əvvəl "а" kimi yumru oval çək',
        d: 'M 116 92 C 102 82, 80 90, 76 116 C 74 136, 88 146, 104 140 C 114 136, 118 112, 120 88',
      },
      {
        label: '2',
        startX: 120,
        startY: 88,
        directionHint: 'Aşağı xəttin altına enib ilgək qoy və yuxarı kəsişdir',
        d: 'M 120 88 L 96 176 C 90 188, 76 184, 80 170 C 86 154, 114 140, 134 128',
      },
    ],
  },
  Н: {
    char: 'Н',
    isUpper: true,
    baseLetter: 'Н',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 88,
        startY: 38,
        directionHint: 'Sol maili xətti aşağı endir və sol tərəfə qıvrım qoy',
        d: 'M 88 38 L 66 138 C 64 146, 54 146, 54 136',
      },
      {
        label: '2',
        startX: 74,
        startY: 96,
        directionHint: 'Orta hissədə kiçik ilgəklə sağ tərəfə keç',
        d: 'M 74 96 C 94 96, 112 90, 122 86',
      },
      {
        label: '3',
        startX: 130,
        startY: 38,
        directionHint: 'Sağ maili xətti aşağı endir və sağa qarmaq çək',
        d: 'M 130 38 L 108 138 C 107 146, 118 146, 134 134',
      },
    ],
  },
  н: {
    char: 'н',
    isUpper: false,
    baseLetter: 'Н',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 82,
        startY: 86,
        directionHint: 'Sol xətdən aşağı en, sonra ortadan qalxıb sağa körpü çək',
        d: 'M 82 86 L 68 144 M 75 114 C 86 116, 102 106, 118 86',
      },
      {
        label: '2',
        startX: 118,
        startY: 86,
        directionHint: 'Sağ xətdən aşağı en və sağa qarmaqla bitir',
        d: 'M 118 86 L 104 138 C 103 146, 116 146, 130 134',
      },
    ],
  },

  // === LESSON 3: К, С, Л ===
  К: {
    char: 'К',
    isUpper: true,
    baseLetter: 'К',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 88,
        startY: 38,
        directionHint: 'Sol maili xətti yuxarıdan aşağı endir və sol qıvrım qoy',
        d: 'M 88 38 L 66 138 C 64 146, 54 146, 54 136',
      },
      {
        label: '2',
        startX: 134,
        startY: 42,
        directionHint: 'Yuxarı sağdan ortaya qövslə en, sonra aşağı sağ ayağı qarmaqla bitir',
        d: 'M 134 42 C 122 36, 98 68, 78 96 C 98 98, 112 114, 108 138 C 107 146, 120 146, 134 134',
      },
    ],
  },
  к: {
    char: 'к',
    isUpper: false,
    baseLetter: 'К',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 84,
        startY: 86,
        directionHint: 'Sol qısa xətti aşağı en',
        d: 'M 84 86 L 70 144',
      },
      {
        label: '2',
        startX: 118,
        startY: 88,
        directionHint: 'Ortada kiçik qövs qoyub aşağı sağa qarmaqla bitir',
        d: 'M 118 88 C 104 86, 88 106, 78 116 C 96 116, 108 126, 104 140 C 103 146, 118 146, 130 134',
      },
    ],
  },
  С: {
    char: 'С',
    isUpper: true,
    baseLetter: 'С',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 130,
        startY: 50,
        directionHint: 'Yuxarı sağdan sola böyük aypara qövsü çək və sağa bitir',
        d: 'M 130 50 C 120 34, 92 40, 78 78 C 66 112, 74 144, 100 144 C 114 144, 126 134, 134 124',
      },
    ],
  },
  с: {
    char: 'с',
    isUpper: false,
    baseLetter: 'С',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 120,
        startY: 94,
        directionHint: 'Yuxarı sağdan sola kiçik aypara çək və birləşmə xətti qoy',
        d: 'M 120 94 C 108 82, 84 90, 78 116 C 74 138, 90 146, 108 142 C 118 138, 124 132, 130 124',
      },
    ],
  },
  Л: {
    char: 'Л',
    isUpper: true,
    baseLetter: 'Л',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 54,
        startY: 138,
        directionHint: 'Aşağı sol qarmaqdan yuxarı zirvəyə qalx',
        d: 'M 54 138 C 64 148, 80 128, 114 38',
      },
      {
        label: '2',
        startX: 114,
        startY: 38,
        directionHint: 'Zirvədən düz maili xətlə aşağı en və sağa qarmaq çək',
        d: 'M 114 38 L 96 138 C 95 147, 108 147, 126 134',
      },
    ],
  },
  л: {
    char: 'л',
    isUpper: false,
    baseLetter: 'Л',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 64,
        startY: 138,
        directionHint: 'Aşağı sol qarmaqdan orta xətt zirvəsinə qalx',
        d: 'M 64 138 C 72 146, 84 132, 104 86',
      },
      {
        label: '2',
        startX: 104,
        startY: 86,
        directionHint: 'Orta zirvədən aşağı en və sağa qarmaqla bitir',
        d: 'M 104 86 L 92 138 C 91 146, 104 146, 122 134',
      },
    ],
  },

  // === LESSON 4: Г, В, Й ===
  Г: {
    char: 'Г',
    isUpper: true,
    baseLetter: 'Г',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 102,
        startY: 42,
        directionHint: 'Maili xətlə aşağı en və sola qıvrım qoy',
        d: 'M 102 42 L 80 138 C 78 146, 66 146, 64 136',
      },
      {
        label: '2',
        startX: 84,
        startY: 46,
        directionHint: 'Üst hissədən dalğalı papaq çək',
        d: 'M 84 46 C 98 34, 122 38, 138 38',
      },
    ],
  },
  г: {
    char: 'г',
    isUpper: false,
    baseLetter: 'Г',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 74,
        startY: 98,
        directionHint: 'Yuxarı qövslə sağa keç, aşağı en və sağa qarmaq çək',
        d: 'M 74 98 C 84 82, 104 84, 106 94 L 94 138 C 93 146, 108 146, 124 134',
      },
    ],
  },
  В: {
    char: 'В',
    isUpper: true,
    baseLetter: 'В',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 84,
        startY: 38,
        directionHint: 'Sol xətti aşağı endir və kiçik sol qıvrım qoy',
        d: 'M 84 38 L 64 138 C 62 146, 54 144, 56 136',
      },
      {
        label: '2',
        startX: 84,
        startY: 42,
        directionHint: 'Yuxarıdan iki yumru qarın çəkərək aşağıda bağla',
        d: 'M 84 42 C 114 34, 126 52, 118 72 C 110 88, 86 92, 76 92 C 106 92, 126 110, 116 132 C 106 148, 76 146, 70 134',
      },
    ],
  },
  в: {
    char: 'в',
    isUpper: false,
    baseLetter: 'В',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 70,
        startY: 136,
        directionHint: 'Aşağıdan yuxarıya böyük ilgəklə qalx, aşağı en və yumru qarın çək',
        d: 'M 70 136 C 90 110, 118 64, 114 40 C 110 30, 96 38, 92 58 L 76 134 C 74 146, 98 148, 110 136 C 122 122, 116 102, 98 106 C 88 108, 84 120, 92 132',
      },
    ],
  },
  Й: {
    char: 'Й',
    isUpper: true,
    baseLetter: 'Й',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 82,
        startY: 42,
        directionHint: 'Sol xətti aşağı en, qövslə sağa keçib yuxarı qalx',
        d: 'M 82 42 L 64 134 C 62 146, 78 146, 94 124 L 128 42',
      },
      {
        label: '2',
        startX: 128,
        startY: 42,
        directionHint: 'Sağ xətti aşağı en və sağa qarmaqla bitir',
        d: 'M 128 42 L 108 138 C 107 146, 120 146, 134 134',
      },
      {
        label: '3',
        startX: 90,
        startY: 26,
        directionHint: 'Üstünə kiçik qısa qövs (kratkaya) qoy',
        d: 'M 90 26 Q 108 36, 126 24',
      },
    ],
  },
  й: {
    char: 'й',
    isUpper: false,
    baseLetter: 'Й',
    viewBox: '0 0 200 200',
    strokes: [
      {
        label: '1',
        startX: 80,
        startY: 86,
        directionHint: 'Sol xətdən aşağı en, qövslə yuxarı qalx',
        d: 'M 80 86 L 68 136 C 66 146, 80 146, 96 122 L 116 86',
      },
      {
        label: '2',
        startX: 116,
        startY: 86,
        directionHint: 'Sağ xətdən aşağı en və sağa qarmaq çək',
        d: 'M 116 86 L 104 138 C 103 146, 116 146, 130 134',
      },
      {
        label: '3',
        startX: 84,
        startY: 66,
        directionHint: 'Üstünə kiçik qövs qoy',
        d: 'M 84 66 Q 100 76, 116 64',
      },
    ],
  },
};
