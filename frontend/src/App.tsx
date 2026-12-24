import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import Controls from "./components/Controls";
import PredictionCards from "./components/PredictionCards";
import StationTable from "./components/StationTable";
import ModelMetrics from "./components/ModelMetrics";
import { calendarFeatures, predictBoth } from "./lib/predictions";
import {
  dailyChart,
  findObservation,
  historicalPatterns,
  indexHistory,
} from "./lib/history";
import type {
  HistoricalObservation,
  HistoryIndex,
  ModelData,
  StationData,
} from "./types";

// Load the map and chart libraries separately so the controls appear sooner.
const StationMap = lazy(() => import("./components/StationMap"));
const DailyTraffic = lazy(() =>
  import("./components/Charts").then((module) => ({
    default: module.DailyTraffic,
  })),
);
const PatternCharts = lazy(() =>
  import("./components/Charts").then((module) => ({
    default: module.PatternCharts,
  })),
);
const ModelComparison = lazy(() =>
  import("./components/Charts").then((module) => ({
    default: module.ModelComparison,
  })),
);
const loadingVisual = (
  <div className="panel chart-placeholder">Loading visualization…</div>
);

async function loadJson<T>(filename: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${filename}`, {
    signal,
  });
  if (!response.ok)
    throw new Error(`${filename} could not load (${response.status}).`);
  return response.json() as Promise<T>;
}

export default function App() {
  const [data, setData] = useState<ModelData | null>(null);
  const [locations, setLocations] = useState<StationData | null>(null);
  const [history, setHistory] = useState<HistoryIndex | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [station, setStation] = useState("Eteläesplanadi");
  const [date, setDate] = useState("2025-07-15");
  const [hour, setHour] = useState(22);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      loadJson<ModelData>("models.json", controller.signal),
      loadJson<StationData>("stations.json", controller.signal),
    ])
      .then(([models, stations]) => {
        if (
          models.features.join(",") !== "month,day_of_week,hour" ||
          models.encoder_settings.drop !== "first" ||
          models.encoder_settings.handle_unknown !== "ignore"
        ) {
          throw new Error(
            "The exported model format is not supported by this dashboard.",
          );
        }
        setData(models);
        setLocations(stations);
        if (!models.stations["Eteläesplanadi"])
          setStation(Object.keys(models.stations)[0]);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setLoadError(error.message);
      });
    loadJson<HistoricalObservation[]>("historical_2025.json", controller.signal)
      .then((records) => {
        setHistory(indexHistory(records));
        setHistoryLoading(false);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setHistoryError(error.message);
          setHistoryLoading(false);
        }
      });
    return () => controller.abort();
  }, []);

  let inputError: string | null = null;
  let input = null;
  try {
    input = calendarFeatures(date, hour);
  } catch (error) {
    inputError = (error as Error).message;
  }
  const selectedModels = data?.stations[station];
  const stationHistory = history?.get(station);
  const patterns = useMemo(
    () =>
      selectedModels
        ? historicalPatterns(selectedModels, stationHistory)
        : { hourly: [], monthly: [] },
    [selectedModels, stationHistory],
  );
  const raw =
    selectedModels && input ? predictBoth(selectedModels, input) : null;
  const dayRows = useMemo(() => {
    if (!selectedModels || !date) return [];
    try {
      return dailyChart(selectedModels, stationHistory, date);
    } catch {
      return [];
    }
  }, [selectedModels, stationHistory, date]);
  const observation = findObservation(history, station, date, hour);
  const monthCoverage =
    selectedModels?.linear_regression.categories[0].length ?? 0;

  return (
    <div className="min-h-screen">
      <a
        className="fixed -top-24 left-5 z-[2000] bg-white px-5 py-3 focus:top-4"
        href="#main"
      >
        Skip to dashboard
      </a>
      <aside className="flex flex-col border-b border-line bg-white px-[18px] pt-[19px] pb-2.5 sm:fixed sm:inset-y-0 sm:left-0 sm:z-50 sm:w-[170px] sm:border-r sm:border-b-0 sm:px-[13px] sm:py-[25px] md:w-[195px] md:px-[18px] md:py-7 lg:w-[230px] lg:px-6 lg:py-9">
        <a
          href="#"
          className="flex items-center min-w-0 gap-2 font-heading text-[18px] font-extrabold tracking-[-.5px] no-underline sm:max-md:gap-2 sm:max-md:text-base"
          aria-label="Helsinki Cycling Explorer home"
        >
          <span className="flex size-[64px] md:max-lg:size-[56px] shrink-0 items-center justify-center sm:max-md:size-[52px]">
            <img
              src={`${import.meta.env.BASE_URL}icons/bike.png`}
              alt=""
              width={100}
              height={100}
              className="size-[64px] md:max-lg:size-[56px] object-contain brightness-75 sm:max-md:size-[52px]"
            />
          </span>
          <span>
            Helsinki
            <span className="mt-[3px] block font-sans text-[12px] font-medium tracking-[.4px] text-[#6d7e76]">
              Cycling Explorer
            </span>
          </span>
        </a>
        <nav
          className="mt-[18px] flex min-w-0 gap-1.5 overflow-x-auto sm:overflow-visible sm:mt-10 sm:grid sm:gap-[7px] [&_a]:flex [&_a]:items-center [&_a]:gap-2 [&_a]:rounded-lg [&_a]:px-2 [&_a]:py-[13px] [&_a]:text-[13px] [&_a]:font-medium [&_a]:whitespace-nowrap sm:[&_a]:whitespace-normal [&_a]:text-[#76857d] [&_a]:no-underline [&_a:hover]:bg-[#f0f8ec] [&_a:hover]:text-[#397345] max-md:[&_a]:gap-2 max-md:[&_a]:px-2.5 max-md:[&_a]:text-[12px] max-sm:[&_a]:px-[9px] max-sm:[&_a]:py-2 max-sm:[&_a]:text-[11px]"
          aria-label="Dashboard navigation"
        >
          <a
            className="bg-[#eaf5e4] !font-semibold !text-[#397345]"
            href="#explore"
          >
            <img
              src={`${import.meta.env.BASE_URL}icons/search.png`}
              alt=""
              width={24}
              height={24}
              className="navigation-icon"
            />{" "}
            Explore traffic
          </a>
          <a href="#patterns">
            <img
              src={`${import.meta.env.BASE_URL}icons/arrow.png`}
              alt=""
              width={24}
              height={24}
              className="navigation-icon"
            />{" "}
            Traffic patterns
          </a>
          <a href="#stations">
            <img
              src={`${import.meta.env.BASE_URL}icons/stack.png`}
              alt=""
              width={24}
              height={24}
              className="navigation-icon"
            />{" "}
            All stations
          </a>
          <a href="#about">
            <img
              src={`${import.meta.env.BASE_URL}icons/info.png`}
              alt=""
              width={24}
              height={24}
              className="navigation-icon"
            />{" "}
            About the data
          </a>
        </nav>
        <div className="mt-auto hidden px-2.5 pt-[50px] pb-2.5 sm:block">
          <img
            src={`${import.meta.env.BASE_URL}icons/snowflake.png`}
            alt=""
            width={80}
            height={80}
            className="size-12 object-contain brightness-75"
          />
          <span className="mt-[15px] block text-[12px] leading-[1.8] text-muted">
            Built with real Helsinki
            <br />
            bicycle counter measurements.
          </span>
        </div>
      </aside>

      <main
        id="main"
        className="max-w-[1800px] px-4 pt-[26px] pb-2.5 sm:ml-[170px] sm:px-5 sm:pt-7 md:ml-[195px] md:px-[25px] md:pt-[30px] lg:ml-[230px] lg:px-[42px] lg:pt-10"
      >
        <header className="mb-[31px] flex items-center justify-between gap-[25px] max-lg:flex-col max-lg:items-start max-lg:gap-3 max-sm:mb-[23px] [&_h1]:font-heading [&_h1]:text-[clamp(28px,2.6vw,39px)] [&_h1]:font-bold [&_h1]:leading-[1.2] [&_h1]:tracking-[-1.45px] max-sm:[&_h1]:text-[31px] [&>div>p]:mt-3 [&>div>p]:text-xs [&>div>p]:leading-[1.8] [&>div>p]:text-[#7c8881]">
          <div>
            <h1>Bicycle traffic in Helsinki</h1>
            <p>
              Discover Helsinki bicycle traffic through machine learning
              predictions and interactive dashboards.
              <br />
              Explore local bicycle traffic. Compare two models with actual
              recorded counts.
            </p>
          </div>
        </header>

        {loadError ? (
          <div className="panel error-panel" role="alert">
            <h2>The dashboard could not load</h2>
            <p>{loadError}</p>
            <button onClick={() => window.location.reload()}>Try again</button>
          </div>
        ) : !data || !locations ? (
          <div
            className="panel flex min-h-[200px] items-center gap-[15px] p-[50px] text-[#7a8f80] max-sm:p-[25px]"
            role="status"
          >
            <span className="size-5 animate-spin rounded-full border-2 border-[#dbe8dc] border-t-[#287b5e] motion-reduce:animate-none" />{" "}
            Loading the counter network and model exports…
          </div>
        ) : (
          <>
            <Controls
              stations={Object.keys(data.stations)}
              station={station}
              date={date}
              hour={hour}
              onStation={setStation}
              onDate={setDate}
              onHour={setHour}
            />
            {inputError ? (
              <div className="panel error-panel" role="alert">
                {inputError}
              </div>
            ) : selectedModels && raw && input ? (
              <>
                <div className="mt-[27px] mr-px mb-[13px] ml-px flex flex-col items-start gap-2.5 md:flex-row md:items-center md:justify-between [&>h2]:mt-[5px] [&>h2]:text-[17px] [&>h2]:leading-normal [&>h2]:tracking-[-.5px] [&_p]:text-[12px] [&_p]:text-muted [&_p_span]:px-2 [&_p_span]:text-[#becabe]">
                  <h2>Explore the chosen moment</h2>
                  <p>
                    {station} <span> / </span> {date} <span> / </span>{" "}
                    {String(hour).padStart(2, "0")}:00
                  </p>
                </div>
                <PredictionCards
                  models={selectedModels}
                  raw={raw}
                  observation={observation}
                  date={date}
                  historyLoading={historyLoading}
                  historyError={historyError}
                />
                {historyError && (
                  <div className="data-notice" role="alert">
                    Historical measurements could not load. Predictions still
                    work.{" "}
                    <button onClick={() => window.location.reload()}>
                      Retry loading
                    </button>
                  </div>
                )}
                {monthCoverage < 12 && (
                  <p
                    className="mb-4 flex items-start gap-2 text-[13px] leading-relaxed text-muted"
                    role="note"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-line text-[11px]"
                    >
                      i
                    </span>
                    <span>
                      Limited training data: only {monthCoverage} calendar
                      months represented. Predictions for other seasons may be
                      less reliable.
                    </span>
                  </p>
                )}
                {locations.missing_stations.length > 0 && (
                  <div className="data-notice">
                    Coordinates are unavailable for:{" "}
                    {locations.missing_stations.join(", ")}. These stations
                    remain selectable.
                  </div>
                )}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 items-stretch">
                  <Suspense fallback={loadingVisual}>
                    <StationMap
                      stations={locations.stations}
                      selected={station}
                      onSelect={setStation}
                    />
                  </Suspense>
                  <Suspense fallback={loadingVisual}>
                    <DailyTraffic
                      rows={dayRows}
                      date={date}
                      station={station}
                    />
                  </Suspense>
                </div>
                <div className="mx-px mt-[30px] mb-[17px] flex items-end justify-between gap-[15px] [&_h2]:mt-1 [&_h2]:text-xl [&_h2]:tracking-[-.65px] [&_p]:text-[14px] [&_p]:text-[#9aa79c] max-md:flex-col max-md:items-start">
                  <div>
                    <h2>Explore the data</h2>
                  </div>
                  <p>For {station}</p>
                </div>
                <Suspense fallback={loadingVisual}>
                  <PatternCharts
                    hourly={patterns.hourly}
                    monthly={patterns.monthly}
                    loading={historyLoading}
                    failed={Boolean(historyError)}
                  />
                </Suspense>

                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 mb-[23px]">
                  <Suspense fallback={loadingVisual}>
                    <ModelComparison models={selectedModels} />
                  </Suspense>
                  <section className="panel p-[23px] [&_h2]:mt-1.5 [&_h2]:text-[18px] [&_h2]:tracking-[-.4px] [&>p]:mt-2.5 [&>p]:text-xs [&>p]:text-[#71917b] [&_dl]:my-[22px] [&_dl>div]:flex [&_dl>div]:justify-between [&_dl>div]:gap-5 [&_dl>div]:border-b [&_dl>div]:border-[#edf1eb] [&_dl>div]:py-[11px] [&_dl>div]:text-xs [&_dt]:text-[#8c9c8f] [&_dd]:font-semibold [&_dd]:text-[#355c41]">
                    <h2>Training statistics</h2>
                    <p>{station}</p>
                    <dl>
                      <div>
                        <dt>Training observations</dt>
                        <dd>
                          {selectedModels.training_observations.toLocaleString(
                            "en-GB",
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt>Held-out test observations</dt>
                        <dd>
                          {selectedModels.test_observations.toLocaleString(
                            "en-GB",
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt>Months represented in training</dt>
                        <dd>{monthCoverage} / 12</dd>
                      </div>
                      <div>
                        <dt>Training period</dt>
                        <dd>
                          {data.training_years[0]}–{data.training_years.at(-1)}
                        </dd>
                      </div>
                    </dl>
                  </section>
                </div>
                <ModelMetrics station={station} models={selectedModels} year={data.test_year} />
                <StationTable
                  data={data}
                  history={history}
                  selected={station}
                  input={input}
                  date={date}
                  hour={hour}
                  onSelect={setStation}
                  loading={historyLoading}
                  failed={Boolean(historyError)}
                />
              </>
            ) : null}
            <section className="mt-2.5 px-1.5 pt-[34px] pb-[30px]" id="about">
              <h2 className="mb-3 text-[24px] tracking-[-.7px]">
                Explore Helsinki bicycle traffic
              </h2>
              <p className="max-w-[800px] text-xs leading-[1.9] text-muted">
                Choose a counting station, date and hour to compare Linear
                Regression and Decision Tree predictions. Explore hourly and
                seasonal traffic patterns, compare model accuracy across
                stations, and view actual bicycle counts recorded in 2025.
              </p>
              <p className="mt-[18px] !text-[11px] [&_a]:text-[#75957e] [&_a]:underline [&_a]:underline-offset-[3px]">
                Measurements and locations: City of Helsinki Urban Environment
                Division · CC BY 4.0.{" "}
                <a
                  href="https://avoindata.suomi.fi/data/fi/dataset/helsingin-pyorailijamaarat"
                  target="_blank"
                  rel="noreferrer"
                >
                  View the source ↗
                </a>
              </p>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
