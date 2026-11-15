import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { calendarFeatures, displayCount, predictBoth, timestampKey } from '../src/lib/predictions.ts'
import type { ModelData } from '../src/types.ts'

const models: ModelData = JSON.parse(readFileSync(new URL('../public/data/models.json', import.meta.url), 'utf8'))
const examples = JSON.parse(readFileSync(new URL('./fixtures/python_predictions.json', import.meta.url), 'utf8'))

test('TypeScript reproduces every Notebook 04 Python reference within 1e-7', () => {
  let maximumDifference = 0
  const stations = new Set<string>()
  const months = new Set<number>()
  const weekdays = new Set<number>()
  const hours = new Set<number>()
  for (const example of examples.cases) {
    const features = calendarFeatures(example.date, example.hour)
    const result = predictBoth(models.stations[example.station], features)
    for (const name of ['linear', 'tree'] as const) {
      const difference = Math.abs(result[name] - example[name])
      assert.ok(difference <= examples.tolerance, `${example.station}, ${example.date} ${example.hour}: ${name} differs by ${difference}`)
      maximumDifference = Math.max(maximumDifference, difference)
    }
    stations.add(example.station); months.add(features.month); weekdays.add(features.day_of_week); hours.add(features.hour)
  }
  assert.equal(stations.size, Object.keys(models.stations).length)
  assert.equal(months.size, 12)
  assert.equal(weekdays.size, 7)
  assert.equal(hours.size, 24)
  console.log(`Validated ${examples.cases.length} Python reference inputs across ${stations.size} stations; max difference ${maximumDifference}.`)
})

test('calendar dates use Monday=0, Sunday=6 and handle leap days without timezone shifts', () => {
  assert.deepEqual(calendarFeatures('2025-07-07', 0), { month: 7, day_of_week: 0, hour: 0 })
  assert.deepEqual(calendarFeatures('2025-07-06', 23), { month: 7, day_of_week: 6, hour: 23 })
  assert.deepEqual(calendarFeatures('2028-02-29', 23), { month: 2, day_of_week: 1, hour: 23 })
  assert.throws(() => calendarFeatures('2025-02-29', 12))
  assert.throws(() => calendarFeatures('', 0))
  assert.throws(() => calendarFeatures('2025-07-06', 24))
})

test('display formatting preserves raw values and historical keys preserve supplied hours', () => {
  const raw = -12.7
  assert.equal(displayCount(raw), 0)
  assert.equal(raw, -12.7)
  assert.equal(displayCount(45.6), 46)
  assert.equal(timestampKey('2025-03-30', 3), '2025-03-30T03:00:00')
})
