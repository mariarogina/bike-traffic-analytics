export type Features = { month: number; day_of_week: number; hour: number }
export type FeatureName = keyof Features
export type Metrics = { MAE: number; RMSE: number; 'R-squared': number }

export type LinearModel = {
  features: FeatureName[]
  categories: number[][]
  drop_indices: (number | null)[]
  coefficients: number[]
  intercept: number
  metrics: Metrics
}
export type TreeNode = {
  left: number; right: number; feature: number; threshold: number; value: number
}
export type TreeModel = { features: FeatureName[]; nodes: TreeNode[]; metrics: Metrics }
export type StationModels = {
  training_observations: number
  test_observations: number
  baseline_mean: number
  linear_regression: LinearModel
  decision_tree: TreeModel
}
export type ModelData = {
  features: FeatureName[]
  training_years: number[]
  test_year: number
  encoder_settings: { drop: string; handle_unknown: string }
  tree_settings: { max_depth: number; min_samples_leaf: number; random_state: number }
  stations: Record<string, StationModels>
}
export type StationLocation = { name: string; latitude: number; longitude: number }
export type StationData = {
  source_crs: string; output_crs: string; stations: StationLocation[]; missing_stations: string[]
}
export type HistoricalObservation = {
  datetime: string
  station: string
  count: number | null
  eligible_for_model: boolean
  is_missing_count: boolean
  is_negative_count: boolean
  is_nonfinite_count: boolean
  is_fractional_count: boolean
  is_long_zero_run: boolean
}
export type HistoryIndex = Map<string, Map<string, HistoricalObservation>>
export type PredictionPair = { linear: number; tree: number }
export type ChartRow = {
  label: string
  actual: number | null
  linear: number | null
  tree: number | null
  rawLinear: number | null
  rawTree: number | null
}
