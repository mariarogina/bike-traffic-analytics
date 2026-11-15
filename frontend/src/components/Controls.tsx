type Props = {
  stations: string[]; station: string; date: string; hour: number
  onStation: (name: string) => void; onDate: (date: string) => void; onHour: (hour: number) => void
}

export default function Controls({ stations, station, date, hour, onStation, onDate, onHour }: Props) {
  return <section className="grid grid-cols-[1.25fr_1fr] items-end gap-3.5 p-4 sm:grid-cols-[1.5fr_1fr_.8fr] sm:px-6 sm:py-[19px] lg:grid-cols-[1.7fr_1fr_.85fr_1fr] lg:gap-[22px] panel" aria-label="Prediction controls" id="explore">
    <label className="max-sm:col-span-full">Counting station
      <select aria-label="Counting station" value={station} onChange={event => onStation(event.target.value)}>
        {stations.map(name => <option key={name} value={name}>{name}</option>)}
      </select>
    </label>
    <label>Date
      <input aria-label="Date" type="date" value={date} onChange={event => onDate(event.target.value)} required />
    </label>
    <label>Hour <span className="absolute top-0 right-0 hidden text-[10px] tracking-normal text-[#a1ada3] lg:block">local clock label</span>
      <select aria-label="Hour" value={hour} onChange={event => onHour(Number(event.target.value))}>
        {Array.from({ length: 24 }, (_, value) => <option key={value} value={value}>
          {String(value).padStart(2, '0')}:00
        </option>)}
      </select>
    </label>
    <div className="col-span-full flex items-center gap-[7px] text-[12px] leading-[1.7] text-muted lg:col-span-1 lg:px-[5px] lg:pb-[11px]">Both models use the same selection</div>
  </section>
}
