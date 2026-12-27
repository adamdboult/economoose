import { add, chart, colour, grid, legend, scale } from "./svg.js";
export const xUnits = "Dependent Units";
export const state = {
  localSeries: [],
  lineTypes: ["None", "Linear", "Exponential"],
  lineType: "Linear",
};
const averages = ["X-axis average", "Y-axis average"];
state.statsNames = [
  [],
  [...averages, "Slope (m)", "Intercept (c)"],
  [
    ...averages,
    "Exponent (b)",
    "Intercept (a)",
    "Adjustment for negative values (c)",
  ],
];

function value(series, key) {
  return series
    ? parseFloat(String(series.data[key]).replace(",", ""))
    : parseFloat(key);
}

state.updateGraph = function (ys, xs, sizes) {
  const series = state.localSeries;
  state.seriesUsed = [
    ...new Set([...ys, ...xs, ...sizes].filter((i) => i >= 0)),
  ];
  const axisX = [],
    axisY = [];
  state.legendText = [];
  state.points = ys.map((index, i) => {
    const y = series[index],
      x = series[xs[i]],
      size = series[sizes[i]];
    const base = y ?? x;
    if (!base) return [];
    const units = base.filter[xUnits];
    axisX.push(x ? x.filter.Units : units);
    axisY.push(y ? y.filter.Units : units);
    // Size -2 means fixed dots, -1 uses the observation key.
    const fixed = sizes[i] === -2;
    const sizeName = fixed ? undefined : (size?.label ?? units);
    const label = [y?.label, x?.label].filter(Boolean).join(" against ");
    state.legendText.push(fixed ? label : label + ", sizes from " + sizeName);

    const points = [];
    for (const key of Object.keys(base.data)) {
      const values = [
        value(x, key),
        value(y, key),
        fixed ? 25 : value(size, key),
      ];
      if (values.every(Number.isFinite))
        points.push([
          ...values,
          x?.label ?? units,
          y?.label ?? units,
          sizeName,
        ]);
    }
    return points;
  });

  state.dataExistError = state.points.some((points) => !points.length);
  if (state.dataExistError) return;
  state.xAxisName = axisX[0];
  state.yAxisName = axisY[0];
  state.xAxisProblem = new Set(axisX).size > 1;
  state.yAxisProblem = new Set(axisY).size > 1;
  state.lineMatch = state.lineTypes.indexOf(state.lineType);
  state.statsData = state.points.map((points) =>
    regression(points, state.lineType),
  );
  state.drawGraph();
};

// Both fits use least squares. Shift the exponential response to at least 1 before taking logs.
function regression(points, type) {
  if (type === "None") return { line: [] };
  const exponential = type === "Exponential";
  const offset = exponential
    ? Math.max(0, 1 - Math.min(...points.map((p) => p[1])))
    : 0;
  let sumX = 0,
    sumY = 0,
    sumXX = 0,
    sumXY = 0,
    sumResponse = 0;
  let min = Infinity,
    max = -Infinity;
  for (const [x, y] of points) {
    const response = exponential ? Math.log(y + offset) : y;
    min = Math.min(min, x);
    max = Math.max(max, x);
    sumX += x;
    sumY += y;
    sumXX += x * x;
    sumXY += x * response;
    sumResponse += response;
  }
  const n = points.length;
  const slope =
    (sumXY - (sumX * sumResponse) / n) / (sumXX - (sumX * sumX) / n);
  const intercept = sumResponse / n - slope * (sumX / n);
  const stats = [sumX / n, sumY / n, slope, intercept];
  if (exponential) stats.push(offset);
  const line = [];
  for (let i = 0; i <= 100; i++) {
    const x = min * ((100 - i) / 100) + max * (i / 100);
    const y = exponential
      ? Math.exp(intercept) * Math.exp(slope * x) - offset
      : slope * x + intercept;
    line.push([x, y]);
  }
  return { stats, line };
}

// Use powers of ten with 1, 2 or 5 subdivisions. Index-based ticks avoid
// accumulating floating point error across the axis.
function ticks(min, max, count, project) {
  if (min === max) return [[project(min), String(min)]];
  const raw = (max - min) / count;
  const unit = 10 ** Math.floor(Math.log10(raw));
  const step = unit * ([1, 2, 5, 10].find((n) => n * unit >= raw) || 10);
  const start = Math.ceil(min / step);
  const end = Math.floor(max / step);
  const result = [];
  for (let i = 0; i <= Math.min(end - start, count + 1); i++) {
    const value = (start + i) * step;
    let label = String(Number(value.toPrecision(10)));
    if (label.length > 8) label = value.toExponential(2);
    result.push([project(value), label]);
  }
  if (
    result.length < 2 ||
    new Set(result.map((tick) => tick[1])).size !== result.length
  ) {
    return [
      [project(min), String(min)],
      [project(max), String(max)],
    ];
  }
  return result;
}

state.drawGraph = function () {
  const container = document.getElementById("chartdiv");
  const tooltip = document.getElementById("point");
  tooltip.style.opacity = 0;
  const lines = state.legendText.map((name, i) => ({
    name,
    stroke: colour(i),
  }));
  const width = Math.max(340, container.clientWidth);
  const left = 90,
    right = width - 44,
    top = 25;
  const bottom = top + Math.max(220, Math.round((right - left) * 0.62));
  const warnings = [];
  if (state.xAxisProblem) warnings.push("Warning: X axis units do not match");
  if (state.yAxisProblem) warnings.push("Warning: Y axis units do not match");
  const svg = chart(
    container,
    width,
    bottom + 70 + 20 * (lines.length + warnings.length),
    state.legendText.join(", "),
  );
  let xMin = Infinity,
    xMax = -Infinity,
    yMin = Infinity,
    yMax = -Infinity;
  for (const points of state.points) {
    for (const [x, y] of points) {
      xMin = Math.min(xMin, x);
      xMax = Math.max(xMax, x);
      yMin = Math.min(yMin, y);
      yMax = Math.max(yMax, y);
    }
  }
  const x = scale(xMin, xMax, left, right);
  const y = scale(yMin, yMax, bottom, top);
  grid(
    svg,
    left,
    top,
    right,
    bottom,
    ticks(xMin, xMax, Math.max(2, Math.floor((right - left) / 78)), x),
    ticks(yMin, yMax, 5, y),
  );
  const title = add(
    svg,
    "text",
    { x: (left + right) / 2, y: bottom + 40, "text-anchor": "middle" },
    state.xAxisName,
  );
  const vertical = add(
    svg,
    "text",
    {
      x: -(top + bottom) / 2,
      y: 15,
      transform: "rotate(-90)",
      "text-anchor": "middle",
    },
    state.yAxisName,
  );
  for (const [label, space] of [
    [title, width - 24],
    [vertical, bottom - top],
  ]) {
    if (label.getComputedTextLength() > space) {
      label.setAttribute("textLength", space);
      label.setAttribute("lengthAdjust", "spacingAndGlyphs");
    }
  }
  const clip = add(add(svg, "defs", {}), "clipPath", { id: "plotBounds" });
  add(clip, "rect", {
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
  });
  state.points.forEach((points, i) => {
    const stroke = lines[i].stroke;
    // The regression calculation already samples the curve at 101 positions.
    const fit = state.statsData[i].line;
    if (
      fit.length &&
      fit.every(([a, b]) => Number.isFinite(x(a)) && Number.isFinite(y(b)))
    ) {
      add(svg, "polyline", {
        points: fit.map(([a, b]) => x(a) + "," + y(b)).join(" "),
        fill: "none",
        stroke,
        "stroke-width": 2,
        "clip-path": "url(#plotBounds)",
        "pointer-events": "none",
      });
    }
    const sizes = points.map((point) => point[2]);
    const min = Math.min(...sizes),
      max = Math.max(...sizes);
    for (const [a, b, size, xName, yName, sizeName] of points) {
      const area = max > min ? 1 + (99 * (size - min)) / (max - min) : size;
      const dot = add(svg, "circle", {
        cx: x(a),
        cy: y(b),
        r: area > 0 ? Math.sqrt(area) : 5,
        fill: stroke,
      });
      const values = [xName + ": " + a, yName + ": " + b];
      if (sizeName) values.push(sizeName + ": " + size);
      dot.addEventListener("pointerenter", (event) => {
        const rect = document.getElementById("main").getBoundingClientRect();
        tooltip.textContent = values.join("\n");
        tooltip.style.whiteSpace = "pre-line";
        tooltip.style.opacity = 1;
        tooltip.style.left =
          Math.max(
            0,
            Math.min(
              rect.width - tooltip.offsetWidth,
              event.clientX - rect.left + 8,
            ),
          ) + "px";
        tooltip.style.top =
          event.clientY - rect.top - tooltip.offsetHeight - 8 + "px";
      });
      dot.addEventListener("pointerleave", () => {
        tooltip.style.opacity = 0;
      });
    }
  });
  legend(svg, lines, bottom + 60);
  warnings.forEach((warning, i) =>
    add(
      svg,
      "text",
      { x: 16, y: bottom + 64 + 20 * (lines.length + i), fill: "#ab2835" },
      warning,
    ),
  );
};

state.downloadCSV = function () {
  const series = state.localSeries.filter((item) => item.data !== -1);
  const pair = (key, value) =>
    `"${String(key).replaceAll('"', '""')}","${String(value).replaceAll('"', '""')}",,`;
  const rows = [
    series.map((item) => pair(item.filter[xUnits], item.label)).join(""),
  ];
  for (const field of ["data", "filter", "note"]) {
    const columns = series.map((item) => Object.entries(item[field]));
    const length = Math.max(...columns.map((column) => column.length));
    for (let i = 0; i < length; i++)
      rows.push(
        columns.map((column) => pair(...(column[i] ?? ["", ""]))).join(""),
      );
    if (field === "data") rows.push("");
  }
  const link = document.createElement("a");
  link.href =
    "data:text/csv;charset=utf-8," +
    encodeURIComponent(rows.join("\r\n") + "\r\n");
  link.download = "EconoMoose_data.csv";
  link.click();
};

export function downloadGraph() {
  const svg = document.querySelector("#chartdiv svg");
  if (!svg) return;
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext("2d").drawImage(image, 0, 0);
    const link = document.createElement("a");
    link.download = "sample.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  image.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(new XMLSerializer().serializeToString(svg));
}
