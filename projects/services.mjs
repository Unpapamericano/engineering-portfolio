import {summarizeCohort} from "./service-statistics.mjs";

const byId = id => document.getElementById(id);
const percent = new Intl.NumberFormat("en", {style: "percent", maximumFractionDigits: 1});
const formatRange = values => values.map(value => percent.format(value)).join(" to ");
const estimate = byId("estimate");
function updateSignals() {
  const option = byId("scenario").selectedOptions[0];
  byId("signals").textContent = `A: ${option.dataset.a}. B: ${option.dataset.b}.`;
}
function calculate() {
  const joint = byId("both");
  try {
    const stats = summarizeCohort(byId("total").valueAsNumber, byId("a").valueAsNumber,
      byId("b").valueAsNumber, joint.value === "" ? null : joint.valueAsNumber);
    if (stats.joint === undefined) {
      byId("result").textContent = "Possible observed overlap: " + formatRange(stats.bounds) +
        ". Enter a matched count to estimate the association.";
      return;
    }
    byId("result").textContent = [
      "Observed overlap: " + percent.format(stats.joint) + " (95% Wilson interval: " + formatRange(stats.interval) + ").",
      "B among buyers with A: " + (stats.conditional === null ? "undefined; no buyers with A." : percent.format(stats.conditional) + "."),
      "Binary correlation (phi): " + (stats.phi === null ? "undefined; a signal is constant." : stats.phi.toFixed(2) + "."),
    ].join("\n");
  } catch (error) {
    byId("result").textContent = error.message;
  }
}
updateSignals();
estimate.addEventListener("input", () => { byId("result").textContent = ""; });
byId("scenario").addEventListener("change", () => {
  for (const id of ["total", "a", "b", "both"]) byId(id).value = "";
  byId("result").textContent = "";
  updateSignals();
});
estimate.addEventListener("submit", event => { event.preventDefault(); calculate(); });
byId("example").addEventListener("click", () => {
  for (const [id, value] of Object.entries({total: 100, a: 40, b: 30, both: 20})) byId(id).value = value;
  calculate();
  byId("result").textContent = "Synthetic example.\n" + byId("result").textContent;
});
byId("quote").addEventListener("input", () => { byId("price").textContent = ""; });
byId("quote").addEventListener("submit", event => {
  event.preventDefault();
  const amount = byId("hours").valueAsNumber * byId("rate").valueAsNumber + byId("cost").valueAsNumber;
  const money = new Intl.NumberFormat("en", {style: "currency", currency: byId("currency").value});
  byId("price").textContent = Number.isFinite(amount) ? "Indicative fee before taxes: " + money.format(amount) +
    ". Subject to the client’s agreement." : "Use a smaller amount.";
});
