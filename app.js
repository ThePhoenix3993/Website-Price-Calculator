/**
 * AI Website Cost Calculator - Core Application Logic
 */

document.addEventListener("DOMContentLoaded", () => {
  // Check that config is loaded
  if (typeof PRICING_CONFIG === "undefined") {
    console.error("Pricing Configuration file is missing.");
    return;
  }

  // --- STATE VARIABLES ---
  let currentEstimate = {
    totalPrice: 0,
    complexityScore: 0,
    durationWeeks: 0,
    designCost: 0,
    devCost: 0,
    testingCost: 0,
    maintMonthly: 0,
    totalHours: 0
  };

  let changeLogs = [];
  let customApis = [];
  let customIntegrations = [];
  
  // Keep track of previous feature states to detect changes
  let prevFormState = {};

  // --- DOM ELEMENTS ---
  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const mobileToggle = document.getElementById("mobileToggle");
  const navItems = document.querySelectorAll(".menu-item");
  const viewSections = document.querySelectorAll(".view-section");
  const calcForm = document.getElementById("calculatorForm");
  
  // Tickers
  const tickerPrice = document.getElementById("tickerPrice");
  const tickerComplexity = document.getElementById("tickerComplexity");
  const tickerDuration = document.getElementById("tickerDuration");
  
  // Side summary elements
  const sideTotalText = document.getElementById("sideTotalText");
  const sideSubtotalDesign = document.getElementById("sideSubtotalDesign");
  const sideSubtotalDev = document.getElementById("sideSubtotalDev");
  const sideSubtotalTest = document.getElementById("sideSubtotalTest");
  const sideSubtotalMaint = document.getElementById("sideSubtotalMaint");
  const sideComplexityCat = document.getElementById("sideComplexityCat");
  const sideComplexityProgress = document.getElementById("sideComplexityProgress");

  // Chart Containers
  let marketChart = null;

  // --- INITIALIZATION ---
  initNavigation();
  initFormListeners();
  initCustomApiHandlers();
  initCustomIntegrationHandlers();
  captureInitialState();
  recalculateAll();
  initCharts();
  
  // Initialize Lucide icons
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  // --- FUNCTIONS ---

  // 1. Navigation Panel Controls
  function initNavigation() {
    // Sidebar toggle (desktop/collapsing)
    if (sidebarToggle) {
      sidebarToggle.addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");
        const icon = sidebarToggle.querySelector("svg, i");
        if (icon) {
          // Flip arrow icons if needed
        }
      });
    }

    // Hamburger menu toggle for mobile
    if (mobileToggle) {
      mobileToggle.addEventListener("click", () => {
        sidebar.classList.toggle("mobile-open");
      });
    }

    // View Switcher (Tabs)
    navItems.forEach(item => {
      item.addEventListener("click", (e) => {
        e.preventDefault();
        const viewId = item.getAttribute("data-view");
        if (!viewId) return;

        // Update active class on sidebar
        navItems.forEach(nav => nav.classList.remove("active"));
        item.classList.add("active");

        // Hide sidebar on mobile after clicking
        sidebar.classList.remove("mobile-open");

        // Animate view transition
        viewSections.forEach(section => {
          section.classList.remove("active");
          if (section.id === viewId) {
            section.classList.add("active");
          }
        });

        // Trigger chart redraw when entering market view
        if (viewId === "marketView") {
          updateCharts();
        }
        
        // Assemble proposal review when entering proposal view
        if (viewId === "reportsView") {
          assembleProposalProposal();
        }

        // Scroll to top of window
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    // Dashboard Hero Button connector
    const dashStartBtn = document.getElementById("dashStartBtn");
    if (dashStartBtn) {
      dashStartBtn.addEventListener("click", () => {
        const calcNav = document.querySelector('[data-view="calculatorView"]');
        if (calcNav) calcNav.click();
      });
    }
  }

  // Capture initial state to detect changes
  function captureInitialState() {
    const formData = new FormData(calcForm);
    for (let [key, val] of formData.entries()) {
      prevFormState[key] = val;
    }
    // Handle checkboxes specifically
    calcForm.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      prevFormState[cb.name] = cb.checked;
    });
  }

  // 2. Event Listeners for Pricing Input controls
  function initFormListeners() {
    if (!calcForm) return;

    // Trigger recalculation on any input changes
    calcForm.addEventListener("input", (e) => {
      detectAndLogChange(e.target);
      recalculateAll();
    });

    // Handle Page Slider value indicator
    const pageSlider = document.getElementById("size");
    if (pageSlider) {
      pageSlider.addEventListener("input", (e) => {
        const val = e.target.value;
        const options = ["1-5", "5-10", "10-25", "25-50", "50-100", "100+"];
        const key = options[parseInt(val)];
        
        // Update styling of range indicator text labels
        document.querySelectorAll(".slider-label-option").forEach((el, idx) => {
          if (idx === parseInt(val)) {
            el.classList.add("active");
          } else {
            el.classList.remove("active");
          }
        });

        // Update range display text
        const pageIndicator = document.getElementById("pageRangeDisplay");
        if (pageIndicator) {
          pageIndicator.innerText = PRICING_CONFIG.sizes[key].label;
        }
      });
    }
  }

  // 3. custom API list builder
  function initCustomApiHandlers() {
    const addBtn = document.getElementById("addApiBtn");
    const nameInput = document.getElementById("customApiName");
    const selectPreset = document.getElementById("customApiPreset");
    const tagsContainer = document.getElementById("apiTagsContainer");

    if (!addBtn || !nameInput || !tagsContainer) return;

    // Load preset suggestions list
    if (selectPreset) {
      PRICING_CONFIG.apiPresets.forEach(preset => {
        const opt = document.createElement("option");
        opt.value = preset.name;
        opt.innerText = `${preset.name} (+$${preset.cost})`;
        selectPreset.appendChild(opt);
      });

      selectPreset.addEventListener("change", () => {
        if (selectPreset.value) {
          nameInput.value = selectPreset.value;
        }
      });
    }

    addBtn.addEventListener("click", () => {
      const name = nameInput.value.trim();
      if (!name) return;

      // Check if already added
      if (customApis.some(item => item.name.toLowerCase() === name.toLowerCase())) {
        nameInput.value = "";
        if (selectPreset) selectPreset.value = "";
        return;
      }

      // Check presets first or assign default values
      const presetData = PRICING_CONFIG.apiPresets.find(p => p.name === name);
      const newApi = presetData ? { ...presetData } : { name: name, cost: 300, hours: 10, complexity: 3 };

      customApis.push(newApi);
      addChangeLog(`Added API: ${newApi.name}`, newApi.cost, newApi.hours);

      // Render tag
      const tag = document.createElement("div");
      tag.className = "api-tag-element";
      tag.setAttribute("data-name", newApi.name);
      tag.innerHTML = `
        <span>${newApi.name}</span>
        <button type="button" class="api-tag-remove" aria-label="Remove tag">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      `;

      tag.querySelector(".api-tag-remove").addEventListener("click", () => {
        customApis = customApis.filter(item => item.name !== newApi.name);
        addChangeLog(`Removed API: ${newApi.name}`, -newApi.cost, -newApi.hours);
        tag.remove();
        recalculateAll();
      });

      tagsContainer.appendChild(tag);
      nameInput.value = "";
      if (selectPreset) selectPreset.value = "";
      
      recalculateAll();
    });
  }

  // 4. Custom Integration builder
  function initCustomIntegrationHandlers() {
    const addBtn = document.getElementById("addIntegrationBtn");
    const nameInput = document.getElementById("customIntName");
    const complexitySelect = document.getElementById("customIntComplexity");
    const container = document.getElementById("integrationTagsContainer");

    if (!addBtn || !nameInput || !complexitySelect || !container) return;

    addBtn.addEventListener("click", () => {
      const name = nameInput.value.trim();
      const comp = complexitySelect.value;
      if (!name) return;

      if (customIntegrations.some(item => item.name.toLowerCase() === name.toLowerCase())) {
        nameInput.value = "";
        return;
      }

      let cost = 200;
      let hours = 5;
      let weight = 2;

      if (comp === "medium") {
        cost = 500;
        hours = 12;
        weight = 4;
      } else if (comp === "high") {
        cost = 1200;
        hours = 25;
        weight = 8;
      }

      const newInt = { name, cost, hours, weight, complexityLabel: comp.toUpperCase() };
      customIntegrations.push(newInt);
      addChangeLog(`Added Integration: ${name} (${newInt.complexityLabel})`, cost, hours);

      // Render tag
      const tag = document.createElement("div");
      tag.className = "api-tag-element";
      tag.style.borderColor = "hsla(var(--primary), 0.25)";
      tag.style.color = "hsl(var(--primary))";
      tag.style.background = "hsla(var(--primary), 0.08)";
      tag.innerHTML = `
        <span>${name} [${newInt.complexityLabel}]</span>
        <button type="button" class="api-tag-remove" aria-label="Remove integration">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      `;

      tag.querySelector(".api-tag-remove").addEventListener("click", () => {
        customIntegrations = customIntegrations.filter(item => item.name !== name);
        addChangeLog(`Removed Integration: ${name}`, -cost, -hours);
        tag.remove();
        recalculateAll();
      });

      container.appendChild(tag);
      nameInput.value = "";
      
      recalculateAll();
    });
  }

  // 5. Detect and log user toggles ("Why price changed")
  function detectAndLogChange(target) {
    if (!target) return;
    
    const name = target.name;
    if (!name) return;

    if (target.type === "checkbox") {
      const checked = target.checked;
      const prevChecked = prevFormState[name] || false;
      
      if (checked !== prevChecked) {
        prevFormState[name] = checked;
        
        // Find corresponding configuration feature details
        let featureDetails = null;
        let category = "";
        
        for (let cat in PRICING_CONFIG) {
          if (typeof PRICING_CONFIG[cat] === "object" && PRICING_CONFIG[cat][name]) {
            featureDetails = PRICING_CONFIG[cat][name];
            category = cat;
            break;
          }
        }

        if (featureDetails) {
          const action = checked ? "Selected" : "Deselected";
          const sign = checked ? 1 : -1;
          const costDiff = featureDetails.cost * sign;
          const hrDiff = featureDetails.hours * sign;
          
          addChangeLog(`${action} feature: ${featureDetails.label}`, costDiff, hrDiff);
        }
      }
    } else if (target.type === "radio" || target.tagName === "SELECT") {
      const val = target.value;
      const prevVal = prevFormState[name] || "";
      
      if (val !== prevVal) {
        prevFormState[name] = val;
        
        let labelNew = val;
        let labelOld = prevVal;

        if (name === "purpose" && PRICING_CONFIG.purposes[val] && PRICING_CONFIG.purposes[prevVal]) {
          labelNew = PRICING_CONFIG.purposes[val].name;
          labelOld = PRICING_CONFIG.purposes[prevVal].name;
          const costDiff = PRICING_CONFIG.purposes[val].baseCost - PRICING_CONFIG.purposes[prevVal].baseCost;
          const hrDiff = PRICING_CONFIG.purposes[val].devHours - PRICING_CONFIG.purposes[prevVal].devHours;
          addChangeLog(`Changed Purpose: ${labelOld} → ${labelNew}`, costDiff, hrDiff);
        } else if (name === "country" && PRICING_CONFIG.countries[val] && PRICING_CONFIG.countries[prevVal]) {
          labelNew = PRICING_CONFIG.countries[val].name;
          labelOld = PRICING_CONFIG.countries[prevVal].name;
          addChangeLog(`Changed Region: ${labelOld} → ${labelNew} (Adjusts hourly rates)`, 0, 0);
        } else if (name === "design" && PRICING_CONFIG.designComplexities[val] && PRICING_CONFIG.designComplexities[prevVal]) {
          labelNew = PRICING_CONFIG.designComplexities[val].label;
          labelOld = PRICING_CONFIG.designComplexities[prevVal].label;
          const hrDiff = PRICING_CONFIG.designComplexities[val].addHours - PRICING_CONFIG.designComplexities[prevVal].addHours;
          addChangeLog(`Changed Design: ${labelOld} → ${labelNew}`, 0, hrDiff);
        } else if (name === "responsive" && PRICING_CONFIG.responsive[val] && PRICING_CONFIG.responsive[prevVal]) {
          labelNew = PRICING_CONFIG.responsive[val].label;
          labelOld = PRICING_CONFIG.responsive[prevVal].label;
          const hrDiff = PRICING_CONFIG.responsive[val].addHours - PRICING_CONFIG.responsive[prevVal].addHours;
          addChangeLog(`Changed Responsiveness: ${labelOld} → ${labelNew}`, 0, hrDiff);
        }
      }
    }
  }

  function addChangeLog(msg, cost, hours) {
    const entry = {
      id: Date.now(),
      message: msg,
      costChange: cost,
      hoursChange: hours
    };
    changeLogs.unshift(entry); // Prepend to show latest first
    if (changeLogs.length > 20) changeLogs.pop(); // Keep log tidy
    updateChangeLogUI();
  }

  function updateChangeLogUI() {
    const logLists = document.querySelectorAll(".change-log-list");
    logLists.forEach(list => {
      list.innerHTML = "";
      if (changeLogs.length === 0) {
        list.innerHTML = `<li class="change-log-item" style="color: hsl(var(--text-muted)); text-align: center; justify-content: center;">No edits recorded yet.</li>`;
        return;
      }
      
      changeLogs.forEach(entry => {
        const item = document.createElement("li");
        item.className = "change-log-item";
        
        let costStr = "";
        let classColor = "log-price-change";
        
        if (entry.costChange > 0) {
          costStr = `+$${entry.costChange}`;
        } else if (entry.costChange < 0) {
          costStr = `-$${Math.abs(entry.costChange)}`;
          classColor = "log-price-change negative";
        } else {
          costStr = "Rate Adj.";
          classColor = "log-price-change";
          if (entry.hoursChange > 0) {
            costStr = `+${entry.hoursChange} hrs`;
          } else if (entry.hoursChange < 0) {
            costStr = `-${Math.abs(entry.hoursChange)} hrs`;
            classColor = "log-price-change negative";
          }
        }

        const hrsStr = entry.hoursChange !== 0 ? ` (${entry.hoursChange > 0 ? "+" : ""}${entry.hoursChange} hrs)` : "";

        item.innerHTML = `
          <div>
            <div class="log-title">${entry.message}</div>
            <div class="log-details">Real-time update recalculation${hrsStr}</div>
          </div>
          <div class="${classColor}">${costStr}</div>
        `;
        list.appendChild(item);
      });
    });
  }

  // 6. CORE CALCULATOR SYSTEM PRICING MATHEMATICS
  function recalculateAll() {
    const form = document.getElementById("calculatorForm");
    if (!form) return;

    // Gather basic dropdown values
    const selectedPurpose = form.purpose.value;
    const selectedCountry = form.country.value;
    const selectedDesign = form.design.value;
    const selectedResp = form.responsive.value;
    
    // Page Size index mapping
    const pageIndex = parseInt(form.size.value);
    const sizeOptions = ["1-5", "5-10", "10-25", "25-50", "50-100", "100+"];
    const selectedSize = sizeOptions[pageIndex];

    // Reference values
    const purposePreset = PRICING_CONFIG.purposes[selectedPurpose];
    const countryPreset = PRICING_CONFIG.countries[selectedCountry];
    const designPreset = PRICING_CONFIG.designComplexities[selectedDesign];
    const sizePreset = PRICING_CONFIG.sizes[selectedSize];
    const respPreset = PRICING_CONFIG.responsive[selectedResp];

    const hourlyRate = countryPreset.rate;

    // Base math values
    let baseCost = purposePreset.baseCost;
    let baseHours = purposePreset.devHours;
    let complexitySum = purposePreset.complexityWeight + sizePreset.complexityWeight + designPreset.complexityWeight + respPreset.complexityWeight;
    
    let featureCosts = 0;
    let featureHours = 0;

    // Check all checkbox selections
    const checkboxes = form.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => {
      if (cb.checked) {
        const name = cb.name;
        // Search config for matching category feature cost
        for (let sectionKey in PRICING_CONFIG) {
          const section = PRICING_CONFIG[sectionKey];
          if (typeof section === "object" && section[name]) {
            const feat = section[name];
            featureCosts += feat.cost || 0;
            featureHours += feat.hours || 0;
            complexitySum += feat.complexityWeight || 0;
            break;
          }
        }
      }
    });

    // Custom APIs sums
    customApis.forEach(api => {
      featureCosts += api.cost;
      featureHours += api.hours;
      complexitySum += api.complexity;
    });

    // Custom Integrations sums
    customIntegrations.forEach(integration => {
      featureCosts += integration.cost;
      featureHours += integration.hours;
      complexitySum += integration.weight;
    });

    // Calculate Multipliers
    const sizeMultiplier = sizePreset.multiplier;
    const designMultiplier = designPreset.multiplier;
    const respMultiplier = respPreset.multiplier;
    
    // Sub-costs
    const designCost = (baseCost * 0.3 + designPreset.addHours * hourlyRate) * designMultiplier;
    const devHours = (baseHours + featureHours) * sizeMultiplier * respMultiplier;
    const devCost = (baseCost * 0.7 + featureCosts) * sizeMultiplier * respMultiplier;

    // Testing (typically 20% of effort)
    const testingHours = devHours * 0.22;
    const testingCost = testingHours * hourlyRate;

    // Project Management, Deployment, Security and audits additions
    const pmCost = (designCost + devCost) * 0.12; // 12% Project Management overhead
    const deployCost = 400 + (devHours * 2);      // Server provisioning cost

    // Calculate final capped complexity score (max 100)
    const totalComplexity = Math.min(100, complexitySum);

    // Complexity multiplier conversion
    let compMultiplier = 1.0;
    let compCategory = "Simple";
    if (totalComplexity > 80) {
      compMultiplier = 2.0;
      compCategory = "Enterprise";
    } else if (totalComplexity > 60) {
      compMultiplier = 1.6;
      compCategory = "Professional";
    } else if (totalComplexity > 40) {
      compMultiplier = 1.35;
      compCategory = "Advanced";
    } else if (totalComplexity > 20) {
      compMultiplier = 1.15;
      compCategory = "Moderate";
    }

    // Final total calculation
    const rawTotal = (designCost + devCost + testingCost + pmCost + deployCost) * compMultiplier;
    
    // Round to nearest hundred for cleaner proposal presentation
    const finalTotal = Math.round(rawTotal / 100) * 100;
    
    // Project timelines duration calculation (base duration scaled by complexity)
    // Assume average team of 2 developers. 1 week = 80 developer hours.
    const weeksCalculated = Math.max(2, Math.round((devHours + testingHours + designPreset.addHours) / 45));

    // Maintenance costs monthly projection
    // Basic server/support cost scaling with website complexity
    const hostingCost = 15 + Math.round(totalComplexity * 2.5);
    const updatesCost = 20 + Math.round(totalComplexity * 3);
    const backupsCost = 15 + Math.round(totalComplexity * 1.5);
    const totalMaintMonthly = hostingCost + updatesCost + backupsCost;

    // Save outputs globally
    currentEstimate = {
      totalPrice: finalTotal,
      complexityScore: totalComplexity,
      complexityCategory: compCategory,
      durationWeeks: weeksCalculated,
      designCost: Math.round(designCost),
      devCost: Math.round(devCost),
      testingCost: Math.round(testingCost),
      pmCost: Math.round(pmCost),
      deployCost: Math.round(deployCost),
      maintMonthly: totalMaintMonthly,
      totalHours: Math.round(devHours + testingHours + designPreset.addHours),
      currencySymbol: countryPreset.symbol
    };

    // Update Dashboard UI (Animating ticks)
    updateDashboardUI();
    updateAiRecommendations(form);
  }

  // Ticker counter helper function
  function animateTicker(element, start, end, prefix = "", suffix = "") {
    if (!element) return;
    
    const duration = 800; // ms
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (easeOutQuad)
      const easedProgress = progress * (2 - progress);
      const current = Math.round(start + (end - start) * easedProgress);
      
      if (prefix === "$" || prefix === "£" || prefix === "€" || prefix === "A$") {
        element.innerHTML = prefix + current.toLocaleString();
      } else {
        element.innerHTML = prefix + current + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        if (prefix === "$" || prefix === "£" || prefix === "€" || prefix === "A$") {
          element.innerHTML = prefix + end.toLocaleString();
        } else {
          element.innerHTML = prefix + end + suffix;
        }
      }
    }

    requestAnimationFrame(step);
  }

  // Update telemetry dashboard cards and sidebars
  let lastPrice = 0;
  let lastComplexity = 0;
  let lastDuration = 0;

  function updateDashboardUI() {
    const symbol = currentEstimate.currencySymbol;

    // Telemetry tick animations
    animateTicker(tickerPrice, lastPrice, currentEstimate.totalPrice, symbol);
    animateTicker(tickerComplexity, lastComplexity, currentEstimate.complexityScore, "", "%");
    animateTicker(tickerDuration, lastDuration, currentEstimate.durationWeeks, "", " Weeks");

    lastPrice = currentEstimate.totalPrice;
    lastComplexity = currentEstimate.complexityScore;
    lastDuration = currentEstimate.durationWeeks;

    // Update side calculators mini-summary
    if (sideTotalText) {
      sideTotalText.innerText = symbol + currentEstimate.totalPrice.toLocaleString();
    }
    if (sideSubtotalDesign) {
      sideSubtotalDesign.innerText = symbol + currentEstimate.designCost.toLocaleString();
    }
    if (sideSubtotalDev) {
      sideSubtotalDev.innerText = symbol + currentEstimate.devCost.toLocaleString();
    }
    if (sideSubtotalTest) {
      sideSubtotalTest.innerText = symbol + currentEstimate.testingCost.toLocaleString();
    }
    if (sideSubtotalMaint) {
      sideSubtotalMaint.innerText = symbol + currentEstimate.maintMonthly.toLocaleString() + "/mo";
    }

    // Complexity category side card
    if (sideComplexityCat) {
      sideComplexityCat.innerText = currentEstimate.complexityCategory;
      
      // Change color matching tags
      sideComplexityCat.className = "val-text";
      if (currentEstimate.complexityScore > 80) {
        sideComplexityCat.style.color = "hsl(var(--accent))";
      } else if (currentEstimate.complexityScore > 50) {
        sideComplexityCat.style.color = "hsl(var(--primary))";
      } else {
        sideComplexityCat.style.color = "hsl(var(--secondary))";
      }
    }

    if (sideComplexityProgress) {
      sideComplexityProgress.style.width = currentEstimate.complexityScore + "%";
      if (currentEstimate.complexityScore > 80) {
        sideComplexityProgress.style.background = "hsl(var(--accent))";
      } else if (currentEstimate.complexityScore > 50) {
        sideComplexityProgress.style.background = "hsl(var(--primary))";
      } else {
        sideComplexityProgress.style.background = "hsl(var(--secondary))";
      }
    }

    // Maintenance Section display card updates
    const maintMo = document.getElementById("maintMo");
    const maintYr = document.getElementById("maintYr");
    const maint3Yr = document.getElementById("maint3Yr");

    if (maintMo) maintMo.innerText = symbol + currentEstimate.maintMonthly.toLocaleString();
    if (maintYr) maintYr.innerText = symbol + (currentEstimate.maintMonthly * 12).toLocaleString();
    if (maint3Yr) maint3Yr.innerText = symbol + (currentEstimate.maintMonthly * 36).toLocaleString();

    // Direct updates to dashboard home view details if exists
    const dashHomePrice = document.getElementById("dashHomePrice");
    const dashHomeHours = document.getElementById("dashHomeHours");
    const dashHomeMaint = document.getElementById("dashHomeMaint");
    const dashHomeComplexity = document.getElementById("dashHomeComplexity");

    if (dashHomePrice) dashHomePrice.innerText = symbol + currentEstimate.totalPrice.toLocaleString();
    if (dashHomeHours) dashHomeHours.innerText = currentEstimate.totalHours + " hrs";
    if (dashHomeMaint) dashHomeMaint.innerText = symbol + currentEstimate.maintMonthly.toLocaleString() + "/mo";
    if (dashHomeComplexity) dashHomeComplexity.innerText = currentEstimate.complexityScore + "% (" + currentEstimate.complexityCategory + ")";
  }

  // 7. AI FEATURE RECOMMENDATION SYSTEM (RULES ROUTER)
  function updateAiRecommendations(form) {
    const listContainer = document.getElementById("aiRecList");
    const badgeCounter = document.getElementById("recBadgeCounter");
    const menuBadge = document.getElementById("recMenuBadge");

    if (!listContainer) return;

    let matchedRecs = [];

    // Evaluate rules
    PRICING_CONFIG.recommendationRules.forEach(rule => {
      const trigger = rule.trigger;
      let isTriggered = false;

      if (trigger.field === "purpose") {
        isTriggered = (form.purpose.value === trigger.value);
      } else if (trigger.field === "feature") {
        const checkbox = form.querySelector(`input[name="${trigger.key}"]`);
        isTriggered = (checkbox && checkbox.checked);
      }

      if (isTriggered) {
        rule.recommend.forEach(rec => {
          // Verify recommended feature is NOT already active in the form state
          const targetCb = form.querySelector(`input[name="${rec.key}"]`);
          const isAlreadyActive = targetCb && targetCb.checked;

          // Also check if already added in custom lists
          const isAddedInApis = customApis.some(api => api.name.toLowerCase() === rec.key.toLowerCase());
          
          if (!isAlreadyActive && !isAddedInApis) {
            // Check if not already duplicated in current matched array
            if (!matchedRecs.some(r => r.key === rec.key)) {
              matchedRecs.push(rec);
            }
          }
        });
      }
    });

    // Update count badges
    if (badgeCounter) {
      badgeCounter.innerText = matchedRecs.length;
      badgeCounter.style.display = matchedRecs.length > 0 ? "flex" : "none";
    }
    if (menuBadge) {
      menuBadge.innerText = matchedRecs.length;
      menuBadge.style.display = matchedRecs.length > 0 ? "inline-flex" : "none";
    }

    // Render list elements
    listContainer.innerHTML = "";
    if (matchedRecs.length === 0) {
      listContainer.innerHTML = `
        <div class="glass empty-recommendations">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          <h3>Recommendations Optimized</h3>
          <p>AI suggests no additional missing features based on your current specification template. Your pricing scope is balanced.</p>
        </div>
      `;
      return;
    }

    matchedRecs.forEach(rec => {
      // Find details from config object
      let details = PRICING_CONFIG[rec.section]?.[rec.key];
      if (!details) return;

      const item = document.createElement("div");
      item.className = "glass ai-rec-item";
      
      // Select styling badge variant
      let colorClass = "primary";
      if (rec.section === "securityFeatures") colorClass = "accent";
      if (rec.section === "ecommerceFeatures") colorClass = "secondary";

      item.innerHTML = `
        <div class="ai-rec-content">
          <div class="ai-rec-title-row">
            <span class="ai-rec-badge">${details.complexityWeight} Comp</span>
            <h4 class="ai-rec-title">${details.label}</h4>
          </div>
          <p class="ai-rec-reason"><strong>AI Suggestion:</strong> ${rec.reason}</p>
          <div class="ai-rec-specs">
            <span>Estimated Cost: <strong>+${currentEstimate.currencySymbol}${details.cost}</strong></span>
            <span>Effort: <strong>+${details.hours} hrs</strong></span>
          </div>
        </div>
        <button type="button" class="ai-rec-add-btn" data-section="${rec.section}" data-key="${rec.key}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5v14"/></svg>
          Add Feature
        </button>
      `;

      // Trigger box check when add clicked
      item.querySelector(".ai-rec-add-btn").addEventListener("click", (e) => {
        const checkbox = form.querySelector(`input[name="${rec.key}"]`);
        if (checkbox) {
          checkbox.checked = true;
          // Trigger change listener on box manually to fire recalculate & log
          checkbox.dispatchEvent(new Event("change", { bubbles: true }));
          detectAndLogChange(checkbox);
          
          // Animate adding state before list redraw
          item.className = "glass ai-rec-item added";
          const btn = item.querySelector(".ai-rec-add-btn");
          btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg> Added`;
          
          setTimeout(() => {
            recalculateAll();
          }, 400);
        }
      });

      listContainer.appendChild(item);
    });
  }

  // 8. CHART.JS ANALYTICS DASHBOARDS
  function initCharts() {
    const ctx = document.getElementById("marketChartCanvas");
    if (!ctx) return;

    // Chart.js Default styling tweaks for dark-mode neon
    Chart.defaults.color = "hsl(var(--text-muted))";
    Chart.defaults.font.family = "var(--font-body)";
    Chart.defaults.font.size = 11;

    marketChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Freelancer (Low)", "Your Estimate", "Small Tech Agency", "Premium Digital Studio", "Global Enterprise Corp"],
        datasets: [{
          label: "Average Website Cost Comparison",
          data: [0, 0, 0, 0, 0],
          backgroundColor: [
            "rgba(0, 245, 255, 0.15)", // Cyan low opacity
            "rgba(157, 78, 221, 0.8)",  // Purple solid
            "rgba(255, 255, 255, 0.15)",
            "rgba(255, 255, 255, 0.2)",
            "rgba(255, 0, 170, 0.2)"    // Hot Pink
          ],
          borderColor: [
            "hsl(var(--secondary))",
            "hsl(var(--primary))",
            "rgba(255,255,255,0.4)",
            "rgba(255,255,255,0.6)",
            "hsl(var(--accent))"
          ],
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: "#0b132b",
            titleColor: "#fff",
            bodyColor: "#fff",
            borderColor: "hsla(var(--primary), 0.3)",
            borderWidth: 1,
            padding: 12,
            displayColors: false,
            callbacks: {
              label: function(context) {
                const val = context.raw;
                return `${currentEstimate.currencySymbol}${val.toLocaleString()}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              color: "rgba(255,255,255,0.03)",
              borderColor: "rgba(255,255,255,0.05)"
            }
          },
          y: {
            grid: {
              color: "rgba(255,255,255,0.03)",
              borderColor: "rgba(255,255,255,0.05)"
            },
            ticks: {
              callback: function(value) {
                return currentEstimate.currencySymbol + value.toLocaleString();
              }
            }
          }
        }
      }
    });
  }

  function updateCharts() {
    if (!marketChart) return;

    const est = currentEstimate.totalPrice;

    // Heuristics calculations representing market ranges
    const freelancerRate = Math.round(est * 0.55);
    const smallAgency = Math.round(est * 1.3);
    const premiumAgency = Math.round(est * 1.8);
    const enterpriseAgency = Math.round(est * 3.1);

    // Update dataset array
    marketChart.data.datasets[0].data = [
      freelancerRate,
      est,
      smallAgency,
      premiumAgency,
      enterpriseAgency
    ];

    // Update tooltip currency symbol label helper matching selection
    marketChart.options.scales.y.ticks.callback = function(value) {
      return currentEstimate.currencySymbol + value.toLocaleString();
    };

    marketChart.update();

    // Also update raw HTML text market items in comparative list
    const marketValLow = document.getElementById("marketValLow");
    const marketValAvg = document.getElementById("marketValAvg");
    const marketValHigh = document.getElementById("marketValHigh");

    const symbol = currentEstimate.currencySymbol;
    if (marketValLow) marketValLow.innerText = symbol + freelancerRate.toLocaleString();
    if (marketValAvg) marketValAvg.innerText = symbol + est.toLocaleString();
    if (marketValHigh) marketValHigh.innerText = symbol + enterpriseAgency.toLocaleString();

    // Update progress bars values on Market Comparison Screen
    const barFreelance = document.getElementById("barFreelance");
    const barEstimate = document.getElementById("barEstimate");
    const barSmallAgency = document.getElementById("barSmallAgency");
    const barPremiumAgency = document.getElementById("barPremiumAgency");
    const barEnterprise = document.getElementById("barEnterprise");

    const maxVal = enterpriseAgency; // Scale comparative bars to maximum value (Enterprise)
    
    if (barFreelance) barFreelance.style.width = ((freelancerRate / maxVal) * 100) + "%";
    if (barEstimate) barEstimate.style.width = ((est / maxVal) * 100) + "%";
    if (barSmallAgency) barSmallAgency.style.width = ((smallAgency / maxVal) * 100) + "%";
    if (barPremiumAgency) barPremiumAgency.style.width = ((premiumAgency / maxVal) * 100) + "%";
    if (barEnterprise) barEnterprise.style.width = "100%";
    
    // Set labels
    document.getElementById("barValFreelance").innerText = symbol + freelancerRate.toLocaleString();
    document.getElementById("barValEstimate").innerText = symbol + est.toLocaleString();
    document.getElementById("barValSmall").innerText = symbol + smallAgency.toLocaleString();
    document.getElementById("barValPremium").innerText = symbol + premiumAgency.toLocaleString();
    document.getElementById("barValEnterprise").innerText = symbol + enterpriseAgency.toLocaleString();
  }

  // 9. PROPOSAL ASSEMBLY & PDF PRINT EXPORTER
  function assembleProposalProposal() {
    const form = document.getElementById("calculatorForm");
    
    // Sync client proposal information
    const webName = form.webName.value.trim() || "My Project";
    const purposeSelect = form.purpose;
    const purposeName = purposeSelect.options[purposeSelect.selectedIndex].text;
    const countrySelect = form.country;
    const countryName = countrySelect.options[countrySelect.selectedIndex].text;
    const sizeIndex = parseInt(form.size.value);
    const sizeOptions = ["1-5", "5-10", "10-25", "25-50", "50-100", "100+"];
    const sizeLabel = PRICING_CONFIG.sizes[sizeOptions[sizeIndex]].label;
    
    const symbol = currentEstimate.currencySymbol;

    // Fill PDF Header metadata text
    document.getElementById("pdfProjName").innerText = webName;
    document.getElementById("pdfDocId").innerText = "QT-" + Math.floor(Math.random() * 900000 + 100000);
    document.getElementById("pdfDocDate").innerText = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    
    // Fill client specifications summary panel
    document.getElementById("pdfSpecPurpose").innerText = purposeName;
    document.getElementById("pdfSpecPages").innerText = sizeLabel;
    document.getElementById("pdfSpecRegion").innerText = countryName;

    // Fill summary card metrics
    document.getElementById("pdfSumPrice").innerText = symbol + currentEstimate.totalPrice.toLocaleString();
    document.getElementById("pdfSumWeeks").innerText = currentEstimate.durationWeeks + " Weeks";
    document.getElementById("pdfSumHours").innerText = currentEstimate.totalHours + " Hours";

    // Rebuild pricing breakdown table
    const tableBody = document.getElementById("pdfTableBody");
    tableBody.innerHTML = "";

    // Base Architecture line item
    addProposalRow(tableBody, "Base Technical Architecture", `Core setup of database structures, environment scaffolding, and initial template configurations for ${purposeName} site.`, currentEstimate.designCost + currentEstimate.deployCost);

    // Development Cost itemized line
    let featureDetailsText = [];
    
    // Gather selected checkboxes for descriptions list
    const checkboxes = form.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => {
      if (cb.checked) {
        // Find label
        for (let cat in PRICING_CONFIG) {
          if (typeof PRICING_CONFIG[cat] === "object" && PRICING_CONFIG[cat][cb.name]) {
            featureDetailsText.push(PRICING_CONFIG[cat][cb.name].label);
            break;
          }
        }
      }
    });

    customApis.forEach(api => featureDetailsText.push(api.name + " API"));
    customIntegrations.forEach(i => featureDetailsText.push(i.name + " Integration"));

    let devDesc = `Core features and functional modules build.`;
    if (featureDetailsText.length > 0) {
      // Show first 4 features then dots
      const displayFeats = featureDetailsText.slice(0, 4);
      devDesc += ` Includes: ${displayFeats.join(", ")}`;
      if (featureDetailsText.length > 4) devDesc += ` and ${featureDetailsText.length - 4} other modules.`;
    }
    
    addProposalRow(tableBody, "Features & Custom Modules Dev", devDesc, currentEstimate.devCost);

    // Testing and Quality assurance line
    addProposalRow(tableBody, "QA Testing & Quality Assurance", `Cross-browser functional checks, mobile responsiveness audits, API telemetry assertions, and security tests.`, currentEstimate.testingCost);

    // Project management overhead
    addProposalRow(tableBody, "Project Management & Delivery", `Sprint scheduling, regular client sync meetings, deployment setups, and pipeline configurations.`, currentEstimate.pmCost);

    // Final Total Row
    const totalRow = document.createElement("tr");
    totalRow.className = "total-row";
    totalRow.innerHTML = `
      <td colspan="2">Total Project Estimate (Excl. Maintenance)</td>
      <td class="cost-cell">${symbol}${currentEstimate.totalPrice.toLocaleString()}</td>
    `;
    tableBody.appendChild(totalRow);
  }

  function addProposalRow(tableBody, title, desc, cost) {
    const symbol = currentEstimate.currencySymbol;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td style="font-weight:600; width:30%;">${title}</td>
      <td style="color:#555; width:50%; font-size:0.8rem;">${desc}</td>
      <td class="cost-cell" style="width:20%; font-family:var(--font-heading); font-weight:600; text-align:right;">${symbol}${Math.round(cost).toLocaleString()}</td>
    `;
    tableBody.appendChild(row);
  }

  // --- PDF EXPORT FUNCTION ---
  const downloadPdfBtn = document.getElementById("downloadPdfBtn");
  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener("click", () => {
      const element = document.getElementById("proposalPreviewArea");
      if (!element) return;

      const webName = document.getElementById("calculatorForm").webName.value.trim() || "Project";
      const filename = `${webName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_cost_estimate.pdf`;

      // Check if html2pdf is loaded
      if (typeof html2pdf !== "undefined") {
        // Options configuration
        const opt = {
          margin:       0.3,
          filename:     filename,
          image:        { type: 'jpeg', quality: 0.98 },
          html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
          jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        // Run exporter
        html2pdf().from(element).set(opt).save().then(() => {
          // Trigger confetti celebration on successful export
          if (typeof confetti !== "undefined") {
            confetti({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#8b5cf6', '#06b6d4', '#10b981']
            });
          }
        });
      } else {
        // Fallback to native print
        window.print();
      }
    });
  }

  // CSV/Excel Exporter fallback
  const downloadCsvBtn = document.getElementById("downloadCsvBtn");
  if (downloadCsvBtn) {
    downloadCsvBtn.addEventListener("click", () => {
      const form = document.getElementById("calculatorForm");
      const webName = form.webName.value.trim() || "Project";
      
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += "AI Website Cost Calculator Estimate Report\r\n";
      csvContent += `Project Name,${webName}\r\n`;
      csvContent += `Document ID,${document.getElementById("pdfDocId").innerText}\r\n`;
      csvContent += `Date,${document.getElementById("pdfDocDate").innerText}\r\n\r\n`;
      
      csvContent += "Category,Description,Cost\r\n";
      
      const symbol = currentEstimate.currencySymbol;
      csvContent += `Base Design & Infrastructure,Scaffolding & Architecture,${symbol}${currentEstimate.designCost + currentEstimate.deployCost}\r\n`;
      csvContent += `Features Development,Custom Modules,${symbol}${currentEstimate.devCost}\r\n`;
      csvContent += `QA & Testing,Quality Audits,${symbol}${currentEstimate.testingCost}\r\n`;
      csvContent += `Project Management,Coordination,${symbol}${currentEstimate.pmCost}\r\n`;
      csvContent += `Total Cost,,${symbol}${currentEstimate.totalPrice}\r\n\r\n`;
      
      csvContent += `Monthly Maintenance,Hosting & Monitoring,${symbol}${currentEstimate.maintMonthly}/mo\r\n`;
      csvContent += `Yearly Maintenance,Annual Support,${symbol}${currentEstimate.maintMonthly * 12}/yr\r\n`;
      csvContent += `3-Year Maintenance,Extended Plan,${symbol}${currentEstimate.maintMonthly * 36}\r\n`;

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `${webName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_estimate.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }
});
