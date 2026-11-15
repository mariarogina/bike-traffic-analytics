import { useState } from 'react'
import { Bar, BarChart, Brush, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { ChartRow, StationModels } from '../types'

const colors = { actual: '#586766', linear: '#309041', tree: '#C88A46' }
const series = [
  { key: 'actual', name: 'Actual' },
  { key: 'linear', name: 'Linear Regression' },
  { key: 'tree', name: 'Decision Tree' },
] as const

function ComparisonChart({ rows, mean = false, selectedDay = false }: { rows: ChartRow[]; mean?: boolean; selectedDay?: boolean }) {
  const [visible, setVisible] = useState({ actual: true, linear: true, tree: true })
  const [range, setRange] = useState({ startIndex: 0, endIndex: rows.length - 1 })
  const zoomed = range.startIndex !== 0 || range.endIndex !== rows.length - 1

  return <div className="mt-3.5 min-w-0">
    <span className="ml-0.5 block text-[12px] text-muted">{mean ? 'Mean cyclists per hour' : 'Cyclists per hour'}</span>
    <ResponsiveContainer width="100%" height={280} minWidth={0}>
      <LineChart data={rows} margin={{ top: 12, right: 44, bottom: 4, left: 0 }}>
        <CartesianGrid vertical={false} stroke="#e9eeeb" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#71807a' }} minTickGap={22} interval="preserveStartEnd" />
        <YAxis width={65} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#71807a' }}
          label={selectedDay ? { value: 'Cyclists per hour', angle: -90, position: 'insideLeft', style: { fill: '#71807a', fontSize: 12 } } : undefined} />
        <Tooltip filterNull={false} contentStyle={{ borderRadius: 10, border: '1px solid #dbe4df', fontSize: 13 }}
          labelFormatter={label => selectedDay ? `Hour: ${label}` : String(label)}
          formatter={(value, name) => [typeof value === 'number'
            ? `${value.toLocaleString('en-GB', { maximumFractionDigits: 1 })} cyclists per hour`
            : name === 'Actual' ? 'No measurement available' : 'No data available', name]} />
        <Line type="linear" dataKey="actual" hide={!visible.actual} name="Actual" stroke={colors.actual} strokeWidth={2.5} activeDot={{ r: 4 }} dot={false} connectNulls={false} isAnimationActive={false} />
        <Line type="linear" dataKey="linear" hide={!visible.linear} name="Linear Regression" stroke={colors.linear} strokeWidth={2} strokeDasharray="6 3" activeDot={{ r: 4 }} dot={false} connectNulls={false} isAnimationActive={false} />
        <Line type="linear" dataKey="tree" hide={!visible.tree} name="Decision Tree" stroke={colors.tree} strokeWidth={2} strokeDasharray="2 3" activeDot={{ r: 4 }} dot={false} connectNulls={false} isAnimationActive={false} />
        <Brush dataKey="label" height={24} stroke="#8c8c8c" fill="#f2f2f2"
          startIndex={range.startIndex} endIndex={range.endIndex} travellerWidth={10}
          ariaLabel="Adjust the displayed range"
          onChange={next => {
            if (next.startIndex !== undefined && next.endIndex !== undefined) {
              setRange({ startIndex: next.startIndex, endIndex: next.endIndex })
            }
          }} />
      </LineChart>
    </ResponsiveContainer>
    <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Visible chart series">
      {series.map(item => <button key={item.key} type="button" aria-pressed={visible[item.key]}
        onClick={() => setVisible(previous => ({ ...previous, [item.key]: !previous[item.key] }))}
        className="flex items-center gap-1.5 rounded-md border border-line px-2 py-1 text-[12px] hover:bg-canvas aria-[pressed=false]:opacity-50 aria-[pressed=false]:line-through">
        <span className="size-2 rounded-full" style={{ backgroundColor: colors[item.key] }} />{item.name}
      </button>)}
    </div>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-muted">
      <p>Hover for values. Click a series to toggle it. Drag the range handles to zoom.</p>
      <button type="button" disabled={!zoomed} onClick={() => setRange({ startIndex: 0, endIndex: rows.length - 1 })}
        className="rounded border border-line px-2 py-1 hover:bg-canvas disabled:cursor-default disabled:opacity-40">Reset range</button>
    </div>
  </div>
}

export function DailyTraffic({ rows, date, station }: { rows: ChartRow[]; date: string; station: string }) {
  return <section aria-label="Daily actual and predicted traffic" className="panel min-w-0 px-[23px] pt-[22px] pb-[15px] max-lg:px-[17px] max-lg:pt-[18px] max-md:p-[22px] max-sm:px-4 max-sm:pt-[19px] max-sm:pb-3.5">
    <div className="panel-heading"><div><h2>Actual vs Predicted</h2></div><span className="subtle-tag">{date}</span></div>
    <p className="panel-description">{station} · hourly measurements and predictions, 00:00 to 23:00</p>
    <ComparisonChart key={date} rows={rows} selectedDay />

  </section>
}

export function PatternCharts({ hourly, monthly, loading, failed }: { hourly: ChartRow[]; monthly: ChartRow[]; loading: boolean; failed: boolean }) {
  return <section className="grid grid-cols-1 gap-5 md:grid-cols-2" id="patterns" aria-label="Historical traffic patterns">
    {[
      { title: 'Traffic by hour', eyebrow: '', rows: hourly, description: 'Average hourly shape across eligible 2025 readings' },
      { title: 'Traffic by month', eyebrow: '', rows: monthly, description: 'Monthly mean hourly counts · January–December 2025' },
    ].map(chart => <article className="panel min-w-0 px-[23px] pt-[22px] pb-[15px] max-lg:px-[17px] max-lg:pt-[18px] max-md:p-[22px] max-sm:px-4 max-sm:pt-[19px] max-sm:pb-3.5" key={chart.title}>
      <div className="panel-heading"><div>{chart.eyebrow && <span className="eyebrow">{chart.eyebrow}</span>}<h2>{chart.title}</h2></div></div>
      <p className="panel-description">{chart.description}</p>
      {loading ? <div className="chart-placeholder">Loading historical patterns…</div>
        : failed ? <div className="chart-placeholder">Historical patterns are unavailable.</div>
        : <ComparisonChart rows={chart.rows} mean />}

    </article>)}
  </section>
}

export function ModelComparison({ models }: { models: StationModels }) {
  const rows = [
    { name: 'Linear Regression', MAE: models.linear_regression.metrics.MAE, fill: colors.linear },
    { name: 'Decision Tree', MAE: models.decision_tree.metrics.MAE, fill: colors.tree },
  ]
  return <section className="panel min-w-0 px-[23px] pt-[22px] pb-[15px] max-lg:px-[17px] max-lg:pt-[18px] max-md:p-[22px] max-sm:px-4 max-sm:pt-[19px] max-sm:pb-3.5" aria-label="Model test error comparison">
    <div className="panel-heading"><div><h2>Model comparison</h2></div><span className="subtle-tag">2025 test set</span></div>
    <p className="panel-description">Mean absolute error for this station · lower is better</p>
    <div className="mt-3.5 min-w-0"><span className="ml-0.5 block text-[12px] text-muted">MAE · cyclists / hour</span>
      <ResponsiveContainer width="100%" height={220} minWidth={0}>
        <BarChart data={rows} margin={{ top: 15, right: 15, bottom: 0, left: -12 }}>
          <CartesianGrid vertical={false} stroke="#e9eeeb" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 13 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
          <Tooltip formatter={value => typeof value === 'number' ? value.toFixed(2) : String(value)} />
          <Bar dataKey="MAE" name="Test MAE" radius={[5, 5, 0, 0]} maxBarSize={85} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </section>
}
