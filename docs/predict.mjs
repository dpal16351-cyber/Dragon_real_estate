// scikit-learn's trees compare float32 features after the float64 scaling step.
export function predictDollars(model, inputs) {
  const scaled = model.features.map((feature, index) => {
    const value = inputs[feature];
    if (!Number.isFinite(value)) throw new Error("Missing numeric input for " + feature);
    return Math.fround((value - model.means[index]) / model.scales[index]);
  });
  let sum = 0;
  for (let node of model.trees) {
    while (Array.isArray(node)) {
      const [feature, threshold, left, right] = node;
      node = scaled[feature] <= threshold ? left : right;
    }
    sum += node;
  }
  return (sum / model.trees.length) * 1000;
}
