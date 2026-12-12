import { predictDollars } from "./predict.mjs";

const get = (id) => document.getElementById(id);
const money = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0
});
const definitions = {
  rm: { label: "Rooms per dwelling", help: "Average number of rooms in local homes.", step: "0.01", digits: 2 },
  age: { label: "Homes built before 1940", help: "Share of owner-occupied housing.", step: "0.1", digits: 1, suffix: "%" },
  dis: { label: "Distance to employment", help: "Weighted distance index to five Boston job centers.", step: "0.01", digits: 2 },
  tax: { label: "Property tax rate", help: "Tax dollars per $10,000 of full property value.", step: "1", digits: 0, prefix: "$" },
  nox: { label: "Nitric oxides concentration", help: "Parts per 10 million in the surrounding air.", step: "0.001", digits: 3 },
  ptratio: { label: "Pupils per teacher", help: "Pupil–teacher ratio in the town.", step: "0.1", digits: 1 },
};
const controls = new Map();
let model;
let inputs = {};
let announcementTimer;
let profileVisible = false;
let resultVisible = false;

function featureText(key, value) {
  const { digits, prefix = "", suffix = "" } = definitions[key];
  return prefix + value.toFixed(digits) + suffix;
}

function makeRange(key, container) {
  const def = definitions[key];
  const [min, max] = model.bounds[key];
  const row = document.createElement("div");
  row.className = "range-row";
  // Only static markup goes in the template. Values and labels use DOM properties.
  row.innerHTML = '<div class="range-top"><label></label><output aria-live="off"></output></div>' +
    '<p class="range-help"></p><input class="range" type="range">' +
    '<div class="range-limits" aria-hidden="true"><span></span><span></span></div>';
  const input = row.querySelector("input");
  const output = row.querySelector("output");
  const label = row.querySelector("label");
  const help = row.querySelector(".range-help");
  input.id = "input-" + key;
  input.name = key;
  input.min = min;
  input.max = max;
  input.step = def.step;
  label.htmlFor = input.id;
  label.textContent = def.label;
  output.htmlFor = input.id;
  help.id = "help-" + key;
  help.textContent = def.help;
  input.setAttribute("aria-describedby", help.id);
  const limits = row.querySelectorAll(".range-limits span");
  limits[0].textContent = featureText(key, min);
  limits[1].textContent = featureText(key, max);
  input.addEventListener("input", () => {
    inputs[key] = input.valueAsNumber;
    updateRange(key);
    updateEstimate();
  });
  controls.set(key, { input, output });
  container.append(row);
}

function makeRiverControl(container) {
  const fieldset = document.createElement("fieldset");
  fieldset.className = "river-group";
  fieldset.innerHTML = '<legend>Borders the Charles River</legend><div class="river-options">' +
    '<label><input name="chas" type="radio" value="0">No</label>' +
    '<label><input name="chas" type="radio" value="1">Yes</label></div>';
  fieldset.addEventListener("change", (event) => {
    inputs.chas = Number(event.target.value);
    updateEstimate();
  });
  container.append(fieldset);
}

function updateRange(key) {
  const { input, output } = controls.get(key);
  input.value = inputs[key];
  const value = featureText(key, inputs[key]);
  output.value = value;
  input.setAttribute("aria-valuetext", value);
  const progress = 100 * (inputs[key] - Number(input.min)) / (Number(input.max) - Number(input.min));
  input.style.setProperty("--fill", progress + "%");
}

function selectPreset(name) {
  inputs = { ...model.presets[name] };
  for (const key of controls.keys()) updateRange(key);
  for (const radio of document.querySelectorAll('input[name="chas"]')) {
    radio.checked = Number(radio.value) === inputs.chas;
  }
  updateEstimate();
}

function drawDistribution() {
  const container = get("chart-bars");
  const { counts, edges } = model.distribution;
  const maxCount = Math.max(...counts);
  container.replaceChildren();
  counts.forEach((count, index) => {
    const bar = document.createElement("span");
    bar.className = "chart-bar";
    bar.style.height = (100 * count / maxCount) + "%";
    bar.title = money.format(edges[index]) + " – " + money.format(edges[index + 1]) + " · " + count + " tracts";
    container.append(bar);
  });
  get("dataset-median").textContent = money.format(model.distribution.median);
  get("metric-train").textContent = model.metrics.train;
  get("metric-test").textContent = model.metrics.test;
  get("metric-mae").textContent = money.format(model.metrics.mae);
  get("metric-r2").textContent = model.metrics.r2.toFixed(2);
}

function updateEstimate() {
  const prediction = predictDollars(model, inputs);
  const formatted = money.format(prediction);
  get("price").textContent = formatted;
  get("mobile-price").textContent = formatted;
  for (const button of document.querySelectorAll("[data-preset]")) {
    const preset = model.presets[button.dataset.preset];
    button.setAttribute("aria-pressed", model.features.every((key) => inputs[key] === preset[key]));
  }
  const { edges, median } = model.distribution;
  const low = edges[0];
  const high = edges[edges.length - 1];
  const position = Math.max(0, Math.min(1, (prediction - low) / (high - low)));
  const pin = get("chart-pin");
  pin.style.left = (position * 100) + "%";
  pin.hidden = false;
  const bars = get("chart-bars").children;
  const bin = Math.min(bars.length - 1, Math.floor(position * bars.length));
  Array.from(bars).forEach((bar, index) => bar.classList.toggle("current", index === bin));
  get("chart").setAttribute("aria-label", "Distribution of " + model.metrics.total +
    " recorded tract values from " + money.format(low) + " to " + money.format(high) +
    ". Median " + money.format(median) + ". Your estimate " + formatted + ".");
  clearTimeout(announcementTimer);
  announcementTimer = setTimeout(() => {
    get("result-announcement").textContent = "Estimated median home value " + formatted + " in 1970 US dollars.";
  }, 300);
  syncMobileEstimate();
}

function syncMobileEstimate() {
  get("mobile-estimate").hidden = !model || !profileVisible || resultVisible;
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target.id === "result") resultVisible = entry.isIntersecting;
      if (entry.target.id === "estimator") profileVisible = entry.isIntersecting;
    }
    syncMobileEstimate();
  });
  observer.observe(get("estimator"));
  observer.observe(get("result"));
  const nav = new IntersectionObserver(([entry]) => {
    document.querySelector('a[href="#model-notes"]').classList.toggle("active", entry.isIntersecting);
    document.querySelector('nav a[href="#estimator"]').classList.toggle("active", !entry.isIntersecting);
  }, { threshold: 0.55 });
  nav.observe(get("model-notes"));
}

get("reset").addEventListener("click", () => selectPreset("typical"));
for (const button of document.querySelectorAll("[data-preset]")) {
  button.addEventListener("click", () => selectPreset(button.dataset.preset));
}

async function loadModel() {
  get("load-error").hidden = true;
  try {
    const response = await fetch(new URL("./assets/model.json", import.meta.url));
    if (!response.ok) throw new Error("Model response " + response.status);
    model = await response.json();
    controls.clear();
    get("main-inputs").replaceChildren();
    get("extra-inputs").replaceChildren();
    for (const key of ["rm", "age", "dis"]) makeRange(key, get("main-inputs"));
    for (const key of ["tax", "nox", "ptratio"]) makeRange(key, get("extra-inputs"));
    makeRiverControl(get("extra-inputs"));
    drawDistribution();
    selectPreset("typical");
    get("controls").disabled = false;
    get("reset").disabled = false;
  } catch (error) {
    model = undefined;
    get("load-error").hidden = false;
    get("controls").disabled = true;
    get("reset").disabled = true;
    syncMobileEstimate();
    console.error("Unable to initialize the housing model.", error);
  }
}

get("retry").addEventListener("click", loadModel);
loadModel();
