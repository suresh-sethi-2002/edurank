const target = process.argv[2] || "http://localhost:3000/api/health";
const startedAt = performance.now();

try {
  const response = await fetch(target, { cache: "no-store" });
  const body = await response.text();
  const latencyMs = Math.round(performance.now() - startedAt);

  if (!response.ok) {
    console.error(`DOWN ${response.status} ${latencyMs}ms ${body}`);
    process.exit(1);
  }

  console.log(`UP ${response.status} ${latencyMs}ms ${body}`);
} catch (error) {
  console.error(`DOWN ${(error instanceof Error && error.message) || "request failed"}`);
  process.exit(1);
}
