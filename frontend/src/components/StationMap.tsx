import { useEffect, useState } from 'react'
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from 'react-leaflet'
import type { StationLocation } from '../types'

function SelectedStation({ location }: { location?: StationLocation }) {
  const map = useMap()
  useEffect(() => {
    if (location) map.panTo([location.latitude, location.longitude], { animate: true, duration: 0.5 })
  }, [map, location])
  return null
}

type Props = { stations: StationLocation[]; selected: string; onSelect: (name: string) => void }

export default function StationMap({ stations, selected, onSelect }: Props) {
  const [tilesUnavailable, setTilesUnavailable] = useState(false)
  const bounds = stations.map(station => [station.latitude, station.longitude] as [number, number])
  const selectedLocation = stations.find(station => station.name === selected)
  return <section className="panel flex min-w-0 flex-col px-[23px] pt-[22px] pb-[15px] max-lg:px-[17px] max-lg:pt-[18px] max-sm:px-4 max-sm:pt-[19px]" aria-label="Station map">
    <div className="panel-heading"><div><h2>Bicycle stations map</h2></div>
      <span className="subtle-tag">{stations.length} mapped counters</span></div>
    <p className="panel-description">Select a station to explore the traffic.</p>
    <div className="relative z-0 mt-[17px] h-[265px] min-h-[265px] flex-1 overflow-hidden rounded-lg bg-[#e9eee8] max-md:h-[300px] max-sm:h-[285px] xl:h-[300px]" role="region" aria-label="Interactive map of Helsinki bicycle counters">
      <MapContainer bounds={bounds} boundsOptions={{ padding: [20, 20] }} scrollWheelZoom={false}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{ tileerror: () => setTilesUnavailable(true) }} />
        {stations.map(station => <CircleMarker key={station.name} center={[station.latitude, station.longitude]}
          radius={station.name === selected ? 9 : 6}
          pathOptions={{ color: '#fff', weight: 2, fillColor: station.name === selected ? '#244f63' : '#356b82', fillOpacity: 1 }}
          eventHandlers={{ click: () => onSelect(station.name) }}>
          <Tooltip direction="top">{station.name}</Tooltip>
        </CircleMarker>)}
        <SelectedStation location={selectedLocation} />
      </MapContainer>
    </div>
    <div className="mt-3.5 flex justify-between text-[11px] text-muted [&>span:first-child]:flex [&>span:first-child]:items-center [&>span:first-child]:gap-[5px]"><span><span className="inline-block size-1.5 rounded-full bg-[#244f63]" /> Selected counter</span><span>Helsinki, Finland</span></div>
    {tilesUnavailable && <p className="inline-note">Some map tiles could not load. The station markers and selector still work.</p>}
  </section>
}
