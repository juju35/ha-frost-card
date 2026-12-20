// The mock garden of the screenshots and animations: a weather entity with its hourly and daily forecasts (answered by
// weather.get_forecasts), the temperature outside, a "plants covered" helper and a reminder script. The clock is fixed
// (20 December, 15:30), so that a capture only changes when the card does.
const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-12-01T00:00:00Z" });

const NOW = new Date(2026, 11, 20, 15, 30).getTime();
const HOUR = 36e5;

// `scene`: protect (a clear, calm night, the ground under 0 °C from late evening), hard (a hard frost), risk (a cloudy
// night just above 0 °C), covered (the protect night with the plants covered), clear (a mild night).
const SCENES = {
  protect: { max: 7, min: -1, clouds: 5, wind: 4, nights: [0, 3, -4, 1], now: 5.8 },
  hard: { max: 2, min: -6, clouds: 0, wind: 3, nights: [-5, -3, 1, 2], now: 1.4 },
  risk: { max: 8, min: 2.4, clouds: 70, wind: 9, nights: [2, 5, 1, 4], now: 7.1 },
  covered: { max: 7, min: -1, clouds: 5, wind: 4, nights: [0, 3, -4, 1], now: 5.8, covered: true },
  clear: { max: 12, min: 7, clouds: 85, wind: 14, nights: [8, 6, 9, 7], now: 11.2 },
};

// The air through the day: the warmest at 15:00, the coldest at 06:30.
const air = (v, t) => {
  const h = (((t - new Date(2026, 11, 20, 15).getTime()) / HOUR) % 24 + 24) % 24;
  const s = h <= 15.5 ? (1 - Math.cos((Math.PI * h) / 15.5)) / 2 : (1 + Math.cos((Math.PI * (h - 15.5)) / 8.5)) / 2;
  return Math.round((v.max + (v.min - v.max) * s) * 10) / 10;
};

const forecasts = (v) => {
  const start = new Date(2026, 11, 20, 15).getTime();
  const hourly = Array.from({ length: 30 }, (_, i) => {
    const t = start + i * HOUR;
    return { datetime: new Date(t).toISOString(), temperature: air(v, t), humidity: 88, cloud_coverage: v.clouds, wind_speed: v.wind, condition: v.clouds > 50 ? "cloudy" : "clear-night" };
  });
  const daily = [v.max, ...v.nights.map((n) => n + 6), 9, 9].map((hi, i) => ({
    datetime: new Date(2026, 11, 20 + i, 12).toISOString(),
    temperature: hi,
    templow: i === 0 ? v.min : i === 1 ? v.min : v.nights[i - 2] ?? 4,
    condition: "partlycloudy",
  }));
  return { hourly, daily };
};

export const pageScript = () => `(() => {
  const N = ${NOW};
  const R = Date;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [N])); }
    static now() { return N; }
  };
  window.__ws = async function (msg) {
    if (msg.type !== "call_service" || msg.service !== "get_forecasts") return null;
    const id = msg.target.entity_id;
    return { response: { [id]: { forecast: this.__ws?.forecasts?.[msg.service_data.type] ?? [] } } };
  };
})();`;

export const setup = (s) => {
  const v = SCENES[s.scene];
  return {
    hass: {
      language: "en",
      locale: { language: "en", time_format: "24" },
      areas: { garden: { area_id: "garden", name: "Garden" } },
      devices: {},
      entities: {},
      states: {
        "weather.home": st("weather.home", v.clouds > 50 ? "cloudy" : "clear-night", { temperature: v.now, temperature_unit: "°C", wind_speed_unit: "km/h", supported_features: 3, friendly_name: "Home" }),
        "sensor.outdoor_temperature": st("sensor.outdoor_temperature", String(v.now), { unit_of_measurement: "°C", device_class: "temperature", friendly_name: "Outdoor temperature" }),
        "input_boolean.plants_covered": { ...st("input_boolean.plants_covered", v.covered ? "on" : "off", { friendly_name: "Plants covered" }), last_changed: new Date(NOW - 36e5).toISOString() },
        "script.frost_reminder": st("script.frost_reminder", "off", { friendly_name: "Frost reminder" }),
      },
      __ws: { forecasts: forecasts(v) },
    },
    config: { weather: "weather.home", temperature: "sensor.outdoor_temperature", covered: "input_boolean.plants_covered", remind_action: "script.frost_reminder", ...s.config },
    open: s.open,
  };
};
