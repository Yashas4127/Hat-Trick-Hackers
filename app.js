// Main Application Logic for Carbon Footprint Tracker

// Helper function to safely get CONFIG
function getConfig() {
    if (typeof CONFIG !== 'undefined') {
        return CONFIG;
    }
    if (typeof window !== 'undefined' && window.CONFIG) {
        return window.CONFIG;
    }
    // Fallback config if CONFIG is not loaded
    console.warn('CONFIG not found, using fallback');
    return {
        app: { demoMode: true },
        emissionFactors: {
            transport: { car: 0.41, flightShort: 0.158, publicTransport: 0.053 },
            energy: { electricity: 0.233, gas: 5.3 },
            food: { meatMeal: 7.19, dairyServing: 2.5 },
            waste: { wasteBag: 2.5, recyclingOffset: -1.2 },
            shopping: { general: 0.005, electronics: 50 }
        },
        conversions: { kgToTonnes: 0.001, treesPerTonne: 20 },
        ui: { chartColors: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'] },
        stripe: { priceId: 'price_premium_monthly' },
        chatbot: { mockMode: true, apiBase: 'http://localhost:5000' }
    };
}

// Initialize app on DOM load
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit to ensure CONFIG is loaded
    setTimeout(() => {
        initializeApp();
    }, 100);
});

// Global app state
const appState = {
    currentCalculation: null,
    userData: null,
    isPremium: false,
};

// Initialize application
async function initializeApp() {
    // Setup event listeners
    setupThemeToggle();
    setupNavigation();
    setupFloatingChat();
    setupCalculator();
    setupDashboard();
    setupHistory();
    setupInsights();
    setupGoals();
    setupTasks();
    setupPremium();
    setupProfile();
    setupAuth();

    // Load user data
    await loadUserData();

    // Initialize dashboard with demo data
    const config = getConfig();
    if (config && config.app && config.app.demoMode) {
        loadDemoData();
    }

    // Update dashboard on load
    updateDashboard();

    // Update UI based on user state
    updateUI();
    
    console.log('App initialized successfully');
}

// Theme Toggle
function setupThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const currentTheme = document.documentElement.getAttribute('data-theme');

    themeToggle.innerHTML = currentTheme === 'dark' ? '☀️' : '🌙';

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        themeToggle.innerHTML = newTheme === 'dark' ? '☀️' : '🌙';
    });
}

// Navigation
function setupNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');

    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking a link (except chat link which opens modal)
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.id !== 'chatLink') {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
            });
        }
    });
    
    // Close mobile menu when chat link opens modal
    const chatLink = document.getElementById('chatLink');
    if (chatLink) {
        chatLink.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// Scroll to section helper
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Floating Chat Modal Setup
function setupFloatingChat() {
    const chatLink = document.getElementById('chatLink');
    const floatingChatButton = document.getElementById('floatingChatButton');
    const floatingChatModal = document.getElementById('floatingChatModal');
    const floatingChatClose = document.getElementById('floatingChatClose');

    // Open modal when chat link is clicked
    if (chatLink) {
        chatLink.addEventListener('click', (e) => {
            e.preventDefault();
            openFloatingChat();
        });
    }

    // Open modal when floating chat button is clicked
    if (floatingChatButton) {
        floatingChatButton.addEventListener('click', (e) => {
            e.preventDefault();
            openFloatingChat();
        });
    }

    // Close modal when close button is clicked
    if (floatingChatClose) {
        floatingChatClose.addEventListener('click', () => {
            closeFloatingChat();
        });
    }

    // Close modal when clicking outside the container
    if (floatingChatModal) {
        floatingChatModal.addEventListener('click', (e) => {
            if (e.target === floatingChatModal) {
                closeFloatingChat();
            }
        });
    }

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && floatingChatModal && !floatingChatModal.classList.contains('hidden')) {
            closeFloatingChat();
        }
    });
}

// Open floating chat modal
function openFloatingChat() {
    const floatingChatModal = document.getElementById('floatingChatModal');
    const floatingChatButton = document.getElementById('floatingChatButton');
    const floatingChatIframe = document.getElementById('floatingChatIframe');
    
    if (floatingChatModal) {
        floatingChatModal.style.display = 'flex';
        floatingChatModal.classList.remove('hidden');
        
        // Hide floating button when modal is open
        if (floatingChatButton) {
            floatingChatButton.style.display = 'none';
        }
        
        // Reload iframe to ensure fresh content
        if (floatingChatIframe) {
            floatingChatIframe.src = floatingChatIframe.src;
        }
        
        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden';
    }
}

// Close floating chat modal
function closeFloatingChat() {
    const floatingChatModal = document.getElementById('floatingChatModal');
    const floatingChatButton = document.getElementById('floatingChatButton');
    
    if (floatingChatModal) {
        floatingChatModal.classList.add('hidden');
        setTimeout(() => {
            floatingChatModal.style.display = 'none';
        }, 300); // Wait for animation to complete
        
        // Show floating button again when modal is closed
        if (floatingChatButton) {
            floatingChatButton.style.display = 'flex';
        }
        
        // Restore body scroll
        document.body.style.overflow = '';
    }
}

// Calculator Setup
function setupCalculator() {
    const calcTabs = document.querySelectorAll('.calc-tab');
    const calcPanels = document.querySelectorAll('.calc-panel');
    const calculateBtn = document.getElementById('calculateBtn');
    const saveCalculationBtn = document.getElementById('saveCalculationBtn');

    if (!calculateBtn) {
        console.error('Calculate button not found');
        return;
    }

    // Tab switching
    calcTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const category = tab.getAttribute('data-category');
            
            // Update active tab
            calcTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Update active panel
            calcPanels.forEach(p => p.classList.remove('active'));
            const panel = document.getElementById(`${category}-panel`);
            if (panel) {
                panel.classList.add('active');
            }
        });
    });

    // Calculate button
    calculateBtn.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Show loading state
        const btnText = document.getElementById('calculateBtnText');
        const btnLoading = document.getElementById('calculateBtnLoading');
        if (btnText && btnLoading) {
            btnText.style.display = 'none';
            btnLoading.style.display = 'inline';
        }
        calculateBtn.disabled = true;
        
        // Small delay to show loading state, then calculate
        setTimeout(() => {
            try {
                const result = calculateFootprint();
                // If calculation returns false or undefined, there was an error
                if (result === false) {
                    console.error('Calculation returned false');
                }
            } catch (error) {
                console.error('Error calculating footprint:', error);
                // Still show result even if there's an error, as long as we have a value
                if (appState.currentCalculation && appState.currentCalculation.co2e !== undefined) {
                    displayCalculationResult(appState.currentCalculation.co2e);
                } else {
                    alert('Error calculating footprint. Please check your inputs and try again. Error: ' + (error.message || error));
                }
            } finally {
                // Hide loading state
                if (btnText && btnLoading) {
                    btnText.style.display = 'inline';
                    btnLoading.style.display = 'none';
                }
                calculateBtn.disabled = false;
            }
        }, 100);
    });

    // Allow Enter key to trigger calculation
    document.querySelectorAll('.calculator-content .input-field').forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                calculateBtn.click();
            }
        });
    });

    // Save calculation button
    if (saveCalculationBtn) {
        saveCalculationBtn.addEventListener('click', () => {
            saveCalculation();
        });
    }
}

// Calculate Carbon Footprint
function calculateFootprint() {
    console.log('Starting calculation...');
    
    // Get CONFIG safely
    const CONFIG_TO_USE = getConfig();
    
    if (!CONFIG_TO_USE || !CONFIG_TO_USE.emissionFactors) {
        console.error('CONFIG not loaded');
        alert('Configuration not loaded. Please refresh the page and ensure config.js loads before app.js.');
        return false;
    }

    const factors = CONFIG_TO_USE.emissionFactors;
    let totalCo2e = 0; // kg CO2e

    // Helper function to safely parse float with default 0
    const safeParseFloat = (elementId) => {
        const element = document.getElementById(elementId);
        if (!element) {
            console.warn(`Element ${elementId} not found, defaulting to 0`);
            return 0;
        }
        const value = parseFloat(element.value);
        return isNaN(value) || value < 0 ? 0 : value;
    };

    try {
        // Transport - All values default to 0 if not provided (inputs are already daily)
        const carMilesPerDay = safeParseFloat('car-miles');
        const flightsPerDay = safeParseFloat('flights');
        const publicTransportPerDay = safeParseFloat('public-transport');
        
        const transportCarCo2e = carMilesPerDay * factors.transport.car; // Daily
        const transportFlightsCo2e = flightsPerDay * 1000 * factors.transport.flightShort; // Daily (1000km per flight)
        const transportPublicCo2e = publicTransportPerDay * factors.transport.publicTransport; // Daily
        
        totalCo2e += transportCarCo2e;
        totalCo2e += transportFlightsCo2e;
        totalCo2e += transportPublicCo2e;

        console.log('Transport calculation:', {
            carMilesPerDay,
            flightsPerDay,
            publicTransportPerDay,
            carCo2e: transportCarCo2e.toFixed(2),
            flightsCo2e: transportFlightsCo2e.toFixed(2),
            publicCo2e: transportPublicCo2e.toFixed(2)
        });

        // Energy - All values default to 0 if not provided (inputs are already daily)
        const electricityPerDay = safeParseFloat('electricity');
        const gasPerDay = safeParseFloat('gas');
        const renewablePercent = Math.min(100, Math.max(0, safeParseFloat('renewable-percent'))); // Clamp 0-100
        
        const electricityEmissions = electricityPerDay * factors.energy.electricity * (1 - renewablePercent / 100);
        const gasCo2e = gasPerDay * factors.energy.gas; // Daily
        
        totalCo2e += electricityEmissions;
        totalCo2e += gasCo2e;

        console.log('Energy calculation:', {
            electricityPerDay,
            gasPerDay,
            renewablePercent,
            electricityEmissions: electricityEmissions.toFixed(2),
            gasCo2e: gasCo2e.toFixed(2)
        });

        // Food - All values default to 0 if not provided (inputs are already daily)
        const meatMealsPerDay = safeParseFloat('meat-meals');
        const dairyPerDay = safeParseFloat('dairy-products');
        const localFoodPercent = Math.min(100, Math.max(0, safeParseFloat('local-food'))); // Clamp 0-100
        
        const meatReduction = Math.max(0.8, 1 - (localFoodPercent / 100) * 0.2); // 20% reduction max for local
        const foodMeatCo2e = meatMealsPerDay * factors.food.meatMeal * meatReduction; // Daily
        const foodDairyCo2e = dairyPerDay * factors.food.dairyServing; // Daily
        
        totalCo2e += foodMeatCo2e;
        totalCo2e += foodDairyCo2e;

        console.log('Food calculation:', {
            meatMealsPerDay,
            dairyPerDay,
            localFoodPercent,
            meatCo2e: foodMeatCo2e.toFixed(2),
            dairyCo2e: foodDairyCo2e.toFixed(2)
        });

        // Waste - All values default to 0 if not provided (inputs are already daily)
        const wasteBagsPerDay = safeParseFloat('waste-bags');
        const recyclingPercent = Math.min(100, Math.max(0, safeParseFloat('recycling-percent'))); // Clamp 0-100
        
        const wasteEmissions = wasteBagsPerDay * factors.waste.wasteBag; // Daily
        const recyclingOffset = wasteEmissions * (recyclingPercent / 100) * Math.abs(factors.waste.recyclingOffset);
        const wasteCo2e = wasteEmissions - recyclingOffset;
        
        totalCo2e += wasteCo2e;

        console.log('Waste calculation:', {
            wasteBagsPerDay,
            recyclingPercent,
            wasteEmissions: wasteEmissions.toFixed(2),
            recyclingOffset: recyclingOffset.toFixed(2),
            netWasteCo2e: wasteCo2e.toFixed(2)
        });

        // Shopping - All values default to 0 if not provided (inputs are already daily)
        const shoppingSpendPerDay = safeParseFloat('shopping-spend');
        const electronicsPerDay = safeParseFloat('electronics');
        
        const shoppingCo2e = shoppingSpendPerDay * factors.shopping.general; // Daily
        const electronicsCo2e = electronicsPerDay * factors.shopping.electronics; // Daily
        
        totalCo2e += shoppingCo2e;
        totalCo2e += electronicsCo2e;

        console.log('Shopping calculation:', {
            shoppingSpendPerDay,
            electronicsPerDay,
            shoppingCo2e: shoppingCo2e.toFixed(2),
            electronicsCo2e: electronicsCo2e.toFixed(2)
        });

        // Convert to tonnes and store (daily values)
        const kgToTonnes = CONFIG_TO_USE.conversions?.kgToTonnes || 0.001;
        const totalTonnes = totalCo2e * kgToTonnes;
        
        console.log('Total calculation (daily):', {
            totalKgCo2e: totalCo2e.toFixed(2),
            totalTonnesCo2e: totalTonnes.toFixed(2)
        });
        
        // Ensure totalTonnes is a valid number
        const finalTotalTonnes = isNaN(totalTonnes) || totalTonnes < 0 ? 0 : totalTonnes;
        
        appState.currentCalculation = {
            co2e: finalTotalTonnes,
            category: 'mixed', // Mixed category since it includes all
            timestamp: new Date().toISOString(),
            breakdown: {
                transport: (transportCarCo2e + transportFlightsCo2e + transportPublicCo2e) * kgToTonnes,
                energy: (electricityEmissions + gasCo2e) * kgToTonnes,
                food: (foodMeatCo2e + foodDairyCo2e) * kgToTonnes,
                waste: wasteCo2e * kgToTonnes,
                shopping: (shoppingCo2e + electronicsCo2e) * kgToTonnes
            }
        };

        // Get previous calculation for comparison
        const previousCalculation = getPreviousCalculation();
        
        // Display result with comparison
        console.log('About to display result:', finalTotalTonnes);
        displayCalculationResult(finalTotalTonnes, previousCalculation);
        
    } catch (error) {
        console.error('Error in calculateFootprint:', error);
        // Don't throw error, instead show a default result of 0
        console.warn('Calculation error, defaulting to 0:', error);
        const totalTonnes = 0;
        
        appState.currentCalculation = {
            co2e: totalTonnes,
            category: 'mixed',
            timestamp: new Date().toISOString(),
        };
        
        displayCalculationResult(totalTonnes);
        return false; // Return false to indicate error but don't throw
    }
    
    return true; // Success
}

// Get Previous Calculation for Comparison
function getPreviousCalculation() {
    const logs = api.getCarbonLogs();
    if (logs.length === 0) return null;
    
    // Get the most recent calculation
    const sortedLogs = logs.sort((a, b) => {
        const dateA = new Date(a.timestamp || a.date || 0);
        const dateB = new Date(b.timestamp || b.date || 0);
        return dateB - dateA;
    });
    
    return sortedLogs[0];
}

// Display Calculation Result
function displayCalculationResult(tonnes, previousCalculation = null) {
    console.log('Displaying result:', tonnes, 'Previous:', previousCalculation);
    
    const resultDiv = document.getElementById('calculationResult');
    const resultValue = document.getElementById('resultValue');
    const resultDescription = document.getElementById('resultDescription');
    
    if (!resultDiv || !resultValue) {
        console.error('Result display elements not found', {
            resultDiv: !!resultDiv,
            resultValue: !!resultValue
        });
        alert(`Your daily carbon footprint is ${tonnes.toFixed(2)} tCO₂e`);
        return;
    }
    
    // Ensure tonnes is a valid number
    const displayValue = isNaN(tonnes) || tonnes < 0 ? 0 : tonnes;
    
    console.log('Setting result value to:', displayValue.toFixed(2));
    resultValue.textContent = displayValue.toFixed(2);
    
    // Build description with comparison
    if (resultDescription) {
        let description = '';
        
        if (displayValue === 0) {
            description = 'Enter values in any category above to calculate your footprint. Empty fields default to 0.';
        } else {
            // Base description (converted to daily average)
            // Global average ~4.8 tCO₂e/year = ~0.013 tCO₂e/day
            if (displayValue < 0.013) {
                description = 'Great! This is below the global daily average of ~0.013 tCO₂e per person.';
            } else if (displayValue < 0.022) {
                description = 'This is close to the global daily average. Consider ways to reduce further.';
            } else {
                description = 'This is above the daily average. Explore our insights for reduction tips!';
            }
            
            // Add comparison if previous calculation exists
            if (previousCalculation && previousCalculation.co2e) {
                const previousValue = parseFloat(previousCalculation.co2e) || 0;
                const difference = displayValue - previousValue;
                const percentChange = previousValue > 0 ? ((difference / previousValue) * 100) : 0;
                
                if (Math.abs(difference) > 0.01) { // Only show if significant difference
                    if (difference < 0) {
                        description += ` 🎉 This is ${Math.abs(difference).toFixed(2)} tCO₂e less (${Math.abs(percentChange).toFixed(1)}% reduction) than your last calculation!`;
                    } else {
                        description += ` 📈 This is ${difference.toFixed(2)} tCO₂e more (${percentChange.toFixed(1)}% increase) than your last calculation.`;
                    }
                } else {
                    description += ' This matches your previous calculation.';
                }
            }
        }
        
        resultDescription.textContent = description;
        resultDescription.style.display = 'block';
    }
    
    // Force display styles - use !important to override any CSS
    resultDiv.style.setProperty('display', 'block', 'important');
    resultDiv.style.setProperty('visibility', 'visible', 'important');
    resultDiv.style.setProperty('opacity', '1', 'important');
    
    console.log('Result div display style:', resultDiv.style.display);
    
    // Scroll to result smoothly
    setTimeout(() => {
        resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 200);
}

// Get Current Category
function getCurrentCategory() {
    const activeTab = document.querySelector('.calc-tab.active');
    return activeTab ? activeTab.getAttribute('data-category') : 'transport';
}

// Save Calculation
async function saveCalculation() {
    if (!appState.currentCalculation) {
        alert('No calculation to save. Please calculate your footprint first.');
        return;
    }

    const saveBtn = document.getElementById('saveCalculationBtn');
    const originalText = saveBtn ? saveBtn.textContent : 'Save to Dashboard';
    
    try {
        // Show loading state
        if (saveBtn) {
            saveBtn.disabled = true;
            saveBtn.textContent = 'Saving...';
        }

        const now = new Date();
        const currentDate = now.toISOString().split('T')[0]; // YYYY-MM-DD format
        const currentTimestamp = now.toISOString();
        const user_id = api.user?.id || null;
        const config = getConfig();
        const baseUrl = config.api?.baseUrl || 'http://localhost:5000/api';
        const CONFIG_TO_USE = getConfig();
        const factors = CONFIG_TO_USE.emissionFactors;

        // Get previous calculation for notes
        const previousCalculation = getPreviousCalculation();
        let notes = `Calculated footprint: ${appState.currentCalculation.co2e.toFixed(2)} tCO₂e/day`;
        
        if (previousCalculation && previousCalculation.co2e) {
            const previousValue = parseFloat(previousCalculation.co2e) || 0;
            const difference = appState.currentCalculation.co2e - previousValue;
            if (Math.abs(difference) > 0.01) {
                if (difference < 0) {
                    notes += ` (${Math.abs(difference).toFixed(2)} tCO₂e reduction from previous)`;
                } else {
                    notes += ` (${difference.toFixed(2)} tCO₂e increase from previous)`;
                }
            }
        }

        // Save to local storage (existing functionality)
        const logData = {
            category: appState.currentCalculation.category || 'mixed',
            co2e: appState.currentCalculation.co2e,
            value: appState.currentCalculation.co2e,
            notes: notes,
            timestamp: currentTimestamp,
            date: currentDate,
        };
        
        console.log('Saving calculation to local storage:', logData);
        const savedLog = await api.saveCarbonLog(logData);
        console.log('Calculation saved to local storage:', savedLog);
        
        // Immediately update history from local storage to show the new entry
        updateHistoryFromStorage();

        // Save to CarbonBuddy API with actual input values from calculator
        const breakdown = appState.currentCalculation.breakdown || {};
        const kgToTonnes = 0.001;
        
        // Helper to get input values
        const getInputValue = (id) => {
            const el = document.getElementById(id);
            return el ? parseFloat(el.value) || 0 : 0;
        };
        
        // Save transport entries - CAR (inputs are already daily)
        const carMilesPerDay = getInputValue('car-miles');
        if (carMilesPerDay > 0) {
            const carKmPerDay = carMilesPerDay * 1.60934; // Convert miles to km
            const carEmissionsKg = carMilesPerDay * factors.transport.car; // Daily emissions in kg
            const transportCarKg = carEmissionsKg;
            const carCo2eTonnes = transportCarKg * 0.001; // Convert kg to tonnes
            
            // Save to local storage for history display
            const carLogData = {
                category: 'transport',
                co2e: carCo2eTonnes,
                value: carCo2eTonnes,
                notes: `Car travel: ${carMilesPerDay.toFixed(2)} miles/day from calculator`,
                timestamp: currentTimestamp,
                date: currentDate,
                subcategory: 'car',
                amount: carKmPerDay,
                units: 'km',
                emissions_kg: transportCarKg
            };
            await api.saveCarbonLog(carLogData);
            
            try {
                const response = await fetch(`${baseUrl}/logEntry`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(user_id && { 'X-User-Id': user_id }),
                    },
                    body: JSON.stringify({
                        user_id: user_id,
                        category: 'transport',
                        subcategory: 'car',
                        distance_km: carKmPerDay, // Daily km
                        amount: carKmPerDay,
                        units: 'km',
                        date: currentDate,
                        emissions_kg: transportCarKg,
                        notes: `Car travel: ${carMilesPerDay.toFixed(2)} miles/day from calculator`,
                    }),
                });
                if (!response.ok) console.error('Failed to save car entry');
            } catch (error) {
                console.error('Error saving car entry:', error);
            }
        }
        
        // Save transport entries - PUBLIC TRANSPORT (inputs are already daily)
        const publicMilesPerDay = getInputValue('public-transport');
        if (publicMilesPerDay > 0) {
            const publicKmPerDay = publicMilesPerDay * 1.60934; // Convert miles to km
            const transportPublicKg = publicMilesPerDay * factors.transport.publicTransport; // Daily emissions in kg
            const publicCo2eTonnes = transportPublicKg * 0.001; // Convert kg to tonnes
            
            // Save to local storage for history display
            const publicLogData = {
                category: 'transport',
                co2e: publicCo2eTonnes,
                value: publicCo2eTonnes,
                notes: `Public transport: ${publicMilesPerDay.toFixed(2)} miles/day from calculator`,
                timestamp: currentTimestamp,
                date: currentDate,
                subcategory: 'bus',
                amount: publicKmPerDay,
                units: 'km',
                emissions_kg: transportPublicKg
            };
            await api.saveCarbonLog(publicLogData);
            
            try {
                await fetch(`${baseUrl}/logEntry`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(user_id && { 'X-User-Id': user_id }),
                    },
                    body: JSON.stringify({
                        user_id: user_id,
                        category: 'transport',
                        subcategory: 'bus',
                        distance_km: publicKmPerDay, // Daily km
                        amount: publicKmPerDay,
                        units: 'km',
                        date: currentDate,
                        emissions_kg: transportPublicKg,
                        notes: `Public transport: ${publicMilesPerDay.toFixed(2)} miles/day from calculator`,
                    }),
                });
            } catch (error) {
                console.error('Error saving public transport entry:', error);
            }
        }
        
        // Save transport entries - FLIGHTS (inputs are already daily)
        const flightsPerDay = getInputValue('flights');
        if (flightsPerDay > 0) {
            const flightKmPerDay = flightsPerDay * 1000; // 1000km per flight
            const transportFlightsKg = flightsPerDay * 1000 * factors.transport.flightShort; // Daily emissions in kg
            const flightsCo2eTonnes = transportFlightsKg * 0.001; // Convert kg to tonnes
            
            // Save to local storage for history display
            const flightsLogData = {
                category: 'transport',
                co2e: flightsCo2eTonnes,
                value: flightsCo2eTonnes,
                notes: `${flightsPerDay.toFixed(4)} short-haul flights/day from calculator`,
                timestamp: currentTimestamp,
                date: currentDate,
                subcategory: 'flight',
                amount: flightsPerDay,
                units: 'flights',
                emissions_kg: transportFlightsKg
            };
            await api.saveCarbonLog(flightsLogData);
            
            try {
                await fetch(`${baseUrl}/logEntry`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(user_id && { 'X-User-Id': user_id }),
                    },
                    body: JSON.stringify({
                        user_id: user_id,
                        category: 'transport',
                        subcategory: 'flight',
                        distance_km: flightKmPerDay,
                        amount: flightsPerDay,
                        units: 'flights',
                        date: currentDate,
                        emissions_kg: transportFlightsKg,
                        notes: `${flightsPerDay.toFixed(4)} short-haul flights/day from calculator`,
                    }),
                });
            } catch (error) {
                console.error('Error saving flights entry:', error);
            }
        }

        // Save energy entries - ELECTRICITY (inputs are already daily)
        const electricityPerDay = getInputValue('electricity');
        if (electricityPerDay > 0) {
            const renewablePercent = Math.min(100, Math.max(0, getInputValue('renewable-percent')));
            const electricityKg = electricityPerDay * factors.energy.electricity * (1 - renewablePercent / 100); // Daily emissions in kg
            const electricityCo2eTonnes = electricityKg * 0.001; // Convert kg to tonnes
            
            // Save to local storage for history display
            const electricityLogData = {
                category: 'energy',
                co2e: electricityCo2eTonnes,
                value: electricityCo2eTonnes,
                notes: `Electricity: ${electricityPerDay.toFixed(2)} kWh/day, ${renewablePercent}% renewable from calculator`,
                timestamp: currentTimestamp,
                date: currentDate,
                subcategory: 'electricity',
                amount: electricityPerDay,
                units: 'kWh',
                emissions_kg: electricityKg
            };
            await api.saveCarbonLog(electricityLogData);
            
            try {
                await fetch(`${baseUrl}/logEntry`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(user_id && { 'X-User-Id': user_id }),
                    },
                    body: JSON.stringify({
                        user_id: user_id,
                        category: 'energy',
                        subcategory: 'electricity',
                        amount: electricityPerDay, // Daily kWh
                        units: 'kWh',
                        date: currentDate,
                        emissions_kg: electricityKg,
                        notes: `Electricity: ${electricityPerDay.toFixed(2)} kWh/day, ${renewablePercent}% renewable from calculator`,
                        emission_factor: factors.energy.electricity * (1 - renewablePercent / 100),
                    }),
                });
            } catch (error) {
                console.error('Error saving electricity entry:', error);
            }
        }

        // Save energy entries - GAS (inputs are already daily)
        const gasPerDay = getInputValue('gas');
        if (gasPerDay > 0) {
            const gasKg = gasPerDay * factors.energy.gas; // Daily emissions in kg
            const gasCo2eTonnes = gasKg * 0.001; // Convert kg to tonnes
            
            // Save to local storage for history display
            const gasLogData = {
                category: 'energy',
                co2e: gasCo2eTonnes,
                value: gasCo2eTonnes,
                notes: `Natural gas: ${gasPerDay.toFixed(3)} therms/day from calculator`,
                timestamp: currentTimestamp,
                date: currentDate,
                subcategory: 'gas',
                amount: gasPerDay,
                units: 'therms',
                emissions_kg: gasKg
            };
            await api.saveCarbonLog(gasLogData);
            
            try {
                await fetch(`${baseUrl}/logEntry`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(user_id && { 'X-User-Id': user_id }),
                    },
                    body: JSON.stringify({
                        user_id: user_id,
                        category: 'energy',
                        subcategory: 'gas',
                        amount: gasPerDay, // Daily therms
                        units: 'therms',
                        date: currentDate,
                        emissions_kg: gasKg,
                        notes: `Natural gas: ${gasPerDay.toFixed(3)} therms/day from calculator`,
                        emission_factor: factors.energy.gas,
                    }),
                });
            } catch (error) {
                console.error('Error saving gas entry:', error);
            }
        }

        // Save food entries - MEAT (inputs are already daily)
        const meatMealsPerDay = getInputValue('meat-meals');
        if (meatMealsPerDay > 0) {
            const localFoodPercent = Math.min(100, Math.max(0, getInputValue('local-food')));
            const meatReduction = Math.max(0.8, 1 - (localFoodPercent / 100) * 0.2);
            const meatKg = meatMealsPerDay * factors.food.meatMeal * meatReduction; // Daily emissions in kg
            const meatCo2eTonnes = meatKg * 0.001; // Convert kg to tonnes
            
            // Save to local storage for history display
            const meatLogData = {
                category: 'food',
                co2e: meatCo2eTonnes,
                value: meatCo2eTonnes,
                notes: `Meat meals: ${meatMealsPerDay.toFixed(2)} per day, ${localFoodPercent}% local from calculator`,
                timestamp: currentTimestamp,
                date: currentDate,
                subcategory: 'meat',
                amount: meatMealsPerDay,
                units: 'meals',
                emissions_kg: meatKg
            };
            await api.saveCarbonLog(meatLogData);
            
            try {
                await fetch(`${baseUrl}/logEntry`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(user_id && { 'X-User-Id': user_id }),
                    },
                    body: JSON.stringify({
                        user_id: user_id,
                        category: 'food',
                        subcategory: 'meat',
                        amount: meatMealsPerDay, // Daily meals
                        units: 'meals',
                        date: currentDate,
                        emissions_kg: meatKg,
                        notes: `Meat meals: ${meatMealsPerDay.toFixed(2)} per day, ${localFoodPercent}% local from calculator`,
                        emission_factor: factors.food.meatMeal * meatReduction,
                    }),
                });
            } catch (error) {
                console.error('Error saving meat entry:', error);
            }
        }

        // Save food entries - DAIRY (inputs are already daily)
        const dairyPerDay = getInputValue('dairy-products');
        if (dairyPerDay > 0) {
            const dairyKg = dairyPerDay * factors.food.dairyServing; // Daily emissions in kg
            const dairyCo2eTonnes = dairyKg * 0.001; // Convert kg to tonnes
            
            // Save to local storage for history display
            const dairyLogData = {
                category: 'food',
                co2e: dairyCo2eTonnes,
                value: dairyCo2eTonnes,
                notes: `Dairy: ${dairyPerDay.toFixed(2)} servings/day from calculator`,
                timestamp: currentTimestamp,
                date: currentDate,
                subcategory: 'dairy',
                amount: dairyPerDay,
                units: 'servings',
                emissions_kg: dairyKg
            };
            await api.saveCarbonLog(dairyLogData);
            
            try {
                await fetch(`${baseUrl}/logEntry`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(user_id && { 'X-User-Id': user_id }),
                    },
                    body: JSON.stringify({
                        user_id: user_id,
                        category: 'food',
                        subcategory: 'dairy',
                        amount: dairyPerDay, // Daily servings
                        units: 'servings',
                        date: currentDate,
                        emissions_kg: dairyKg,
                        notes: `Dairy: ${dairyPerDay.toFixed(2)} servings/day from calculator`,
                        emission_factor: factors.food.dairyServing,
                    }),
                });
            } catch (error) {
                console.error('Error saving dairy entry:', error);
            }
        }

        // Save shopping entries (inputs are already daily)
        const shoppingSpendPerDay = getInputValue('shopping-spend');
        if (shoppingSpendPerDay > 0) {
            const shoppingKg = shoppingSpendPerDay * factors.shopping.general; // Daily emissions in kg
            const shoppingCo2eTonnes = shoppingKg * 0.001; // Convert kg to tonnes
            
            // Save to local storage for history display
            const shoppingLogData = {
                category: 'shopping',
                co2e: shoppingCo2eTonnes,
                value: shoppingCo2eTonnes,
                notes: `Shopping: $${shoppingSpendPerDay.toFixed(2)}/day from calculator`,
                timestamp: currentTimestamp,
                date: currentDate,
                subcategory: 'general',
                amount: shoppingSpendPerDay,
                units: '$',
                emissions_kg: shoppingKg
            };
            await api.saveCarbonLog(shoppingLogData);
            
            try {
                await fetch(`${baseUrl}/logEntry`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(user_id && { 'X-User-Id': user_id }),
                    },
                    body: JSON.stringify({
                        user_id: user_id,
                        category: 'shopping',
                        subcategory: 'general',
                        amount: shoppingSpendPerDay, // Daily spending
                        units: '$',
                        date: currentDate,
                        emissions_kg: shoppingKg,
                        notes: `Shopping: $${shoppingSpendPerDay.toFixed(2)}/day from calculator`,
                        emission_factor: factors.shopping.general,
                    }),
                });
            } catch (error) {
                console.error('Error saving shopping entry:', error);
            }
        }

        // Save shopping entries - ELECTRONICS (inputs are already daily)
        const electronicsPerDay = getInputValue('electronics');
        if (electronicsPerDay > 0) {
            const electronicsKg = electronicsPerDay * factors.shopping.electronics; // Daily emissions in kg
            const electronicsCo2eTonnes = electronicsKg * 0.001; // Convert kg to tonnes
            
            // Save to local storage for history display
            const electronicsLogData = {
                category: 'shopping',
                co2e: electronicsCo2eTonnes,
                value: electronicsCo2eTonnes,
                notes: `Electronics: ${electronicsPerDay.toFixed(4)} items/day from calculator`,
                timestamp: currentTimestamp,
                date: currentDate,
                subcategory: 'electronics',
                amount: electronicsPerDay,
                units: 'items',
                emissions_kg: electronicsKg
            };
            await api.saveCarbonLog(electronicsLogData);
            
            try {
                await fetch(`${baseUrl}/logEntry`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(user_id && { 'X-User-Id': user_id }),
                    },
                    body: JSON.stringify({
                        user_id: user_id,
                        category: 'shopping',
                        subcategory: 'electronics',
                        amount: electronicsPerDay,
                        units: 'items',
                        date: currentDate,
                        emissions_kg: electronicsKg,
                        notes: `Electronics: ${electronicsPerDay.toFixed(4)} items/day from calculator`,
                        emission_factor: factors.shopping.electronics,
                    }),
                });
            } catch (error) {
                console.error('Error saving electronics entry:', error);
            }
        }

        // Save waste entries (inputs are already daily)
        const wasteBagsPerDay = getInputValue('waste-bags');
        if (wasteBagsPerDay > 0) {
            const recyclingPercent = Math.min(100, Math.max(0, getInputValue('recycling-percent')));
            const wasteEmissions = wasteBagsPerDay * factors.waste.wasteBag;
            const recyclingOffset = wasteEmissions * (recyclingPercent / 100) * Math.abs(factors.waste.recyclingOffset);
            const wasteKg = wasteEmissions - recyclingOffset;
            const wasteCo2eTonnes = wasteKg * 0.001; // Convert kg to tonnes
            
            // Save to local storage for history display
            const wasteLogData = {
                category: 'other',
                co2e: wasteCo2eTonnes,
                value: wasteCo2eTonnes,
                notes: `Waste: ${wasteBagsPerDay.toFixed(2)} bags/day, ${recyclingPercent}% recycling from calculator`,
                timestamp: currentTimestamp,
                date: currentDate,
                subcategory: 'waste',
                amount: wasteBagsPerDay,
                units: 'bags',
                emissions_kg: wasteKg
            };
            await api.saveCarbonLog(wasteLogData);
            
            try {
                await fetch(`${baseUrl}/logEntry`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(user_id && { 'X-User-Id': user_id }),
                    },
                    body: JSON.stringify({
                        user_id: user_id,
                        category: 'other',
                        subcategory: 'waste',
                        amount: wasteBagsPerDay, // Daily bags
                        units: 'bags',
                        date: currentDate,
                        emissions_kg: wasteKg,
                        notes: `Waste: ${wasteBagsPerDay.toFixed(2)} bags/day, ${recyclingPercent}% recycling from calculator`,
                        emission_factor: factors.waste.wasteBag * (1 - (recyclingPercent / 100) * Math.abs(factors.waste.recyclingOffset) / factors.waste.wasteBag),
                    }),
                });
            } catch (error) {
                console.error('Error saving waste entry:', error);
            }
        }
        
        // Wait a moment for all API calls to complete, then update dashboard and history
        setTimeout(async () => {
            updateDashboard(); // Synchronous function
            
            // Force refresh history - ensure it's updated with latest data from all saved entries
            // Get fresh logs after all individual entries have been saved
            const allLogs = api.getCarbonLogs();
            console.log('Total logs after all saves:', allLogs.length);
            
            if (allLogs.length > 0) {
                // Display history with all saved entries (matches PDF data)
                displayHistoryFromLocalLogs(allLogs);
                
                // Visual feedback
                const tableBody = document.getElementById('dailyHistoryTableBody');
                if (tableBody) {
                    tableBody.style.transition = 'opacity 0.3s ease';
                    tableBody.style.opacity = '0.8';
                    setTimeout(() => {
                        tableBody.style.opacity = '1';
                    }, 300);
                }
            } else {
                updateHistoryFromStorage();
            }
            
            // Also try to load from API in background (non-blocking) for sync
            setTimeout(async () => {
                try {
                    await loadHistory(); // This will try API first, then fallback to local
                } catch (error) {
                    console.warn('API history load failed, using local storage:', error);
                    // Re-display from local storage to ensure consistency
                    const logs = api.getCarbonLogs();
                    if (logs.length > 0) {
                        displayHistoryFromLocalLogs(logs);
                    }
                }
            }, 300);
            
            // Show success message
            if (saveBtn) {
                saveBtn.textContent = '✓ Saved!';
                saveBtn.style.background = 'var(--accent-primary)';
                saveBtn.style.color = 'white';
                
                setTimeout(() => {
                    saveBtn.textContent = originalText;
                    saveBtn.disabled = false;
                    saveBtn.style.background = '';
                    saveBtn.style.color = '';
                }, 2000);
            }
            
            // Final update to ensure history is current
            updateHistoryFromStorage();
            
            // Show notification with link to Detailed History board
            showNotification('Calculation saved! History updated. Click here to view.', 'success', () => {
                scrollToSection('history');
                // Final refresh when user clicks to view history
                setTimeout(() => {
                    updateHistoryFromStorage();
                    // Highlight the history table briefly to show it's been updated
                    const historyTable = document.getElementById('dailyHistoryTable');
                    if (historyTable) {
                        historyTable.style.transition = 'background-color 0.5s ease';
                        historyTable.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
                        setTimeout(() => {
                            historyTable.style.backgroundColor = '';
                        }, 2000);
                    }
                }, 100);
            });
        }, 500); // Wait 500ms for API calls to complete
        
    } catch (error) {
        console.error('Error saving calculation:', error);
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.textContent = originalText;
        }
        alert('Error saving calculation. Please try again. Error: ' + (error.message || error));
    }
}

// Show Notification
function showNotification(message, type = 'info', onClick = null) {
    // Remove existing notifications
    document.querySelectorAll('.notification').forEach(n => n.remove());
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? 'var(--accent-primary)' : 'var(--accent-danger)'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
        cursor: ${onClick ? 'pointer' : 'default'};
    `;
    
    if (onClick) {
        notification.addEventListener('click', onClick);
        notification.style.cursor = 'pointer';
    }
    
    // Add animation style if not exists
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// Dashboard Setup
function setupDashboard() {
    const exportBtn = document.getElementById('exportBtn');
    
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            handleExport();
        });
    }

    // Initialize charts
    initializeCharts();
}

// Initialize Charts
function initializeCharts() {
    // Trend Chart
    const trendCtx = document.getElementById('trendChart');
    if (trendCtx) {
        drawTrendChart(trendCtx);
    }

    // Category Chart
    const categoryCtx = document.getElementById('categoryChart');
    if (categoryCtx) {
        drawCategoryChart(categoryCtx);
    }
}

// Draw Trend Chart (simple canvas-based chart)
function drawTrendChart(canvas) {
    const ctx = canvas.getContext('2d');
    const logs = api.getCarbonLogs();
    
    if (logs.length === 0) {
        // Draw placeholder
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-tertiary');
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
        return;
    }

    // Simple line chart implementation
    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    // Get last 30 days of data
    const days = 30;
    const data = generateDailyData(logs, days);

    // Draw axes
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border-color');
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Draw line
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent-primary');
    ctx.lineWidth = 2;
    ctx.beginPath();

    const maxValue = Math.max(...data.map(d => d.co2e), 1);
    data.forEach((point, index) => {
        const x = padding + (index / (days - 1)) * chartWidth;
        const y = height - padding - (point.co2e / maxValue) * chartHeight;
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.stroke();

    // Draw points
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent-primary');
    data.forEach((point, index) => {
        const x = padding + (index / (days - 1)) * chartWidth;
        const y = height - padding - (point.co2e / maxValue) * chartHeight;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fill();
    });
}

// Draw Category Chart (simple donut chart)
function drawCategoryChart(canvas) {
    const ctx = canvas.getContext('2d');
    const logs = api.getCarbonLogs();
    
    if (logs.length === 0) {
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-tertiary');
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
        return;
    }

    // Group by category
    const categoryData = {};
    logs.forEach(log => {
        const category = log.category || 'other';
        categoryData[category] = (categoryData[category] || 0) + log.co2e;
    });

    const categories = Object.keys(categoryData);
    const values = Object.values(categoryData);
    const total = values.reduce((a, b) => a + b, 0);

    if (total === 0) return;

    // Draw donut chart
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 3;
    const innerRadius = radius * 0.6;

    let currentAngle = -Math.PI / 2;
    const colors = getConfig().ui.chartColors;

    categories.forEach((category, index) => {
        const sliceAngle = (values[index] / total) * 2 * Math.PI;

        // Draw slice
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.arc(centerX, centerY, innerRadius, currentAngle + sliceAngle, currentAngle, true);
        ctx.closePath();
        ctx.fillStyle = colors[index % colors.length];
        ctx.fill();

        currentAngle += sliceAngle;
    });
}

// Generate Daily Data
function generateDailyData(logs, days) {
    const data = [];
    const now = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD format
        
        const dayLogs = logs.filter(log => {
            if (!log.timestamp && !log.date) return false;
            const logDateStr = (log.timestamp || log.date).split('T')[0];
            return logDateStr === dateStr;
        });
        
        const dailyCo2e = dayLogs.reduce((sum, log) => sum + (log.co2e || 0), 0);
        data.push({
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            co2e: dailyCo2e || 0,
        });
    }
    
    return data;
}

// Update Dashboard
function updateDashboard() {
    console.log('Updating dashboard...');
    const logs = api.getCarbonLogs();
    console.log('Carbon logs:', logs);
    
    // Calculate total CO2e (all time - using all logs for now)
    const totalCo2e = logs.reduce((sum, log) => sum + (parseFloat(log.co2e) || 0), 0);
    
    // Calculate daily CO2e (today)
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0]; // YYYY-MM-DD format
    const todayLogs = logs.filter(log => {
        if (!log.timestamp && !log.date) return false;
        const logDateStr = (log.timestamp || log.date).split('T')[0]; // Extract date part
        return logDateStr === todayStr;
    });
    
    const dailyCo2e = todayLogs.reduce((sum, log) => sum + (parseFloat(log.co2e) || 0), 0);
    console.log('Daily CO2e:', dailyCo2e);
    
    // Update KPI cards - use daily or total
    const monthlyCo2El = document.getElementById('monthlyCo2');
    if (monthlyCo2El) {
        monthlyCo2El.textContent = dailyCo2e > 0 ? dailyCo2e.toFixed(2) : totalCo2e.toFixed(2);
        // Update label to indicate daily
        const label = monthlyCo2El.parentElement?.querySelector('.kpi-label');
        if (label) {
            label.textContent = 'Daily CO₂e';
        }
    }

    // Calculate trees equivalent based on what we're displaying
    const displayCo2e = dailyCo2e > 0 ? dailyCo2e : totalCo2e;
    const treesEquivalent = Math.ceil(displayCo2e * getConfig().conversions.treesPerTonne);
    const treesEl = document.getElementById('treesEquivalent');
    if (treesEl) {
        treesEl.textContent = treesEquivalent;
    }

    // Calculate daily change (compare today with yesterday)
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    const yesterdayLogs = logs.filter(log => {
        if (!log.timestamp && !log.date) return false;
        const logDateStr = (log.timestamp || log.date).split('T')[0];
        return logDateStr === yesterdayStr;
    });
    const yesterdayCo2e = yesterdayLogs.reduce((sum, log) => sum + (parseFloat(log.co2e) || 0), 0);
    const dailyChange = yesterdayCo2e > 0 ? (((dailyCo2e - yesterdayCo2e) / yesterdayCo2e) * 100) : 0;
    const weeklyChangeEl = document.getElementById('weeklyChange');
    if (weeklyChangeEl) {
        weeklyChangeEl.textContent = `${dailyChange >= 0 ? '+' : ''}${dailyChange.toFixed(1)}%`;
        weeklyChangeEl.className = dailyChange >= 0 ? 'kpi-change positive' : 'kpi-change negative';
        // Update label
        const changeLabel = weeklyChangeEl.parentElement?.querySelector('.kpi-label');
        if (changeLabel && changeLabel.textContent.includes('week')) {
            changeLabel.textContent = 'Change vs Yesterday';
        }
    }

    // Update goal progress if there's a goal (using daily values)
    const goal = JSON.parse(localStorage.getItem('currentGoal') || 'null');
    if (goal) {
        const goalProgress = Math.min(100, (dailyCo2e / (goal.percent / 100)) * 100);
        const goalProgressEl = document.getElementById('goalProgress');
        if (goalProgressEl) {
            goalProgressEl.textContent = `${goalProgress.toFixed(1)}%`;
        }
    }

    // Redraw charts
    initializeCharts();
    
    console.log('Dashboard updated successfully');
}

// Load Demo Data
function loadDemoData() {
    const demoLogs = [
        {
            id: 'demo-1',
            category: 'transport',
            co2e: 2.5,
            timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            id: 'demo-2',
            category: 'energy',
            co2e: 1.8,
            timestamp: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            id: 'demo-3',
            category: 'food',
            co2e: 1.2,
            timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        },
    ];

    if (api.getCarbonLogs().length === 0) {
        localStorage.setItem('carbonLogs', JSON.stringify(demoLogs));
    }

    updateDashboard();
}

// Insights Setup
function setupInsights() {
    generateInsights();
}

// Generate Insights
function generateInsights() {
    const logs = api.getCarbonLogs();
    const insightsGrid = document.getElementById('insightsGrid');
    if (!insightsGrid) return;

    insightsGrid.innerHTML = '';

    const insights = [
        {
            icon: '🚗',
            title: 'Reduce Car Travel',
            text: 'Consider carpooling, public transport, or cycling for shorter trips. This could reduce your transport emissions by up to 30%.',
            type: 'warning',
        },
        {
            icon: '⚡',
            title: 'Switch to Renewable Energy',
            text: 'Consider switching to a renewable energy provider. Even a 50% renewable mix can significantly reduce your energy footprint.',
            type: 'info',
        },
        {
            icon: '🍽️',
            title: 'Eat Less Meat',
            text: 'Reducing meat consumption by even one meal per week can make a significant difference in your carbon footprint.',
            type: 'info',
        },
        {
            icon: '♻️',
            title: 'Improve Recycling',
            text: 'Increase your recycling rate to reduce waste emissions. Aim for 80%+ recycling to maximize impact.',
            type: 'warning',
        },
    ];

    insights.forEach(insight => {
        const insightCard = document.createElement('div');
        insightCard.className = `insight-card ${insight.type || ''}`;
        insightCard.innerHTML = `
            <div class="insight-icon">${insight.icon}</div>
            <h3 class="insight-title">${insight.title}</h3>
            <p class="insight-text">${insight.text}</p>
            <a href="#calculator" class="insight-action">Learn More →</a>
        `;
        insightsGrid.appendChild(insightCard);
    });
}

// Goals Setup
function setupGoals() {
    const setGoalBtn = document.getElementById('setGoalBtn');
    
    if (setGoalBtn) {
        setGoalBtn.addEventListener('click', () => {
            setGoal();
        });
    }

    loadChallenges();
}

// Set Goal
function setGoal() {
    const goalPercent = parseFloat(document.getElementById('goal-percent').value);
    const goalDeadline = document.getElementById('goal-deadline').value;

    if (!goalPercent || !goalDeadline) {
        alert('Please fill in all fields');
        return;
    }

    const goal = {
        id: 'goal-' + Date.now(),
        percent: goalPercent,
        deadline: goalDeadline,
        createdAt: new Date().toISOString(),
    };

    localStorage.setItem('currentGoal', JSON.stringify(goal));
    updateDashboard();
    loadChallenges();
    alert('Goal set successfully!');
}

// Load Challenges
function loadChallenges() {
    const challengesContainer = document.getElementById('challengesContainer');
    if (!challengesContainer) return;

    const goal = JSON.parse(localStorage.getItem('currentGoal') || 'null');
    
    if (!goal) {
        challengesContainer.innerHTML = '<p>Set a goal to start tracking challenges!</p>';
        return;
    }

    const progress = calculateGoalProgress(goal);
    
    const challengeHTML = `
        <div class="challenge-item">
            <div class="challenge-title">Reduce emissions by ${goal.percent}%</div>
            <div class="challenge-progress">
                <div class="challenge-progress-bar" style="width: ${progress}%"></div>
            </div>
            <div style="margin-top: 0.5rem; color: var(--text-secondary); font-size: 0.9rem;">
                ${progress.toFixed(1)}% complete
            </div>
        </div>
    `;
    
    challengesContainer.innerHTML = challengeHTML;
}

// Calculate Goal Progress
function calculateGoalProgress(goal) {
    // Simplified progress calculation
    const logs = api.getCarbonLogs();
    // This would compare current vs baseline emissions
    return Math.min(50, Math.random() * 100); // Placeholder
}

// Premium Setup
function setupPremium() {
    const subscribeBtn = document.getElementById('subscribeBtn');
    
    if (subscribeBtn) {
        subscribeBtn.addEventListener('click', () => {
            handleSubscribe();
        });
    }
}

// Handle Subscribe
async function handleSubscribe() {
    try {
        const config = getConfig();
        const session = await api.createCheckoutSession(config.stripe.priceId);
        
        if (config.app.demoMode) {
            // In demo mode, simulate redirect
            setTimeout(() => {
                alert('Demo: Subscription successful! You now have premium access.');
                updateUI();
            }, 2000);
        } else {
            // Redirect to Stripe Checkout
            window.location.href = session.url;
        }
    } catch (error) {
        console.error('Subscription error:', error);
        alert('Error initiating subscription. Please try again.');
    }
}

// Profile Setup
function setupProfile() {
    const saveProfileBtn = document.getElementById('saveProfileBtn');
    const manageSubscriptionBtn = document.getElementById('manageSubscriptionBtn');
    
    if (saveProfileBtn) {
        saveProfileBtn.addEventListener('click', () => {
            saveProfile();
        });
    }

    if (manageSubscriptionBtn) {
        manageSubscriptionBtn.addEventListener('click', () => {
            manageSubscription();
        });
    }

    loadProfile();
}

// Load Profile
async function loadProfile() {
    try {
        const user = await api.getUserProfile();
        
        if (user) {
            document.getElementById('household-size').value = user.householdSize || 1;
            document.getElementById('location').value = user.location || '';
            document.getElementById('units').value = user.units || 'imperial';
            
            if (document.getElementById('currentPlan')) {
                document.getElementById('currentPlan').textContent = user.isPremium ? 'Premium' : 'Free';
            }
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Save Profile
async function saveProfile() {
    const profileData = {
        householdSize: parseInt(document.getElementById('household-size').value) || 1,
        location: document.getElementById('location').value,
        units: document.getElementById('units').value,
    };

    try {
        await api.updateUserProfile(profileData);
        alert('Profile updated successfully!');
    } catch (error) {
        console.error('Error saving profile:', error);
        alert('Error saving profile. Please try again.');
    }
}

// Manage Subscription
function manageSubscription() {
    if (getConfig().app.demoMode) {
        alert('Demo: Redirect to Stripe Customer Portal');
    } else {
        window.location.href = api.getStripeCustomerPortalUrl();
    }
}

// Export Handler - PDF Export
async function handleExport() {
    if (!appState.isPremium && !getConfig().app.demoMode) {
        alert('Premium subscription required for export. Please upgrade to premium.');
        return;
    }

    try {
        // Load jsPDF library dynamically if not already loaded
        if (typeof window.jspdf === 'undefined') {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
            script.onload = () => {
                if (typeof window.jspdf !== 'undefined') {
                    generatePDF();
                } else {
                    alert('Failed to load PDF library. Please try again.');
                }
            };
            script.onerror = () => {
                alert('Failed to load PDF library. Please check your internet connection.');
            };
            document.head.appendChild(script);
        } else {
            generatePDF();
        }
    } catch (error) {
        console.error('Export error:', error);
        alert('Error exporting data. Please try again.');
    }
}

// Generate PDF Report
function generatePDF() {
    if (typeof window.jspdf === 'undefined') {
        alert('PDF library not loaded. Please try again.');
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const logs = api.getCarbonLogs();
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    
    // Colors
    const primaryColor = [16, 185, 129]; // #10b981
    const darkColor = [26, 26, 26]; // #1a1a1a
    const lightGray = [245, 245, 245];
    
    let yPos = 20;
    
    // Header
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('Carbon Footprint Report', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated on ${dateStr}`, 105, 30, { align: 'center' });
    
    yPos = 50;
    doc.setTextColor(...darkColor);
    
    // Summary Section
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Summary', 20, yPos);
    yPos += 10;
    
    // Calculate totals
    const totalCo2e = logs.reduce((sum, log) => sum + (parseFloat(log.co2e) || 0), 0);
    const categoryBreakdown = {};
    logs.forEach(log => {
        const cat = log.category || 'other';
        categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + (parseFloat(log.co2e) || 0);
    });
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Total CO₂e: ${totalCo2e.toFixed(2)} tonnes`, 25, yPos);
    yPos += 7;
    doc.text(`Total Entries: ${logs.length}`, 25, yPos);
    yPos += 10;
    
    // Category Breakdown
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Category Breakdown', 20, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    Object.entries(categoryBreakdown).forEach(([category, value]) => {
        if (yPos > 250) {
            doc.addPage();
            yPos = 20;
        }
        const catName = category.charAt(0).toUpperCase() + category.slice(1);
        doc.text(`${catName}: ${value.toFixed(2)} tCO₂e`, 25, yPos);
        yPos += 6;
    });
    
    yPos += 5;
    
    // Detailed History Table
    if (logs.length > 0) {
        if (yPos > 200) {
            doc.addPage();
            yPos = 20;
        }
        
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Detailed History', 20, yPos);
        yPos += 10;
        
        // Table header
        doc.setFillColor(...lightGray);
        doc.rect(20, yPos - 5, 170, 8, 'F');
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('Date', 22, yPos);
        doc.text('Category', 60, yPos);
        doc.text('CO₂e (t)', 120, yPos);
        doc.text('Notes', 145, yPos);
        yPos += 5;
        
        // Table rows
        doc.setFont('helvetica', 'normal');
        logs.slice(0, 30).forEach((log, index) => { // Limit to 30 entries per page
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
                // Redraw header
                doc.setFillColor(...lightGray);
                doc.rect(20, yPos - 5, 170, 8, 'F');
                doc.setFont('helvetica', 'bold');
                doc.text('Date', 22, yPos);
                doc.text('Category', 60, yPos);
                doc.text('CO₂e (t)', 120, yPos);
                doc.text('Notes', 145, yPos);
                yPos += 5;
            }
            
            const date = log.timestamp ? new Date(log.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A';
            const category = (log.category || 'other').charAt(0).toUpperCase() + (log.category || 'other').slice(1);
            const co2e = (parseFloat(log.co2e) || 0).toFixed(2);
            const notes = (log.notes || '').substring(0, 30); // Truncate long notes
            
            doc.setFontSize(8);
            doc.text(date, 22, yPos);
            doc.text(category, 60, yPos);
            doc.text(co2e, 120, yPos);
            doc.text(notes, 145, yPos);
            yPos += 6;
        });
    }
    
    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(128, 128, 128);
        doc.text(`Page ${i} of ${pageCount}`, 105, 290, { align: 'center' });
        doc.text('Carbon Footprint Tracker', 105, 295, { align: 'center' });
    }
    
    // Save PDF
    const filename = `carbon-footprint-report-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(filename);
    
    showNotification('PDF report generated successfully!', 'success');
}

// Auth Setup
function setupAuth() {
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const loginModalClose = document.getElementById('loginModalClose');
    const signupModalClose = document.getElementById('signupModalClose');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const switchToSignup = document.getElementById('switchToSignup');
    const switchToLogin = document.getElementById('switchToLogin');

    // Open login modal
    if (loginBtn) {
        loginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openModal('login');
        });
    }

    // Open signup modal
    if (signupBtn) {
        signupBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openModal('signup');
        });
    }

    // Close modals
    if (loginModalClose) {
        loginModalClose.addEventListener('click', () => {
            closeModal('login');
        });
    }

    if (signupModalClose) {
        signupModalClose.addEventListener('click', () => {
            closeModal('signup');
        });
    }

    // Close modal when clicking outside
    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) {
                closeModal('login');
            }
        });
    }

    if (signupModal) {
        signupModal.addEventListener('click', (e) => {
            if (e.target === signupModal) {
                closeModal('signup');
            }
        });
    }

    // Switch between login and signup
    if (switchToSignup) {
        switchToSignup.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal('login');
            setTimeout(() => openModal('signup'), 200);
        });
    }

    if (switchToLogin) {
        switchToLogin.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal('signup');
            setTimeout(() => openModal('login'), 200);
        });
    }

    // Handle form submissions
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            await handleLogin(email, password);
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('signupEmail').value;
            const name = document.getElementById('signupName').value;
            const password = document.getElementById('signupPassword').value;
            await handleSignup(email, password, name);
        });
    }

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (loginModal && loginModal.style.display !== 'none') {
                closeModal('login');
            }
            if (signupModal && signupModal.style.display !== 'none') {
                closeModal('signup');
            }
        }
    });

    // Check if user is logged in
    if (api.user) {
        updateAuthUI();
    }
}

// Open Modal
function openModal(type) {
    const modal = document.getElementById(`${type}Modal`);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Focus on first input
        setTimeout(() => {
            const firstInput = modal.querySelector('.input-field');
            if (firstInput) {
                firstInput.focus();
            }
        }, 100);
    }
}

// Close Modal
function closeModal(type) {
    const modal = document.getElementById(`${type}Modal`);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
        
        // Clear form
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
        }
    }
}

// Handle Login
async function handleLogin(email, password) {
    if (!email || !password) {
        showNotification('Please enter both email and password', 'error');
        return;
    }

    const loginForm = document.getElementById('loginForm');
    const submitBtn = loginForm?.querySelector('button[type="submit"]');
    const originalText = submitBtn?.textContent || 'Login';

    try {
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Logging in...';
        }

        const result = await api.login(email, password);
        appState.userData = result.user;
        appState.isPremium = result.user.isPremium || false;
        updateUI();
        updateAuthUI();
        
        closeModal('login');
        showNotification('Login successful! Welcome back!', 'success');
        
        // Load user's data
        updateDashboard();
        
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Login failed. Please check your credentials and try again.', 'error');
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }
}

// Handle Signup
async function handleSignup(email, password, name) {
    if (!email || !name || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    if (password.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }

    const signupForm = document.getElementById('signupForm');
    const submitBtn = signupForm?.querySelector('button[type="submit"]');
    const originalText = submitBtn?.textContent || 'Sign Up';

    try {
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Creating account...';
        }

        const result = await api.signup(email, password, name);
        appState.userData = result.user;
        appState.isPremium = result.user.isPremium || false;
        updateUI();
        updateAuthUI();
        
        closeModal('signup');
        showNotification('Signup successful! Welcome to Carbon Tracker!', 'success');
        
        // Load user's data
        updateDashboard();
        
    } catch (error) {
        console.error('Signup error:', error);
        showNotification('Signup failed. Please try again.', 'error');
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }
}

// Update Auth UI
function updateAuthUI() {
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');

    if (api.user) {
        // User is logged in
        if (loginBtn) {
            loginBtn.textContent = api.user.email || api.user.name || 'Account';
            loginBtn.style.display = 'inline-block';
        }
        if (signupBtn) {
            signupBtn.textContent = 'Logout';
            signupBtn.onclick = async (e) => {
                e.preventDefault();
                await handleLogout();
            };
            signupBtn.className = 'btn-secondary'; // Change to secondary button style
        }
    } else {
        // User is not logged in
        if (loginBtn) {
            loginBtn.textContent = 'Login';
            loginBtn.onclick = (e) => {
                e.preventDefault();
                openModal('login');
            };
        }
        if (signupBtn) {
            signupBtn.textContent = 'Sign Up';
            signupBtn.onclick = (e) => {
                e.preventDefault();
                openModal('signup');
            };
            signupBtn.className = 'btn-primary'; // Primary button style
        }
    }
}

// Handle Logout
async function handleLogout() {
    try {
        await api.logout();
        appState.userData = null;
        appState.isPremium = false;
        updateUI();
        updateAuthUI();
        showNotification('Logged out successfully', 'info');
        
        // Clear dashboard (or keep data, depending on your preference)
        // updateDashboard();
        
    } catch (error) {
        console.error('Logout error:', error);
        showNotification('Error during logout', 'error');
    }
}

// Load User Data
async function loadUserData() {
    try {
        const user = await api.getUserProfile();
        if (user) {
            appState.userData = user;
            appState.isPremium = user.isPremium || false;
        }
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

// Update UI
function updateUI() {
    // Update premium badges and gating
    const premiumElements = document.querySelectorAll('.premium-badge');
    premiumElements.forEach(el => {
        if (appState.isPremium || CONFIG.app.demoMode) {
            el.style.display = 'none';
        }
    });

    // Enable/disable premium features
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.disabled = !appState.isPremium && !getConfig().app.demoMode;
    }
}

// Listen for subscription updates
window.addEventListener('subscription-updated', (event) => {
    appState.isPremium = event.detail.isPremium || false;
    updateUI();
});

// History Setup
function setupHistory() {
    const refreshBtn = document.getElementById('refreshHistoryBtn');
    const loadSummaryBtn = document.getElementById('loadSummaryBtn');
    
    if (refreshBtn) {
        refreshBtn.addEventListener('click', async () => {
            const originalText = refreshBtn.textContent;
            refreshBtn.disabled = true;
            refreshBtn.textContent = 'Resetting...';
            try {
                // Reset history - clear all data and set everything to 0
                resetHistory();
                showNotification('History reset successfully! All data cleared.', 'success');
            } catch (error) {
                console.error('Error resetting history:', error);
                showNotification('Error resetting history. Please try again.', 'error');
            } finally {
                refreshBtn.disabled = false;
                refreshBtn.textContent = originalText;
            }
        });
    }
    
    if (loadSummaryBtn) {
        loadSummaryBtn.addEventListener('click', async () => {
            const originalText = loadSummaryBtn.textContent;
            loadSummaryBtn.disabled = true;
            loadSummaryBtn.textContent = 'Loading...';
            try {
                await loadSummary();
            } catch (error) {
                console.error('Error loading summary:', error);
                showNotification('Error loading summary. Please try again.', 'error');
            } finally {
                loadSummaryBtn.disabled = false;
                loadSummaryBtn.textContent = originalText;
            }
        });
    }
    
    // Load history on page load
    loadHistory();
}

// Load History
async function loadHistory() {
    try {
        const user_id = api.user?.id || null;
        const config = getConfig();
        const baseUrl = config.api?.baseUrl || 'http://localhost:5000/api';
        
        const params = new URLSearchParams();
        if (user_id) params.append('user_id', user_id);
        
        try {
            const response = await fetch(`${baseUrl}/getHistory?${params.toString()}`);
            const result = await response.json();
            
            if (result.success && result.data && result.data.entries && result.data.entries.length > 0) {
                console.log('Loading history from API:', result.data);
                displayHistoryBreakdown(result.data);
                return;
            } else {
                console.log('API returned no data, falling back to local storage');
            }
        } catch (apiError) {
            console.warn('API call failed, using local storage:', apiError);
        }
        
        // Fallback to local storage - always try this to ensure data is shown
        const logs = api.getCarbonLogs();
        console.log('Loading from local storage, logs count:', logs.length);
        if (logs.length > 0) {
            displayHistoryFromLocalLogs(logs);
        } else {
            // Show empty state
            const tableBody = document.getElementById('dailyHistoryTableBody');
            if (tableBody) {
                tableBody.innerHTML = '<tr><td colspan="100%" class="empty-message">No history data available. Start logging your activities!</td></tr>';
            }
            // Clear breakdown sections
            clearHistoryBreakdown();
        }
    } catch (error) {
        console.error('Error loading history:', error);
        // Fallback to local storage
        const logs = api.getCarbonLogs();
        if (logs.length > 0) {
            displayHistoryFromLocalLogs(logs);
        } else {
            clearHistoryBreakdown();
        }
    }
}

// Clear History Breakdown sections
function clearHistoryBreakdown() {
    const sections = [
        'transportBreakdownContent',
        'foodBreakdownContent',
        'shoppingBreakdownContent',
        'energyBreakdownContent'
    ];
    
    sections.forEach(sectionId => {
        const element = document.getElementById(sectionId);
        if (element) {
            element.innerHTML = '<p class="empty-message">No data available. Start logging your activities!</p>';
        }
    });
}

// Reset History - Clear all data and set everything to 0
function resetHistory() {
    // Clear local storage
    localStorage.removeItem('carbonLogs');
    
    // Clear the history table - show empty state with zeros
    const tableBody = document.getElementById('dailyHistoryTableBody');
    const tableHead = document.querySelector('#dailyHistoryTable thead tr');
    
    if (tableBody && tableHead) {
        // Get last 7 days for display
        const now = new Date();
        const displayDates = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            displayDates.push(dateStr);
        }
        
        // Build header
        let headerHTML = '<th>Category</th><th>Total</th>';
        displayDates.forEach(dateStr => {
            const date = new Date(dateStr);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const dayNum = date.getDate();
            headerHTML += `<th>${dayName} ${dayNum}</th>`;
        });
        tableHead.innerHTML = headerHTML;
        
        // Build table with all zeros
        const categoryMap = {
            'transport': 'Travel',
            'energy': 'Energy',
            'food': 'Food',
            'waste': 'Waste',
            'shopping': 'Shopping',
            'other': 'Others'
        };
        
        const allCategories = ['transport', 'energy', 'food', 'waste', 'shopping', 'other'];
        let tableHTML = '';
        
        allCategories.forEach(cat => {
            const catName = categoryMap[cat] || cat.charAt(0).toUpperCase() + cat.slice(1);
            let rowHTML = `<tr>
                <td><strong>${catName}</strong></td>
                <td>0.00</td>`;
            
            displayDates.forEach(() => {
                rowHTML += '<td>0.00</td>';
            });
            
            rowHTML += '</tr>';
            tableHTML += rowHTML;
        });
        
        // Add Total row with zeros
        let totalRowHTML = `<tr class="total-row">
            <td><strong>Total</strong></td>
            <td><strong>0.00</strong></td>`;
        
        displayDates.forEach(() => {
            totalRowHTML += '<td><strong>0.00</strong></td>';
        });
        
        totalRowHTML += '</tr>';
        tableHTML += totalRowHTML;
        
        tableBody.innerHTML = tableHTML;
    }
    
    // Clear breakdown sections
    clearHistoryBreakdown();
    
    // Update dashboard to reflect cleared data
    updateDashboard();
    
    console.log('History reset - all data cleared');
}

// Display Daily History Table
function displayDailyHistoryTable(data) {
    const tableBody = document.getElementById('dailyHistoryTableBody');
    const tableHead = document.querySelector('#dailyHistoryTable thead tr');
    
    if (!tableBody || !tableHead) return;
    
    const entries = data.entries || [];
    
    if (entries.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="100%" class="empty-message">No history data available. Start logging your activities!</td></tr>';
        return;
    }
    
    // Category mapping
    const categoryMap = {
        'transport': 'Travel',
        'energy': 'Energy',
        'food': 'Food',
        'waste': 'Waste',
        'shopping': 'Shopping',
        'other': 'Others'
    };
    
    // Get all unique dates from entries (last 30 days)
    const now = new Date();
    const dates = [];
    const dateSet = new Set();
    
    // Get dates from entries
    entries.forEach(entry => {
        const dateStr = entry.date || (entry.timestamp ? entry.timestamp.split('T')[0] : '');
        if (dateStr && !dateSet.has(dateStr)) {
            dateSet.add(dateStr);
            dates.push(dateStr);
        }
    });
    
    // Add last 30 days if we don't have enough data
    for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        if (!dateSet.has(dateStr)) {
            dates.push(dateStr);
        }
    }
    
    // Sort dates
    dates.sort();
    
    // Get last 7 days for display (or all if less than 7)
    const displayDates = dates.slice(-7);
    
    // Build header with day columns
    let headerHTML = '<th>Category</th><th>Total</th>';
    displayDates.forEach(dateStr => {
        const date = new Date(dateStr);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const dayNum = date.getDate();
        headerHTML += `<th>${dayName} ${dayNum}</th>`;
    });
    tableHead.innerHTML = headerHTML;
    
    // Organize data by category and date
    const categoryData = {};
    const allCategories = ['transport', 'energy', 'food', 'waste', 'shopping', 'other'];
    
    allCategories.forEach(cat => {
        categoryData[cat] = {
            total: 0,
            byDate: {}
        };
        displayDates.forEach(dateStr => {
            categoryData[cat].byDate[dateStr] = 0;
        });
    });
    
    // Process entries
    entries.forEach(entry => {
        const category = entry.category || 'other';
        const dateStr = entry.date || (entry.timestamp ? entry.timestamp.split('T')[0] : '');
        const emissions = parseFloat(entry.emissions_kg) || 0;
        
        if (categoryData[category]) {
            categoryData[category].total += emissions;
            if (dateStr && categoryData[category].byDate[dateStr] !== undefined) {
                categoryData[category].byDate[dateStr] += emissions;
            }
        }
    });
    
    // Build table rows
    let tableHTML = '';
    let grandTotal = 0;
    const grandTotalByDate = {};
    displayDates.forEach(dateStr => {
        grandTotalByDate[dateStr] = 0;
    });
    
    allCategories.forEach(cat => {
        const catName = categoryMap[cat] || cat.charAt(0).toUpperCase() + cat.slice(1);
        const data = categoryData[cat];
        grandTotal += data.total;
        
        let rowHTML = `<tr>
            <td><strong>${catName}</strong></td>
            <td>${data.total.toFixed(2)}</td>`;
        
        displayDates.forEach(dateStr => {
            const dayValue = data.byDate[dateStr] || 0;
            grandTotalByDate[dateStr] += dayValue;
            rowHTML += `<td>${dayValue.toFixed(2)}</td>`;
        });
        
        rowHTML += '</tr>';
        tableHTML += rowHTML;
    });
    
    // Add Total row
    let totalRowHTML = `<tr class="total-row">
        <td><strong>Total</strong></td>
        <td><strong>${grandTotal.toFixed(2)}</strong></td>`;
    
    displayDates.forEach(dateStr => {
        totalRowHTML += `<td><strong>${grandTotalByDate[dateStr].toFixed(2)}</strong></td>`;
    });
    
    totalRowHTML += '</tr>';
    tableHTML += totalRowHTML;
    
    tableBody.innerHTML = tableHTML;
}

// Display History Breakdown
function displayHistoryBreakdown(data) {
    // Display daily history table
    displayDailyHistoryTable(data);
    
    const detailed = data.detailed_breakdown || {};
    
    // Transport Breakdown
    const transportContent = document.getElementById('transportBreakdownContent');
    if (transportContent) {
        if (detailed.transport && detailed.transport.vehicles && detailed.transport.vehicles.length > 0) {
            let html = `<div class="breakdown-summary">
                <p><strong>Total Distance:</strong> ${detailed.transport.total_km.toFixed(2)} km</p>
                <p><strong>Total Emissions:</strong> ${detailed.transport.total_emissions_kg.toFixed(2)} kg CO₂e</p>
            </div>
            <table class="breakdown-table">
                <thead>
                    <tr>
                        <th>Vehicle</th>
                        <th>Total KM</th>
                        <th>Trips</th>
                        <th>Avg KM/Trip</th>
                        <th>Emissions (kg CO₂e)</th>
                    </tr>
                </thead>
                <tbody>`;
            
            detailed.transport.vehicles.forEach(vehicle => {
                html += `<tr>
                    <td>${vehicle.vehicle.charAt(0).toUpperCase() + vehicle.vehicle.slice(1)}</td>
                    <td>${vehicle.total_km.toFixed(2)}</td>
                    <td>${vehicle.trips}</td>
                    <td>${vehicle.avg_km_per_trip.toFixed(2)}</td>
                    <td>${vehicle.total_emissions_kg.toFixed(2)}</td>
                </tr>`;
            });
            
            html += `</tbody></table>`;
            transportContent.innerHTML = html;
        } else {
            transportContent.innerHTML = '<p class="empty-message">No transport data available. Start logging your trips!</p>';
        }
    }
    
    // Food Breakdown
    const foodContent = document.getElementById('foodBreakdownContent');
    if (foodContent) {
        if (detailed.food && detailed.food.items && detailed.food.items.length > 0) {
            let html = `<div class="breakdown-summary">
                <p><strong>Total Emissions:</strong> ${detailed.food.total_emissions_kg.toFixed(2)} kg CO₂e</p>
            </div>
            <table class="breakdown-table">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Amount</th>
                        <th>Units</th>
                        <th>Emissions (kg CO₂e)</th>
                    </tr>
                </thead>
                <tbody>`;
            
            detailed.food.items.forEach(item => {
                html += `<tr>
                    <td>${item.item.charAt(0).toUpperCase() + item.item.slice(1)}</td>
                    <td>${item.total_amount.toFixed(2)}</td>
                    <td>${item.units}</td>
                    <td>${item.total_emissions_kg.toFixed(2)}</td>
                </tr>`;
            });
            
            html += `</tbody></table>`;
            foodContent.innerHTML = html;
        } else {
            foodContent.innerHTML = '<p class="empty-message">No food data available. Start logging your meals!</p>';
        }
    }
    
    // Shopping Breakdown
    const shoppingContent = document.getElementById('shoppingBreakdownContent');
    if (shoppingContent) {
        if (detailed.shopping && detailed.shopping.items && detailed.shopping.items.length > 0) {
            let html = `<div class="breakdown-summary">
                <p><strong>Total Emissions:</strong> ${detailed.shopping.total_emissions_kg.toFixed(2)} kg CO₂e</p>
            </div>
            <table class="breakdown-table">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Amount</th>
                        <th>Units</th>
                        <th>Emissions (kg CO₂e)</th>
                    </tr>
                </thead>
                <tbody>`;
            
            detailed.shopping.items.forEach(item => {
                html += `<tr>
                    <td>${item.item.charAt(0).toUpperCase() + item.item.slice(1)}</td>
                    <td>${item.total_amount.toFixed(2)}</td>
                    <td>${item.units}</td>
                    <td>${item.total_emissions_kg.toFixed(2)}</td>
                </tr>`;
            });
            
            html += `</tbody></table>`;
            shoppingContent.innerHTML = html;
        } else {
            shoppingContent.innerHTML = '<p class="empty-message">No shopping data available. Start logging your purchases!</p>';
        }
    }
    
    // Energy Breakdown
    const energyContent = document.getElementById('energyBreakdownContent');
    if (energyContent) {
        if (detailed.energy && detailed.energy.types && detailed.energy.types.length > 0) {
            let html = `<div class="breakdown-summary">
                <p><strong>Total Emissions:</strong> ${detailed.energy.total_emissions_kg.toFixed(2)} kg CO₂e</p>
            </div>
            <table class="breakdown-table">
                <thead>
                    <tr>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Units</th>
                        <th>Emissions (kg CO₂e)</th>
                    </tr>
                </thead>
                <tbody>`;
            
            detailed.energy.types.forEach(type => {
                html += `<tr>
                    <td>${type.type.charAt(0).toUpperCase() + type.type.slice(1)}</td>
                    <td>${type.total_amount.toFixed(2)}</td>
                    <td>${type.units}</td>
                    <td>${type.total_emissions_kg.toFixed(2)}</td>
                </tr>`;
            });
            
            html += `</tbody></table>`;
            energyContent.innerHTML = html;
        } else {
            energyContent.innerHTML = '<p class="empty-message">No energy data available. Start logging your usage!</p>';
        }
    }
}

// Update History from Storage - Centralized function to ensure history is always updated
function updateHistoryFromStorage() {
    const logs = api.getCarbonLogs();
    console.log('Updating history from storage, logs count:', logs.length);
    
    if (logs.length > 0) {
        displayHistoryFromLocalLogs(logs);
        
        // Force a visual update of the history table
        const tableBody = document.getElementById('dailyHistoryTableBody');
        if (tableBody) {
            // Small visual feedback to show update
            tableBody.style.transition = 'opacity 0.2s ease';
            const originalOpacity = tableBody.style.opacity || '1';
            tableBody.style.opacity = '0.8';
            setTimeout(() => {
                tableBody.style.opacity = originalOpacity;
            }, 200);
        }
    } else {
        // No logs, show empty state
        const tableBody = document.getElementById('dailyHistoryTableBody');
        if (tableBody) {
            tableBody.innerHTML = '<tr><td colspan="100%" class="empty-message">No history data available. Start logging your activities!</td></tr>';
        }
        clearHistoryBreakdown();
    }
}

// Display History from Local Logs (fallback)
function displayHistoryFromLocalLogs(logs) {
    if (!logs || logs.length === 0) {
        console.log('No logs to display');
        const tableBody = document.getElementById('dailyHistoryTableBody');
        if (tableBody) {
            tableBody.innerHTML = '<tr><td colspan="100%" class="empty-message">No history data available. Start logging your activities!</td></tr>';
        }
        clearHistoryBreakdown();
        return;
    }
    
    // Convert local logs to history format and sort by date (newest first)
    const entries = logs.map(log => {
        const dateStr = log.date || (log.timestamp ? log.timestamp.split('T')[0] : new Date().toISOString().split('T')[0]);
        return {
            category: log.category || 'other',
            date: dateStr,
            timestamp: log.timestamp || log.date || new Date().toISOString(),
            emissions_kg: (log.co2e || 0) * 1000, // Convert tonnes to kg
            subcategory: log.subcategory || 'general',
            amount: log.amount || 0,
            units: log.units || '',
            notes: log.notes || ''
        };
    });
    
    // Sort entries by date (newest first)
    entries.sort((a, b) => {
        const dateA = new Date(a.timestamp || a.date || 0);
        const dateB = new Date(b.timestamp || b.date || 0);
        return dateB - dateA; // Newest first
    });
    
    const historyData = {
        entries: entries,
        detailed_breakdown: {}
    };
    
    // Display both the table and breakdown (even if breakdown is empty, it will clear old data)
    displayHistoryBreakdown(historyData);
    console.log('History updated with', entries.length, 'entries');
}

// Load Summary
async function loadSummary() {
    try {
        const user_id = api.user?.id || null;
        const config = getConfig();
        const baseUrl = config.api?.baseUrl || 'http://localhost:5000/api';
        
        const params = new URLSearchParams();
        if (user_id) params.append('user_id', user_id);
        
        try {
            const response = await fetch(`${baseUrl}/summary?${params.toString()}`);
            const result = await response.json();
            
            if (result.success && result.data) {
                // Display summary in a modal or notification
                displaySummary(result.data, result.human_message);
                console.log('Summary data:', result.data);
                return;
            }
        } catch (apiError) {
            console.warn('API summary failed, generating from local data:', apiError);
        }
        
        // Fallback: Generate summary from local storage
        const logs = api.getCarbonLogs();
        if (logs.length > 0) {
            const localSummary = generateLocalSummary(logs);
            displaySummary(localSummary, 'Summary generated from your saved data');
        } else {
            showNotification('No data available to generate summary. Please save some calculations first.', 'info');
        }
    } catch (error) {
        console.error('Error loading summary:', error);
        showNotification('Error loading summary. Please try again.', 'error');
    }
}

// Generate Summary from Local Data
function generateLocalSummary(logs) {
    const totalCo2e = logs.reduce((sum, log) => sum + (parseFloat(log.co2e) || 0), 0);
    const categoryBreakdown = {};
    const dateRange = { earliest: null, latest: null };
    
    logs.forEach(log => {
        const cat = log.category || 'other';
        categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + (parseFloat(log.co2e) || 0);
        
        const logDate = log.timestamp ? new Date(log.timestamp) : (log.date ? new Date(log.date) : null);
        if (logDate) {
            if (!dateRange.earliest || logDate < dateRange.earliest) {
                dateRange.earliest = logDate;
            }
            if (!dateRange.latest || logDate > dateRange.latest) {
                dateRange.latest = logDate;
            }
        }
    });
    
    return {
        total_co2e_tonnes: totalCo2e,
        total_entries: logs.length,
        category_breakdown: categoryBreakdown,
        date_range: dateRange,
        average_daily: dateRange.earliest && dateRange.latest ? 
            totalCo2e / Math.max(1, Math.ceil((dateRange.latest - dateRange.earliest) / (1000 * 60 * 60 * 24))) : 
            totalCo2e
    };
}

// Display Summary
function displaySummary(summaryData, message) {
    const summaryText = `
Carbon Footprint Summary

Total CO₂e: ${summaryData.total_co2e_tonnes?.toFixed(2) || '0.00'} tonnes
Total Entries: ${summaryData.total_entries || 0}
Average Daily: ${summaryData.average_daily?.toFixed(2) || '0.00'} tCO₂e/day

Category Breakdown:
${Object.entries(summaryData.category_breakdown || {})
    .map(([cat, val]) => `  ${cat.charAt(0).toUpperCase() + cat.slice(1)}: ${val.toFixed(2)} tCO₂e`)
    .join('\n')}

${message || ''}
    `.trim();
    
    // Create a modal or use alert for now
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = 'display: flex; position: fixed; z-index: 10000;';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px; max-height: 80vh; overflow-y: auto;">
            <div class="modal-header">
                <h2>📊 Carbon Footprint Summary</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <div class="modal-body">
                <pre style="white-space: pre-wrap; font-family: inherit; background: var(--bg-secondary); padding: 1rem; border-radius: 8px; line-height: 1.6;">${summaryText}</pre>
            </div>
            <div class="modal-actions" style="padding: 1rem; text-align: right;">
                <button class="btn-primary" onclick="this.closest('.modal').remove()">Close</button>
            </div>
        </div>
    `;
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
    
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    
    // Close on Escape
    const escapeHandler = (e) => {
        if (e.key === 'Escape') {
            modal.remove();
            document.removeEventListener('keydown', escapeHandler);
            document.body.style.overflow = '';
        }
    };
    document.addEventListener('keydown', escapeHandler);
    
    // Remove overflow when modal is closed
    modal.querySelector('.modal-close').addEventListener('click', () => {
        document.body.style.overflow = '';
    });
    modal.querySelector('.btn-primary').addEventListener('click', () => {
        document.body.style.overflow = '';
    });
}

// Tasks Setup
function setupTasks() {
    const refreshTasksBtn = document.getElementById('refreshTasksBtn');
    const setGoalBtn = document.getElementById('setGoalBtn');
    const setGoalSubmitBtn = document.getElementById('setGoalSubmitBtn');
    
    if (refreshTasksBtn) {
        refreshTasksBtn.addEventListener('click', () => {
            loadTasks(false); // Show cached tasks (same tasks)
        });
    }
    
    if (setGoalBtn) {
        setGoalBtn.addEventListener('click', () => {
            const goalCard = document.getElementById('goalCard');
            if (goalCard) {
                goalCard.style.display = goalCard.style.display === 'none' ? 'block' : 'none';
            }
        });
    }
    
    if (setGoalSubmitBtn) {
        setGoalSubmitBtn.addEventListener('click', () => {
            setGoal();
        });
    }
    
    // Load tasks on page load (use cached if available)
    loadTasks(false);
}

// Store tasks in app state
if (!appState.cachedTasks) {
    appState.cachedTasks = null;
}

// Load Tasks - Predefined tasks in random order
async function loadTasks(regenerate = false) {
    // Predefined tasks as requested
    const predefinedTasks = [
        {
            id: 'task_transport_no_car_day',
            category: 'transport',
            title: 'Try a "No Car Day" once per week',
            description: 'Choose one day per week to avoid using your car. Walk, cycle, or use public transport instead.',
            impact: 'Potential reduction: ~2-5 kg CO₂e per month',
            difficulty: 'easy',
            estimated_savings_kg: 3.5
        },
        {
            id: 'task_transport_carpool',
            category: 'transport',
            title: 'Carpool with friends, family, or coworkers',
            description: 'Share rides with others going to the same destination. Reduces emissions per person significantly.',
            impact: 'Potential reduction: ~3-8 kg CO₂e per month',
            difficulty: 'medium',
            estimated_savings_kg: 5.5
        },
        {
            id: 'task_energy_cold_water',
            category: 'energy',
            title: 'Wash clothes in cold water and line-dry instead of using a dryer',
            description: 'Use cold water for laundry and air-dry your clothes. Reduces energy consumption for heating and drying.',
            impact: 'Potential reduction: ~1-3 kg CO₂e per month',
            difficulty: 'easy',
            estimated_savings_kg: 2.0
        },
        {
            id: 'task_energy_ac_limit',
            category: 'energy',
            title: 'Limit AC use to 26°C or higher',
            description: 'Set your air conditioner to 26°C or higher. Every degree higher saves energy and reduces emissions.',
            impact: 'Potential reduction: ~2-4 kg CO₂e per month',
            difficulty: 'easy',
            estimated_savings_kg: 3.0
        },
        {
            id: 'task_energy_leaks',
            category: 'energy',
            title: 'Check for leaks in taps (wasted water = wasted energy)',
            description: 'Fix leaky taps and pipes. Wasted water means wasted energy used to pump and heat water.',
            impact: 'Potential reduction: ~0.5-1 kg CO₂e per month',
            difficulty: 'easy',
            estimated_savings_kg: 0.75
        },
        {
            id: 'task_food_plant_based',
            category: 'food',
            title: 'Have at least 2 plant-based meals per week',
            description: 'Replace 2 meat meals per week with plant-based alternatives. Beans, lentils, and vegetables have much lower emissions.',
            impact: 'Potential reduction: ~2-4 kg CO₂e per month',
            difficulty: 'easy',
            estimated_savings_kg: 3.0
        },
        {
            id: 'task_food_local',
            category: 'food',
            title: 'Buy local fruits & vegetables (reduces transport emissions)',
            description: 'Choose locally grown produce to reduce transportation emissions from shipping long distances.',
            impact: 'Potential reduction: ~1-2 kg CO₂e per month',
            difficulty: 'easy',
            estimated_savings_kg: 1.5
        },
        {
            id: 'task_food_no_waste',
            category: 'food',
            title: 'Avoid wasting food - use leftovers creatively',
            description: 'Plan meals, use leftovers, and compost food scraps. Food waste contributes significantly to emissions.',
            impact: 'Potential reduction: ~3-5 kg CO₂e per month',
            difficulty: 'medium',
            estimated_savings_kg: 4.0
        }
    ];
    
    // If we have cached tasks and not regenerating, use cached
    if (appState.cachedTasks && !regenerate) {
        displayTasks(appState.cachedTasks);
        return;
    }
    
    // Shuffle tasks randomly
    const shuffledTasks = [...predefinedTasks].sort(() => Math.random() - 0.5);
    
    // Calculate total potential savings
    const totalPotentialSavings = shuffledTasks.reduce((sum, task) => sum + (task.estimated_savings_kg || 0), 0);
    
    const tasksData = {
        tasks: shuffledTasks,
        total_tasks: shuffledTasks.length,
        total_potential_savings_kg: totalPotentialSavings,
        by_category: {
            transport: shuffledTasks.filter(t => t.category === 'transport'),
            energy: shuffledTasks.filter(t => t.category === 'energy'),
            food: shuffledTasks.filter(t => t.category === 'food'),
            shopping: [],
            general: []
        }
    };
    
    // Cache the tasks
    appState.cachedTasks = tasksData;
    displayTasks(tasksData);
}

// Display Tasks
function displayTasks(data) {
    const tasksGrid = document.getElementById('tasksGrid');
    const tasksSummary = document.getElementById('tasksSummary');
    const totalSavings = document.getElementById('totalPotentialSavings');
    
    if (!tasksGrid) return;
    
    if (totalSavings && data.total_potential_savings_kg !== undefined) {
        totalSavings.textContent = data.total_potential_savings_kg.toFixed(2);
        if (tasksSummary) tasksSummary.style.display = 'block';
    }
    
    if (!data.tasks || data.tasks.length === 0) {
        tasksGrid.innerHTML = '<p class="empty-message">No tasks available. Start logging activities to get personalized challenges!</p>';
        return;
    }
    
    let html = '';
    data.tasks.forEach(task => {
        const difficultyColors = {
            'easy': '#10b981',
            'medium': '#f59e0b',
            'hard': '#ef4444'
        };
        const difficultyColor = difficultyColors[task.difficulty] || '#6c757d';
        
        html += `
            <div class="task-card">
                <div class="task-header">
                    <h4>${task.title}</h4>
                    <span class="task-difficulty" style="background: ${difficultyColor}20; color: ${difficultyColor}; border: 1px solid ${difficultyColor};">
                        ${task.difficulty}
                    </span>
                </div>
                <p class="task-description">${task.description}</p>
                <div class="task-footer">
                    <div class="task-impact">
                        <strong>💡 Impact:</strong> ${task.impact}
                    </div>
                    ${task.estimated_savings_kg > 0 ? `
                        <div class="task-savings">
                            <strong>Potential Savings:</strong> ${task.estimated_savings_kg.toFixed(2)} kg CO₂e
                        </div>
                    ` : ''}
                    <span class="task-category">${task.category}</span>
                </div>
            </div>
        `;
    });
    
    tasksGrid.innerHTML = html;
}


