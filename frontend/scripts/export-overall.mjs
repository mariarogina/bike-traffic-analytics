// Run after notebook 03 to refresh the pooled scores for the standalone frontend.
import { readFileSync, writeFileSync } from 'node:fs'

const source = new URL('../../data/processed/model_evaluation_summary.json', import.meta.url)
const { test_year, samples, overall_scores } = JSON.parse(readFileSync(source, 'utf8'))
const output = {
  year: test_year,
  stations: samples.length,
  observations: samples.reduce((sum, row) => sum + row['Test observations'], 0),
  rows: overall_scores.map(({ Model, MAE, RMSE, 'R-squared': r2 }) => ({
    name: Model, metrics: { MAE, RMSE, 'R-squared': r2 },
  })),
}
writeFileSync(new URL('../src/overall.json', import.meta.url), JSON.stringify(output, null, 2) + '\n')
