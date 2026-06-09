/* ==========================================================================
   DEFAULT SEED DATA
   ========================================================================== */
const RECOMMENDED_ITEMS = [
  // Study & Books
  { id: 'seed-1', name: 'Notebooks & Textbooks', category: 'study', packed: false },
  { id: 'seed-2', name: 'Backpack / College Bag', category: 'study', packed: false },
  { id: 'seed-3', name: 'Stationery Kit (Pens, Pencils, Ruler)', category: 'study', packed: false },
  
  // Bedding
  { id: 'seed-4', name: 'Bedsheets & Pillow covers (2 sets)', category: 'bedding', packed: false },
  { id: 'seed-5', name: 'Blanket / Comforter', category: 'bedding', packed: false },
  { id: 'seed-6', name: 'Bath Towels (2)', category: 'bedding', packed: false },
  
  // Electronics
  { id: 'seed-7', name: 'Laptop & Charger', category: 'electronics', packed: false },
  { id: 'seed-8', name: 'Extension board (multi-plug)', category: 'electronics', packed: false },
  { id: 'seed-9', name: 'Mobile Phone Charger & Power Bank', category: 'electronics', packed: false },
  
  // Clothing
  { id: 'seed-10', name: 'College Uniform & Formal wear', category: 'clothing', packed: false },
  { id: 'seed-11', name: 'Daily wear T-shirts & Jeans', category: 'clothing', packed: false },
  { id: 'seed-12', name: 'Sneakers & Bathroom Slippers', category: 'clothing', packed: false },
  { id: 'seed-13', name: 'Laundry Bag', category: 'clothing', packed: false },
  
  // Toiletries
  { id: 'seed-14', name: 'Toothbrush, Toothpaste & Tongue cleaner', category: 'toiletries', packed: false },
  { id: 'seed-15', name: 'Shampoo, Soap & Soap case', category: 'toiletries', packed: false },
  { id: 'seed-16', name: 'Bucket & Mug', category: 'toiletries', packed: false },
  { id: 'seed-17', name: 'Nail cutter & Hair comb', category: 'toiletries', packed: false },
  
  // Documents
  { id: 'seed-18', name: 'Admission Letter & College ID Card copies', category: 'documents', packed: false },
  { id: 'seed-19', name: 'Government ID copies (Aadhar/Passport)', category: 'documents', packed: false },
  { id: 'seed-20', name: 'Passport size photographs (8-10)', category: 'documents', packed: false },
  
  // Room Essentials
  { id: 'seed-21', name: 'Padlocks & Keys (for wardrobe/room)', category: 'room', packed: false },
  { id: 'seed-22', name: 'Water Bottle & Coffee Mug', category: 'room', packed: false },
  { id: 'seed-23', name: 'Clothes Hangers (set of 6)', category: 'room', packed: false },
  
  // Others
  { id: 'seed-24', name: 'First Aid Kit (Band-aids, Painkillers, Cold medicine)', category: 'other', packed: false },
  { id: 'seed-25', name: 'Small Folding Umbrella', category: 'other', packed: false }
];

/* ==========================================================================
   APP STATE
   ========================================================================== */
let appState = {
  items: [],
  activeFilter: 'all',
  searchQuery: '',
  theme: 'dark'
};

/* ==========================================================================
   DOM ELEMENTS
   ========================================================================== */
const DOM = {
  themeToggle: document.getElementById('theme-toggle'),
  addItemForm: document.getElementById('add-item-form'),
  itemNameInput: document.getElementById('item-name'),
  itemCategorySelect: document.getElementById('item-category'),
  searchInput: document.getElementById('search-input'),
  categoryFiltersContainer: document.getElementById('category-filters-container'),
  packingListContainer: document.getElementById('packing-list'),
  emptyState: document.getElementById('empty-state'),
  checklistTitle: document.getElementById('checklist-title'),
  filteredCount: document.getElementById('filtered-count'),
  
  // Stats
  progressPercentage: document.getElementById('progress-percentage'),
  progressFill: document.getElementById('progress-fill'),
  statsTotal: document.getElementById('stats-total'),
  statsPacked: document.getElementById('stats-packed'),
  statsRemaining: document.getElementById('stats-remaining'),
  
  // Action Buttons
  btnReset: document.getElementById('btn-reset'),
  btnClearPacked: document.getElementById('btn-clear-packed'),
  btnClearAll: document.getElementById('btn-clear-all'),
  btnLoadDefaults: document.getElementById('btn-load-defaults')
};

/* ==========================================================================
   APP CONTROLLER / INITIALIZATION
   ========================================================================== */
function init() {
  // 1. Load Theme Settings
  const savedTheme = localStorage.getItem('packhostel_theme') || 'dark';
  setTheme(savedTheme);

  // 2. Load Items Data
  const savedItems = localStorage.getItem('packhostel_items');
  if (savedItems) {
    try {
      appState.items = JSON.parse(savedItems);
    } catch (e) {
      console.error('Error parsing localStorage items, loading defaults...', e);
      appState.items = [...RECOMMENDED_ITEMS];
    }
  } else {
    // Seed with initial list for new users
    appState.items = [...RECOMMENDED_ITEMS];
    saveToLocalStorage();
  }

  // 3. Set Up Event Listeners
  setupEventListeners();

  // 4. Initial Render
  render();
}

/* ==========================================================================
   THEME LOGIC
   ========================================================================== */
function setTheme(theme) {
  appState.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('packhostel_theme', theme);
}

function toggleTheme() {
  const nextTheme = appState.theme === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
}

/* ==========================================================================
   EVENT LISTENERS Setup
   ========================================================================== */
function setupEventListeners() {
  // Theme Toggle Button
  DOM.themeToggle.addEventListener('click', toggleTheme);

  // Add Item Form Submit
  DOM.addItemForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const name = DOM.itemNameInput.value.trim();
    const category = DOM.itemCategorySelect.value;
    
    if (name) {
      addItem(name, category);
      DOM.itemNameInput.value = '';
      DOM.itemNameInput.focus();
    }
  });

  // Search Input (Real-time Filtering)
  DOM.searchInput.addEventListener('input', function (e) {
    appState.searchQuery = e.target.value.toLowerCase().trim();
    render();
  });

  // Category Filter Chips
  DOM.categoryFiltersContainer.addEventListener('click', function (e) {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;

    // Remove active class from all chips
    const chips = DOM.categoryFiltersContainer.querySelectorAll('.filter-chip');
    chips.forEach(c => c.classList.remove('active'));

    // Set clicked chip as active
    chip.classList.add('active');
    appState.activeFilter = chip.dataset.category;
    
    render();
  });

  // Action Buttons
  DOM.btnReset.addEventListener('click', function() {
    if (confirm('Are you sure you want to reset your checklist to the recommended hostel items? This will discard your custom changes.')) {
      appState.items = RECOMMENDED_ITEMS.map(item => ({ ...item, packed: false }));
      saveToLocalStorage();
      render();
    }
  });

  DOM.btnClearPacked.addEventListener('click', function() {
    const packedCount = appState.items.filter(i => i.packed).length;
    if (packedCount === 0) {
      alert('You have no packed items to clear.');
      return;
    }
    if (confirm(`Remove all ${packedCount} packed items from your checklist?`)) {
      appState.items = appState.items.filter(item => !item.packed);
      saveToLocalStorage();
      render();
    }
  });

  DOM.btnClearAll.addEventListener('click', function() {
    if (confirm('Are you sure you want to delete all items from your checklist?')) {
      appState.items = [];
      saveToLocalStorage();
      render();
    }
  });

  DOM.btnLoadDefaults.addEventListener('click', function() {
    appState.items = RECOMMENDED_ITEMS.map(item => ({ ...item, packed: false }));
    saveToLocalStorage();
    render();
  });
}

/* ==========================================================================
   CORE STATE ACTIONS
   ========================================================================== */
function addItem(name, category) {
  const newItem = {
    id: 'item-' + Date.now(),
    name: name,
    category: category,
    packed: false
  };
  
  // Add to the beginning of the list
  appState.items.unshift(newItem);
  saveToLocalStorage();
  render();
}

function deleteItem(id, itemElement) {
  // Trigger transition class before removal
  itemElement.classList.add('slide-out');
  
  // Wait for animation to finish (200ms)
  setTimeout(() => {
    appState.items = appState.items.filter(item => item.id !== id);
    saveToLocalStorage();
    render();
  }, 200);
}

function toggleItemPacked(id) {
  appState.items = appState.items.map(item => {
    if (item.id === id) {
      return { ...item, packed: !item.packed };
    }
    return item;
  });
  saveToLocalStorage();
  render();
}

function saveToLocalStorage() {
  localStorage.setItem('packhostel_items', JSON.stringify(appState.items));
}

/* ==========================================================================
   RENDER LOGIC
   ========================================================================== */
function render() {
  const { items, activeFilter, searchQuery } = appState;
  
  // 1. Filter items based on active category & search query
  const filteredItems = items.filter(item => {
    const matchesCategory = activeFilter === 'all' || item.category === activeFilter;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  // 2. Render Checklist Title & Counter
  const categoryLabel = getCategoryLabel(activeFilter);
  DOM.checklistTitle.textContent = `${categoryLabel} Packing List`;
  DOM.filteredCount.textContent = `${filteredItems.length} item${filteredItems.length === 1 ? '' : 's'}`;

  // 3. Clear container
  DOM.packingListContainer.innerHTML = '';

  // 4. Handle Empty State
  if (filteredItems.length === 0) {
    DOM.emptyState.classList.remove('hidden');
    // Adjust empty state helper text depending on why it is empty
    const textEl = DOM.emptyState.querySelector('p');
    const titleEl = DOM.emptyState.querySelector('h3');
    
    if (items.length === 0) {
      titleEl.textContent = 'Your checklist is empty!';
      textEl.textContent = 'Add items manually on the left sidebar, or load the recommended hostel packing essentials below.';
      DOM.btnLoadDefaults.classList.remove('hidden');
    } else {
      titleEl.textContent = 'No matching items';
      textEl.textContent = 'Try checking a different category or adjusting your search query.';
      DOM.btnLoadDefaults.classList.add('hidden');
    }
  } else {
    DOM.emptyState.classList.add('hidden');
    
    // Sort items: Packed items go to the bottom of the list for a clean visual,
    // keeping active tasks at the top.
    const sortedItems = [...filteredItems].sort((a, b) => a.packed - b.packed);

    // 5. Append Items
    sortedItems.forEach(item => {
      const itemNode = createItemNode(item);
      DOM.packingListContainer.appendChild(itemNode);
    });
  }

  // 6. Update Packing Stats & Progress Bar
  updateStats();

  // 7. Render/Refresh Lucide SVGs
  lucide.createIcons();
}

/* ==========================================================================
   HTML NODES CREATION UTILS
   ========================================================================== */
function createItemNode(item) {
  const div = document.createElement('div');
  div.className = `checklist-item ${item.packed ? 'packed' : ''}`;
  div.dataset.id = item.id;

  const categoryName = getCategoryLabel(item.category);

  div.innerHTML = `
    <div class="item-left">
      <label class="checkbox-container" aria-label="Mark ${item.name} as packed">
        <input type="checkbox" ${item.packed ? 'checked' : ''}>
        <span class="checkmark"></span>
      </label>
      <div class="item-details">
        <span class="item-name-text">${escapeHTML(item.name)}</span>
        <div class="item-meta">
          <span class="category-indicator ${item.category}">${categoryName}</span>
        </div>
      </div>
    </div>
    <button class="btn-delete" title="Delete item" aria-label="Delete ${item.name}">
      <i data-lucide="trash-2"></i>
    </button>
  `;

  // Set up checkbox event
  const checkbox = div.querySelector('input[type="checkbox"]');
  checkbox.addEventListener('change', () => {
    toggleItemPacked(item.id);
  });

  // Set up delete event
  const deleteBtn = div.querySelector('.btn-delete');
  deleteBtn.addEventListener('click', () => {
    deleteItem(item.id, div);
  });

  return div;
}

function updateStats() {
  const { items } = appState;
  const total = items.length;
  const packed = items.filter(i => i.packed).length;
  const remaining = total - packed;
  const percentage = total > 0 ? Math.round((packed / total) * 100) : 0;

  // Update numbers
  DOM.statsTotal.textContent = total;
  DOM.statsPacked.textContent = packed;
  DOM.statsRemaining.textContent = remaining;

  // Update progress bar
  DOM.progressPercentage.textContent = `${percentage}%`;
  DOM.progressFill.style.width = `${percentage}%`;
}

/* ==========================================================================
   HELPERS
   ========================================================================== */
function getCategoryLabel(categoryKey) {
  const categories = {
    all: 'All',
    study: 'Books & Study',
    bedding: 'Bedding & Linens',
    electronics: 'Electronics',
    clothing: 'Clothing & Footwear',
    toiletries: 'Toiletries',
    documents: 'Documents & ID',
    room: 'Room Essentials',
    other: 'Others'
  };
  return categories[categoryKey] || 'Other';
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

/* ==========================================================================
   START THE APPLICATION
   ========================================================================== */
document.addEventListener('DOMContentLoaded', init);
