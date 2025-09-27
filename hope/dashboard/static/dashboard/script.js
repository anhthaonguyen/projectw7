function parseMoney(val) {
  if (!val) return 0;
  return +val.replace(/[^\d.-]/g, "");
}

function formatMoney(v) {
  if (v >= 1e6) return (v / 1e6).toFixed(0) + " triệu VND";
  if (v >= 1e3) return (v / 1e3).toFixed(0) + " nghìn VND";
  return v + " VND";
}

// ================= Q1 =================
async function loadQ1() {
  try {
    const res = await fetch("/api/data/");
    if (!res.ok) throw new Error("Không fetch được dữ liệu");
    const rows = await res.json();

    const parseDateTime = d3.timeParse("%Y-%m-%d %H:%M:%S");
    
    const parsed = rows.map(r => ({
      orderId: r["Mã đơn hàng"],                       
      group: `[${r["Mã nhóm hàng"]}] ${r["Tên nhóm hàng"]}`,
      item: `[${r["Mã mặt hàng"]}] ${r["Tên mặt hàng"]}`,
      customerId: r["Mã khách hàng"], 
      amount: parseMoney(r["Thành tiền"]),
      quantity: r["SL"] ? +r["SL"] : 0,              
      date: parseDateTime(r["Thời gian tạo đơn"])  
    }));



    drawChartQ1(parsed);
    drawChartQ2(parsed);
    drawChartQ3(parsed);
    drawChartQ4(parsed);
    drawChartQ5(parsed);
    drawChartQ6(parsed);
    drawChartQ7(parsed);
    drawChartQ8(parsed);
    drawChartQ9(parsed);
    drawChartQ10(parsed);
    drawChartQ11(parsed);
    drawChartQ12(parsed);


  } catch (err) {
    console.error("Lỗi loadData:", err);
  }
}

function drawChartQ1(data) {
  const grouped = d3.rollups(
    data,
    v => d3.sum(v, d => d.amount),
    d => d.item,
    d => d.group
  );

  let chartData = grouped.map(d => ({
    item: d[0],
    group: d[1][0][0],
    amount: d[1][0][1]
  }));
    // Tooltip
  let tooltip = d3.select("body").select(".tooltip-q6");
  if (tooltip.empty()) {
    tooltip = d3.select("body").append("div")
      .attr("class", "tooltip tooltip-q6")
      .style("position", "absolute")
      .style("background", "rgba(0,0,0,0.75)")
      .style("color", "#fff")
      .style("padding", "6px 10px")
      .style("border-radius", "4px")
      .style("pointer-events", "none")
      .style("opacity", 0);
  }
  chartData.sort((a, b) => b.amount - a.amount);

  renderBarChart("#chartQ1", chartData, "item", "Doanh số bán hàng theo Mặt hàng");
}

// ================= Q2 =================
function drawChartQ2(data) {
  const grouped = d3.rollups(
    data,
    v => d3.sum(v, d => d.amount),
    d => d.group
  );

  let chartData = grouped.map(d => ({
    group: d[0],
    amount: d[1]
  }));
    // Tooltip
  let tooltip = d3.select("body").select(".tooltip-q6");
  if (tooltip.empty()) {
    tooltip = d3.select("body").append("div")
      .attr("class", "tooltip tooltip-q6")
      .style("position", "absolute")
      .style("background", "rgba(0,0,0,0.75)")
      .style("color", "#fff")
      .style("padding", "6px 10px")
      .style("border-radius", "4px")
      .style("pointer-events", "none")
      .style("opacity", 0);
  }
  chartData.sort((a, b) => b.amount - a.amount);

  renderBarChart("#chartQ2", chartData, "group", "Doanh số bán hàng theo Nhóm hàng");
}
// ================= Q3 =================
function drawChartQ3(data) {
  // gom theo tháng
  const monthMap = {};
  data.forEach(r => {
    if (!r.date) return;
    const d = new Date(r.date);   
    const m = d.getMonth() + 1;
    const thang = m < 10 ? `Tháng 0${m}` : `Tháng ${m}`;
    if (!monthMap[thang]) monthMap[thang] = 0;
    monthMap[thang] += r.amount;
  });

  const chartData = Object.entries(monthMap)
    .map(([k, v]) => ({ month: k, amount: v }))
    .sort((a, b) => a.month.localeCompare(b.month, "vi", { numeric: true }));

  renderColumnChart("#chartQ3", chartData, "month", "Doanh số bán hàng theo Tháng");
}

function renderColumnChart(container, chartData, keyField, title) {
  const width = 1300, height = 600;
  const margin = { top: 90, right: 50, bottom: 100, left: 120 };

  d3.select(container).selectAll("*").remove();

  const svg = d3.select(container)
    .append("svg")
    .attr("width", width)
    .attr("height", height);

  const x = d3.scaleBand()
    .domain(chartData.map(d => d[keyField]))
    .range([margin.left, width - margin.right])
    .padding(0.2);

  const y = d3.scaleLinear()
    .domain([0, d3.max(chartData, d => d.amount)]).nice()
    .range([height - margin.bottom, margin.top]);

  const tooltip = d3.select("body").append("div")
    .attr("class", "tooltip")
    .style("opacity", 0);

  svg.selectAll("rect")
    .data(chartData)
    .enter()
    .append("rect")
    .attr("x", d => x(d[keyField]))
    .attr("y", d => y(d.amount))
    .attr("width", x.bandwidth())
    .attr("height", d => y(0) - y(d.amount))
    .attr("class", (d, i) => `q3-color-${i % 5}`)
    .on("mouseover", (event, d) => {
      tooltip.transition().duration(200).style("opacity", 1);
      tooltip.html(
  `<strong>${keyField === "item" ? "Mặt hàng" : "Nhóm hàng"}:</strong> ${d[keyField]}<br>
   <strong>Doanh số bán:</strong> ${d.amount.toLocaleString("vi-VN")}`
)
      .style("left", (event.pageX + 10) + "px")
      .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", () => tooltip.transition().duration(200).style("opacity", 0));

  svg.selectAll("text.value")
    .data(chartData)
    .enter()
    .append("text")
    .attr("class", "value")
    .attr("x", d => x(d[keyField]) + x.bandwidth() / 2)
    .attr("y", d => y(d.amount) - 5)
    .attr("text-anchor", "middle")
    .text(d => formatMoney(d.amount));

  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x));

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  svg.append("text")
    .attr("x", width / 2)
    .attr("y", margin.top / 2)
    .attr("text-anchor", "middle")
    .style("font-size", "24px")
    .style("fill", "teal")
    .text(title);
}
// ================= Q4 =================
function drawChartQ4(data) {
  const weekdayNames = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

  const dayMap = {}; 
  data.forEach(r => {
    if (!r.date) return;
    const d = new Date(r.date);
    const dStr = d.toISOString().split("T")[0]; 
    const wd = d.getDay(); 
    if (!dayMap[dStr]) dayMap[dStr] = { weekday: wd, sum: 0 };
    dayMap[dStr].sum += r.amount;
  });

  const weekdayMap = {};
  Object.values(dayMap).forEach(v => {
    if (!weekdayMap[v.weekday]) weekdayMap[v.weekday] = { total: 0, count: 0 };
    weekdayMap[v.weekday].total += v.sum;
    weekdayMap[v.weekday].count += 1;
  });

  const q4 = Object.entries(weekdayMap).map(([wd, obj]) => ({
    weekday: +wd,
    label: weekdayNames[wd],
    value: obj.total / obj.count
  }));

  const order = [1, 2, 3, 4, 5, 6, 0];
  const q4Ordered = order.map(i => ({
    weekday: i,
    label: weekdayNames[i],
    value: q4.find(d => d.weekday === i)?.value || 0
  }));

  const container = d3.select("#chartWeekday");
  container.selectAll("*").remove(); 

  const margin = { top: 90, right: 30, bottom: 50, left: 80 };
  const width = 1200 - margin.left - margin.right;
  const height = 800 - margin.top - margin.bottom;

  const svg = container.append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);
  const x = d3.scaleBand()
    .domain(q4Ordered.map(d => d.label))
    .range([0, width])
    .padding(0.2);

  const y = d3.scaleLinear()
    .domain([0, d3.max(q4Ordered, d => d.value) * 1.1])
    .range([height, 0]);


  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x));

  svg.append("g")
    .call(d3.axisLeft(y).tickFormat(d => (d / 1e6) + "M"));

  // Tooltip
  const tooltip = d3.select("body").append("div")
    .attr("class", "tooltip")
    .style("position", "absolute")
    .style("background", "#100f0fff")
    .style("padding", "6px 10px")
    .style("border", "1px solid #ccc")
    .style("border-radius", "4px")
    .style("pointer-events", "none")
    .style("opacity", 0);

  // Bars
  svg.selectAll("rect")
    .data(q4Ordered)
    .enter()
    .append("rect")
    .attr("x", d => x(d.label))
    .attr("y", d => y(d.value))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.value))
    .attr("fill", (d, i) => d3.schemeTableau10[i % 10])
    .on("mouseover", function (event, d) {
      tooltip.transition().duration(200).style("opacity", 1);
      tooltip.html(`<strong>${d.label}</strong><br>Doanh thu TB: ${d.value.toLocaleString("vi-VN")} VND`)
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
      d3.select(this).attr("fill", "#ffa726");
    })
    .on("mouseout", function (event, d, i) {
      tooltip.transition().duration(200).style("opacity", 0);
      d3.select(this).attr("fill", d3.schemeTableau10[d.weekday % 10]);
    });

  // Nhãn giá trị trên cột
  svg.selectAll("text.bar")
    .data(q4Ordered)
    .enter()
    .append("text")
    .attr("class", (d, i) => `q4-color-${i}`)
    .attr("x", d => x(d.label) + x.bandwidth() / 2)
    .attr("y", d => y(d.value) - 5)
    .attr("text-anchor", "middle")
    .text(d => d.value.toLocaleString("vi-VN") + " VND")
    .style("font-size", "17px")
    .style("fill", "#000");
}
// ================= Q5 =================
function drawChartQ5(data) {
  const dailyTotals = {};
  data.forEach(r => {
    if (!r.date) return;
    const d = new Date(r.date);
    const dateStr = d.toISOString().split("T")[0];
    if (!dailyTotals[dateStr]) dailyTotals[dateStr] = 0;
    dailyTotals[dateStr] += r.amount;
  });

  const dayOfMonthMap = {};
  Object.entries(dailyTotals).forEach(([dateStr, total]) => {
    const dayNum = new Date(dateStr).getDate(); // 1..31
    if (!dayOfMonthMap[dayNum]) dayOfMonthMap[dayNum] = { total: 0, count: 0 };
    dayOfMonthMap[dayNum].total += total;
    dayOfMonthMap[dayNum].count += 1;
  });
  const q5 = [];
  for (let d = 1; d <= 31; d++) {
    const obj = dayOfMonthMap[d];
    const avg = obj && obj.count > 0 ? obj.total / obj.count : 0;
    q5.push({
      day: d,
      label: "Ngày " + String(d).padStart(2, "0"),
      value: avg
    });
  }

  // --- Vẽ chart ---
  const container = d3.select("#chartDayOfMonth");
  container.selectAll("*").remove();

  const margin = { top: 90, right: 30, bottom: 50, left: 80 };
  const width = 1500 - margin.left - margin.right;
  const height = 800 - margin.top - margin.bottom;

  const svg = container.append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand()
    .domain(q5.map(d => d.label))
    .range([0, width])
    .padding(0.2);

  const y = d3.scaleLinear()
    .domain([0, 15e6])  
    .range([height, 0]);

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x).tickValues(x.domain().filter((d, i) => i % 2 === 0))); // hiện cách 1 ngày

  svg.append("g")
    .call(d3.axisLeft(y).ticks(5).tickFormat(d => (d / 1e6) + "M"));

  // Tooltip
  const tooltip = d3.select("body").append("div")
    .attr("class", "tooltip")
    .style("position", "absolute")
    .style("background", "#100f0fff")
    .style("padding", "6px 10px")
    .style("border", "1px solid #ccc")
    .style("border-radius", "4px")
    .style("pointer-events", "none")
    .style("opacity", 0);

// Bars
  svg.selectAll("rect")
    .data(q5)
    .enter()
    .append("rect")
    .attr("x", d => x(d.label))
    .attr("y", d => y(d.value))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.value))
    .attr("class", (d, i) => `q5-bar q5-color-${i % 6}`) // màu qua CSS
    .on("mouseover", function (event, d) {
      tooltip.transition().duration(200).style("opacity", 1);
      tooltip.html(`<strong>${d.label}</strong><br>Doanh thu TB: ${d.value.toLocaleString("vi-VN")} VND`)
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
      d3.select(this).classed("highlight", true);
    })
    .on("mouseout", function () {
      tooltip.transition().duration(200).style("opacity", 0);
      d3.select(this).classed("highlight", false);
    });
  svg.selectAll("text.bar")
    .data(q5)
    .enter()
    .append("text")
    .attr("class", "bar-label")
    .attr("x", d => x(d.label) + x.bandwidth() / 2)
    .attr("y", d => y(d.value) - 5)
    .attr("text-anchor", "middle")
    .text(d => {
      const val = d.value / 1e6;
      return (val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)) + "tr"; // ví dụ: 12.7tr
    })
    .style("font-size", "12px")
    .style("fill", "#000")
    .style("font-weight", "600");
  }
// ================= Q6 =================
function drawChartQ6(data) {
  const hourMap = {}; 

  data.forEach(r => {
    if (!r.date) return;
    const h = r.date.getHours();
    const dayStr = r.date.toISOString().split("T")[0];
    if (!hourMap[h]) hourMap[h] = { totalSales: 0, totalQty: 0, days: new Set() };
    hourMap[h].totalSales += r.amount;
    hourMap[h].totalQty += r.quantity ?? 0;
    hourMap[h].days.add(dayStr);
  });

  const q6 = Object.entries(hourMap).map(([h, obj]) => {
    const distinctDays = obj.days.size;
    return {
      hour: +h,
      label: String(h).padStart(2, "0") + ":00-" + String(h).padStart(2, "0") + ":59",
      avgSales: distinctDays ? obj.totalSales / distinctDays : 0,
      avgQty: distinctDays ? obj.totalQty / distinctDays : 0
    };
  }).sort((a, b) => a.hour - b.hour);

  if (q6.length === 0) {
    console.warn("Không có dữ liệu cho Q6");
    return;
  }

  // Vẽ chart
  const container = d3.select("#chartHour");
  container.selectAll("*").remove();

  const margin = { top: 80, right: 30, bottom: 80, left: 80 };
  const width = 1200 - margin.left - margin.right;
  const height = 600 - margin.top - margin.bottom;

  const svg = container.append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand()
    .domain(q6.map(d => d.label))
    .range([0, width])
    .padding(0.2);

  const y = d3.scaleLinear()
    .domain([0, d3.max(q6, d => d.avgSales) * 1.1])
    .range([height, 0]);

  // Trục X
  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x))
    .selectAll("text")
    .attr("transform", "rotate(30)") 
    .style("text-anchor", "start")
    .style("font-size", "11px");

  svg.append("g")
    .call(d3.axisLeft(y).ticks(8).tickFormat(d => {
      if (d >= 1e6) return (d / 1e6).toFixed(1).replace(".", ",") + "M";
      return (d / 1e3).toFixed(0) + "K";
    }));

  // Tooltip
  let tooltip = d3.select("body").select(".tooltip-q6");
  if (tooltip.empty()) {
    tooltip = d3.select("body").append("div")
      .attr("class", "tooltip tooltip-q6")
      .style("position", "absolute")
      .style("background", "rgba(0,0,0,0.75)")
      .style("color", "#fff")
      .style("padding", "6px 10px")
      .style("border-radius", "4px")
      .style("pointer-events", "none")
      .style("opacity", 0);
  }

  // Bars
  svg.selectAll("rect")
    .data(q6)
    .enter()
    .append("rect")
    .attr("x", d => x(d.label))
    .attr("y", d => y(d.avgSales))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.avgSales))
    .attr("class", (d, i) => `q6-color-${i}`)
    .on("mouseover", function (event, d) {
      tooltip.transition().duration(200).style("opacity", 1);
      tooltip.html(`
        <strong>${d.label}</strong><br>
        Doanh thu TB: ${d3.format(",.0f")(d.avgSales)} VND<br>
        SL TB: ${d3.format(",")(Math.round(d.avgQty))} SP
      `)
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
      d3.select(this).classed("highlight", true);
    })
    .on("mouseout", function () {
      tooltip.transition().duration(200).style("opacity", 0);
      d3.select(this).classed("highlight", false);
    });

  // Nhãn giá trị 
  svg.selectAll("text.bar-label")
    .data(q6)
    .enter()
    .append("text")
    .attr("class", "bar-label")
    .attr("x", d => x(d.label) + x.bandwidth() / 2)
    .attr("y", d => y(d.avgSales) - 5)
    .attr("text-anchor", "middle")
    .text(d => (d.avgSales / 1e3).toFixed(0) + "K")
    .style("font-size", "11px")
    .style("fill", "#000");
}
// ================= Q7 =================
function drawChartQ7(data) {
  const groupOrders = {};       
  const allOrders = new Set();   

  data.forEach(r => {
    if (!r.group || !r.orderId) return;   

    const groupLabel = r.group;
    if (!groupOrders[groupLabel]) groupOrders[groupLabel] = new Set();
    groupOrders[groupLabel].add(r.orderId);
    allOrders.add(r.orderId);
  });

  const totalOrders = allOrders.size || 1; 

  const q7 = Object.entries(groupOrders).map(([label, orderSet]) => ({
    label,
    value: (orderSet.size / totalOrders) * 100   
  }));

  q7.sort((a, b) => b.value - a.value);

  // --- Vẽ chart 
  const container = d3.select("#chartGroupProb");
  container.selectAll("*").remove();

  const margin = { top: 80, right: 40, bottom: 60, left: 350 };
  const width = 1200 - margin.left - margin.right;
  const height = q7.length * 80;

  const svg = container.append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const y = d3.scaleBand().domain(q7.map(d => d.label)).range([0, height]).padding(0.2);
  const x = d3.scaleLinear().domain([0, d3.max(q7, d => d.value) * 1.1]).range([0, width]);

  const tooltip = d3.select("body").append("div")
    .attr("class", "tooltip tooltip-q7")
    .style("opacity", 0);

  svg.selectAll("rect")
    .data(q7)
    .enter()
    .append("rect")
    .attr("y", d => y(d.label))
    .attr("x", 0)
    .attr("height", y.bandwidth())
    .attr("width", d => x(d.value))
    .attr("fill", (d, i) => d3.schemeTableau10[i % 10])
    .on("mouseover", (event, d) => {
      tooltip.transition().duration(200).style("opacity", 1);
      tooltip.html(`<strong>${d.label}</strong><br>${d.value.toFixed(1)}%`)
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", () => tooltip.transition().duration(200).style("opacity", 0));

  svg.selectAll("text.bar-label")
    .data(q7)
    .enter()
    .append("text")
    .attr("x", d => x(d.value) + 5)
    .attr("y", d => y(d.label) + y.bandwidth() / 2 + 4)
    .text(d => d.value.toFixed(1).replace(".", ",") + "%")
    .style("font-size", "13px")
    .style("fill", "#000");

  svg.append("g").call(d3.axisLeft(y));
  svg.append("g").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x).ticks(7).tickFormat(d => d + "%"));

  svg.append("text")
    .attr("x", width / 2)
    .attr("y", -30)
    .attr("text-anchor", "middle")
    .style("font-size", "25px")
    .style("fill", "teal")
    .style("font-weight", "bold")
    .text("Xác suất bán hàng theo Nhóm hàng");
}
///////////////////// Q8: Xác suất bán theo Nhóm hàng theo Tháng ////////////////////
function drawChartQ8(data) {
  const groupMonthOrders = {};
  const allOrdersByMonth = {};

  data.forEach(r => {
    if (!r.group || !r.orderId || !r.date) return;

    const m = r.date.getMonth() + 1;
    const monthLabel = `Tháng ${String(m).padStart(2,'0')}`;
    const groupLabel = r.group;

    if (!groupMonthOrders[groupLabel]) groupMonthOrders[groupLabel] = {};
    if (!groupMonthOrders[groupLabel][monthLabel]) groupMonthOrders[groupLabel][monthLabel] = new Set();
    groupMonthOrders[groupLabel][monthLabel].add(r.orderId);

    if (!allOrdersByMonth[monthLabel]) allOrdersByMonth[monthLabel] = new Set();
    allOrdersByMonth[monthLabel].add(r.orderId);
  });

  const months = Array.from({ length: 12 }, (_, i) => `Tháng ${String(i+1).padStart(2,'0')}`);

  const q8 = Object.entries(groupMonthOrders).map(([label, monthMap]) => ({
    label,
    values: months.map(m => {
      const total = allOrdersByMonth[m]?.size || 0;
      const groupCount = monthMap[m]?.size || 0;
      return { month: m, value: total > 0 ? (groupCount / total * 100) : 0 };
    })
  }));

  // --- Vẽ chart ---
  const container = d3.select("#chartGroupMonthProb");
  container.selectAll("*").remove();

  const margin = { top: 80, right: 150, bottom: 80, left: 80 };
  const width = 1200 - margin.left - margin.right;
  const height = 600 - margin.top - margin.bottom;

  const svg = container.append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scalePoint()
    .domain(months)
    .range([0, width]);

  const y = d3.scaleLinear()
    .domain([20, 70])
    .range([height, 0]);

  const color = d3.scaleOrdinal(d3.schemeTableau10);

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x));

  svg.append("g")
    .call(d3.axisLeft(y).ticks(10).tickFormat(d => d + "%"));

  const line = d3.line()
    .x(d => x(d.month))
    .y(d => y(d.value));

  let tooltip = d3.select("body").select(".tooltip-q8");
  if (tooltip.empty()) {
    tooltip = d3.select("body").append("div").attr("class","tooltip-q8")
      .style("position","absolute")
      .style("background","#000")
      .style("color","#fff")
      .style("padding","5px 8px")
      .style("border-radius","4px")
      .style("opacity",0);
  }

  q8.forEach((g, i) => {
    svg.append("path")
      .datum(g.values)
      .attr("fill","none")
      .attr("stroke", color(i))
      .attr("stroke-width",2)
      .attr("d", line);

    svg.selectAll(`.dot-${i}`)
      .data(g.values)
      .enter()
      .append("circle")
      .attr("class", `dot-${i}`)
      .attr("cx", d => x(d.month))
      .attr("cy", d => y(d.value))
      .attr("r", 4)
      .attr("fill", color(i))
      .on("mouseover", (event, d) => {
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`${g.label}<br>${d.month}: ${d.value.toFixed(1)}%`)
          .style("left",(event.pageX+10)+"px")
          .style("top",(event.pageY-28)+"px");
      })
      .on("mouseout", () => tooltip.transition().duration(200).style("opacity",0));
  });

  // Legend
  const legend = svg.append("g")
    .attr("transform", `translate(${width+20},0)`);

  q8.forEach((g,i) => {
    const row = legend.append("g").attr("transform", `translate(0,${i*25})`);
    row.append("rect").attr("width",18).attr("height",18).attr("fill",color(i));
    row.append("text").attr("x",24).attr("y",13).text(g.label).style("font-size","13px");
  });

  svg.append("text")
    .attr("x", width/2)
    .attr("y",-30)
    .attr("text-anchor","middle")
    .style("font-size","25px")
    .style("fill","teal")
    .style("font-weight", "bold")
    .text("Xác suất bán hàng theo Nhóm hàng theo Tháng");
}
//////////////////////---Q9-----------///////////////
function drawChartQ9(data) {
  const groupItems = {};    
  const totalOrdersByGroup = {}; 

  data.forEach(r => {
    if (!r.group || !r.item || !r.orderId) return;

    if (!groupItems[r.group]) groupItems[r.group] = {};
    if (!groupItems[r.group][r.item]) groupItems[r.group][r.item] = new Set();
    groupItems[r.group][r.item].add(r.orderId);

    if (!totalOrdersByGroup[r.group]) totalOrdersByGroup[r.group] = new Set();
    totalOrdersByGroup[r.group].add(r.orderId);
  });

  const chartsData = {};
  Object.entries(groupItems).forEach(([groupLabel, items]) => {
    const totalOrders = totalOrdersByGroup[groupLabel]?.size || 1;
    chartsData[groupLabel] = Object.entries(items).map(([itemLabel, orderSet]) => ({
      label: itemLabel,
      value: (orderSet.size / totalOrders) * 100
    })).sort((a,b) => b.value - a.value);
  });

  const groupIds = ["BOT","SET","THO","TMX","TTC"];

  // Tạo tooltip
  let tooltip = d3.select("body").select(".tooltip-q9");
  if(tooltip.empty()) {
    tooltip = d3.select("body").append("div")
      .attr("class","tooltip-q9")
      .style("position","absolute")
      .style("background","#fff")
      .style("padding","6px 10px")
      .style("border","1px solid #ccc")
      .style("border-radius","4px")
      .style("pointer-events","none")
      .style("opacity",0);
  }

  groupIds.forEach(groupId => {
    const groupLabel = Object.keys(chartsData).find(k => k.includes(groupId));
    if(!groupLabel) return; 

    const items = chartsData[groupLabel];
    if(!items || items.length === 0) return;

    const container = d3.select(`#chart${groupId}`);
    container.selectAll("*").remove();

    const margin = { top: 40, right: 50, bottom: 40, left: 180 }; 
    const width = 400; 
    const height = items.length * 40; 


    const svg = container.append("svg")
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const y = d3.scaleBand()
      .domain(items.map(d => d.label))
      .range([0, height])
      .padding(0.2);

    const xMax = d3.max(items, d => d.value) * 1.2; 
    const x = d3.scaleLinear().domain([0, xMax]).range([0, width]);

    // Bars
    svg.selectAll("rect")
      .data(items)
      .enter()
      .append("rect")
      .attr("y", d => y(d.label))
      .attr("x", 0)
      .attr("height", y.bandwidth())
      .attr("width", d => x(d.value))
      .attr("class", (d,i) => `q9-color-${i % 5}`)
      .on("mouseover", (event, d) => {
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`<strong>${d.label}</strong><br>Xác suất: ${d.value.toFixed(1).replace(".",",")}%`)
          .style("left",(event.pageX+10)+"px")
          .style("top",(event.pageY-28)+"px");
      })
      .on("mouseout", () => tooltip.transition().duration(200).style("opacity",0));

    // Nhãn giá trị
    svg.selectAll("text.bar-label")
      .data(items)
      .enter()
      .append("text")
      .attr("x", d => x(d.value) + 5)
      .attr("y", d => y(d.label) + y.bandwidth()/2 + 5)
      .text(d => d.value.toFixed(1).replace(".",",") + "%")
      .style("font-size","12px")
      .style("fill","#000");

    svg.append("g").call(d3.axisLeft(y));
    svg.append("g").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x).ticks(5).tickFormat(d => d + "%"));
  });
}
///////////////----------Q10-----------////////
function drawChartQ10(data) {
  const groupItemsMonth = {};
  const allOrdersByMonth = {};

  data.forEach(r => {
    if (!r.group || !r.item || !r.orderId || !r.date) return;

    const groupLabel = r.group;
    const itemLabel = r.item;
    const monthLabel = "T" + String(r.date.getMonth() + 1).padStart(2, "0");

    if (!groupItemsMonth[groupLabel]) groupItemsMonth[groupLabel] = {};
    if (!groupItemsMonth[groupLabel][itemLabel]) groupItemsMonth[groupLabel][itemLabel] = {};
    if (!groupItemsMonth[groupLabel][itemLabel][monthLabel])
      groupItemsMonth[groupLabel][itemLabel][monthLabel] = new Set();

    if (!allOrdersByMonth[groupLabel]) allOrdersByMonth[groupLabel] = {};
    if (!allOrdersByMonth[groupLabel][monthLabel]) allOrdersByMonth[groupLabel][monthLabel] = new Set();

    groupItemsMonth[groupLabel][itemLabel][monthLabel].add(r.orderId);
    allOrdersByMonth[groupLabel][monthLabel].add(r.orderId);
  });

  // Tạo dữ liệu cho line chart
  const chartsData = {};
  Object.entries(groupItemsMonth).forEach(([groupLabel, items]) => {
    chartsData[groupLabel] = [];
    Object.entries(items).forEach(([itemLabel, months]) => {
      const lineData = [];
      for (let m = 1; m <= 12; m++) {
        const monthLabel = "T" + String(m).padStart(2, "0");
        const totalOrders = allOrdersByMonth[groupLabel][monthLabel]?.size || 0;
        const value = totalOrders > 0 ? (months[monthLabel]?.size || 0) / totalOrders * 100 : 0;
        lineData.push({ month: monthLabel, value });
      }
      chartsData[groupLabel].push({ label: itemLabel, data: lineData });
    });
  });

  const groupIds = ["BOT","SET","THO","TMX","TTC"];

  // Tooltip
  let tooltip = d3.select("body").select(".tooltip-q10");
  if (tooltip.empty()) {
    tooltip = d3.select("body").append("div")
      .attr("class","tooltip-q10")
      .style("position","absolute")
      .style("background","#fff")
      .style("padding","6px 10px")
      .style("border","1px solid #ccc")
      .style("border-radius","4px")
      .style("pointer-events","none")
      .style("opacity",0);
  }

  // Y-axis config riêng từng nhóm
  const yAxisConfig = {
    BOT: { min: 80,max: 120, ticks: 5 },
    SET: { min: 5, max: 25, ticks: 5 },
    THO: { min: 10, max: 40, ticks: 5 },
    TMX: { min: 30, max: 50, ticks: 5 },
    TTC: { min: 30, max: 80, ticks: 5 }
  };

  groupIds.forEach(groupId => {
    const groupLabel = Object.keys(chartsData).find(k => k.includes(groupId));
    if(!groupLabel) return;

    const items = chartsData[groupLabel];
    if(!items || items.length === 0) return;

    const container = d3.select(`#chart${groupId}_Q10`);
    container.selectAll("*").remove();

    const margin = { top: 30, right: 70, bottom: 40, left: 50 }; 
    const width  = 500;  
    const height = 300;  

    const svg = container.append("svg")
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // X axis
    const x = d3.scaleBand()
      .domain(Array.from({length: 12}, (_, i) => "T" + String(i + 1).padStart(2,"0")))
      .range([0, width])
      .padding(0.1);
    svg.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x));

    // Y axis theo từng nhóm
    const yConfig = yAxisConfig[groupId] || { min: 0, max: d3.max(items.flatMap(d => d.data.map(v => v.value)))*1.2, ticks: 5 };
    const y = d3.scaleLinear().domain([yConfig.min, yConfig.max]).range([height, 0]);
    svg.append("g").call(d3.axisLeft(y).ticks(yConfig.ticks).tickFormat(d => d + "%"));

    // Lines + Dots
    items.forEach((item, i) => {
      const line = d3.line()
        .x(d => x(d.month) + x.bandwidth()/2)
        .y(d => y(d.value));

      const color = getComputedStyle(document.documentElement)
        .getPropertyValue(`--q10-color-${i}`).trim() || "steelblue";

      svg.append("path")
        .datum(item.data)
        .attr("fill","none")
        .attr("stroke", color)
        .attr("stroke-width", 2)
        .attr("d", line);

      svg.selectAll(`.dot-${i}`)
        .data(item.data)
        .enter()
        .append("circle")
        .attr("class", `dot-${i}`)
        .attr("cx", d => x(d.month) + x.bandwidth()/2)
        .attr("cy", d => y(d.value))
        .attr("r", 4)
        .attr("fill", color)
        .on("mouseover", (event,d) => {
          tooltip.transition().duration(200).style("opacity",1);
          tooltip.html(`<strong>${item.label}</strong><br>${d.month}: ${d.value.toFixed(1).replace(".",",")}%`)
            .style("left",(event.pageX+10)+"px")
            .style("top",(event.pageY-28)+"px");
        })
        .on("mouseout", () => tooltip.transition().duration(200).style("opacity",0));
    });
  });
}

// ================= Common renderer =================
function renderBarChart(container, chartData, keyField, title) {
  const width = 1200, height = 800;
  const margin = { top: 80, right: 150, bottom: 120, left: 300 };

  d3.select(container).selectAll("*").remove();

  const svg = d3.select(container)
    .append("svg")
    .attr("width", width)
    .attr("height", height);

  const y = d3.scaleBand()
    .domain(chartData.map(d => d[keyField]))
    .range([margin.top, height - margin.bottom])
    .padding(0.2);

  const x = d3.scaleLinear()
    .domain([0, d3.max(chartData, d => d.amount)]).nice()
    .range([margin.left, width - margin.right]);
  
  const tooltip = d3.select("body").append("div")
  .attr("class", "tooltip")
  .style("position", "absolute")
  .style("background", "#fff")
  .style("padding", "6px 10px")
  .style("border", "1px solid #ccc")
  .style("border-radius", "4px")
  .style("pointer-events", "none")
  .style("opacity", 0);

  svg.selectAll("rect")
    .data(chartData)
    .enter()
    .append("rect")
    .attr("y", d => y(d[keyField]))
    .attr("x", x(0))
    .attr("height", y.bandwidth())
    .attr("width", d => x(d.amount) - x(0))
    .attr("class", (d, i) => `group-color-${i % 5}`)
    .on("mouseover", (event, d) => {
      tooltip.transition().duration(200).style("opacity", 1);
      tooltip.html(
  `<strong>${keyField === "item" ? "Mặt hàng" : "Nhóm hàng"}:</strong> ${d[keyField]}<br>
   <strong>Doanh số bán:</strong> ${d.amount.toLocaleString("vi-VN")}`
)
      .style("left", (event.pageX + 10) + "px")
      .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", () => tooltip.transition().duration(200).style("opacity", 0))
    .each(function(d, i) {
      svg.append("text")
        .attr("x", x(d.amount) + 5)
        .attr("y", y(d[keyField]) + y.bandwidth() / 2 + 5)
        .text(formatMoney(d.amount))
        .style("font-size", "15px")
        .style("fill", "black");
    });

  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(5))
    .selectAll("text")
    .style("text-anchor", "middle");

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  svg.append("text")
    .attr("x", width / 2)
    .attr("y", margin.top / 2)
    .attr("text-anchor", "middle")
    .style("font-size", "24px")
    .style("fill", "teal")
    .text(title);
}

loadQ1();

// ================= Q11 =================
async function loadQ11() {
  try {
    const res = await fetch("/api/data/"); 
    if (!res.ok) throw new Error("Không fetch được dữ liệu");
    const rows = await res.json();

    const parseDateTime = d3.timeParse("%Y-%m-%d %H:%M:%S");

    const data = rows.map(r => ({
      customerId: r["Mã khách hàng"],
      orderId: r["Mã đơn hàng"],
      amount: parseMoney(r["Thành tiền"]),
      quantity: r["SL"] ? +r["SL"] : 0,
      date: r["Thời gian tạo đơn"] ? parseDateTime(r["Thời gian tạo đơn"]) : null
    }));

    drawChartQ11(data);

  } catch (err) {
    console.error("Lỗi load Q11:", err);
  }
}

// ================= Vẽ chart =================
function drawChartQ11(data) {
  const ordersByKH = {};
  data.forEach(r => {
    const cid = r.customerId;
    const oid = r.orderId;
    if (!cid || !oid) return;
    if (!ordersByKH[cid]) ordersByKH[cid] = new Set();
    ordersByKH[cid].add(oid);
  });

  const freq = {};
  Object.values(ordersByKH).forEach(orderSet => {
    const luot = orderSet.size;
    freq[luot] = (freq[luot] || 0) + 1;
  });

  const chartData = Object.entries(freq)
    .map(([luot, count]) => ({ luot: +luot, count }))
    .sort((a, b) => a.luot - b.luot);

  const container = d3.select("#chartQ11");
  container.selectAll("*").remove();

  const width = 1200, height = 600;
  const margin = { top: 80, right: 50, bottom: 50, left: 120 };

  const svg = container.append("svg")
    .attr("width", width)
    .attr("height", height);

  const y = d3.scaleLinear()
    .domain([0, d3.max(chartData, d => d.count)]).nice()
    .range([height - margin.bottom, margin.top]);

  const x = d3.scaleBand()
    .domain(chartData.map(d => d.luot))
    .range([margin.left, width - margin.right])
    .padding(0.2);

  svg.selectAll("rect")
    .data(chartData)
    .enter()
    .append("rect")
    .attr("x", d => x(d.luot))
    .attr("y", d => y(d.count))
    .attr("width", x.bandwidth())
    .attr("height", d => y(0) - y(d.count))
    .attr("fill", "#20B2AA");

  // Tooltip
  let tooltip = d3.select("body").select(".tooltip-q6");
  if (tooltip.empty()) {
    tooltip = d3.select("body").append("div")
      .attr("class", "tooltip tooltip-q6")
      .style("position", "absolute")
      .style("background", "rgba(0,0,0,0.75)")
      .style("color", "#fff")
      .style("padding", "6px 10px")
      .style("border-radius", "4px")
      .style("pointer-events", "none")
      .style("opacity", 0);
  }

  svg.selectAll("rect")
    .on("mouseover", (event, d) => {
      tooltip.transition().duration(200).style("opacity", 1);
      tooltip.html(`<strong>Số lượt mua:</strong> ${d.luot}<br><strong>Số KH:</strong> ${d.count}`)
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", () => tooltip.transition().duration(200).style("opacity", 0));

  // Trục
  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).tickFormat(d => d));

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  svg.append("text")
    .attr("x", width / 2)
    .attr("y", margin.top / 2)
    .attr("text-anchor", "middle")
    .style("font-size", "25px")
    .style("fill", "teal")
    .style("font-weight", "bold")
    .text("Phân phối lượt mua hàng của Khách hàng");
}

loadQ11();
// ================= Q12 =================
async function loadDataQ12() {
  try {
    const res = await fetch("/api/data/");
    if (!res.ok) throw new Error("Không fetch được dữ liệu");
    const rows = await res.json();

    rows.forEach(d => d["Thành tiền"] = +d["Thành tiền"]);

    const chiTraTheoKH = d3.rollup(
      rows,
      v => d3.sum(v, d => d["Thành tiền"]),
      d => d["Mã khách hàng"]
    );

    const bins = new Map();
    chiTraTheoKH.forEach((tongChiTra) => {
      const lower = Math.floor(tongChiTra / 50000) * 50000;
      const upper = lower + 50000;
      const key = `${lower}-${upper}`;
      if (!bins.has(key)) bins.set(key, 0);
      bins.set(key, bins.get(key) + 1);
    });

    const chartData = Array.from(bins, ([range, count]) => ({
      range, count,
      lower: +range.split("-")[0],
      upper: +range.split("-")[1]
    })).sort((a, b) => a.lower - b.lower);

    drawChartQ12(chartData);

  } catch (err) {
    console.error("Lỗi load Q12:", err);
  }
}

function drawChartQ12(chartData) {
  const container = d3.select("#chartQ12");
  container.selectAll("*").remove();

  const margin = { top: 80, right: 50, bottom: 50, left: 120 };
  const width = 1200, height = 700;

  const svg = container.append("svg")
    .attr("width", width)
    .attr("height", height);

  const y = d3.scaleLinear()
    .domain([0, d3.max(chartData, d => d.count)]).nice()
    .range([height - margin.bottom, margin.top]);

  const x = d3.scaleBand()
    .domain(chartData.map(d => d.range))
    .range([margin.left, width - margin.right])
    .padding(0.1);

  // Tooltip
  let tooltip = d3.select("body").select(".tooltip-q12");
  if (tooltip.empty()) {
    tooltip = d3.select("body").append("div")
      .attr("class", "tooltip tooltip-q6")
      .style("position", "absolute")
      .style("background", "rgba(0,0,0,0.75)")
      .style("color", "#fff")
      .style("padding", "6px 10px")
      .style("border-radius", "4px")
      .style("pointer-events", "none")
      .style("opacity", 0);
  }
  // Vẽ thanh
  svg.selectAll("rect")
    .data(chartData)
    .enter()
    .append("rect")
    .attr("x", d => x(d.range))
    .attr("y", d => y(d.count))
    .attr("width", x.bandwidth())
    .attr("height", d => y(0) - y(d.count))
    .attr("fill", "#20B2AA")
    .on("mouseover", (event, d) => {
      tooltip.transition().duration(200).style("opacity", 1);
      tooltip.html(
        `Từ ${d.lower.toLocaleString()} đến ${d.upper.toLocaleString()}<br>` +
        `Số lượng KH: ${d.count}`
      )
      .style("left", (event.pageX + 10) + "px")
      .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", () => tooltip.transition().duration(200).style("opacity", 0));

  const xAxis = svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x));

  xAxis.selectAll("text").remove();

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));


  svg.append("text")
    .attr("x", width / 2)
    .attr("y", margin.top / 2)
    .attr("text-anchor", "middle")
    .style("font-size", "25px")
    .style("fill", "teal")
    .style("font-weight", "bold")
    .text("Phân phối mức chi trả của Khách hàng");
}

loadDataQ12();

