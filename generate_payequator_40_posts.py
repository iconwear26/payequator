import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

OUT_DIR = r"D:\new ads sallery web\PayEquator_20Day_Posts"
TMP_HTML_DIR = r"C:\Users\pc\.gemini\antigravity\brain\2ba6ffe2-cc72-46c6-a652-e49654fe2813\scratch\pe_posts"
EDGE_EXE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_HTML_DIR, exist_ok=True)

# ---------------------------------------------------------------------------
# Exact Website Theme: PayEquator Global Modern Dark Fintech
# Background: #0B0F19 | Panel: #161F30 / #1D2A42 | Border: #26334D
# Primary Accent: #A3E635 (Neon Lime) | Secondary: #38BDF8 (Sky Blue) | Emerald: #10B981
# ---------------------------------------------------------------------------
# Exact Website Brand Logo: Rounded-xl gradient (#161F30 -> #1D2A42) with Neon Lime #A3E635 Balanced Scale
LOGO_SVG = """
<svg width="38" height="38" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="peBg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#161F30"/>
      <stop offset="100%" stop-color="#1D2A42"/>
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="38" height="38" rx="10" fill="url(#peBg)" stroke="#26334D" stroke-width="1.5"/>
  <!-- FontAwesome style Balanced Scale in #A3E635 -->
  <path d="M20 9V30M13 30H27M11 14L29 14M11 14L8 21C8 22.7 9.3 24 11 24C12.7 24 14 22.7 14 21L11 14ZM29 14L26 21C26 22.7 27.3 24 29 24C30.7 24 32 22.7 32 21L29 14Z"
        stroke="#A3E635" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <circle cx="20" cy="9.5" r="1.8" fill="#A3E635"/>
</svg>
"""

def corner_brand():
    return f"""
    <div style="position:absolute; top:32px; left:40px; display:flex; align-items:center; gap:11px;
                background:rgba(11,15,25,0.88); border:1px solid #26334D; padding:7px 15px 7px 9px;
                border-radius:14px; box-shadow:0 4px 18px rgba(0,0,0,0.45);">
      {LOGO_SVG}
      <div style="line-height:1.15;">
        <div style="display:flex; align-items:center; gap:6px;">
          <span style="font-size:16px; font-weight:800; color:#FFFFFF; letter-spacing:-0.2px;">PayEquator</span>
          <span style="padding:2px 6px; border-radius:4px; font-size:10px; font-family:Consolas,monospace; font-weight:800; background:rgba(163,230,53,0.15); color:#A3E635; border:1px solid rgba(163,230,53,0.35);">GLOBAL</span>
        </div>
        <div style="font-size:10px; font-weight:500; color:#94A3B8; margin-top:2px;">Purchasing Power Parity Intelligence</div>
      </div>
    </div>
    """

def wrap_post(body, date_str, badge):
    return f"""<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
* {{ box-sizing:border-box; margin:0; padding:0; font-family:'Segoe UI','Inter',Arial,sans-serif; }}
html, body {{ width:1080px; height:1080px; overflow:hidden; }}
.canvas {{
  width:1080px; height:1080px; position:relative;
  padding:116px 58px 72px 58px;
  display:flex; flex-direction:column; justify-content:space-between;
  background-color:#0B0F19;
  background-image:
    radial-gradient(circle at 82% 18%, rgba(56,189,248,0.14) 0%, transparent 48%),
    radial-gradient(circle at 18% 82%, rgba(163,230,53,0.10) 0%, transparent 45%),
    linear-gradient(rgba(38,51,77,0.35) 1px, transparent 1px),
    linear-gradient(90deg, rgba(38,51,77,0.35) 1px, transparent 1px);
  background-size:100% 100%, 100% 100%, 52px 52px, 52px 52px;
  color:#FFFFFF;
}}
.top-pill {{
  position:absolute; top:38px; right:42px;
  background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.4); color:#38BDF8;
  padding:8px 16px; border-radius:999px; font-size:13px; font-weight:800; letter-spacing:0.6px;
}}
.footer {{
  display:flex; justify-content:space-between; align-items:center;
  border-top:1px solid #26334D; padding-top:16px; font-size:16px; font-weight:600; color:#94A3B8;
}}
</style></head><body><div class="canvas">
  {corner_brand()}
  <div class="top-pill">{date_str} &bull; {badge}</div>
  {body}
  <div class="footer">
    <span>World Bank ICP &amp; Numbeo 2026 Data &bull; 25 Global Hubs</span>
    <span style="color:#A3E635; font-weight:800;">Compare Free &rarr; Link in Bio</span>
  </div>
</div></body></html>"""

# ---------------------------------------------------------------------------
# 20 DAYS x 2 POSTS = 40 UNIQUE POSTS (Dec 11 -> Dec 30, 2026)
# Morning = Global Corridor Salary Parity Card (using real numbers from README/data.js!)
# Evening = Tax Treaty / Negotiation / PPP Concept Card
# ---------------------------------------------------------------------------
DAYS = [
    ("2026-12-11", "United States", "India", "$50,000 USD", "$136,170 NYC Eq.", "3.79x", "Nominal FX vs. Real PPP", "Why currency conversion hides 254% local lifestyle leverage for remote engineers.", "India Sec 44ADA vs US Standard", "15% Est. Tax vs 28% US"),
    ("2026-12-12", "United Arab Emirates", "United Kingdom", "AED 240k (0% Tax)", "£70,000 (24% Tax)", "1.27x", "Dubai Tax-Free Arbitrage", "Keep 100% take-home in UAE vs 24% contractor tax deductions in London.", "Dubai 0% Contractor Regime", "0.0% Tax vs 24.0% UK"),
    ("2026-12-13", "Germany", "Poland", "€65,000 Berlin", "€65k Remote Warsaw", "1.64x", "IRS Form W-8BEN Cheat-Sheet", "How filing Form W-8BEN legally drops 30% US backup withholding down to 0%.", "Poland 12% Ryczalt IT", "12.0% Tax vs 31.0% DE"),
    ("2026-12-14", "Singapore", "India", "SGD 120,000", "Bangalore Remote", "3.22x", "Never Accept Domestic Salary Caps", "How negotiating 65%–80% of employer city rate unlocks Tier-1 elite wealth.", "Sec 44ADA 50% Tax Rule", "Only 50% Revenue Taxable"),
    ("2026-12-15", "United States", "Mexico", "$100,000 Bay Area", "Mexico City RESICO", "2.60x", "65%–80% Benchmark Formula", "Employer saves 20–35% overhead while remote talent achieves top-1% local lifestyle.", "Mexico 2.0% RESICO", "2.0% Tax vs 28.0% US"),
    ("2026-12-16", "United Kingdom", "Portugal", "£70,000 London", "Lisbon Remote Hub", "1.72x", "Stop Losing 3.5% On Bank FX", "Why traditional SWIFT wire spreads silently eat one full paycheck every year.", "Portugal Nomad Regime", "20.0% Tax vs 24.0% UK"),
    ("2026-12-17", "Switzerland", "Spain", "CHF 140k Zurich", "Barcelona Remote", "2.26x", "3-Bucket Lifestyle Allocation", "Housing vs. Essentials vs. Wealth Savings split across expensive vs remote hubs.", "NYC Index 122 vs 54", "55% Lower Living Cost"),
    ("2026-12-18", "Australia", "Vietnam", "AUD 120k Sydney", "Da Nang Tech Hub", "2.85x", "FIRC & 0% Export GST (LUT)", "Two must-have compliance docs for Indian remote IT exporters receiving USD.", "Vietnam 7.0% Tax Rate", "7.0% Tax vs 26.5% AU"),
    ("2026-12-19", "Canada", "Brazil", "CAD 110k Toronto", "São Paulo Remote", "2.25x", "Reading Your Fair Value Index", "Are you Underpaid, Competitive, or Tier-1 Elite on global talent benchmarks?", "Simples Nacional 13.5%", "13.5% Tax vs 25.0% CA"),
    ("2026-12-20", "United States", "Philippines", "$60,000 Remote", "Manila 8% Flat IT", "3.57x", "5 Quantitative Raise Scripts", "Replace emotional requests with World Bank PPP & market benchmark math.", "Philippines 8% Flat Tax", "8.0% Tax vs 28.0% US"),
    ("2026-12-21", "United Kingdom", "Pakistan", "£60,000 UK Client", "Lahore Remote IT", "4.02x", "The Housing Expense Shock", "Why 45%+ of NYC/London pay vanishes into rent vs under 18% locally.", "Pakistan 1% PSEB Regime", "1.0% Export Tax Slab"),
    ("2026-12-22", "Ireland", "Spain", "€85,000 Dublin", "Madrid Autónomo", "1.44x", "Beating Location-Adjusted Bands", "Big Tech adjusts pay down by zip code—how independent contractors counter it.", "EU Reverse Charge Art. 196", "B2B Cross-Border Rules"),
    ("2026-12-23", "Japan", "Indonesia", "¥10M Tokyo", "Bali Remote Hub", "2.48x", "Share Your 1200x630 Scorecard", "Export a verified World Bank PPP offer badge directly inside PayEquator Global.", "Indonesia 5.0% Tech Tax", "5.0% Tax vs 21.0% JP"),
    ("2026-12-24", "Netherlands", "South Africa", "€80,000 Amsterdam", "Cape Town Remote", "2.18x", "How DTAA Tax Treaties Protect You", "Double Taxation Avoidance Agreements ensure you never pay income tax twice.", "SA 19% vs NL 32% ZZP", "13% Net Tax Advantage"),
    ("2026-12-25", "United States", "Argentina", "$70,000 USD Paid", "Buenos Aires Tech", "3.23x", "3.79x Cost-of-Living Multiplier", "Understanding why $1 USD stretches 3x–4x further across emerging remote hubs.", "Monotributo Tech 8%", "8.0% Tax vs 28.0% US"),
    ("2026-12-26", "Germany", "Turkey", "€72,000 Munich", "Istanbul Remote", "2.24x", "Negotiate Value, Not Exchange Rate", "Why anchoring your rate to target-city productivity beats FX conversion.", "Turkey 14% Export Discount", "14.0% vs 31.0% Germany"),
    ("2026-12-27", "United States", "Nigeria", "$55,000 USD Remote", "Lagos Tech Talent", "4.55x", "Win-Win Startup Arbitrage", "How US startups save 30% payroll while granting remote engineers Tier-1 income.", "Nigeria 10% vs US 28%", "High Savings Potential"),
    ("2026-12-28", "United States", "India", "$75,000 Remote", "$150k NYC Comparison", "3.79x", "4 Questions Before Signing Any Offer", "Currency, payout method, W-8BEN status, and annual inflation review clauses.", "Net Take-Home Advantage", "Save 3x More Annually"),
    ("2026-12-29", "UAE / Singapore", "Global Hubs", "0% – 11.5% Tax", "Top Low-Tax Hubs", "2.30x", "Download 1-Page Comp Brief PDF", "Generate an executive whitepaper PDF to attach directly to salary negotiations.", "2026 Global Tax Matrix", "Compare 25 Countries"),
    ("2026-12-30", "25 Global Hubs", "Worldwide", "Real PPP Data", "2026 ICP & Numbeo", "100%", "Plan Your 2027 Remote Salary Move", "Test your exact role, home city & target offer free on PayEquator Global.", "Free Instant Tool", "Zero Login Required")
]

POST_SPECS = []
for idx, d in enumerate(DAYS, 1):
    dt, target, home, base_sal, ppp_eq, mult, ev_title, ev_desc, tax_label, tax_stat = d

    # Morning Post (Salary Corridor Card)
    m_file = f"{dt}_01_Morning_{home.replace(' ','')}_vs_{target.replace(' ','').replace('/','')}.jpg"
    m_body = f"""
    <div>
      <div style="font-size:15px; font-weight:800; color:#A3E635; letter-spacing:1px; margin-bottom:10px;">GLOBAL SALARY PARITY CORRIDOR #{idx:02d}</div>
      <div style="font-size:46px; font-weight:800; line-height:1.15; margin-bottom:14px;">
        <span style="color:#38BDF8;">{target}</span> vs. <span style="color:#A3E635;">{home}</span><br>Real Purchasing Power
      </div>
      <div style="font-size:21px; color:#94A3B8; margin-bottom:30px;">Live comparison calculated using World Bank ICP &amp; Numbeo 2026 indices.</div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:22px; margin-bottom:24px;">
        <div style="background:#161F30; border:1px solid #26334D; border-radius:18px; padding:26px;">
          <div style="font-size:14px; color:#94A3B8; font-weight:700; margin-bottom:8px;">BENCHMARK OFFER</div>
          <div style="font-size:34px; font-weight:800; color:#FFFFFF; font-family:Consolas,monospace;">{base_sal}</div>
          <div style="font-size:17px; color:#38BDF8; margin-top:8px;">Target City: {target}</div>
        </div>
        <div style="background:#161F30; border:2px solid #A3E635; border-radius:18px; padding:26px;">
          <div style="font-size:14px; color:#A3E635; font-weight:800; margin-bottom:8px;">PPP LIFESTYLE VALUE</div>
          <div style="font-size:34px; font-weight:800; color:#A3E635; font-family:Consolas,monospace;">{ppp_eq}</div>
          <div style="font-size:17px; color:#E2E8F0; margin-top:8px;">Home Advantage: {home}</div>
        </div>
      </div>

      <div style="background:#1D2A42; border:1px solid #38BDF8; border-radius:16px; padding:22px 28px; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-size:14px; color:#38BDF8; font-weight:800;">COST OF LIVING MULTIPLIER</div>
          <div style="font-size:22px; font-weight:700; color:#FFFFFF;">{tax_label} &bull; {tax_stat}</div>
        </div>
        <div style="background:#A3E635; color:#0B0F19; padding:10px 22px; border-radius:10px; font-size:26px; font-weight:800; font-family:Consolas,monospace;">{mult}</div>
      </div>
    </div>
    """
    m_cap = f"What is {base_sal} ({target}) actually worth in {home}? At a {mult} Cost-of-Living multiplier ({tax_label}: {tax_stat}), nominal exchange rates hide massive purchasing leverage. Check your exact city & role free on PayEquator Global (link in bio)!\n\n#RemoteSalary #PurchasingPowerParity #PayEquatorGlobal #TechCareers"

    # Evening Post (Tax / Negotiation / Strategy Card)
    e_file = f"{dt}_02_Evening_{ev_title.replace(' ','_').replace('/','').replace('.','').replace(',','')[:28]}.jpg"
    e_body = f"""
    <div>
      <div style="font-size:15px; font-weight:800; color:#38BDF8; letter-spacing:1px; margin-bottom:10px;">REMOTE FINANCE &amp; NEGOTIATION PLAYBOOK</div>
      <div style="font-size:48px; font-weight:800; line-height:1.15; margin-bottom:18px;">
        <span style="color:#A3E635;">{ev_title}</span>
      </div>
      <div style="font-size:23px; color:#CBD5E1; line-height:1.5; margin-bottom:32px;">{ev_desc}</div>

      <div style="background:#161F30; border:2px solid #26334D; border-radius:20px; padding:30px; margin-bottom:24px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
          <span style="font-size:16px; font-weight:800; color:#38BDF8; text-transform:uppercase;">KEY BENCHMARK INSIGHT</span>
          <span style="background:rgba(163,230,53,0.16); color:#A3E635; padding:6px 14px; border-radius:8px; font-weight:800; font-size:15px;">{tax_stat}</span>
        </div>
        <div style="font-size:24px; font-weight:800; color:#FFFFFF; margin-bottom:14px;">{tax_label}</div>
        <div style="height:18px; background:#0B0F19; border-radius:999px; overflow:hidden; display:flex;">
          <div style="width:72%; height:100%; background:linear-gradient(90deg, #A3E635, #38BDF8);"></div>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:15px; color:#94A3B8; margin-top:10px;">
          <span>Before PPP &amp; Tax Optimization</span>
          <span style="color:#A3E635; font-weight:700;">Optimized Net Take-Home</span>
        </div>
      </div>

      <div style="background:#0B0F19; border:1px solid #A3E635; border-radius:14px; padding:18px 24px; text-align:center; font-size:20px; font-weight:700; color:#FFFFFF;">
        Run your custom offer calculation + export a 1-Page Negotiation Brief PDF free!
      </div>
    </div>
    """
    e_cap = f"{ev_title}: {ev_desc} ({tax_label} — {tax_stat}). Calculate your exact net take-home & export a shareable scorecard free on PayEquator Global (link in bio)!\n\n#RemoteWork #SalaryNegotiation #GlobalTalent #PayEquatorGlobal"

    POST_SPECS.append((dt, "Morning", m_file, m_body, f"DAY {idx:02d} CORRIDOR", m_cap))
    POST_SPECS.append((dt, "Evening", e_file, e_body, f"DAY {idx:02d} STRATEGY", e_cap))

def render_brand_assets():
    prof = os.path.join(TMP_HTML_DIR, "brand_prof")
    os.makedirs(prof, exist_ok=True)
    # 1. Profile Photo (1080x1080) - Exact Website Scale Logo
    dp_html = os.path.join(TMP_HTML_DIR, "dp.html")
    dp_png = os.path.join(TMP_HTML_DIR, "dp.png")
    with open(dp_html, "w", encoding="utf-8") as f:
        f.write("""<!DOCTYPE html><html><body style="margin:0;width:1080px;height:1080px;background:#0B0F19;display:flex;align-items:center;justify-content:center;font-family:'Segoe UI',Arial,sans-serif;background-image:radial-gradient(circle,rgba(163,230,53,0.14) 0%,transparent 65%);">
        <div style="text-align:center;">
          <svg width="420" height="420" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs><linearGradient id="dpBg" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#161F30"/><stop offset="100%" stop-color="#1D2A42"/></linearGradient></defs>
            <rect x="6" y="6" width="108" height="108" rx="28" fill="url(#dpBg)" stroke="#26334D" stroke-width="4"/>
            <path d="M60 27V90M39 90H81M33 42L87 42M33 42L24 63C24 68 28 72 33 72C38 72 42 68 42 63L33 42ZM87 42L78 63C78 68 82 72 87 72C92 72 96 68 96 63L87 42Z"
                  stroke="#A3E635" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            <circle cx="60" cy="28.5" r="5" fill="#A3E635"/>
          </svg>
          <div style="display:flex;align-items:center;justify-content:center;gap:14px;margin-top:26px;">
            <span style="font-size:60px;font-weight:800;color:#FFFFFF;letter-spacing:-1px;">PayEquator</span>
            <span style="padding:8px 16px;border-radius:10px;font-size:24px;font-family:Consolas,monospace;font-weight:800;background:rgba(163,230,53,0.15);color:#A3E635;border:2px solid rgba(163,230,53,0.35);">GLOBAL</span>
          </div>
        </div></body></html>""")
    subprocess.run([EDGE_EXE, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={prof}", "--window-size=1080,1080", f"--screenshot={dp_png}", "file:///" + dp_html.replace("\\", "/")], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    with Image.open(dp_png) as im:
        im.convert("RGB").save(os.path.join(OUT_DIR, "00_Profile_Photo_PayEquator.jpg"), "JPEG", quality=95)

    # 2. Cover Banner (1640x624) - Exact Website Scale Logo + Typography
    cv_html = os.path.join(TMP_HTML_DIR, "cover.html")
    cv_png = os.path.join(TMP_HTML_DIR, "cover.png")
    with open(cv_html, "w", encoding="utf-8") as f:
        f.write("""<!DOCTYPE html><html><body style="margin:0;width:1640px;height:624px;background:#0B0F19;color:#fff;font-family:'Segoe UI',Arial,sans-serif;display:flex;align-items:center;justify-content:center;background-image:radial-gradient(circle at 75% 40%, rgba(56,189,248,0.18), transparent 55%), linear-gradient(rgba(38,51,77,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(38,51,77,0.35) 1px, transparent 1px);background-size:100% 100%, 44px 44px, 44px 44px;">
        <div style="text-align:center; padding-left:180px;">
          <div style="display:inline-block;background:rgba(163,230,53,0.15);border:1px solid #A3E635;color:#A3E635;padding:8px 20px;border-radius:999px;font-size:18px;font-weight:800;margin-bottom:22px;">25 GLOBAL TECH HUBS &bull; PURCHASING POWER PARITY INTELLIGENCE</div>
          <div style="display:flex;align-items:center;justify-content:center;gap:22px;">
            <svg width="86" height="86" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="6" y="6" width="108" height="108" rx="28" fill="#161F30" stroke="#26334D" stroke-width="5"/>
              <path d="M60 27V90M39 90H81M33 42L87 42M33 42L24 63C24 68 28 72 33 72C38 72 42 68 42 63L33 42ZM87 42L78 63C78 68 82 72 87 72C92 72 96 68 96 63L87 42Z"
                    stroke="#A3E635" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
              <circle cx="60" cy="28.5" r="5" fill="#A3E635"/>
            </svg>
            <span style="font-size:74px;font-weight:800;line-height:1.1;">PayEquator</span>
            <span style="padding:8px 18px;border-radius:10px;font-size:28px;font-family:Consolas,monospace;font-weight:800;background:rgba(163,230,53,0.15);color:#A3E635;border:2px solid rgba(163,230,53,0.35);">GLOBAL</span>
          </div>
          <div style="font-size:30px;color:#CBD5E1;margin-top:18px;">Discover What Your Remote Salary Is <span style="color:#38BDF8;font-weight:700;">Really Worth Worldwide</span></div>
        </div></body></html>""")
    subprocess.run([EDGE_EXE, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={prof}", "--window-size=1640,624", f"--screenshot={cv_png}", "file:///" + cv_html.replace("\\", "/")], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    with Image.open(cv_png) as im:
        im.convert("RGB").save(os.path.join(OUT_DIR, "00_Facebook_Cover_PayEquator.jpg"), "JPEG", quality=95)

def render_post(item):
    idx, spec = item
    dt, slot, fname, body, badge, cap = spec
    prof = os.path.join(TMP_HTML_DIR, f"p_{idx % 6}")
    os.makedirs(prof, exist_ok=True)
    h_f = os.path.join(TMP_HTML_DIR, f"pe_{idx:02d}.html")
    p_f = os.path.join(TMP_HTML_DIR, f"pe_{idx:02d}.png")
    j_f = os.path.join(OUT_DIR, fname)

    with open(h_f, "w", encoding="utf-8") as f:
        f.write(wrap_post(body, dt, badge))

    subprocess.run([
        EDGE_EXE, "--headless=new", "--disable-gpu", "--hide-scrollbars",
        f"--user-data-dir={prof}", "--window-size=1080,1080",
        f"--screenshot={p_f}", "file:///" + h_f.replace("\\", "/")
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    with Image.open(p_f) as im:
        im.convert("RGB").save(j_f, "JPEG", quality=93)
    return j_f

def main():
    print("Rendering PayEquator DP + Cover...")
    render_brand_assets()
    print(f"Rendering {len(POST_SPECS)} Dark Fintech posts in batches of 6...")
    for start in range(0, len(POST_SPECS), 6):
        batch = list(enumerate(POST_SPECS[start:start+6], start=start))
        with ThreadPoolExecutor(max_workers=6) as ex:
            list(ex.map(render_post, batch))
        print(f"   Completed posts {start+1}..{min(start+6, len(POST_SPECS))}")

    # Save Captions file
    cap_txt = os.path.join(OUT_DIR, "00_ALL_40_CAPTIONS_DATEWISE.txt")
    with open(cap_txt, "w", encoding="utf-8") as f:
        f.write("PAYEQUATOR GLOBAL - 20-DAY (40 UNIQUE DARK-FINTECH POSTS) CAPTIONS\n")
        f.write("===================================================================\n\n")
        for dt, slot, fname, body, badge, cap in POST_SPECS:
            f.write(f"DATE: {dt} | SLOT: {slot} | FILE: {fname}\nCAPTION:\n{cap}\n" + "-"*70 + "\n\n")

    # Save Visual Gallery
    cards = ""
    for dt, slot, fname, body, badge, cap in POST_SPECS:
        cards += f"""
        <div class="card">
          <div class="meta"><span>{dt} &bull; {slot}</span><span>{badge}</span></div>
          <img src="{fname}" />
          <pre class="cap">{cap}</pre>
          <button onclick="navigator.clipboard.writeText(this.previousElementSibling.innerText);this.innerText='Copied!';setTimeout(()=>this.innerText='Copy Caption',1200)">Copy Caption</button>
        </div>"""
    with open(os.path.join(OUT_DIR, "00_VIEW_ALL_40_POSTS.html"), "w", encoding="utf-8") as f:
        f.write(f"""<!DOCTYPE html><html><head><meta charset="UTF-8"><title>PayEquator Global - 20-Day (40 Posts) Gallery</title>
<style>
  body{{font-family:'Segoe UI',Arial,sans-serif;background:#0B0F19;color:#F8FAFC;padding:28px;}}
  .grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(350px,1fr));gap:20px;margin-top:20px;}}
  .card{{background:#161F30;border:1px solid #26334D;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px;}}
  .meta{{display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:#A3E635;}}
  img{{width:100%;border-radius:10px;border:1px solid #26334D;}}
  .cap{{white-space:pre-wrap;font-family:inherit;font-size:12.5px;color:#CBD5E1;background:#0B0F19;padding:10px;border-radius:8px;}}
  button{{align-self:flex-end;background:#A3E635;color:#0B0F19;border:none;padding:7px 14px;border-radius:7px;font-weight:800;cursor:pointer;}}
</style></head><body>
<h1>PayEquator Global &mdash; 20-Day (40 Dark Fintech Posts) Content Gallery</h1>
<p style="color:#94A3B8;">Dec 11 to Dec 30, 2026 &bull; Matched to PayEquator Website Theme (#0B0F19 + #A3E635 + #38BDF8)</p>
<div class="grid">{cards}</div></body></html>""")

    print("ALL DONE! 40 posts + DP + Cover + Captions + Gallery saved in:", OUT_DIR)

if __name__ == "__main__":
    main()
