# Changelog

## 1.0.4 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.0.3 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.0.2 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.0.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.0.0 - 2026-12-20

### Features
- **Frost Card** (`custom:frost-card`): tonight's frost in the garden, illustrated. The status answers « should I cover the plants? » — hard frost, protect tonight, frost risk, plants covered, no frost — and a banner says what to do and by when (*Before 22:00 · frost from 23:40 to 09:00 on the ground*).
- **Tonight, hour by hour**: the air and the ground (estimated colder under a clear and calm sky), the zone under the threshold and the lowest point; how long the frost lasts, the wind, the clouds and the dew point.
- **The next nights**: tonight and the four after it, each with its lowest temperature and its level.
- **Plants covered** (an input_boolean) and **Remind me** (a script given the time as `at`, an automation or a button).
- **Illustrated header**: an apple tree in blossom, a raised bed (under its fleece tunnel once covered), a cloche, a thermometer following the temperature outside; white hoarfrost and sparkling crystals on a frosty night; night with a dark theme.
- Forecasts followed live (`weather/subscribe_forecast`), °C or °F, times in Home Assistant's time zone.
- **Frost Mini Card** (`custom:frost-mini-card`): tonight's lowest and when the ground freezes on two lines, with a zoom to the full card.
- Visual editor for both cards, light and dark themes, 22 languages.
