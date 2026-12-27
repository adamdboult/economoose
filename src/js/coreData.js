import { state, xUnits, downloadGraph } from "./graph.js";
const byId = (id) => document.getElementById(id);
const series = state.localSeries;
const filters = new Map();
let options = {},
  results = [],
  favourites = [],
  rows = [];
let searchVersion = 0,
  selectionVersion = 0;

async function get(url) {
  byId("feedback").textContent = "";
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not load data.");
  return response.json();
}
function report(error) {
  byId("feedback").textContent = error.message;
}
function element(tag, text, classes) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (classes) node.className = classes;
  return node;
}
function button(text, action, colour = "primary") {
  const node = element("button", text, "btn btn-sm btn-" + colour);
  node.onclick = action;
  return node;
}
function details(label, items) {
  const node = element("details", null, "mb-2");
  node.append(element("summary", label));
  for (const [name, value] of Object.entries(items || {})) {
    node.append(element("div", name + ": " + value));
  }
  return node;
}
function fill(select, values, selected, change) {
  select.replaceChildren(...values.map((value) => new Option(value, value)));
  select.value = selected;
  select.onchange = () => change(values[select.selectedIndex]);
}
function renderFilters() {
  const list = byId("filters");
  list.replaceChildren();
  for (const [name, value] of filters) {
    const select = element("select", null, "form-control mb-2");
    fill(select, options[name], value, (next) => filters.set(name, next));
    const label = element("label", name);
    label.append(select);
    list.append(
      label,
      button(
        "Remove",
        () => {
          filters.delete(name);
          renderFilters();
        },
        "danger",
      ),
      element("br"),
    );
  }
  const placeholder = "--Select below--";
  fill(
    byId("addFilter"),
    [placeholder, ...Object.keys(options).filter((name) => !filters.has(name))],
    placeholder,
    (name) => {
      if (name === placeholder) return;
      filters.set(name, options[name][0]);
      renderFilters();
    },
  );
}
async function search(page = 1) {
  const version = ++searchVersion;
  const query = { ...Object.fromEntries(filters), pageCount: page };
  const data = await get("/cpi/" + encodeURIComponent(JSON.stringify(query)));
  if (version !== searchVersion) return;
  const count = data.pop();
  results = data;
  fill(
    byId("page"),
    Array.from({ length: count }, (_, i) => i + 1),
    page,
    (next) => search(next).catch(report),
  );
  renderLists();
}
async function view(id) {
  const version = ++selectionVersion;
  if (!series.some((item) => item._id === id)) {
    const [item] = await get("/dpi/" + encodeURIComponent(id));
    if (version !== selectionVersion) return;
    if (!item) throw new Error("Series unavailable.");
    item.note ??= {};
    series.push(item);
  }
  rows = [{ y: id, x: -1, size: -2 }];
  redraw();
}
function renderLists() {
  const viewButton = (item, label) =>
    button(
      label,
      () => view(item._id).catch(report),
      series.some((s) => s._id === item._id) ? "success" : "primary",
    );
  const list = byId("results");
  list.replaceChildren();
  if (!results.length) list.append("No results");
  for (const item of results) {
    const node = details(item.label, item.filter);
    node.append(viewButton(item, "View"));
    list.append(node);
  }
  byId("stars").replaceChildren(
    ...favourites.map((item) => viewButton(item, item.label)),
  );
  byId("stored").replaceChildren(
    ...series.map((item) => {
      const node = details(item.label, item.filter);
      node.append(viewButton(item, "View"));
      if (!rows.some((row) => Object.values(row).includes(item._id))) {
        node.append(
          button(
            "Remove",
            () => {
              series.splice(series.indexOf(item), 1);
              redraw();
            },
            "danger",
          ),
        );
      }
      return node;
    }),
  );
}
function renderAxes() {
  const axes = byId("axes");
  axes.replaceChildren();
  rows.forEach((row, i) => {
    const group = element("div", null, "mb-3");
    for (const [key, title] of [
      ["y", "Y axis"],
      ["x", "X axis"],
      ["size", "Dot size"],
    ]) {
      const label = element("label", title, "d-block");
      const select = element("select", null, "form-control");
      // Keep the original IDs and numeric sentinels instead of coercing them to strings.
      const groups = new Map();
      const other = series.find(
        (item) => item._id === (row.y === -1 ? row.x : row.y),
      );
      const choices = [
        ...series,
        { _id: -1, label: other?.filter[xUnits] || "Index" },
      ];
      if (key === "size") choices.unshift({ _id: -2, label: "Standard" });
      for (const item of choices) {
        const type = item.filter?.Type || "Other";
        if (!groups.has(type)) {
          const section = element("optgroup");
          section.label = type;
          groups.set(type, section);
          select.append(section);
        }
        const option = new Option(item.label, String(item._id));
        option.selected = item._id === row[key];
        groups.get(type).append(option);
      }
      select.value = String(row[key]);
      select.onchange = () => {
        row[key] = choices.find(
          (item) => String(item._id) === select.value,
        )._id;
        redraw();
      };
      label.append(select);
      group.append(label);
    }
    if (rows.length > 1)
      group.append(
        button(
          "Remove",
          () => {
            rows.splice(i, 1);
            redraw();
          },
          "danger",
        ),
      );
    axes.append(group);
  });
}
let typesetting = Promise.resolve();
function renderAnalysis() {
  const formula = byId("formula");
  const model = state.lineMatch ? state.modelFormula : "";
  typesetting = typesetting
    .then(async () => {
      const math = window.MathJax;
      await math?.startup?.promise;
      math?.typesetClear?.([formula]);
      formula.textContent = model;
      if (model) await math?.typesetPromise?.([formula]);
    })
    .catch(report);
  const stats = byId("stats");
  stats.replaceChildren();
  if (!state.lineMatch) return;
  state.statsData.forEach((data, index) => {
    const section = details(state.legendText[index]);
    const table = element("table", null, "table table-striped");
    const header = table.createTHead().insertRow();
    header.append(element("th", "Variable"), element("th", "Value"));
    const body = table.createTBody();
    state.statsNames[state.lineMatch].forEach((name, i) => {
      const row = body.insertRow();
      row.insertCell().textContent = name;
      row.insertCell().textContent = data[state.lineMatch][i].toFixed(3);
    });
    section.append(table);
    stats.append(section);
  });
}
function redraw() {
  renderAxes();
  renderLists();
  byId("addSeries").disabled = false;
  const indices = (key) =>
    rows.map((row) =>
      row[key] === -2 ? -2 : series.findIndex((item) => item._id === row[key]),
    );
  state.localSelectionY = rows.map((row) => row.y);
  state.localSelectionX = rows.map((row) => row.x);
  if (rows.some((row) => row.x === -1 && row.y === -1)) {
    state.dataExistError = 1;
    state.seriesUsed = [];
  } else state.updateGraph(indices("y"), indices("x"), indices("size"));
  byId("details").replaceChildren(
    ...state.seriesUsed.map((index) => {
      const item = series[index];
      return details(item.label, { ...item.filter, ...item.note });
    }),
  );
  byId("empty").hidden = !state.dataExistError;
  byId("analysis").hidden = !!state.dataExistError;
  if (state.dataExistError) byId("chartdiv").replaceChildren();
  else renderAnalysis();
}
const tabs = document.querySelectorAll("[data-panel]");
for (const tab of tabs)
  tab.onclick = () => {
    for (const other of tabs) byId(other.dataset.panel).hidden = other !== tab;
  };
byId("refresh").onclick = () => search().catch(report);
byId("addSeries").onclick = () => {
  rows.push({ ...rows[0] });
  redraw();
};
byId("csv").onclick = () => state.JSONToCSVConvertor();
byId("png").onclick = downloadGraph;
fill(byId("lineType"), state.lineTypes, state.lineType, (value) => {
  state.lineType = value;
  redraw();
});
window.addEventListener("resize", () => {
  if (state.dataExistError === 0) state.drawGraph();
});
get("/path/a")
  .then((data) => {
    options = data;
    for (const [name, value] of [
      ["Subject", "Government"],
      ["Country", "United Kingdom"],
    ]) {
      if (options[name])
        filters.set(
          name,
          options[name].includes(value) ? value : options[name][0],
        );
    }
    renderFilters();
    byId("refresh").disabled = false;
    return search();
  })
  .catch(report);
get("/favs/a")
  .then((data) => {
    favourites = data;
    renderLists();
    if (data.length && !selectionVersion) return view(data[0]._id);
  })
  .catch(report);
