# MMM-KVV changelog
This module adheres to [Semantic Versioning](http://semver.org/).

## [1.1.0] - 2026-12-22

### Fixed
- Restored connection: departures now come from the KVV journey planner (EFA), the live.kvv.de API is gone
- No crash when the server can't be reached

### Added
- `presenceTimeout`: no requests while nobody is there

### Changed
- Lines and direction are filtered before `maxConn` is applied, so `maxConn` counts the connections shown
- Sorted by actual departure time, cancelled connections are left out
- Several instances may show the same stop
- Without presence detection the API is asked only every 5 minutes, with it every minute; the minutes are counted down locally
- At most one request per `reload` interval and stop (30 seconds or more), with growing pauses after errors
- `USER_PRESENCE` no longer triggers a request each time, only when somebody comes back
- `request` dependency and `apiKey` option removed

## [1.0.3] - 2016-10-21

### Fixed
- Restored connection by switching API url prefix to "https://"

### Added
- Version info now shown inside 'MMM-KVV.js'

## [1.0.2] - 2016-09-03

### Changed
- "Departure" changed to "Due" in English translation file (en.json)
- Due time is given as time phrase: '2 min' -> 'In 2 minutes'
- Increased space between 'line' and 'destination' columns
- Node helper now reports back with the console line "Starting node helper for: MMM-KVV"

## [1.0.1] - 2016-08-29

### Added
- Animation upon module disappearance
- Animation upon module reappearance
- Short text advertizing no connections shortly before module disappears

### Fixed
- Module failed to reappear once it had disappeared

## [1.0.0] - 2016-08-25 
### Initial release