// A mock Home Assistant with a weather entity and its forecasts (followed live through connection.subscribeMessage,
// or answered by weather.get_forecasts through callWS), the temperature outside, a "plants covered" helper and a
// reminder script.
export const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-01-01T00:00:00Z" });

export const HOUR = 36e5;

// The air from 15:00 on `day`: the warmest at 15:00, `min` at 06:30 the morning after.
export const hourly = (now, { max = 7, min = -1, clouds = 5, wind = 4, unit = "°C", hours = 30 } = {}) => {
  const d = new Date(now);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 15).getTime();
  return Array.from({ length: hours }, (_, i) => {
    const h = i % 24;
    const s = h <= 15.5 ? (1 - Math.cos((Math.PI * h) / 15.5)) / 2 : (1 + Math.cos((Math.PI * (h - 15.5)) / 8.5)) / 2;
    const c = max + (min - max) * s;
    return { datetime: new Date(start + i * HOUR).toISOString(), temperature: unit === "°F" ? (c * 9) / 5 + 32 : Math.round(c * 10) / 10, humidity: 88, cloud_coverage: clouds, wind_speed: wind };
  });
};

// One entry a day at noon from today: `lows` are the lows of the mornings after today (tomorrow first).
export const daily = (now, lows = [-1, 0, 3, -4, 1, 5]) => {
  const d = new Date(now);
  return [8, ...lows].map((_, i) => ({ datetime: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12).toISOString(), temperature: 9, templow: i === 0 ? 6 : lows[i - 1] }));
};

export const makeHass = ({ now = Date.now(), forecast = {}, lows, covered = "off", outside = "5.8", unit = "°C", live = true, ...overrides } = {}) => {
  const fc = { hourly: hourly(now, { unit, ...forecast }), daily: daily(now, lows) };
  const hass = {
    language: "en",
    locale: { language: "en", time_format: "24" },
    themes: { darkMode: false },
    areas: {},
    devices: {},
    entities: {},
    states: {
      "weather.home": st("weather.home", "clear-night", { temperature_unit: unit, wind_speed_unit: "km/h", supported_features: 3, friendly_name: "Home" }),
      "sensor.outdoor_temperature": st("sensor.outdoor_temperature", outside, { unit_of_measurement: unit, device_class: "temperature", friendly_name: "Outdoor temperature" }),
      "input_boolean.plants_covered": { ...st("input_boolean.plants_covered", covered === "yesterday" ? "on" : covered, { friendly_name: "Plants covered" }), last_changed: new Date(now - (covered === "yesterday" ? 30 : 1) * 36e5).toISOString() },
      "script.frost_reminder": st("script.frost_reminder", "off", { friendly_name: "Frost reminder" }),
    },
    calls: [],
    ws: [],
    subs: [],
    fc,
    callService(domain, service, data) {
      this.calls.push([domain, service, data]);
    },
    callWS: async (msg) => {
      hass.ws.push(msg);
      if (msg.type !== "call_service" || msg.service !== "get_forecasts") return null;
      return { response: { [msg.target.entity_id]: { forecast: hass.fc[msg.service_data.type] } } };
    },
    ...overrides,
  };
  if (live)
    hass.connection = {
      subscribeMessage: async (cb, msg) => {
        const sub = { msg, cb, off: false };
        hass.subs.push(sub);
        setTimeout(() => cb({ type: msg.forecast_type, forecast: hass.fc[msg.forecast_type] }), 0);
        return () => {
          sub.off = true;
        };
      },
    };
  return hass;
};
