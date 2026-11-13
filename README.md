# Helsinki Cycling Explorer

A portfolio project exploring Helsinki's cycling counts, seasonal patterns, and differences between counting locations using official open data. The first phase uses Python 3.14 and Jupyter Notebook for reproducible data exploration and visualisation. The first exploratory analysis is complete; no models have been trained.

The executed [bicycle traffic analysis notebook](notebooks/01_bicycle_traffic_analysis.ipynb) covers January 2014–June 2026. It reviews data quality and station coverage and includes four charts of availability and traffic patterns. Its findings distinguish missing readings from recorded zeros and identify questions to resolve before modelling.

## Stack

Python 3.14, standard `venv`, Jupyter Notebook, pandas, NumPy, Matplotlib, scikit-learn, openpyxl, and ipykernel. Git manages source history. A React + TypeScript + Vite interface is planned for a later phase.

## Project layout

```text
data/raw/        Original downloads; excluded from Git
data/processed/  Derived datasets; excluded from Git
notebooks/      Jupyter notebooks
figures/        Generated figures; excluded from Git
requirements.txt
requirements-lock.txt
```

## Official data sources

- [City of Helsinki cyclist counts: official open-data listing](https://avoindata.suomi.fi/data/fi/dataset/helsingin-pyorailijamaarat) provides the count workbook and counting-point locations. Consult the listing for coverage, known counter outages, resource links, and licence information. It lists Creative Commons Attribution 4.0; retain attribution to the City of Helsinki Urban Environment Division when sharing derived work.
- [Counting-point locations resource](https://avoindata.suomi.fi/data/fi/dataset/06d0c180-01c4-468e-8df7-ebda51297284/resource/56d05a6d-8f4f-4206-9e89-6a7a1a1b646f).
- [City of Helsinki continuous cycling monitoring](https://kaupunkitieto.hel.fi/fi/liikenne/pyoraliikenne/pyoraliikenteen-jatkuva-seuranta) supplies background and interpretation.

Place the authentic source files in `data/raw/` with these names:

```text
Helsingin_pyorailijamaarat.xlsx
pyoralaskentapisteiden_sijainnit.csv
```

Both authentic source files are available locally and excluded from Git. A fresh clone requires separate downloads from the official sources. No synthetic data or empty dataset substitutes are included. Record download dates, source URLs, and any renaming when acquiring data. Missing counter readings must not automatically become zero.

## Local development (PowerShell)

The initial setup uses a workspace-local official Python NuGet runtime in `.tools/python314/tools/`, because Python 3.14 was not installed. Keep that ignored directory: the standard `.venv` references its base runtime. It changes no system Python installation.

```powershell
# Existing environment: activation is optional.
.\.venv\Scripts\python.exe --version
.\.venv\Scripts\python.exe -m notebook
```

On a fresh clone, install Python 3.14, then run:

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-lock.txt
.\.venv\Scripts\python.exe -m ipykernel install --sys-prefix --name helsinki-cycling-explorer --display-name "Helsinki Cycling Explorer (Python 3.14)"
.\.venv\Scripts\python.exe -m notebook
```

`requirements.txt` defines direct dependency ranges; `requirements-lock.txt` records the versions validated during setup on Windows with Python 3.14. Select `.venv/Scripts/python.exe` in VS Code and the **Helsinki Cycling Explorer (Python 3.14)** notebook kernel. The kernel is installed inside `.venv`, with no user-wide registration. Jupyter runtime files are directed inside this workspace when using the setup environment; for future sessions:

```powershell
$env:JUPYTER_CONFIG_DIR = "$PWD\.jupyter"
$env:JUPYTER_DATA_DIR = "$PWD\.local\share\jupyter"
$env:JUPYTER_RUNTIME_DIR = "$PWD\.local\share\jupyter\runtime"
$env:IPYTHONDIR = "$PWD\.ipython"
.\.venv\Scripts\python.exe -m notebook
```

## Development roadmap

1. Acquire official source files and document provenance, licence, date coverage, and counter metadata.
2. Inspect schemas and data quality in a notebook; document outages, missing values, timestamps, and coordinate systems.
3. Clean and validate data reproducibly; save derived files under `data/processed/`.
4. Explore daily, weekly, seasonal, and location patterns with clearly labelled charts.
5. Consider modelling only after data quality review and a defined evaluation approach.
6. Later, build a React + TypeScript + Vite interface for presenting validated findings.
7. Publish reviewed source and documentation to GitHub after owner confirmation; keep datasets, environments, secrets, and generated outputs out of commits.
