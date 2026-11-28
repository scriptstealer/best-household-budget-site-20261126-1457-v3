// Payday Planner — the debt payoff timeline, drawn as inline SVG.
//
// One line shows the total debt shrinking month by month with the extra
// payment; a fainter line shows the same plan with no extra payment, so
// the household can see what the extra dollars buy. No library, no
// network: the chart is a string of SVG built from the numbers.

function niceCeiling(value) {
  const steps = [1000, 2500, 5000, 10000, 20000];
  for (const step of steps) {
    if (value <= step) return step;
  }
  return Math.ceil(value / 5000) * 5000;
}

export function payoffChart(timeline, timelinePlain) {
  const width = 640;
  const height = 260;
  const padLeft = 56;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const peak = Math.max(timeline[0], timelinePlain[0], 1);
  const top = niceCeiling(peak);
  const months = timeline.length - 1;

  const x = (i) => padLeft + (plotW * i) / Math.max(1, months);
  const y = (v) => padTop + plotH - (plotH * v) / top;

  function line(points) {
    return points
      .map((v, i) => (i === 0 ? "M" : "L") + x(i).toFixed(1) + " " + y(v).toFixed(1))
      .join(" ");
  }

  const gridRows = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const value = top * f;
    const gy = y(value);
    return (
      `<line x1="${padLeft}" y1="${gy}" x2="${width - padRight}" y2="${gy}" stroke="#e3d9c2" stroke-width="1"/>` +
      `<text x="${padLeft - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#6b6353">$${Math.round(value).toLocaleString("en-US")}</text>`
    );
  }).join("");

  const monthMarks = [0, Math.round(months / 2), months].map((i) => {
    const label = i === 0 ? "Now" : i + " mo";
    return `<text x="${x(i)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#6b6353">${label}</text>`;
  }).join("");

  const area = line(timeline) + ` L${x(months).toFixed(1)} ${y(0).toFixed(1)} L${x(0).toFixed(1)} ${y(0).toFixed(1)} Z`;

  return (
    `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Debt shrinking over ${months} months" class="chart-svg">` +
    gridRows +
    monthMarks +
    `<path d="${area}" fill="#2c6e49" fill-opacity="0.12"/>` +
    `<path d="${line(timelinePlain)}" fill="none" stroke="#a89a7d" stroke-width="2" stroke-dasharray="5 4"/>` +
    `<path d="${line(timeline)}" fill="none" stroke="#1e5631" stroke-width="3" stroke-linejoin="round"/>` +
    `<circle cx="${x(0)}" cy="${y(timeline[0])}" r="4" fill="#1e5631"/>` +
    `<circle cx="${x(months)}" cy="${y(timeline[months])}" r="4" fill="#1e5631"/>` +
    `<text x="${x(months) - 4}" y="${y(0) - 8}" text-anchor="end" font-size="12" fill="#1e5631" font-weight="bold">$0 — debt-free</text>` +
    `</svg>`
  );
}
