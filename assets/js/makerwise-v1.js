/* MakerWise Hub v1 - All 16 Interactive Job-Pricing Calculators + Hub Search/Tabs + GA4 Events */
(function () {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  const searchInput = document.getElementById('hub-search');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const cards = document.querySelectorAll('.card[data-cat]');
  let activeCat = 'all';

  function filterCards() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    cards.forEach((c) => {
      const matchCat = activeCat === 'all' || c.dataset.cat === activeCat;
      const matchText = !q || c.textContent.toLowerCase().includes(q);
      c.style.display = matchCat && matchText ? '' : 'none';
    });
  }
  if (searchInput) searchInput.addEventListener('input', filterCards);
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCat = btn.dataset.cat || 'all';
      filterCards();
    });
  });

  const $ = (id) => document.getElementById(id);
  const num = (id, fb = 0) => {
    const el = $(id);
    if (!el) return fb;
    const v = parseFloat(el.value);
    return Number.isFinite(v) ? v : fb;
  };
  const money = (v) => (v < 0 ? '-$' + Math.abs(v).toFixed(2) : '$' + v.toFixed(2));
  const pct = (v) => v.toFixed(1) + '%';

  const calcRoot = document.querySelector('.calc-layout[data-calc]');
  if (!calcRoot) return;
  const calcId = calcRoot.dataset.calc;
  let fired = false;

  function setOut(main, sub, r1, r2, r3, r4, note, isNeg = false) {
    const mEl = $('res-main');
    if (mEl) {
      mEl.textContent = main;
      mEl.classList.toggle('negative', isNeg);
    }
    if ($('res-sub')) $('res-sub').textContent = sub;
    if ($('r1')) $('r1').textContent = r1;
    if ($('r2')) $('r2').textContent = r2;
    if ($('r3')) $('r3').textContent = r3;
    if ($('r4')) $('r4').textContent = r4;
    if ($('res-note')) $('res-note').textContent = note;
  }

  function runCalc() {
    switch (calcId) {
      case '3d-print-cost-calculator': {
        const grams = num('grams', 140), spool = num('spool', 22), hrs = num('hrs', 5.5);
        const watts = num('watts', 180), kwh = num('kwh', 0.16), fail = num('fail', 10) / 100;
        const dep = num('dep', 0.45), labor = num('labor', 4), mult = num('mult', 3.0);
        const mat = (grams / 1000) * spool;
        const elec = (watts / 1000) * hrs * kwh;
        const wear = hrs * dep;
        const baseCost = (mat + elec + wear) * (1 + fail) + labor;
        const price = baseCost * mult;
        const profit = price - baseCost;
        const margin = price > 0 ? (profit / price) * 100 : 0;
        setOut(
          money(price),
          'Recommended Retail Price (' + pct(margin) + ' gross margin)',
          money(baseCost), money(mat), money(elec + wear), money(profit),
          'Includes ' + (fail * 100).toFixed(0) + '% print failure buffer + ' + money(labor) + ' prep/removal labor. Never quote below ' + money(baseCost * 1.5) + '.',
          profit < 0
        );
        break;
      }
      case 'resin-3d-print-calculator': {
        const ml = num('ml', 85), bottle = num('bottle', 32), hrs = num('hrs', 4.5);
        const cons = num('cons', 2.25), fail = num('fail', 12) / 100, labor = num('labor', 6), mult = num('mult', 2.8);
        const resinCost = (ml / 1000) * bottle;
        const baseCost = (resinCost + cons + hrs * 0.6) * (1 + fail) + labor;
        const price = baseCost * mult;
        const profit = price - baseCost;
        const margin = price > 0 ? (profit / price) * 100 : 0;
        setOut(
          money(price),
          'Recommended Resin Print Price (' + pct(margin) + ' margin)',
          money(baseCost), money(resinCost), money(cons), money(profit),
          'Accounts for IPA wash, nitrile gloves, FEP film & LCD screen wear (' + money(hrs * 0.6) + '), plus ' + (fail * 100).toFixed(0) + '% failure buffer.',
          profit < 0
        );
        break;
      }
      case '3d-print-farm-roi': {
        const pCost = num('pCost', 650), count = num('count', 4), profJob = num('profJob', 12);
        const jobsDay = num('jobsDay', 2), daysMo = num('daysMo', 24), monthlyExp = num('monthlyExp', 140);
        const totalCap = pCost * count;
        const grossMo = count * jobsDay * daysMo * profJob;
        const netMo = grossMo - monthlyExp;
        const payback = netMo > 0 ? totalCap / netMo : 0;
        const annual = netMo * 12;
        setOut(
          money(netMo) + '/mo',
          payback > 0 ? 'Payback in ' + payback.toFixed(1) + ' months (' + count + ' printers)' : 'Operating at a loss',
          money(totalCap), money(grossMo), payback > 0 ? payback.toFixed(1) + ' mos' : 'N/A', money(annual),
          'Running ' + (count * jobsDay * daysMo) + ' jobs/month across ' + count + ' printers nets ' + money(annual) + '/year after ' + money(monthlyExp) + '/mo overhead.',
          netMo < 0
        );
        break;
      }
      case 'filament-spool-estimator': {
        const spoolG = num('spoolG', 1000), partG = num('partG', 65), waste = num('waste', 12) / 100, price = num('price', 22);
        const effPartG = partG * (1 + waste);
        const parts = effPartG > 0 ? Math.floor(spoolG / effPartG) : 0;
        const costPart = parts > 0 ? price / parts : 0;
        const remG = Math.max(0, spoolG - parts * effPartG);
        setOut(
          parts + ' Parts / Spool',
          'Material Cost: ' + money(costPart) + ' per finished part',
          effPartG.toFixed(1) + ' g', money(costPart), remG.toFixed(0) + ' g left', money(price / (spoolG / 1000)),
          'With ' + (waste * 100).toFixed(0) + '% support/purge waste, each part uses ' + effPartG.toFixed(1) + 'g of filament.',
          false
        );
        break;
      }
      case 'laser-engraving-pricing': {
        const blank = num('blank', 7.5), mins = num('mins', 18), machRate = num('machRate', 45);
        const setupMins = num('setupMins', 12), laborRate = num('laborRate', 25), margin = num('margin', 40) / 100;
        const machCost = (mins / 60) * machRate;
        const setupCost = (setupMins / 60) * laborRate;
        const trueCost = blank + machCost + setupCost;
        const quote = margin < 0.95 ? trueCost / (1 - margin) : trueCost * 2;
        const profit = quote - trueCost;
        setOut(
          money(quote),
          'Recommended Single-Item Quote (' + pct(margin * 100) + ' margin)',
          money(trueCost), money(machCost), money(setupCost), money(profit),
          'On a 20-piece bulk order, spreading setup across 20 units drops unit cost to ' + money(blank + machCost + setupCost / 20) + '.',
          profit < 0
        );
        break;
      }
      case 'cnc-router-job-quote': {
        const mat = num('mat', 32), bitWear = num('bitWear', 4), cncMins = num('cncMins', 45), shopRate = num('shopRate', 65);
        const finMins = num('finMins', 35), laborRate = num('laborRate', 28), margin = num('margin', 35) / 100;
        const cncCost = (cncMins / 60) * shopRate;
        const finCost = (finMins / 60) * laborRate;
        const trueCost = mat + bitWear + cncCost + finCost;
        const quote = margin < 0.95 ? trueCost / (1 - margin) : trueCost * 2;
        const profit = quote - trueCost;
        setOut(
          money(quote),
          'Recommended CNC Job Quote (' + pct(margin * 100) + ' profit margin)',
          money(trueCost), money(cncCost), money(finCost), money(profit),
          'Includes ' + money(mat + bitWear) + ' lumber & bit wear + ' + cncMins + 'm CNC machine time + ' + finMins + 'm sanding/finishing.',
          profit < 0
        );
        break;
      }
      case 'vinyl-decal-sticker-cost': {
        const sheetCost = num('sheetCost', 1.8), perSheet = num('perSheet', 8), extra = num('extra', 0.45);
        const mins = num('mins', 12), wage = num('wage', 22), mult = num('mult', 2.8);
        const matPer = perSheet > 0 ? (sheetCost + extra) / perSheet : 0;
        const laborPer = perSheet > 0 ? ((mins / 60) * wage) / perSheet : 0;
        const unitCost = matPer + laborPer;
        const unitPrice = unitCost * mult;
        const sheetProfit = (unitPrice - unitCost) * perSheet;
        setOut(
          money(unitPrice) + ' / Decal',
          'Batch of ' + perSheet + ' sells for ' + money(unitPrice * perSheet),
          money(unitCost), money(matPer), money(laborPer), money(sheetProfit),
          'True cost is ' + money(unitCost) + '/decal including weeding & transfer tape. Selling a 10-pack nets ' + money((unitPrice - unitCost) * 10) + '.',
          false
        );
        break;
      }
      case 'custom-tshirt-heatpress': {
        const blank = num('blank', 4.5), transfer = num('transfer', 3.25), mins = num('mins', 6);
        const wage = num('wage', 24), qty = num('qty', 25), margin = num('margin', 45) / 100;
        const labor = (mins / 60) * wage;
        const unitCost = blank + transfer + labor + 0.50;
        const unitPrice = margin < 0.95 ? unitCost / (1 - margin) : unitCost * 2;
        const totalRev = unitPrice * qty;
        const totalProf = (unitPrice - unitCost) * qty;
        setOut(
          money(unitPrice) + ' / Shirt',
          'Order Total (' + qty + ' shirts): ' + money(totalRev),
          money(unitCost), money(totalProf), pct(margin * 100), money(totalProf / Math.max(0.1, (mins * qty) / 60)) + '/hr',
          'Includes $0.50/shirt power, parchment & packaging overhead. Total batch profit is ' + money(totalProf) + '.',
          totalProf < 0
        );
        break;
      }
      case 'candle-batch-cost': {
        const waxLb = num('waxLb', 6), waxPrice = num('waxPrice', 3.4), foOz = num('foOz', 8), foPrice = num('foPrice', 2.1);
        const jarUnit = num('jarUnit', 2.65), count = num('count', 12), mult = num('mult', 3.2);
        const waxCost = waxLb * waxPrice;
        const foCost = foOz * foPrice;
        const batchTotal = waxCost + foCost + jarUnit * count;
        const unitCost = count > 0 ? batchTotal / count : 0;
        const retail = unitCost * mult;
        const wholesale = unitCost * 1.8;
        setOut(
          money(retail) + ' Retail',
          'Cost per Candle: ' + money(unitCost) + ' (Batch: ' + money(batchTotal) + ')',
          money(unitCost), money(wholesale), money((retail - unitCost) * count), money(waxCost + foCost),
          'Selling all ' + count + ' candles at ' + money(retail) + ' nets ' + money((retail - unitCost) * count) + ' gross profit before labor.',
          false
        );
        break;
      }
      case 'home-bakery-cake-pricing': {
        const ing = num('ing', 18), hrs = num('hrs', 3.5), wage = num('wage', 24), over = num('over', 8), margin = num('margin', 30) / 100;
        const labor = hrs * wage;
        const trueCost = ing + labor + over;
        const quote = margin < 0.95 ? trueCost / (1 - margin) : trueCost * 2;
        const profit = quote - trueCost;
        const takeHome = labor + profit;
        setOut(
          money(quote),
          'Recommended Custom Cake Price (Total Pay: ' + money(takeHome) + ')',
          money(trueCost), money(labor), money(profit), money(takeHome / Math.max(0.25, hrs)) + '/hr',
          'Covers ' + money(ing) + ' ingredients + ' + money(over) + ' box/board/oven overhead + ' + money(labor) + ' baker wage + ' + money(profit) + ' business profit.',
          profit < 0
        );
        break;
      }
      case 'resin-epoxy-pour-cost': {
        const l = num('len', 24), w = num('wid', 14), d = num('dep', 0.25), galPrice = num('galPrice', 78);
        const extra = num('extra', 28), mult = num('mult', 2.6);
        const cuIn = l * w * d;
        const flOz = cuIn * 0.554113 * 1.10;
        const resinCost = (flOz / 128) * galPrice;
        const totalMat = resinCost + extra;
        const retail = totalMat * mult;
        setOut(
          flOz.toFixed(1) + ' fl oz',
          'Est. Material Cost: ' + money(totalMat) + ' | Retail: ' + money(retail),
          money(resinCost), money(totalMat), money(retail), (flOz / 128).toFixed(2) + ' gal',
          'Includes a 10% mixing/spillage buffer. Mix equal parts (1:1) = ' + (flOz / 2).toFixed(1) + ' oz Part A + ' + (flOz / 2).toFixed(1) + ' oz Part B.',
          false
        );
        break;
      }
      case 'soap-batch-pricing': {
        const oils = num('oils', 26), bars = num('bars', 14), mins = num('mins', 90), wage = num('wage', 22);
        const pack = num('pack', 0.65), mult = num('mult', 2.4);
        const labor = (mins / 60) * wage;
        const unitCost = bars > 0 ? (oils + labor) / bars + pack : 0;
        const retail = unitCost * mult;
        const wholesale = unitCost * 1.55;
        const batchProf = (retail - unitCost) * bars;
        setOut(
          money(retail) + ' / Bar',
          'True Cost: ' + money(unitCost) + '/bar (Wholesale: ' + money(wholesale) + ')',
          money(unitCost), money(wholesale), money(batchProf), money(oils + labor + pack * bars),
          'Batch of ' + bars + ' bars grosses ' + money(retail * bars) + ' and nets ' + money(batchProf) + ' business profit on top of your wage.',
          false
        );
        break;
      }
      case 'pressure-washing-quote': {
        const sqft = num('sqft', 1800), rate = num('rate', 0.22), chem = num('chem', 24), hrs = num('hrs', 2.5), trip = num('trip', 45);
        const quote = sqft * rate + trip;
        const profit = quote - chem;
        const hourly = hrs > 0 ? profit / hrs : 0;
        setOut(
          money(quote),
          'Job Quote (' + money(hourly) + '/hr net before truck wear)',
          money(sqft * rate), money(chem), money(profit), money(hourly) + '/hr',
          'At ' + money(rate) + '/sq ft plus ' + money(trip) + ' setup fee, this ' + sqft.toFixed(0) + ' sq ft job nets ' + money(profit) + '.',
          profit < 0
        );
        break;
      }
      case 'lawn-care-mowing-quote': {
        const sqft = num('sqft', 8000), mins = num('mins', 45), rateHr = num('rateHr', 75), exp = num('exp', 8), addon = num('addon', 15);
        const base = (mins / 60) * rateHr + addon;
        const quote = Math.max(40, base);
        const net = quote - exp;
        const monthly = quote * 4;
        setOut(
          money(quote) + ' / Visit',
          'Weekly Recurring Client = ' + money(monthly) + '/month',
          money(net), money(monthly), money(net / Math.max(0.1, mins / 60)) + '/hr', money(quote / Math.max(1, sqft / 1000)) + '/1k sf',
          'Enforces a $40 minimum visit floor. 25 recurring lawns at this rate generate ' + money(monthly * 25) + '/month.',
          net < 0
        );
        break;
      }
      case 'mobile-car-detailing-quote': {
        const base = num('base', 140), hrs = num('hrs', 3.0), chem = num('chem', 18), addons = num('addons', 45), gas = num('gas', 10);
        const quote = base + addons;
        const cost = chem + gas;
        const profit = quote - cost;
        const hourly = hrs > 0 ? profit / hrs : 0;
        setOut(
          money(quote),
          'Detailing Quote (' + money(hourly) + '/hr net profit)',
          money(profit), money(cost), money(hourly) + '/hr', money(profit * 2),
          'Doing 2 similar details/day nets ' + money(profit * 2) + '/day (' + money(profit * 40) + '/month at 20 workdays).',
          profit < 0
        );
        break;
      }
      case 'vending-machine-roi': {
        const mCost = num('mCost', 3200), vends = num('vends', 28), price = num('price', 1.75);
        const cogsPct = num('cogsPct', 45) / 100, commPct = num('commPct', 10) / 100, fixedMo = num('fixedMo', 45);
        const revMo = vends * 30 * price;
        const cogsMo = revMo * cogsPct;
        const commMo = revMo * commPct;
        const netMo = revMo - cogsMo - commMo - fixedMo;
        const payback = netMo > 0 ? mCost / netMo : 0;
        setOut(
          money(netMo) + '/mo',
          payback > 0 ? 'Machine Payback in ' + payback.toFixed(1) + ' months' : 'Unprofitable Location',
          money(revMo), money(cogsMo), money(commMo + fixedMo), payback > 0 ? payback.toFixed(1) + ' mos' : 'N/A',
          'At ' + vends + ' vends/day (' + money(revMo) + '/mo gross), 5 similar machines net ' + money(netMo * 5) + '/month.',
          netMo < 0
        );
        break;
      }
    }
  }

  calcRoot.querySelectorAll('input, select').forEach((el) => {
    el.addEventListener('input', () => {
      runCalc();
      if (!fired && typeof gtag === 'function') {
        fired = true;
        gtag('event', 'calculator_used', { calculator_name: calcId });
      }
    });
  });

  calcRoot.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const data = JSON.parse(btn.dataset.preset || '{}');
      Object.keys(data).forEach((k) => {
        if ($(k)) $(k).value = data[k];
      });
      runCalc();
      if (typeof gtag === 'function') {
        gtag('event', 'calculator_used', { calculator_name: calcId, preset: btn.textContent.trim() });
      }
    });
  });

  runCalc();
})();
