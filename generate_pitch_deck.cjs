const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>KisanVani - Pitch Deck</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');

    @page {
      size: A4 landscape;
      margin: 0;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background: #EAE6DF;
      color: #1A1A1A;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .slide {
      width: 297mm;
      height: 210mm;
      padding: 22mm 24mm;
      page-break-after: always;
      position: relative;
      background: #FFFDF7;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      border-bottom: 2px solid #D1C7B7;
    }

    /* Top Accent Bar */
    .slide::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 7mm;
      background: linear-gradient(90deg, #1B5E20 0%, #2E7D32 60%, #FF8F00 100%);
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 6mm;
      border-bottom: 2px solid #E6DEC8;
      padding-bottom: 4mm;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .brand-badge {
      background: #1B5E20;
      color: #FFFFFF;
      padding: 6px 14px;
      border-radius: 8px;
      font-size: 13pt;
      font-weight: 900;
      letter-spacing: -0.3px;
    }

    .slide-category {
      font-size: 10.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #615843;
    }

    .slide-number {
      font-size: 12pt;
      font-weight: 800;
      color: #8C826F;
    }

    .slide-title {
      font-size: 24pt;
      font-weight: 900;
      color: #123814;
      line-height: 1.15;
      margin-bottom: 2mm;
      letter-spacing: -0.5px;
    }

    .slide-subtitle {
      font-size: 12.5pt;
      font-weight: 600;
      color: #524B3B;
      margin-bottom: 6mm;
    }

    .content-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7mm;
      flex: 1;
    }

    .card {
      background: #FFFFFF;
      border: 1.8px solid #DED4C1;
      border-radius: 14px;
      padding: 6mm 7mm;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 12px rgba(0,0,0,0.03);
    }

    .card-accent {
      border-top: 4px solid #1B5E20;
    }

    .card-amber {
      border-top: 4px solid #E65100;
    }

    .card-blue {
      border-top: 4px solid #0277BD;
    }

    .card-title {
      font-size: 13.5pt;
      font-weight: 800;
      color: #123814;
      margin-bottom: 3.5mm;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .card-title-amber {
      color: #B23C00;
    }

    .card-title-blue {
      color: #01579B;
    }

    ul.point-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 3.5mm;
    }

    ul.point-list li {
      font-size: 10.5pt;
      line-height: 1.45;
      color: #2D281E;
      position: relative;
      padding-left: 20px;
    }

    ul.point-list li::before {
      content: "•";
      position: absolute;
      left: 4px;
      color: #1B5E20;
      font-size: 18pt;
      line-height: 14pt;
    }

    ul.point-list li strong {
      color: #121212;
      font-weight: 750;
    }

    .stat-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4mm;
      margin-top: 4mm;
    }

    .stat-box {
      background: #F4EFE6;
      border: 1.5px solid #D8CDBA;
      border-radius: 10px;
      padding: 3.5mm;
      text-align: center;
    }

    .stat-number {
      font-size: 18pt;
      font-weight: 900;
      color: #1B5E20;
      display: block;
      line-height: 1;
      margin-bottom: 1.5mm;
    }

    .stat-label {
      font-size: 8.5pt;
      font-weight: 700;
      color: #5A5240;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1.5px solid #E6DEC8;
      padding-top: 3.5mm;
      font-size: 9.5pt;
      font-weight: 600;
      color: #7A705B;
    }

    /* Cover Slide Specific Styling */
    .cover-slide {
      background: radial-gradient(circle at top right, #F7F2E4 0%, #FFFDF7 70%);
      justify-content: center;
      align-items: center;
      text-align: center;
      padding: 25mm;
    }

    .cover-badge {
      display: inline-block;
      background: #E8F5E9;
      color: #1B5E20;
      border: 1.5px solid #A5D6A7;
      padding: 5px 16px;
      border-radius: 20px;
      font-size: 11pt;
      font-weight: 800;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      margin-bottom: 5mm;
    }

    .cover-title {
      font-size: 44pt;
      font-weight: 900;
      color: #1B5E20;
      letter-spacing: -1px;
      line-height: 1.1;
      margin-bottom: 3mm;
    }

    .cover-vernacular {
      font-size: 18pt;
      font-weight: 700;
      color: #8C6D1F;
      margin-bottom: 6mm;
    }

    .cover-tagline {
      font-size: 16pt;
      font-weight: 600;
      color: #332D21;
      max-width: 220mm;
      line-height: 1.4;
      margin: 0 auto 10mm;
    }

    .cover-meta {
      display: flex;
      gap: 10mm;
      justify-content: center;
      font-size: 11pt;
      font-weight: 700;
      color: #5C523E;
      border-top: 2px solid #E3D9C3;
      padding-top: 6mm;
    }
  </style>
</head>
<body>

  <!-- ==================== SLIDE 1: COVER ==================== -->
  <section class="slide cover-slide">
    <div>
      <div class="cover-badge">AgriTech &bull; Multilingual Voice AI &bull; Smart Agriculture</div>
      <h1 class="cover-title">KisanVani</h1>
      <div class="cover-vernacular">किसानवाणी &bull; ಕಿಸಾನ್‌ವಾಣಿ &bull; కిసాన్‌వాణి</div>
      <p class="cover-tagline">
        A voice-first, sunlight-readable agricultural intelligence assistant empowering rural Indian farmers with real-time APMC mandi prices and hyper-local weather spray advisories.
      </p>
      <div class="cover-meta">
        <div><strong>Mission:</strong> Zero-typing price discovery for smallholder farmers</div>
        <div><strong>Technology:</strong> Browser-Native Voice AI (Zero API Cost)</div>
        <div><strong>Status:</strong> Live on Web, PWA &amp; Standalone Android APK</div>
      </div>
    </div>
  </section>

  <!-- ==================== SLIDE 2: PROBLEM & SOLUTION ==================== -->
  <section class="slide">
    <div>
      <div class="header">
        <div class="header-left">
          <div class="brand-badge">KisanVani</div>
          <div class="slide-category">Section 1: Problem &amp; Solution</div>
        </div>
        <div class="slide-number">01 / 04</div>
      </div>
      <h2 class="slide-title">Who Has the Problem &amp; How KisanVani Solves It</h2>
      <p class="slide-subtitle">Eliminating digital illiteracy barriers and middlemen price exploitation in rural agriculture.</p>

      <div class="content-grid">
        <!-- Problem Card -->
        <div class="card card-amber">
          <div class="card-title card-title-amber">⚠️ The Critical Problem</div>
          <ul class="point-list">
            <li><strong>Severe Price Asymmetry at Mandis:</strong> 140+ million smallholder farmers sell perishable crops (tomatoes, onions, chillies) without knowing the day's auction rate, losing 15%–30% of fair value to commission agents.</li>
            <li><strong>Digital Illiteracy &amp; Complex Portals:</strong> Existing government portals (eNAM, Agmarknet) require typing English keywords and navigating multi-tier drop-down menus, which fails for semi-literate farmers working in muddy fields.</li>
            <li><strong>Outdoor Glare &amp; Sunlight Friction:</strong> Standard phone interfaces become unreadable under bright noon sunlight, causing farmer abandonment.</li>
            <li><strong>Catastrophic Spray Losses:</strong> Farmers routinely apply costly chemical pesticides (₹3,000–₹8,000 per spray) immediately before rainfall, washing chemicals into groundwater and wasting season profits.</li>
          </ul>
        </div>

        <!-- Solution Card -->
        <div class="card card-accent">
          <div class="card-title">🌱 The KisanVani Solution</div>
          <ul class="point-list">
            <li><strong>Single-Tap Voice Discovery:</strong> Farmers tap one 160px green mic button and speak naturally in their native language or dialect (Hindi, Kannada, Telugu, or English). Zero typing required.</li>
            <li><strong>Specific-Crop Price Intelligence:</strong> Isolates the exact crop asked (e.g. <em>"Today's tomato rate?"</em>) and responds with the modal price, auction range (min–max), and yesterday's difference (+₹/-₹).</li>
            <li><strong>Preventative Spray Advisories:</strong> Correlates 3-day precipitation forecasts with automated spray alerts (bold red crossed-out sprayer icon + spoken audio warning) to prevent chemical wash-off.</li>
            <li><strong>Sunlight-Engineered UI:</strong> High-contrast warm cream background, bold oversized typography, and intuitive visual cards readable under harsh outdoor sunlight.</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="footer">
      <span>Section 1: Problem &amp; Solution</span>
      <span>Live Target: https://kisanvani-xi.vercel.app</span>
    </div>
  </section>

  <!-- ==================== SLIDE 3: TARGET AUDIENCE & MARKET SIZE ==================== -->
  <section class="slide">
    <div>
      <div class="header">
        <div class="header-left">
          <div class="brand-badge">KisanVani</div>
          <div class="slide-category">Section 2: Market &amp; Users</div>
        </div>
        <div class="slide-number">02 / 04</div>
      </div>
      <h2 class="slide-title">Who It Is For &amp; How Many Users There Are</h2>
      <p class="slide-subtitle">Targeting India's vast rural farming population with addressable smartphone penetration.</p>

      <div class="content-grid">
        <!-- Target Profiles -->
        <div class="card card-accent">
          <div class="card-title">👥 Primary User Profiles</div>
          <ul class="point-list">
            <li><strong>Small &amp; Marginal Farmers (&lt;2 Hectares):</strong> Cultivating high-turnover horticulture crops (Tomato, Onion, Chilli, Potato) where market prices fluctuate by 20% to 50% within a single week.</li>
            <li><strong>Low-Literacy &amp; Vernacular Speakers:</strong> Rural producers in Karnataka (Kannada), Andhra Pradesh / Telangana (Telugu), and North/Central India (Hindi) who cannot navigate keyboard-based apps.</li>
            <li><strong>Farmer Producer Organizations (FPOs):</strong> Collective aggregation bodies coordinating aggregate truck dispatches to the highest-paying regional APMC mandi yard.</li>
            <li><strong>Agri-Input Retailers &amp; Village Scouts:</strong> Local fertilizer/seed dealers advising farmers on daily market conditions and optimal pesticide spraying windows.</li>
          </ul>
        </div>

        <!-- Market Sizing -->
        <div class="card card-blue">
          <div class="card-title card-title-blue">📊 Market Size &amp; Addressable Opportunity</div>
          <ul class="point-list">
            <li><strong>Total Addressable Market (TAM):</strong> <strong>146.4 Million</strong> operational farm holdings across India (Ministry of Agriculture &amp; Farmers Welfare Census).</li>
            <li><strong>Serviceable Addressable Market (SAM):</strong> <strong>92 Million</strong> rural smartphone owners with active 4G/5G mobile connectivity in the top agricultural states.</li>
            <li><strong>Serviceable Obtainable Market (SOM):</strong> <strong>500,000 Farmers</strong> across 10 initial high-volume APMC mandi corridors (Ballari, Kolar, Bengaluru, Hubballi, Belagavi, Nashik, Pune, Indore).</li>
          </ul>

          <div class="stat-row">
            <div class="stat-box">
              <span class="stat-number">146M</span>
              <span class="stat-label">Total Indian Farm Holdings</span>
            </div>
            <div class="stat-box">
              <span class="stat-number">92M+</span>
              <span class="stat-label">Rural Smartphone Users</span>
            </div>
            <div class="stat-box">
              <span class="stat-number">500K</span>
              <span class="stat-label">Phase 1 Target Corridors</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="footer">
      <span>Section 2: User Personas &amp; Market Sizing</span>
      <span>Market Source: Directorate of Economics and Statistics, MoA&amp;FW</span>
    </div>
  </section>

  <!-- ==================== SLIDE 4: DEPENDENCIES & RESILIENCE ==================== -->
  <section class="slide">
    <div>
      <div class="header">
        <div class="header-left">
          <div class="brand-badge">KisanVani</div>
          <div class="slide-category">Section 3: Architecture &amp; Reliability</div>
        </div>
        <div class="slide-number">03 / 04</div>
      </div>
      <h2 class="slide-title">What It Depends On &amp; Cost / Outage Resilience</h2>
      <p class="slide-subtitle">Zero API cost architecture with graceful local fallbacks ensuring non-stop field operation.</p>

      <div class="content-grid">
        <!-- Tech Stack & Dependencies -->
        <div class="card card-accent">
          <div class="card-title">⚙️ Core Dependencies &amp; Tools</div>
          <ul class="point-list">
            <li><strong>Speech Recognition (STT):</strong> Browser-native Web Speech API (<code>SpeechRecognition</code> / <code>webkitSpeechRecognition</code>), processed directly on device without external audio streaming latency.</li>
            <li><strong>Speech Synthesis (TTS):</strong> Native Web Speech Synthesis with BCP-47 locale matching (<code>kn-IN</code>, <code>te-IN</code>, <code>hi-IN</code>, <code>en-IN</code>), calibrated to 0.9x speed for rural clarity.</li>
            <li><strong>Agricultural Data:</strong> Government of India Open Data Portal (<code>data.gov.in</code> - Agmarknet daily APMC feed) backed by local APMC benchmark databases.</li>
            <li><strong>Weather Engine:</strong> Open-Meteo precipitation and meteorological APIs for village-level spraying advisories.</li>
            <li><strong>Deployment:</strong> Single-command Docker orchestration (<code>docker compose up --build</code>) and standalone Android APK (Trusted Web Activity).</li>
          </ul>
        </div>

        <!-- Failure Modes & Cost Mitigation -->
        <div class="card card-amber">
          <div class="card-title card-title-amber">🛡️ Resilience: What if APIs Get Costly or Fail?</div>
          <ul class="point-list">
            <li><strong>Zero Per-Query API Cost ($0 / Query):</strong> Unlike proprietary cloud AI models (Whisper, Google Cloud Speech, ElevenLabs) that charge per minute, KisanVani uses device-native Web Speech engines. Costs do NOT balloon as millions of queries scale.</li>
            <li><strong>Built-in Offline APMC Benchmarks:</strong> If <code>data.gov.in</code> or external network feeds experience downtime or rate limiting, KisanVani seamlessly serves high-fidelity local APMC auction averages and 30-day historical trends with zero crashes.</li>
            <li><strong>Acoustic Noise &amp; Network Fallbacks:</strong> If noisy field environments degrade voice recognition (&lt;0.35 confidence), the system automatically falls back to an illustrated 6-card Visual Grid where farmers simply tap icons with instant spoken readouts.</li>
            <li><strong>Zero Secret Keys Required:</strong> Starts completely out-of-the-box without requiring OpenAI, Google, or proprietary cloud API keys.</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="footer">
      <span>Section 3: Dependencies, Costs &amp; Resilience</span>
      <span>Containerized: Port 3000 &bull; Docker Compose &bull; Zero Vendor Lock-in</span>
    </div>
  </section>

  <!-- ==================== SLIDE 5: LAUNCH PLAN & GROWTH ==================== -->
  <section class="slide">
    <div>
      <div class="header">
        <div class="header-left">
          <div class="brand-badge">KisanVani</div>
          <div class="slide-category">Section 4: Go-To-Market &amp; Scale</div>
        </div>
        <div class="slide-number">04 / 04</div>
      </div>
      <h2 class="slide-title">Launch Plan: How We Reach First Users &amp; Grow</h2>
      <p class="slide-subtitle">A hyper-local, trust-first rollout from mandi gates to nation-wide agricultural cooperatives.</p>

      <div class="content-grid">
        <!-- Phase 1 & 2 -->
        <div class="card card-accent">
          <div class="card-title">🚀 Phase 1 &amp; 2: Grassroots Adoption (Months 1–6)</div>
          <ul class="point-list">
            <li><strong>Phase 1: FPO &amp; KVK Pilot (Months 1–3 &bull; Target: 10,000 Farmers):</strong>
              <br>&bull; Partner directly with 15 Farmer Producer Organizations (FPOs) and Krishi Vigyan Kendras (KVKs) in Karnataka's Ballari (Onion/Chilli) and Kolar (Tomato) corridors.
              <br>&bull; On-ground physical QR stands placed at fertilizer and seed retail counters allowing instant PWA/APK download without Play Store account hurdles.
            </li>
            <li><strong>Phase 2: APMC Yard Entrance Campaigns (Months 4–6 &bull; Target: 100,000 Farmers):</strong>
              <br>&bull; Physical banner placement at APMC auction yard check-posts where thousands of tractors queue daily.
              <br>&bull; Launch a lightweight voice-note ingestion gateway for farmers who prefer receiving daily audio bulletins through WhatsApp.
            </li>
          </ul>
        </div>

        <!-- Phase 3 & Business Model -->
        <div class="card card-blue">
          <div class="card-title card-title-blue">📈 Phase 3 &amp; Long-Term Sustainability (Months 7–12)</div>
          <ul class="point-list">
            <li><strong>State Agricultural Board Integration (Target: 1,000,000+ Farmers):</strong>
              <br>&bull; Formal partnerships with state agricultural marketing boards (e.g. Karnataka KSAMB, Maharashtra MSAMB, Telangana APMC) for official digital dissemination.
            </li>
            <li><strong>Revenue &amp; Economic Sustainability Model:</strong>
              <br>&bull; <em>Targeted Agri-Input Partnerships:</em> Certified organic fertilizer, biopesticide, and drip irrigation providers sponsor non-intrusive contextual tips when spray advisories trigger.
              <br>&bull; <em>Anonymized B2B Procurement Analytics:</em> Large agri-logistics and food processing corporations pay for aggregate price discovery and regional harvest arrival volume trends.
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="footer">
      <span>Section 4: Go-To-Market &amp; Sustainable Growth</span>
      <span>Execution Horizon: 12-Month Phased Rollout Across Primary Agri Hubs</span>
    </div>
  </section>

</body>
</html>
`;

const htmlPath = path.resolve('pitch_deck.html');
const pdfPath = path.resolve('KisanVani_Pitch_Deck.pdf');

fs.writeFileSync(htmlPath, htmlContent, 'utf8');
console.log('Created HTML pitch deck presentation at:', htmlPath);

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const command = `"${chromePath}" --headless=new --no-sandbox --disable-gpu "--print-to-pdf=${pdfPath}" "file:///${htmlPath.replace(/\\\\/g, '/')}"`;

console.log('Running Chrome Headless PDF generator...');
try {
  execSync(command, { stdio: 'inherit' });
  if (fs.existsSync(pdfPath)) {
    const stats = fs.statSync(pdfPath);
    console.log('SUCCESS! PDF Pitch Deck generated successfully:');
    console.log('Path:', pdfPath);
    console.log(`Size: ${(stats.size / 1024).toFixed(2)} KB (${stats.size} bytes)`);

    // Also update slide PNG previews using python
    fs.writeFileSync('render_slides.py', `import pypdfium2 as pdfium
import os

pdf = pdfium.PdfDocument(r'${pdfPath}')
os.makedirs('slides_preview', exist_ok=True)
for i, page in enumerate(pdf):
    image = page.render(scale=2).to_pil()
    image.save(f'slides_preview/slide_{i+1}.png')
print('Updated 5 preview slides in slides_preview/')
`, 'utf8');
    execSync('python render_slides.py', { stdio: 'inherit' });
    fs.unlinkSync('render_slides.py');
  } else {
    console.error('Failed to locate output PDF at:', pdfPath);
    process.exit(1);
  }
} catch (e) {
  console.error('Error generating PDF with Chrome:', e);
  process.exit(1);
}
