import type { Features, LinearModel, PredictionPair, StationModels, TreeModel } from '../types'

// UTC is only a stable calendar calculator here. The selected clock hour is never shifted.
export function calendarFeatures(date: string, hour: number): Features {
  const day = new Date(`${date}T12:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(day.getTime()) ||
      day.toISOString().slice(0, 10) !== date || !Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error('Choose a valid calendar date and an hour from 00:00 to 23:00.')
  }
  return { month: day.getUTCMonth() + 1, day_of_week: (day.getUTCDay() + 6) % 7, hour }
}

export function predictLinear(model: LinearModel, input: Features): number {
  let prediction = model.intercept
  let coefficientIndex = 0
  for (let featureIndex = 0; featureIndex < model.features.length; featureIndex++) {
    const value = input[model.features[featureIndex]]
    const categories = model.categories[featureIndex]
    for (let categoryIndex = 0; categoryIndex < categories.length; categoryIndex++) {
      if (categoryIndex !== model.drop_indices[featureIndex]) {
        if (value === categories[categoryIndex]) prediction += model.coefficients[coefficientIndex]
        coefficientIndex++
      }
    }
  }
  if (coefficientIndex !== model.coefficients.length || !Number.isFinite(prediction)) {
    throw new Error('The exported Linear Regression encoding is inconsistent.')
  }
  return prediction
}

export function predictTree(model: TreeModel, input: Features): number {
  let nodeIndex = 0
  for (let steps = 0; steps < model.nodes.length; steps++) {
    const node = model.nodes[nodeIndex]
    if (!node) throw new Error('The exported tree contains a missing node.')
    if (node.left === -1) return node.value
    const value = input[model.features[node.feature]]
    nodeIndex = value <= node.threshold ? node.left : node.right
  }
  throw new Error('The exported tree does not reach a leaf.')
}

export function predictBoth(models: StationModels, input: Features): PredictionPair {
  return { linear: predictLinear(models.linear_regression, input), tree: predictTree(models.decision_tree, input) }
}

// This is display formatting only. Keep the raw pair for validation and inspection.
export function displayCount(prediction: number): number {
  return Math.round(Math.max(0, prediction))
}

export function timestampKey(date: string, hour: number): string {
  return `${date}T${String(hour).padStart(2, '0')}:00:00`
}
