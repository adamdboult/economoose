import { add, chart, colour, grid, legend, scale } from "./svg.js";
export const xUnits = "Dependent Units";
export const state = {
  localSeries: [],
  lineTypes: ["None", "Linear", "Exponential"],
  lineType: "Linear",
};
state.updateGraph = function (seriesUsed, secondSeriesUsed, dotSeriesUsed) {
  var i;
  var j;
  state.seriesUsed = [];

  for (i = 0; i < seriesUsed.length; i++) {
    if (seriesUsed[i] > -1) {
      if (state.seriesUsed.indexOf(seriesUsed[i]) === -1) {
        state.seriesUsed.push(seriesUsed[i]);
      }
    }
  }
  for (i = 0; i < secondSeriesUsed.length; i++) {
    if (secondSeriesUsed[i] > -1) {
      if (state.seriesUsed.indexOf(secondSeriesUsed[i]) === -1) {
        state.seriesUsed.push(secondSeriesUsed[i]);
      }
    }
  }
  for (i = 0; i < dotSeriesUsed.length; i++) {
    if (dotSeriesUsed[i] > -1) {
      if (state.seriesUsed.indexOf(dotSeriesUsed[i]) === -1) {
        state.seriesUsed.push(dotSeriesUsed[i]);
      }
    }
  }

  state.points = [];

  state.seriesNameX = [];
  state.seriesNameY = [];
  state.seriesNameDot = [];
  state.legendText = [];
  var axisX = [];
  var axisY = [];
  var addToData = function (arrPointx, arrPointy, arrPointSize) {
    if ([arrPointy, arrPointx, arrPointSize].every(Number.isFinite)) {
      var arrPoint = [
        arrPointx,
        arrPointy,
        arrPointSize,
        state.seriesNameX[i],
        state.seriesNameY[i],
        state.seriesNameDot[i],
      ];
      state.points[state.points.length - 1].push(arrPoint); //findme
    }
  };
  for (i = 0; i < seriesUsed.length; i++) {
    var valuesx = "";
    var valuesy = "";
    var valuesDot = "";
    var secondSeriesDataExist = secondSeriesUsed[i] > -1;
    var firstSeriesDataExist = seriesUsed[i] > -1;

    if (secondSeriesDataExist) {
      valuesx = state.localSeries[secondSeriesUsed[i]].data;
      axisX.push(state.localSeries[secondSeriesUsed[i]].filter.Units);
      state.seriesNameX[i] = state.localSeries[secondSeriesUsed[i]].label;
    } else if (firstSeriesDataExist) {
      axisX.push(state.localSeries[seriesUsed[i]].filter[xUnits]);
      state.seriesNameX[i] = state.localSeries[seriesUsed[i]].filter[xUnits];
    }
    if (firstSeriesDataExist) {
      valuesy = state.localSeries[seriesUsed[i]].data;
      axisY.push(state.localSeries[seriesUsed[i]].filter.Units);
      state.seriesNameY[i] = state.localSeries[seriesUsed[i]].label;
    } else if (secondSeriesDataExist) {
      axisY.push(state.localSeries[secondSeriesUsed[i]].filter[xUnits]);
      state.seriesNameY[i] =
        state.localSeries[secondSeriesUsed[i]].filter[xUnits];
    }

    if (dotSeriesUsed[i] > -1) {
      valuesDot = state.localSeries[dotSeriesUsed[i]].data;
      state.seriesNameDot[i] = state.localSeries[dotSeriesUsed[i]].label;
    } else if (dotSeriesUsed[i] === -1) {
      state.seriesNameDot[i] =
        state.localSeries[
          firstSeriesDataExist ? seriesUsed[i] : secondSeriesUsed[i]
        ].filter[xUnits];
    }

    if (secondSeriesDataExist + firstSeriesDataExist > 0) {
      state.points.push([]);
      var legText = "";
      if (state.localSelectionY[i] !== -1) {
        legText += state.seriesNameY[i];
      }
      if (state.localSelectionX[i] !== -1) {
        if (state.localSelectionY[i] !== -1) {
          legText += " against ";
        }
        legText += state.seriesNameX[i];
      }
      if (dotSeriesUsed[i] > -2) {
        legText += ", sizes from ";
        legText += state.seriesNameDot[i];
      }
      state.legendText.push(legText);
    }
    var arrPointx;
    var arrPointy;
    var arrPointDot;
    //findme
    if (valuesy !== "") {
      for (const key in valuesy) {
        arrPointy = parseFloat(String(valuesy[key]).replace(",", ""));
        if (secondSeriesUsed[i] === -1) {
          arrPointx = parseFloat(key);
        } else {
          arrPointx = parseFloat(String(valuesx[key]).replace(",", ""));
        }

        if (valuesDot !== "") {
          arrPointDot = parseFloat(String(valuesDot[key]).replace(",", ""));
        } else if (dotSeriesUsed[i] === -1) {
          arrPointDot = parseFloat(key);
        } else {
          arrPointDot = 25;
        }
        addToData(arrPointx, arrPointy, arrPointDot);
      }
    } else if (valuesx !== "") {
      for (const key in valuesx) {
        arrPointx = parseFloat(String(valuesx[key]).replace(",", ""));
        arrPointy = parseFloat(key);

        if (valuesDot !== "") {
          arrPointDot = parseFloat(String(valuesDot[key]).replace(",", ""));
        } else if (dotSeriesUsed[i] === -1) {
          arrPointDot = parseFloat(key);
        } else {
          arrPointDot = 25;
        }

        addToData(arrPointx, arrPointy, arrPointDot);
      }
    }
  }

  var dotArray = [];
  var dotMin;
  var dotMax;
  var dotLowerRatio = 1;
  var dotUpperRatio = 100;
  state.dotRatio = [];
  state.dotShift = [];
  for (i = 0; i < seriesUsed.length; i++) {
    dotArray[i] = [];
    for (j = 0; j < state.points[i].length; j++) {
      dotArray[i].push(state.points[i][j][2]);
    }
    dotMin = Math.min.apply(null, dotArray[i]);
    dotMax = Math.max.apply(null, dotArray[i]);
    state.dotRatio[i] = 1;
    state.dotShift[i] = 0;
    if (dotMax > dotMin) {
      state.dotRatio[i] = (dotUpperRatio - dotLowerRatio) / (dotMax - dotMin);
      state.dotShift[i] = dotLowerRatio - dotMin * state.dotRatio[i];
    }
  }

  state.dataExistError = 0;
  if (
    axisX.length !== seriesUsed.length ||
    state.points.some((points) => !points.length)
  ) {
    state.dataExistError = 1;
    return;
  }

  state.yAxisName = axisY[0];
  state.xAxisName = axisX[0];
  state.xAxisProblem = 0;
  state.yAxisProblem = 0;
  for (i = 0; i < axisY.length; i++) {
    if (axisY[i] !== axisY[0]) {
      state.yAxisProblem = 1;
    }
  }

  for (i = 0; i < axisX.length; i++) {
    if (axisX[i] !== axisX[0]) {
      state.xAxisProblem = 1;
    }
  }

  state.statsNames = [];
  state.statsNames[1] = [];
  state.statsNames[1].push("X-axis average");
  state.statsNames[1].push("Y-axis average");
  state.statsNames[1].push("Slope (m)");
  state.statsNames[1].push("Intercept (c)");

  state.statsNames[2] = [];
  state.statsNames[2].push("X-axis average");
  state.statsNames[2].push("Y-axis average");
  state.statsNames[2].push("Exponent (b)");
  state.statsNames[2].push("Intercept (a)");
  state.statsNames[2].push("Adjustment for negative values (c)");

  state.statsData = [];

  state.xAverage = [];
  state.yAverage = [];
  state.bHat = [];
  state.intercept = [];

  state.lineData = [];

  state.lnyAverage = [];
  state.expbHat = [];
  state.expintercept = [];
  for (i = 0; i < state.points.length; i++) {
    var xTotal = 0;
    var yTotal = 0;
    var xxTotal = 0;
    var xyTotal = 0;

    var nCount = 0;
    var lnyTotal = 0;

    var xlnyTotal = 0;
    var xArray = [];
    var yArray = [];
    for (j = 0; j < state.points[i].length; j++) {
      xTotal += state.points[i][j][0];
      yTotal += state.points[i][j][1];
      xxTotal += state.points[i][j][0] * state.points[i][j][0];
      xyTotal += state.points[i][j][0] * state.points[i][j][1];

      nCount++;
      xArray.push(state.points[i][j][0]);
      yArray.push(state.points[i][j][1]);
    }

    var lnymin = 1;
    var lnyOffset = Math.max.apply(null, [
      0,
      lnymin - Math.min.apply(null, yArray),
    ]);
    for (j = 0; j < state.points[i].length; j++) {
      lnyTotal += Math.log(state.points[i][j][1] + lnyOffset);

      xlnyTotal +=
        Math.log(state.points[i][j][1] + lnyOffset) * state.points[i][j][0];
    }

    state.statsData[i] = [];

    state.xAverage[i] = xTotal / nCount;
    state.yAverage[i] = yTotal / nCount;
    state.bHat[i] =
      (xyTotal - (xTotal * yTotal) / nCount) /
      (xxTotal - (xTotal * xTotal) / nCount);
    state.intercept[i] = state.yAverage[i] - state.bHat[i] * state.xAverage[i];

    state.statsData[i][1] = [];

    state.statsData[i][1].push(state.xAverage[i]);
    state.statsData[i][1].push(state.yAverage[i]);
    state.statsData[i][1].push(state.bHat[i]);
    state.statsData[i][1].push(state.intercept[i]);

    state.lnyAverage[i] = lnyTotal / nCount;

    state.expbHat[i] =
      (xlnyTotal - (xTotal * lnyTotal) / nCount) /
      (xxTotal - (xTotal * xTotal) / nCount);

    state.expintercept[i] =
      state.lnyAverage[i] - state.expbHat[i] * state.xAverage[i];

    state.statsData[i][2] = [];

    state.statsData[i][2].push(state.xAverage[i]);
    state.statsData[i][2].push(state.yAverage[i]);
    state.statsData[i][2].push(state.expbHat[i]);
    state.statsData[i][2].push(state.expintercept[i]);

    state.statsData[i][2].push(lnyOffset);

    state.lineData[i] = [];
    state.lineData[i][0] = [];
    state.lineData[i][1] = [];
    state.lineData[i][2] = [];
    var linePoint;
    var lineFidelity = 100;
    for (j = 0; j <= lineFidelity; j++) {
      var xLinePoint =
        Math.min.apply(null, xArray) * ((lineFidelity - j) / lineFidelity) +
        Math.max.apply(null, xArray) * (j / lineFidelity);

      linePoint = [xLinePoint, state.bHat[i] * xLinePoint + state.intercept[i]];

      state.lineData[i][1].push(linePoint);

      linePoint = [
        xLinePoint,
        Math.exp(state.expintercept[i]) *
          Math.exp(state.expbHat[i] * xLinePoint) -
          lnyOffset,
      ];

      state.lineData[i][2].push(linePoint);
    }
  }

  if (state.dataExistError === 0) {
    state.drawGraph();
  }
};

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
  state.lineMatch = state.lineTypes.indexOf(state.lineType);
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
    const fit = state.lineData[i][state.lineMatch];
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
    for (const [a, b, size, xName, yName, sizeName] of points) {
      const area = size * state.dotRatio[i] + state.dotShift[i];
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

state.JSONToCSVConvertor = function () {
  var arrData = state.localSeries;

  var i, j;
  var CSV = "";
  var row = "";
  var lengthCheckArr = [];
  var filterLengthArray = [];
  var noteLengthArray = [];

  for (i = 0; i < arrData.length; i++) {
    if (arrData[i].data !== -1) {
      row += '"' + arrData[i].filter[xUnits] + '","' + arrData[i].label + '",,';

      lengthCheckArr.push(parseInt(Object.keys(arrData[i].data).length));

      var filterInstanceLength = 0;
      filterInstanceLength = Object.keys(arrData[i].filter).length;
      filterLengthArray.push(filterInstanceLength);

      var noteInstanceLength = 0;
      noteInstanceLength = Object.keys(arrData[i].note).length;
      noteLengthArray.push(noteInstanceLength);
    }
  }
  CSV += row + "\r\n";

  var lengthCheck = Math.max.apply(null, lengthCheckArr);

  for (i = 0; i < lengthCheck; i++) {
    row = "";
    for (j = 0; j < arrData.length; j++) {
      if (arrData[j].data !== -1) {
        row +=
          '"' +
          Object.keys(arrData[j].data)[i] +
          '","' +
          arrData[j].data[Object.keys(arrData[j].data)[i]] +
          '",,';
      }
    }
    CSV += row + "\r\n";
  }
  CSV += "\r\n";
  var filterLength = Math.max.apply(null, filterLengthArray);

  for (i = 0; i < filterLength; i++) {
    row = "";
    for (j = 0; j < arrData.length; j++) {
      if (arrData[j].data !== -1) {
        row +=
          '"' +
          Object.keys(arrData[j].filter)[i] +
          '","' +
          arrData[j].filter[Object.keys(arrData[j].filter)[i]] +
          '",,';
      }
    }
    CSV += row + "\r\n";
  }

  var noteLength = Math.max.apply(null, noteLengthArray);

  for (i = 0; i < noteLength; i++) {
    row = "";
    for (j = 0; j < arrData.length; j++) {
      if (arrData[j].data !== -1) {
        row +=
          '"' +
          Object.keys(arrData[j].note)[i] +
          '","' +
          arrData[j].note[Object.keys(arrData[j].note)[i]] +
          '",,';
      }
    }
    CSV += row + "\r\n";
  }

  var fileName = "";
  var ReportTitle = "EconoMoose data";
  fileName += ReportTitle.replace(/ /g, "_");

  var uri = "data:text/csv;charset=utf-8," + encodeURIComponent(CSV);

  var link = document.createElement("a");
  link.href = uri;

  link.download = fileName + ".csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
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
