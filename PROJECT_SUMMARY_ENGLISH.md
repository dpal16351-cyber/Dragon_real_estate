# Dragon Real Estate

## Project summary

Dragon Real Estate estimates the median value of owner-occupied homes in a Boston census tract using data from the 1970 census. Its public demo turns the original Python notebook into a hands-on experiment. Select a typical, riverside or outlying tract, then change a feature such as average rooms per home. The estimate and its position among the 506 recorded tract values update together.

## Model and evaluation

The browser model uses seven housing and location features. A Python pipeline learns the median fill values and scaling parameters from 404 training tracts, then fits a 100-tree Random Forest. The remaining 102 tracts are held out for testing. On these, the average absolute difference between the estimated and recorded median was $2,445. The root mean squared error was $3,734 and R² was 0.803.

The browser evaluates the exported trees locally. The results are historical neighborhood medians in 1970 US dollars. The dataset caps recorded values at $50,000, which limits what the model can learn about its most expensive tracts.

## Live demo

https://dragon-real-estate.dipanshupal314.chatgpt.site/
