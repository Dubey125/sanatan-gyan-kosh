// src/utils/kundaliMilan.js
// Classical Parashari 36-Guna Ashtakoota Kundali Milan Engine

import { RASHIS, NAKSHATRAS } from './kundaliEngine';

const RASHI_VARNA = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3];
const VARNA_LABEL = ['शूद्र', 'वैश्य', 'क्षत्रिय', 'ब्राह्मण'];

const RASHI_VASHYA = [0, 0, 1, 2, 3, 1, 1, 4, 1, 2, 1, 2];
const VASHYA_LABEL = ['चतुष्पाद', 'मानव', 'जलचर', 'वनचर', 'कीट'];
const VASHYA_MATRIX = [
  [2, 0.5, 1, 0, 1],
  [0.5, 2, 0.5, 0, 1],
  [1, 1, 2, 1, 1],
  [0, 0, 1, 2, 0],
  [1, 1, 1, 0, 2],
];

const YONI_LIST = [
  'अश्व', 'गज', 'मेष', 'सर्प', 'श्वान', 'मार्जार', 'मूषक',
  'गौ', 'महिष', 'व्याघ्र', 'मृग', 'वानर', 'नकुल', 'सिंह',
];
const YONI_ENEMIES = new Set([
  'अश्व-महिष', 'महिष-अश्व',
  'गज-सिंह', 'सिंह-गज',
  'मेष-वानर', 'वानर-मेष',
  'सर्प-नकुल', 'नकुल-सर्प',
  'श्वान-मृग', 'मृग-श्वान',
  'मार्जार-मूषक', 'मूषक-मार्जार',
  'गौ-व्याघ्र', 'व्याघ्र-गौ',
]);

const PLANET_REL = {
  'सूर्य': { 'सूर्य': 2, 'चंद्र': 2, 'मंगल': 2, 'बुध': 1, 'गुरु': 2, 'शुक्र': 0, 'शनि': 0 },
  'चंद्र': { 'सूर्य': 2, 'चंद्र': 2, 'मंगल': 1, 'बुध': 2, 'गुरु': 1, 'शुक्र': 1, 'शनि': 1 },
  'मंगल': { 'सूर्य': 2, 'चंद्र': 2, 'मंगल': 2, 'बुध': 0, 'गुरु': 2, 'शुक्र': 1, 'शनि': 1 },
  'बुध': { 'सूर्य': 2, 'चंद्र': 0, 'मंगल': 1, 'बुध': 2, 'गुरु': 1, 'शुक्र': 2, 'शनि': 1 },
  'गुरु': { 'सूर्य': 2, 'चंद्र': 2, 'मंगल': 2, 'बुध': 0, 'गुरु': 2, 'शुक्र': 0, 'शनि': 1 },
  'शुक्र': { 'सूर्य': 0, 'चंद्र': 0, 'मंगल': 1, 'बुध': 2, 'गुरु': 1, 'शुक्र': 2, 'शनि': 2 },
  'शनि': { 'सूर्य': 0, 'चंद्र': 0, 'मंगल': 0, 'बुध': 2, 'गुरु': 1, 'शुक्र': 2, 'शनि': 2 },
};

const GANA_IDX = { 'देव': 0, 'मनुष्य': 1, 'राक्षस': 2 };
const GANA_MATRIX = [
  [6, 6, 1],
  [5, 6, 0],
  [1, 0, 6],
];

export function computeAshtakootaMilan(boyKundali, girlKundali) {
  const bMoon = boyKundali.planets.find((p) => p.key === 'moon');
  const gMoon = girlKundali.planets.find((p) => p.key === 'moon');

  const bRashi = bMoon.rashiIdx;
  const gRashi = gMoon.rashiIdx;
  const bNakIdx = bMoon.nakshatraIdx;
  const gNakIdx = gMoon.nakshatraIdx;

  const bNak = NAKSHATRAS[bNakIdx];
  const gNak = NAKSHATRAS[gNakIdx];

  const bVarna = RASHI_VARNA[bRashi];
  const gVarna = RASHI_VARNA[gRashi];
  const varnaScore = bVarna >= gVarna ? 1 : 0;

  const bVashya = RASHI_VASHYA[bRashi];
  const gVashya = RASHI_VASHYA[gRashi];
  const vashyaScore = VASHYA_MATRIX[bVashya][gVashya];

  const badTaras = [3, 5, 7];
  const countBtoG = (((gNakIdx - bNakIdx + 27) % 27) % 9) + 1;
  const countGtoB = (((bNakIdx - gNakIdx + 27) % 27) % 9) + 1;
  const ok1 = !badTaras.includes(countBtoG);
  const ok2 = !badTaras.includes(countGtoB);
  const taraScore = ok1 && ok2 ? 3 : ok1 || ok2 ? 1.5 : 0;

  let yoniScore = 2;
  if (bNak.yoni === gNak.yoni) yoniScore = 4;
  else if (YONI_ENEMIES.has(`${bNak.yoni}-${gNak.yoni}`)) yoniScore = 0;
  else if (Math.abs(YONI_LIST.indexOf(bNak.yoni) - YONI_LIST.indexOf(gNak.yoni)) <= 2) {
    yoniScore = 3;
  }

  const bLord = RASHIS[bRashi].lord;
  const gLord = RASHIS[gRashi].lord;
  const r1 = PLANET_REL[bLord][gLord];
  const r2 = PLANET_REL[gLord][bLord];
  let maitriScore = 0;
  if (bLord === gLord || (r1 === 2 && r2 === 2)) maitriScore = 5;
  else if ((r1 === 2 && r2 === 1) || (r1 === 1 && r2 === 2)) maitriScore = 4;
  else if (r1 === 1 && r2 === 1) maitriScore = 3;
  else if ((r1 === 2 && r2 === 0) || (r1 === 0 && r2 === 2)) maitriScore = 1;
  else if ((r1 === 1 && r2 === 0) || (r1 === 0 && r2 === 1)) maitriScore = 0.5;

  const ganaScore = GANA_MATRIX[GANA_IDX[bNak.gana]][GANA_IDX[gNak.gana]];

  const diffBG = ((gRashi - bRashi + 12) % 12) + 1;
  const badBhakoot = [2, 12, 5, 9, 6, 8].includes(diffBG);
  const bhakootScore = !badBhakoot ? 7 : maitriScore >= 4 ? 7 : 0;

  const sameNadi = bNak.nadi === gNak.nadi;
  const nadiException =
    sameNadi &&
    ((bRashi === gRashi && bNakIdx !== gNakIdx) ||
      (bNakIdx === gNakIdx && bRashi !== gRashi));
  const nadiScore = !sameNadi ? 8 : nadiException ? 8 : 0;

  const kootas = [
    {
      name: 'वर्ण (Varna)',
      max: 1,
      score: varnaScore,
      boy: VARNA_LABEL[bVarna],
      girl: VARNA_LABEL[gVarna],
      meaning: 'कार्य-प्रवृत्ति, मूल स्वभाव और आध्यात्मिक सामंजस्य।',
    },
    {
      name: 'वश्य (Vashya)',
      max: 2,
      score: vashyaScore,
      boy: VASHYA_LABEL[bVashya],
      girl: VASHYA_LABEL[gVashya],
      meaning: 'पारस्परिक आकर्षण, सहयोग और अनुकूलन क्षमता।',
    },
    {
      name: 'तारा (Tara)',
      max: 3,
      score: taraScore,
      boy: bNak.name,
      girl: gNak.name,
      meaning: 'जन्म नक्षत्रों के बीच भाग्य, स्वास्थ्य और दीर्घायु का तालमेल।',
    },
    {
      name: 'योनि (Yoni)',
      max: 4,
      score: yoniScore,
      boy: bNak.yoni,
      girl: gNak.yoni,
      meaning: 'स्वभावगत निकटता, स्नेह और दांपत्य अनुकूलता।',
    },
    {
      name: 'ग्रह मैत्री (Graha Maitri)',
      max: 5,
      score: maitriScore,
      boy: `${RASHIS[bRashi].name} (${bLord})`,
      girl: `${RASHIS[gRashi].name} (${gLord})`,
      meaning: 'मानसिक स्तर, विचारों की समरसता और मित्रता।',
    },
    {
      name: 'गण (Gana)',
      max: 6,
      score: ganaScore,
      boy: `${bNak.gana} गण`,
      girl: `${gNak.gana} गण`,
      meaning: 'दैनिक आचरण, व्यवहार और स्वभाव का मेल।',
    },
    {
      name: 'भकूट (Bhakoot)',
      max: 7,
      score: bhakootScore,
      boy: RASHIS[bRashi].name,
      girl: RASHIS[gRashi].name,
      meaning: 'पारिवारिक समृद्धि, आर्थिक संतुलन और संतान सुख।',
    },
    {
      name: 'नाड़ी (Nadi)',
      max: 8,
      score: nadiScore,
      boy: `${bNak.nadi} नाड़ी`,
      girl: `${gNak.nadi} नाड़ी`,
      meaning: 'स्वास्थ्य, ऊर्जा-संतुलन और वंश-निरंतरता (सर्वाधिक 8 अंक)।',
    },
  ];

  const totalScore = kootas.reduce((acc, k) => acc + k.score, 0);

  let verdict = 'सामान्य / विचारणीय मिलान';
  if (totalScore >= 28) verdict = 'उत्तम मिलान (अत्यंत शुभ)';
  else if (totalScore >= 21) verdict = 'श्रेष्ठ एवं शुभ मिलान';
  else if (totalScore >= 18) verdict = 'स्वीकार्य एवं मध्यम मिलान';
  else verdict = 'कम गुण — विद्वान परामर्श आवश्यक';

  const bManglikEff =
    boyKundali.manglikSummary.isManglikRaw &&
    !boyKundali.manglikSummary.manglikCancelled;
  const gManglikEff =
    girlKundali.manglikSummary.isManglikRaw &&
    !girlKundali.manglikSummary.manglikCancelled;
  const manglikCompatible = bManglikEff === gManglikEff;

  return {
    totalScore,
    maxScore: 36,
    verdict,
    kootas,
    nadiDosha: nadiScore === 0,
    bhakootDosha: bhakootScore === 0,
    manglikCompatible,
    manglikNote: manglikCompatible
      ? bManglikEff
        ? 'दोनों कुंडलियों में मंगल प्रभाव समान होने से मांगलिक संतुलन बन रहा है।'
        : 'दोनों कुंडलियों में प्रभावी मांगलिक दोष नहीं है — यह अनुकूल स्थिति है।'
      : 'एक कुंडली में मांगलिक प्रभाव और दूसरी में न होने के कारण योग्य ज्योतिषी से विस्तृत परिहार जाँच कराएँ।',
  };
}