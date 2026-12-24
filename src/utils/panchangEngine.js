// src/utils/panchangEngine.js
// Unified VSOP87 / NOVAS Astronomical Panchang Engine (True Lahiri Ayanamsa)
// Powered by astronomy-engine — zero API keys, ~1 arcminute precision

import * as Astronomy from 'astronomy-engine';

const DEG = Math.PI / 180;

export const PRESET_LOCATIONS = [
  { id: 'varanasi', name: 'वाराणसी', state: 'उत्तर प्रदेश', lat: 25.3176, lon: 82.9739, tz: 5.5, defaultSystem: 'purnimanta' },
  { id: 'delhi', name: 'नई दिल्ली', state: 'दिल्ली', lat: 28.6139, lon: 77.209, tz: 5.5, defaultSystem: 'purnimanta' },
  { id: 'ayodhya', name: 'अयोध्या', state: 'उत्तर प्रदेश', lat: 26.7922, lon: 82.1998, tz: 5.5, defaultSystem: 'purnimanta' },
  { id: 'prayagraj', name: 'प्रयागराज', state: 'उत्तर प्रदेश', lat: 25.4358, lon: 81.8463, tz: 5.5, defaultSystem: 'purnimanta' },
  { id: 'ujjain', name: 'उज्जैन', state: 'मध्य प्रदेश', lat: 23.1765, lon: 75.7885, tz: 5.5, defaultSystem: 'purnimanta' },
  { id: 'haridwar', name: 'हरिद्वार', state: 'उत्तराखंड', lat: 29.9457, lon: 78.1642, tz: 5.5, defaultSystem: 'purnimanta' },
  { id: 'jaipur', name: 'जयपुर', state: 'राजस्थान', lat: 26.9124, lon: 75.7873, tz: 5.5, defaultSystem: 'purnimanta' },
  { id: 'patna', name: 'पटना', state: 'बिहार', lat: 25.5941, lon: 85.1376, tz: 5.5, defaultSystem: 'purnimanta' },
  { id: 'kolkata', name: 'कोलकाता', state: 'पश्चिम बंगाल', lat: 22.5726, lon: 88.3639, tz: 5.5, defaultSystem: 'purnimanta' },
  { id: 'mumbai', name: 'मुंबई', state: 'महाराष्ट्र', lat: 19.076, lon: 72.8777, tz: 5.5, defaultSystem: 'amanta' },
  { id: 'pune', name: 'पुणे', state: 'महाराष्ट्र', lat: 18.5204, lon: 73.8567, tz: 5.5, defaultSystem: 'amanta' },
  { id: 'ahmedabad', name: 'अहमदाबाद', state: 'गुजरात', lat: 23.0225, lon: 72.5714, tz: 5.5, defaultSystem: 'amanta' },
  { id: 'bengaluru', name: 'बेंगलुरु', state: 'कर्नाटक', lat: 12.9716, lon: 77.5946, tz: 5.5, defaultSystem: 'amanta' },
  { id: 'hyderabad', name: 'हैदराबाद', state: 'तेलंगाना', lat: 17.385, lon: 78.4867, tz: 5.5, defaultSystem: 'amanta' },
  { id: 'chennai', name: 'चेन्नई', state: 'तमिलनाडु', lat: 13.0827, lon: 80.2707, tz: 5.5, defaultSystem: 'amanta' },
];

const VARAS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

const TITHI_NAMES = [
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी',
  'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
  'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा',
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी',
  'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
  'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'अमावस्या',
];

const NAKSHATRA_NAMES = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा',
  'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्व फाल्गुनी', 'उत्तर फाल्गुनी',
  'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा',
  'पूर्व भाद्रपद', 'उत्तर भाद्रपद', 'रेवती',
];

const YOGA_NAMES = [
  'विष्कुम्भ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगण्ड',
  'सुकर्मा', 'धृति', 'शूल', 'गण्ड', 'वृद्धि', 'ध्रुव',
  'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान',
  'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल',
  'ब्रह्म', 'इन्द्र', 'वैधृति',
];

const CHARA_KARANAS = ['बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि (भद्रा)'];

const RASHI_NAMES = [
  'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन',
];

const MASA_NAMES = [
  'चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद',
  'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन',
];

// 1-indexed 8th parts of daytime for Rahu, Yamaganda, Gulika by weekday (0=Sun..6=Sat)
const RAHU_SEGMENT = [8, 2, 7, 5, 6, 4, 3];
const YAMA_SEGMENT = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_SEGMENT = [7, 6, 5, 4, 3, 2, 1];

// Day Choghadiya cycle
const CHOGHADIYA_CYCLE = [
  { name: 'उद्वेग', quality: 'अशुभ', tone: 'rose' },
  { name: 'चर', quality: 'सामान्य', tone: 'sky' },
  { name: 'लाभ', quality: 'शुभ', tone: 'emerald' },
  { name: 'अमृत', quality: 'सर्वोत्तम', tone: 'emerald' },
  { name: 'काल', quality: 'अशुभ', tone: 'rose' },
  { name: 'शुभ', quality: 'शुभ', tone: 'emerald' },
  { name: 'रोग', quality: 'अशुभ', tone: 'rose' },
];
const DAY_CHOGHADIYA_START = [0, 3, 6, 2, 5, 1, 4]; // Sun..Sat

function norm360(x) {
  return ((x % 360) + 360) % 360;
}

/**
 * True Lahiri (Chitrapaksha) Ayanamsa with IAU nutation correction
 * Identical to kundaliEngine.js so Panchang & Kundali always agree.
 */
function trueLahiriAyanamsa(astroTime) {
  const T = astroTime.tt / 36525.0;
  const meanAyan = 23.857092 + (5029.0966 * T + 1.11161 * T * T) / 3600.0;
  const omega = norm360(125.04452 - 1934.136261 * T) * DEG;
  const Lsun = norm360(280.4665 + 36000.7698 * T) * DEG;
  const deltaPsiDeg =
    (-17.2 * Math.sin(omega) - 1.32 * Math.sin(2 * Lsun)) / 3600.0;
  return meanAyan + deltaPsiDeg;
}

function getSiderealPositions(astroTime) {
  const ayan = trueLahiriAyanamsa(astroTime);
  const sunTrop = norm360(Astronomy.SunPosition(astroTime).elon);
  const moonTrop = norm360(Astronomy.EclipticGeoMoon(astroTime).lon);
  const sunNir = norm360(sunTrop - ayan);
  const moonNir = norm360(moonTrop - ayan);
  const tithiAngle = norm360(moonTrop - sunTrop);
  const yogaAngle = norm360(sunNir + moonNir);
  return { sunNir, moonNir, tithiAngle, yogaAngle, ayan };
}

export function formatMinutes12h(totalMin) {
  if (totalMin === null || totalMin === undefined || Number.isNaN(totalMin)) {
    return '—';
  }
  const dayOffset = Math.floor(totalMin / 1440);
  const wrapped = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const h24 = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const timeStr = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
  if (dayOffset > 0) return `${timeStr} (अगले दिन)`;
  return timeStr;
}

function findTransitionMinutes(startTime, startLocalMin, spanDeg, angleFn) {
  const startAngle = angleFn(startTime);
  const currentIdx = Math.floor(startAngle / spanDeg);
  const targetBoundary = ((currentIdx + 1) * spanDeg) % 360;
  const needed = norm360(targetBoundary - startAngle);

  let lo = 0;
  let hi = 1.35; // days (~32 hours; every Tithi/Nakshatra ends within ~27 hours)
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    const midAngle = angleFn(startTime.AddDays(mid));
    const diff = norm360(midAngle - startAngle);
    if (diff < needed) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return startLocalMin + ((lo + hi) / 2) * 1440;
}

function getKaranaName(karanaNumber1to60) {
  if (karanaNumber1to60 === 1) return 'किंस्तुघ्न';
  if (karanaNumber1to60 === 58) return 'शकुनि';
  if (karanaNumber1to60 === 59) return 'चतुष्पाद';
  if (karanaNumber1to60 === 60) return 'नाग';
  return CHARA_KARANAS[(karanaNumber1to60 - 2) % 7];
}

/**
 * Finds the exact immediately preceding New Moon (prevNM) and upcoming New Moon (nextNM)
 * around sunriseTime using Astronomy.SearchMoonPhase.
 */
function findBoundingNewMoons(sunriseTime) {
  let cursor = sunriseTime.AddDays(-31.5);
  let prevNM = Astronomy.SearchMoonPhase(0, cursor, 32);
  let safety = 0;

  while (prevNM && safety < 3) {
    const nextCandidate = Astronomy.SearchMoonPhase(0, prevNM.AddDays(1), 32);
    if (!nextCandidate) break;
    if (nextCandidate.ut <= sunriseTime.ut) {
      prevNM = nextCandidate;
    } else {
      return { prevNM, nextNM: nextCandidate };
    }
    safety++;
  }

  const nextNM = prevNM
    ? Astronomy.SearchMoonPhase(0, prevNM.AddDays(1), 32)
    : null;
  return { prevNM, nextNM };
}

export function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeDailyPanchang({
  dateStr = getTodayDateString(),
  location = PRESET_LOCATIONS[0],
  system = 'purnimanta',
  includeExtended = true,
} = {}) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const tz = Number(location.tz ?? 5.5);
  const weekdayIdx = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

  const observer = new Astronomy.Observer(location.lat, location.lon, 0);
  const midnightUtcMs = Date.UTC(year, month - 1, day, 0, 0) - tz * 3600000;
  const localMidnightTime = Astronomy.MakeTime(new Date(midnightUtcMs));

  // Accurate Sunrise & Sunset (with atmospheric refraction)
  const srEvent = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    observer,
    +1,
    localMidnightTime,
    1.0
  );
  const ssEvent = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    observer,
    -1,
    srEvent || localMidnightTime,
    1.0
  );

  const sunriseMin = srEvent
    ? (srEvent.date.getTime() - midnightUtcMs) / 60000
    : 360;
  const sunsetMin = ssEvent
    ? (ssEvent.date.getTime() - midnightUtcMs) / 60000
    : 1080;
  const noonMin = (sunriseMin + sunsetMin) / 2;

  // Evaluate Panchang at exact local Sunrise (Udaya Tithi principle)
  const sunriseTime =
    srEvent || Astronomy.MakeTime(new Date(midnightUtcMs + sunriseMin * 60000));
  const pos = getSiderealPositions(sunriseTime);

  const tithiIdx0 = Math.floor(pos.tithiAngle / 12); // 0..29
  const paksha = tithiIdx0 < 15 ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';
  const tithiName = TITHI_NAMES[tithiIdx0];

  const nakIdx0 = Math.floor(pos.moonNir / (360 / 27)); // 0..26
  const nakshatraName = NAKSHATRA_NAMES[nakIdx0];

  const yogaIdx0 = Math.floor(pos.yogaAngle / (360 / 27));
  const yogaName = YOGA_NAMES[yogaIdx0];

  const karanaNum = Math.floor(pos.tithiAngle / 6) + 1; // 1..60
  const karanaName = getKaranaName(karanaNum);

  const sunRashi = RASHI_NAMES[Math.floor(pos.sunNir / 30)];
  const moonRashi = RASHI_NAMES[Math.floor(pos.moonNir / 30)];

  // Transition times & Moonrise/Moonset (skipped in fast 30-day vrat scan)
  let tithiEndTime = '—';
  let nakshatraEndTime = '—';
  let moonrise = 'चंद्रोदय नहीं';
  let moonset = 'चंद्रास्त नहीं';

  if (includeExtended) {
    const tithiEndMin = findTransitionMinutes(
      sunriseTime,
      sunriseMin,
      12,
      (t) => getSiderealPositions(t).tithiAngle
    );
    const nakEndMin = findTransitionMinutes(
      sunriseTime,
      sunriseMin,
      360 / 27,
      (t) => getSiderealPositions(t).moonNir
    );
    tithiEndTime = formatMinutes12h(tithiEndMin);
    nakshatraEndTime = formatMinutes12h(nakEndMin);

    const mrEvent = Astronomy.SearchRiseSet(
      Astronomy.Body.Moon,
      observer,
      +1,
      localMidnightTime,
      1.0
    );
    const msEvent = Astronomy.SearchRiseSet(
      Astronomy.Body.Moon,
      observer,
      -1,
      localMidnightTime,
      1.0
    );
    if (mrEvent) {
      moonrise = formatMinutes12h((mrEvent.date.getTime() - midnightUtcMs) / 60000);
    }
    if (msEvent) {
      moonset = formatMinutes12h((msEvent.date.getTime() - midnightUtcMs) / 60000);
    }
  }

  // Lunar Month (Amanta & Purnimanta) + Exact Adhika Masa Detection
  const { prevNM, nextNM } = findBoundingNewMoons(sunriseTime);
  const rashiPrevNM = prevNM
    ? Math.floor(getSiderealPositions(prevNM).sunNir / 30)
    : Math.floor(pos.sunNir / 30);
  const rashiNextNM = nextNM
    ? Math.floor(getSiderealPositions(nextNM).sunNir / 30)
    : (rashiPrevNM + 1) % 12;
  const isAdhika = rashiPrevNM === rashiNextNM;

  const amantaMasaIdx = (rashiPrevNM + 1) % 12;
  const displayMasaIdx =
    system === 'purnimanta' && tithiIdx0 >= 15 && !isAdhika
      ? (amantaMasaIdx + 1) % 12
      : amantaMasaIdx;
  const masaName = `${isAdhika ? 'अधिक ' : ''}${MASA_NAMES[displayMasaIdx]}`;

  // Vikram Samvat & Shaka Samvat
  const beforeNewYear =
    (month <= 3 && (amantaMasaIdx >= 9 || (amantaMasaIdx === 0 && tithiIdx0 >= 15))) ||
    (month === 4 && amantaMasaIdx === 11);
  const vikramSamvat = year + (beforeNewYear ? 56 : 57);
  const shakaSamvat = year - (beforeNewYear ? 79 : 78);

  // Daytime Muhurta segments (8 equal parts between Sunrise & Sunset)
  const dayDuration = sunsetMin - sunriseMin;
  const segLen = dayDuration / 8;

  const makeSegment = (segNum1Based) => {
    const start = sunriseMin + (segNum1Based - 1) * segLen;
    const end = start + segLen;
    return `${formatMinutes12h(start)} – ${formatMinutes12h(end)}`;
  };

  // Abhijit Muhurta (center 8th Muhurta of 15 daytime Muhurtas around Madhyahna)
  const muhurtaLen = dayDuration / 15;
  const abhijitStart = noonMin - muhurtaLen / 2;
  const abhijitEnd = noonMin + muhurtaLen / 2;

  // Brahma Muhurta (96 min to 48 min before sunrise)
  const brahmaStart = sunriseMin - 96;
  const brahmaEnd = sunriseMin - 48;

  // Day Choghadiya
  const choghadiyaStartIdx = DAY_CHOGHADIYA_START[weekdayIdx];
  const dayChoghadiya = Array.from({ length: 8 }, (_, idx) => {
    const slot = CHOGHADIYA_CYCLE[(choghadiyaStartIdx + idx) % 7];
    const start = sunriseMin + idx * segLen;
    const end = start + segLen;
    return {
      ...slot,
      range: `${formatMinutes12h(start)} – ${formatMinutes12h(end)}`,
    };
  });

  // Notable Vrat Tags (based on Udaya Tithi)
  const vratTags = [];
  if (tithiIdx0 === 10 || tithiIdx0 === 25) {
    vratTags.push({ name: 'एकादशी व्रत', articleId: '10-3' });
  }
  if (tithiIdx0 === 12 || tithiIdx0 === 27) {
    vratTags.push({ name: 'प्रदोष व्रत', articleId: '10-4' });
  }
  if (tithiIdx0 === 14) {
    vratTags.push({ name: `${MASA_NAMES[displayMasaIdx]} पूर्णिमा`, articleId: '10-1' });
  }
  if (tithiIdx0 === 29) {
    vratTags.push({ name: `${MASA_NAMES[displayMasaIdx]} अमावस्या`, articleId: '10-1' });
  }
  if (tithiIdx0 === 18) {
    vratTags.push({ name: 'संकष्टी चतुर्थी', articleId: '10-6' });
  }
  if (tithiIdx0 === 28) {
    vratTags.push({ name: 'मासिक शिवरात्रि', articleId: '10-4' });
  }

  return {
    dateStr,
    location,
    system,
    vara: VARAS[weekdayIdx],
    masa: masaName,
    paksha,
    tithiNumber: tithiIdx0 + 1,
    tithi: tithiName,
    tithiEndTime,
    nakshatra: nakshatraName,
    nakshatraEndTime,
    yoga: yogaName,
    karana: karanaName,
    sunRashi,
    moonRashi,
    vikramSamvat,
    shakaSamvat,
    ayanamsaDeg: Number(pos.ayan.toFixed(3)),
    sunrise: formatMinutes12h(sunriseMin),
    sunset: formatMinutes12h(sunsetMin),
    moonrise,
    moonset,
    dayDurationText: `${Math.floor(dayDuration / 60)} घंटे ${Math.round(dayDuration % 60)} मिनट`,
    muhurtas: {
      brahma: `${formatMinutes12h(brahmaStart)} – ${formatMinutes12h(brahmaEnd)}`,
      abhijit: `${formatMinutes12h(abhijitStart)} – ${formatMinutes12h(abhijitEnd)}`,
      rahuKaal: makeSegment(RAHU_SEGMENT[weekdayIdx]),
      yamaganda: makeSegment(YAMA_SEGMENT[weekdayIdx]),
      gulika: makeSegment(GULIKA_SEGMENT[weekdayIdx]),
    },
    dayChoghadiya,
    vratTags,
  };
}

export function getUpcomingVrats({
  startDateStr = getTodayDateString(),
  location = PRESET_LOCATIONS[0],
  system = 'purnimanta',
  days = 30,
} = {}) {
  const [y, m, d] = startDateStr.split('-').map(Number);
  const baseUtc = new Date(Date.UTC(y, m - 1, d));
  const events = [];
  const seenKeys = new Set();

  for (let offset = 0; offset < days; offset++) {
    const cur = new Date(baseUtc.getTime() + offset * 86400000);
    const ds = `${cur.getUTCFullYear()}-${String(cur.getUTCMonth() + 1).padStart(2, '0')}-${String(
      cur.getUTCDate()
    ).padStart(2, '0')}`;
    const p = computeDailyPanchang({
      dateStr: ds,
      location,
      system,
      includeExtended: false,
    });

    for (const tag of p.vratTags) {
      const dedupeKey = `${tag.name}-${p.paksha}-${p.masa}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);
      events.push({
        dateStr: ds,
        daysFromStart: offset,
        vara: p.vara,
        masa: p.masa,
        paksha: p.paksha,
        tithi: p.tithi,
        name: tag.name,
        articleId: tag.articleId,
      });
    }
  }
  return events;
}