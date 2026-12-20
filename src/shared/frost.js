// ── Frost ────────────────────────────────────────────────────────────────────
// Tonight's frost from a weather entity's forecasts: shared by the full and the mini card, and read by the tests.
// Readings are kept in °C; a °F weather entity or sensor is converted, and converted back for display.
export const FR_HOUR = 36e5;
export const FR_DAY = 24 * FR_HOUR;
// The nights shown: tonight and the four after it.
export const FR_NIGHTS = 5;
// Tonight runs from 18:00 to 09:00 (before 09:00, the night that is ending).
export const FR_DUSK = 18;
export const FR_DAWN = 9;
// A frost risk within this many degrees above the threshold; a hard frost this many below it.
export const FR_MARGIN = 2;
export const FR_HARD = 3;
// The levels of a night, from the mildest: none, risk, frost, hard.
export const FR_LEVELS = ["none", "risk", "frost", "hard"];
// The names that give an outdoor temperature sensor away.
export const FR_OUTSIDE = /outdoor|outside|exterior|ext(é|e)rieur|au(ß|ss)en|garden|jardin|garten|buiten|esterno/i;

// A state's number (null when unavailable, unknown or not a number).
export const frNum = (st) => {
  if (!st || ["unavailable", "unknown", ""].includes(st.state)) return null;
  const v = Number(st.state);
  return Number.isFinite(v) ? v : null;
};

// °F or °C, from a unit text.
export const frFahrenheit = (unit) => /F/.test(unit || "");
export const frCelsius = (v, unit) => (v == null || !Number.isFinite(v) ? null : frFahrenheit(unit) ? ((v - 32) * 5) / 9 : v);
export const frShown = (c, unit) => (c == null ? null : frFahrenheit(unit) ? (c * 9) / 5 + 32 : c);

// A wind speed in km/h, from the weather entity's unit.
export const frKmh = (v, unit) => {
  if (v == null || !Number.isFinite(Number(v))) return null;
  const n = Number(v);
  const u = String(unit || "km/h").toLowerCase();
  if (u === "m/s") return n * 3.6;
  if (u === "mph") return n * 1.609344;
  if (u === "kn" || u === "kt") return n * 1.852;
  return n;
};

// The dew point (°C) from the air and its relative humidity (Magnus formula).
export const frDew = (t, rh) => {
  if (t == null || rh == null || !(rh > 0)) return null;
  const g = Math.log(Math.min(100, rh) / 100) + (17.62 * t) / (243.12 + t);
  return (243.12 * g) / (17.62 - g);
};

// The grass at night: colder than the air (measured at 2 m) under a clear and calm sky, up to 3 °C.
export const frGround = (air, clouds, kmh) => {
  if (air == null) return null;
  const clear = 1 - Math.min(100, Math.max(0, clouds ?? 50)) / 100;
  const calm = Math.max(0, 1 - (kmh ?? 5) / 20);
  return air - 3 * clear * calm;
};

// A night's level from its lowest temperature and the threshold (°C).
export const frLevel = (min, thr) => (min == null ? null : min <= thr - FR_HARD ? "hard" : min <= thr ? "frost" : min <= thr + FR_MARGIN ? "risk" : "none");

// Tonight's window in `tz`: 18:00 to 09:00, the night ending until 09:00 (`now` included when the night has begun).
export const frWindow = (now, tz) => {
  const p = rcParts(now, tz);
  if (p.h < FR_DAWN) return { start: now, end: rcWall(p.y, p.mo, p.d, FR_DAWN, 0, tz), evening: rcDayStart(now, tz, -1) };
  const dusk = rcWall(p.y, p.mo, p.d, FR_DUSK, 0, tz);
  return { start: Math.max(now, dusk), end: rcWall(p.y, p.mo, p.d + 1, FR_DAWN, 0, tz), evening: rcDayStart(now, tz) };
};

const frAt = (e) => (typeof e.datetime === "number" ? e.datetime : Date.parse(e.datetime));
// When `pts` cross `thr` downwards (from) and back up (to), linearly between two hours.
const frCross = (a, b, thr) => a.t + ((b.t - a.t) * (a.ground - thr)) / (a.ground - b.ground || 1);

// Tonight from the hourly forecast: the points (air, estimated ground, wind, clouds, dew point, all °C and km/h), the
// lowest air and ground, when the ground freezes and thaws, the level (hard from the air, frost and risk from the
// ground), and the night's wind (in the entity's unit), clouds and dew point.
// `now` (°C): the outdoor sensor's reading, the first point when the night has begun.
export const frTonight = (hourly, { now, tz, thr, unit, windUnit, current = null }) => {
  const w = frWindow(now, tz);
  const pts = (hourly || [])
    .map((e) => {
      const t = frAt(e);
      const air = frCelsius(Number(e.temperature), unit);
      const kmh = frKmh(e.wind_speed, windUnit);
      const dew = e.dew_point != null ? frCelsius(Number(e.dew_point), unit) : frDew(air, Number(e.humidity));
      const ws = Number.isFinite(Number(e.wind_speed)) && e.wind_speed != null ? Number(e.wind_speed) : null;
      return { t, air, ground: frGround(air, e.cloud_coverage, kmh), kmh, ws, clouds: e.cloud_coverage ?? null, dew };
    })
    .filter((p) => Number.isFinite(p.t) && p.air != null && p.t >= w.start - FR_HOUR && p.t <= w.end)
    .sort((a, b) => a.t - b.t);
  if (current != null && now >= w.start) {
    const next = pts.find((p) => p.t > now) || {};
    pts.unshift({ t: now, air: current, ground: frGround(current, next.clouds, next.kmh), kmh: next.kmh ?? null, ws: next.ws ?? null, clouds: next.clouds ?? null, dew: next.dew ?? null });
    while (pts[1] && pts[1].t <= now) pts.splice(1, 1);
  }
  if (!pts.length) return null;
  const low = (k) => pts.reduce((m, p) => (p[k] != null && (m == null || p[k] < m[k]) ? p : m), null);
  const air = low("air");
  const ground = low("ground");
  let from = null;
  let to = null;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const prev = pts[i - 1];
    if (p.ground <= thr && from == null) from = prev ? frCross(prev, p, thr) : p.t;
    if (from != null && p.ground <= thr) to = pts[i + 1] && pts[i + 1].ground > thr ? frCross(p, pts[i + 1], thr) : p.t;
  }
  const mean = (k) => {
    const v = pts.map((p) => p[k]).filter((x) => x != null);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  return { pts, start: w.start, end: w.end, air, ground, from, to, wind: mean("ws"), clouds: mean("clouds"), dew: low("dew")?.dew ?? null, level: air.air <= thr - FR_HARD ? "hard" : frLevel(Math.max(ground.ground, thr - FR_HARD + 0.1), thr) };
};

// The next nights from the daily forecast: night k (k ≥ 1) runs from the evening of the day k days after tonight's to
// the morning after, whose daily low it takes. Tonight is the hourly forecast's (or the next daily low without it).
export const frNights = (daily, { now, tz, thr, unit, tonight }) => {
  const w = frWindow(now, tz);
  const lows = new Map();
  for (const e of daily || []) {
    const t = frAt(e);
    const v = frCelsius(Number(e.templow ?? e.temperature), unit);
    if (Number.isFinite(t) && v != null) lows.set(rcDayStart(t, tz), v);
  }
  const out = [];
  for (let k = 0; k < FR_NIGHTS; k++) {
    const evening = rcDayStart(w.evening + FR_DAY / 2, tz, k);
    const morning = rcDayStart(evening + FR_DAY / 2, tz, 1);
    const min = k === 0 && tonight ? tonight.air.air : (lows.get(morning) ?? null);
    const level = k === 0 && tonight ? tonight.level : frLevel(min, thr);
    if (min != null) out.push({ k, evening, min, level });
  }
  return out;
};

// The weather entity, the outdoor sensor and the helpers: the config's, else the first weather entity and a temperature
// sensor named like the outdoors.
export const frDiscover = (hass, config) => {
  const ids = Object.keys(hass.states || {});
  const label = (id) => `${id} ${hass.states[id]?.attributes?.friendly_name || ""}`;
  const weathers = ids.filter((id) => id.startsWith("weather."));
  const hourly = weathers.find((id) => (hass.states[id].attributes?.supported_features ?? 0) & 2);
  const outdoor = ids.find((id) => id.startsWith("sensor.") && hass.states[id].attributes?.device_class === "temperature" && FR_OUTSIDE.test(label(id)));
  return {
    weather: config.weather || hourly || weathers[0] || null,
    temperature: config.temperature || outdoor || null,
    covered: config.covered || null,
    remind_action: config.remind_action || null,
  };
};

// The Intl formats, made once per language and options (a render formats many numbers and hours).
export const frIntlCache = new Map();
export const frIntl = (Kind, lang, opts) => {
  const key = `${Kind.name}|${lang}|${JSON.stringify(opts)}`;
  if (!frIntlCache.has(key)) frIntlCache.set(key, new Kind(lang, opts));
  return frIntlCache.get(key);
};
