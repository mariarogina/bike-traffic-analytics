import type { Features, HistoryIndex, ModelData } from '../types'
import { displayCount, predictBoth } from '../lib/predictions'
import { findObservation } from '../lib/history'

type Props = {
  data: ModelData; history: HistoryIndex | null; selected: string; input: Features
  date: string; hour: number; onSelect: (name: string) => void; loading: boolean; failed: boolean
}

export default function StationTable({ data, history, selected, input, date, hour, onSelect, loading, failed }: Props) {
  return <section className="panel overflow-hidden pt-[23px] pb-1 [&>.panel-heading]:px-[23px] [&>.panel-description]:px-[23px] max-sm:[&>.panel-heading]:flex-col max-sm:[&>.panel-heading]:items-start" id="stations">
    <div className="panel-heading"><div><h2>Compare stations traffic by hour</h2></div>
      <span className="subtle-tag">{date} · {String(hour).padStart(2, '0')}:00</span></div>
    <p className="panel-description">Click a station to explore</p>
    <div className="mt-5 overflow-x-auto"><table>
      <thead><tr><th scope="col">Counting station</th><th scope="col"><span className="mr-1.5 inline-block size-[5px] rounded-full bg-linear-model" />Linear Regression</th>
        <th scope="col"><span className="mr-1.5 inline-block size-[5px] rounded-full bg-tree-model" />Decision Tree</th><th scope="col">Actual measurement</th></tr></thead>
      <tbody>{Object.entries(data.stations).map(([name, models]) => {
        const prediction = predictBoth(models, input)
        const observation = findObservation(history, name, date, hour)
        return <tr key={name} className={selected === name ? 'bg-[#f0f8ec] [&_td]:!text-[#386449]' : ''}>
          <th scope="row"><button className="border-0 bg-transparent p-0 text-left text-xs text-[#54705a] aria-pressed:font-semibold aria-pressed:text-[#2b684d] [&>span]:ml-1 [&>span]:text-[#32785d] [&>span]:opacity-0 hover:[&>span]:opacity-100 aria-pressed:[&>span]:opacity-100" onClick={() => onSelect(name)} aria-pressed={selected === name}>{name}<span aria-hidden="true"> ↗</span></button></th>
          <td title={`Raw: ${prediction.linear}`}>{displayCount(prediction.linear).toLocaleString('en-GB')}</td>
          <td title={`Raw: ${prediction.tree}`}>{displayCount(prediction.tree).toLocaleString('en-GB')}</td>
          <td>{date.startsWith('2025-') && loading ? <span className="text-[12px] text-muted">Loading…</span>
            : date.startsWith('2025-') && failed ? <span className="text-[12px] text-muted">Measurements unavailable</span>
            : observation?.count !== null && observation?.count !== undefined
              ? <>{observation.count.toLocaleString('en-GB')}{!observation.eligible_for_model && <span className="text-[11px] text-[#356b82]"> · flagged</span>}</>
              : <span className="text-[12px] text-muted">No measurement available</span>}</td>
        </tr>
      })}</tbody>
    </table></div>
  </section>
}
