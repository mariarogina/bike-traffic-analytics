import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { indexHistory, findObservation, historicalPatterns } from '../src/lib/history.ts'
import type { HistoricalObservation, ModelData, StationData } from '../src/types.ts'

const models: ModelData = JSON.parse(readFileSync(new URL('../public/data/models.json', import.meta.url), 'utf8'))
const locations: StationData = JSON.parse(readFileSync(new URL('../public/data/stations.json', import.meta.url), 'utf8'))
const records: HistoricalObservation[] = JSON.parse(readFileSync(new URL('../public/data/historical_2025.json', import.meta.url), 'utf8'))
const history = indexHistory(records)

test('all exported models have real, distinct Helsinki coordinates with exact name matches', () => {
  assert.deepEqual(locations.missing_stations, [])
  assert.deepEqual(locations.stations.map(station => station.name).sort(), Object.keys(models.stations).sort())
  assert.equal(new Set(locations.stations.map(station => `${station.latitude},${station.longitude}`)).size, locations.stations.length)
  for (const station of locations.stations) {
    assert.ok(station.latitude > 60 && station.latitude < 61)
    assert.ok(station.longitude > 24 && station.longitude < 26)
  }
})

test('missing counts, recorded zeros, flagged observations, and absent hours stay distinct', () => {
  for (const predicate of [
    (r: HistoricalObservation) => r.count === null,
    (r: HistoricalObservation) => r.count === 0 && r.eligible_for_model,
    (r: HistoricalObservation) => r.is_long_zero_run,
  ]) {
    const record = records.find(predicate)!
    assert.ok(record)
    assert.deepEqual(findObservation(history, record.station, record.datetime.slice(0, 10), Number(record.datetime.slice(11, 13))), record)
  }
  assert.equal(findObservation(history, 'Eteläesplanadi', '2025-03-30', 3), undefined)
  assert.equal(findObservation(history, 'Eteläesplanadi', '2028-02-29', 12), undefined)
})

test('historical chart means use the same eligible population as the notebooks', () => {
  const patterns = historicalPatterns(models.stations['Eteläesplanadi'], history.get('Eteläesplanadi'))
  assert.equal(patterns.hourly.length, 24)
  assert.equal(patterns.monthly.length, 12)
  assert.ok(Math.abs(patterns.monthly[4].actual! - 75.3534946236559) < 0.00001)
  assert.ok(Math.abs(patterns.monthly[4].rawLinear! - 50.227936103942135) < 1e-8)
  assert.ok(Math.abs(patterns.monthly[4].rawTree! - 46.68785773207606) < 1e-8)
  assert.equal(patterns.monthly[4].linear, 50)
})
