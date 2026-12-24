// Run with Node 22.12+ --experimental-strip-types after updating the model exports.
import { readFileSync, writeFileSync } from 'node:fs'
import { calendarFeatures, predictLinear } from '../src/lib/predictions.ts'

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const { stations, test_year } = read('../public/data/models.json')
const overall = read('../src/overall.json')

function accumulator() {
  let n = 0, sum = 0, squares = 0, negatives = 0
  const errors = [{ absolute: 0, squared: 0 }, { absolute: 0, squared: 0 }]
  return {
    add(actual, raw) {
      n++
      sum += actual
      squares += actual ** 2
      if (raw < 0) negatives++
      for (const [i, prediction] of [raw, Math.max(0, raw)].entries()) {
        errors[i].absolute += Math.abs(prediction - actual)
        errors[i].squared += (prediction - actual) ** 2
      }
    },
    finish(expectedCount, expected) {
      if (n !== expectedCount || !n) throw new Error('Test population mismatch')
      const [original, clipped] = errors.map(({ absolute, squared }) => ({
        MAE: absolute / n, RMSE: Math.sqrt(squared / n),
        'R-squared': 1 - squared / (squares - sum ** 2 / n),
      }))
      for (const key of Object.keys(original)) {
        if (!(Math.abs(original[key] - expected[key]) < 1e-7)) throw new Error('Notebook mismatch for ' + key)
      }
      return { negatives, metrics: clipped }
    },
  }
}

const pooled = accumulator()
const local = new Map(Object.keys(stations).map(name => [name, accumulator()]))
for (const { station, datetime, count, eligible_for_model } of read(`../public/data/historical_${test_year}.json`)) {
  if (!eligible_for_model || count === null) continue
  const features = calendarFeatures(datetime.slice(0, 10), Number(datetime.slice(11, 13)))
  const raw = predictLinear(stations[station].linear_regression, features)
  local.get(station).add(count, raw)
  pooled.add(count, raw)
}
const result = {
  overall: pooled.finish(overall.observations, overall.rows.find(row => row.name === 'Linear Regression').metrics),
  stations: Object.fromEntries([...local].map(([name, scores]) => {
    const model = stations[name]
    return [name, scores.finish(model.test_observations, model.linear_regression.metrics)]
  })),
}
console.log(result.overall)
writeFileSync(new URL('../src/clipped.json', import.meta.url), JSON.stringify(result, null, 2) + '\n')
