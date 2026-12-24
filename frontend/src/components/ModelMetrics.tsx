import { useState } from 'react'
import type { Metrics, StationModels } from '../types'
import overall from '../overall.json'
import clipped from '../clipped.json'

const adjustedName = 'Linear Regression (minimum 0)'
const adjustedStations: Record<string, typeof clipped.overall> = clipped.stations

type Props = { station: string; models: StationModels; year: number }

export default function ModelMetrics({ station, models, year }: Props) {
  const [compare, setCompare] = useState(true)
  const rows = [
    { name: 'Linear Regression', metrics: models.linear_regression.metrics },
    { name: 'Decision Tree', metrics: models.decision_tree.metrics },
  ]

  return <div id="metrics">
    <div className="mb-4 px-1">
      <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
        <input type="checkbox" className="size-4 accent-linear-model" checked={compare}
          onChange={event => setCompare(event.target.checked)} />
        Compare Linear Regression with negative predictions set to zero
      </label>
      {compare && <p className="mt-1 text-[13px] text-muted">
        This adjusts {adjustedStations[station].negatives.toLocaleString('en-GB')} predictions at {station} and {clipped.overall.negatives.toLocaleString('en-GB')} across all stations. Only the comparison rows use adjusted scores.
      </p>}
    </div>
    <MetricsTable title={`Model performance for ${station}`} year={year} rows={rows}
      adjusted={compare ? adjustedStations[station].metrics : undefined}
      description="Lower MAE and RMSE are better (cyclists per hour). Higher R² is better." />
    <MetricsTable title="Overall model performance" year={overall.year} rows={overall.rows}
      adjusted={compare ? clipped.overall.metrics : undefined}
      description={`Pooled results for ${overall.observations.toLocaleString('en-GB')} hourly observations across ${overall.stations} stations. The baseline uses each station’s training average.`} />
  </div>
}

const colors: Record<string, string> = {
  Baseline: 'bg-muted',
  'Linear Regression': 'bg-linear-model',
  [adjustedName]: 'bg-teal-600',
  'Decision Tree': 'bg-tree-model',
}

function MetricsTable({ title, year, description, rows, adjusted }: {
  adjusted?: Metrics
  title: string; year: number; description: string; rows: { name: string; metrics: Metrics }[]
}) {
  const displayed = rows.flatMap(row => row.name === 'Linear Regression' && adjusted
    ? [row, { name: adjustedName, metrics: adjusted }] : [row])
  return <section className="panel mb-[23px] overflow-hidden pt-[23px]">
    <div className="panel-heading flex-wrap px-[23px]">
      <h2 className="[overflow-wrap:anywhere]">{title}</h2>
      <span className="subtle-tag">{year} test set</span>
    </div>
    <p className="panel-description px-[23px]">{description}</p>
    <div className="mt-5 overflow-x-auto">
      <table aria-label={`${title} in ${year}`} className="max-sm:[&_th]:px-2 max-sm:[&_td]:px-2">
        <thead><tr>
          <th scope="col">Model</th>
          <th scope="col" title="Mean absolute error">MAE</th>
          <th scope="col" title="Root mean squared error">RMSE</th>
          <th scope="col" title="Coefficient of determination">R²</th>
        </tr></thead>
        <tbody>{displayed.map(({ name, metrics }) => <tr key={name} className={name === adjustedName ? 'bg-teal-50' : undefined}>
          <th scope="row" className="whitespace-normal">
            <span className={`mr-1.5 inline-block size-2 rounded-full ${colors[name]}`} />{name}
          </th>
          <td>{metrics.MAE.toFixed(2)}</td>
          <td>{metrics.RMSE.toFixed(2)}</td>
          <td>{metrics['R-squared'].toFixed(3)}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </section>
}
