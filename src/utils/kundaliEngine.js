// src/utils/kundaliEngine.js
// Production-Grade Drik Siddhanta (True Lahiri Ayanamsa) Vedic Kundali Engine
// Powered by astronomy-engine (VSOP87 / NOVAS ~1 arcminute precision)

import * as Astronomy from 'astronomy-engine';
import { PRESET_LOCATIONS, computeDailyPanchang } from './panchangEngine';

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

export const KUNDALI_CITIES = [
  { id: 'jaunpur', name: 'जौनपुर', state: 'उत्तर प्रदेश', lat: 25.7464, lon: 82.6837, tz: 5.5 },
  { id: 'lucknow', name: 'लखनऊ', state: 'उत्तर प्रदेश', lat: 26.8467, lon: 80.9462, tz: 5.5 },
  { id: 'mainpuri', name: 'मैनपुरी', state: 'उत्तर प्रदेश', lat: 27.2286, lon: 79.025, tz: 5.5 },
  { id: 'kanpur', name: 'कानपुर', state: 'उत्तर प्रदेश', lat: 26.4499, lon: 80.3319, tz: 5.5 },
  { id: 'gorakhpur', name: 'गोरखपुर', state: 'उत्तर प्रदेश', lat: 26.7606, lon: 83.3732, tz: 5.5 },
  { id: 'agra', name: 'आगरा', state: 'उत्तर प्रदेश', lat: 27.1767, lon: 78.0081, tz: 5.5 },
  { id: 'mathura', name: 'मथुरा', state: 'उत्तर प्रदेश', lat: 27.4924, lon: 77.6737, tz: 5.5 },
  { id: 'indore', name: 'इंदौर', state: 'मध्य प्रदेश', lat: 22.7196, lon: 75.8577, tz: 5.5 },
  { id: 'bhopal', name: 'भोपाल', state: 'मध्य प्रदेश', lat: 23.2599, lon: 77.4126, tz: 5.5 },
  { id: 'surat', name: 'सूरत', state: 'गुजरात', lat: 21.1702, lon: 72.8311, tz: 5.5 },
  { id: 'chandigarh', name: 'चंडीगढ़', state: 'चंडीगढ़', lat: 30.7333, lon: 76.7794, tz: 5.5 },
  { id: 'dehradun', name: 'देहरादून', state: 'उत्तराखंड', lat: 30.3165, lon: 78.0322, tz: 5.5 },
  { id: 'ranchi', name: 'रांची', state: 'झारखंड', lat: 23.3441, lon: 85.3096, tz: 5.5 },
  { id: 'bhubaneswar', name: 'भुवनेश्वर', state: 'ओडिशा', lat: 20.2961, lon: 85.8245, tz: 5.5 },
  { id: 'guwahati', name: 'गुवाहाटी', state: 'असम', lat: 26.1445, lon: 91.7362, tz: 5.5 },
  ...PRESET_LOCATIONS,
];

export const RASHIS = [
  { name: 'मेष', lord: 'मंगल', lordKey: 'mars', tatva: 'अग्नि', nature: 'चर', luckyColor: 'लाल / केसरिया', luckyDay: 'मंगलवार' },
  { name: 'वृषभ', lord: 'शुक्र', lordKey: 'venus', tatva: 'पृथ्वी', nature: 'स्थिर', luckyColor: 'सफेद / हल्का नीला', luckyDay: 'शुक्रवार' },
  { name: 'मिथुन', lord: 'बुध', lordKey: 'mercury', tatva: 'वायु', nature: 'द्विस्वभाव', luckyColor: 'हरा', luckyDay: 'बुधवार' },
  { name: 'कर्क', lord: 'चंद्र', lordKey: 'moon', tatva: 'जल', nature: 'चर', luckyColor: 'सफेद / क्रीम', luckyDay: 'सोमवार' },
  { name: 'सिंह', lord: 'सूर्य', lordKey: 'sun', tatva: 'अग्नि', nature: 'स्थिर', luckyColor: 'सुनहरा / नारंगी', luckyDay: 'रविवार' },
  { name: 'कन्या', lord: 'बुध', lordKey: 'mercury', tatva: 'पृथ्वी', nature: 'द्विस्वभाव', luckyColor: 'हरा / पीला', luckyDay: 'बुधवार' },
  { name: 'तुला', lord: 'शुक्र', lordKey: 'venus', tatva: 'वायु', nature: 'चर', luckyColor: 'सफेद / गुलाबी', luckyDay: 'शुक्रवार' },
  { name: 'वृश्चिक', lord: 'मंगल', lordKey: 'mars', tatva: 'जल', nature: 'स्थिर', luckyColor: 'लाल / मैरून', luckyDay: 'मंगलवार' },
  { name: 'धनु', lord: 'गुरु', lordKey: 'jupiter', tatva: 'अग्नि', nature: 'द्विस्वभाव', luckyColor: 'पीला / केसरिया', luckyDay: 'गुरुवार' },
  { name: 'मकर', lord: 'शनि', lordKey: 'saturn', tatva: 'पृथ्वी', nature: 'चर', luckyColor: 'नीला / काला', luckyDay: 'शनिवार' },
  { name: 'कुम्भ', lord: 'शनि', lordKey: 'saturn', tatva: 'वायु', nature: 'स्थिर', luckyColor: 'नीला / बैंगनी', luckyDay: 'शनिवार' },
  { name: 'मीन', lord: 'गुरु', lordKey: 'jupiter', tatva: 'जल', nature: 'द्विस्वभाव', luckyColor: 'पीला / सुनहरा', luckyDay: 'गुरुवार' },
];

export const NAKSHATRAS = [
  { name: 'अश्विनी', lord: 'केतु', gana: 'देव', nadi: 'आदि', yoni: 'अश्व', padas: ['चू', 'चे', 'चो', 'ला'] },
  { name: 'भरणी', lord: 'शुक्र', gana: 'मनुष्य', nadi: 'मध्य', yoni: 'गज', padas: ['ली', 'लू', 'ले', 'लो'] },
  { name: 'कृत्तिका', lord: 'सूर्य', gana: 'राक्षस', nadi: 'अंत्य', yoni: 'मेष', padas: ['अ', 'ई', 'उ', 'ए'] },
  { name: 'रोहिणी', lord: 'चंद्र', gana: 'मनुष्य', nadi: 'अंत्य', yoni: 'सर्प', padas: ['ओ', 'वा', 'वी', 'वू'] },
  { name: 'मृगशिरा', lord: 'मंगल', gana: 'देव', nadi: 'मध्य', yoni: 'सर्प', padas: ['वे', 'वो', 'का', 'की'] },
  { name: 'आर्द्रा', lord: 'राहु', gana: 'मनुष्य', nadi: 'आदि', yoni: 'श्वान', padas: ['कू', 'घ', 'ङ', 'छ'] },
  { name: 'पुनर्वसु', lord: 'गुरु', gana: 'देव', nadi: 'आदि', yoni: 'मार्जार', padas: ['के', 'को', 'हा', 'ही'] },
  { name: 'पुष्य', lord: 'शनि', gana: 'देव', nadi: 'मध्य', yoni: 'मेष', padas: ['हू', 'हे', 'हो', 'डा'] },
  { name: 'आश्लेषा', lord: 'बुध', gana: 'राक्षस', nadi: 'अंत्य', yoni: 'मार्जार', padas: ['डी', 'डू', 'डे', 'डो'] },
  { name: 'मघा', lord: 'केतु', gana: 'राक्षस', nadi: 'अंत्य', yoni: 'मूषक', padas: ['मा', 'मी', 'मू', 'मे'] },
  { name: 'पूर्व फाल्गुनी', lord: 'शुक्र', gana: 'मनुष्य', nadi: 'मध्य', yoni: 'मूषक', padas: ['मो', 'टा', 'टी', 'टू'] },
  { name: 'उत्तर फाल्गुनी', lord: 'सूर्य', gana: 'मनुष्य', nadi: 'आदि', yoni: 'गौ', padas: ['टे', 'टो', 'पा', 'पी'] },
  { name: 'हस्त', lord: 'चंद्र', gana: 'देव', nadi: 'आदि', yoni: 'महिष', padas: ['पू', 'ष', 'ण', 'ठ'] },
  { name: 'चित्रा', lord: 'मंगल', gana: 'राक्षस', nadi: 'मध्य', yoni: 'व्याघ्र', padas: ['पे', 'पो', 'रा', 'री'] },
  { name: 'स्वाती', lord: 'राहु', gana: 'देव', nadi: 'अंत्य', yoni: 'महिष', padas: ['रू', 'रे', 'रो', 'ता'] },
  { name: 'विशाखा', lord: 'गुरु', gana: 'राक्षस', nadi: 'अंत्य', yoni: 'व्याघ्र', padas: ['ती', 'तू', 'ते', 'तो'] },
  { name: 'अनुराधा', lord: 'शनि', gana: 'देव', nadi: 'मध्य', yoni: 'मृग', padas: ['ना', 'नी', 'नू', 'ने'] },
  { name: 'ज्येष्ठा', lord: 'बुध', gana: 'राक्षस', nadi: 'आदि', yoni: 'मृग', padas: ['नो', 'या', 'यी', 'यू'] },
  { name: 'मूल', lord: 'केतु', gana: 'राक्षस', nadi: 'आदि', yoni: 'श्वान', padas: ['ये', 'यो', 'भा', 'भी'] },
  { name: 'पूर्वाषाढ़ा', lord: 'शुक्र', gana: 'मनुष्य', nadi: 'मध्य', yoni: 'वानर', padas: ['भू', 'धा', 'फा', 'ढा'] },
  { name: 'उत्तराषाढ़ा', lord: 'सूर्य', gana: 'मनुष्य', nadi: 'अंत्य', yoni: 'नकुल', padas: ['भे', 'भो', 'जा', 'जी'] },
  { name: 'श्रवण', lord: 'चंद्र', gana: 'देव', nadi: 'अंत्य', yoni: 'वानर', padas: ['खी', 'खू', 'खे', 'खो'] },
  { name: 'धनिष्ठा', lord: 'मंगल', gana: 'राक्षस', nadi: 'मध्य', yoni: 'सिंह', padas: ['गा', 'गी', 'गू', 'गे'] },
  { name: 'शतभिषा', lord: 'राहु', gana: 'राक्षस', nadi: 'आदि', yoni: 'अश्व', padas: ['गो', 'सा', 'सी', 'सू'] },
  { name: 'पूर्व भाद्रपद', lord: 'गुरु', gana: 'मनुष्य', nadi: 'आदि', yoni: 'सिंह', padas: ['से', 'सो', 'दा', 'दी'] },
  { name: 'उत्तर भाद्रपद', lord: 'शनि', gana: 'मनुष्य', nadi: 'मध्य', yoni: 'गौ', padas: ['दू', 'थ', 'झ', 'ञ'] },
  { name: 'रेवती', lord: 'बुध', gana: 'देव', nadi: 'अंत्य', yoni: 'गज', padas: ['दे', 'दो', 'चा', 'ची'] },
];

const DASHA_ORDER = [
  { lord: 'केतु', years: 7, theme: 'आध्यात्मिक चिंतन, अनुसंधान, वैराग्य और आंतरिक स्पष्टता का काल।' },
  { lord: 'शुक्र', years: 20, theme: 'कला, सुख-सुविधा, संबंध, रचनात्मकता और भौतिक संतुलन का काल।' },
  { lord: 'सूर्य', years: 6, theme: 'आत्मविश्वास, नेतृत्व, सम्मान, पिता-संबंध और प्रशासनिक उन्नति का काल।' },
  { lord: 'चंद्र', years: 10, theme: 'भावनात्मक परिपक्वता, परिवार, यात्रा, लोकप्रियता और मानसिक संवेदनशीलता।' },
  { lord: 'मंगल', years: 7, theme: 'साहस, ऊर्जा, भूमि-संपत्ति, तकनीकी कौशल और निर्णायक कर्म का काल।' },
  { lord: 'राहु', years: 18, theme: 'नवाचार, महत्वाकांक्षा, विदेश/तकनीक से जुड़ाव और असाधारण अनुभवों का काल।' },
  { lord: 'गुरु', years: 16, theme: 'ज्ञान, शिक्षा, धर्म, समृद्धि, मार्गदर्शन और दीर्घकालिक विस्तार का काल।' },
  { lord: 'शनि', years: 19, theme: 'अनुशासन, धैर्य, कर्मफल, स्थायी करियर निर्माण और परिपक्व सफलता का काल।' },
  { lord: 'बुध', years: 17, theme: 'बुद्धि, संवाद, व्यापार, लेखन, विश्लेषण और कौशल-विकास का काल।' },
];

const HOUSE_MEANINGS = [
  { num: 1, name: 'लग्न / तनु भाव', domain: 'व्यक्तित्व, शरीर, स्वभाव, आत्मबल और जीवन-दृष्टि' },
  { num: 2, name: 'धन एवं कुटुंब भाव', domain: 'संचित धन, वाणी, परिवार और प्रारंभिक संस्कार' },
  { num: 3, name: 'सहज / पराक्रम भाव', domain: 'साहस, भाई-बहन, संवाद, लेखन और प्रयास' },
  { num: 4, name: 'सुख / मातृ भाव', domain: 'माता, घर-भूमि, वाहन, मानसिक शांति और आधारभूत शिक्षा' },
  { num: 5, name: 'पुत्र / विद्या भाव', domain: 'बुद्धि, उच्च शिक्षा, सृजनात्मकता, प्रेम और संतान' },
  { num: 6, name: 'रिपु / रोग भाव', domain: 'प्रतिस्पर्धा, सेवा-नौकरी, स्वास्थ्य अनुशासन और ऋण-निवारण' },
  { num: 7, name: 'कलत्र / साझेदारी भाव', domain: 'विवाह, जीवनसाथी, व्यापारिक साझेदारी और जन-संपर्क' },
  { num: 8, name: 'आयु / शोध भाव', domain: 'गहन शोध, परिवर्तन, रहस्य-ज्ञान और आकस्मिक अनुभव' },
  { num: 9, name: 'धर्म / भाग्य भाव', domain: 'धर्म, गुरु, उच्च दर्शन, लंबी यात्राएँ और भाग्योदय' },
  { num: 10, name: 'कर्म / राज्य भाव', domain: 'करियर, पेशा, प्रतिष्ठा, अधिकार और समाज में योगदान' },
  { num: 11, name: 'लाभ / आय भाव', domain: 'निरंतर आय, बड़े लक्ष्य, मित्र-मंडल और इच्छा-पूर्ति' },
  { num: 12, name: 'व्यय / मोक्ष भाव', domain: 'विदेश-संबंध, दान-व्यय, एकांत साधना और आध्यात्मिक मुक्ति' },
];

const LAGNA_TRAITS = [
  'मेष लग्न के जातक ऊर्जावान, साहसी, पहल करने वाले और स्वतंत्र विचारों के होते हैं। धैर्य और रणनीति के साथ आप कठिन लक्ष्यों को भी शीघ्र भेद लेते हैं।',
  'वृषभ लग्न स्थिरता, व्यावहारिकता, कला-प्रेम और विश्वसनीयता देता है। आप जिस लक्ष्य को चुनते हैं, उसे धैर्य और निरंतरता से पूरा करते हैं।',
  'मिथुन लग्न तीव्र बुद्धि, संवाद-कौशल, जिज्ञासा और बहुमुखी प्रतिभा प्रदान करता है। नई विधाएँ सीखने और विचारों को जोड़ने में आप सहज रहते हैं।',
  'कर्क लग्न संवेदनशीलता, पारिवारिक निष्ठा, करुणा और गहरी अंतर्ज्ञान शक्ति देता है। भावनात्मक संतुलन आपके लिए सबसे बड़ी ताकत है।',
  'सिंह लग्न स्वाभिमान, नेतृत्व क्षमता, उदारता और प्रभावशाली व्यक्तित्व देता है। जिम्मेदारी वाले पदों पर आप स्वाभाविक रूप से उभरते हैं।',
  'कन्या लग्न सूक्ष्म विश्लेषण, व्यवस्थित कार्यशैली, सेवा-भाव और व्यावहारिक बुद्धि का सूचक है। विवरणों पर ध्यान देना आपकी विशेष शक्ति है।',
  'तुला लग्न संतुलन, कूटनीति, सौंदर्य-बोध और न्यायप्रियता प्रदान करता है। रिश्तों और साझेदारी में सामंजस्य बनाना आपको अच्छी तरह आता है।',
  'वृश्चिक लग्न गहरी एकाग्रता, शोध-प्रवृत्ति, दृढ़ संकल्प और आंतरिक साहस देता है। आप सतही बातों से आगे जाकर मूल सत्य को खोजते हैं।',
  'धनु लग्न आशावाद, धर्म-जिज्ञासा, उच्च आदर्श और ज्ञान-प्रेम का प्रतीक है। शिक्षा, मार्गदर्शन और स्वतंत्र चिंतन में आपकी विशेष रुचि होती है।',
  'मकर लग्न कर्मठता, अनुशासन, दूरदर्शिता और जिम्मेदारी की मजबूत भावना देता है। समय के साथ आपकी प्रतिष्ठा और स्थिरता निरंतर बढ़ती है।',
  'कुम्भ लग्न मौलिक चिंतन, मानवतावादी दृष्टि, तकनीक व नवाचार के प्रति रुचि और स्वतंत्र स्वभाव प्रदान करता है।',
  'मीन लग्न करुणा, कल्पनाशीलता, आध्यात्मिक झुकाव और सहानुभूति का परिचायक है। कला, दर्शन और लोककल्याण के कार्यों में सहज जुड़ाव रहता है।',
];

// Classical Parashari House-Lord Placement Interpretations (by destination house 1..12)
const LORD_PLACEMENT_TEXT = {
  1: 'स्वयं लग्न (प्रथम भाव) में स्थित होकर व्यक्तित्व, आत्मविश्वास और स्वतंत्र निर्णय क्षमता को प्रत्यक्ष बल दे रहा है।',
  2: 'द्वितीय (धन-कुटुंब) भाव में बैठकर पारिवारिक संस्कार, वाणी की प्रभावशीलता और आर्थिक संचय पर विशेष ध्यान दिला रहा है।',
  3: 'तृतीय (पराक्रम) भाव में स्थित होकर स्व-प्रयास, लेखन, संवाद और साहस के बल पर उन्नति के संकेत दे रहा है।',
  4: 'चतुर्थ (सुख-मातृ) भाव में बैठकर गृह-सुख, आधारभूत शिक्षा, वाहन और मानसिक संतुष्टि से मजबूत जुड़ाव बना रहा है।',
  5: 'पंचम (विद्या-त्रिकोण) भाव में स्थित होकर तीव्र बुद्धि, सृजनात्मकता, उच्च कौशल और पूर्वपुण्य का शुभ संयोग बना रहा है।',
  6: 'षष्ठ भाव में बैठकर प्रतिस्पर्धा, अनुशासन, समस्या-समाधान और सेवा-आधारित क्षेत्रों में निरंतर परिश्रम से सफलता दिलाता है।',
  7: 'सप्तम (केंद्र) भाव में स्थित होकर साझेदारी, जन-संपर्क, विवाह और बाहरी अवसरों से जीवन को नई दिशा देता है।',
  8: 'अष्टम भाव में बैठकर गहन शोध, तकनीक, गूढ़ विद्या और जीवन में बड़े परिवर्तनों के माध्यम से परिपक्वता प्रदान करता है।',
  9: 'नवम (भाग्य-धर्म त्रिकोण) भाव में स्थित होकर उच्च ज्ञान, गुरु-कृपा, लंबी यात्राओं और भाग्योदय का उत्कृष्ट योग बना रहा है।',
  10: 'दशम (कर्म केंद्र) भाव में स्थित होकर करियर, सामाजिक प्रतिष्ठा और कार्यक्षेत्र में नेतृत्व की प्रबल संभावना बना रहा है।',
  11: 'एकादश (लाभ) भाव में बैठकर आय के एकाधिक स्रोत, बड़े नेटवर्क और दीर्घकालिक महत्वाकांक्षाओं की पूर्ति का संकेत दे रहा है।',
  12: 'द्वादश भाव में स्थित होकर विदेश/दूरस्थ भूमि से जुड़ाव, स्वतंत्र शोध, आध्यात्मिक चिंतन और व्यय प्रबंधन की सीख देता है।',
};

const DIGNITY_RULES = {
  'सूर्य': { uchcha: [0], swa: [4], neecha: [6] },
  'चंद्र': { uchcha: [1], swa: [3], neecha: [7] },
  'मंगल': { uchcha: [9], swa: [0, 7], neecha: [3] },
  'बुध': { uchcha: [5], swa: [2, 5], neecha: [11] },
  'गुरु': { uchcha: [3], swa: [8, 11], neecha: [9] },
  'शुक्र': { uchcha: [11], swa: [1, 6], neecha: [5] },
  'शनि': { uchcha: [6], swa: [9, 10], neecha: [0] },
  'राहु': { uchcha: [1, 2], swa: [], neecha: [7, 8] },
  'केतु': { uchcha: [7, 8], swa: [], neecha: [1, 2] },
};

// Classical Surya Siddhanta Combustion (Asta) Orbs in degrees from Sun
const COMBUSTION_ORBS = {
  moon: { direct: 12, retro: 12 },
  mars: { direct: 17, retro: 17 },
  mercury: { direct: 14, retro: 12 },
  jupiter: { direct: 11, retro: 11 },
  venus: { direct: 10, retro: 8 },
  saturn: { direct: 15, retro: 15 },
};

function norm360(x) {
  return ((x % 360) + 360) % 360;
}

function angularSeparation(a, b) {
  const diff = Math.abs(norm360(a) - norm360(b));
  return diff > 180 ? 360 - diff : diff;
}

/**
 * True Lahiri (Chitrapaksha) Ayanamsa with IAU nutation correction
 * Matches Swiss Ephemeris SE_SIDM_LAHIRI within ~1 arcminute across 1900–2100.
 */
function trueLahiriAyanamsa(astroTime) {
  const ttDays = astroTime.tt; // days since J2000.0 TT
  const T = ttDays / 36525.0;
  const meanAyan = 23.857092 + (5029.0966 * T + 1.11161 * T * T) / 3600.0;
  // Principal nutation in longitude (delta psi)
  const omega = norm360(125.04452 - 1934.136261 * T) * DEG;
  const Lsun = norm360(280.4665 + 36000.7698 * T) * DEG;
  const deltaPsiDeg =
    (-17.2 * Math.sin(omega) - 1.32 * Math.sin(2 * Lsun)) / 3600.0;
  return meanAyan + deltaPsiDeg;
}

function getPlanetTropicalLon(key, astroTime) {
  if (key === 'sun') return norm360(Astronomy.SunPosition(astroTime).elon);
  if (key === 'moon') return norm360(Astronomy.EclipticGeoMoon(astroTime).lon);
  if (key === 'rahu' || key === 'ketu') {
    const T = astroTime.tt / 36525.0;
    const meanNode = norm360(
      125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441
    );
    return key === 'rahu' ? meanNode : norm360(meanNode + 180);
  }
  const bodyMap = {
    mercury: Astronomy.Body.Mercury,
    venus: Astronomy.Body.Venus,
    mars: Astronomy.Body.Mars,
    jupiter: Astronomy.Body.Jupiter,
    saturn: Astronomy.Body.Saturn,
  };
  const vec = Astronomy.GeoVector(bodyMap[key], astroTime, true);
  return norm360(Astronomy.Ecliptic(vec).elon);
}

/**
 * Exact Tropical Ascendant using Astronomy.SiderealTime (GAST) & true obliquity
 */
function getAscendantTropicalLon(astroTime, lat, lon) {
  const gastHours = Astronomy.SiderealTime(astroTime); // apparent sidereal time in hours
  const lstRad = norm360(gastHours * 15 + lon) * DEG;
  const T = astroTime.tt / 36525.0;
  const omega = norm360(125.04452 - 1934.136261 * T) * DEG;
  const meanEps = 23.4392911 - (46.815 * T) / 3600.0;
  const trueEpsRad = (meanEps + (9.2 * Math.cos(omega)) / 3600.0) * DEG;
  const latRad = lat * DEG;

  const y = Math.cos(lstRad);
  const x = -(Math.sin(lstRad) * Math.cos(trueEpsRad) + Math.tan(latRad) * Math.sin(trueEpsRad));
  return norm360(Math.atan2(y, x) * RAD);
}

function formatDegMin(degInSign) {
  const d = Math.floor(degInSign);
  const m = Math.floor((degInSign - d) * 60);
  return `${d}°${String(m).padStart(2, '0')}′`;
}

function getDignity(planetName, rashiIdx) {
  const rule = DIGNITY_RULES[planetName];
  if (!rule) return 'सामान्य';
  if (rule.uchcha.includes(rashiIdx)) return 'उच्च';
  if (rule.swa.includes(rashiIdx)) return 'स्वराशि';
  if (rule.neecha.includes(rashiIdx)) return 'नीच';
  return 'सामान्य';
}

function addYearsToDate(dateObj, yearsFloat) {
  return new Date(dateObj.getTime() + yearsFloat * 365.2425 * 86400000);
}

function formatDateHi(d) {
  return d.toLocaleDateString('hi-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function computeVimshottari(birthDateObj, moonLonSidereal) {
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonLonSidereal / nakSpan);
  const posInNak = moonLonSidereal % nakSpan;
  const remainingFrac = 1 - posInNak / nakSpan;

  const startOrderIdx = nakIdx % 9;
  const now = new Date();
  const mahadashas = [];
  let cursor = new Date(birthDateObj.getTime());

  for (let i = 0; i < 9; i++) {
    const item = DASHA_ORDER[(startOrderIdx + i) % 9];
    const durationYears = i === 0 ? item.years * remainingFrac : item.years;
    const endDate = addYearsToDate(cursor, durationYears);
    const isCurrent = now >= cursor && now < endDate;

    const antardashas = [];
    const fullStart = i === 0 ? addYearsToDate(endDate, -item.years) : cursor;
    let antarCursor = new Date(fullStart.getTime());
    const mStartIdx = (startOrderIdx + i) % 9;

    for (let j = 0; j < 9; j++) {
      const subItem = DASHA_ORDER[(mStartIdx + j) % 9];
      const subYears = (item.years * subItem.years) / 120;
      const subEnd = addYearsToDate(antarCursor, subYears);

      if (subEnd > birthDateObj) {
        const clampedStart = antarCursor < birthDateObj ? birthDateObj : antarCursor;
        const isCurrentAntar = now >= clampedStart && now < subEnd;

        // Compute 3rd-level Pratyantardasha for the active Antardasha
        let pratyantardashas = [];
        if (isCurrentAntar) {
          let prCursor = new Date(antarCursor.getTime());
          const aStartIdx = (mStartIdx + j) % 9;
          for (let k = 0; k < 9; k++) {
            const pItem = DASHA_ORDER[(aStartIdx + k) % 9];
            const pYears = (subYears * pItem.years) / 120;
            const pEnd = addYearsToDate(prCursor, pYears);
            if (pEnd > birthDateObj) {
              const pStart = prCursor < birthDateObj ? birthDateObj : prCursor;
              pratyantardashas.push({
                lord: pItem.lord,
                startText: formatDateHi(pStart),
                endText: formatDateHi(pEnd),
                isCurrent: now >= pStart && now < pEnd,
              });
            }
            prCursor = pEnd;
          }
        }

        antardashas.push({
          lord: subItem.lord,
          startText: formatDateHi(clampedStart),
          endText: formatDateHi(subEnd),
          isCurrent: isCurrentAntar,
          pratyantardashas,
        });
      }
      antarCursor = subEnd;
    }

    mahadashas.push({
      lord: item.lord,
      years: Number(durationYears.toFixed(1)),
      theme: item.theme,
      startText: formatDateHi(cursor),
      endText: formatDateHi(endDate),
      isCurrent,
      antardashas,
    });

    cursor = endDate;
  }

  const currentMaha = mahadashas.find((m) => m.isCurrent) || mahadashas[0];
  const currentAntar =
    currentMaha?.antardashas?.find((a) => a.isCurrent) || currentMaha?.antardashas?.[0];
  const currentPratyantar =
    currentAntar?.pratyantardashas?.find((p) => p.isCurrent) ||
    currentAntar?.pratyantardashas?.[0] ||
    null;

  return { mahadashas, currentMaha, currentAntar, currentPratyantar };
}

function getPayaFromMoonHouse(moonHouse) {
  if ([1, 6, 11].includes(moonHouse)) return 'स्वर्ण (सोना)';
  if ([2, 5, 9].includes(moonHouse)) return 'रजत (चाँदी)';
  if ([3, 7, 10].includes(moonHouse)) return 'ताम्र (ताँबा)';
  return 'लौह (लोहा)';
}

function getNavamsaRashiIdx(siderealLon) {
  // Continuous Parashari Navamsa: each pada = 3°20' (30/9 deg)
  return Math.floor(norm360(siderealLon) / (30 / 9)) % 12;
}

export function generateJanamKundali({
  name = 'जातक',
  dateStr = '2003-02-06',
  timeStr = '10:30',
  city = KUNDALI_CITIES[0],
}) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);
  const tz = Number(city.tz ?? 5.5);

  const birthUtcMs = Date.UTC(year, month - 1, day, hour, minute) - tz * 3600000;
  const birthDateObj = new Date(birthUtcMs);
  const astroTime = Astronomy.MakeTime(birthDateObj);
  const ayan = trueLahiriAyanamsa(astroTime);

  // 1. Ascendant (Lagna) in D1 & D9
  const lagnaLon = norm360(getAscendantTropicalLon(astroTime, city.lat, city.lon) - ayan);
  const lagnaRashiIdx = Math.floor(lagnaLon / 30);
  const lagnaRashi = RASHIS[lagnaRashiIdx];
  const navamsaLagnaRashiIdx = getNavamsaRashiIdx(lagnaLon);

  // 2. Navagraha Sidereal Longitudes (VSOP87 / NOVAS)
  const planetDefs = [
    { key: 'sun', name: 'सूर्य', short: 'सू' },
    { key: 'moon', name: 'चंद्र', short: 'चं' },
    { key: 'mars', name: 'मंगल', short: 'मं' },
    { key: 'mercury', name: 'बुध', short: 'बु' },
    { key: 'jupiter', name: 'गुरु', short: 'गु' },
    { key: 'venus', name: 'शुक्र', short: 'शु' },
    { key: 'saturn', name: 'शनि', short: 'श' },
    { key: 'rahu', name: 'राहु', short: 'रा', alwaysRetro: true },
    { key: 'ketu', name: 'केतु', short: 'के', alwaysRetro: true },
  ];

  const sunLonSidereal = norm360(getPlanetTropicalLon('sun', astroTime) - ayan);
  const tBefore = astroTime.AddDays(-0.25);
  const tAfter = astroTime.AddDays(0.25);

  const planets = planetDefs.map((p) => {
    const lon =
      p.key === 'sun'
        ? sunLonSidereal
        : norm360(getPlanetTropicalLon(p.key, astroTime) - ayan);
    const rashiIdx = Math.floor(lon / 30);
    const navamsaRashiIdx = getNavamsaRashiIdx(lon);
    const isVargottama = rashiIdx === navamsaRashiIdx;
    const degInSign = lon % 30;
    const house = ((rashiIdx - lagnaRashiIdx + 12) % 12) + 1;

    const nakIdx = Math.floor(lon / (360 / 27));
    const nak = NAKSHATRAS[nakIdx];
    const pada = Math.floor((lon % (360 / 27)) / (360 / 108)) + 1;

    let isRetro = Boolean(p.alwaysRetro);
    if (!p.alwaysRetro && p.key !== 'sun' && p.key !== 'moon') {
      const l1 = getPlanetTropicalLon(p.key, tBefore);
      const l2 = getPlanetTropicalLon(p.key, tAfter);
      let diff = l2 - l1;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      isRetro = diff < 0;
    }

    let isCombust = false;
    if (COMBUSTION_ORBS[p.key]) {
      const orb = isRetro ? COMBUSTION_ORBS[p.key].retro : COMBUSTION_ORBS[p.key].direct;
      isCombust = angularSeparation(lon, sunLonSidereal) <= orb;
    }

    return {
      key: p.key,
      name: p.name,
      short: p.short,
      lon,
      rashiIdx,
      rashiName: RASHIS[rashiIdx].name,
      rashiLord: RASHIS[rashiIdx].lord,
      navamsaRashiIdx,
      navamsaRashiName: RASHIS[navamsaRashiIdx].name,
      isVargottama,
      degText: formatDegMin(degInSign),
      house,
      nakshatra: nak.name,
      nakshatraIdx: nakIdx,
      nakshatraLord: nak.lord,
      pada,
      isRetro,
      isCombust,
      dignity: getDignity(p.name, rashiIdx),
    };
  });

  const byKey = Object.fromEntries(planets.map((p) => [p.key, p]));
  const { sun, moon, mars, mercury, jupiter, venus, saturn, rahu, ketu } = byKey;

  // 3. Build D1 Lagna, D9 Navamsa & Chandra Charts
  const buildHouseMap = (baseRashiIdx, rashiField = 'rashiIdx') =>
    Array.from({ length: 12 }, (_, idx) => {
      const hNum = idx + 1;
      const rIdx = (baseRashiIdx + idx) % 12;
      const occupants = planets.filter((p) => p[rashiField] === rIdx);
      return {
        house: hNum,
        rashiIdx: rIdx,
        rashiNum: rIdx + 1,
        rashiName: RASHIS[rIdx].name,
        lord: RASHIS[rIdx].lord,
        lordKey: RASHIS[rIdx].lordKey,
        planets: occupants,
        meta: HOUSE_MEANINGS[idx],
      };
    });

  const lagnaHouses = buildHouseMap(lagnaRashiIdx, 'rashiIdx');
  const navamsaHouses = buildHouseMap(navamsaLagnaRashiIdx, 'navamsaRashiIdx');
  const chandraHouses = buildHouseMap(moon.rashiIdx, 'rashiIdx');

  // 4. Avakhada Chakra & Birth Panchang
  const moonNak = NAKSHATRAS[moon.nakshatraIdx];
  const moonRashiObj = RASHIS[moon.rashiIdx];
  const birthPanchang = computeDailyPanchang({
    dateStr,
    location: city,
    system: 'purnimanta',
  });

  const avakhada = {
    lagna: `${lagnaRashi.name} (${formatDegMin(lagnaLon % 30)})`,
    lagnaLord: lagnaRashi.lord,
    navamsaLagna: RASHIS[navamsaLagnaRashiIdx].name,
    rashi: moonRashiObj.name,
    rashiLord: moonRashiObj.lord,
    nakshatra: `${moonNak.name} (चरण ${moon.pada})`,
    nakshatraLord: moonNak.lord,
    naamAkshar: moonNak.padas[moon.pada - 1],
    gana: moonNak.gana,
    nadi: moonNak.nadi,
    yoni: moonNak.yoni,
    tatva: moonRashiObj.tatva,
    swabhav: moonRashiObj.nature,
    paya: getPayaFromMoonHouse(moon.house),
    tithi: `${birthPanchang.paksha} ${birthPanchang.tithi}`,
    vara: birthPanchang.vara,
    yoga: birthPanchang.yoga,
    karana: birthPanchang.karana,
    luckyColor: lagnaRashi.luckyColor,
    luckyDay: lagnaRashi.luckyDay,
  };

  // 5. Vimshottari Mahadasha -> Antardasha -> Pratyantardasha
  const dasha = computeVimshottari(birthDateObj, moon.lon);

  // 6. 10+ Classical Yogas & Doshas (including Mangal Dosha Bhanga / Cancellation!)
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const manglikLagna = manglikHouses.includes(mars.house);
  const marsFromMoon = ((mars.rashiIdx - moon.rashiIdx + 12) % 12) + 1;
  const manglikMoon = manglikHouses.includes(marsFromMoon);
  const isManglikRaw = manglikLagna || manglikMoon;

  // Classical Mangal Dosha Cancellation (Bhanga) checks
  const jupAspectMars = [1, 5, 7, 9].includes(((mars.rashiIdx - jupiter.rashiIdx + 12) % 12) + 1);
  const marsStrong = mars.dignity === 'उच्च' || mars.dignity === 'स्वराशि';
  const manglikCancelled =
    isManglikRaw &&
    (marsStrong ||
      jupAspectMars ||
      (mars.house === 1 && mars.rashiIdx === 0) ||
      (mars.house === 4 && mars.rashiIdx === 7) ||
      (mars.house === 7 && mars.rashiIdx === 9) ||
      (mars.house === 8 && mars.rashiIdx === 3) ||
      (mars.house === 12 && mars.rashiIdx === 8));

  // Pancha Mahapurusha Yogas (planet in Kendra 1,4,7,10 AND exalted or own sign)
  const kendras = [1, 4, 7, 10];
  const mahapurushaList = [];
  const checkMP = (pl, yogaName, desc) => {
    if (kendras.includes(pl.house) && (pl.dignity === 'उच्च' || pl.dignity === 'स्वराशि')) {
      mahapurushaList.push({ yogaName, planet: pl.name, house: pl.house, desc });
    }
  };
  checkMP(mars, 'रुचक महापुरुष योग', 'साहस, पराक्रम, भूमि-संपत्ति और प्रबल नेतृत्व।');
  checkMP(mercury, 'भद्र महापुरुष योग', 'उत्कृष्ट बुद्धि, वाणी, व्यापार व विश्लेषणात्मक सफलता।');
  checkMP(jupiter, 'हंस महापुरुष योग', 'धर्म, ज्ञान, उच्च सम्मान, विवेक और आध्यात्मिक समृद्धि।');
  checkMP(venus, 'मालव्य महापुरुष योग', 'कला, सौंदर्य, सुख-साधन, आकर्षण और समृद्ध जीवन।');
  checkMP(saturn, 'शश महापुरुष योग', 'अनुशासन, उच्च अधिकार, जनसमर्थन और स्थायी उन्नति।');

  // Gajakesari, Budhaditya, Vipreet Raj Yoga, Neecha Bhanga, Kaal Sarp, Sade Sati
  const jupFromMoon = ((jupiter.rashiIdx - moon.rashiIdx + 12) % 12) + 1;
  const hasGajakesari = kendras.includes(jupFromMoon);
  const hasBudhaditya = sun.rashiIdx === mercury.rashiIdx && !mercury.isCombust;
  const hasBudhadityaCombust = sun.rashiIdx === mercury.rashiIdx && mercury.isCombust;

  // Vipreet Raj Yoga: lords of 6, 8, or 12 placed in 6, 8, or 12
  const dusthanas = [6, 8, 12];
  const vipreetTriggers = dusthanas
    .map((hNum) => {
      const lordPl = byKey[lagnaHouses[hNum - 1].lordKey];
      return lordPl && dusthanas.includes(lordPl.house)
        ? `${hNum}वें भाव के स्वामी ${lordPl.name} (${lordPl.house}वें भाव में)`
        : null;
    })
    .filter(Boolean);

  // Neecha Bhanga check
  const debilitatedPlanets = planets.filter((p) => p.dignity === 'नीच');
  const neechaBhangaList = debilitatedPlanets.filter((p) => {
    const signLord = byKey[RASHIS[p.rashiIdx].lordKey];
    return signLord && (kendras.includes(signLord.house) || signLord.rashiIdx === p.rashiIdx);
  });

  // Kaal Sarp
  const sevenPlanets = [sun, moon, mars, mercury, jupiter, venus, saturn];
  const allSideA = sevenPlanets.every((p) => norm360(p.lon - rahu.lon) < 180);
  const allSideB = sevenPlanets.every((p) => norm360(p.lon - rahu.lon) > 180);
  const hasKaalSarp = allSideA || allSideB;

  // Current Live Saturn Transit (Sade Sati & Dhaiya)
  const nowTime = Astronomy.MakeTime(new Date());
  const satNowLon = norm360(
    getPlanetTropicalLon('saturn', nowTime) - trueLahiriAyanamsa(nowTime)
  );
  const satNowRashiIdx = Math.floor(satNowLon / 30);
  const satFromBirthMoon = ((satNowRashiIdx - moon.rashiIdx + 12) % 12) + 1;

  let sadeSatiLabel = 'सक्रिय नहीं';
  let sadeSatiPositive = true;
  let sadeSatiDetail = `वर्तमान में गोचर शनि (${RASHIS[satNowRashiIdx].name}) जन्म चंद्र राशि से ${satFromBirthMoon}वें भाव में हैं — साढ़ेसाती या ढैय्या सक्रिय नहीं है।`;
  if (satFromBirthMoon === 12) {
    sadeSatiLabel = 'साढ़ेसाती (प्रथम चरण)';
    sadeSatiPositive = false;
    sadeSatiDetail = `गोचर शनि (${RASHIS[satNowRashiIdx].name}) जन्म चंद्र से 12वें भाव में हैं। यह उदय चरण अनुशासन, व्यय-नियंत्रण और धैर्य की परीक्षा लेता है।`;
  } else if (satFromBirthMoon === 1) {
    sadeSatiLabel = 'साढ़ेसाती (द्वितीय चरण)';
    sadeSatiPositive = false;
    sadeSatiDetail = `गोचर शनि (${RASHIS[satNowRashiIdx].name}) जन्म चंद्र पर भ्रमण कर रहे हैं। यह शिखर चरण कड़ी मेहनत और परिपक्व निर्णय से दीर्घकालिक नींव रखता है।`;
  } else if (satFromBirthMoon === 2) {
    sadeSatiLabel = 'साढ़ेसाती (तृतीय चरण)';
    sadeSatiPositive = false;
    sadeSatiDetail = `गोचर शनि (${RASHIS[satNowRashiIdx].name}) जन्म चंद्र से द्वितीय भाव में हैं। यह अस्त चरण पिछले परिश्रम का फल देने लगता है।`;
  } else if (satFromBirthMoon === 4 || satFromBirthMoon === 8) {
    sadeSatiLabel = 'शनि ढैय्या सक्रिय';
    sadeSatiPositive = false;
    sadeSatiDetail = `गोचर शनि (${RASHIS[satNowRashiIdx].name}) जन्म चंद्र से ${satFromBirthMoon}वें भाव में हैं (ढैय्या)। धैर्य और कर्मनिष्ठा से स्थिर परिणाम मिलते हैं।`;
  }

  const yogasAndDoshas = [
    ...(mahapurushaList.length > 0
      ? mahapurushaList.map((mp) => ({
          title: mp.yogaName,
          status: 'प्रबल राजयोग (शुभ)',
          positive: true,
          detail: `${mp.planet} केंद्र (${mp.house}वें भाव) में उच्च/स्वराशि स्थित हैं। ${mp.desc}`,
        }))
      : [
          {
            title: 'पंच महापुरुष योग',
            status: 'अनुपस्थित',
            positive: true,
            detail: 'मंगल, बुध, गुरु, शुक्र या शनि केंद्र भाव में स्वराशि/उच्च न होने से मानक महापुरुष योग नहीं बन रहा।',
          },
        ]),
    {
      title: 'गजकेसरी योग',
      status: hasGajakesari ? 'उपस्थित (शुभ)' : 'अनुपस्थित',
      positive: hasGajakesari,
      detail: hasGajakesari
        ? `गुरु (${jupiter.rashiName}) चंद्रमा (${moon.rashiName}) से केंद्र (${jupFromMoon}वें भाव) में स्थित हैं। यह योग ज्ञान, विवेक, सम्मान और शुभ मार्गदर्शन देता है।`
        : 'चंद्रमा से केंद्र भाव में गुरु न होने से मानक गजकेसरी योग नहीं बन रहा।',
    },
    {
      title: 'बुधादित्य योग',
      status: hasBudhaditya ? 'पूर्ण शुभ' : hasBudhadityaCombust ? 'आंशिक (बुध अस्त)' : 'अनुपस्थित',
      positive: hasBudhaditya || hasBudhadityaCombust,
      detail: hasBudhaditya
        ? `सूर्य और बुध दोनों ${sun.rashiName} राशि (${sun.house}वें भाव) में युति में हैं और बुध अस्त नहीं हैं — तीव्र बुद्धि, संवाद और विश्लेषण क्षमता का श्रेष्ठ योग।`
        : hasBudhadityaCombust
        ? `सूर्य और बुध ${sun.rashiName} में साथ हैं, किंतु बुध सूर्य के अत्यंत निकट (अस्त) होने से फल मध्यम रहेगा।`
        : 'सूर्य और बुध अलग-अलग राशियों में स्थित हैं।',
    },
    {
      title: 'मांगलिक विचार एवं परिहार (भंग योग)',
      status: !isManglikRaw
        ? 'मांगलिक नहीं'
        : manglikCancelled
        ? 'आंशिक / दोष भंग'
        : 'मांगलिक प्रभावी',
      positive: !isManglikRaw || manglikCancelled,
      detail: !isManglikRaw
        ? `मंगल लग्न से ${mars.house}वें तथा चंद्र से ${marsFromMoon}वें भाव में हैं — पारंपरिक मांगलिक दोष नहीं बनता।`
        : manglikCancelled
        ? `मंगल लग्न से ${mars.house}वें (चंद्र से ${marsFromMoon}वें) भाव में हैं, किंतु ${
            jupAspectMars ? 'गुरु की शुभ दृष्टि' : 'मंगल की स्वराशि/उच्च स्थिति'
          } के कारण पारंपरिक शास्त्रों में इसका परिहार (भंग) माना जाता है।`
        : `मंगल लग्न से ${mars.house}वें तथा चंद्र से ${marsFromMoon}वें भाव में स्थित हैं। विवाह पूर्व कुंडली मिलान में इस पर विचार किया जाता है।`,
    },
    ...(vipreetTriggers.length > 0
      ? [
          {
            title: 'विपरीत राजयोग',
            status: 'उपस्थित (शुभ)',
            positive: true,
            detail: `${vipreetTriggers.join(' तथा ')} स्थित हैं। यह योग कठिन परिस्थितियों के बाद अचानक उन्नति और संघर्ष से विजय दिलाता है।`,
          },
        ]
      : []),
    ...(neechaBhangaList.length > 0
      ? [
          {
            title: 'नीचभंग राजयोग',
            status: 'दोष निवारण (शुभ)',
            positive: true,
            detail: `${neechaBhangaList.map((p) => p.name).join(', ')} की नीच स्थिति का केंद्रस्थ राशि-स्वामी द्वारा भंग हो रहा है, जिससे आरंभिक संघर्ष के बाद उच्च सफलता मिलती है।`,
          },
        ]
      : []),
    {
      title: 'कालसर्प योग विचार',
      status: hasKaalSarp ? 'संभावित योग' : 'अनुपस्थित',
      positive: !hasKaalSarp,
      detail: hasKaalSarp
        ? `सभी सात मुख्य ग्रह राहु (${rahu.rashiName}) और केतु (${ketu.rashiName}) के एक ही ओर स्थित हैं। यह जीवन में दृढ़ संकल्प और बड़े रूपांतरण का सूचक माना जाता है।`
        : 'ग्रह राहु-केतु अक्ष के दोनों ओर संतुलित हैं; कालसर्प योग नहीं है।',
    },
    {
      title: 'वर्तमान शनि साढ़ेसाती / ढैय्या',
      status: sadeSatiLabel,
      positive: sadeSatiPositive,
      detail: sadeSatiDetail,
    },
  ];

  // 7. Deep Parashari Life Insights (House-Lord Placement Matrix)
  const describeLord = (houseIdx0) => {
    const h = lagnaHouses[houseIdx0];
    const lordPlanet = byKey[h.lordKey];
    const occ =
      h.planets.length > 0
        ? h.planets.map((p) => `${p.name} (${p.dignity}${p.isCombust ? ', अस्त' : ''})`).join(', ')
        : 'कोई ग्रह नहीं';
    const placementText = lordPlanet
      ? `${h.num || houseIdx0 + 1}वें भाव के स्वामी ${lordPlanet.name} कुंडली के ${lordPlanet.house}वें भाव (${lordPlanet.rashiName}, ${lordPlanet.dignity}) में हैं — ${LORD_PLACEMENT_TEXT[lordPlanet.house]}`
      : '';
    return { h, lordPlanet, occ, placementText };
  };

  const lagnaInfo = describeLord(0);
  const wealthInfo = describeLord(1);
  const eduInfo = describeLord(4);
  const marriageInfo = describeLord(6);
  const fortuneInfo = describeLord(8);
  const careerInfo = describeLord(9);
  const gainsInfo = describeLord(10);
  const vargottamaPlanets = planets.filter((p) => p.isVargottama);

  const lifeInsights = [
    {
      id: 'personality',
      title: '1. व्यक्तित्व, स्वभाव एवं लग्नेश का बल',
      highlight: `${lagnaRashi.name} लग्न • लग्नेश ${lagnaRashi.lord} (${lagnaInfo.lordPlanet?.house}वें भाव में) • नवमांश लग्न: ${avakhada.navamsaLagna}`,
      text: `${LAGNA_TRAITS[lagnaRashiIdx]} ${lagnaInfo.placementText}${
        vargottamaPlanets.length > 0
          ? ` आपकी कुंडली में ${vargottamaPlanets.map((p) => p.name).join(', ')} वर्गोत्तम (D1 व D9 में समान राशि) हैं, जो इन्हें असाधारण स्थायित्व प्रदान करता है।`
          : ''
      }`,
    },
    {
      id: 'career',
      title: '2. करियर, कर्मक्षेत्र एवं प्रतिष्ठा (दशम भाव विश्लेषण)',
      highlight: `दशमेश: ${careerInfo.h.lord} (${careerInfo.lordPlanet?.house}वें भाव में) • दशम भाव में ग्रह: ${careerInfo.occ}`,
      text: `${careerInfo.placementText} कर्म-कारक शनि ${saturn.house}वें भाव (${saturn.rashiName}) और अधिकार-कारक सूर्य ${sun.house}वें भाव (${sun.rashiName}) में स्थित हैं। निरंतर कौशल-विकास और अनुशासित कार्यशैली से आपकी सामाजिक प्रतिष्ठा बढ़ती है।`,
    },
    {
      id: 'education',
      title: '3. शिक्षा, बुद्धि एवं प्रतिभा (पंचम भाव व बुध-गुरु)',
      highlight: `पंचमेश: ${eduInfo.h.lord} (${eduInfo.lordPlanet?.house}वें भाव में) • बुध: ${mercury.house}वाँ भाव (${mercury.dignity})`,
      text: `${eduInfo.placementText} ज्ञान के कारक गुरु ${jupiter.house}वें भाव (${jupiter.rashiName}, ${jupiter.dignity}) और तर्क के कारक बुध ${mercury.house}वें भाव में स्थित हैं, जो विश्लेषणात्मक अध्ययन और उच्च शिक्षा के लिए मार्ग प्रशस्त करते हैं।`,
    },
    {
      id: 'wealth',
      title: '4. धन, संचय एवं आय के स्रोत (द्वितीय व एकादश भाव)',
      highlight: `धनेश: ${wealthInfo.h.lord} (${wealthInfo.lordPlanet?.house}वें में) • लाभेश: ${gainsInfo.h.lord} (${gainsInfo.lordPlanet?.house}वें में)`,
      text: `${wealthInfo.placementText} साथ ही आय के एकादश भाव के स्वामी ${gainsInfo.h.lord} ${gainsInfo.lordPlanet?.house}वें भाव में स्थित हैं। सुव्यवस्थित बचत और दीर्घकालिक योजना से आर्थिक पक्ष उत्तरोत्तर सुदृढ़ होता है।`,
    },
    {
      id: 'marriage',
      title: '5. विवाह, जीवनसाथी एवं नवमांश (D9) विश्लेषण',
      highlight: `सप्तमेश: ${marriageInfo.h.lord} (${marriageInfo.lordPlanet?.house}वें में) • शुक्र: ${venus.rashiName} (D9: ${venus.navamsaRashiName})`,
      text: `${marriageInfo.placementText} विवाह के सूक्ष्म फल हेतु D9 नवमांश कुंडली में लग्न ${avakhada.navamsaLagna} तथा शुक्र ${venus.navamsaRashiName} राशि में स्थित हैं। पारस्परिक संवाद, विश्वास और सम्मान से गृहस्थ जीवन संतुलित रहता है।`,
    },
    {
      id: 'fortune',
      title: '6. धर्म, भाग्य एवं आध्यात्मिक झुकाव (नवम भाव)',
      highlight: `भाग्येश: ${fortuneInfo.h.lord} (${fortuneInfo.lordPlanet?.house}वें में) • गुरु: ${jupiter.rashiName}`,
      text: `${fortuneInfo.placementText} नवम भाव से धर्म, गुरु-संबंध और जीवन-दर्शन देखा जाता है। स्वाध्याय, सत्संग और नैतिक निर्णयों से जीवन में सही अवसर समय पर प्राप्त होते हैं।`,
    },
    {
      id: 'dasha',
      title: '7. वर्तमान विंशोत्तरी दशा एवं सात्विक मार्गदर्शन',
      highlight: `${dasha.currentMaha?.lord} महादशा → ${dasha.currentAntar?.lord} अंतर्दशा${
        dasha.currentPratyantar ? ` → ${dasha.currentPratyantar.lord} प्रत्यंतर` : ''
      }`,
      text: `${dasha.currentMaha?.theme || ''} वर्तमान समय ${dasha.currentAntar?.lord} अंतर्दशा (${dasha.currentAntar?.startText} से ${dasha.currentAntar?.endText}) के प्रभाव में है। सनातन परंपरा के अनुसार अपने लग्नेश (${lagnaRashi.lord}) के अनुकूल नियमित इष्ट-स्मरण, प्राणायाम और सत्कर्म सर्वश्रेष्ठ उपाय हैं।`,
    },
  ];

  return {
    meta: {
      name: name.trim() || 'जातक',
      dateStr,
      timeStr,
      city,
      ayanamsaDeg: Number(ayan.toFixed(3)),
      engine: 'VSOP87 / NOVAS (True Lahiri)',
    },
    lagnaRashiIdx,
    lagnaRashi,
    lagnaLon,
    navamsaLagnaRashiIdx,
    planets,
    lagnaHouses,
    navamsaHouses,
    chandraHouses,
    avakhada,
    dasha,
    yogasAndDoshas,
    lifeInsights,
    manglikSummary: {
      isManglikRaw,
      manglikCancelled,
      marsHouse: mars.house,
    },
  };
}