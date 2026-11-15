import { readFile, writeFile } from 'node:fs/promises'
import proj4 from 'proj4'

// Helsinki's projected system: ETRS-GK25, EPSG:3879. x=easting, y=northing in this CSV.
// National Land Survey: https://www.maanmittauslaitos.fi/kartat-ja-paikkatieto/koordinaatit-ja-paikannus/epsg-koodit-ja-proj-muunnosohjelma
const gk25 = '+proj=tmerc +lat_0=0 +lon_0=25 +k=1 +x_0=25500000 +y_0=0 +ellps=GRS80 +towgs84=0,0,0 +units=m +no_defs'
const raw = await readFile(new URL('../../data/raw/pyoralaskentapisteiden_sijainnit.csv', import.meta.url))
const lines = new TextDecoder('windows-1252').decode(raw).replace(/\r/g, '').split('\n').filter(Boolean)
if (lines[0] !== 'piste;x;y') throw new Error('The station CSV columns have changed.')
const models = JSON.parse(await readFile(new URL('../public/data/models.json', import.meta.url), 'utf8'))
const sourceRows = new Map(lines.slice(1).map(line => {
  const [name, x, y] = line.split(';') // Keep station-name spaces exactly as supplied.
  return [name, [Number(x.replace(',', '.')), Number(y.replace(',', '.'))]]
}))
const stations = []
const missingStations = []
for (const name of Object.keys(models.stations)) {
  const coordinates = sourceRows.get(name)
  if (!coordinates || !coordinates.every(Number.isFinite)) { missingStations.push(name); continue }
  const [longitude, latitude] = proj4(gk25, 'EPSG:4326', coordinates)
  if (latitude < 59 || latitude > 61 || longitude < 23 || longitude > 26) throw new Error(`Unexpected Helsinki coordinates: ${name}`)
  const restored = proj4('EPSG:4326', gk25, [longitude, latitude])
  if (Math.hypot(restored[0] - coordinates[0], restored[1] - coordinates[1]) > 0.01) throw new Error(`Coordinate round trip failed: ${name}`)
  stations.push({ name, latitude, longitude })
}
const result = { source_crs: 'EPSG:3879', output_crs: 'EPSG:4326', stations, missing_stations: missingStations }
await writeFile(new URL('../public/data/stations.json', import.meta.url), JSON.stringify(result, null, 2) + '\n')
console.log(`Mapped ${stations.length} modelled stations. Missing coordinates: ${missingStations.length}.`)
if (missingStations.length) console.log(missingStations)
