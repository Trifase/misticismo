export interface CityEntry {
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  tz: string;
}

export const CITIES_DB: CityEntry[] = [
  // Italia — Capoluoghi & città principali
  { name: 'Roma', region: 'Lazio', country: 'Italia', lat: 41.9028, lon: 12.4964, tz: 'Europe/Rome' },
  { name: 'Milano', region: 'Lombardia', country: 'Italia', lat: 45.4642, lon: 9.1900, tz: 'Europe/Rome' },
  { name: 'Napoli', region: 'Campania', country: 'Italia', lat: 40.8518, lon: 14.2681, tz: 'Europe/Rome' },
  { name: 'Torino', region: 'Piemonte', country: 'Italia', lat: 45.0703, lon: 7.6869, tz: 'Europe/Rome' },
  { name: 'Palermo', region: 'Sicilia', country: 'Italia', lat: 38.1157, lon: 13.3615, tz: 'Europe/Rome' },
  { name: 'Genova', region: 'Liguria', country: 'Italia', lat: 44.4056, lon: 8.9463, tz: 'Europe/Rome' },
  { name: 'Bologna', region: 'Emilia-Romagna', country: 'Italia', lat: 44.4949, lon: 11.3426, tz: 'Europe/Rome' },
  { name: 'Firenze', region: 'Toscana', country: 'Italia', lat: 43.7696, lon: 11.2558, tz: 'Europe/Rome' },
  { name: 'Bari', region: 'Puglia', country: 'Italia', lat: 41.1171, lon: 16.8719, tz: 'Europe/Rome' },
  { name: 'Catania', region: 'Sicilia', country: 'Italia', lat: 37.5079, lon: 15.0830, tz: 'Europe/Rome' },
  { name: 'Venezia', region: 'Veneto', country: 'Italia', lat: 45.4408, lon: 12.3155, tz: 'Europe/Rome' },
  { name: 'Verona', region: 'Veneto', country: 'Italia', lat: 45.4384, lon: 10.9916, tz: 'Europe/Rome' },
  { name: 'Messina', region: 'Sicilia', country: 'Italia', lat: 38.1938, lon: 15.5540, tz: 'Europe/Rome' },
  { name: 'Padova', region: 'Veneto', country: 'Italia', lat: 45.4064, lon: 11.8768, tz: 'Europe/Rome' },
  { name: 'Trieste', region: 'Friuli-Venezia Giulia', country: 'Italia', lat: 45.6495, lon: 13.7768, tz: 'Europe/Rome' },
  { name: 'Brescia', region: 'Lombardia', country: 'Italia', lat: 45.5416, lon: 10.2118, tz: 'Europe/Rome' },
  { name: 'Parma', region: 'Emilia-Romagna', country: 'Italia', lat: 44.8015, lon: 10.3279, tz: 'Europe/Rome' },
  { name: 'Taranto', region: 'Puglia', country: 'Italia', lat: 40.4644, lon: 17.2470, tz: 'Europe/Rome' },
  { name: 'Prato', region: 'Toscana', country: 'Italia', lat: 43.8777, lon: 11.1022, tz: 'Europe/Rome' },
  { name: 'Modena', region: 'Emilia-Romagna', country: 'Italia', lat: 44.6471, lon: 10.9252, tz: 'Europe/Rome' },
  { name: 'Reggio Calabria', region: 'Calabria', country: 'Italia', lat: 38.1113, lon: 15.6476, tz: 'Europe/Rome' },
  { name: 'Reggio Emilia', region: 'Emilia-Romagna', country: 'Italia', lat: 44.6989, lon: 10.6297, tz: 'Europe/Rome' },
  { name: 'Perugia', region: 'Umbria', country: 'Italia', lat: 43.1107, lon: 12.3908, tz: 'Europe/Rome' },
  { name: 'Livorno', region: 'Toscana', country: 'Italia', lat: 43.5485, lon: 10.3106, tz: 'Europe/Rome' },
  { name: 'Ravenna', region: 'Emilia-Romagna', country: 'Italia', lat: 44.4184, lon: 12.2035, tz: 'Europe/Rome' },
  { name: 'Cagliari', region: 'Sardegna', country: 'Italia', lat: 39.2238, lon: 9.1217, tz: 'Europe/Rome' },
  { name: 'Foggia', region: 'Puglia', country: 'Italia', lat: 41.4621, lon: 15.5444, tz: 'Europe/Rome' },
  { name: 'Rimini', region: 'Emilia-Romagna', country: 'Italia', lat: 44.0678, lon: 12.5695, tz: 'Europe/Rome' },
  { name: 'Salerno', region: 'Campania', country: 'Italia', lat: 40.6824, lon: 14.7681, tz: 'Europe/Rome' },
  { name: 'Ferrara', region: 'Emilia-Romagna', country: 'Italia', lat: 44.8381, lon: 11.6198, tz: 'Europe/Rome' },
  { name: 'Sassari', region: 'Sardegna', country: 'Italia', lat: 40.7259, lon: 8.5557, tz: 'Europe/Rome' },
  { name: 'Latina', region: 'Lazio', country: 'Italia', lat: 41.4676, lon: 12.9036, tz: 'Europe/Rome' },
  { name: 'Monza', region: 'Lombardia', country: 'Italia', lat: 45.5845, lon: 9.2744, tz: 'Europe/Rome' },
  { name: 'Siracusa', region: 'Sicilia', country: 'Italia', lat: 37.0755, lon: 15.2866, tz: 'Europe/Rome' },
  { name: 'Pescara', region: 'Abruzzo', country: 'Italia', lat: 42.4618, lon: 14.2161, tz: 'Europe/Rome' },
  { name: 'Bergamo', region: 'Lombardia', country: 'Italia', lat: 45.6983, lon: 9.6773, tz: 'Europe/Rome' },
  { name: 'Forlì', region: 'Emilia-Romagna', country: 'Italia', lat: 44.2227, lon: 12.0407, tz: 'Europe/Rome' },
  { name: 'Trento', region: 'Trentino-Alto Adige', country: 'Italia', lat: 46.0748, lon: 11.1217, tz: 'Europe/Rome' },
  { name: 'Vicenza', region: 'Veneto', country: 'Italia', lat: 45.5455, lon: 11.5354, tz: 'Europe/Rome' },
  { name: 'Terni', region: 'Umbria', country: 'Italia', lat: 42.5636, lon: 12.6427, tz: 'Europe/Rome' },
  { name: 'Bolzano', region: 'Trentino-Alto Adige', country: 'Italia', lat: 46.4983, lon: 11.3548, tz: 'Europe/Rome' },
  { name: 'Novara', region: 'Piemonte', country: 'Italia', lat: 45.4469, lon: 8.6222, tz: 'Europe/Rome' },
  { name: 'Piacenza', region: 'Emilia-Romagna', country: 'Italia', lat: 45.0526, lon: 9.6930, tz: 'Europe/Rome' },
  { name: 'Ancona', region: 'Marche', country: 'Italia', lat: 43.6158, lon: 13.5189, tz: 'Europe/Rome' },
  { name: 'Udine', region: 'Friuli-Venezia Giulia', country: 'Italia', lat: 46.0711, lon: 13.2346, tz: 'Europe/Rome' },
  { name: 'Arezzo', region: 'Toscana', country: 'Italia', lat: 43.4633, lon: 11.8796, tz: 'Europe/Rome' },
  { name: 'Cesena', region: 'Emilia-Romagna', country: 'Italia', lat: 44.1396, lon: 12.2464, tz: 'Europe/Rome' },
  { name: 'Lecce', region: 'Puglia', country: 'Italia', lat: 40.3515, lon: 18.1750, tz: 'Europe/Rome' },
  { name: 'Pesaro', region: 'Marche', country: 'Italia', lat: 43.9102, lon: 12.9133, tz: 'Europe/Rome' },
  { name: 'Alessandria', region: 'Piemonte', country: 'Italia', lat: 44.9122, lon: 8.6153, tz: 'Europe/Rome' },
  { name: 'La Spezia', region: 'Liguria', country: 'Italia', lat: 44.1025, lon: 9.8241, tz: 'Europe/Rome' },
  { name: 'Pisa', region: 'Toscana', country: 'Italia', lat: 43.7228, lon: 10.4017, tz: 'Europe/Rome' },
  { name: 'Lucca', region: 'Toscana', country: 'Italia', lat: 43.8429, lon: 10.5027, tz: 'Europe/Rome' },
  { name: 'Como', region: 'Lombardia', country: 'Italia', lat: 45.8081, lon: 9.0852, tz: 'Europe/Rome' },
  { name: 'Treviso', region: 'Veneto', country: 'Italia', lat: 45.6669, lon: 12.2430, tz: 'Europe/Rome' },
  { name: 'Varese', region: 'Lombardia', country: 'Italia', lat: 45.8206, lon: 8.8251, tz: 'Europe/Rome' },
  { name: 'Pavia', region: 'Lombardia', country: 'Italia', lat: 45.1847, lon: 9.1582, tz: 'Europe/Rome' },
  { name: 'Cremona', region: 'Lombardia', country: 'Italia', lat: 45.1332, lon: 10.0227, tz: 'Europe/Rome' },
  { name: 'Siena', region: 'Toscana', country: 'Italia', lat: 43.3188, lon: 11.3308, tz: 'Europe/Rome' },
  { name: 'Matera', region: 'Basilicata', country: 'Italia', lat: 40.6664, lon: 16.6043, tz: 'Europe/Rome' },
  { name: 'Potenza', region: 'Basilicata', country: 'Italia', lat: 40.6404, lon: 15.8056, tz: 'Europe/Rome' },
  { name: 'Catanzaro', region: 'Calabria', country: 'Italia', lat: 38.9098, lon: 16.5877, tz: 'Europe/Rome' },
  { name: 'Cosenza', region: 'Calabria', country: 'Italia', lat: 39.2983, lon: 16.2537, tz: 'Europe/Rome' },
  { name: 'Aosta', region: 'Valle d\'Aosta', country: 'Italia', lat: 45.7349, lon: 7.3131, tz: 'Europe/Rome' },
  { name: 'Campobasso', region: 'Molise', country: 'Italia', lat: 41.5603, lon: 14.6627, tz: 'Europe/Rome' },
  { name: 'L\'Aquila', region: 'Abruzzo', country: 'Italia', lat: 42.3498, lon: 13.3995, tz: 'Europe/Rome' },
  { name: 'Trapani', region: 'Sicilia', country: 'Italia', lat: 38.0176, lon: 12.5365, tz: 'Europe/Rome' },
  { name: 'Agrigento', region: 'Sicilia', country: 'Italia', lat: 37.3111, lon: 13.5765, tz: 'Europe/Rome' },
  { name: 'Ragusa', region: 'Sicilia', country: 'Italia', lat: 36.9269, lon: 14.7255, tz: 'Europe/Rome' },
  // Mondo
  { name: 'Londra', region: 'England', country: 'UK', lat: 51.5074, lon: -0.1278, tz: 'Europe/London' },
  { name: 'Parigi', region: 'Île-de-France', country: 'Francia', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' },
  { name: 'Berlino', region: 'Berlin', country: 'Germania', lat: 52.5200, lon: 13.4050, tz: 'Europe/Berlin' },
  { name: 'Madrid', region: 'Madrid', country: 'Spagna', lat: 40.4168, lon: -3.7038, tz: 'Europe/Madrid' },
  { name: 'Barcellona', region: 'Catalunya', country: 'Spagna', lat: 41.3851, lon: 2.1734, tz: 'Europe/Madrid' },
  { name: 'Zurigo', region: 'Zürich', country: 'Svizzera', lat: 47.3769, lon: 8.5417, tz: 'Europe/Zurich' },
  { name: 'Amsterdam', region: 'North Holland', country: 'Paesi Bassi', lat: 52.3676, lon: 4.9041, tz: 'Europe/Amsterdam' },
  { name: 'Vienna', region: 'Wien', country: 'Austria', lat: 48.2082, lon: 16.3738, tz: 'Europe/Vienna' },
  { name: 'Atene', region: 'Attica', country: 'Grecia', lat: 37.9838, lon: 23.7275, tz: 'Europe/Athens' },
  { name: 'Lisbona', region: 'Lisboa', country: 'Portogallo', lat: 38.7223, lon: -9.1393, tz: 'Europe/Lisbon' },
  { name: 'New York', region: 'NY', country: 'USA', lat: 40.7128, lon: -74.0060, tz: 'America/New_York' },
  { name: 'Los Angeles', region: 'CA', country: 'USA', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles' },
  { name: 'Tokyo', region: 'Kanto', country: 'Giappone', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo' },
  { name: 'Seoul', region: 'Seoul', country: 'Corea del Sud', lat: 37.5665, lon: 126.9780, tz: 'Asia/Seoul' },
  { name: 'Sydney', region: 'NSW', country: 'Australia', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney' },
  { name: 'Il Cairo', region: 'Cairo', country: 'Egitto', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo' },
  { name: 'Buenos Aires', region: 'CABA', country: 'Argentina', lat: -34.6037, lon: -58.3816, tz: 'America/Argentina/Buenos_Aires' },
  { name: 'San Paolo', region: 'SP', country: 'Brasile', lat: -23.5505, lon: -46.6333, tz: 'America/Sao_Paulo' },
  { name: 'Reykjavik', region: 'Capital', country: 'Islanda', lat: 64.1466, lon: -21.9426, tz: 'Atlantic/Reykjavik' },
];

export function searchLocalCities(query: string): CityEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return CITIES_DB.slice(0, 8);
  return CITIES_DB.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.region.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q)
  ).slice(0, 8);
}

/**
 * Live geocoding via OpenStreetMap Nominatim for any village/city worldwide.
 */
export async function searchRemoteCities(query: string): Promise<CityEntry[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=6&addressdetails=1&accept-language=it&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as Array<{
      display_name: string;
      lat: string;
      lon: string;
      address?: {
        city?: string;
        town?: string;
        village?: string;
        municipality?: string;
        state?: string;
        country?: string;
        country_code?: string;
      };
    }>;

    return data.map((item) => {
      const addr = item.address || {};
      const name =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.municipality ||
        item.display_name.split(',')[0].trim();
      const region = addr.state || '';
      const country = addr.country || '';
      const lat = parseFloat(item.lat);
      const lon = parseFloat(item.lon);
      const tz = guessTimezoneFromCoords(lat, lon, addr.country_code);
      return { name, region, country, lat, lon, tz };
    });
  } catch {
    return [];
  }
}

function guessTimezoneFromCoords(lat: number, lon: number, countryCode?: string): string {
  const cc = (countryCode || '').toLowerCase();
  const map: Record<string, string> = {
    it: 'Europe/Rome',
    sm: 'Europe/Rome',
    va: 'Europe/Rome',
    fr: 'Europe/Paris',
    de: 'Europe/Berlin',
    es: 'Europe/Madrid',
    ch: 'Europe/Zurich',
    at: 'Europe/Vienna',
    gb: 'Europe/London',
    uk: 'Europe/London',
    ie: 'Europe/Dublin',
    pt: 'Europe/Lisbon',
    nl: 'Europe/Amsterdam',
    be: 'Europe/Brussels',
    gr: 'Europe/Athens',
    jp: 'Asia/Tokyo',
    kr: 'Asia/Seoul',
    eg: 'Africa/Cairo',
    is: 'Atlantic/Reykjavik',
  };
  if (cc && map[cc]) return map[cc];
  // Fallback to approximate Etc/GMT offset by longitude
  const approxHours = Math.round(lon / 15);
  if (approxHours === 0) return 'UTC';
  // Note: POSIX Etc/GMT sign is inverted!
  return approxHours > 0 ? `Etc/GMT-${approxHours}` : `Etc/GMT+${Math.abs(approxHours)}`;
}

/**
 * Convert a local civil date + time in a given IANA timezone to a precise UTC Date.
 * Uses Intl.DateTimeFormat to accurately respect historical DST rules.
 */
export function localToUtcDate(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string
): { utcDate: Date; offsetMinutes: number } {
  // Start with a UTC guess equal to the local wall-clock time
  const wallUtcMs = Date.UTC(year, month - 1, day, hour, minute, 0);

  const getOffsetAt = (ms: number): number => {
    try {
      const d = new Date(ms);
      const dtf = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      });
      const parts = dtf.formatToParts(d);
      const get = (t: string) => parseInt(parts.find((p) => p.type === t)?.value || '0', 10);
      const zonedMs = Date.UTC(
        get('year'),
        get('month') - 1,
        get('day'),
        get('hour') === 24 ? 0 : get('hour'),
        get('minute'),
        get('second')
      );
      return Math.round((zonedMs - ms) / 60000);
    } catch {
      return 60; // fallback UTC+1
    }
  };

  // Two-pass convergence to handle DST transition boundaries
  const offset1 = getOffsetAt(wallUtcMs);
  const guess2 = wallUtcMs - offset1 * 60000;
  const offset2 = getOffsetAt(guess2);
  const finalUtcMs = wallUtcMs - offset2 * 60000;

  return {
    utcDate: new Date(finalUtcMs),
    offsetMinutes: offset2,
  };
}
