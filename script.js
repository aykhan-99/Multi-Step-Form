const plans = [
  { id: "arcade",   name: "Arcade",   mo: 9,  color: "hsl(30, 100%, 72%)" },
  { id: "advanced", name: "Advanced", mo: 12, color: "hsl(354, 84%, 70%)" },
  { id: "pro",      name: "Pro",      mo: 15, color: "hsl(243, 100%, 62%)" },
];
const addons = [
  { id: "online",  name: "Online service",       desc: "Access to multiplayer games", mo: 1 },
  { id: "storage", name: "Larger storage",       desc: "Extra 1TB of cloud save",     mo: 2 },
  { id: "profile", name: "Customizable profile", desc: "Custom theme on your profile", mo: 2 },
];

const state = { step: 1, yearly: false, plan: null, addons: new Set() };
const $ = (s) => document.querySelector(s);
const sections = document.querySelectorAll("section");
const stepItems = document.querySelectorAll(".steps li");
const form = $("#form"), back = $("#back"), next = $("#next"), nav = $("#nav");

// Yearly price is 10x monthly (2 months free)
const cost = (mo) => (state.yearly ? mo * 10 : mo);
const fmt = (mo) => `$${cost(mo)}/${state.yearly ? "yr" : "mo"}`;

function renderPlans() {
  $("#plans").innerHTML = plans.map((p) => `
    <label class="option">
      <input type="radio" name="plan" value="${p.id}" ${state.plan === p.id ? "checked" : ""}>
      <span class="icon" style="background:${p.color}" aria-hidden="true">${p.name[0]}</span>
      <span class="opt-text"><b>${p.name}</b><span class="price">${fmt(p.mo)}</span>
      ${state.yearly ? "<small>2 months free</small>" : ""}</span>
    </label>`).join("");
}

function renderAddons() {
  $("#addons").innerHTML = addons.map((a) => `
    <label class="option">
      <input type="checkbox" value="${a.id}" ${state.addons.has(a.id) ? "checked" : ""}>
      <span class="box" aria-hidden="true"></span>
      <span class="opt-text"><b>${a.name}</b><small>${a.desc}</small></span>
      <span class="price">+${fmt(a.mo)}</span>
    </label>`).join("");
}

function renderSummary() {
  const plan = plans.find((p) => p.id === state.plan);
  const chosen = addons.filter((a) => state.addons.has(a.id));
  const total = cost(plan.mo) + chosen.reduce((s, a) => s + cost(a.mo), 0);
  $("#summary").innerHTML = `
    <div class="summary-box">
    <div class="sum-row main">
      <span><b>${plan.name} (${state.yearly ? "Yearly" : "Monthly"})</b>
      <button type="button" class="change" id="change">Change</button></span>
      <span class="val">${fmt(plan.mo)}</span>
    </div>
    ${chosen.map((a) => `<div class="sum-row"><span>${a.name}</span><span class="val">+${fmt(a.mo)}</span></div>`).join("")}
    </div>
  <div class="total"><span>Total (per ${state.yearly ? "year" : "month"})</span><b>+$${total}/${state.yearly ? "yr" : "mo"}</b></div>`;
}

function show(n) {
  state.step = n;
  sections.forEach((s) => (s.hidden = +s.dataset.step !== n));
  stepItems.forEach((li, i) => {
    li.classList.toggle("active", i + 1 === Math.min(n, 4));
    li.toggleAttribute("aria-current", i + 1 === Math.min(n, 4));
  });
  back.hidden = n === 1;
  nav.hidden = n === 5;
  next.textContent = n === 4 ? "Confirm" : "Next Step";
  next.classList.toggle("confirm", n === 4);
  if (n === 4) {
    renderSummary();
    $("#change").addEventListener("click", () => show(2));
  }
  const first = sections[n - 1].querySelector("input, h1");
  if (first && first.tagName === "INPUT" && n === 1) first.focus();
}

function setError(id, msg, input) {
  $(id).textContent = msg;
  if (input) input.classList.toggle("invalid", !!msg);
}

function validate(n) {
  let ok = true;
  if (n === 1) {
    const name = $("#name"), email = $("#email"), phone = $("#phone");
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    const phoneOk = /^\+?[\d\s()-]{7,}$/.test(phone.value.trim());
    setError("#name-err", name.value.trim() ? "" : "This field is required", name);
    setError("#email-err", !email.value.trim() ? "This field is required" : emailOk ? "" : "Invalid email address", email);
    setError("#phone-err", !phone.value.trim() ? "This field is required" : phoneOk ? "" : "Invalid phone number", phone);
    ok = !$("#name-err").textContent && !$("#email-err").textContent && !$("#phone-err").textContent;
  }
  if (n === 2) {
    ok = !!state.plan;
    setError("#plan-err", ok ? "" : "Please select a plan");
  }
  if (n === 3) {
    ok = state.addons.size > 0;
    setError("#addon-err", ok ? "" : "Please select at least one add-on");
  }
  return ok;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate(state.step)) return;
  show(state.step + 1);
});
back.addEventListener("click", () => show(state.step - 1));

$("#plans").addEventListener("change", (e) => {
  state.plan = e.target.value;
  setError("#plan-err", "");
});
$("#addons").addEventListener("change", (e) => {
  e.target.checked ? state.addons.add(e.target.value) : state.addons.delete(e.target.value);
  setError("#addon-err", "");
});
$("#billing").addEventListener("change", (e) => {
  state.yearly = e.target.checked;
  $("#lbl-mo").classList.toggle("on", !state.yearly);
  $("#lbl-yr").classList.toggle("on", state.yearly);
  renderPlans();
  renderAddons();
});
["name", "email", "phone"].forEach((id) =>
  $("#" + id).addEventListener("input", () => setError(`#${id}-err`, "", $("#" + id)))
);

renderPlans();
renderAddons();
show(1);
