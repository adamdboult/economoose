export const xUnits = "Dependent Units";
export const state = {
  localSeries: [],
  lineTypes: ["None", "Linear", "Exponential"],
  lineType: "Linear",
};
state.addColour = function () {
  var i, j;
  var colMin = 50;
  var colMax = 200;
  state.d3colours = [];
  for (i = 0; i < state.points.length; i++) {
    var colArr = [];
    for (j = 0; j < 3; j++) {
      colArr.push(colMin + Math.random() * (colMax - colMin));
    }
    state.d3colours.push(d3.rgb(colArr[0], colArr[1], colArr[2]));
  }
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
    if (!isNaN(arrPointy) && !isNaN(arrPointx) && !isNaN(arrPointSize)) {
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

  state.statsFormula = [""];
  state.statsFormula[1] = "y=mx+c";
  state.statsFormula[2] = "y=ae^{bx}-c";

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

state.drawGraph = function () {
  state.addColour();
  state.dataExistError = 0;

  document.getElementById("chartdiv").innerHTML = "";
  var div = d3.select("#point").style("opacity", 0);
  state.xlabel = [];
  var xlabellength = 70;
  var spacecountx = [];
  var labelLeftX = state.xAxisName || "";
  while (labelLeftX.indexOf(" ") > 0) {
    spacecountx.push(labelLeftX.indexOf(" ") + 1);
    labelLeftX = labelLeftX.substring(spacecountx[spacecountx.length - 1]);
  }

  labelLeftX = state.xAxisName || "";

  var xlencount = 0;
  var wordcount = 0;

  while (labelLeftX.length > 0) {
    if (spacecountx[wordcount] > 0) {
      xlencount = xlencount + spacecountx[wordcount];
      wordcount = wordcount + 1;
      if (xlencount > xlabellength) {
        state.xlabel.push(labelLeftX.substring(0, xlencount));
        labelLeftX = labelLeftX.substring(xlencount);
      }
    } else {
      state.xlabel.push(labelLeftX);
      labelLeftX = "";
    }
  }

  state.ylabel = [];
  var ylabellength = 60;
  var spacecounty = [];
  var labelLeftY = state.yAxisName || "";

  while (labelLeftY.indexOf(" ") > 0) {
    spacecounty.push(labelLeftY.indexOf(" ") + 1);
    labelLeftY = labelLeftY.substring(spacecounty[spacecounty.length - 1]);
  }

  labelLeftY = state.yAxisName || "";
  var ylencount = 0;
  wordcount = 0;
  while (labelLeftY.length > 0) {
    if (spacecounty[wordcount] > 0) {
      ylencount = ylencount + spacecounty[wordcount];
      wordcount = wordcount + 1;
      if (ylencount > ylabellength) {
        state.ylabel.push(labelLeftY.substring(0, ylencount));
        labelLeftY = labelLeftY.substring(ylencount);
      }
    } else {
      state.ylabel.push(labelLeftY);
      labelLeftY = "";
    }
  }

  var w = document.getElementById("main").clientWidth;

  var h = w * (5 / 8) + state.localSelectionY.length * 20;

  var paddingmarginxleft = w / 15 + state.ylabel.length * 15;
  var paddingmarginxright = w / 15;
  var paddingmarginytop = h / 15;
  var paddingmarginybottom =
    (h - state.localSelectionY.length * 20) / 10 +
    state.xlabel.length * 15 +
    state.localSelectionY.length * 20;

  var xMinArray = [];
  var xMaxArray = [];
  var yMinArray = [];
  var yMaxArray = [];
  var i;
  for (i = 0; i < state.points.length; i++) {
    xMinArray.push(
      d3.min(state.points[i], function (d) {
        return d[0];
      }),
    );
    xMaxArray.push(
      d3.max(state.points[i], function (d) {
        return d[0];
      }),
    );
    yMinArray.push(
      d3.min(state.points[i], function (d) {
        return d[1];
      }),
    );
    yMaxArray.push(
      d3.max(state.points[i], function (d) {
        return d[1];
      }),
    );
  }
  var xMin = d3.min(xMinArray);
  var xMax = d3.max(xMaxArray);
  var yMin = d3.min(yMinArray);
  var yMax = d3.max(yMaxArray);

  var xDomain = [xMin, xMax];

  var yDomain = [yMin, yMax];
  var xScaleSeed = Math.max.apply(null, [Math.abs(xMin), Math.abs(xMax)]);
  var yScaleSeed = Math.max.apply(null, [Math.abs(yMin), Math.abs(yMax)]);

  var xScaleDigits = Math.floor(Math.log(xScaleSeed) / Math.LN10 + 1);

  var yScaleDigits = Math.floor(Math.log(yScaleSeed) / Math.LN10 + 1);

  var xScale = d3
    .scaleLinear()
    .domain(xDomain)
    .range([paddingmarginxleft, w - paddingmarginxright]);
  var yScale = d3
    .scaleLinear()
    .domain(yDomain)
    .range([h - paddingmarginybottom, paddingmarginytop]);

  var xTicks = 10;
  var yTicks = 5;
  var tickFormatSubx = function (d) {
    return tickFormatSub(d, xScaleDigits);
  };
  var tickFormatSuby = function (d) {
    return tickFormatSub(d, yScaleDigits);
  };
  var tickFormatSub = function (d, digitsCount) {
    var adjDigs = Math.max.apply(null, [0, digitsCount - 2]);
    var reduction = Math.floor(adjDigs / 3);
    var scaleExtension = { 0: "", 1: "k", 2: "mm", 3: "bn", 4: "tn" };
    return d / Math.pow(10, reduction * 3) + scaleExtension[String(reduction)];
  };
  var xAxis = d3
    .axisBottom(xScale)

    .ticks(xTicks)
    .tickFormat(function (d) {
      return tickFormatSubx(d);
    }); //removes commas
  var yAxis = d3
    .axisLeft(yScale)

    .ticks(yTicks)
    .tickFormat(function (d) {
      return tickFormatSuby(d);
    }); //removes commas

  function make_x_axis() {
    return d3
      .axisBottom(xScale)

      .ticks(xTicks);
  }

  function make_y_axis() {
    return d3
      .axisLeft(yScale)

      .ticks(yTicks);
  }

  var svg = d3
    .select("#chartdiv")

    .append("svg")
    .attr("width", w)
    .attr("height", h);

  var gridPathStyle = { "stroke-width": "0", fill: "none", opacity: "1" };

  var gridTickStyle = { stroke: "lightgrey", opacity: "1" };

  svg.append("rect").attr("width", w).attr("height", h).attr("fill", "white");

  var xGridAppend = svg
    .append("g")
    .attr("class", "grid")
    .attr("transform", "translate(0," + (h - paddingmarginybottom) + ")")
    .call(
      make_x_axis()
        .tickSize(-h + (paddingmarginybottom + paddingmarginytop))
        .tickFormat(""),
    );

  xGridAppend.selectAll(".grid path").call(applyStyles, gridPathStyle);
  xGridAppend.selectAll(".grid .tick").call(applyStyles, gridTickStyle);

  var yGridAppend = svg
    .append("g")
    .attr("class", "grid")
    .attr("transform", "translate(" + paddingmarginxleft + ",0)")
    .call(
      make_y_axis()
        .tickSize(-w + (paddingmarginxleft + paddingmarginxright))
        .tickFormat(""),
    );

  yGridAppend.selectAll(".grid path").call(applyStyles, gridPathStyle);
  yGridAppend.selectAll(".grid .tick").call(applyStyles, gridTickStyle);

  state.lineMatch = state.lineTypes.indexOf(state.lineType);
  state.modelFormula = "\\(" + state.statsFormula[state.lineMatch] + "\\)";

  var line = d3
    .line()
    .x(function (d) {
      return xScale(d[0]);
    })
    .y(function (d) {
      return yScale(d[1]);
    })

    .curve(d3.curveBasis);

  var legendStyle = { font: "12px sans-serif" };

  svg.style("pointer-events", "none");
  var mouseOverFunction = function (event, d) {
    const rect = document.getElementById("main").getBoundingClientRect();
    const lines = [d[3] + ": " + d[0], d[4] + ": " + d[1]];
    if (d[5]) lines.push(d[5] + ": " + d[2]);
    div
      .interrupt()
      .text(lines.join("\n"))
      .style("white-space", "pre")
      .style("pointer-events", "none")
      .style("opacity", 0.9)
      .style("left", event.clientX - rect.left + "px")
      .style("top", event.clientY - rect.top - 35 + "px");
  };
  var mouseOutFunction = function () {
    div.transition().duration(100).style("opacity", 0);
  };
  var mousexVal = function (d) {
    return xScale(d[0]);
  };
  var mouseyVal = function (d) {
    return yScale(d[1]);
  };
  var dotSize = function (d) {
    return Math.sqrt(d[2] * state.dotRatio[i] + state.dotShift[i]);
  };

  for (i = 0; i < state.points.length; i++) {
    svg
      .selectAll("circle" + i)
      .data(state.points[i])
      .enter()
      .append("circle")
      .attr("cx", mousexVal)
      .attr("cy", mouseyVal)

      .attr("r", dotSize)
      .style("fill", state.d3colours[i])
      .style("pointer-events", "all")
      .on("mouseover", mouseOverFunction)
      .on("mouseout", mouseOutFunction);

    var legendx = 50;
    var legendy = h - paddingmarginybottom + paddingmarginytop + i * 20 + 10;

    var legendSize = 5;

    svg
      .selectAll("legendIcon" + i)
      .data([1])
      .enter()
      .append("circle")
      .attr("cx", legendx)
      .attr("cy", legendy)
      .attr("r", legendSize)
      .style("fill", state.d3colours[i]);

    svg
      .append("svg:text")
      .attr("class", "x label")
      .attr("x", legendx + legendSize)
      .attr("y", legendy)
      .text(state.legendText[i])
      .attr("text-anchor", "start")
      .attr("dy", ".35em")
      .call(applyStyles, legendStyle);

    svg
      .append("path")
      .datum(state.lineData[i][state.lineMatch] || [])
      .attr("class", "line")
      .attr("d", line)

      .attr("fill", "none")
      .attr("stroke", "black")
      .attr("stroke-width", "2");
  }

  if (state.yAxisProblem === 1) {
    svg
      .append("text")
      .attr("class", "x label")
      .attr("x", w / 2)
      .attr("y", h / 2)
      .text("Warning: Y axis units do not match")
      .attr("text-anchor", "start")
      .attr("dy", ".35em")
      .call(applyStyles, legendStyle);
  }
  if (state.xAxisProblem === 1) {
    svg
      .append("text")
      .attr("class", "x label")
      .attr("x", w / 2)
      .attr("y", h / 2 - 50)
      .text("Warning: X axis units do not match")
      .attr("text-anchor", "start")
      .attr("dy", ".35em")
      .call(applyStyles, legendStyle);
  }

  var axisStyle = {
    fill: "none",
    stroke: "black",
    "stroke-width": "1px",
    "shape-rendering": "crispEdges",
    font: "12px sans-serif",
  };

  var xAxisAppend = svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (h - paddingmarginybottom) + ")")
    .call(xAxis);
  xAxisAppend.selectAll(".axis line, .axis path").call(applyStyles, axisStyle);
  xAxisAppend.selectAll("text").style({ font: "12px sans-serif" });
  var yAxisAppend = svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + paddingmarginxleft + ",0)")
    .call(yAxis);
  yAxisAppend.selectAll(".axis line, .axis path").call(applyStyles, axisStyle);
  yAxisAppend.selectAll("text").style({ font: "12px sans-serif" });

  var labelStyle = { font: "12px sans-serif" };
  for (i = 0; i < state.xlabel.length; i++) {
    svg
      .append("svg:text")
      .attr("class", "x label")

      .attr("x", w / 2)
      .attr(
        "y",
        10 +
          h -
          paddingmarginybottom +
          paddingmarginytop +
          13 * (i - state.xlabel.length),
      )
      .text(state.xlabel[i])
      .attr("text-anchor", "middle")
      .call(applyStyles, labelStyle);
  }

  for (i = 0; i < state.ylabel.length; i++) {
    svg
      .append("text")
      .attr("class", "y label")
      .attr("text-anchor", "middle")

      .attr("x", -(h - paddingmarginybottom + paddingmarginytop) / 2)
      .attr("dy", 20 + (i + 1) * 20)
      .attr("transform", "rotate(-90)")
      .attr("text-anchor", "middle")
      .text(state.ylabel[i])
      .call(applyStyles, labelStyle);
  }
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

function applyStyles(selection, styles) {
  for (const [name, value] of Object.entries(styles))
    selection.style(name, value);
}
