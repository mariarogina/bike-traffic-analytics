import type { ChartRow, HistoricalObservation, HistoryIndex, StationModels } from '../types'
import { calendarFeatures, displayCount, predictBoth, timestampKey } from './predictions.ts'

export function indexHistory(records: HistoricalObservation[]): HistoryIndex {
  const index: HistoryIndex = new Map()
  for (const record of records) {
    if (!index.has(record.station)) index.set(record.station, new Map())
    index.get(record.station)!.set(record.datetime, record)
  }
  return index
}

export function findObservation(history: HistoryIndex | null, station: string, date: string, hour: number) {
  return history?.get(station)?.get(timestampKey(date, hour))
}

export function dailyChart(models: StationModels, records: Map<string, HistoricalObservation> | undefined, date: string): ChartRow[] {
  const rows: ChartRow[] = []
  for (let hour = 0; hour < 24; hour++) {
    const raw = predictBoth(models, calendarFeatures(date, hour))
    const observed = records?.get(timestampKey(date, hour))
    rows.push({ label: `${String(hour).padStart(2, '0')}:00`, actual: observed?.count ?? null,
      linear: displayCount(raw.linear), tree: displayCount(raw.tree), rawLinear: raw.linear, rawTree: raw.tree })
  }
  return rows
}

// Aggregate only eligible observations, with identical rows for actuals and both models.
export function historicalPatterns(models: StationModels, records: Map<string, HistoricalObservation> | undefined) {
  const hours = Array.from({ length: 24 }, () => ({ count: 0, actual: 0, linear: 0, tree: 0 }))
  const months = Array.from({ length: 12 }, () => ({ count: 0, actual: 0, linear: 0, tree: 0 }))
  for (const record of records?.values() ?? []) {
    if (!record.eligible_for_model || record.count === null) continue
    const input = calendarFeatures(record.datetime.slice(0, 10), Number(record.datetime.slice(11, 13)))
    const raw = predictBoth(models, input)
    for (const bucket of [hours[input.hour], months[input.month - 1]]) {
      bucket.count++
      bucket.actual += record.count
      bucket.linear += raw.linear
      bucket.tree += raw.tree
    }
  }
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const hourly: ChartRow[] = []
  const monthly: ChartRow[] = []
  for (let hour = 0; hour < hours.length; hour++) {
    const bucket = hours[hour]
    const rawLinear = bucket.count ? bucket.linear / bucket.count : null
    const rawTree = bucket.count ? bucket.tree / bucket.count : null
    hourly.push({ label: String(hour).padStart(2, '0'), actual: bucket.count ? bucket.actual / bucket.count : null,
      linear: rawLinear === null ? null : displayCount(rawLinear),
      tree: rawTree === null ? null : displayCount(rawTree), rawLinear, rawTree })
  }
  for (let month = 0; month < months.length; month++) {
    const bucket = months[month]
    const rawLinear = bucket.count ? bucket.linear / bucket.count : null
    const rawTree = bucket.count ? bucket.tree / bucket.count : null
    monthly.push({ label: monthNames[month], actual: bucket.count ? bucket.actual / bucket.count : null,
      linear: rawLinear === null ? null : displayCount(rawLinear),
      tree: rawTree === null ? null : displayCount(rawTree), rawLinear, rawTree })
  }
  return { hourly, monthly }
}
