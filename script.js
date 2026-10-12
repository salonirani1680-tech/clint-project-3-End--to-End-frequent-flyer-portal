// ================= STATE MANAGEMENT =================
const DEFAULT_STATE = {
    userName: "Alex Morgan",
    userEmail: "alex.morgan@example.com",
    milesBalance: 84550,
    flightsFlown: 18,
    upgradeVouchers: 4,
    upcomingFlights: [
        { id: "FL-902", from: "JFK", to: "LHR", date: "Oct 24, 2026", flightNo: "SA-204", class: "Business Class", seat: "4A" },
        { id: "FL-411", from: "LHR", to: "DXB", date: "Nov 12, 2026", flightNo: "SA-882", class: "Economy", seat: "14C" }
    ],
    activityLedger: [
        { title: "Flight SA-102 (JFK -> SIN)", date: "Oct 01, 2026", amount: "+6,420 Miles", type: "earn" },
        { title: "Lounge Access Redemption", date: "Sep 22, 2026", amount: "-3,500 Miles", type: "redeem" },
        { title: "Partner Hotel Stay (Marriott)", date: "Sep 15, 2026", amount: "+2,100 Miles", type: "earn" }
    ],
    rewardsStore: [
        { id: "r1", title: "Global Airport Lounge Pass", desc: "Access any SkyLounge worldwide with complimentary refreshments.", cost: 3500, icon: "fa-mug-hot", category: "Travel Perk" },
        { id: "r2", title: "Cabin Class Upgrade Voucher", desc: "Upgrade any Economy ticket to Business Class on partner airlines.", cost: 15000, icon: "fa-couch", category: "Upgrade" },
        { id: "r3", title: "Priority Baggage Handling", desc: "Fast-track your checked luggage on your next 5 flights.", cost: 5000, icon: "fa-suitcase-rolling", category: "Perk" },
        { id: "r4", title: "In-Flight High Speed Wi-Fi", desc: "Unlimited streaming and browsing pass for long-haul flights.", cost: 2500, icon: "fa-wifi", category: "Digital" },
        { id: "r5", title: "Luxury Hotel Night Voucher", desc: "One night free stay at partner 5-star hotels globally.", cost: 25000, icon: "fa-hotel", category: "Hotel" },
        { id: "r6", title: "Chauffeur Airport Transfer", desc: "Door-to-door luxury black car service to/from airport.", cost: 12000, icon: "fa-car", category: "Transport" }
    ]
};

let appState = loadState();

function loadState() {
    const saved = localStorage.getItem('skymiles_portal_state');
    if (saved) {
        try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState() {
    localStorage.setItem('skymiles_portal_state', JSON.stringify(appState));
}

// ================= NAVIGATION LOGIC =================
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));

    const targetTab = document.getElementById(`tab-${tabId}`);
    if (targetTab) targetTab.classList.remove('hidden');

    const targetNav = document.getElementById(`nav-${tabId}`);
    if (targetNav) targetNav.classList.add('active');

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    menu.classList.toggle('hidden');
}

// ================= RENDER FUNCTIONS =================
function renderAll() {
    // Header & User Info
    document.getElementById('header-user-name').innerText = appState.userName;
    document.getElementById('dash-user-name').innerText = appState.userName.split(' ')[0];
    document.getElementById('card-holder-name').innerText = appState.userName;
    document.getElementById('profile-name-input').value = appState.userName;
    document.getElementById('profile-email-input').value = appState.userEmail;

    // Miles & Stats
    const milesFormatted = appState.milesBalance.toLocaleString();
    document.getElementById('dash-miles-balance').innerText = milesFormatted;
    document.getElementById('rewards-miles-display').innerText = `${milesFormatted} Miles`;
    document.getElementById('stat-flights-count').innerText = appState.flightsFlown;
    document.getElementById('stat-upgrades-count').innerText = appState.upgradeVouchers;

    // Tier calculation (Goal: 100,000 miles for Platinum)
    const progressPercent = Math.min(Math.round((appState.milesBalance / 100000) * 100), 100);
    document.getElementById('tier-progress-bar').style.width = `${progressPercent}%`;
    const remaining = 100000 - appState.milesBalance;
    document.getElementById('miles-to-next').innerText = remaining > 0 ? `${remaining.toLocaleString()} miles` : `Goal Reached!`;

    renderUpcomingFlights();
    renderActivityLedger();
    renderRewardsStore();
    searchFlights(); // initial load of flight results
}

function renderUpcomingFlights() {
    const container = document.getElementById('upcoming-flights-container');
    if (!appState.upcomingFlights.length) {
        container.innerHTML = `<div class="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 text-center text-slate-400 text-sm">No upcoming booked flights.</div>`;
        return;
    }

    container.innerHTML = appState.upcomingFlights.map(flight => `
        <div class="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:border-slate-700 transition-colors">
            <div class="flex items-center space-x-4">
                <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold text-lg">
                    <i class="fa-solid fa-plane"></i>
                </div>
                <div>
                    <div class="flex items-center gap-2">
                        <span class="font-extrabold text-white text-base">${flight.from} &rarr; ${flight.to}</span>
                        <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-semibold">${flight.flightNo}</span>
                    </div>
                    <p class="text-xs text-slate-400 mt-0.5"><i class="fa-regular fa-calendar mr-1"></i> ${flight.date} &bull; ${flight.class} &bull; Seat <span class="text-amber-400 font-semibold">${flight.seat}</span></p>
                </div>
            </div>
            <button onclick="cancelFlight('${flight.id}')" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 hover:text-rose-400 text-slate-300 text-xs font-semibold border border-slate-700 transition-all">
                Cancel Trip
            </button>
        </div>
    `).join('');
}

function renderActivityLedger() {
    const container = document.getElementById('activity-ledger-container');
    container.innerHTML = appState.activityLedger.map(act => `
        <div class="py-3 first:pt-0 last:pb-0 flex items-center justify-between">
            <div>
                <h4 class="font-bold text-xs text-white">${act.title}</h4>
                <span class="text-[10px] text-slate-400">${act.date}</span>
            </div>
            <span class="text-xs font-black ${act.type === 'earn' ? 'text-emerald-400' : 'text-amber-400'}">${act.amount}</span>
        </div>
    `).join('');
}

function renderRewardsStore() {
    const container = document.getElementById('rewards-store-grid');
    container.innerHTML = appState.rewardsStore.map(item => `
        <div class="bg-slate-900/80 border border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between hover:border-slate-700 transition-colors">
            <div>
                <div class="flex items-center justify-between mb-4">
                    <div class="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-xl">
                        <i class="fa-solid ${item.icon}"></i>
                    </div>
                    <span class="px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-[11px] font-bold">${item.category}</span>
                </div>
                <h3 class="font-extrabold text-white text-base">${item.title}</h3>
                <p class="text-xs text-slate-400 mt-1.5 leading-relaxed">${item.desc}</p>
            </div>
            <div class="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                <span class="font-black text-amber-400 text-sm">${item.cost.toLocaleString()} Miles</span>
                <button onclick="redeemReward('${item.id}')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all">
                    Redeem
                </button>
            </div>
        </div>
    `).join('');
}

// ================= BOOKING & FLIGHT SIMULATOR =================
const DUMMY_FLIGHTS = [
    { id: 'f1', from: 'JFK', to: 'LHR', flightNo: 'SA-104', airline: 'SkyAlliance Global', time: '08:30 AM - 08:45 PM', cashPrice: 650, milesPrice: 45000 },
    { id: 'f2', from: 'JFK', to: 'DXB', flightNo: 'SA-302', airline: 'SkyAlliance Global', time: '10:00 PM - 07:30 AM (+1)', cashPrice: 920, milesPrice: 65000 },
    { id: 'f3', from: 'LHR', to: 'SIN', flightNo: 'SA-501', airline: 'Pacific Express', time: '11:15 AM - 07:20 AM (+1)', cashPrice: 810, milesPrice: 55000 },
    { id: 'f4', from: 'DXB', to: 'TYO', flightNo: 'SA-708', airline: 'AeroMetro', time: '02:45 AM - 05:30 PM', cashPrice: 740, milesPrice: 50000 },
    { id: 'f5', from: 'SIN', to: 'JFK', flightNo: 'SA-909', airline: 'SkyAlliance Global', time: '09:00 PM - 10:30 PM', cashPrice: 1100, milesPrice: 75000 }
];

function searchFlights() {
    const from = document.getElementById('search-from').value;
    const to = document.getElementById('search-to').value;
    const container = document.getElementById('flight-results-container');

    const filtered = DUMMY_FLIGHTS.filter(f => f.from === from && f.to === to);

    if (!filtered.length) {
        container.innerHTML = `<div class="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 text-center text-slate-400 text-sm">No direct flights found for this route. Try JFK to LHR or JFK to DXB.</div>`;
        return;
    }

    container.innerHTML = filtered.map(flight => `
        <div class="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div class="flex items-center space-x-4">
                <div class="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold text-lg">
                    <i class="fa-solid fa-plane-departure"></i>
                </div>
                <div>
                    <div class="flex items-center gap-2">
                        <span class="font-extrabold text-white text-base">${flight.from} &rarr; ${flight.to}</span>
                        <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-semibold">${flight.flightNo}</span>
                    </div>
                    <p class="text-xs text-slate-400 mt-0.5">${flight.airline} &bull; <i class="fa-regular fa-clock ml-1"></i> ${flight.time}</p>
                </div>
            </div>
            <div class="flex items-center gap-3">
                <button onclick="bookFlight('${flight.id}', 'cash')" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-all">
                    Pay \$${flight.cashPrice}
                </button>
                <button onclick="bookFlight('${flight.id}', 'miles')" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all">
                    Redeem ${flight.milesPrice.toLocaleString()} Miles
                </button>
            </div>
        </div>
    `).join('');
}

function bookFlight(flightId, paymentType) {
    const flight = DUMMY_FLIGHTS.find(f => f.id === flightId);
    if (!flight) return;

    if (paymentType === 'miles') {
        if (appState.milesBalance < flight.milesPrice) {
            alert("Insufficient SkyMiles balance for this redemption.");
            return;
        }
        appState.milesBalance -= flight.milesPrice;
        appState.activityLedger.unshift({
            title: `Award Flight Redemption (${flight.from} -> ${flight.to})`,
            date: "Today",
            amount: `-${flight.milesPrice.toLocaleString()} Miles`,
            type: "redeem"
        });
    } else {
        // Cash booking earns miles!
        const earned = Math.round(flight.cashPrice * 10);
        appState.milesBalance += earned;
        appState.activityLedger.unshift({
            title: `Flight Purchase Earn (${flight.from} -> ${flight.to})`,
            date: "Today",
            amount: `+${earned.toLocaleString()} Miles`,
            type: "earn"
        });
    }

    appState.flightsFlown += 1;
    appState.upcomingFlights.unshift({
        id: `FL-${Math.floor(100 + Math.random() * 900)}`,
        from: flight.from,
        to: flight.to,
        date: "Dec 15, 2026",
        flightNo: flight.flightNo,
        class: paymentType === 'miles' ? 'Business Class (Award)' : 'Economy Standard',
        seat: '12F'
    });

    saveState();
    renderAll();
    alert(`Successfully booked flight from ${flight.from} to ${flight.to}!`);
    switchTab('dashboard');
}

function cancelFlight(flightId) {
    appState.upcomingFlights = appState.upcomingFlights.filter(f => f.id !== flightId);
    saveState();
    renderAll();
}

// ================= EARN CALCULATOR =================
function calculateMiles() {
    const distance = parseFloat(document.getElementById('calc-distance').value) || 0;
    const fareMultiplier = parseFloat(document.getElementById('calc-fare-class').value) || 1.0;
    const tierBonus = parseFloat(document.getElementById('calc-tier').value) || 1.0;

    const totalEarned = Math.round(distance * fareMultiplier * tierBonus);
    document.getElementById('calc-result-miles').innerHTML = `${totalEarned.toLocaleString()} <span class="text-2xl text-amber-400 font-bold">Miles</span>`;
    window.lastCalculatedMiles = totalEarned;
}

function claimSimulatedMiles() {
    const miles = window.lastCalculatedMiles || 5175;
    appState.milesBalance += miles;
    appState.flightsFlown += 1;
    appState.activityLedger.unshift({
        title: `Simulated Partner Flight Credit`,
        date: "Today",
        amount: `+${miles.toLocaleString()} Miles`,
        type: "earn"
    });
    saveState();
    renderAll();
    alert(`Successfully claimed ${miles.toLocaleString()} miles to your account!`);
    switchTab('dashboard');
}

// ================= REWARDS STORE =================
function redeemReward(rewardId) {
    const item = appState.rewardsStore.find(r => r.id === rewardId);
    if (!item) return;

    if (appState.milesBalance < item.cost) {
        alert("Insufficient SkyMiles balance to redeem this reward.");
        return;
    }

    appState.milesBalance -= item.cost;
    if (item.id === 'r2') {
        appState.upgradeVouchers += 1;
    }

    appState.activityLedger.unshift({
        title: `Reward Redeemed: ${item.title}`,
        date: "Today",
        amount: `-${item.cost.toLocaleString()} Miles`,
        type: "redeem"
    });

    saveState();
    renderAll();
    alert(`Successfully redeemed ${item.title}! Check your digital profile.`);
}

// ================= PROFILE =================
function saveProfile() {
    const name = document.getElementById('profile-name-input').value.trim();
    const email = document.getElementById('profile-email-input').value.trim();

    if (!name || !email) {
        alert("Please fill in all profile fields.");
        return;
    }

    appState.userName = name;
    appState.userEmail = email;
    saveState();
    renderAll();
    alert("Profile settings saved successfully!");
}

// ================= INITIALIZATION =================
document.addEventListener('DOMContentLoaded', () => {
    switchTab('dashboard');
    renderAll();
    calculateMiles();
});