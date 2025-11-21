// frontend/app.js

const API_URL = "http://localhost:4000/api/chain";

const svg = d3.select("#graph");
const width = document.getElementById("graph").clientWidth;
const height = 360;

svg.attr("viewBox", `0 0 ${width} ${height}`);

let currentData = null;
let currentFilter = "all";

const detailsEl = document.getElementById("details");
const statusEl = document.getElementById("statusText");
const hostInput = document.getElementById("hostInput");

// Fetch chain
document.getElementById("fetchBtn").addEventListener("click", async () => {
  const host = hostInput.value.trim() || "github.com";
  try {
    const res = await fetch(`${API_URL}?host=${encodeURIComponent(host)}`);
    const json = await res.json();
    currentData = json.chain;
    statusEl.textContent = `Loaded chain for ${json.host}`;
    render();
  } catch (err) {
    console.error(err);
    statusEl.textContent = "Error fetching chain";
  }
});

// Simulate renewal: extend leaf cert by 365 days
document.getElementById("simulateBtn").addEventListener("click", () => {
  if (!currentData) return;
  const leaf = currentData.find((c) => c.type === "leaf");
  if (!leaf) return;

  const now = new Date();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const newNotAfter = new Date(now.getTime() + 365 * oneDayMs);

  leaf.notAfter = newNotAfter.toUTCString();
  leaf.daysRemaining = Math.round((newNotAfter - now) / oneDayMs);
  leaf.expired = false;
  leaf.expiringSoon = false;
  leaf.valid = true;

  statusEl.textContent = "Renewal simulated (leaf extended by 1 year).";
  render();
});

// Filter buttons
document.querySelectorAll(".filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".filter")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.getAttribute("data-filter");
    render();
  });
});

function filteredData() {
  if (!currentData) return { nodes: [], links: [] };

  let nodes = [...currentData];

  if (currentFilter === "leaf") {
    nodes = nodes.filter((n) => n.type === "leaf");
  } else if (currentFilter === "intermediate") {
    nodes = nodes.filter((n) => n.type === "intermediate");
  } else if (currentFilter === "root") {
    nodes = nodes.filter((n) => n.type === "root");
  } else if (currentFilter === "expiringSoon") {
    nodes = nodes.filter((n) => n.expiringSoon);
  } else if (currentFilter === "expired") {
    nodes = nodes.filter((n) => n.expired);
  }

  const nodeIds = new Set(nodes.map((n) => n.id));
  const links = currentData
    .filter((n) => n.parentId && nodeIds.has(n.id) && nodeIds.has(n.parentId))
    .map((n) => ({
      source: n.parentId,
      target: n.id
    }));

  return { nodes, links };
}

function render() {
  const { nodes, links } = filteredData();

  svg.selectAll("*").remove();
  if (!nodes.length) {
    statusEl.textContent = "No data to display (try Fetch Chain).";
    detailsEl.textContent = "";
    return;
  }

  // Create a simple left-to-right tree layout based on type/depth
  const depthMap = { root: 0, intermediate: 1, leaf: 2 };
  const depthCount = { 0: 0, 1: 0, 2: 0 };

  nodes.forEach((n) => {
    const depth = depthMap[n.type] ?? 0;
    depthCount[depth] += 1;
  });

  const columnX = {
    0: width * 0.15,
    1: width * 0.5,
    2: width * 0.85
  };

  const columnHeights = { 0: 0, 1: 0, 2: 0 };
  for (const d of [0, 1, 2]) {
    const count = depthCount[d] || 1;
    columnHeights[d] = height / (count + 1);
  }

  const positionedNodes = nodes.map((n) => {
    const depth = depthMap[n.type] ?? 0;
    const indexSoFar =
      nodes
        .filter((m) => (depthMap[m.type] ?? 0) === depth)
        .findIndex((m) => m.id === n.id) + 1;
    const x = columnX[depth];
    const y = columnHeights[depth] * indexSoFar;
    return { ...n, x, y };
  });

  const nodeById = new Map(positionedNodes.map((n) => [n.id, n]));

  // Links
  svg
    .selectAll(".link")
    .data(links)
    .enter()
    .append("line")
    .attr("class", "link")
    .attr("x1", (d) => nodeById.get(d.source).x)
    .attr("y1", (d) => nodeById.get(d.source).y)
    .attr("x2", (d) => nodeById.get(d.target).x)
    .attr("y2", (d) => nodeById.get(d.target).y);

  // Nodes
  const g = svg
    .selectAll(".node")
    .data(positionedNodes)
    .enter()
    .append("g")
    .attr("class", "node")
    .attr("transform", (d) => `translate(${d.x},${d.y})`)
    .style("cursor", "pointer")
    .on("click", (event, d) => {
      detailsEl.textContent = JSON.stringify(d, null, 2);
    });

  g.append("circle")
    .attr("r", 10)
    .attr("fill", (d) => {
      if (d.expired) return "#dc2626"; // red
      if (d.expiringSoon) return "#f97316"; // orange
      if (d.type === "root") return "#22c55e"; // green
      if (d.type === "intermediate") return "#38bdf8"; // blue
      if (d.type === "leaf") return "#a855f7"; // purple
      return "#e5e7eb";
    });

  g.append("text")
    .attr("x", 14)
    .attr("y", 4)
    .text((d) => d.label.slice(0, 40) + (d.label.length > 40 ? "…" : ""));
}

// Auto-load example on first load
document.getElementById("fetchBtn").click();
