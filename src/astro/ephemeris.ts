import * as Astronomy from 'astronomy-engine';
import {
  ASPECT_DEFS,
  type AspectMeta,
  type ElementType,
  type ModalityType,
  ZODIAC_SIGNS,
  getDignity,
} from './lore';

export type HouseSystem = 'placidus' | 'porphyry' | 'wholesign' | 'equal';

export interface PlanetPosition {
  id: string;
  longitude: number; // 0..360 geocentric tropical ecliptic longitude
  signIndex: number; // 0..11
  degreeInSign: number; // 0..29.999
  deg: number;
  min: number;
  sec: number;
  house: number; // 1..12
  retrograde: boolean;
  speedDegPerDay: number;
  dignity: string | null;
}

export interface AspectResult {
  planetA: string;
  planetB: string;
  meta: AspectMeta;
  exactAngle: number;
  orb: number;
  strength: number; // 0..1
}

export interface NatalChart {
  utcDate: Date;
  julianDay: number;
  lstHours: number;
  obliquityDeg: number;
  lat: number;
  lon: number;
  houseSystem: HouseSystem;
  ascendant: number;
  midheaven: number;
  descendant: number;
  imumCoeli: number;
  houses: number[]; // 12 house cusps in ecliptic degrees [0..11]
  planets: PlanetPosition[];
  aspects: AspectResult[];
  elements: Record<ElementType, number>;
  modalities: Record<ModalityType, number>;
  dominantElement: ElementType;
  lunarPhaseDeg: number; // 0..360
  lunarPhaseName: string;
  lunarIllumination: number; // 0..1
}

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export function normDeg(d: number): number {
  let r = d % 360;
  if (r < 0) r += 360;
  return r;
}

export function shortestAngleDiff(a: number, b: number): number {
  let d = Math.abs(normDeg(a) - normDeg(b));
  if (d > 180) d = 360 - d;
  return d;
}

function julianDayFromDate(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

function meanObliquityDeg(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const sec = 21.448 - T * (46.815 + T * (0.00059 - T * 0.001813));
  return 23 + 26 / 60 + sec / 3600;
}

function geocentricEclipticLongitude(body: Astronomy.Body, date: Date): number {
  if (body === Astronomy.Body.Sun) {
    return normDeg(Astronomy.SunPosition(date).elon);
  }
  if (body === Astronomy.Body.Moon) {
    return normDeg(Astronomy.EclipticGeoMoon(date).lon);
  }
  const vec = Astronomy.GeoVector(body, date, true);
  const ecl = Astronomy.Ecliptic(vec);
  return normDeg(ecl.elon);
}

/**
 * Mean Lunar North Node (Meeus formula)
 */
function meanNorthNodeDeg(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const omega =
    125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000.0;
  return normDeg(omega);
}

/**
 * Compute Ascendant & Midheaven from Local Sidereal Time (in degrees), Latitude (deg), Obliquity (deg)
 */
function computeAngles(lstDeg: number, latDeg: number, epsDeg: number): { asc: number; mc: number } {
  const ramc = lstDeg * DEG2RAD;
  const eps = epsDeg * DEG2RAD;
  const phi = latDeg * DEG2RAD;

  // Midheaven (MC)
  let mc = Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) * RAD2DEG;
  mc = normDeg(mc);
  // Ensure MC is in the same quadrant as RAMC
  if (Math.cos(ramc) < 0 && Math.cos(mc * DEG2RAD) > 0) mc = normDeg(mc + 180);
  // More robust quadrant check: MC must be within 90° of RAMC
  if (shortestAngleDiff(mc, lstDeg) > 90) {
    mc = normDeg(mc + 180);
  }

  // Ascendant (ASC)
  const y = -Math.cos(ramc);
  const x = Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps);
  let asc = Math.atan2(y, x) * RAD2DEG;
  asc = normDeg(asc);

  // Standard formula yields ASC 180° off if x/y convention flipped; verify ASC is ~90° ahead of MC
  const diff = normDeg(asc - mc);
  if (diff > 180) {
    asc = normDeg(asc + 180);
  }

  return { asc, mc };
}

function computePorphyryHouses(asc: number, mc: number): number[] {
  const ic = normDeg(mc + 180);
  const dsc = normDeg(asc + 180);
  const q1 = normDeg(ic - asc) / 3;
  const q2 = normDeg(dsc - ic) / 3;
  const h1 = asc;
  const h2 = normDeg(asc + q1);
  const h3 = normDeg(asc + 2 * q1);
  const h4 = ic;
  const h5 = normDeg(ic + q2);
  const h6 = normDeg(ic + 2 * q2);
  return [
    h1,
    h2,
    h3,
    h4,
    h5,
    h6,
    normDeg(h1 + 180),
    normDeg(h2 + 180),
    normDeg(h3 + 180),
    normDeg(h4 + 180),
    normDeg(h5 + 180),
    normDeg(h6 + 180),
  ];
}

function computePlacidusHouses(lstDeg: number, latDeg: number, epsDeg: number, asc: number, mc: number): number[] {
  if (Math.abs(latDeg) >= 66.0) {
    return computePorphyryHouses(asc, mc);
  }
  const eps = epsDeg * DEG2RAD;
  const phi = latDeg * DEG2RAD;

  const raToLon = (raDeg: number): number => {
    const raRad = raDeg * DEG2RAD;
    let lon = Math.atan2(Math.sin(raRad), Math.cos(raRad) * Math.cos(eps)) * RAD2DEG;
    lon = normDeg(lon);
    if (shortestAngleDiff(lon, raDeg) > 90) lon = normDeg(lon + 180);
    return lon;
  };

  /**
   * Diurnal cusps (H11: f = 1/3, H12: f = 2/3):
   *   RA = RAMC + f * DSA, where DSA = 90 + asin(tan(phi) * tan(dec))
   * Nocturnal cusps (H3: f = 1/3, H2: f = 2/3 from IC toward ASC):
   *   RA = RAMC + 180 - f * NSA, where NSA = 90 - asin(tan(phi) * tan(dec))
   */
  const solveCusp = (f: number, isNocturnal: boolean): number | null => {
    let ra = isNocturnal
      ? normDeg(lstDeg + 180 - f * 90)
      : normDeg(lstDeg + f * 90);

    for (let i = 0; i < 24; i++) {
      const lon = raToLon(ra);
      const dec = Math.asin(Math.sin(eps) * Math.sin(lon * DEG2RAD));
      const adArg = Math.tan(phi) * Math.tan(dec);
      if (Math.abs(adArg) >= 0.9999) return null;
      const ad = Math.asin(adArg) * RAD2DEG;
      const semiArc = isNocturnal ? 90 - ad : 90 + ad;
      const targetRa = isNocturnal
        ? normDeg(lstDeg + 180 - f * semiArc)
        : normDeg(lstDeg + f * semiArc);
      if (shortestAngleDiff(targetRa, ra) < 0.0005) {
        ra = targetRa;
        break;
      }
      ra = targetRa;
    }
    return raToLon(ra);
  };

  const h11 = solveCusp(1 / 3, false);
  const h12 = solveCusp(2 / 3, false);
  const h3 = solveCusp(1 / 3, true);
  const h2 = solveCusp(2 / 3, true);

  if (h11 === null || h12 === null || h2 === null || h3 === null) {
    return computePorphyryHouses(asc, mc);
  }

  const ic = normDeg(mc + 180);
  const dsc = normDeg(asc + 180);
  const cusps = [
    asc,
    h2,
    h3,
    ic,
    normDeg(h11 + 180),
    normDeg(h12 + 180),
    dsc,
    normDeg(h2 + 180),
    normDeg(h3 + 180),
    mc,
    h11,
    h12,
  ];

  // Sanity check: every cusp must advance strictly counter-clockwise and total 360°
  let totalSpan = 0;
  for (let i = 0; i < 12; i++) {
    const span = normDeg(cusps[(i + 1) % 12] - cusps[i]);
    if (span < 3 || span > 120) {
      return computePorphyryHouses(asc, mc);
    }
    totalSpan += span;
  }
  if (Math.abs(totalSpan - 360) > 0.5) {
    return computePorphyryHouses(asc, mc);
  }

  return cusps;
}

function computeHouses(
  system: HouseSystem,
  lstDeg: number,
  latDeg: number,
  epsDeg: number,
  asc: number,
  mc: number
): number[] {
  if (system === 'wholesign') {
    const start = Math.floor(asc / 30) * 30;
    return Array.from({ length: 12 }, (_, i) => normDeg(start + i * 30));
  }
  if (system === 'equal') {
    return Array.from({ length: 12 }, (_, i) => normDeg(asc + i * 30));
  }
  if (system === 'porphyry') {
    return computePorphyryHouses(asc, mc);
  }
  return computePlacidusHouses(lstDeg, latDeg, epsDeg, asc, mc);
}

function findHouseForLongitude(lon: number, cusps: number[]): number {
  const p = normDeg(lon);
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    const span = normDeg(end - start);
    const offset = normDeg(p - start);
    if (offset < span) return i + 1;
  }
  return 1;
}

function getLunarPhaseName(deg: number): string {
  if (deg < 22.5 || deg >= 337.5) return 'LUNA NUOVA';
  if (deg < 67.5) return 'LUNA CRESCENTE';
  if (deg < 112.5) return 'PRIMO QUARTO';
  if (deg < 157.5) return 'GIBBOSA CRESCENTE';
  if (deg < 202.5) return 'LUNA PIENA';
  if (deg < 247.5) return 'GIBBOSA CALANTE';
  if (deg < 292.5) return 'ULTIMO QUARTO';
  return 'LUNA BALSAMICA';
}

export function formatDegMin(degreeInSign: number): { deg: number; min: number; sec: number } {
  const deg = Math.floor(degreeInSign);
  const remMin = (degreeInSign - deg) * 60;
  const min = Math.floor(remMin);
  const sec = Math.floor((remMin - min) * 60);
  return { deg, min, sec };
}

export function calculateNatalChart(
  utcDate: Date,
  lat: number,
  lon: number,
  houseSystem: HouseSystem = 'placidus'
): NatalChart {
  const jd = julianDayFromDate(utcDate);
  const obliquityDeg = meanObliquityDeg(jd);

  // Greenwich Apparent Sidereal Time in hours -> Local Sidereal Time
  const gastHours = Astronomy.SiderealTime(utcDate);
  const lstHours = ((gastHours + lon / 15) % 24 + 24) % 24;
  const lstDeg = lstHours * 15;

  const { asc, mc } = computeAngles(lstDeg, lat, obliquityDeg);
  const dsc = normDeg(asc + 180);
  const ic = normDeg(mc + 180);
  const houses = computeHouses(houseSystem, lstDeg, lat, obliquityDeg, asc, mc);

  const dtHours = 1;
  const nextDate = new Date(utcDate.getTime() + dtHours * 3600 * 1000);

  const bodies: Array<{ id: string; body: Astronomy.Body }> = [
    { id: 'sun', body: Astronomy.Body.Sun },
    { id: 'moon', body: Astronomy.Body.Moon },
    { id: 'mercury', body: Astronomy.Body.Mercury },
    { id: 'venus', body: Astronomy.Body.Venus },
    { id: 'mars', body: Astronomy.Body.Mars },
    { id: 'jupiter', body: Astronomy.Body.Jupiter },
    { id: 'saturn', body: Astronomy.Body.Saturn },
    { id: 'uranus', body: Astronomy.Body.Uranus },
    { id: 'neptune', body: Astronomy.Body.Neptune },
    { id: 'pluto', body: Astronomy.Body.Pluto },
  ];

  const planets: PlanetPosition[] = bodies.map(({ id, body }) => {
    const lonNow = geocentricEclipticLongitude(body, utcDate);
    const lonNext = geocentricEclipticLongitude(body, nextDate);
    let delta = lonNext - lonNow;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const speedDegPerDay = delta * (24 / dtHours);
    const signIndex = Math.floor(lonNow / 30) % 12;
    const degreeInSign = lonNow - signIndex * 30;
    const { deg, min, sec } = formatDegMin(degreeInSign);

    return {
      id,
      longitude: lonNow,
      signIndex,
      degreeInSign,
      deg,
      min,
      sec,
      house: findHouseForLongitude(lonNow, houses),
      retrograde: id !== 'sun' && id !== 'moon' && speedDegPerDay < 0,
      speedDegPerDay,
      dignity: getDignity(id, signIndex),
    };
  });

  // Add Mean North Node
  const nnLon = meanNorthNodeDeg(jd);
  const nnSign = Math.floor(nnLon / 30) % 12;
  const nnDegInSign = nnLon - nnSign * 30;
  const nnDMS = formatDegMin(nnDegInSign);
  planets.push({
    id: 'northNode',
    longitude: nnLon,
    signIndex: nnSign,
    degreeInSign: nnDegInSign,
    ...nnDMS,
    house: findHouseForLongitude(nnLon, houses),
    retrograde: true,
    speedDegPerDay: -0.053,
    dignity: null,
  });

  // Compute aspects among planets + ASC + MC
  const aspectBodies = [
    ...planets.map((p) => ({ id: p.id, lon: p.longitude })),
    { id: 'asc', lon: asc },
    { id: 'mc', lon: mc },
  ];

  const aspects: AspectResult[] = [];
  for (let i = 0; i < aspectBodies.length; i++) {
    for (let j = i + 1; j < aspectBodies.length; j++) {
      const a = aspectBodies[i];
      const b = aspectBodies[j];
      // Skip ASC-MC aspects if desired, or keep them (they are valid!)
      const diff = shortestAngleDiff(a.lon, b.lon);
      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(diff - def.angle);
        // Tighter orb for nodes/angles
        const maxOrb =
          a.id === 'northNode' || b.id === 'northNode' || a.id === 'asc' || b.id === 'asc' || a.id === 'mc' || b.id === 'mc'
            ? def.orb * 0.7
            : def.orb;
        if (orb <= maxOrb) {
          aspects.push({
            planetA: a.id,
            planetB: b.id,
            meta: def,
            exactAngle: diff,
            orb,
            strength: Math.max(0, 1 - orb / maxOrb),
          });
          break;
        }
      }
    }
  }
  aspects.sort((a, b) => a.orb - b.orb);

  // Elemental & Modality weighted balance (Sun/Moon/ASC = 2 pts, personal = 1.5, outer = 1)
  const elements: Record<ElementType, number> = { fuoco: 0, terra: 0, aria: 0, acqua: 0 };
  const modalities: Record<ModalityType, number> = { cardinale: 0, fisso: 0, mutevole: 0 };

  const weights: Record<string, number> = {
    sun: 2.5,
    moon: 2.5,
    mercury: 1.5,
    venus: 1.5,
    mars: 1.5,
    jupiter: 1,
    saturn: 1,
    uranus: 0.8,
    neptune: 0.8,
    pluto: 0.8,
  };

  for (const p of planets) {
    const w = weights[p.id];
    if (!w) continue;
    const sign = ZODIAC_SIGNS[p.signIndex];
    elements[sign.element] += w;
    modalities[sign.modality] += w;
  }
  // Include Ascendant weight
  const ascSign = ZODIAC_SIGNS[Math.floor(asc / 30) % 12];
  elements[ascSign.element] += 2;
  modalities[ascSign.modality] += 2;

  const dominantElement = (Object.keys(elements) as ElementType[]).reduce((a, b) =>
    elements[a] >= elements[b] ? a : b
  );

  // Lunar Phase
  const sunLon = planets[0].longitude;
  const moonLon = planets[1].longitude;
  const lunarPhaseDeg = normDeg(moonLon - sunLon);
  const lunarIllumination = (1 - Math.cos(lunarPhaseDeg * DEG2RAD)) / 2;
  const lunarPhaseName = getLunarPhaseName(lunarPhaseDeg);

  return {
    utcDate,
    julianDay: jd,
    lstHours,
    obliquityDeg,
    lat,
    lon,
    houseSystem,
    ascendant: asc,
    midheaven: mc,
    descendant: dsc,
    imumCoeli: ic,
    houses,
    planets,
    aspects,
    elements,
    modalities,
    dominantElement,
    lunarPhaseDeg,
    lunarPhaseName,
    lunarIllumination,
  };
}
