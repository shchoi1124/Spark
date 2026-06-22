import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

// Ensure /public directory exists
const publicDir = path.join(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Generate scattered particle dots for background depth
let particleElements = '';
const colors = ['#9B5DE5', '#F15BB5', '#00F5D4', '#ffffff'];
for (let i = 0; i < 45; i++) {
  const cx = Math.floor(Math.random() * 1200);
  const cy = Math.floor(Math.random() * 630);
  const r = Math.floor(Math.random() * 5) + 2;
  const color = colors[Math.floor(Math.random() * colors.length)];
  const opacity = (Math.random() * 0.4 + 0.1).toFixed(2);
  particleElements += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" opacity="${opacity}" />\n`;
}

const svgString = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Background Gradient fallback (though solid is requested, we can add radial depth) -->
    <radialGradient id="bgGrad" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="#120230" />
      <stop offset="100%" stop-color="#08001A" />
    </radialGradient>

    <!-- SPARK Violet/Pink Gradient -->
    <linearGradient id="primaryGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9B5DE5" />
      <stop offset="100%" stop-color="#F15BB5" />
    </linearGradient>

    <!-- Cyan Highlight Gradient -->
    <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#00F5D4" />
      <stop offset="100%" stop-color="#9B5DE5" />
    </linearGradient>

    <!-- Font Family definitions and styles -->
    <style>
      .spark-title {
        font-family: 'Space Grotesk', 'Outfit', 'Inter', 'Segoe UI', sans-serif;
        font-size: 110px;
        font-weight: 900;
        letter-spacing: 2px;
      }
      .host-subtitle {
        font-family: 'Space Grotesk', 'Outfit', 'Inter', 'Segoe UI', sans-serif;
        font-size: 40px;
        font-weight: 700;
        letter-spacing: 12px;
      }
      .tagline-text {
        font-family: 'Inter', 'Segoe UI', sans-serif;
        font-size: 28px;
        font-weight: 500;
        fill: #FFFFFF;
        opacity: 0.9;
        letter-spacing: 0.5px;
      }
      .tagline-emoji {
        font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
        font-size: 32px;
      }
    </style>
  </defs>

  <!-- Solid Dark Background -->
  <rect width="1200" height="630" fill="url(#bgGrad)" />

  <!-- Particle Dots -->
  ${particleElements}

  <!-- Glowing background blobs for ambient aesthetic -->
  <circle cx="200" cy="150" r="280" fill="#9B5DE5" opacity="0.12" filter="blur(80px)" />
  <circle cx="1000" cy="450" r="320" fill="#F15BB5" opacity="0.12" filter="blur(90px)" />

  <!-- Center Branding Container -->
  <g transform="translate(600, 290)">
    <!-- Main Branding "⚡ SPARK" -->
    <text class="spark-title" text-anchor="middle" y="0" fill="url(#primaryGrad)">⚡ SPARK</text>
    
    <!-- Subtitle "AI PARTY HOST" -->
    <text class="host-subtitle" text-anchor="middle" y="70" fill="#00F5D4">AI PARTY HOST</text>
    
    <!-- Boundary horizontal neon line -->
    <line x1="-200" y1="120" x2="200" y2="120" stroke="url(#cyanGrad)" stroke-width="2" opacity="0.6" />
    
    <!-- Tagline "The AI knows what you're afraid of. 😈" -->
    <text class="tagline-text" text-anchor="middle" y="170">
      The AI knows what you're afraid of. <tspan class="tagline-emoji" y="171">😈</tspan>
    </text>
  </g>
</svg>
`;

const outputPath = path.join(publicDir, 'og-image.png');

sharp(Buffer.from(svgString))
  .png()
  .toFile(outputPath)
  .then((info) => {
    console.log(`✅ Success: Generated og-image.png at ${outputPath}`, info);
  })
  .catch((err) => {
    console.error('❌ Failed to generate og-image.png:', err);
    process.exit(1);
  });
