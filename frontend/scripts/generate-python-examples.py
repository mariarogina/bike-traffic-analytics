"""Refresh test expectations using Notebook 04's pure prediction functions, without training."""
from pathlib import Path
import json
import nbformat
import pandas as pd

root = Path(__file__).resolve().parents[2]
notebook = nbformat.read(root / 'notebooks/04_model_export.ipynb', as_version=4)
functions = {}
for name in ['predict_linear_json', 'predict_tree_json']:
    cell = next(cell for cell in notebook.cells
                if cell.cell_type == 'code' and cell.source.startswith('def ' + name))
    # Only these two reviewed definitions are executed, not notebook training cells.
    exec(cell.source, functions)

models = json.loads((root / 'frontend/public/data/models.json').read_text(encoding='utf-8'))
test = pd.read_csv(root / 'data/processed/bicycle_traffic_model.csv', parse_dates=['datetime'])
test = test.loc[test['datetime'].dt.year.eq(2025)]
cases = []
for station, model in models['stations'].items():
    station_test = test.loc[test['station'].eq(station)].sort_values('datetime')
    sample = pd.concat([station_test.groupby('month').head(1),
                        station_test.groupby('day_of_week').head(1),
                        station_test.groupby('hour').head(1), station_test.tail(1)])
    for row in sample.drop_duplicates('datetime').to_dict('records'):
        cases.append({'station': station, 'date': row['datetime'].strftime('%Y-%m-%d'), 'hour': row['hour'],
            'linear': functions['predict_linear_json'](model['linear_regression'], row),
            'tree': functions['predict_tree_json'](model['decision_tree'], row)})

for date in ['2027-01-01 00:00', '2028-02-29 23:00', '2030-07-01 12:00']:
    datetime = pd.Timestamp(date)
    row = {'month': datetime.month, 'day_of_week': datetime.day_of_week, 'hour': datetime.hour}
    model = models['stations']['Eteläesplanadi']
    cases.append({'station': 'Eteläesplanadi', 'date': datetime.strftime('%Y-%m-%d'), 'hour': datetime.hour,
        'linear': functions['predict_linear_json'](model['linear_regression'], row),
        'tree': functions['predict_tree_json'](model['decision_tree'], row)})

path = root / 'frontend/tests/fixtures/python_predictions.json'
path.parent.mkdir(parents=True, exist_ok=True)
path.write_text(json.dumps({'source': 'Notebook 04 JSON prediction functions, previously validated against scikit-learn',
                           'tolerance': 1e-7, 'cases': cases}, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'Saved {len(cases)} Python reference inputs. No models were trained.')
