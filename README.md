# Dragon Real Estate

[Open the live housing estimator](https://dragon-real-estate.dipanshupal314.chatgpt.site) · [Download Dragon.pkl](https://dragon-real-estate.dipanshupal314.chatgpt.site/assets/Dragon.pkl)

## Project summary

Dragon Real Estate turns a Python machine-learning notebook into an interactive study of 506 Boston neighborhoods. A scikit-learn Random Forest uses seven features to estimate each census tract’s median owner-occupied home value in 1970 US dollars. On 102 held-out tracts, its mean absolute error was $2,445 and its R² was 0.803. [Full project summary](PROJECT_SUMMARY_ENGLISH.md)

Choose **Typical**, **Riverside**, or **Outlying**, then adjust a slider to see how the estimate moves within the historical distribution. The model runs in the browser and all inputs stay on the device.

## What the model learned

The browser edition uses the same stratified split, median imputation, standardization and model family as the [original notebook](<Dragon Real Estate.ipynb>). Its inputs are average rooms, pre-1940 housing share, weighted employment distance, property tax, nitric oxides, pupil–teacher ratio and whether a tract borders the Charles River. The browser model omits the original data’s racial-composition and social-status variables. Other neighborhood variables can still reflect historical inequalities.

The split is stratified by river frontage with a fixed seed of 42. Preprocessing and the forest are fitted on 404 training tracts. The 100 trees use a minimum of two observations per leaf. The UI presets are rounded profiles selected from the training set.

| Held-out evaluation | Result |
| --- | ---: |
| Test tracts | 102 |
| Mean absolute error | $2,445 |
| Root mean squared error | $3,734 |
| R² | 0.803 |

The source records values at or above $50,000 as $50,000. The chart includes all 506 observed target values. The dashed marker represents the current prediction.

## Run locally

From the repository root, use Python’s static server.

```sh
python -m http.server 8000 --directory docs
```

Open [localhost:8000](http://localhost:8000). The static app includes its model, fonts and photograph. Training is only needed to regenerate the model.

## Use the trained model in Python

[`Dragon.pkl`](docs/assets/Dragon.pkl) contains the fitted median imputer, standard scaler and Random Forest in one scikit-learn pipeline. With Python 3.12, run `python -m pip install -r requirements-train.txt` and use the following example from the repository root. It reproduces the **Typical** profile in the live demo.

```python
import pickle
from pathlib import Path

import pandas as pd

with Path("docs/assets/Dragon.pkl").open("rb") as file:
    model = pickle.load(file)

profile = pd.DataFrame([{
    "rm": 6.27, "age": 82.8, "dis": 3.26, "tax": 304,
    "nox": 0.544, "ptratio": 18.4, "chas": 0,
}])
value = model.predict(profile)[0] * 1000
print(f"${value:,.0f}")  # $21,128 in 1970 US dollars
```

Pass the seven raw inputs in the order shown above. The model predicts `medv` in thousands of dollars, so the example multiplies by 1,000.

## Rebuild the model

Use Python 3.12 and run the following commands from the repository root.

```sh
python -m pip install -r requirements-train.txt
python scripts/train_model.py
```

The training script reads `BostonHousing.csv` and exports both `docs/assets/Dragon.pkl` and `docs/assets/model.json` from the same fitted pipeline. The JSON includes the fitted scaler, tree splits and leaves, example profiles, test metrics and histogram bins. Browser inference is implemented in `docs/predict.mjs`.

## Sources

- Harrison and Rubinfeld’s Boston Housing data, distributed by MASS via Rdatasets. The checked-in CSV drops the row index and uses the notebook’s original column name `b`. [Data and variable definitions](https://vincentarelbundock.github.io/Rdatasets/doc/MASS/Boston.html)
- Boston Back Bay photograph by Cryptic C62. The resized WebP and display crop share the original license. [Original photograph](https://commons.wikimedia.org/wiki/File:WTB_Brownstone_1.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- Instrument Serif and DM Sans are bundled under the SIL Open Font License. Their license texts are in `docs/assets/fonts/`.
