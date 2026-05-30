const target = process.argv[2] || "http://localhost:3000/";
const total = Number(process.argv[3] || 200);
const concurrency = Number(process.argv[4] || 20);

const timings = [];
let completed = 0;
let failed = 0;
let launched = 0;

async function hit() {
  const startedAt = performance.now();
  try {
    const response = await fetch(target, { redirect: "manual" });
    if (response.status >= 500) failed += 1;
  } catch {
    failed += 1;
  } finally {
    timings.push(performance.now() - startedAt);
    completed += 1;
  }
}

async function worker() {
  while (launched < total) {
    launched += 1;
    await hit();
  }
}

await Promise.all(Array.from({ length: concurrency }, worker));

timings.sort((a, b) => a - b);
const avg = timings.reduce((sum, value) => sum + value, 0) / timings.length;
const percentile = (p) => timings[Math.min(timings.length - 1, Math.floor((p / 100) * timings.length))] || 0;

console.log(JSON.stringify({
  target,
  total,
  concurrency,
  failed,
  avgMs: Math.round(avg),
  p50Ms: Math.round(percentile(50)),
  p95Ms: Math.round(percentile(95)),
  p99Ms: Math.round(percentile(99))
}, null, 2));
