// The airport the boarding pass flies from: the main airport of the city the visitor's device time
// zone is named after, read from the browser without asking and sent nowhere.
// Design: docs/intent/journey/airport/airport-design.md § Where the pass flies from

/** IANA time zone → the IATA code of that zone's city's main airport. */
const AIRPORTS: Record<string, string> = {
  // North America
  'America/New_York': 'JFK', 'US/Eastern': 'JFK', 'America/Detroit': 'DTW', 'America/Indiana/Indianapolis': 'IND',
  'America/Indianapolis': 'IND', 'America/Kentucky/Louisville': 'SDF', 'America/Louisville': 'SDF',
  'America/Chicago': 'ORD', 'US/Central': 'ORD', 'America/Denver': 'DEN', 'US/Mountain': 'DEN', 'America/Boise': 'BOI',
  'America/Phoenix': 'PHX', 'US/Arizona': 'PHX', 'America/Los_Angeles': 'LAX', 'US/Pacific': 'LAX',
  'America/Anchorage': 'ANC', 'US/Alaska': 'ANC', 'America/Juneau': 'JNU', 'Pacific/Honolulu': 'HNL', 'US/Hawaii': 'HNL',
  'America/Puerto_Rico': 'SJU', 'America/Toronto': 'YYZ', 'America/Montreal': 'YUL', 'America/Vancouver': 'YVR',
  'America/Edmonton': 'YEG', 'America/Winnipeg': 'YWG', 'America/Regina': 'YQR', 'America/Halifax': 'YHZ',
  'America/St_Johns': 'YYT', 'America/Mexico_City': 'MEX', 'America/Cancun': 'CUN', 'America/Monterrey': 'MTY',
  'America/Tijuana': 'TIJ',
  // Central and South America, the Caribbean
  'America/Guatemala': 'GUA', 'America/El_Salvador': 'SAL', 'America/Tegucigalpa': 'TGU', 'America/Managua': 'MGA',
  'America/Costa_Rica': 'SJO', 'America/Panama': 'PTY', 'America/Havana': 'HAV', 'America/Jamaica': 'KIN',
  'America/Nassau': 'NAS', 'America/Santo_Domingo': 'SDQ', 'America/Port_of_Spain': 'POS', 'America/Barbados': 'BGI',
  'America/Bogota': 'BOG', 'America/Caracas': 'CCS', 'America/Guayaquil': 'GYE', 'America/Lima': 'LIM',
  'America/La_Paz': 'LPB', 'America/Santiago': 'SCL', 'America/Argentina/Buenos_Aires': 'EZE',
  'America/Buenos_Aires': 'EZE', 'America/Montevideo': 'MVD', 'America/Asuncion': 'ASU', 'America/Sao_Paulo': 'GRU',
  // Europe
  'Europe/London': 'LHR', 'Europe/Dublin': 'DUB', 'Europe/Lisbon': 'LIS', 'Atlantic/Azores': 'PDL',
  'Atlantic/Madeira': 'FNC', 'Atlantic/Canary': 'LPA', 'Atlantic/Reykjavik': 'KEF', 'Europe/Madrid': 'MAD',
  'Europe/Paris': 'CDG', 'Europe/Monaco': 'NCE', 'Europe/Brussels': 'BRU', 'Europe/Amsterdam': 'AMS',
  'Europe/Luxembourg': 'LUX', 'Europe/Berlin': 'BER', 'Europe/Zurich': 'ZRH', 'Europe/Rome': 'FCO', 'Europe/Malta': 'MLA',
  'Europe/Vienna': 'VIE', 'Europe/Prague': 'PRG', 'Europe/Bratislava': 'BTS', 'Europe/Budapest': 'BUD',
  'Europe/Warsaw': 'WAW', 'Europe/Copenhagen': 'CPH', 'Europe/Stockholm': 'ARN', 'Europe/Oslo': 'OSL',
  'Europe/Helsinki': 'HEL', 'Europe/Tallinn': 'TLL', 'Europe/Riga': 'RIX', 'Europe/Vilnius': 'VNO',
  'Europe/Ljubljana': 'LJU', 'Europe/Zagreb': 'ZAG', 'Europe/Sarajevo': 'SJJ', 'Europe/Belgrade': 'BEG',
  'Europe/Skopje': 'SKP', 'Europe/Tirane': 'TIA', 'Europe/Athens': 'ATH', 'Europe/Sofia': 'SOF',
  'Europe/Bucharest': 'OTP', 'Europe/Chisinau': 'KIV', 'Europe/Kyiv': 'KBP', 'Europe/Kiev': 'KBP', 'Europe/Minsk': 'MSQ',
  'Europe/Moscow': 'SVO', 'Europe/Istanbul': 'IST', 'Asia/Istanbul': 'IST',
  // Africa
  'Africa/Casablanca': 'CMN', 'Africa/Algiers': 'ALG', 'Africa/Tunis': 'TUN', 'Africa/Tripoli': 'TIP',
  'Africa/Cairo': 'CAI', 'Africa/Khartoum': 'KRT', 'Africa/Addis_Ababa': 'ADD', 'Africa/Nairobi': 'NBO',
  'Africa/Kampala': 'EBB', 'Africa/Kigali': 'KGL', 'Africa/Dar_es_Salaam': 'DAR', 'Africa/Dakar': 'DSS',
  'Africa/Abidjan': 'ABJ', 'Africa/Accra': 'ACC', 'Africa/Lagos': 'LOS', 'Africa/Kinshasa': 'FIH',
  'Africa/Luanda': 'LAD', 'Africa/Lusaka': 'LUN', 'Africa/Harare': 'HRE', 'Africa/Maputo': 'MPM',
  'Africa/Windhoek': 'WDH', 'Africa/Johannesburg': 'JNB',
  // Asia
  'Asia/Jerusalem': 'TLV', 'Asia/Tel_Aviv': 'TLV', 'Asia/Beirut': 'BEY', 'Asia/Damascus': 'DAM', 'Asia/Amman': 'AMM',
  'Asia/Baghdad': 'BGW', 'Asia/Kuwait': 'KWI', 'Asia/Riyadh': 'RUH', 'Asia/Bahrain': 'BAH', 'Asia/Qatar': 'DOH',
  'Asia/Dubai': 'DXB', 'Asia/Muscat': 'MCT', 'Asia/Tehran': 'IKA', 'Asia/Baku': 'GYD', 'Asia/Tbilisi': 'TBS',
  'Asia/Yerevan': 'EVN', 'Asia/Kabul': 'KBL', 'Asia/Karachi': 'KHI', 'Asia/Tashkent': 'TAS', 'Asia/Dushanbe': 'DYU',
  'Asia/Ashgabat': 'ASB', 'Asia/Bishkek': 'FRU', 'Asia/Almaty': 'ALA', 'Asia/Kolkata': 'DEL', 'Asia/Calcutta': 'DEL',
  'Asia/Colombo': 'CMB', 'Asia/Kathmandu': 'KTM', 'Asia/Katmandu': 'KTM', 'Asia/Thimphu': 'PBH', 'Asia/Dhaka': 'DAC',
  'Asia/Yangon': 'RGN', 'Asia/Rangoon': 'RGN', 'Asia/Bangkok': 'BKK', 'Asia/Vientiane': 'VTE',
  'Asia/Phnom_Penh': 'PNH', 'Asia/Ho_Chi_Minh': 'SGN', 'Asia/Saigon': 'SGN', 'Asia/Kuala_Lumpur': 'KUL',
  'Asia/Singapore': 'SIN', 'Asia/Jakarta': 'CGK', 'Asia/Makassar': 'UPG', 'Asia/Brunei': 'BWN', 'Asia/Manila': 'MNL',
  'Asia/Hong_Kong': 'HKG', 'Asia/Macau': 'MFM', 'Asia/Shanghai': 'PVG', 'Asia/Taipei': 'TPE', 'Asia/Seoul': 'ICN',
  'Asia/Tokyo': 'HND', 'Asia/Ulaanbaatar': 'UBN', 'Asia/Ulan_Bator': 'UBN', 'Asia/Yekaterinburg': 'SVX',
  'Asia/Novosibirsk': 'OVB', 'Asia/Krasnoyarsk': 'KJA', 'Asia/Irkutsk': 'IKT', 'Asia/Vladivostok': 'VVO',
  // Oceania
  'Australia/Perth': 'PER', 'Australia/Darwin': 'DRW', 'Australia/Adelaide': 'ADL', 'Australia/Brisbane': 'BNE',
  'Australia/Sydney': 'SYD', 'Australia/Melbourne': 'MEL', 'Australia/Hobart': 'HBA', 'Pacific/Auckland': 'AKL',
  'Pacific/Fiji': 'NAN', 'Pacific/Guam': 'GUM', 'Pacific/Port_Moresby': 'POM', 'Pacific/Noumea': 'NOU',
  'Pacific/Tahiti': 'PPT',
};

/** The airport for `timeZone`, or undefined when the table has none. */
export const airportFor = (timeZone: string | undefined) => (timeZone ? AIRPORTS[timeZone] : undefined);

/**
 * The pass's route: from the visitor's airport (the content's From value when the table has none),
 * to the content's To value, or to the content's From value when the visitor's airport is that.
 * @spec JOURNEY-AIRPORT-ROUTE-001, JOURNEY-AIRPORT-ROUTE-002, JOURNEY-AIRPORT-ROUTE-003
 */
export function route(timeZone: string | undefined, fallbackFrom: string, to: string) {
  const from = airportFor(timeZone) ?? fallbackFrom;
  return { from, to: from === to ? fallbackFrom : to };
}

/** The device's time zone, as the browser reports it; undefined if it reports none. */
export function deviceTimeZone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}
