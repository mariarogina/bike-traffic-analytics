import type { HistoricalObservation, PredictionPair, StationModels } from '../types'
import { displayCount } from '../lib/predictions'

type Props = {
  models: StationModels; raw: PredictionPair; observation?: HistoricalObservation
  date: string; historyLoading: boolean; historyError: string | null
}

const maeExplanation = 'Mean Absolute Error is the average difference between predictions and actual measurements on the 2025 test data.'

export default function PredictionCards({ models, raw, observation, date, historyLoading, historyError }: Props) {
  const historicDate = date.startsWith('2025-')
  const actualCount = historicDate ? observation?.count : undefined
  const hasActual = actualCount !== null && actualCount !== undefined
  const modelCards = [
    { name: 'Linear Regression', key: 'linear', value: raw.linear, metrics: models.linear_regression.metrics },
    { name: 'Decision Tree', key: 'tree', value: raw.tree, metrics: models.decision_tree.metrics },
  ]

  return <>
    <section className="mb-6 grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 md:gap-[17px]" aria-label="Selected-hour predictions" aria-live="polite">
      {modelCards.map(card => <article key={card.key}
        className={`flex min-w-0 flex-col rounded-xl border p-5 max-sm:p-4 ${card.key === 'tree' ? 'border-[#d4e7ef] bg-[#eff7fb]' : 'border-[#d7e9cf] bg-[#f0f8ec]'}`}>
        <h2 className="flex min-h-10 items-center gap-2 font-sans text-[14px] font-semibold leading-snug">
          <span className={`size-2 shrink-0 rounded-full ${card.key === 'tree' ? 'bg-[#356b82]' : 'bg-linear-model'}`} />{card.name}
        </h2>
        <div className="mt-2 mb-4">
          <div className={`font-heading text-[51px] leading-tight font-bold tracking-[-2px] max-sm:text-[41px] ${card.key === 'tree' ? 'text-[#356b82]' : 'text-linear-model'}`}
            data-testid={card.key + '-prediction'}>{displayCount(card.value).toLocaleString('en-GB')}</div>
          <p className="mt-1 text-[13px] text-muted">cyclists per hour</p>
        </div>
        <div className="mt-auto border-t border-line pt-3 text-[13px] leading-relaxed">
          {hasActual && <p className="mb-3" data-testid={card.key + '-absolute-error'}>
            Absolute error this hour: <strong>{Math.abs(card.value - actualCount).toFixed(2)}</strong>
            <span className="block text-[12px] text-muted">cyclists per hour · raw prediction vs actual</span>
          </p>}
          <div className="flex flex-wrap items-center gap-1.5 text-muted">
            <span>2025 test MAE</span><strong className="text-ink">{card.metrics.MAE.toFixed(2)}</strong>
            <button type="button" className="inline-flex size-5 items-center justify-center rounded-full border border-line bg-white text-[12px] text-ink"
              title={maeExplanation} aria-label={maeExplanation}>i</button>
          </div>
        </div>
      </article>)}
      <article className="flex min-w-0 flex-col rounded-xl border border-line bg-white p-5 max-sm:col-span-full max-sm:p-4">
        <h2 className="flex min-h-10 items-center gap-2 font-sans text-[14px] font-semibold leading-snug"><span className="size-2 shrink-0 rounded-full bg-[#87988b]" />Actual measurement</h2>
        <div className="mt-2 mb-4">
          {historicDate && historyLoading ? <p className="flex min-h-[84px] items-center text-base text-muted">Loading measurements…</p>
            : historicDate && historyError ? <p className="flex min-h-[84px] items-center text-base text-muted">Measurements could not load</p>
            : hasActual ? <>
              <div className="font-heading text-[51px] leading-tight font-bold tracking-[-2px] text-[#44594c] max-sm:text-[41px]" data-testid="actual-count">{actualCount.toLocaleString('en-GB')}</div>
              <p className="mt-1 text-[13px] text-muted">cyclists per hour</p>
            </> : <p className="flex min-h-[84px] items-center text-base text-muted" data-testid="no-measurement">No measurement available</p>}
        </div>
        <div className="mt-auto border-t border-line pt-3 text-[13px] leading-relaxed text-muted">
          {hasActual && <p className="mb-3">Both model errors use this same recorded count.</p>}
          <p>{!historicDate ? 'Historical observations cover 2025'
            : observation?.is_long_zero_run ? 'Flagged long zero run · excluded from evaluation'
            : observation && !observation.eligible_for_model ? 'Not eligible for model evaluation'
            : 'City of Helsinki bicycle counter'}</p>
        </div>
      </article>
    </section>
  </>
}
