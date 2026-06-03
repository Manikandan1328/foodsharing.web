/**
 * =============================================
 *   SMART FOOD SHARING SYSTEM — script.js
 *   Handles: Dark mode, Nav, Forms, Animations,
 *   Dashboard, Donations list, Toast, FAQ, etc.
 * =============================================
 */

/* ─────────────────────────────────────────
   1. LOADING SCREEN
───────────────────────────────────────── */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if (loader) {
    setTimeout(() => loader.classList.add('hide'), 400);
  }
});

/* ─────────────────────────────────────────
   2. DARK MODE TOGGLE
───────────────────────────────────────── */
const darkToggle = document.getElementById('darkToggle');
const html = document.documentElement;

// Load saved preference
const savedTheme = localStorage.getItem('theme') || 'light';
html.setAttribute('data-theme', savedTheme);
updateDarkIcon(savedTheme);

if (darkToggle) {
  darkToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateDarkIcon(next);
  });
}

function updateDarkIcon(theme) {
  if (!darkToggle) return;
  const icon = darkToggle.querySelector('i');
  if (!icon) return;
  icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

/* ─────────────────────────────────────────
   3. NAVBAR — SCROLL & HAMBURGER
───────────────────────────────────────── */
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

// Add scrolled class to navbar
window.addEventListener('scroll', () => {
  if (navbar) {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }
  // Show back-to-top button if it exists
  const btt = document.getElementById('backToTop');
  if (btt) btt.classList.toggle('show', window.scrollY > 400);
});

// Mobile hamburger toggle
if (hamburger && navLinks) {
  hamburger.addEventListener('click', (e) => {
    e.stopPropagation();
    navLinks.classList.toggle('open');
    const icon = hamburger.querySelector('i');
    if (icon) icon.className = navLinks.classList.contains('open') ? 'fas fa-times' : 'fas fa-bars';
  });
  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) {
      navLinks.classList.remove('open');
      const icon = hamburger.querySelector('i');
      if (icon) icon.className = 'fas fa-bars';
    }
  });
  // Close on nav link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      const icon = hamburger.querySelector('i');
      if (icon) icon.className = 'fas fa-bars';
    });
  });
}

/* ─────────────────────────────────────────
   4. SCROLL ANIMATIONS (Intersection Observer)
───────────────────────────────────────── */
const animateEls = document.querySelectorAll('[data-animate]');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = parseInt(entry.target.dataset.delay || 0);
      setTimeout(() => entry.target.classList.add('visible'), delay);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

animateEls.forEach(el => observer.observe(el));

/* ─────────────────────────────────────────
   5. COUNTER ANIMATION
───────────────────────────────────────── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const duration = 1800;
  const step = target / (duration / 16);
  let current = 0;
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current).toLocaleString();
  }, 16);
}

// Trigger counters when in view
const counters = document.querySelectorAll('[data-target]');
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

counters.forEach(c => counterObserver.observe(c));

/* ─────────────────────────────────────────
   6. TOAST NOTIFICATIONS
───────────────────────────────────────── */
function showToast(message, type = 'success', duration = 4000) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = { success: 'fa-check-circle', error: 'fa-times-circle', info: 'fa-info-circle' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fas ${icons[type] || icons.success}"></i>
    <span>${message}</span>
    <button class="toast-close" aria-label="Close">&times;</button>
  `;
  container.appendChild(toast);

  // Auto-remove
  const removeToast = () => {
    toast.style.animation = 'none';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  };

  toast.querySelector('.toast-close').addEventListener('click', removeToast);
  setTimeout(removeToast, duration);
}

/* ─────────────────────────────────────────
   7. FORM VALIDATION HELPERS
───────────────────────────────────────── */
function setError(inputEl, errEl, message) {
  if (inputEl) inputEl.classList.add('error');
  if (errEl)   errEl.textContent = message;
}

function clearError(inputEl, errEl) {
  if (inputEl) inputEl.classList.remove('error');
  if (errEl)   errEl.textContent = '';
}

function isValidPhone(phone) {
  return /^[\+]?[\d\s\-\(\)]{7,15}$/.test(phone.trim());
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/* ─────────────────────────────────────────
   8. DONATE FORM
───────────────────────────────────────── */
const donateForm = document.getElementById('donateForm');
if (donateForm) {
  // Live validation on blur
  donateForm.querySelectorAll('input, textarea').forEach(input => {
    input.addEventListener('blur', () => validateDonateField(input.id));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateDonateField(input.id);
    });
  });

  donateForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const fields = [
      { id: 'donorName',     errId: 'donorNameErr',     msg: 'Please enter your full name.' },
      { id: 'donorPhone',    errId: 'donorPhoneErr',    msg: 'Please enter a valid phone number.' },
      { id: 'donorLocation', errId: 'donorLocationErr', msg: 'Please enter a pickup location.' },
      { id: 'quantity',      errId: 'quantityErr',      msg: 'Please enter quantity or servings.' },
      { id: 'pickupTime',    errId: 'pickupTimeErr',    msg: 'Please select a pickup time.' },
    ];

    fields.forEach(({ id, errId, msg }) => {
      const el = document.getElementById(id);
      const err = document.getElementById(errId);
      if (!el || !el.value.trim()) { setError(el, err, msg); valid = false; }
      else clearError(el, err);
    });

    // Phone validation
    const phone = document.getElementById('donorPhone');
    const phoneErr = document.getElementById('donorPhoneErr');
    if (phone && phone.value.trim() && !isValidPhone(phone.value)) {
      setError(phone, phoneErr, 'Enter a valid phone number.');
      valid = false;
    }

    // Food type
    const foodTypeChecked = donateForm.querySelector('input[name="foodType"]:checked');
    const foodTypeErr = document.getElementById('foodTypeErr');
    if (!foodTypeChecked) { if (foodTypeErr) foodTypeErr.textContent = 'Please select a food type.'; valid = false; }
    else                  { if (foodTypeErr) foodTypeErr.textContent = ''; }

    if (!valid) {
      showToast('Please fix the errors before submitting.', 'error');
      return;
    }

    // Simulate success
    const btn = donateForm.querySelector('button[type="submit"]');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-check"></i> Donation Submitted!';
      btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';

      showToast('Thank you! Your donation has been submitted. We\'ll contact you shortly for pickup.', 'success', 6000);

      // Save to local storage (demo)
      const data = {
        name: document.getElementById('donorName').value,
        phone: document.getElementById('donorPhone').value,
        location: document.getElementById('donorLocation').value,
        foodType: foodTypeChecked.value,
        quantity: document.getElementById('quantity').value,
        foodName: document.getElementById('foodName')?.value || '',
        pickupTime: document.getElementById('pickupTime').value,
        date: new Date().toISOString(),
      };
      const donations = JSON.parse(localStorage.getItem('donations') || '[]');
      donations.unshift(data);
      localStorage.setItem('donations', JSON.stringify(donations));

      setTimeout(() => {
        donateForm.reset();
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Donation';
        btn.disabled = false;
        btn.style.background = '';
      }, 3000);
    }, 1500);
  });
}

function validateDonateField(id) {
  const el = document.getElementById(id);
  const err = document.getElementById(id + 'Err');
  if (!el || !err) return;
  if (!el.value.trim()) {
    el.classList.add('error');
  } else {
    clearError(el, err);
  }
}

/* ─────────────────────────────────────────
   9. REQUEST FORM
───────────────────────────────────────── */
const requestForm = document.getElementById('requestForm');
if (requestForm) {
  requestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const fields = [
      { id: 'reqName',     errId: 'reqNameErr',     msg: 'Please enter your full name.' },
      { id: 'reqContact',  errId: 'reqContactErr',  msg: 'Please enter your contact number.' },
      { id: 'reqLocation', errId: 'reqLocationErr', msg: 'Please enter your location.' },
      { id: 'numPeople',   errId: 'numPeopleErr',   msg: 'Please enter the number of people.' },
    ];

    fields.forEach(({ id, errId, msg }) => {
      const el = document.getElementById(id);
      const err = document.getElementById(errId);
      if (!el || !el.value.trim()) { setError(el, err, msg); valid = false; }
      else clearError(el, err);
    });

    const phone = document.getElementById('reqContact');
    const phoneErr = document.getElementById('reqContactErr');
    if (phone && phone.value.trim() && !isValidPhone(phone.value)) {
      setError(phone, phoneErr, 'Enter a valid phone number.');
      valid = false;
    }

    const num = document.getElementById('numPeople');
    const numErr = document.getElementById('numPeopleErr');
    if (num && num.value && parseInt(num.value) < 1) {
      setError(num, numErr, 'Must be at least 1 person.');
      valid = false;
    }

    if (!valid) {
      showToast('Please fill all required fields correctly.', 'error');
      return;
    }

    const btn = requestForm.querySelector('button[type="submit"]');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-check"></i> Request Submitted!';
      showToast('Your food request has been received! We\'ll match you with a nearby donor shortly.', 'success', 6000);
      setTimeout(() => {
        requestForm.reset();
        btn.innerHTML = '<i class="fas fa-search"></i> Submit Request';
        btn.disabled = false;
      }, 3000);
    }, 1500);
  });
}

/* ─────────────────────────────────────────
   10. AVAILABLE DONATIONS — DUMMY DATA & FILTER
───────────────────────────────────────── */
const donationData = [
  { id: 1, name: 'Vegetable Biryani', type: 'Veg',     icon: '🍛', quantity: '15 servings', location: 'Downtown, Main St', donor: 'Priya S.',    time: 'Today 2:00 PM', color: '#22c55e' },
  { id: 2, name: 'Grilled Chicken',   type: 'Non-Veg', icon: '🍗', quantity: '8 kg',        location: 'West Side, Oak Ave', donor: 'Mike T.',     time: 'Today 4:30 PM', color: '#ef4444' },
  { id: 3, name: 'Fresh Bread Loaves',type: 'Veg',     icon: '🍞', quantity: '20 pieces',   location: 'North City, Elm Rd', donor: 'Bella\'s Bakery', time: 'Today 5:00 PM', color: '#f59e0b' },
  { id: 4, name: 'Fruit Basket',      type: 'Veg',     icon: '🍎', quantity: '10 kg mixed', location: 'East District',      donor: 'Sam R.',      time: 'Tomorrow 10 AM', color: '#3b82f6' },
  { id: 5, name: 'Fish Curry',        type: 'Non-Veg', icon: '🐟', quantity: '12 servings', location: 'Harbor Area',        donor: 'Chef Raj',    time: 'Today 6:00 PM', color: '#8b5cf6' },
  { id: 6, name: 'Dal & Rice Combo',  type: 'Veg',     icon: '🍚', quantity: '25 servings', location: 'Central Park Zone',  donor: 'Home Kitchen', time: 'Today 7:00 PM', color: '#22c55e' },
  { id: 7, name: 'Mutton Stew',       type: 'Non-Veg', icon: '🥘', quantity: '6 kg',        location: 'South End Market',   donor: 'Arjun K.',    time: 'Tomorrow 12 PM', color: '#f59e0b' },
  { id: 8, name: 'Vegetable Soup',    type: 'Veg',     icon: '🍲', quantity: '30 servings', location: 'University Area',    donor: 'Campus Cafe', time: 'Today 8:00 PM', color: '#ec4899' },
  { id: 9, name: 'Egg Fried Rice',    type: 'Non-Veg', icon: '🍳', quantity: '10 servings', location: 'Tech Park',          donor: 'Office Canteen', time: 'Today 3:30 PM', color: '#ef4444' },
];

let currentFilter = 'all';
let searchQuery   = '';

function renderDonations() {
  const grid = document.getElementById('donationsGrid');
  const noResults = document.getElementById('noResults');
  if (!grid) return;

  const filtered = donationData.filter(d => {
    const matchType   = currentFilter === 'all' || d.type === currentFilter;
    const matchSearch = !searchQuery ||
      d.name.toLowerCase().includes(searchQuery) ||
      d.location.toLowerCase().includes(searchQuery) ||
      d.donor.toLowerCase().includes(searchQuery);
    return matchType && matchSearch;
  });

  grid.innerHTML = '';

  if (filtered.length === 0) {
    if (noResults) noResults.classList.remove('hidden');
    return;
  }
  if (noResults) noResults.classList.add('hidden');

  filtered.forEach((d, i) => {
    const card = document.createElement('div');
    card.className = 'donation-card';
    card.style.setProperty('--card-accent', d.color);
    card.style.animationDelay = `${i * 60}ms`;
    card.innerHTML = `
      <div class="donation-card-header">
        <span class="donation-type-badge ${d.type === 'Veg' ? 'badge-veg' : 'badge-nonveg'}">
          <i class="fas ${d.type === 'Veg' ? 'fa-leaf' : 'fa-drumstick-bite'}"></i>
          ${d.type}
        </span>
        <span class="donation-food-icon">${d.icon}</span>
      </div>
      <h4>${d.name}</h4>
      <div class="donation-details">
        <div class="donation-detail"><i class="fas fa-weight-hanging"></i>${d.quantity}</div>
        <div class="donation-detail"><i class="fas fa-map-marker-alt"></i>${d.location}</div>
        <div class="donation-detail"><i class="fas fa-clock"></i>${d.time}</div>
      </div>
      <div class="donation-footer">
        <div class="donation-donor">By <strong>${d.donor}</strong></div>
        <button class="btn-claim" onclick="claimDonation(${d.id}, '${d.name}')">
          Claim <i class="fas fa-arrow-right"></i>
        </button>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderDonations();
  });
});

// Search input
const searchInput = document.getElementById('searchDonations');
if (searchInput) {
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value.toLowerCase().trim();
    renderDonations();
  });
}

function claimDonation(id, name) {
  showToast(`You've claimed "${name}"! The donor will contact you soon.`, 'success');
}

// Initialize on request page
renderDonations();

/* ─────────────────────────────────────────
   11. DASHBOARD DATA & RENDERING
───────────────────────────────────────── */
const activityData = [
  { id: 1,  name: 'Priya Sharma',   type: 'donation', food: 'Vegetable Biryani', location: 'Downtown',    date: '2026-06-02', status: 'delivered' },
  { id: 2,  name: 'Rajan Mehta',    type: 'request',  food: 'Bread & Butter',    location: 'West Side',   date: '2026-06-02', status: 'accepted'  },
  { id: 3,  name: 'Sofia Lopez',    type: 'donation', food: 'Grilled Chicken',   location: 'North City',  date: '2026-06-01', status: 'delivered' },
  { id: 4,  name: 'James Park',     type: 'request',  food: 'Rice & Dal',        location: 'East District',date: '2026-06-01', status: 'pending'   },
  { id: 5,  name: 'Bella Bakery',   type: 'donation', food: 'Bread Loaves (20)', location: 'Central',     date: '2026-06-01', status: 'delivered' },
  { id: 6,  name: 'Arjun Kumar',    type: 'donation', food: 'Mutton Stew',       location: 'South End',   date: '2026-05-31', status: 'pending'   },
  { id: 7,  name: 'Campus Cafe',    type: 'donation', food: 'Vegetable Soup',    location: 'University',  date: '2026-05-31', status: 'delivered' },
  { id: 8,  name: 'Sarah Williams', type: 'request',  food: 'Fruits & Veggies',  location: 'Harbor',      date: '2026-05-31', status: 'accepted'  },
  { id: 9,  name: 'Office Canteen', type: 'donation', food: 'Egg Fried Rice',    location: 'Tech Park',   date: '2026-05-30', status: 'delivered' },
  { id: 10, name: 'Mary Johnson',   type: 'request',  food: 'Any Cooked Food',   location: 'North Ave',   date: '2026-05-30', status: 'delivered' },
  { id: 11, name: 'Green Farm',     type: 'donation', food: 'Fresh Vegetables',  location: 'Outskirts',   date: '2026-05-29', status: 'delivered' },
  { id: 12, name: 'Local Shelter',  type: 'request',  food: 'Meals for 30',      location: 'City Center', date: '2026-05-29', status: 'accepted'  },
];

const ROWS_PER_PAGE = 5;
let currentPage = 1;
let tableFilterVal = 'all';

function renderTable() {
  const tbody = document.getElementById('activityTableBody');
  if (!tbody) return;

  const filtered = tableFilterVal === 'all'
    ? activityData
    : activityData.filter(r => r.type === tableFilterVal || r.status === tableFilterVal);

  const total = Math.ceil(filtered.length / ROWS_PER_PAGE);
  const start = (currentPage - 1) * ROWS_PER_PAGE;
  const page  = filtered.slice(start, start + ROWS_PER_PAGE);

  tbody.innerHTML = page.map((r, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td><strong>${r.name}</strong></td>
      <td><span class="type-badge-${r.type === 'donation' ? 'd' : 'r'}">${r.type === 'donation' ? 'Donation' : 'Request'}</span></td>
      <td>${r.food}</td>
      <td>${r.location}</td>
      <td>${r.date}</td>
      <td>
        <span class="status-badge status-${r.status}">
          ${r.status.charAt(0).toUpperCase() + r.status.slice(1)}
        </span>
      </td>
    </tr>
  `).join('');

  const pageInfo = document.getElementById('pageInfo');
  if (pageInfo) pageInfo.textContent = `Page ${currentPage} of ${total || 1}`;

  const prevBtn = document.getElementById('prevPage');
  const nextBtn = document.getElementById('nextPage');
  if (prevBtn) prevBtn.disabled = currentPage <= 1;
  if (nextBtn) nextBtn.disabled = currentPage >= total;
}

// Pagination buttons
const prevBtn = document.getElementById('prevPage');
const nextBtn = document.getElementById('nextPage');
if (prevBtn) prevBtn.addEventListener('click', () => { currentPage--; renderTable(); });
if (nextBtn) nextBtn.addEventListener('click', () => { currentPage++; renderTable(); });

// Table filter
const tableFilter = document.getElementById('tableFilter');
if (tableFilter) {
  tableFilter.addEventListener('change', () => {
    tableFilterVal = tableFilter.value;
    currentPage = 1;
    renderTable();
  });
}

renderTable();

/* ─────────────────────────────────────────
   12. BAR CHART (Pure JS/CSS)
───────────────────────────────────────── */
const weeklyData = [
  { day: 'Mon', donations: 24, requests: 18 },
  { day: 'Tue', donations: 30, requests: 22 },
  { day: 'Wed', donations: 18, requests: 25 },
  { day: 'Thu', donations: 35, requests: 20 },
  { day: 'Fri', donations: 42, requests: 30 },
  { day: 'Sat', donations: 50, requests: 40 },
  { day: 'Sun', donations: 38, requests: 28 },
];

function renderBarChart() {
  const chart = document.getElementById('barChart');
  if (!chart) return;

  const maxVal = Math.max(...weeklyData.map(d => Math.max(d.donations, d.requests)));
  const chartH = 140;

  chart.innerHTML = weeklyData.map(d => {
    const dH = Math.round((d.donations / maxVal) * chartH);
    const rH = Math.round((d.requests  / maxVal) * chartH);
    return `
      <div style="display:flex;flex-direction:column;align-items:center;flex:1;gap:2px;">
        <div class="bar-group" style="height:${chartH}px;align-items:flex-end;">
          <div class="bar-wrap">
            <div class="bar bar-donations" data-val="${d.donations}" style="height:0px;transition:height 0.8s ease 0.3s;"
                 title="${d.donations} donations"></div>
          </div>
          <div class="bar-wrap">
            <div class="bar bar-requests" data-val="${d.requests}" style="height:0px;transition:height 0.8s ease 0.4s;"
                 title="${d.requests} requests"></div>
          </div>
        </div>
        <div class="bar-group-label">${d.day}</div>
      </div>
    `;
  }).join('');

  // Animate bars after render
  requestAnimationFrame(() => {
    chart.querySelectorAll('.bar').forEach(bar => {
      const maxH = 140;
      const val  = parseInt(bar.dataset.val);
      const h    = Math.round((val / maxVal) * maxH);
      bar.style.height = h + 'px';
    });
  });
}

renderBarChart();

/* ─────────────────────────────────────────
   13. TOP DONORS
───────────────────────────────────────── */
const topDonors = [
  { name: 'Bella\'s Bakery', meals: 340, color: '#22c55e', initials: 'BB' },
  { name: 'Campus Cafe',     meals: 280, color: '#3b82f6', initials: 'CC' },
  { name: 'Priya Sharma',    meals: 195, color: '#f59e0b', initials: 'PS' },
  { name: 'Green Farm',      meals: 160, color: '#8b5cf6', initials: 'GF' },
  { name: 'Arjun Kumar',     meals: 120, color: '#ec4899', initials: 'AK' },
];

const rankClasses = ['gold', 'silver', 'bronze', '', ''];
const rankSymbols = ['🥇', '🥈', '🥉', '4', '5'];

function renderTopDonors() {
  const list = document.getElementById('topDonorsList');
  if (!list) return;
  const maxMeals = topDonors[0].meals;

  list.innerHTML = topDonors.map((d, i) => `
    <div class="donor-item">
      <div class="donor-rank ${rankClasses[i]}">${rankSymbols[i]}</div>
      <div class="donor-avatar" style="background:${d.color};">${d.initials}</div>
      <div class="donor-info">
        <strong>${d.name}</strong>
        <span>${d.meals} meals</span>
      </div>
      <div class="donor-meals">${d.meals}</div>
      <div class="donor-bar-wrap">
        <div class="donor-bar" style="width:${Math.round((d.meals/maxMeals)*100)}%"></div>
      </div>
    </div>
  `).join('');
}

renderTopDonors();

/* ─────────────────────────────────────────
   14. CONTACT FORM
───────────────────────────────────────── */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const name    = document.getElementById('contactName');
    const email   = document.getElementById('contactEmail');
    const subject = document.getElementById('contactSubject');
    const message = document.getElementById('contactMessage');
    const consent = document.getElementById('contactConsent');

    const nameErr    = document.getElementById('contactNameErr');
    const emailErr   = document.getElementById('contactEmailErr');
    const subjectErr = document.getElementById('contactSubjectErr');
    const messageErr = document.getElementById('contactMessageErr');
    const consentErr = document.getElementById('contactConsentErr');

    // Validate Name
    if (!name?.value.trim()) { setError(name, nameErr, 'Please enter your name.'); valid = false; }
    else clearError(name, nameErr);

    // Validate Email
    if (!email?.value.trim()) { setError(email, emailErr, 'Please enter your email.'); valid = false; }
    else if (!isValidEmail(email.value)) { setError(email, emailErr, 'Enter a valid email address.'); valid = false; }
    else clearError(email, emailErr);

    // Validate Subject
    if (!subject?.value) { setError(subject, subjectErr, 'Please select a subject.'); valid = false; }
    else clearError(subject, subjectErr);

    // Validate Message
    if (!message?.value.trim()) { setError(message, messageErr, 'Please write your message.'); valid = false; }
    else if (message.value.trim().length < 10) { setError(message, messageErr, 'Message must be at least 10 characters.'); valid = false; }
    else clearError(message, messageErr);

    // Validate Consent
    if (!consent?.checked) { if (consentErr) consentErr.textContent = 'You must agree to the privacy policy.'; valid = false; }
    else { if (consentErr) consentErr.textContent = ''; }

    if (!valid) {
      showToast('Please fill all required fields correctly.', 'error');
      return;
    }

    const btn = contactForm.querySelector('button[type="submit"]');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
      showToast('Your message has been sent! We\'ll reply within 24 hours.', 'success', 6000);
      setTimeout(() => {
        contactForm.reset();
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
        btn.disabled = false;
      }, 3000);
    }, 1500);
  });
}

/* ─────────────────────────────────────────
   15. FAQ ACCORDION
───────────────────────────────────────── */
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    // Close all
    document.querySelectorAll('.faq-question').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
      const ans = b.nextElementSibling;
      if (ans) ans.classList.remove('open');
    });
    // Open clicked if it was closed
    if (!isOpen) {
      btn.setAttribute('aria-expanded', 'true');
      const answer = btn.nextElementSibling;
      if (answer) answer.classList.add('open');
    }
  });
});

/* ─────────────────────────────────────────
   16. SMOOTH SCROLL FOR ANCHOR LINKS
───────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ─────────────────────────────────────────
   17. ACTIVE NAV LINK BASED ON PAGE
───────────────────────────────────────── */
(function setActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
})();

/* ─────────────────────────────────────────
   18. SCROLL-TO-TOP (if button exists)
───────────────────────────────────────── */
const btt = document.getElementById('backToTop');
if (btt) {
  btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}
