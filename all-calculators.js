/**
 * CalcEquator Global — All 50+ Interactive Calculators Engine
 * Covers: Finance & Investment (13), Loan & EMI (6), Salary/Tax/Business (12),
 * Health & Fitness (9), Date/Time/Math/Utility (10).
 * Zero-latency client-side engine, mobile-first, Light/Dark mode native.
 */

(function () {
  'use strict';

  const fmtNum = (val, decimals = 0) => {
    if (!Number.isFinite(val)) return '0';
    return val.toLocaleString('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  };

  const fmtUS = (val, decimals = 0) => {
    if (!Number.isFinite(val)) return '0';
    return val.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  };

  const todayISO = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const shiftDaysISO = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const calcEMI = (P, annualRatePct, months) => {
    if (P <= 0 || months <= 0) return { emi: 0, totalPayment: 0, totalInterest: 0 };
    const r = annualRatePct / 12 / 100;
    if (r === 0) {
      const emi = P / months;
      return { emi, totalPayment: P, totalInterest: 0 };
    }
    const factor = Math.pow(1 + r, months);
    const emi = (P * r * factor) / (factor - 1);
    const totalPayment = emi * months;
    return { emi, totalPayment, totalInterest: Math.max(0, totalPayment - P) };
  };

  const CURRENCY_KEYS = (typeof PPP_DATA !== 'undefined' && PPP_DATA.currencies)
    ? Object.keys(PPP_DATA.currencies)
    : ['USD', 'INR', 'EUR', 'GBP', 'AED', 'CAD', 'AUD', 'SGD'];

  const UNIT_SYSTEMS = {
    length: {
      m: { label: 'Meters (m)', toBase: 1 },
      km: { label: 'Kilometers (km)', toBase: 1000 },
      cm: { label: 'Centimeters (cm)', toBase: 0.01 },
      mm: { label: 'Millimeters (mm)', toBase: 0.001 },
      ft: { label: 'Feet (ft)', toBase: 0.3048 },
      in: { label: 'Inches (in)', toBase: 0.0254 },
      yd: { label: 'Yards (yd)', toBase: 0.9144 },
      mi: { label: 'Miles (mi)', toBase: 1609.344 }
    },
    weight: {
      kg: { label: 'Kilograms (kg)', toBase: 1 },
      g: { label: 'Grams (g)', toBase: 0.001 },
      lb: { label: 'Pounds (lbs)', toBase: 0.45359237 },
      oz: { label: 'Ounces (oz)', toBase: 0.0283495 },
      ton: { label: 'Metric Tons (t)', toBase: 1000 }
    },
    area: {
      sqft: { label: 'Square Feet (sq ft)', toBase: 1 },
      sqm: { label: 'Square Meters (sq m)', toBase: 10.76391 },
      acre: { label: 'Acres', toBase: 43560 },
      hectare: { label: 'Hectares', toBase: 107639.1 }
    },
    speed: {
      kmh: { label: 'km/h', toBase: 1 },
      mph: { label: 'mph', toBase: 1.609344 },
      ms: { label: 'm/s', toBase: 3.6 }
    }
  };

  const TIMEZONES = [
    { id: 'IST', label: 'India (IST, UTC+5:30)', offsetMin: 330 },
    { id: 'UTC', label: 'UTC / GMT (London Winter, +0:00)', offsetMin: 0 },
    { id: 'BST', label: 'UK Summer (BST, UTC+1:00)', offsetMin: 60 },
    { id: 'CET', label: 'Central Europe (CET, UTC+1:00)', offsetMin: 60 },
    { id: 'GST', label: 'UAE / Dubai (GST, UTC+4:00)', offsetMin: 240 },
    { id: 'SGT', label: 'Singapore (SGT, UTC+8:00)', offsetMin: 480 },
    { id: 'JST', label: 'Japan (JST, UTC+9:00)', offsetMin: 540 },
    { id: 'AEST', label: 'Sydney (AEST, UTC+10:00)', offsetMin: 600 },
    { id: 'EST', label: 'US East (EST, UTC-5:00)', offsetMin: -300 },
    { id: 'EDT', label: 'US East Summer (EDT, UTC-4:00)', offsetMin: -240 },
    { id: 'CST', label: 'US Central (CST, UTC-6:00)', offsetMin: -360 },
    { id: 'PST', label: 'US Pacific (PST, UTC-8:00)', offsetMin: -480 },
    { id: 'PDT', label: 'US Pacific Summer (PDT, UTC-7:00)', offsetMin: -420 }
  ];

  const CATEGORY_META = {
    finance: { title: 'Finance & Investment Calculators', badge: '13 Tools • Wealth & Compounding', color: 'text-[#A3E635]' },
    loans: { title: 'Loan & EMI Calculators', badge: '6 Tools • Mortgages & Debt Payoff', color: 'text-[#38BDF8]' },
    business: { title: 'Salary, Tax & Business Calculators', badge: '12 Tools • CTC, GST, VAT & FX', color: 'text-emerald-400' },
    health: { title: 'Health, Fitness & Lifestyle Calculators', badge: '9 Tools • BMI, Macros & Cycle', color: 'text-rose-400' },
    utility: { title: 'Date, Time, Math & Daily Utility Calculators', badge: '10 Tools • Age, Units & Bills', color: 'text-amber-400' }
  };

  const CALCULATORS = [
    // =========================================================================
    // 1. FINANCE & INVESTMENT CALCULATORS (13)
    // =========================================================================
    {
      id: 'sip',
      category: 'finance',
      name: 'SIP Calculator',
      icon: 'fa-chart-line',
      desc: 'Calculate future returns and total wealth created from disciplined monthly SIP investments.',
      formula: 'FV = P × [((1 + r)^n − 1) / r] × (1 + r), where r = annual rate / 1200 and n = months.',
      inputs: [
        { key: 'monthly', label: 'Monthly SIP Amount (₹ / $)', type: 'number', default: 15000, min: 100, max: 10000000, step: 500 },
        { key: 'rate', label: 'Expected Annual Return (%)', type: 'number', default: 12, min: 1, max: 40, step: 0.5 },
        { key: 'years', label: 'Time Period (Years)', type: 'number', default: 15, min: 1, max: 50, step: 1 }
      ],
      compute: (v) => {
        const P = Math.max(0, v.monthly), r = v.rate / 12 / 100, n = Math.max(1, Math.round(v.years * 12));
        const invested = P * n;
        const total = r === 0 ? invested : P * (((Math.pow(1 + r, n) - 1) / r) * (1 + r));
        const gain = Math.max(0, total - invested);
        return {
          primary: { label: 'Estimated Future Value', val: fmtNum(Math.round(total)), sub: `${v.years} years @ ${v.rate}% p.a.` },
          secondary: { label: 'Total Amount Invested', val: fmtNum(Math.round(invested)), sub: `${n} monthly installments` },
          tertiary: { label: 'Est. Wealth Gain', val: `+${fmtNum(Math.round(gain))}`, sub: `${invested > 0 ? ((gain / invested) * 100).toFixed(1) : 0}% absolute gain`, accent: 'neon' },
          ratio: { leftLabel: 'Invested', rightLabel: 'Wealth Gain', leftPct: total > 0 ? (invested / total) * 100 : 50 }
        };
      }
    },
    {
      id: 'lumpsum',
      category: 'finance',
      name: 'Lumpsum Calculator',
      icon: 'fa-sack-dollar',
      desc: 'Estimate the future compounded value of a one-time lumpsum investment.',
      formula: 'FV = P × (1 + r / 100)^t',
      inputs: [
        { key: 'principal', label: 'One-Time Investment', type: 'number', default: 500000, min: 500, max: 100000000, step: 5000 },
        { key: 'rate', label: 'Expected Annual Return (%)', type: 'number', default: 12, min: 1, max: 40, step: 0.5 },
        { key: 'years', label: 'Investment Horizon (Years)', type: 'number', default: 10, min: 1, max: 50, step: 1 }
      ],
      compute: (v) => {
        const P = Math.max(0, v.principal), total = P * Math.pow(1 + v.rate / 100, v.years);
        const gain = Math.max(0, total - P);
        return {
          primary: { label: 'Projected Maturity Value', val: fmtNum(Math.round(total)), sub: `${(total / (P || 1)).toFixed(2)}x growth multiple` },
          secondary: { label: 'Invested Capital', val: fmtNum(Math.round(P)), sub: 'One-time principal' },
          tertiary: { label: 'Total Compounded Gain', val: `+${fmtNum(Math.round(gain))}`, sub: `${v.rate}% CAGR over ${v.years} yrs`, accent: 'neon' },
          ratio: { leftLabel: 'Principal', rightLabel: 'Returns', leftPct: total > 0 ? (P / total) * 100 : 50 }
        };
      }
    },
    {
      id: 'swp',
      category: 'finance',
      name: 'SWP (Systematic Withdrawal Plan)',
      icon: 'fa-hand-holding-dollar',
      desc: 'Track remaining portfolio balance when withdrawing a fixed monthly income from your corpus.',
      formula: 'Monthly Iteration: Balance_t = Balance_{t-1} × (1 + r/12) − Monthly Withdrawal',
      inputs: [
        { key: 'corpus', label: 'Total Invested Corpus', type: 'number', default: 5000000, min: 10000, max: 500000000, step: 50000 },
        { key: 'withdrawal', label: 'Monthly Withdrawal', type: 'number', default: 40000, min: 500, max: 5000000, step: 1000 },
        { key: 'rate', label: 'Expected Annual Return (%)', type: 'number', default: 9, min: 1, max: 25, step: 0.5 },
        { key: 'years', label: 'Withdrawal Tenure (Years)', type: 'number', default: 15, min: 1, max: 50, step: 1 }
      ],
      compute: (v) => {
        let bal = Math.max(0, v.corpus);
        const r = v.rate / 12 / 100;
        const n = Math.max(1, Math.round(v.years * 12));
        let totalWithdrawn = 0;
        let monthsLasted = 0;
        for (let m = 1; m <= n; m++) {
          bal = bal * (1 + r);
          if (bal >= v.withdrawal) {
            bal -= v.withdrawal;
            totalWithdrawn += v.withdrawal;
            monthsLasted = m;
          } else {
            totalWithdrawn += bal;
            bal = 0;
            break;
          }
        }
        return {
          primary: { label: 'Final Remaining Balance', val: fmtNum(Math.round(bal)), sub: bal > 0 ? `Corpus survived all ${v.years} yrs` : `Depleted in ${(monthsLasted / 12).toFixed(1)} yrs` },
          secondary: { label: 'Total Cash Withdrawn', val: fmtNum(Math.round(totalWithdrawn)), sub: `${monthsLasted} full monthly payouts` },
          tertiary: { label: 'Initial Corpus', val: fmtNum(Math.round(v.corpus)), sub: `${((v.withdrawal * 12 / (v.corpus || 1)) * 100).toFixed(1)}% annual withdrawal rate`, accent: bal > 0 ? 'neon' : 'rose' }
        };
      }
    },
    {
      id: 'compound',
      category: 'finance',
      name: 'Compound Interest Calculator',
      icon: 'fa-percent',
      desc: 'Calculate compounding returns with customizable compounding frequency (monthly, quarterly, annual).',
      formula: 'A = P × (1 + r / n)^(n × t)',
      inputs: [
        { key: 'principal', label: 'Principal Amount', type: 'number', default: 100000, min: 100, max: 100000000, step: 1000 },
        { key: 'rate', label: 'Annual Interest Rate (%)', type: 'number', default: 8.5, min: 0.5, max: 40, step: 0.25 },
        { key: 'years', label: 'Duration (Years)', type: 'number', default: 10, min: 1, max: 50, step: 1 },
        { key: 'freq', label: 'Compounding Frequency', type: 'select', default: '4', options: [
          { value: '12', label: 'Monthly (12x / yr)' },
          { value: '4', label: 'Quarterly (4x / yr)' },
          { value: '2', label: 'Half-Yearly (2x / yr)' },
          { value: '1', label: 'Annually (1x / yr)' }
        ]}
      ],
      compute: (v) => {
        const P = Math.max(0, v.principal), n = parseInt(v.freq, 10) || 4;
        const amount = P * Math.pow(1 + (v.rate / 100) / n, n * v.years);
        const ci = Math.max(0, amount - P);
        const effYield = (Math.pow(1 + (v.rate / 100) / n, n) - 1) * 100;
        return {
          primary: { label: 'Total Compounded Value', val: fmtNum(Math.round(amount)), sub: `Effective Annual Yield: ${effYield.toFixed(2)}%` },
          secondary: { label: 'Compound Interest Earned', val: `+${fmtNum(Math.round(ci))}`, sub: `${P > 0 ? ((ci / P) * 100).toFixed(1) : 0}% return on principal`, accent: 'neon' },
          tertiary: { label: 'Principal Amount', val: fmtNum(Math.round(P)), sub: `Compounded ${n}x yearly for ${v.years} yrs` },
          ratio: { leftLabel: 'Principal', rightLabel: 'Interest', leftPct: amount > 0 ? (P / amount) * 100 : 50 }
        };
      }
    },
    {
      id: 'simple',
      category: 'finance',
      name: 'Simple Interest Calculator',
      icon: 'fa-coins',
      desc: 'Compute straightforward non-compounding interest on loans, bonds, or deposits.',
      formula: 'SI = (Principal × Rate × Time) / 100',
      inputs: [
        { key: 'principal', label: 'Principal Amount', type: 'number', default: 100000, min: 100, max: 100000000, step: 1000 },
        { key: 'rate', label: 'Annual Interest Rate (%)', type: 'number', default: 7.5, min: 0.5, max: 50, step: 0.25 },
        { key: 'years', label: 'Time Period (Years)', type: 'number', default: 5, min: 0.5, max: 50, step: 0.5 }
      ],
      compute: (v) => {
        const P = Math.max(0, v.principal), si = (P * v.rate * v.years) / 100, total = P + si;
        return {
          primary: { label: 'Total Maturity Amount', val: fmtNum(Math.round(total)), sub: `${v.years} years non-compounded` },
          secondary: { label: 'Simple Interest Earned', val: `+${fmtNum(Math.round(si))}`, sub: `${fmtNum(Math.round(si / Math.max(1, v.years * 12)))} / month average`, accent: 'neon' },
          tertiary: { label: 'Principal Invested', val: fmtNum(Math.round(P)), sub: `Rate: ${v.rate}% p.a.` }
        };
      }
    },
    {
      id: 'fd',
      category: 'finance',
      name: 'FD (Fixed Deposit) Calculator',
      icon: 'fa-landmark',
      desc: 'Calculate bank Fixed Deposit maturity amount and guaranteed interest with quarterly compounding.',
      formula: 'Maturity = P × (1 + r / 400)^(4 × Years)',
      inputs: [
        { key: 'deposit', label: 'FD Deposit Amount', type: 'number', default: 500000, min: 1000, max: 100000000, step: 5000 },
        { key: 'rate', label: 'Bank FD Interest Rate (% p.a.)', type: 'number', default: 7.25, min: 2, max: 15, step: 0.05 },
        { key: 'months', label: 'FD Tenure (Months)', type: 'number', default: 60, min: 3, max: 120, step: 3 }
      ],
      compute: (v) => {
        const P = Math.max(0, v.deposit), yrs = Math.max(0.25, v.months / 12);
        const maturity = P * Math.pow(1 + v.rate / 400, 4 * yrs);
        const interest = Math.max(0, maturity - P);
        return {
          primary: { label: 'FD Maturity Value', val: fmtNum(Math.round(maturity)), sub: `Tenure: ${yrs.toFixed(1)} yrs (${v.months} mos)` },
          secondary: { label: 'Total Interest Earned', val: `+${fmtNum(Math.round(interest))}`, sub: 'Quarterly bank compounding', accent: 'neon' },
          tertiary: { label: 'Principal Deposited', val: fmtNum(Math.round(P)), sub: `Guaranteed @ ${v.rate}% p.a.` },
          ratio: { leftLabel: 'Principal', rightLabel: 'FD Interest', leftPct: maturity > 0 ? (P / maturity) * 100 : 50 }
        };
      }
    },
    {
      id: 'rd',
      category: 'finance',
      name: 'RD (Recurring Deposit) Calculator',
      icon: 'fa-piggy-bank',
      desc: 'Calculate bank Recurring Deposit maturity on monthly savings with quarterly compounding.',
      formula: 'Each monthly installment compounds quarterly until maturity date.',
      inputs: [
        { key: 'monthly', label: 'Monthly RD Deposit', type: 'number', default: 10000, min: 100, max: 1000000, step: 500 },
        { key: 'rate', label: 'RD Interest Rate (% p.a.)', type: 'number', default: 7.0, min: 2, max: 15, step: 0.1 },
        { key: 'months', label: 'Tenure (Months)', type: 'number', default: 36, min: 6, max: 120, step: 3 }
      ],
      compute: (v) => {
        const P = Math.max(0, v.monthly), n = Math.max(1, Math.round(v.months));
        let maturity = 0;
        for (let m = 0; m < n; m++) {
          const remYears = (n - m) / 12;
          maturity += P * Math.pow(1 + v.rate / 400, 4 * remYears);
        }
        const invested = P * n, interest = Math.max(0, maturity - invested);
        return {
          primary: { label: 'RD Maturity Value', val: fmtNum(Math.round(maturity)), sub: `${n} monthly installments` },
          secondary: { label: 'Total Deposited', val: fmtNum(Math.round(invested)), sub: `${fmtNum(P)} / month` },
          tertiary: { label: 'Total Interest Earned', val: `+${fmtNum(Math.round(interest))}`, sub: `@ ${v.rate}% p.a. quarterly compounded`, accent: 'neon' }
        };
      }
    },
    {
      id: 'ppf',
      category: 'finance',
      name: 'PPF (Public Provident Fund)',
      icon: 'fa-shield-halved',
      desc: 'Calculate 15-year+ tax-free EEE maturity corpus on your Public Provident Fund account.',
      formula: 'FV = Annual Deposit × [((1 + r)^n − 1) / r] × (1 + r) (FY start deposit)',
      inputs: [
        { key: 'yearly', label: 'Yearly PPF Investment (₹500 - ₹1.5L)', type: 'number', default: 150000, min: 500, max: 150000, step: 5000 },
        { key: 'rate', label: 'PPF Interest Rate (% p.a.)', type: 'number', default: 7.1, min: 5, max: 12, step: 0.1 },
        { key: 'years', label: 'Tenure (15 Yrs Min, Extensible)', type: 'number', default: 15, min: 15, max: 40, step: 5 }
      ],
      compute: (v) => {
        const P = Math.min(150000, Math.max(500, v.yearly)), r = v.rate / 100, n = Math.max(15, v.years);
        const total = P * (((Math.pow(1 + r, n) - 1) / r) * (1 + r));
        const invested = P * n, interest = Math.max(0, total - invested);
        return {
          primary: { label: 'Tax-Free PPF Maturity', val: `₹${fmtNum(Math.round(total))}`, sub: `EEE Tax-Exempt after ${n} years` },
          secondary: { label: 'Total Deposited', val: `₹${fmtNum(Math.round(invested))}`, sub: `₹${fmtNum(P)} / year (80C Eligible)` },
          tertiary: { label: 'Tax-Free Interest Earned', val: `+₹${fmtNum(Math.round(interest))}`, sub: `@ ${v.rate}% govt-backed yield`, accent: 'neon' },
          ratio: { leftLabel: 'Your Deposits', rightLabel: 'Tax-Free Interest', leftPct: (invested / total) * 100 }
        };
      }
    },
    {
      id: 'nps',
      category: 'finance',
      name: 'NPS (National Pension System)',
      icon: 'fa-umbrella',
      desc: 'Estimate your retirement lump-sum corpus and monthly pension from NPS contributions.',
      formula: 'Corpus = Monthly SIP @ Expected Return; Up to 60% Tax-Free Lumpsum + 40%+ Monthly Annuity.',
      inputs: [
        { key: 'monthly', label: 'Monthly NPS Contribution', type: 'number', default: 10000, min: 500, max: 500000, step: 500 },
        { key: 'currAge', label: 'Current Age (Years)', type: 'number', default: 28, min: 18, max: 58, step: 1 },
        { key: 'retRate', label: 'Expected Portfolio Return (%)', type: 'number', default: 10, min: 5, max: 18, step: 0.5 },
        { key: 'annuityPct', label: 'Annuity Reinvestment (Min 40%)', type: 'number', default: 40, min: 40, max: 100, step: 5 }
      ],
      compute: (v) => {
        const yrs = Math.max(1, 60 - v.currAge), n = yrs * 12, r = v.retRate / 12 / 100;
        const corpus = v.monthly * (((Math.pow(1 + r, n) - 1) / r) * (1 + r));
        const annuityCorpus = corpus * (v.annuityPct / 100);
        const lumpSum = corpus - annuityCorpus;
        const monthlyPension = (annuityCorpus * 0.065) / 12; // 6.5% standard annuity benchmark
        return {
          primary: { label: 'Total Retirement Corpus (Age 60)', val: `₹${fmtNum(Math.round(corpus))}`, sub: `Invested: ₹${fmtNum(Math.round(v.monthly * n))} over ${yrs} yrs` },
          secondary: { label: 'Tax-Free Lump Sum Withdrawal', val: `₹${fmtNum(Math.round(lumpSum))}`, sub: `${100 - v.annuityPct}% instant payout at 60`, accent: 'neon' },
          tertiary: { label: 'Est. Monthly Pension', val: `₹${fmtNum(Math.round(monthlyPension))} / mo`, sub: `${v.annuityPct}% annuity @ ~6.5% p.a.` }
        };
      }
    },
    {
      id: 'retirement',
      category: 'finance',
      name: 'Retirement Corpus Calculator',
      icon: 'fa-sun',
      desc: 'Calculate exact inflation-adjusted retirement fund needed to maintain your lifestyle till 85.',
      formula: 'PV of Inflation-Adjusted Retirement Annuity over post-retirement lifespan.',
      inputs: [
        { key: 'currExp', label: 'Current Monthly Living Expense', type: 'number', default: 60000, min: 5000, max: 2000000, step: 5000 },
        { key: 'currAge', label: 'Current Age', type: 'number', default: 30, min: 18, max: 65, step: 1 },
        { key: 'retAge', label: 'Target Retirement Age', type: 'number', default: 55, min: 35, max: 75, step: 1 },
        { key: 'inflation', label: 'Expected Inflation (% p.a.)', type: 'number', default: 6, min: 2, max: 14, step: 0.5 }
      ],
      compute: (v) => {
        const yrsToRet = Math.max(1, v.retAge - v.currAge);
        const yrsInRet = Math.max(10, 85 - v.retAge);
        const inf = v.inflation / 100;
        const postRet = 0.085; // Balanced post-retirement return 8.5%
        const monthlyAtRet = v.currExp * Math.pow(1 + inf, yrsToRet);
        const annualAtRet = monthlyAtRet * 12;
        const realRate = (1 + postRet) / (1 + inf) - 1;
        const corpus = Math.abs(realRate) < 0.0001
          ? annualAtRet * yrsInRet
          : annualAtRet * ((1 - Math.pow(1 + realRate, -yrsInRet)) / realRate);
        const sipR = 0.12 / 12, sipN = yrsToRet * 12;
        const monthlySipNeeded = corpus / (((Math.pow(1 + sipR, sipN) - 1) / sipR) * (1 + sipR));
        return {
          primary: { label: 'Required Retirement Corpus', val: fmtNum(Math.round(corpus)), sub: `Supports ${yrsInRet} yrs (Age ${v.retAge} to 85)` },
          secondary: { label: `Monthly Expense at Age ${v.retAge}`, val: `${fmtNum(Math.round(monthlyAtRet))} / mo`, sub: `Up from ${fmtNum(v.currExp)} @ ${v.inflation}% inflation` },
          tertiary: { label: 'Monthly SIP Needed Today', val: `${fmtNum(Math.round(monthlySipNeeded))} / mo`, sub: 'Assuming 12% equity portfolio growth', accent: 'neon' }
        };
      }
    },
    {
      id: 'inflation',
      category: 'finance',
      name: 'Inflation Calculator',
      icon: 'fa-arrow-trend-up',
      desc: 'Measure how future inflation erodes purchasing power or drives up future costs.',
      formula: 'Future Cost = Amount × (1 + i)^n  |  Real Value Today = Amount / (1 + i)^n',
      inputs: [
        { key: 'amount', label: 'Current Amount / Expense', type: 'number', default: 100000, min: 100, max: 100000000, step: 1000 },
        { key: 'rate', label: 'Annual Inflation Rate (%)', type: 'number', default: 6, min: 0.5, max: 30, step: 0.5 },
        { key: 'years', label: 'Time Horizon (Years)', type: 'number', default: 10, min: 1, max: 50, step: 1 }
      ],
      compute: (v) => {
        const A = Math.max(0, v.amount), inf = v.rate / 100;
        const futureCost = A * Math.pow(1 + inf, v.years);
        const realPower = A / Math.pow(1 + inf, v.years);
        const erosionPct = ((A - realPower) / (A || 1)) * 100;
        return {
          primary: { label: `Future Equivalent Cost (${v.years} Yrs)`, val: fmtNum(Math.round(futureCost)), sub: `Goods costing ${fmtNum(A)} today will cost this` },
          secondary: { label: `Future Value of Today's ${fmtNum(A)}`, val: fmtNum(Math.round(realPower)), sub: 'Real purchasing power remaining', accent: 'rose' },
          tertiary: { label: 'Purchasing Power Lost', val: `-${erosionPct.toFixed(1)}%`, sub: `@ ${v.rate}% annual inflation drag` }
        };
      }
    },
    {
      id: 'cagr',
      category: 'finance',
      name: 'CAGR Calculator',
      icon: 'fa-rocket',
      desc: 'Compute Compound Annual Growth Rate (CAGR) for stocks, mutual funds, or revenue.',
      formula: 'CAGR = [(Ending Value / Beginning Value)^(1 / Years) − 1] × 100',
      inputs: [
        { key: 'initial', label: 'Initial Investment Value', type: 'number', default: 100000, min: 1, max: 1000000000, step: 1000 },
        { key: 'final', label: 'Final Ending Value', type: 'number', default: 320000, min: 1, max: 1000000000, step: 1000 },
        { key: 'years', label: 'Investment Duration (Years)', type: 'number', default: 5, min: 0.5, max: 50, step: 0.5 }
      ],
      compute: (v) => {
        const i = Math.max(0.01, v.initial), f = Math.max(0.01, v.final), y = Math.max(0.1, v.years);
        const cagr = (Math.pow(f / i, 1 / y) - 1) * 100;
        const absPct = ((f - i) / i) * 100;
        return {
          primary: { label: 'Annualized Growth (CAGR)', val: `${cagr.toFixed(2)}% p.a.`, sub: `Over ${y} years`, accent: cagr >= 0 ? 'neon' : 'rose' },
          secondary: { label: 'Absolute Total Return', val: `${absPct >= 0 ? '+' : ''}${absPct.toFixed(1)}%`, sub: `${(f / i).toFixed(2)}x capital multiple` },
          tertiary: { label: 'Net Gain / Loss', val: `${f - i >= 0 ? '+' : ''}${fmtNum(Math.round(f - i))}`, sub: 'Ending minus initial value' }
        };
      }
    },
    {
      id: 'stock-avg',
      category: 'finance',
      name: 'Stock Average Calculator',
      icon: 'fa-layer-group',
      desc: 'Find your true weighted average buy price when averaging down or scaling across tranches.',
      formula: 'Avg Price = (Q1×P1 + Q2×P2 + Q3×P3) / (Q1 + Q2 + Q3)',
      inputs: [
        { key: 'q1', label: 'Tranche 1 Shares', type: 'number', default: 50, min: 0, max: 1000000, step: 1 },
        { key: 'p1', label: 'Tranche 1 Buy Price', type: 'number', default: 1200, min: 0, max: 1000000, step: 10 },
        { key: 'q2', label: 'Tranche 2 Shares', type: 'number', default: 100, min: 0, max: 1000000, step: 1 },
        { key: 'p2', label: 'Tranche 2 Buy Price', type: 'number', default: 950, min: 0, max: 1000000, step: 10 },
        { key: 'q3', label: 'Tranche 3 Shares (Optional)', type: 'number', default: 0, min: 0, max: 1000000, step: 1 },
        { key: 'p3', label: 'Tranche 3 Price', type: 'number', default: 0, min: 0, max: 1000000, step: 10 }
      ],
      compute: (v) => {
        const totalQty = Math.max(0, v.q1) + Math.max(0, v.q2) + Math.max(0, v.q3);
        const totalCost = Math.max(0, v.q1) * Math.max(0, v.p1) + Math.max(0, v.q2) * Math.max(0, v.p2) + Math.max(0, v.q3) * Math.max(0, v.p3);
        const avg = totalQty > 0 ? totalCost / totalQty : 0;
        return {
          primary: { label: 'Weighted Average Price', val: fmtUS(avg, 2), sub: `Across ${fmtNum(totalQty)} total shares`, accent: 'neon' },
          secondary: { label: 'Total Capital Deployed', val: fmtNum(Math.round(totalCost)), sub: 'Combined investment value' },
          tertiary: { label: 'Total Share Count', val: `${fmtNum(totalQty)} Units`, sub: 'Breakeven sell target' }
        };
      }
    },

    // =========================================================================
    // 2. LOAN & EMI CALCULATORS (6)
    // =========================================================================
    {
      id: 'home-emi',
      category: 'loans',
      name: 'Home Loan EMI Calculator',
      icon: 'fa-house-chimney',
      desc: 'Calculate monthly home loan EMI, total interest burden, and principal vs interest split.',
      formula: 'EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)',
      inputs: [
        { key: 'amount', label: 'Home Loan Principal', type: 'number', default: 5000000, min: 50000, max: 500000000, step: 100000 },
        { key: 'rate', label: 'Interest Rate (% p.a.)', type: 'number', default: 8.6, min: 2, max: 20, step: 0.1 },
        { key: 'years', label: 'Loan Tenure (Years)', type: 'number', default: 20, min: 1, max: 35, step: 1 }
      ],
      compute: (v) => {
        const n = Math.round(v.years * 12);
        const { emi, totalPayment, totalInterest } = calcEMI(v.amount, v.rate, n);
        return {
          primary: { label: 'Monthly Home Loan EMI', val: `${fmtNum(Math.round(emi))} / mo`, sub: `${n} monthly installments` },
          secondary: { label: 'Total Interest Payable', val: fmtNum(Math.round(totalInterest)), sub: `${totalPayment > 0 ? ((totalInterest / totalPayment) * 100).toFixed(1) : 0}% of total cost`, accent: 'rose' },
          tertiary: { label: 'Total Payment (Principal + Int)', val: fmtNum(Math.round(totalPayment)), sub: `Principal: ${fmtNum(v.amount)}` },
          ratio: { leftLabel: 'Principal', rightLabel: 'Interest Cost', leftPct: totalPayment > 0 ? (v.amount / totalPayment) * 100 : 50 }
        };
      }
    },
    {
      id: 'car-emi',
      category: 'loans',
      name: 'Car / Bike Loan EMI Calculator',
      icon: 'fa-car-side',
      desc: 'Calculate auto or two-wheeler loan EMI after down payment and interest cost.',
      formula: 'Loan = On-Road Price − Down Payment; Monthly EMI solved via standard annuity.',
      inputs: [
        { key: 'price', label: 'Vehicle On-Road Price', type: 'number', default: 1200000, min: 25000, max: 50000000, step: 25000 },
        { key: 'down', label: 'Down Payment Paid', type: 'number', default: 250000, min: 0, max: 25000000, step: 10000 },
        { key: 'rate', label: 'Interest Rate (% p.a.)', type: 'number', default: 9.2, min: 2, max: 24, step: 0.1 },
        { key: 'years', label: 'Loan Tenure (Years)', type: 'number', default: 5, min: 1, max: 10, step: 1 }
      ],
      compute: (v) => {
        const principal = Math.max(0, v.price - v.down), n = Math.round(v.years * 12);
        const { emi, totalPayment, totalInterest } = calcEMI(principal, v.rate, n);
        return {
          primary: { label: 'Monthly Vehicle EMI', val: `${fmtNum(Math.round(emi))} / mo`, sub: `Loan Financed: ${fmtNum(principal)}` },
          secondary: { label: 'Total Interest Cost', val: fmtNum(Math.round(totalInterest)), sub: `Over ${v.years} years @ ${v.rate}%`, accent: 'rose' },
          tertiary: { label: 'Total Auto Outflow', val: fmtNum(Math.round(totalPayment + v.down)), sub: `Includes ${fmtNum(v.down)} down payment` }
        };
      }
    },
    {
      id: 'personal-emi',
      category: 'loans',
      name: 'Personal Loan EMI Calculator',
      icon: 'fa-credit-card',
      desc: 'Estimate quick short-term personal loan EMIs and effective total cost.',
      formula: 'EMI = P × r × (1 + r)^n / ((1 + r)^n − 1) for short-term monthly tenure.',
      inputs: [
        { key: 'amount', label: 'Loan Amount', type: 'number', default: 300000, min: 10000, max: 10000000, step: 10000 },
        { key: 'rate', label: 'Interest Rate (% p.a.)', type: 'number', default: 13.5, min: 6, max: 36, step: 0.25 },
        { key: 'months', label: 'Tenure (Months)', type: 'number', default: 36, min: 3, max: 84, step: 3 }
      ],
      compute: (v) => {
        const n = Math.max(1, Math.round(v.months));
        const { emi, totalPayment, totalInterest } = calcEMI(v.amount, v.rate, n);
        return {
          primary: { label: 'Monthly Personal EMI', val: `${fmtNum(Math.round(emi))} / mo`, sub: `${n} months @ ${v.rate}% p.a.` },
          secondary: { label: 'Total Interest Payable', val: fmtNum(Math.round(totalInterest)), sub: `Interest Ratio: ${v.amount > 0 ? ((totalInterest / v.amount) * 100).toFixed(1) : 0}%`, accent: 'rose' },
          tertiary: { label: 'Total Repayment', val: fmtNum(Math.round(totalPayment)), sub: `Principal: ${fmtNum(v.amount)}` }
        };
      }
    },
    {
      id: 'mortgage',
      category: 'loans',
      name: 'International Mortgage (PITI)',
      icon: 'fa-building-columns',
      desc: 'Calculate US/UK/Global monthly PITI payment: Principal, Interest, Property Tax, and Home Insurance.',
      formula: 'Total Monthly = Mortgage P&I + (Home Price × Property Tax % / 12) + (Annual Insurance / 12)',
      inputs: [
        { key: 'price', label: 'Property Price ($ / £ / €)', type: 'number', default: 450000, min: 25000, max: 10000000, step: 5000 },
        { key: 'downPct', label: 'Down Payment (%)', type: 'number', default: 20, min: 0, max: 80, step: 1 },
        { key: 'rate', label: 'Mortgage Rate (% p.a.)', type: 'number', default: 6.5, min: 1, max: 15, step: 0.1 },
        { key: 'years', label: 'Loan Term (Years)', type: 'number', default: 30, min: 5, max: 40, step: 5 },
        { key: 'taxPct', label: 'Annual Property Tax (%)', type: 'number', default: 1.2, min: 0, max: 5, step: 0.1 },
        { key: 'ins', label: 'Annual Home Insurance', type: 'number', default: 1800, min: 0, max: 25000, step: 100 }
      ],
      compute: (v) => {
        const downAmt = v.price * (v.downPct / 100);
        const loan = Math.max(0, v.price - downAmt);
        const { emi, totalInterest } = calcEMI(loan, v.rate, v.years * 12);
        const monthlyTax = (v.price * (v.taxPct / 100)) / 12;
        const monthlyIns = v.ins / 12;
        const piti = emi + monthlyTax + monthlyIns;
        return {
          primary: { label: 'Total Monthly PITI Payment', val: `$${fmtUS(Math.round(piti))} / mo`, sub: `Principal & Interest: $${fmtUS(Math.round(emi))}/mo` },
          secondary: { label: 'Monthly Tax & Insurance', val: `$${fmtUS(Math.round(monthlyTax + monthlyIns))} / mo`, sub: `Tax $${fmtUS(Math.round(monthlyTax))} + Ins $${fmtUS(Math.round(monthlyIns))}` },
          tertiary: { label: 'Lifetime Mortgage Interest', val: `$${fmtUS(Math.round(totalInterest))}`, sub: `Loan: $${fmtUS(Math.round(loan))} (${100 - v.downPct}% LTV)`, accent: 'rose' }
        };
      }
    },
    {
      id: 'prepayment',
      category: 'loans',
      name: 'Loan Prepayment / Foreclosure',
      icon: 'fa-scissors',
      desc: 'Measure exact interest money and years saved by adding monthly extra EMIs or lumpsum prepayments.',
      formula: 'Simulates month-by-month amortization with extra monthly + yearly lumpsum principal reductions.',
      inputs: [
        { key: 'balance', label: 'Outstanding Loan Principal', type: 'number', default: 4000000, min: 10000, max: 500000000, step: 50000 },
        { key: 'rate', label: 'Interest Rate (% p.a.)', type: 'number', default: 8.75, min: 1, max: 25, step: 0.1 },
        { key: 'remMonths', label: 'Remaining Tenure (Months)', type: 'number', default: 180, min: 6, max: 360, step: 6 },
        { key: 'extraMonthly', label: 'Extra Monthly Prepayment', type: 'number', default: 10000, min: 0, max: 5000000, step: 1000 },
        { key: 'lumpSum', label: 'One-Time Lumpsum Today', type: 'number', default: 200000, min: 0, max: 50000000, step: 10000 }
      ],
      compute: (v) => {
        const r = v.rate / 12 / 100;
        const base = calcEMI(v.balance, v.rate, v.remMonths);
        let bal = Math.max(0, v.balance - v.lumpSum);
        let newInt = 0, newMos = 0;
        const targetPay = base.emi + Math.max(0, v.extraMonthly);
        while (bal > 1 && newMos < v.remMonths) {
          const interest = bal * r;
          const totalNeeded = bal + interest;
          if (targetPay >= totalNeeded) {
            newInt += interest;
            bal = 0;
            newMos++;
            break;
          }
          bal = totalNeeded - targetPay;
          newInt += interest;
          newMos++;
        }
        const intSaved = Math.max(0, base.totalInterest - newInt);
        const mosSaved = Math.max(0, v.remMonths - newMos);
        return {
          primary: { label: 'Total Interest Saved', val: fmtNum(Math.round(intSaved)), sub: `New payoff in ${(newMos / 12).toFixed(1)} yrs vs ${(v.remMonths / 12).toFixed(1)} yrs`, accent: 'neon' },
          secondary: { label: 'Loan Time Saved', val: `${mosSaved} Months (${(mosSaved / 12).toFixed(1)} Yrs)`, sub: `Regular EMI: ${fmtNum(Math.round(base.emi))}/mo` },
          tertiary: { label: 'New Total Interest', val: fmtNum(Math.round(newInt)), sub: `Down from ${fmtNum(Math.round(base.totalInterest))}` }
        };
      }
    },
    {
      id: 'loan-eligibility',
      category: 'loans',
      name: 'Loan Eligibility Calculator',
      icon: 'fa-check-double',
      desc: 'Find the maximum bank loan amount you qualify for based on monthly income and existing EMIs.',
      formula: 'Affordable EMI = Income × FOIR% − Existing EMIs; reversed into Max Principal.',
      inputs: [
        { key: 'income', label: 'Net Monthly In-Hand Income', type: 'number', default: 120000, min: 10000, max: 10000000, step: 5000 },
        { key: 'existingEmi', label: 'Existing Monthly EMIs', type: 'number', default: 15000, min: 0, max: 5000000, step: 1000 },
        { key: 'rate', label: 'Expected Loan Rate (% p.a.)', type: 'number', default: 8.6, min: 2, max: 20, step: 0.1 },
        { key: 'years', label: 'Tenure (Years)', type: 'number', default: 20, min: 1, max: 30, step: 1 },
        { key: 'foir', label: 'Bank FOIR Allowance (%)', type: 'number', default: 50, min: 30, max: 65, step: 5 }
      ],
      compute: (v) => {
        const maxEmi = Math.max(0, v.income * (v.foir / 100) - v.existingEmi);
        const r = v.rate / 12 / 100, n = Math.max(1, v.years * 12);
        const factor = Math.pow(1 + r, n);
        const maxLoan = r === 0 ? maxEmi * n : (maxEmi * (factor - 1)) / (r * factor);
        return {
          primary: { label: 'Max Eligible Loan Amount', val: fmtNum(Math.round(maxLoan)), sub: `At ${v.foir}% income-to-EMI cap`, accent: 'neon' },
          secondary: { label: 'Max Permissible Monthly EMI', val: `${fmtNum(Math.round(maxEmi))} / mo`, sub: `After deducting ${fmtNum(v.existingEmi)} existing EMIs` },
          tertiary: { label: 'Estimated Property Budget (80% LTV)', val: fmtNum(Math.round(maxLoan / 0.8)), sub: 'Assuming 20% down payment' }
        };
      }
    },

    // =========================================================================
    // 3. SALARY, TAX & BUSINESS CALCULATORS (12)
    // =========================================================================
    {
      id: 'ctc-inhand',
      category: 'business',
      name: 'CTC to In-Hand Salary Calculator',
      icon: 'fa-wallet',
      desc: 'Break down gross annual CTC into real monthly take-home pay after PF, gratuity & income tax.',
      formula: 'In-Hand = Gross CTC − Employer PF − Employee PF − New Regime Income Tax − Prof Tax',
      inputs: [
        { key: 'ctc', label: 'Annual Gross CTC (₹)', type: 'number', default: 1800000, min: 150000, max: 50000000, step: 25000 },
        { key: 'bonusPct', label: 'Performance Variable Bonus (%)', type: 'number', default: 10, min: 0, max: 40, step: 2 },
        { key: 'pfMode', label: 'EPF Structure', type: 'select', default: 'capped', options: [
          { value: 'capped', label: 'Statutory Cap (₹1,800/mo each)' },
          { value: 'basic12', label: '12% of Basic (40% CTC)' }
        ]}
      ],
      compute: (v) => {
        const ctc = Math.max(0, v.ctc);
        const fixedCtc = ctc * (1 - v.bonusPct / 100);
        const basic = fixedCtc * 0.40;
        const empPf = v.pfMode === 'capped' ? 21600 : basic * 0.12;
        const employerPf = empPf;
        const grossTaxable = Math.max(0, ctc - employerPf - 75000); // FY25-26 New Regime Rs 75k std ded
        let tax = 0;
        if (grossTaxable > 1200000) {
          if (grossTaxable > 400000) tax += Math.min(grossTaxable - 400000, 400000) * 0.05;
          if (grossTaxable > 800000) tax += Math.min(grossTaxable - 800000, 400000) * 0.10;
          if (grossTaxable > 1200000) tax += Math.min(grossTaxable - 1200000, 400000) * 0.15;
          if (grossTaxable > 1600000) tax += Math.min(grossTaxable - 1600000, 400000) * 0.20;
          if (grossTaxable > 2000000) tax += Math.min(grossTaxable - 2000000, 400000) * 0.25;
          if (grossTaxable > 2400000) tax += (grossTaxable - 2400000) * 0.30;
          tax *= 1.04; // 4% Health & Edu Cess
        }
        const profTax = 2400;
        const annualInHand = Math.max(0, ctc - employerPf - empPf - tax - profTax);
        const fixedMonthlyInHand = Math.max(0, (fixedCtc - employerPf - empPf - tax - profTax) / 12);
        return {
          primary: { label: 'Monthly Fixed In-Hand', val: `₹${fmtNum(Math.round(fixedMonthlyInHand))} / mo`, sub: `Annual Total Net: ₹${fmtNum(Math.round(annualInHand))}`, accent: 'neon' },
          secondary: { label: 'Annual Income Tax + Cess', val: `-₹${fmtNum(Math.round(tax))}`, sub: tax === 0 ? 'Zero Tax (New Regime Rebate)' : `Eff. Tax: ${((tax / (ctc || 1)) * 100).toFixed(1)}%`, accent: 'rose' },
          tertiary: { label: 'Total PF Contribution (Ee+Er)', val: `₹${fmtNum(Math.round(empPf * 2))} / yr`, sub: `Added directly to your EPF wealth` }
        };
      }
    },
    {
      id: 'income-tax',
      category: 'business',
      name: 'Income Tax (Old vs New Regime)',
      icon: 'fa-file-invoice-dollar',
      desc: 'Compare FY 2025-26 India New Tax Regime vs Old Tax Regime after Chapter VI-A deductions.',
      formula: 'New Regime: ₹75k Std Ded + Sec 87A zero-tax up to ₹12L | Old: ₹50k + 80C/80D/HRA.',
      inputs: [
        { key: 'income', label: 'Gross Annual Income (₹)', type: 'number', default: 1600000, min: 100000, max: 50000000, step: 25000 },
        { key: 'deductions', label: 'Old Regime Deductions (80C/80D/HRA/NPS)', type: 'number', default: 250000, min: 0, max: 2000000, step: 10000 }
      ],
      compute: (v) => {
        const g = Math.max(0, v.income);
        // New Regime FY25-26
        const newTaxable = Math.max(0, g - 75000);
        let newTax = 0;
        if (newTaxable > 1200000) {
          if (newTaxable > 400000) newTax += Math.min(newTaxable - 400000, 400000) * 0.05;
          if (newTaxable > 800000) newTax += Math.min(newTaxable - 800000, 400000) * 0.10;
          if (newTaxable > 1200000) newTax += Math.min(newTaxable - 1200000, 400000) * 0.15;
          if (newTaxable > 1600000) newTax += Math.min(newTaxable - 1600000, 400000) * 0.20;
          if (newTaxable > 2000000) newTax += Math.min(newTaxable - 2000000, 400000) * 0.25;
          if (newTaxable > 2400000) newTax += (newTaxable - 2400000) * 0.30;
          newTax *= 1.04;
        }
        // Old Regime
        const oldTaxable = Math.max(0, g - 50000 - Math.max(0, v.deductions));
        let oldTax = 0;
        if (oldTaxable > 500000) {
          if (oldTaxable > 250000) oldTax += Math.min(oldTaxable - 250000, 250000) * 0.05;
          if (oldTaxable > 500000) oldTax += Math.min(oldTaxable - 500000, 500000) * 0.20;
          if (oldTaxable > 1000000) oldTax += (oldTaxable - 1000000) * 0.30;
          oldTax *= 1.04;
        }
        const winner = newTax <= oldTax ? 'New Regime' : 'Old Regime';
        const diff = Math.abs(oldTax - newTax);
        return {
          primary: { label: `New Tax Regime Payable`, val: `₹${fmtNum(Math.round(newTax))}`, sub: `Taxable Income: ₹${fmtNum(Math.round(newTaxable))}` },
          secondary: { label: `Old Tax Regime Payable`, val: `₹${fmtNum(Math.round(oldTax))}`, sub: `Taxable Income: ₹${fmtNum(Math.round(oldTaxable))}` },
          tertiary: { label: `Recommended: ${winner}`, val: `Saves ₹${fmtNum(Math.round(diff))}`, sub: `Choose ${winner} for lower liability`, accent: 'neon' }
        };
      }
    },
    {
      id: 'hra',
      category: 'business',
      name: 'HRA Exemption Calculator',
      icon: 'fa-house-user',
      desc: 'Calculate tax-free House Rent Allowance (Sec 10(13A)) vs taxable HRA portion.',
      formula: 'Exempt HRA = Min(Actual HRA, 50%/40% Basic, Rent Paid − 10% Basic)',
      inputs: [
        { key: 'basic', label: 'Monthly Basic + DA (₹)', type: 'number', default: 60000, min: 1000, max: 2000000, step: 2000 },
        { key: 'hra', label: 'Monthly HRA Received (₹)', type: 'number', default: 25000, min: 0, max: 1000000, step: 1000 },
        { key: 'rent', label: 'Monthly Rent Paid (₹)', type: 'number', default: 28000, min: 0, max: 1000000, step: 1000 },
        { key: 'metro', label: 'City Category', type: 'select', default: '0.5', options: [
          { value: '0.5', label: 'Metro (Delhi, Mumbai, Kolkata, Chennai - 50%)' },
          { value: '0.4', label: 'Non-Metro (Bengaluru, Pune, Hyd, etc. - 40%)' }
        ]}
      ],
      compute: (v) => {
        const c1 = v.hra;
        const c2 = v.basic * (parseFloat(v.metro) || 0.4);
        const c3 = Math.max(0, v.rent - v.basic * 0.10);
        const monthlyExempt = Math.max(0, Math.min(c1, c2, c3));
        const annualExempt = monthlyExempt * 12;
        const annualTaxable = Math.max(0, (v.hra - monthlyExempt) * 12);
        return {
          primary: { label: 'Tax-Free HRA Exemption / Yr', val: `₹${fmtNum(Math.round(annualExempt))}`, sub: `₹${fmtNum(Math.round(monthlyExempt))} / month exempt`, accent: 'neon' },
          secondary: { label: 'Taxable HRA Portion / Yr', val: `₹${fmtNum(Math.round(annualTaxable))}`, sub: `Old Regime Sec 10(13A)` },
          tertiary: { label: 'Actual Annual HRA Received', val: `₹${fmtNum(Math.round(v.hra * 12))}`, sub: `${((annualExempt / Math.max(1, v.hra * 12)) * 100).toFixed(1)}% exempted` }
        };
      }
    },
    {
      id: 'gratuity',
      category: 'business',
      name: 'Gratuity Calculator',
      icon: 'fa-award',
      desc: 'Calculate statutory employer gratuity payout after 5+ continuous years of service.',
      formula: 'Gratuity = (15 × Last Drawn Basic+DA × Completed Years) / 26',
      inputs: [
        { key: 'salary', label: 'Last Drawn Monthly Basic + DA (₹)', type: 'number', default: 80000, min: 5000, max: 5000000, step: 2500 },
        { key: 'years', label: 'Years of Continuous Service', type: 'number', default: 7, min: 1, max: 45, step: 1 }
      ],
      compute: (v) => {
        const eligible = v.years >= 5;
        const amt = (15 * v.salary * v.years) / 26;
        return {
          primary: { label: 'Estimated Gratuity Payout', val: `₹${fmtNum(Math.round(amt))}`, sub: eligible ? 'Eligible (5+ years completed)' : 'Requires 5+ yrs for statutory payout', accent: eligible ? 'neon' : 'rose' },
          secondary: { label: 'Tax-Exempt Limit (Private)', val: `₹20,00,000`, sub: amt <= 2000000 ? '100% Tax-Free payout' : `Taxable excess: ₹${fmtNum(Math.round(amt - 2000000))}` },
          tertiary: { label: 'Accrual Per Year', val: `₹${fmtNum(Math.round((15 * v.salary) / 26))}`, sub: '15 days wage per completed year' }
        };
      }
    },
    {
      id: 'epf',
      category: 'business',
      name: 'EPF (Provident Fund) Calculator',
      icon: 'fa-vault',
      desc: 'Project your tax-free Employee Provident Fund retirement balance with annual increments.',
      formula: 'Compounds Employee (12%) + Employer EPF (3.67% portion) @ 8.25% annually.',
      inputs: [
        { key: 'basic', label: 'Current Monthly Basic + DA (₹)', type: 'number', default: 50000, min: 5000, max: 1000000, step: 2500 },
        { key: 'age', label: 'Current Age (Years)', type: 'number', default: 28, min: 18, max: 56, step: 1 },
        { key: 'hike', label: 'Annual Salary Increase (%)', type: 'number', default: 7, min: 0, max: 20, step: 1 },
        { key: 'rate', label: 'EPF Interest Rate (%)', type: 'number', default: 8.25, min: 6, max: 11, step: 0.05 }
      ],
      compute: (v) => {
        const yrs = Math.max(1, 58 - v.age);
        let balance = 0, totalContributed = 0, basic = v.basic;
        const monthlyRate = v.rate / 12 / 100;
        for (let y = 0; y < yrs; y++) {
          const monthlyAdd = basic * 0.12 + basic * 0.0367; // 12% Ee + 3.67% Er EPF
          for (let m = 0; m < 12; m++) {
            balance = (balance + monthlyAdd) * (1 + monthlyRate);
            totalContributed += monthlyAdd;
          }
          basic *= (1 + v.hike / 100);
        }
        const interest = Math.max(0, balance - totalContributed);
        return {
          primary: { label: 'EPF Corpus at Age 58', val: `₹${fmtNum(Math.round(balance))}`, sub: `Over ${yrs} working years`, accent: 'neon' },
          secondary: { label: 'Total EPF Deposits', val: `₹${fmtNum(Math.round(totalContributed))}`, sub: 'Employee + Employer EPF share' },
          tertiary: { label: 'Interest Accumulated', val: `+₹${fmtNum(Math.round(interest))}`, sub: `@ ${v.rate}% p.a. compounding` }
        };
      }
    },
    {
      id: 'salary-hike',
      category: 'business',
      name: 'Salary Hike / Appraisal Calculator',
      icon: 'fa-arrow-up-right-dots',
      desc: 'Calculate your new annual package, monthly jump, and percentage appraisal.',
      formula: 'New Salary = Current Salary × (1 + Hike% / 100)',
      inputs: [
        { key: 'current', label: 'Current Annual Salary / CTC', type: 'number', default: 1200000, min: 1000, max: 100000000, step: 25000 },
        { key: 'hikePct', label: 'Appraisal Hike (%)', type: 'number', default: 18, min: 0, max: 300, step: 1 }
      ],
      compute: (v) => {
        const inc = v.current * (v.hikePct / 100), next = v.current + inc;
        return {
          primary: { label: 'New Annual Salary', val: fmtNum(Math.round(next)), sub: `Up +${v.hikePct}% from ${fmtNum(v.current)}`, accent: 'neon' },
          secondary: { label: 'Annual Increment Amount', val: `+${fmtNum(Math.round(inc))} / yr`, sub: 'Gross annual jump' },
          tertiary: { label: 'Monthly Pre-Tax Boost', val: `+${fmtNum(Math.round(inc / 12))} / mo`, sub: `New monthly gross: ${fmtNum(Math.round(next / 12))}` }
        };
      }
    },
    {
      id: 'gst',
      category: 'business',
      name: 'GST Calculator (India)',
      icon: 'fa-receipt',
      desc: 'Add or reverse-extract Indian GST (5%, 12%, 18%, 28%) with CGST + SGST split.',
      formula: 'Add: Total = Base × (1 + GST%) | Remove: Base = Total / (1 + GST%)',
      inputs: [
        { key: 'amount', label: 'Amount (₹)', type: 'number', default: 10000, min: 1, max: 100000000, step: 100 },
        { key: 'slab', label: 'GST Rate Slab', type: 'select', default: '18', options: [
          { value: '5', label: '5% GST (Essentials / Dining)' },
          { value: '12', label: '12% GST (Standard Goods)' },
          { value: '18', label: '18% GST (IT, SaaS & Services)' },
          { value: '28', label: '28% GST (Luxury / Auto)' }
        ]},
        { key: 'mode', label: 'Calculation Mode', type: 'select', default: 'add', options: [
          { value: 'add', label: 'GST Exclusive (Add GST to Base)' },
          { value: 'remove', label: 'GST Inclusive (Extract GST from Total)' }
        ]}
      ],
      compute: (v) => {
        const rate = parseFloat(v.slab) || 18;
        let base, gstAmt, total;
        if (v.mode === 'add') {
          base = v.amount;
          gstAmt = base * (rate / 100);
          total = base + gstAmt;
        } else {
          total = v.amount;
          base = total / (1 + rate / 100);
          gstAmt = total - base;
        }
        return {
          primary: { label: v.mode === 'add' ? 'Total Invoice (Incl. GST)' : 'Original Base Price (Excl. GST)', val: `₹${fmtUS(v.mode === 'add' ? total : base, 2)}`, sub: `${rate}% GST slab applied`, accent: 'neon' },
          secondary: { label: `Total GST (${rate}%)`, val: `₹${fmtUS(gstAmt, 2)}`, sub: `CGST ₹${fmtUS(gstAmt / 2, 2)} + SGST ₹${fmtUS(gstAmt / 2, 2)}` },
          tertiary: { label: v.mode === 'add' ? 'Base Amount' : 'Total Inclusive Price', val: `₹${fmtUS(v.mode === 'add' ? base : total, 2)}`, sub: `IGST: ₹${fmtUS(gstAmt, 2)}` }
        };
      }
    },
    {
      id: 'vat',
      category: 'business',
      name: 'VAT / Sales Tax Calculator (Global)',
      icon: 'fa-globe',
      desc: 'Add or strip international VAT (UK 20%, EU 19-21%, UAE 5%) or US/Canada Sales Tax.',
      formula: 'Add: Gross = Net × (1 + Tax%) | Extract: Net = Gross / (1 + Tax%)',
      inputs: [
        { key: 'amount', label: 'Price Amount ($ / £ / €)', type: 'number', default: 1000, min: 1, max: 100000000, step: 50 },
        { key: 'rate', label: 'VAT / Sales Tax Rate (%)', type: 'number', default: 20, min: 0, max: 40, step: 0.5 },
        { key: 'mode', label: 'Tax Mode', type: 'select', default: 'add', options: [
          { value: 'add', label: 'Exclusive (Add VAT / Sales Tax)' },
          { value: 'remove', label: 'Inclusive (Extract VAT / Sales Tax)' }
        ]}
      ],
      compute: (v) => {
        let net, tax, gross;
        if (v.mode === 'add') {
          net = v.amount; tax = net * (v.rate / 100); gross = net + tax;
        } else {
          gross = v.amount; net = gross / (1 + v.rate / 100); tax = gross - net;
        }
        return {
          primary: { label: v.mode === 'add' ? 'Gross Price (Incl. Tax)' : 'Net Price (Excl. Tax)', val: fmtUS(v.mode === 'add' ? gross : net, 2), sub: `Rate: ${v.rate}%`, accent: 'neon' },
          secondary: { label: `Tax Component (${v.rate}%)`, val: fmtUS(tax, 2), sub: 'Payable to tax authority' },
          tertiary: { label: v.mode === 'add' ? 'Net Amount' : 'Total Gross Amount', val: fmtUS(v.mode === 'add' ? net : gross, 2), sub: 'Invoice reference value' }
        };
      }
    },
    {
      id: 'profit-margin',
      category: 'business',
      name: 'Profit Margin & Markup Calculator',
      icon: 'fa-chart-pie',
      desc: 'Convert between Gross Margin % and Markup % from your Cost Price and Selling Price.',
      formula: 'Margin % = (Profit / Selling Price) × 100  |  Markup % = (Profit / Cost Price) × 100',
      inputs: [
        { key: 'cost', label: 'Cost Price (COGS)', type: 'number', default: 600, min: 0.01, max: 100000000, step: 25 },
        { key: 'sell', label: 'Selling Price (Revenue)', type: 'number', default: 1000, min: 0.01, max: 100000000, step: 25 }
      ],
      compute: (v) => {
        const profit = v.sell - v.cost;
        const margin = v.sell > 0 ? (profit / v.sell) * 100 : 0;
        const markup = v.cost > 0 ? (profit / v.cost) * 100 : 0;
        return {
          primary: { label: 'Net Profit Margin', val: `${margin.toFixed(2)}%`, sub: profit >= 0 ? 'Healthy gross profit margin' : 'Selling below cost!', accent: profit >= 0 ? 'neon' : 'rose' },
          secondary: { label: 'Net Profit Per Unit', val: `${profit >= 0 ? '+' : ''}${fmtUS(profit, 2)}`, sub: 'Selling Price minus Cost Price' },
          tertiary: { label: 'Price Markup %', val: `${markup.toFixed(2)}%`, sub: `Cost-to-Price multiplier: ${(v.sell / (v.cost || 1)).toFixed(2)}x` }
        };
      }
    },
    {
      id: 'discount',
      category: 'business',
      name: 'Discount Calculator',
      icon: 'fa-tags',
      desc: 'Calculate final sale price and total savings with optional stacked coupon discounts.',
      formula: 'After Primary = List × (1 − D1%); Final = After Primary × (1 − D2%)',
      inputs: [
        { key: 'price', label: 'Original List Price (MRP)', type: 'number', default: 5000, min: 1, max: 100000000, step: 100 },
        { key: 'd1', label: 'Store Sale Discount (%)', type: 'number', default: 25, min: 0, max: 100, step: 1 },
        { key: 'd2', label: 'Extra Coupon Discount (%)', type: 'number', default: 10, min: 0, max: 100, step: 1 }
      ],
      compute: (v) => {
        const p1 = v.price * (1 - v.d1 / 100);
        const finalPrice = p1 * (1 - v.d2 / 100);
        const saved = Math.max(0, v.price - finalPrice);
        const effPct = v.price > 0 ? (saved / v.price) * 100 : 0;
        return {
          primary: { label: 'Final Payable Price', val: fmtUS(finalPrice, 2), sub: `Effective Discount: ${effPct.toFixed(1)}% off`, accent: 'neon' },
          secondary: { label: 'Total Money Saved', val: fmtUS(saved, 2), sub: `List price was ${fmtUS(v.price, 2)}` },
          tertiary: { label: 'Price Before Coupon', val: fmtUS(p1, 2), sub: `After initial ${v.d1}% off` }
        };
      }
    },
    {
      id: 'hourly-rate',
      category: 'business',
      name: 'Freelance Hourly Rate Calculator',
      icon: 'fa-stopwatch',
      desc: 'Fix your ideal B2B hourly, day, and monthly retainer rate after taxes and PTO buffer.',
      formula: 'Gross Annual = (Monthly Net × 12 × (1 + Buffer%)) / (1 − Tax%); Hourly = Gross / (Hrs/Wk × 48)',
      inputs: [
        { key: 'netMo', label: 'Target Monthly Net In-Hand ($)', type: 'number', default: 4000, min: 300, max: 100000, step: 100 },
        { key: 'taxPct', label: 'Contractor Tax Slab (e.g. India 15%)', type: 'number', default: 15, min: 0, max: 50, step: 1 },
        { key: 'hrsWk', label: 'Billable Hours / Week', type: 'number', default: 35, min: 5, max: 70, step: 1 },
        { key: 'bufPct', label: 'PTO & Health Buffer (%)', type: 'number', default: 12, min: 0, max: 45, step: 1 }
      ],
      compute: (v) => {
        const annualNet = v.netMo * 12 * (1 + v.bufPct / 100);
        const annualGross = annualNet / Math.max(0.25, 1 - v.taxPct / 100);
        const hourly = annualGross / (Math.max(1, v.hrsWk) * 48);
        return {
          primary: { label: 'Recommended Hourly Rate', val: `$${hourly.toFixed(2)} / hr`, sub: `₹${fmtNum(Math.round(hourly / 0.012))} / hr INR approx`, accent: 'neon' },
          secondary: { label: '8h Day Rate & Monthly Retainer', val: `$${fmtUS(Math.round(hourly * 8))}/day`, sub: `Monthly Gross: $${fmtUS(Math.round(annualGross / 12))}/mo` },
          tertiary: { label: 'Annual Gross Billing Target', val: `$${fmtUS(Math.round(annualGross))}`, sub: `Includes $${fmtUS(Math.round(annualGross * (v.taxPct / 100)))} tax reserve` }
        };
      }
    },
    {
      id: 'currency-converter',
      category: 'business',
      name: 'Currency Converter (21 Currencies)',
      icon: 'fa-money-bill-transfer',
      desc: 'Convert instantly across 21 major global & remote-hiring currencies using benchmark FX rates.',
      formula: 'Converted = Amount × (Source Rate to USD / Target Rate to USD)',
      inputs: [
        { key: 'amount', label: 'Amount to Convert', type: 'number', default: 1000, min: 0, max: 1000000000, step: 50 },
        { key: 'from', label: 'From Currency', type: 'select', default: 'USD', options: CURRENCY_KEYS.map(c => ({ value: c, label: `${c} (${(typeof PPP_DATA !== 'undefined' && PPP_DATA.currencies[c]?.name) || c})` })) },
        { key: 'to', label: 'To Currency', type: 'select', default: 'INR', options: CURRENCY_KEYS.map(c => ({ value: c, label: `${c} (${(typeof PPP_DATA !== 'undefined' && PPP_DATA.currencies[c]?.name) || c})` })) }
      ],
      compute: (v) => {
        const map = (typeof PPP_DATA !== 'undefined' && PPP_DATA.currencies) ? PPP_DATA.currencies : { USD: { rateToUSD: 1, symbol: '$' }, INR: { rateToUSD: 0.012, symbol: '₹' } };
        const src = map[v.from] || { rateToUSD: 1, symbol: '' };
        const dst = map[v.to] || { rateToUSD: 1, symbol: '' };
        const rate = (src.rateToUSD || 1) / (dst.rateToUSD || 1);
        const converted = v.amount * rate;
        return {
          primary: { label: `Converted (${v.to})`, val: `${dst.symbol}${fmtUS(converted, 2)}`, sub: `1 ${v.from} = ${rate.toFixed(4)} ${v.to}`, accent: 'neon' },
          secondary: { label: `Inverse Exchange Rate`, val: `1 ${v.to} = ${(1 / (rate || 1)).toFixed(4)} ${v.from}`, sub: 'Mid-market benchmark cross-rate' },
          tertiary: { label: 'USD Equivalent', val: `$${fmtUS(v.amount * (src.rateToUSD || 1), 2)}`, sub: `Source: ${src.symbol}${fmtUS(v.amount, 2)} ${v.from}` }
        };
      }
    },

    // =========================================================================
    // 4. HEALTH, FITNESS & LIFESTYLE CALCULATORS (9)
    // =========================================================================
    {
      id: 'bmi',
      category: 'health',
      name: 'BMI (Body Mass Index)',
      icon: 'fa-weight-scale',
      desc: 'Check your Body Mass Index category (Underweight, Normal, Overweight, Obese) and ideal weight band.',
      formula: 'BMI = Weight (kg) / [Height (m)]²',
      inputs: [
        { key: 'height', label: 'Height (cm)', type: 'number', default: 173, min: 80, max: 250, step: 1 },
        { key: 'weight', label: 'Weight (kg)', type: 'number', default: 70, min: 20, max: 300, step: 0.5 }
      ],
      compute: (v) => {
        const hm = Math.max(0.5, v.height / 100);
        const bmi = v.weight / (hm * hm);
        let status = 'Normal Weight', accent = 'neon';
        if (bmi < 18.5) { status = 'Underweight'; accent = 'sky'; }
        else if (bmi >= 25 && bmi < 30) { status = 'Overweight'; accent = 'amber'; }
        else if (bmi >= 30) { status = 'Obese Class'; accent = 'rose'; }
        const minHealthy = 18.5 * hm * hm, maxHealthy = 24.9 * hm * hm;
        return {
          primary: { label: 'Your Body Mass Index', val: bmi.toFixed(1), sub: `WHO Status: ${status}`, accent },
          secondary: { label: 'Healthy Weight Range', val: `${minHealthy.toFixed(1)} - ${maxHealthy.toFixed(1)} kg`, sub: `For ${v.height} cm height` },
          tertiary: { label: 'Target Adjustment', val: v.weight > maxHealthy ? `-${(v.weight - maxHealthy).toFixed(1)} kg` : v.weight < minHealthy ? `+${(minHealthy - v.weight).toFixed(1)} kg` : 'On Target ✓', sub: 'Distance from 18.5–24.9 BMI zone' }
        };
      }
    },
    {
      id: 'tdee',
      category: 'health',
      name: 'Calorie (TDEE) Calculator',
      icon: 'fa-fire-flame-curved',
      desc: 'Find exact daily calories needed to maintain weight, cut fat safely, or build lean muscle.',
      formula: 'TDEE = Mifflin-St Jeor BMR × Activity Multiplier (1.2 to 1.9)',
      inputs: [
        { key: 'gender', label: 'Biological Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
        { key: 'age', label: 'Age (Years)', type: 'number', default: 28, min: 12, max: 100, step: 1 },
        { key: 'height', label: 'Height (cm)', type: 'number', default: 173, min: 100, max: 240, step: 1 },
        { key: 'weight', label: 'Weight (kg)', type: 'number', default: 72, min: 30, max: 250, step: 1 },
        { key: 'activity', label: 'Activity Level', type: 'select', default: '1.55', options: [
          { value: '1.2', label: 'Sedentary (Desk Job, Little Exercise)' },
          { value: '1.375', label: 'Lightly Active (1-3 days/wk)' },
          { value: '1.55', label: 'Moderately Active (3-5 days/wk)' },
          { value: '1.725', label: 'Very Active (6-7 days/wk)' },
          { value: '1.9', label: 'Athlete / Heavy Physical Work' }
        ]}
      ],
      compute: (v) => {
        const s = v.gender === 'male' ? 5 : -161;
        const bmr = 10 * v.weight + 6.25 * v.height - 5 * v.age + s;
        const tdee = bmr * (parseFloat(v.activity) || 1.55);
        return {
          primary: { label: 'Maintenance Calories (TDEE)', val: `${fmtNum(Math.round(tdee))} kcal/day`, sub: `Basal BMR: ${fmtNum(Math.round(bmr))} kcal`, accent: 'neon' },
          secondary: { label: 'Fat Loss Target (-0.5 kg/wk)', val: `${fmtNum(Math.round(Math.max(1200, tdee - 500)))} kcal/day`, sub: '500 kcal sustainable daily deficit' },
          tertiary: { label: 'Lean Muscle Gain (+0.35 kg/wk)', val: `${fmtNum(Math.round(tdee + 350))} kcal/day`, sub: '+350 kcal clean surplus' }
        };
      }
    },
    {
      id: 'bmr',
      category: 'health',
      name: 'BMR (Basal Metabolic Rate)',
      icon: 'fa-heart-pulse',
      desc: 'Calculate calories your body burns automatically at complete rest just to sustain vital functions.',
      formula: 'Mifflin-St Jeor: BMR = 10×Weight(kg) + 6.25×Height(cm) − 5×Age + (+5 Male / −161 Female)',
      inputs: [
        { key: 'gender', label: 'Biological Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
        { key: 'age', label: 'Age (Years)', type: 'number', default: 28, min: 12, max: 100, step: 1 },
        { key: 'height', label: 'Height (cm)', type: 'number', default: 173, min: 100, max: 240, step: 1 },
        { key: 'weight', label: 'Weight (kg)', type: 'number', default: 72, min: 30, max: 250, step: 1 }
      ],
      compute: (v) => {
        const bmr = 10 * v.weight + 6.25 * v.height - 5 * v.age + (v.gender === 'male' ? 5 : -161);
        return {
          primary: { label: 'Daily Resting Burn (BMR)', val: `${fmtNum(Math.round(bmr))} kcal/day`, sub: `${(bmr / 24).toFixed(1)} kcal burned every hour at rest`, accent: 'neon' },
          secondary: { label: 'Sedentary Desk Estimate', val: `${fmtNum(Math.round(bmr * 1.2))} kcal/day`, sub: 'BMR × 1.2 minimal movement' },
          tertiary: { label: 'Weekly Resting Baseline', val: `${fmtNum(Math.round(bmr * 7))} kcal/wk`, sub: 'Do not diet below your BMR long-term' }
        };
      }
    },
    {
      id: 'macro',
      category: 'health',
      name: 'Macro (Protein, Carbs, Fat)',
      icon: 'fa-drumstick-bite',
      desc: 'Split your daily calorie goal into exact grams of Protein, Carbohydrates, and Healthy Fats.',
      formula: 'Protein = 4 kcal/g  |  Carbs = 4 kcal/g  |  Fat = 9 kcal/g',
      inputs: [
        { key: 'calories', label: 'Daily Calorie Target (kcal)', type: 'number', default: 2200, min: 1000, max: 7000, step: 50 },
        { key: 'goal', label: 'Nutrition Split Goal', type: 'select', default: 'balanced', options: [
          { value: 'balanced', label: 'Balanced Fitness (30% P / 40% C / 30% F)' },
          { value: 'fatloss', label: 'High-Protein Fat Loss (40% P / 30% C / 30% F)' },
          { value: 'muscle', label: 'Lean Bulk / Muscle (30% P / 45% C / 25% F)' },
          { value: 'keto', label: 'Low-Carb / Keto (25% P / 5% C / 70% F)' }
        ]}
      ],
      compute: (v) => {
        const splits = { balanced: [0.30, 0.40, 0.30], fatloss: [0.40, 0.30, 0.30], muscle: [0.30, 0.45, 0.25], keto: [0.25, 0.05, 0.70] };
        const [p, c, f] = splits[v.goal] || splits.balanced;
        const pg = (v.calories * p) / 4, cg = (v.calories * c) / 4, fg = (v.calories * f) / 9;
        return {
          primary: { label: 'Daily Protein Target', val: `${Math.round(pg)}g / day`, sub: `${Math.round(v.calories * p)} kcal (${p * 100}%)`, accent: 'neon' },
          secondary: { label: 'Daily Carbohydrates', val: `${Math.round(cg)}g / day`, sub: `${Math.round(v.calories * c)} kcal (${c * 100}%)` },
          tertiary: { label: 'Daily Healthy Fats', val: `${Math.round(fg)}g / day`, sub: `${Math.round(v.calories * f)} kcal (${f * 100}%)` }
        };
      }
    },
    {
      id: 'ideal-weight',
      category: 'health',
      name: 'Ideal Body Weight Calculator',
      icon: 'fa-person',
      desc: 'Find your clinically recommended ideal body weight using Devine Formula & WHO Healthy BMI band.',
      formula: 'Devine: Men 50 + 2.3×(in − 60) kg  |  Women 45.5 + 2.3×(in − 60) kg',
      inputs: [
        { key: 'gender', label: 'Biological Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
        { key: 'height', label: 'Height (cm)', type: 'number', default: 173, min: 120, max: 230, step: 1 }
      ],
      compute: (v) => {
        const inches = v.height / 2.54;
        const base = v.gender === 'male' ? 50 : 45.5;
        const devine = Math.max(35, base + 2.3 * (inches - 60));
        const hm = v.height / 100;
        const minW = 18.5 * hm * hm, maxW = 24.9 * hm * hm;
        return {
          primary: { label: 'Devine Ideal Weight', val: `${devine.toFixed(1)} kg`, sub: `${(devine * 2.20462).toFixed(1)} lbs`, accent: 'neon' },
          secondary: { label: 'Healthy BMI Weight Range', val: `${minW.toFixed(1)} - ${maxW.toFixed(1)} kg`, sub: 'WHO optimal longevity bracket' },
          tertiary: { label: 'Height Reference', val: `${v.height} cm`, sub: `${Math.floor(inches / 12)} ft ${Math.round(inches % 12)} in` }
        };
      }
    },
    {
      id: 'body-fat',
      category: 'health',
      name: 'Body Fat Percentage (US Navy)',
      icon: 'fa-ruler',
      desc: 'Estimate body fat percentage, fat mass, and lean muscle mass using simple tape measurements.',
      formula: 'US Navy Circumference Log10 Formula (Height, Neck, Waist, & Hip for females)',
      inputs: [
        { key: 'gender', label: 'Biological Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
        { key: 'weight', label: 'Weight (kg)', type: 'number', default: 75, min: 30, max: 250, step: 0.5 },
        { key: 'height', label: 'Height (cm)', type: 'number', default: 175, min: 100, max: 240, step: 1 },
        { key: 'neck', label: 'Neck Circumference (cm)', type: 'number', default: 38, min: 20, max: 70, step: 0.5 },
        { key: 'waist', label: 'Waist Circumference (cm)', type: 'number', default: 84, min: 45, max: 180, step: 0.5 },
        { key: 'hip', label: 'Hip (cm - Required for Female)', type: 'number', default: 96, min: 50, max: 180, step: 0.5 }
      ],
      compute: (v) => {
        let bf = 18;
        if (v.gender === 'male') {
          const diff = Math.max(5, v.waist - v.neck);
          bf = 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(Math.max(100, v.height))) - 450;
        } else {
          const diff = Math.max(10, v.waist + v.hip - v.neck);
          bf = 495 / (1.29579 - 0.35004 * Math.log10(diff) + 0.22100 * Math.log10(Math.max(100, v.height))) - 450;
        }
        bf = Math.min(60, Math.max(3, bf));
        const fatMass = v.weight * (bf / 100);
        const leanMass = v.weight - fatMass;
        return {
          primary: { label: 'Estimated Body Fat %', val: `${bf.toFixed(1)}%`, sub: v.gender === 'male' ? (bf <= 17 ? 'Fitness / Athletic' : bf <= 24 ? 'Acceptable' : 'High Body Fat') : (bf <= 24 ? 'Fitness / Athletic' : bf <= 31 ? 'Acceptable' : 'High Body Fat'), accent: 'neon' },
          secondary: { label: 'Lean Muscle & Bone Mass', val: `${leanMass.toFixed(1)} kg`, sub: 'Fat-free body weight' },
          tertiary: { label: 'Total Fat Mass', val: `${fatMass.toFixed(1)} kg`, sub: `Out of ${v.weight} kg total` }
        };
      }
    },
    {
      id: 'water-intake',
      category: 'health',
      name: 'Daily Water Intake Calculator',
      icon: 'fa-glass-water',
      desc: 'Calculate exact daily hydration target in liters and glasses from weight, workouts & climate.',
      formula: 'Base = Weight(kg) × 0.033 L + Exercise(min)/30 × 0.35 L + Climate Adjustment',
      inputs: [
        { key: 'weight', label: 'Body Weight (kg)', type: 'number', default: 70, min: 20, max: 250, step: 1 },
        { key: 'exercise', label: 'Daily Workout / Exercise (Mins)', type: 'number', default: 45, min: 0, max: 300, step: 15 },
        { key: 'climate', label: 'Climate / Weather', type: 'select', default: '0.4', options: [
          { value: '0', label: 'Cool / Air-Conditioned Indoors' },
          { value: '0.4', label: 'Warm / Indian Summer (+0.4L)' },
          { value: '0.8', label: 'Hot & Humid Outdoors (+0.8L)' }
        ]}
      ],
      compute: (v) => {
        const baseL = v.weight * 0.033;
        const exL = (v.exercise / 30) * 0.35;
        const totalL = baseL + exL + (parseFloat(v.climate) || 0);
        const glasses = Math.round((totalL * 1000) / 250);
        return {
          primary: { label: 'Daily Hydration Goal', val: `${totalL.toFixed(2)} Liters`, sub: `~${glasses} standard glasses (250ml each)`, accent: 'neon' },
          secondary: { label: 'Base Body Requirement', val: `${baseL.toFixed(2)} L / day`, sub: 'For basic metabolic function' },
          tertiary: { label: 'Workout Replacement', val: `+${exL.toFixed(2)} L`, sub: `For ${v.exercise} mins daily activity` }
        };
      }
    },
    {
      id: 'pregnancy',
      category: 'health',
      name: 'Pregnancy Due Date Calculator',
      icon: 'fa-baby-carriage',
      desc: 'Estimate delivery due date, current gestational week, and trimester from your Last Menstrual Period.',
      formula: "Naegele's Rule: Due Date = LMP + 280 Days + (Cycle Length − 28 Days)",
      inputs: [
        { key: 'lmp', label: 'First Day of Last Period (LMP)', type: 'date', default: shiftDaysISO(-70) },
        { key: 'cycle', label: 'Average Cycle Length (Days)', type: 'number', default: 28, min: 20, max: 45, step: 1 }
      ],
      compute: (v) => {
        const lmpDate = new Date((v.lmp || shiftDaysISO(-70)) + 'T00:00:00');
        const adj = (v.cycle || 28) - 28;
        const due = new Date(lmpDate.getTime());
        due.setDate(due.getDate() + 280 + adj);
        const now = new Date();
        const diffDays = Math.max(0, Math.floor((now - lmpDate) / 86400000));
        const weeks = Math.floor(diffDays / 7), remDays = diffDays % 7;
        const trimester = weeks < 13 ? '1st Trimester' : weeks < 27 ? '2nd Trimester' : '3rd Trimester';
        const daysLeft = Math.max(0, Math.ceil((due - now) / 86400000));
        return {
          primary: { label: 'Estimated Due Date', val: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), sub: `${daysLeft} days remaining`, accent: 'neon' },
          secondary: { label: 'Current Gestational Age', val: `${weeks}w ${remDays}d`, sub: `${trimester}` },
          tertiary: { label: 'Progress Completed', val: `${Math.min(100, Math.round((diffDays / 280) * 100))}%`, sub: `Out of 40-week term` }
        };
      }
    },
    {
      id: 'ovulation',
      category: 'health',
      name: 'Ovulation & Fertility Window',
      icon: 'fa-calendar-heart',
      desc: 'Track peak ovulation day, 6-day fertile window, and next expected cycle start date.',
      formula: 'Ovulation Day ≈ Cycle Start + (Cycle Length − 14 Days); Fertile Window = Ovulation −5 to 0 days.',
      inputs: [
        { key: 'lmp', label: 'First Day of Last Period', type: 'date', default: shiftDaysISO(-7) },
        { key: 'cycle', label: 'Average Cycle Length (Days)', type: 'number', default: 28, min: 21, max: 42, step: 1 }
      ],
      compute: (v) => {
        const start = new Date((v.lmp || shiftDaysISO(-7)) + 'T00:00:00');
        const len = v.cycle || 28;
        const ovDay = new Date(start.getTime()); ovDay.setDate(ovDay.getDate() + (len - 14));
        const fertStart = new Date(ovDay.getTime()); fertStart.setDate(fertStart.getDate() - 5);
        const nextPeriod = new Date(start.getTime()); nextPeriod.setDate(nextPeriod.getDate() + len);
        const fmtD = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return {
          primary: { label: 'Estimated Peak Ovulation Day', val: fmtD(ovDay), sub: `Cycle Day ${len - 14}`, accent: 'neon' },
          secondary: { label: '6-Day Fertile Window', val: `${fmtD(fertStart)} - ${fmtD(ovDay)}`, sub: 'Highest conception probability' },
          tertiary: { label: 'Next Expected Period', val: fmtD(nextPeriod), sub: `Based on ${len}-day cycle` }
        };
      }
    },

    // =========================================================================
    // 5. DATE, TIME, MATH & DAILY UTILITY CALCULATORS (10)
    // =========================================================================
    {
      id: 'age',
      category: 'utility',
      name: 'Exact Age Calculator',
      icon: 'fa-cake-candles',
      desc: 'Calculate exact chronological age in years, months, days, total hours & next birthday countdown.',
      formula: 'Calendar-exact Year / Month / Day delta accounting for leap years and month lengths.',
      inputs: [
        { key: 'dob', label: 'Date of Birth', type: 'date', default: '1998-05-15' },
        { key: 'asOf', label: 'Calculate Age On', type: 'date', default: todayISO() }
      ],
      compute: (v) => {
        const dob = new Date((v.dob || '1998-05-15') + 'T00:00:00');
        const target = new Date((v.asOf || todayISO()) + 'T00:00:00');
        if (target < dob) {
          return {
            primary: { label: 'Exact Age', val: 'Invalid Dates', sub: 'Target date must be after birth date', accent: 'rose' },
            secondary: { label: 'Days Lived', val: '0 Days', sub: '-' },
            tertiary: { label: 'Next Birthday', val: '-', sub: '-' }
          };
        }
        let yrs = target.getFullYear() - dob.getFullYear();
        let mos = target.getMonth() - dob.getMonth();
        let days = target.getDate() - dob.getDate();
        if (days < 0) {
          mos -= 1;
          const prevMonthDays = new Date(target.getFullYear(), target.getMonth(), 0).getDate();
          days += prevMonthDays;
        }
        if (mos < 0) { yrs -= 1; mos += 12; }
        const totalDays = Math.floor((target - dob) / 86400000);
        const nextBday = new Date(target.getFullYear(), dob.getMonth(), dob.getDate());
        if (nextBday <= target) nextBday.setFullYear(nextBday.getFullYear() + 1);
        const daysToBday = Math.ceil((nextBday - target) / 86400000);
        return {
          primary: { label: 'Exact Chronological Age', val: `${yrs} Yrs, ${mos} Mos, ${days} Days`, sub: `Born ${dob.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`, accent: 'neon' },
          secondary: { label: 'Total Lifetime Duration', val: `${fmtNum(totalDays)} Days`, sub: `${fmtNum(totalDays * 24)} Hours lived` },
          tertiary: { label: 'Next Birthday Countdown', val: `${daysToBday} Days Left`, sub: `Turns ${yrs + 1} on ${nextBday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` }
        };
      }
    },
    {
      id: 'date-diff',
      category: 'utility',
      name: 'Date Difference Calculator',
      icon: 'fa-calendar-days',
      desc: 'Count exact days, weeks, months, and Monday-Friday working days between any two dates.',
      formula: 'Exact Epoch Day Difference + Weekday Iteration Count',
      inputs: [
        { key: 'd1', label: 'Start Date', type: 'date', default: todayISO() },
        { key: 'd2', label: 'End Date', type: 'date', default: shiftDaysISO(90) }
      ],
      compute: (v) => {
        const a = new Date((v.d1 || todayISO()) + 'T00:00:00');
        const b = new Date((v.d2 || shiftDaysISO(90)) + 'T00:00:00');
        const start = a <= b ? a : b, end = a <= b ? b : a;
        const totalDays = Math.round((end - start) / 86400000);
        let workdays = 0;
        const cur = new Date(start.getTime());
        const limit = Math.min(totalDays, 36500);
        for (let i = 0; i < limit; i++) {
          const day = cur.getDay();
          if (day !== 0 && day !== 6) workdays++;
          cur.setDate(cur.getDate() + 1);
        }
        return {
          primary: { label: 'Total Calendar Days', val: `${fmtNum(totalDays)} Days`, sub: `${(totalDays / 7).toFixed(1)} Weeks (~${(totalDays / 30.437).toFixed(1)} Mos)`, accent: 'neon' },
          secondary: { label: 'Business Weekdays (Mon-Fri)', val: `${fmtNum(workdays)} Workdays`, sub: `Excludes ${fmtNum(Math.max(0, totalDays - workdays))} weekend days` },
          tertiary: { label: 'Total Hours', val: `${fmtNum(totalDays * 24)} Hours`, sub: `${fmtNum(totalDays * 1440)} Minutes` }
        };
      }
    },
    {
      id: 'percentage',
      category: 'utility',
      name: 'Percentage Calculator',
      icon: 'fa-percent',
      desc: 'Solve X% of Y, what % X is of Y, and Percentage Increase / Decrease instantly.',
      formula: 'Value = (X / 100) × Y  |  Change % = ((New − Old) / Old) × 100',
      inputs: [
        { key: 'mode', label: 'Calculation Type', type: 'select', default: 'of', options: [
          { value: 'of', label: 'What is X% of Y?' },
          { value: 'iswhat', label: 'X is what % of Y?' },
          { value: 'change', label: '% Change from X (Old) to Y (New)' }
        ]},
        { key: 'x', label: 'Value X', type: 'number', default: 18, min: -100000000, max: 100000000, step: 1 },
        { key: 'y', label: 'Value Y', type: 'number', default: 2500, min: -100000000, max: 100000000, step: 1 }
      ],
      compute: (v) => {
        let mainVal = '0', sub = '', secVal = '0';
        if (v.mode === 'of') {
          const res = (v.x / 100) * v.y;
          mainVal = fmtUS(res, 2);
          sub = `${v.x}% of ${fmtUS(v.y, 2)}`;
          secVal = `Remaining: ${fmtUS(v.y - res, 2)}`;
        } else if (v.mode === 'iswhat') {
          const pct = v.y !== 0 ? (v.x / v.y) * 100 : 0;
          mainVal = `${pct.toFixed(2)}%`;
          sub = `${fmtUS(v.x, 2)} out of ${fmtUS(v.y, 2)}`;
          secVal = `Ratio: 1 : ${(v.y / (v.x || 1)).toFixed(2)}`;
        } else {
          const chg = v.x !== 0 ? ((v.y - v.x) / Math.abs(v.x)) * 100 : 0;
          mainVal = `${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%`;
          sub = chg >= 0 ? 'Percentage Increase' : 'Percentage Decrease';
          secVal = `Delta: ${v.y - v.x >= 0 ? '+' : ''}${fmtUS(v.y - v.x, 2)}`;
        }
        return {
          primary: { label: 'Result', val: mainVal, sub, accent: 'neon' },
          secondary: { label: 'Breakdown', val: secVal, sub: 'Instant bidirectional check' },
          tertiary: { label: 'Inputs Summary', val: `X=${v.x}, Y=${v.y}`, sub: 'Real-time evaluation' }
        };
      }
    },
    {
      id: 'cgpa',
      category: 'utility',
      name: 'CGPA to Percentage / 4.0 GPA',
      icon: 'fa-graduation-cap',
      desc: 'Convert Indian/University 10-point CGPA into exact Percentage and International 4.0 US GPA.',
      formula: 'CBSE/Standard % = CGPA × 9.5  |  Global GPA (4.0) ≈ (CGPA / 10) × 4.0',
      inputs: [
        { key: 'cgpa', label: 'CGPA Score (0 - 10 Scale)', type: 'number', default: 8.6, min: 0, max: 10, step: 0.1 },
        { key: 'mult', label: 'University Conversion Factor', type: 'select', default: '9.5', options: [
          { value: '9.5', label: 'CBSE / Standard Indian (× 9.5)' },
          { value: '10', label: 'Direct Scale / Engineering (× 10.0)' },
          { value: '9.0', label: 'Conservative Factor (× 9.0)' }
        ]}
      ],
      compute: (v) => {
        const c = Math.min(10, Math.max(0, v.cgpa)), m = parseFloat(v.mult) || 9.5;
        const pct = Math.min(100, c * m);
        const gpa4 = (c / 10) * 4.0;
        const division = pct >= 75 ? 'First Class with Distinction' : pct >= 60 ? 'First Class Division' : pct >= 50 ? 'Second Class' : 'Pass';
        return {
          primary: { label: 'Converted Percentage', val: `${pct.toFixed(2)}%`, sub: `${division}`, accent: 'neon' },
          secondary: { label: 'Est. US / Global 4.0 GPA', val: `${gpa4.toFixed(2)} / 4.00`, sub: 'For international MS/MBA applications' },
          tertiary: { label: 'Input CGPA & Scale', val: `${c.toFixed(2)} / 10`, sub: `Multiplier: ×${m}` }
        };
      }
    },
    {
      id: 'unit-converter',
      category: 'utility',
      name: 'Universal Unit Converter',
      icon: 'fa-ruler-combined',
      desc: 'Convert Lengths, Weights, Areas, Speeds, and Temperatures (cm-to-ft, kg-to-lbs, C-to-F).',
      formula: 'Normalized Base-SI Cross Conversion',
      inputs: [
        { key: 'dim', label: 'Measurement Dimension', type: 'select', default: 'length', options: [
          { value: 'length', label: 'Length (m, km, cm, ft, in, mi)' },
          { value: 'weight', label: 'Weight (kg, g, lbs, oz, ton)' },
          { value: 'area', label: 'Area (sq ft, sq m, acre, hectare)' },
          { value: 'speed', label: 'Speed (km/h, mph, m/s)' },
          { value: 'temp', label: 'Temperature (Celsius °C ↔ Fahrenheit °F)' }
        ]},
        { key: 'val', label: 'Input Value', type: 'number', default: 10, min: -100000, max: 100000000, step: 1 },
        { key: 'fromUnit', label: 'From Unit (cm / kg / sqft / kmh / C)', type: 'text', default: 'ft' },
        { key: 'toUnit', label: 'To Unit (ft / lbs / sqm / mph / F)', type: 'text', default: 'cm' }
      ],
      compute: (v) => {
        const dim = v.dim || 'length';
        if (dim === 'temp') {
          const isC = String(v.fromUnit || 'C').toLowerCase().startsWith('c');
          const res = isC ? (v.val * 9) / 5 + 32 : ((v.val - 32) * 5) / 9;
          return {
            primary: { label: 'Converted Temperature', val: `${res.toFixed(2)} °${isC ? 'F' : 'C'}`, sub: `${v.val} °${isC ? 'C' : 'F'} converted`, accent: 'neon' },
            secondary: { label: 'Kelvin Equivalent', val: `${((isC ? v.val : res) + 273.15).toFixed(2)} K`, sub: 'Absolute thermodynamic scale' },
            tertiary: { label: 'Tip', val: 'Type "C" or "F"', sub: 'In From Unit field' }
          };
        }
        const table = UNIT_SYSTEMS[dim] || UNIT_SYSTEMS.length;
        const keys = Object.keys(table);
        const fKey = table[v.fromUnit] ? v.fromUnit : keys[0];
        const tKey = table[v.toUnit] ? v.toUnit : keys[Math.min(1, keys.length - 1)];
        const inBase = v.val * table[fKey].toBase;
        const out = inBase / table[tKey].toBase;
        return {
          primary: { label: `Result (${tKey})`, val: `${fmtUS(out, 4)} ${tKey}`, sub: `${v.val} ${fKey} = ${fmtUS(out, 4)} ${tKey}`, accent: 'neon' },
          secondary: { label: 'Supported Units for ' + dim, val: keys.join(', '), sub: 'Type any unit code above' },
          tertiary: { label: '1 Unit Ratio', val: `1 ${fKey} = ${(table[fKey].toBase / table[tKey].toBase).toFixed(4)} ${tKey}`, sub: 'Exact conversion factor' }
        };
      }
    },
    {
      id: 'fuel-cost',
      category: 'utility',
      name: 'Fuel Cost & Mileage Calculator',
      icon: 'fa-gas-pump',
      desc: 'Estimate exact petrol/diesel/EV trip fuel cost, liters consumed, and per-km running cost.',
      formula: 'Fuel Needed = Distance / Mileage  |  Trip Cost = Fuel Needed × Fuel Price',
      inputs: [
        { key: 'dist', label: 'Total Trip Distance (km)', type: 'number', default: 450, min: 1, max: 50000, step: 10 },
        { key: 'mileage', label: 'Vehicle Mileage (km / Liter)', type: 'number', default: 18, min: 1, max: 150, step: 0.5 },
        { key: 'price', label: 'Fuel Price (per Liter)', type: 'number', default: 104, min: 10, max: 500, step: 1 }
      ],
      compute: (v) => {
        const liters = v.dist / Math.max(0.5, v.mileage);
        const cost = liters * v.price;
        return {
          primary: { label: 'Total Trip Fuel Cost', val: `₹${fmtNum(Math.round(cost))}`, sub: `Round-trip cost: ₹${fmtNum(Math.round(cost * 2))}`, accent: 'neon' },
          secondary: { label: 'Total Fuel Required', val: `${liters.toFixed(2)} Liters`, sub: `For ${v.dist} km @ ${v.mileage} km/L` },
          tertiary: { label: 'Running Cost Per km', val: `₹${(cost / Math.max(1, v.dist)).toFixed(2)} / km`, sub: `Fuel price: ₹${v.price}/L` }
        };
      }
    },
    {
      id: 'electricity-bill',
      category: 'utility',
      name: 'Electricity Bill Calculator',
      icon: 'fa-bolt',
      desc: 'Estimate monthly & daily kWh electricity units consumed and bill cost for ACs, PCs, and home appliances.',
      formula: 'Monthly kWh (Units) = (Watts × Qty × Hours/Day × Days) / 1,000',
      inputs: [
        { key: 'watts', label: 'Appliance Power Rating (Watts)', type: 'number', default: 1500, min: 1, max: 50000, step: 50 },
        { key: 'qty', label: 'Number of Units / Appliances', type: 'number', default: 1, min: 1, max: 100, step: 1 },
        { key: 'hours', label: 'Daily Usage Hours', type: 'number', default: 8, min: 0.5, max: 24, step: 0.5 },
        { key: 'tariff', label: 'Electricity Tariff Rate (per kWh Unit)', type: 'number', default: 8, min: 1, max: 50, step: 0.5 }
      ],
      compute: (v) => {
        const dailyKwh = (v.watts * v.qty * v.hours) / 1000;
        const monthlyKwh = dailyKwh * 30;
        const monthlyBill = monthlyKwh * v.tariff;
        return {
          primary: { label: 'Estimated Monthly Bill', val: `₹${fmtNum(Math.round(monthlyBill))} / mo`, sub: `Annual estimate: ₹${fmtNum(Math.round(monthlyBill * 12))}/yr`, accent: 'neon' },
          secondary: { label: 'Monthly Power Consumed', val: `${monthlyKwh.toFixed(1)} kWh (Units)`, sub: `${dailyKwh.toFixed(2)} Units / day` },
          tertiary: { label: 'Per-Hour Running Cost', val: `₹${((v.watts * v.qty / 1000) * v.tariff).toFixed(2)} / hr`, sub: `Tariff: ₹${v.tariff}/unit` }
        };
      }
    },
    {
      id: 'timezone',
      category: 'utility',
      name: 'Global Time Zone Converter',
      icon: 'fa-clock',
      desc: 'Convert remote meeting times seamlessly between India (IST), US (EST/PST), UK, Europe, UAE & APAC.',
      formula: 'Target Minutes = Source Hour/Min − Source UTC Offset + Target UTC Offset',
      inputs: [
        { key: 'hour', label: 'Meeting Hour (0 - 23, 24h Format)', type: 'number', default: 20, min: 0, max: 23, step: 1 },
        { key: 'min', label: 'Minute (0 - 59)', type: 'number', default: 30, min: 0, max: 59, step: 15 },
        { key: 'fromTz', label: 'From Time Zone', type: 'select', default: 'IST', options: TIMEZONES.map(t => ({ value: t.id, label: t.label })) },
        { key: 'toTz', label: 'To Time Zone', type: 'select', default: 'EST', options: TIMEZONES.map(t => ({ value: t.id, label: t.label })) }
      ],
      compute: (v) => {
        const src = TIMEZONES.find(t => t.id === v.fromTz) || TIMEZONES[0];
        const dst = TIMEZONES.find(t => t.id === v.toTz) || TIMEZONES[8];
        const srcMins = Math.min(23, Math.max(0, v.hour)) * 60 + Math.min(59, Math.max(0, v.min));
        const diffMin = dst.offsetMin - src.offsetMin;
        let dstTotal = srcMins + diffMin;
        let dayShift = 'Same Day';
        if (dstTotal < 0) { dstTotal += 1440; dayShift = 'Previous Day (-1d)'; }
        else if (dstTotal >= 1440) { dstTotal -= 1440; dayShift = 'Next Day (+1d)'; }
        const h24 = Math.floor(dstTotal / 60), m = dstTotal % 60;
        const ampm = h24 >= 12 ? 'PM' : 'AM';
        const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
        const diffHrs = (diffMin / 60).toFixed(1);
        return {
          primary: { label: `Local Time in ${dst.id}`, val: `${h12}:${String(m).padStart(2, '0')} ${ampm}`, sub: `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')} (24h) • ${dayShift}`, accent: 'neon' },
          secondary: { label: 'Time Zone Difference', val: `${diffMin >= 0 ? '+' : ''}${diffHrs} Hours`, sub: `${dst.id} relative to ${src.id}` },
          tertiary: { label: `Source Time (${src.id})`, val: `${String(v.hour).padStart(2, '0')}:${String(v.min).padStart(2, '0')}`, sub: src.label }
        };
      }
    },
    {
      id: 'password',
      category: 'utility',
      name: 'Strong Password Generator',
      icon: 'fa-key',
      desc: 'Generate cryptographically secure, high-entropy passwords locally in your browser (never sent online).',
      formula: 'Entropy (bits) = Length × log2(Character Pool Size) using Web Crypto CSPRNG.',
      inputs: [
        { key: 'length', label: 'Password Length (8 - 64)', type: 'number', default: 16, min: 8, max: 64, step: 1 },
        { key: 'upper', label: 'Include Uppercase (A-Z)', type: 'select', default: 'yes', options: [{ value: 'yes', label: 'Yes (A-Z)' }, { value: 'no', label: 'No' }] },
        { key: 'nums', label: 'Include Numbers (0-9)', type: 'select', default: 'yes', options: [{ value: 'yes', label: 'Yes (0-9)' }, { value: 'no', label: 'No' }] },
        { key: 'syms', label: 'Include Special Symbols (!@#$%)', type: 'select', default: 'yes', options: [{ value: 'yes', label: 'Yes (!@#$%^&*)' }, { value: 'no', label: 'No' }] }
      ],
      compute: (v) => {
        let pool = 'abcdefghijklmnopqrstuvwxyz';
        if (v.upper !== 'no') pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (v.nums !== 'no') pool += '0123456789';
        if (v.syms !== 'no') pool += '!@#$%^&*()-_=+[]{}';
        const len = Math.min(64, Math.max(8, Math.round(v.length || 16)));
        let pwd = '';
        if (window.crypto && window.crypto.getRandomValues) {
          const arr = new Uint32Array(len);
          window.crypto.getRandomValues(arr);
          for (let i = 0; i < len; i++) pwd += pool[arr[i] % pool.length];
        } else {
          for (let i = 0; i < len; i++) pwd += pool[Math.floor(Math.random() * pool.length)];
        }
        const entropy = len * Math.log2(pool.length);
        return {
          primary: { label: 'Generated Secure Password', val: pwd, sub: `${len} characters • Client-side CSPRNG`, accent: 'neon', copyable: true },
          secondary: { label: 'Password Entropy', val: `${Math.round(entropy)} Bits`, sub: entropy >= 80 ? 'Very Strong (Unbreakable)' : entropy >= 60 ? 'Strong' : 'Moderate' },
          tertiary: { label: 'Pool Complexity', val: `${pool.length} Chars`, sub: 'Click "Generate New" or adjust length' }
        };
      }
    },
    {
      id: 'tip-split',
      category: 'utility',
      name: 'Tip & Bill Split Calculator',
      icon: 'fa-utensils',
      desc: 'Split restaurant bills, service charges, and tips evenly across friends in seconds.',
      formula: 'Per Person = [Bill × (1 + Tip% / 100)] / Number of People',
      inputs: [
        { key: 'bill', label: 'Total Restaurant Bill', type: 'number', default: 3600, min: 1, max: 10000000, step: 50 },
        { key: 'tipPct', label: 'Tip / Service Charge (%)', type: 'number', default: 10, min: 0, max: 50, step: 1 },
        { key: 'people', label: 'Split Between (People)', type: 'number', default: 4, min: 1, max: 100, step: 1 }
      ],
      compute: (v) => {
        const people = Math.max(1, Math.round(v.people || 1));
        const tip = v.bill * (v.tipPct / 100);
        const total = v.bill + tip;
        const perPerson = total / people;
        return {
          primary: { label: 'Each Person Pays', val: fmtUS(perPerson, 2), sub: `Split equally across ${people} people`, accent: 'neon' },
          secondary: { label: 'Total Bill + Tip', val: fmtUS(total, 2), sub: `Includes ${fmtUS(tip, 2)} tip (${v.tipPct}%)` },
          tertiary: { label: 'Tip Per Person', val: fmtUS(tip / people, 2), sub: `Base bill/person: ${fmtUS(v.bill / people, 2)}` }
        };
      }
    }
  ];

  // ===========================================================================
  // UI Renderer for Category Hubs & All-Calculators Directory
  // ===========================================================================
  function initCalculatorSuiteApp() {
    const appRoot = document.getElementById('calc-suite-app');
    if (!appRoot) return;

    const pageCat = appRoot.getAttribute('data-calc-category') || 'all';
    const availableCalcs = pageCat === 'all'
      ? CALCULATORS
      : CALCULATORS.filter(c => c.category === pageCat);

    if (availableCalcs.length === 0) return;

    const pillGrid = document.getElementById('suite-tool-pills');
    const searchInput = document.getElementById('suite-tool-search');
    const activeTitle = document.getElementById('suite-active-title');
    const activeDesc = document.getElementById('suite-active-desc');
    const activeFormula = document.getElementById('suite-active-formula');
    const inputsGrid = document.getElementById('suite-inputs-grid');
    const outputsGrid = document.getElementById('suite-outputs-grid');
    const ratioWrap = document.getElementById('suite-ratio-wrap');
    const actionBar = document.getElementById('suite-action-bar');

    // Determine initial tool from URL ?tool=<id>
    const urlParams = new URLSearchParams(window.location.search);
    const paramTool = urlParams.get('tool');
    let activeCalc = availableCalcs.find(c => c.id === paramTool) || availableCalcs[0];

    const stateValues = {};
    const getDefaults = (calc) => {
      const vals = {};
      calc.inputs.forEach(inp => {
        vals[inp.key] = inp.default;
      });
      return vals;
    };

    const escapeHtml = (str) => String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

    function renderPills(filter = '') {
      if (!pillGrid) return;
      const q = filter.toLowerCase().trim();
      const list = q
        ? availableCalcs.filter(c => c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.id.includes(q))
        : availableCalcs;

      if (list.length === 0) {
        pillGrid.innerHTML = `<div class="col-span-full text-xs text-slate-400 py-3">No matching calculator found for "${escapeHtml(filter)}".</div>`;
        return;
      }

      pillGrid.innerHTML = list.map(c => {
        const isActive = c.id === activeCalc.id;
        return `
          <button type="button" data-tool-id="${c.id}" class="suite-pill-btn text-left px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer min-w-0 ${
            isActive
              ? 'bg-[#1D2A42] text-white border-[#38BDF8] shadow-md'
              : 'bg-[#0B0F19]/80 text-slate-300 border-[#26334D] hover:border-[#38BDF8]/50 hover:text-white'
          }">
            <i class="fa-solid ${c.icon} ${isActive ? 'text-[#A3E635]' : 'text-[#38BDF8]'} text-xs shrink-0"></i>
            <span class="truncate">${escapeHtml(c.name)}</span>
          </button>
        `;
      }).join('');
    }

    function renderOutputs() {
      if (!outputsGrid) return;
      const vals = stateValues[activeCalc.id] || getDefaults(activeCalc);
      const res = activeCalc.compute(vals);

      const accentColor = (acc) => {
        if (acc === 'neon') return 'text-[#A3E635]';
        if (acc === 'rose') return 'text-rose-400';
        if (acc === 'amber') return 'text-amber-400';
        if (acc === 'sky') return 'text-[#38BDF8]';
        return 'text-white';
      };

      outputsGrid.innerHTML = [res.primary, res.secondary, res.tertiary].map((card, idx) => `
        <div class="p-4 sm:p-5 rounded-xl ${
          idx === 0
            ? 'bg-gradient-to-br from-[#161F30] to-[#1D2A42] border border-[#A3E635]/40'
            : 'bg-[#0B0F19]/85 border border-[#26334D]'
        } space-y-1.5 min-w-0">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono block">${escapeHtml(card.label)}</span>
          <div class="text-xl sm:text-2xl font-black font-mono break-all ${accentColor(card.accent)}">${escapeHtml(card.val)}</div>
          <div class="text-xs text-slate-400">${escapeHtml(card.sub)}</div>
        </div>
      `).join('');

      if (ratioWrap) {
        if (res.ratio) {
          const left = Math.min(98, Math.max(2, res.ratio.leftPct));
          ratioWrap.classList.remove('hidden');
          ratioWrap.innerHTML = `
            <div class="space-y-1.5">
              <div class="flex justify-between text-[11px] font-mono text-slate-300">
                <span>${escapeHtml(res.ratio.leftLabel)}: <strong>${left.toFixed(1)}%</strong></span>
                <span>${escapeHtml(res.ratio.rightLabel)}: <strong class="text-[#A3E635]">${(100 - left).toFixed(1)}%</strong></span>
              </div>
              <div class="w-full h-2.5 rounded-full bg-[#0B0F19] overflow-hidden flex border border-[#26334D]">
                <div class="bg-[#38BDF8] h-full" style="width: ${left}%;"></div>
                <div class="bg-[#A3E635] h-full" style="width: ${100 - left}%;"></div>
              </div>
            </div>
          `;
        } else {
          ratioWrap.classList.add('hidden');
          ratioWrap.innerHTML = '';
        }
      }

      if (actionBar) {
        actionBar.classList.remove('hidden');
        const summaryLines = [
          `${activeCalc.name} — CalcEquator`,
          `${res.primary.label}: ${res.primary.val} (${res.primary.sub})`,
          `${res.secondary.label}: ${res.secondary.val}`,
          `${res.tertiary.label}: ${res.tertiary.val}`
        ].join(' | ');

        actionBar.innerHTML = `
          ${res.primary.copyable ? `
            <button type="button" id="suite-regen-btn" class="px-3.5 py-2 rounded-lg bg-[#1D2A42] hover:bg-[#26334D] text-white border border-[#38BDF8]/50 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-rotate text-[#38BDF8]"></i> <span>Generate New</span>
            </button>
            <button type="button" id="suite-copy-btn" data-copy-val="${escapeHtml(res.primary.val)}" class="px-3.5 py-2 rounded-lg btn-neon-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-copy"></i> <span>Copy Password</span>
            </button>
          ` : `
            <button type="button" id="suite-copy-btn" data-copy-val="${escapeHtml(summaryLines)}" class="px-3.5 py-2 rounded-lg btn-neon-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-copy"></i> <span>Copy Result Summary</span>
            </button>
          `}
          <button type="button" id="suite-reset-btn" class="px-3.5 py-2 rounded-lg bg-[#0B0F19] hover:bg-[#1D2A42] text-slate-300 hover:text-white border border-[#26334D] text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors">
            <i class="fa-solid fa-rotate-left text-[#38BDF8]"></i> <span>Reset Defaults</span>
          </button>
        `;
      }
    }

    function trackRecentTool(calcId) {
      try {
        const raw = (localStorage.getItem('calcequator_recent_tools') || localStorage.getItem('payequator_recent_tools'));
        let arr = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(arr)) arr = [];
        arr = [calcId, ...arr.filter(id => id !== calcId)].slice(0, 4);
        localStorage.setItem('calcequator_recent_tools', JSON.stringify(arr));
      } catch {}
    }

    function renderRecentBar() {
      const recentWrap = document.getElementById('suite-recent-bar');
      if (!recentWrap) return;
      try {
        const raw = (localStorage.getItem('calcequator_recent_tools') || localStorage.getItem('payequator_recent_tools'));
        const ids = raw ? JSON.parse(raw) : [];
        const matches = ids.map(id => availableCalcs.find(c => c.id === id)).filter(Boolean);
        if (matches.length <= 1) {
          recentWrap.classList.add('hidden');
          return;
        }
        recentWrap.classList.remove('hidden');
        recentWrap.innerHTML = `<span class="text-[10px] font-mono uppercase tracking-wider text-slate-400 mr-1 shrink-0">Recent:</span>` +
          matches.map(c => `
            <button type="button" data-recent-id="${c.id}" class="quick-chip px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${c.id === activeCalc.id ? 'border-[#A3E635]' : ''}">
              <i class="fa-solid ${c.icon} text-[#38BDF8] text-[10px]"></i>
              <span>${escapeHtml(c.name)}</span>
            </button>
          `).join('');
      } catch {
        recentWrap.classList.add('hidden');
      }
    }

    function renderActiveCalculator() {
      if (!stateValues[activeCalc.id]) {
        stateValues[activeCalc.id] = getDefaults(activeCalc);
      }
      const vals = stateValues[activeCalc.id];

      if (activeTitle) activeTitle.innerHTML = `<i class="fa-solid ${activeCalc.icon} text-[#A3E635] mr-2"></i><span>${escapeHtml(activeCalc.name)}</span>`;
      if (activeDesc) activeDesc.textContent = activeCalc.desc;
      if (activeFormula) activeFormula.textContent = activeCalc.formula;

      if (inputsGrid) {
        inputsGrid.innerHTML = activeCalc.inputs.map(inp => {
          const val = vals[inp.key];
          if (inp.type === 'select') {
            return `
              <div class="space-y-1.5 min-w-0">
                <label for="sc-inp-${inp.key}" class="block text-xs font-semibold text-slate-300">${escapeHtml(inp.label)}</label>
                <select id="sc-inp-${inp.key}" data-inp-key="${inp.key}" class="w-full bg-[#161F30] text-white border border-[#26334D] rounded-lg px-3 py-2 text-xs font-bold outline-none focus:border-[#38BDF8] cursor-pointer">
                  ${inp.options.map(opt => `<option value="${escapeHtml(opt.value)}" ${String(val) === String(opt.value) ? 'selected' : ''}>${escapeHtml(opt.label)}</option>`).join('')}
                </select>
              </div>
            `;
          }
          if (inp.type === 'date' || inp.type === 'text') {
            return `
              <div class="space-y-1.5 min-w-0">
                <label for="sc-inp-${inp.key}" class="block text-xs font-semibold text-slate-300">${escapeHtml(inp.label)}</label>
                <input type="${inp.type}" id="sc-inp-${inp.key}" data-inp-key="${inp.key}" value="${escapeHtml(val)}" class="w-full bg-[#161F30] text-white border border-[#26334D] rounded-lg px-3 py-2 text-xs font-mono font-bold outline-none focus:border-[#38BDF8]">
              </div>
            `;
          }
          return `
            <div class="space-y-1.5 min-w-0">
              <label for="sc-inp-${inp.key}" class="block text-xs font-semibold text-slate-300">${escapeHtml(inp.label)}</label>
              <input type="number" id="sc-inp-${inp.key}" data-inp-key="${inp.key}" value="${val}" min="${inp.min}" max="${inp.max}" step="${inp.step}" class="w-full bg-[#161F30] text-white border border-[#26334D] rounded-lg px-3 py-2 text-xs font-mono font-bold outline-none focus:border-[#A3E635]">
            </div>
          `;
        }).join('');
      }

      trackRecentTool(activeCalc.id);
      renderRecentBar();
      renderPills(searchInput ? searchInput.value : '');
      renderOutputs();
    }

    const recentWrapEl = document.getElementById('suite-recent-bar');
    if (recentWrapEl) {
      recentWrapEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-recent-id]');
        if (!btn) return;
        const found = availableCalcs.find(c => c.id === btn.getAttribute('data-recent-id'));
        if (!found) return;
        activeCalc = found;
        const u = new URL(window.location.href);
        u.searchParams.set('tool', activeCalc.id);
        window.history.replaceState({}, '', u.toString());
        renderActiveCalculator();
      });
    }

    // Event Delegation on Pill Selector
    if (pillGrid) {
      pillGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tool-id]');
        if (!btn) return;
        const nextId = btn.getAttribute('data-tool-id');
        const found = availableCalcs.find(c => c.id === nextId);
        if (!found) return;
        activeCalc = found;
        const u = new URL(window.location.href);
        u.searchParams.set('tool', activeCalc.id);
        window.history.replaceState({}, '', u.toString());
        renderActiveCalculator();
        const cardAnchor = document.getElementById('suite-calculator-stage');
        if (cardAnchor && window.innerWidth <= 640) {
          cardAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    // Debounced Input Handler
    let inputTimer;
    if (inputsGrid) {
      const handleInp = (e) => {
        const target = e.target.closest('[data-inp-key]');
        if (!target) return;
        const key = target.getAttribute('data-inp-key');
        const schema = activeCalc.inputs.find(i => i.key === key);
        if (!schema) return;
        if (schema.type === 'number') {
          stateValues[activeCalc.id][key] = parseFloat(target.value) || 0;
        } else {
          stateValues[activeCalc.id][key] = target.value;
        }
        renderOutputs();
      };
      inputsGrid.addEventListener('input', (e) => {
        clearTimeout(inputTimer);
        inputTimer = setTimeout(() => handleInp(e), 90);
      });
      inputsGrid.addEventListener('change', handleInp);
    }

    // Search Filter
    if (searchInput) {
      let searchTimer;
      searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => renderPills(e.target.value), 80);
      });
    }

    // Copy / Regenerate / Reset Action Bar
    if (actionBar) {
      actionBar.addEventListener('click', (e) => {
        if (e.target.closest('#suite-regen-btn')) {
          renderOutputs();
        }
        if (e.target.closest('#suite-reset-btn')) {
          stateValues[activeCalc.id] = getDefaults(activeCalc);
          renderActiveCalculator();
          return;
        }
        const copyBtn = e.target.closest('#suite-copy-btn');
        if (copyBtn) {
          const val = copyBtn.getAttribute('data-copy-val');
          if (val && navigator.clipboard) {
            navigator.clipboard.writeText(val).then(() => {
              copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> <span>Copied!</span>';
              setTimeout(() => renderOutputs(), 1500);
            });
          }
        }
      });
    }

    // Master Directory Cards if present (calculators.html)
    const dirContainer = document.getElementById('master-directory-grid');
    if (dirContainer) {
      const pageMap = {
        finance: 'finance-calculators.html',
        loans: 'loan-emi-calculators.html',
        business: 'salary-tax-business-calculators.html',
        health: 'health-fitness-calculators.html',
        utility: 'daily-utility-calculators.html'
      };
      const bentoBorderMap = {
        finance: 'bento-lime',
        loans: 'bento-sky',
        business: 'bento-emerald',
        health: 'bento-rose',
        utility: 'bento-amber'
      };
      const renderDirectory = (q = '') => {
        const clean = q.toLowerCase().trim();
        dirContainer.innerHTML = Object.keys(CATEGORY_META).map(catKey => {
          const meta = CATEGORY_META[catKey];
          const items = CALCULATORS.filter(c => c.category === catKey && (!clean || c.name.toLowerCase().includes(clean) || c.desc.toLowerCase().includes(clean)));
          if (items.length === 0) return '';
          return `
            <div class="glass-panel p-4 sm:p-6 space-y-4 ${bentoBorderMap[catKey] || ''}">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#26334D] pb-3">
                <div>
                  <h2 class="text-lg sm:text-xl font-bold text-white">${meta.title}</h2>
                  <span class="text-xs font-mono ${meta.color}">${meta.badge}</span>
                </div>
                <a href="${pageMap[catKey]}" class="text-xs font-bold text-[#38BDF8] hover:underline flex items-center gap-1 shrink-0">
                  <span>Open Dedicated Hub</span> <i class="fa-solid fa-arrow-right text-[10px]"></i>
                </a>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                ${items.map(c => `
                  <a href="${pageMap[catKey]}?tool=${c.id}" class="bento-hover-card p-3.5 rounded-xl bg-[#0B0F19]/85 border border-[#26334D] hover:border-[#A3E635]/60 flex items-start gap-3 group min-w-0">
                    <div class="w-8 h-8 rounded-lg bg-[#161F30] border border-[#26334D] flex items-center justify-center shrink-0">
                      <i class="fa-solid ${c.icon} ${meta.color} text-xs"></i>
                    </div>
                    <div class="min-w-0">
                      <div class="text-xs font-bold text-white group-hover:text-[#A3E635] transition-colors truncate">${escapeHtml(c.name)}</div>
                      <p class="text-[11px] text-slate-400 mt-0.5 line-clamp-2">${escapeHtml(c.desc)}</p>
                    </div>
                  </a>
                `).join('')}
              </div>
            </div>
          `;
        }).join('');
      };
      renderDirectory();
      const dirSearch = document.getElementById('master-dir-search');
      if (dirSearch) {
        let dirTimer;
        dirSearch.addEventListener('input', (e) => {
          clearTimeout(dirTimer);
          dirTimer = setTimeout(() => renderDirectory(e.target.value), 80);
        });
      }
    }

    renderActiveCalculator();
  }

  document.addEventListener('DOMContentLoaded', initCalculatorSuiteApp);
})();
