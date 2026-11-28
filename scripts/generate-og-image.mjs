import sharp from 'sharp';

const svg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="50%" stop-color="#1e293b" />
      <stop offset="100%" stop-color="#0f172a" />
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f97316" />
      <stop offset="100%" stop-color="#fb923c" />
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)" />
  <circle cx="1050" cy="150" r="260" fill="#f97316" opacity="0.08" />
  <circle cx="150" cy="520" r="200" fill="#38bdf8" opacity="0.06" />
  
  <rect x="100" y="90" width="220" height="40" rx="20" fill="#f97316" opacity="0.2" />
  <text x="210" y="116" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700" fill="#fb923c" text-anchor="middle">ODISHA EDUCATION PORTAL</text>
  
  <text x="100" y="220" font-family="system-ui, -apple-system, sans-serif" font-size="64" font-weight="800" fill="#ffffff">EduRank Odisha</text>
  
  <text x="100" y="300" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="600" fill="url(#accent)">Top Colleges, Rankings, Cutoffs &amp; Tools</text>
  
  <text x="100" y="370" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="400" fill="#94a3b8">Compare top colleges, fees, placement statistics, and use free student calculators.</text>
  
  <line x1="100" y1="450" x2="1100" y2="450" stroke="#334155" stroke-width="2" />
  
  <text x="100" y="520" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="600" fill="#f8fafc">100+ College Profiles</text>
  <circle cx="360" cy="513" r="4" fill="#64748b" />
  <text x="390" y="520" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="600" fill="#f8fafc">Verified Placements</text>
  <circle cx="630" cy="513" r="4" fill="#64748b" />
  <text x="660" y="520" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="600" fill="#f8fafc">Smart Academic Tools</text>
  
  <text x="1100" y="520" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="#f97316" text-anchor="end">edurankodisha.in</text>
</svg>
`;

async function run() {
  await sharp(Buffer.from(svg))
    .png()
    .toFile('public/og-image.png');
  console.log('Generated public/og-image.png successfully');
}

run();
