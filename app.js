// SmartSplit App JavaScript

// Application State
let appState = {
    currentScreen: 'bills-list',
    bills: [],
    currentBill: null,
    currentItems: [],
    currentPeople: [],
    currentAssignments: {},
    taxConfig: { type: 'percentage', value: 0, allocation: 'proportional' },
    discountConfig: { type: 'percentage', value: 0, allocation: 'proportional' },
    predefinedColors: ["#F44336", "#E91E63", "#9C27B0", "#673AB7", "#3F51B5", "#2196F3", "#03A9F4", "#00BCD4", "#009688", "#4CAF50", "#8BC34A", "#CDDC39", "#FFEB3B", "#FFC107", "#FF9800", "#FF5722"],
    selectedColor: "#F44336"
};

// DOM Elements
const screens = document.querySelectorAll('.screen');
const backBtn = document.getElementById('back-btn');
const saveBtn = document.getElementById('save-btn');
const headerTitle = document.getElementById('header-title');

// Currency formatting function
function formatCurrency(amount) {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    console.log('App initializing...');
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    console.log('InitializeApp called');
    // Hide loading indicator and all modals on startup
    hideLoading();
    hideAllModals();
    
    // Set current date
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('bill-date');
    if (dateInput) {
        dateInput.value = today;
    }
    
    // Initialize color picker
    renderColorPicker();
    
    // Load default people (Sree and Shivani)
    loadDefaultPeople();
    
    // Show bills list
    showScreen('bills-list');
    
    console.log('App initialized successfully');
}

function loadDefaultPeople() {
    appState.currentPeople = [
        { id: 1, name: "Sree", color: "#F44336" },
        { id: 2, name: "Shivani", color: "#9C27B0" }
    ];
    console.log('Default people loaded:', appState.currentPeople);
}

function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Bill form
    const billForm = document.getElementById('bill-form');
    if (billForm) {
        billForm.addEventListener('submit', handleBillSubmit);
    }
    
    // Item form
    const itemForm = document.getElementById('item-form');
    if (itemForm) {
        itemForm.addEventListener('submit', handleItemSubmit);
    }
    
    // Person form
    const personForm = document.getElementById('person-form');
    if (personForm) {
        personForm.addEventListener('submit', handlePersonSubmit);
    }
    
    // Tax/Discount inputs
    const taxValue = document.getElementById('tax-value');
    const discountValue = document.getElementById('discount-value');
    const taxType = document.getElementById('tax-type');
    const taxAllocation = document.getElementById('tax-allocation');
    const discountType = document.getElementById('discount-type');
    const discountAllocation = document.getElementById('discount-allocation');
    
    if (taxValue) taxValue.addEventListener('input', updateTaxDisplay);
    if (discountValue) discountValue.addEventListener('input', updateDiscountDisplay);
    if (taxType) taxType.addEventListener('change', updateTaxDisplay);
    if (taxAllocation) taxAllocation.addEventListener('change', updateTaxDisplay);
    if (discountType) discountType.addEventListener('change', updateDiscountDisplay);
    if (discountAllocation) discountAllocation.addEventListener('change', updateDiscountDisplay);
    
    console.log('Event listeners set up');
}

// Loading and Modal Management
function showLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.classList.remove('hidden');
    }
}

function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.classList.add('hidden');
    }
}

function hideAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.classList.add('hidden');
    });
}

// Navigation Functions
function showScreen(screenId) {
    console.log('Showing screen:', screenId);
    
    const currentScreen = document.querySelector('.screen.active');
    const newScreen = document.getElementById(screenId);
    
    if (!newScreen) {
        console.error('Screen not found:', screenId);
        return;
    }
    
    if (currentScreen) {
        currentScreen.classList.remove('active');
    }
    
    newScreen.classList.add('active');
    appState.currentScreen = screenId;
    
    updateHeader(screenId);
    updateScreenState(screenId);
    
    console.log('Screen shown:', screenId);
}

function updateHeader(screenId) {
    const titles = {
        'bills-list': 'SmartSplit',
        'add-bill': 'New Bill',
        'add-items': 'Add Items',
        'manage-people': 'Add People',
        'assign-items': 'Assign Items',
        'tax-discount': 'Tax & Discount',
        'summary': 'Bill Summary'
    };
    
    if (headerTitle) {
        headerTitle.textContent = titles[screenId] || 'SmartSplit';
    }
    
    // Show/hide back button
    if (backBtn) {
        if (screenId === 'bills-list') {
            backBtn.classList.add('hidden');
        } else {
            backBtn.classList.remove('hidden');
        }
    }
}

function updateScreenState(screenId) {
    switch(screenId) {
        case 'add-items':
            renderItemsList();
            break;
        case 'manage-people':
            renderPeopleList();
            break;
        case 'assign-items':
            renderAssignmentList();
            break;
        case 'summary':
            renderSummary();
            break;
        case 'bills-list':
            renderBillsList();
            break;
    }
}

function goBack() {
    const backMap = {
        'add-bill': 'bills-list',
        'add-items': 'add-bill',
        'manage-people': 'add-items',
        'assign-items': 'manage-people',
        'tax-discount': 'assign-items',
        'summary': 'tax-discount'
    };
    
    const previousScreen = backMap[appState.currentScreen];
    if (previousScreen) {
        showScreen(previousScreen);
    }
}

// Bill Creation Functions
function handleBillSubmit(e) {
    e.preventDefault();
    console.log('Bill form submitted');
    
    const name = document.getElementById('bill-name').value.trim();
    const date = document.getElementById('bill-date').value;
    const location = document.getElementById('bill-location').value.trim();
    
    if (!name || !date) {
        alert('Please fill in all required fields');
        return;
    }
    
    appState.currentBill = {
        id: Date.now(),
        name: name,
        date: date,
        location: location,
        createdAt: new Date()
    };
    
    // Reset current state but keep default people
    appState.currentItems = [];
    appState.currentAssignments = {};
    appState.taxConfig = { type: 'percentage', value: 0, allocation: 'proportional' };
    appState.discountConfig = { type: 'percentage', value: 0, allocation: 'proportional' };
    
    // Ensure we have default people
    if (appState.currentPeople.length === 0) {
        loadDefaultPeople();
    }
    
    console.log('Bill created:', appState.currentBill);
    showScreen('add-items');
}

function handleItemSubmit(e) {
    e.preventDefault();
    console.log('Item form submitted');
    
    const description = document.getElementById('item-description').value.trim();
    const price = parseFloat(document.getElementById('item-price').value);
    const quantity = parseInt(document.getElementById('item-quantity').value);
    
    if (!description || price < 0 || quantity < 1) {
        alert('Please fill in all fields correctly');
        return;
    }
    
    const item = {
        id: Date.now(),
        description: description,
        price: price,
        quantity: quantity,
        total: price * quantity
    };
    
    appState.currentItems.push(item);
    console.log('Item added:', item);
    
    // Clear form
    document.getElementById('item-form').reset();
    document.getElementById('item-quantity').value = 1;
    
    renderItemsList();
    updateContinueButton('continue-to-people', appState.currentItems.length > 0);
}

function removeItem(itemId) {
    console.log('Removing item:', itemId);
    appState.currentItems = appState.currentItems.filter(item => item.id !== itemId);
    delete appState.currentAssignments[itemId];
    renderItemsList();
    updateContinueButton('continue-to-people', appState.currentItems.length > 0);
}

function renderItemsList() {
    const container = document.getElementById('items-list');
    if (!container) return;
    
    if (appState.currentItems.length === 0) {
        container.innerHTML = '<p class="status-warning">No items added yet. Add some items to continue.</p>';
        return;
    }
    
    const itemsHtml = appState.currentItems.map(item => `
        <div class="item-card">
            <div class="item-info">
                <h4>${item.description}</h4>
                <p>Quantity: ${item.quantity} × ${formatCurrency(item.price)}</p>
            </div>
            <div style="display: flex; align-items: center;">
                <span class="item-price">${formatCurrency(item.total)}</span>
                <button class="remove-item" onclick="removeItem(${item.id})" title="Remove item">
                    <span class="material-icons-round">delete</span>
                </button>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = itemsHtml;
}

// People Management Functions
function renderColorPicker() {
    const container = document.getElementById('color-picker');
    if (!container) return;
    
    const colorsHtml = appState.predefinedColors.map(color => `
        <div class="color-option ${color === appState.selectedColor ? 'selected' : ''}" 
             style="background-color: ${color};" 
             onclick="selectColor('${color}')"
             title="Select color"></div>
    `).join('');
    
    container.innerHTML = colorsHtml;
}

function selectColor(color) {
    appState.selectedColor = color;
    renderColorPicker();
}

function handlePersonSubmit(e) {
    e.preventDefault();
    console.log('Person form submitted');
    
    const name = document.getElementById('person-name').value.trim();
    
    if (!name) {
        alert('Please enter a name');
        return;
    }
    
    // Check if person already exists
    if (appState.currentPeople.some(person => person.name.toLowerCase() === name.toLowerCase())) {
        alert('Person with this name already exists');
        return;
    }
    
    const person = {
        id: Date.now(),
        name: name,
        color: appState.selectedColor
    };
    
    appState.currentPeople.push(person);
    console.log('Person added:', person);
    
    // Clear form and select next color
    document.getElementById('person-form').reset();
    const currentIndex = appState.predefinedColors.indexOf(appState.selectedColor);
    const nextIndex = (currentIndex + 1) % appState.predefinedColors.length;
    appState.selectedColor = appState.predefinedColors[nextIndex];
    
    renderColorPicker();
    renderPeopleList();
    updateContinueButton('continue-to-assign', appState.currentPeople.length > 0);
}

function removePerson(personId) {
    // Don't allow removing if only 2 people left
    if (appState.currentPeople.length <= 2) {
        alert('You need at least 2 people to split a bill');
        return;
    }
    
    console.log('Removing person:', personId);
    appState.currentPeople = appState.currentPeople.filter(person => person.id !== personId);
    
    // Remove from assignments
    Object.keys(appState.currentAssignments).forEach(itemId => {
        if (appState.currentAssignments[itemId]) {
            appState.currentAssignments[itemId] = appState.currentAssignments[itemId].filter(id => id !== personId);
        }
    });
    
    renderPeopleList();
    updateContinueButton('continue-to-assign', appState.currentPeople.length > 0);
}

function renderPeopleList() {
    const container = document.getElementById('people-list');
    if (!container) return;
    
    if (appState.currentPeople.length === 0) {
        container.innerHTML = '<p class="status-warning">No people added yet</p>';
        return;
    }
    
    const peopleHtml = appState.currentPeople.map(person => `
        <div class="person-card">
            <div class="person-info">
                <div class="person-avatar" style="background-color: ${person.color};">
                    ${person.name.charAt(0).toUpperCase()}
                </div>
                <span class="person-name">${person.name}</span>
            </div>
            <button class="remove-person" onclick="removePerson(${person.id})" title="Remove person">
                <span class="material-icons-round">delete</span>
            </button>
        </div>
    `).join('');
    
    container.innerHTML = peopleHtml;
}

// Assignment Functions
function renderAssignmentList() {
    const container = document.getElementById('assignment-list');
    if (!container) return;
    
    if (appState.currentItems.length === 0 || appState.currentPeople.length === 0) {
        container.innerHTML = '<p class="status-warning">Need items and people to assign</p>';
        return;
    }
    
    const assignmentsHtml = appState.currentItems.map(item => {
        const assignedPeople = appState.currentAssignments[item.id] || [];
        
        const peopleChipsHtml = appState.currentPeople.map(person => {
            const isSelected = assignedPeople.includes(person.id);
            return `
                <div class="person-chip ${isSelected ? 'selected' : ''}" 
                     onclick="togglePersonAssignment(${item.id}, ${person.id})"
                     tabindex="0"
                     role="button"
                     aria-pressed="${isSelected}"
                     title="${isSelected ? 'Remove' : 'Add'} ${person.name}">
                    <div class="person-chip-avatar" style="background-color: ${person.color};">
                        ${person.name.charAt(0).toUpperCase()}
                    </div>
                    <span>${person.name}</span>
                </div>
            `;
        }).join('');
        
        return `
            <div class="assignment-item">
                <div class="assignment-header">
                    <h4>${item.description}</h4>
                    <p>${formatCurrency(item.total)} (${item.quantity} × ${formatCurrency(item.price)})</p>
                </div>
                <div class="assignment-people">
                    <div class="people-chips">
                        ${peopleChipsHtml}
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = assignmentsHtml;
    
    updateContinueButton('continue-to-tax', checkAllItemsAssigned());
}

function togglePersonAssignment(itemId, personId) {
    console.log('Toggling assignment for item:', itemId, 'person:', personId);
    
    if (!appState.currentAssignments[itemId]) {
        appState.currentAssignments[itemId] = [];
    }
    
    const assignments = appState.currentAssignments[itemId];
    const index = assignments.indexOf(personId);
    
    if (index > -1) {
        assignments.splice(index, 1);
    } else {
        assignments.push(personId);
    }
    
    renderAssignmentList();
}

function checkAllItemsAssigned() {
    return appState.currentItems.every(item => {
        const assignments = appState.currentAssignments[item.id];
        return assignments && assignments.length > 0;
    });
}

// Tax and Discount Functions
function updateTaxDisplay() {
    const value = parseFloat(document.getElementById('tax-value').value) || 0;
    const type = document.getElementById('tax-type').value;
    const allocation = document.getElementById('tax-allocation').value;
    
    appState.taxConfig = { type, value, allocation };
}

function updateDiscountDisplay() {
    const value = parseFloat(document.getElementById('discount-value').value) || 0;
    const type = document.getElementById('discount-type').value;
    const allocation = document.getElementById('discount-allocation').value;
    
    appState.discountConfig = { type, value, allocation };
}

// Calculation Engine
function calculateSplit() {
    const subtotal = appState.currentItems.reduce((sum, item) => sum + item.total, 0);
    
    // Calculate tax
    let taxAmount = 0;
    if (appState.taxConfig.value > 0) {
        if (appState.taxConfig.type === 'percentage') {
            taxAmount = subtotal * (appState.taxConfig.value / 100);
        } else {
            taxAmount = appState.taxConfig.value;
        }
    }
    
    // Calculate discount
    let discountAmount = 0;
    if (appState.discountConfig.value > 0) {
        if (appState.discountConfig.type === 'percentage') {
            discountAmount = subtotal * (appState.discountConfig.value / 100);
        } else {
            discountAmount = appState.discountConfig.value;
        }
    }
    
    const total = Math.max(0, subtotal + taxAmount - discountAmount);
    
    // Calculate per-person amounts
    const personTotals = {};
    const personBreakdowns = {};
    
    // Initialize person totals
    appState.currentPeople.forEach(person => {
        personTotals[person.id] = 0;
        personBreakdowns[person.id] = {
            subtotal: 0,
            tax: 0,
            discount: 0,
            items: []
        };
    });
    
    // Calculate subtotals per person
    appState.currentItems.forEach(item => {
        const assignedPeople = appState.currentAssignments[item.id] || [];
        if (assignedPeople.length > 0) {
            const itemCostPerPerson = item.total / assignedPeople.length;
            assignedPeople.forEach(personId => {
                personTotals[personId] += itemCostPerPerson;
                personBreakdowns[personId].subtotal += itemCostPerPerson;
                personBreakdowns[personId].items.push({
                    description: item.description,
                    amount: itemCostPerPerson
                });
            });
        }
    });
    
    // Allocate tax and discount
    const totalPersonSubtotal = Object.values(personTotals).reduce((sum, amount) => sum + amount, 0);
    
    if (totalPersonSubtotal > 0) {
        appState.currentPeople.forEach(person => {
            const personId = person.id;
            const personSubtotal = personTotals[personId];
            
            if (personSubtotal > 0) {
                // Allocate tax
                if (taxAmount > 0) {
                    let personTax = 0;
                    if (appState.taxConfig.allocation === 'proportional') {
                        personTax = (personSubtotal / totalPersonSubtotal) * taxAmount;
                    } else {
                        const peopleWithItems = appState.currentPeople.filter(p => personTotals[p.id] > 0).length;
                        personTax = taxAmount / peopleWithItems;
                    }
                    personBreakdowns[personId].tax = personTax;
                    personTotals[personId] += personTax;
                }
                
                // Allocate discount
                if (discountAmount > 0) {
                    let personDiscount = 0;
                    if (appState.discountConfig.allocation === 'proportional') {
                        personDiscount = (personSubtotal / totalPersonSubtotal) * discountAmount;
                    } else {
                        const peopleWithItems = appState.currentPeople.filter(p => personTotals[p.id] > 0).length;
                        personDiscount = discountAmount / peopleWithItems;
                    }
                    personBreakdowns[personId].discount = personDiscount;
                    personTotals[personId] -= personDiscount;
                }
                
                // Ensure no negative amounts
                personTotals[personId] = Math.max(0, personTotals[personId]);
            }
        });
    }
    
    return {
        subtotal,
        taxAmount,
        discountAmount,
        total,
        personTotals,
        personBreakdowns
    };
}

function calculateAndShowSummary() {
    if (!checkAllItemsAssigned()) {
        alert('Please assign all items to people before calculating');
        return;
    }
    
    showScreen('summary');
}

// Summary Functions
function renderSummary() {
    const calculation = calculateSplit();
    
    // Update summary totals
    const summarySubtotal = document.getElementById('summary-subtotal');
    const summaryTax = document.getElementById('summary-tax');
    const summaryDiscount = document.getElementById('summary-discount');
    const summaryTotal = document.getElementById('summary-total');
    
    if (summarySubtotal) summarySubtotal.textContent = formatCurrency(calculation.subtotal);
    if (summaryTax) summaryTax.textContent = formatCurrency(calculation.taxAmount);
    if (summaryDiscount) summaryDiscount.textContent = `-${formatCurrency(calculation.discountAmount)}`;
    if (summaryTotal) summaryTotal.textContent = formatCurrency(calculation.total);
    
    // Render person breakdown
    const container = document.getElementById('person-summary');
    if (!container) return;
    
    const peopleWithAmounts = appState.currentPeople.filter(person => calculation.personTotals[person.id] > 0);
    
    const summaryHtml = peopleWithAmounts.map(person => {
        const breakdown = calculation.personBreakdowns[person.id];
        const total = calculation.personTotals[person.id];
        
        const itemsHtml = breakdown.items.map(item => `
            <div class="breakdown-line">
                <span>${item.description}</span>
                <span>${formatCurrency(item.amount)}</span>
            </div>
        `).join('');
        
        return `
            <div class="person-summary-card">
                <div class="person-summary-header">
                    <div class="person-summary-info">
                        <div class="person-summary-avatar" style="background-color: ${person.color};">
                            ${person.name.charAt(0).toUpperCase()}
                        </div>
                        <span class="person-summary-name">${person.name}</span>
                    </div>
                    <span class="person-amount-owed">${formatCurrency(total)}</span>
                </div>
                <div class="person-breakdown-details">
                    ${itemsHtml}
                    ${breakdown.tax > 0 ? `<div class="breakdown-line"><span>Tax</span><span>${formatCurrency(breakdown.tax)}</span></div>` : ''}
                    ${breakdown.discount > 0 ? `<div class="breakdown-line"><span>Discount</span><span>-${formatCurrency(breakdown.discount)}</span></div>` : ''}
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = summaryHtml;
}

// Export Functions
function exportSummary() {
    try {
        const calculation = calculateSplit();
        const billName = appState.currentBill ? appState.currentBill.name : 'Untitled Bill';
        const billDate = appState.currentBill ? appState.currentBill.date : new Date().toISOString().split('T')[0];
        
        let exportText = `📋 BILL SUMMARY: ${billName}\n`;
        exportText += `📅 Date: ${billDate}\n`;
        if (appState.currentBill && appState.currentBill.location) {
            exportText += `📍 Location: ${appState.currentBill.location}\n`;
        }
        exportText += `\n`;
        
        // Items breakdown
        exportText += `📝 ITEMS:\n`;
        appState.currentItems.forEach(item => {
            exportText += `• ${item.description}: ${formatCurrency(item.total)} (${item.quantity} × ${formatCurrency(item.price)})\n`;
        });
        exportText += `\n`;
        
        // Financial summary
        exportText += `💰 FINANCIAL BREAKDOWN:\n`;
        exportText += `Subtotal: ${formatCurrency(calculation.subtotal)}\n`;
        if (calculation.taxAmount > 0) {
            exportText += `Tax: ${formatCurrency(calculation.taxAmount)}\n`;
        }
        if (calculation.discountAmount > 0) {
            exportText += `Discount: -${formatCurrency(calculation.discountAmount)}\n`;
        }
        exportText += `Total: ${formatCurrency(calculation.total)}\n`;
        exportText += `\n`;
        
        // Per person breakdown
        exportText += `👥 WHO OWES WHAT:\n`;
        appState.currentPeople.forEach(person => {
            const amount = calculation.personTotals[person.id];
            if (amount > 0) {
                exportText += `${person.name}: ${formatCurrency(amount)}\n`;
            }
        });
        
        exportText += `\n---\nGenerated by SmartSplit 📱`;
        
        const exportTextarea = document.getElementById('export-text');
        if (exportTextarea) {
            exportTextarea.value = exportText;
        }
        showModal('export-modal');
    } catch (error) {
        console.error('Error generating export:', error);
        alert('Error generating export. Please try again.');
    }
}

function copyToClipboard() {
    try {
        const textarea = document.getElementById('export-text');
        if (!textarea) return;
        
        textarea.select();
        textarea.setSelectionRange(0, 99999); // For mobile devices
        
        // Try modern clipboard API first
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(textarea.value).then(() => {
                showCopyFeedback();
            }).catch(() => {
                // Fallback to execCommand
                document.execCommand('copy');
                showCopyFeedback();
            });
        } else {
            // Fallback to execCommand
            document.execCommand('copy');
            showCopyFeedback();
        }
    } catch (error) {
        console.error('Error copying to clipboard:', error);
        alert('Could not copy to clipboard. Please select and copy manually.');
    }
}

function showCopyFeedback() {
    const btn = document.querySelector('#export-modal .btn--primary');
    if (btn) {
        const originalText = btn.innerHTML;
        btn.innerHTML = `<span class="material-icons-round">check</span> Copied!`;
        btn.style.backgroundColor = 'var(--color-success)';
        
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.backgroundColor = '';
        }, 2000);
    }
}

// Utility Functions
function updateContinueButton(buttonId, enabled) {
    const button = document.getElementById(buttonId);
    if (button) {
        button.disabled = !enabled;
    }
}

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
    }
}

function startNewBill() {
    // Reset state but keep default people
    appState.currentBill = null;
    appState.currentItems = [];
    appState.currentAssignments = {};
    appState.taxConfig = { type: 'percentage', value: 0, allocation: 'proportional' };
    appState.discountConfig = { type: 'percentage', value: 0, allocation: 'proportional' };
    
    // Reset forms
    const forms = ['bill-form', 'item-form', 'person-form'];
    forms.forEach(formId => {
        const form = document.getElementById(formId);
        if (form) form.reset();
    });
    
    const taxValue = document.getElementById('tax-value');
    const discountValue = document.getElementById('discount-value');
    if (taxValue) taxValue.value = 0;
    if (discountValue) discountValue.value = 0;
    
    // Set current date
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('bill-date');
    if (dateInput) dateInput.value = today;
    
    // Reset quantity to 1
    const quantityInput = document.getElementById('item-quantity');
    if (quantityInput) quantityInput.value = 1;
    
    // Load default people
    loadDefaultPeople();
    
    // Reset selected color
    appState.selectedColor = "#F44336";
    renderColorPicker();
    
    showScreen('add-bill');
}

function renderBillsList() {
    const container = document.getElementById('bills-container');
    const emptyState = document.querySelector('.empty-state');
    const floatingBtn = document.getElementById('floating-add-btn');
    
    if (!container || !emptyState) return;
    
    if (appState.bills.length === 0) {
        emptyState.classList.remove('hidden');
        container.classList.add('hidden');
        if (floatingBtn) floatingBtn.classList.add('hidden');
    } else {
        emptyState.classList.add('hidden');
        container.classList.remove('hidden');
        if (floatingBtn) floatingBtn.classList.remove('hidden');
        
        const billsHtml = appState.bills.map(bill => `
            <div class="bill-card" onclick="viewBill(${bill.id})">
                <h3>${bill.name}</h3>
                <p>${bill.date} ${bill.location ? '• ' + bill.location : ''}</p>
                <div class="bill-amount">${formatCurrency(bill.total)}</div>
            </div>
        `).join('');
        
        container.innerHTML = billsHtml;
    }
}

function viewBill(billId) {
    // In a full app, this would load the bill details
    console.log('Viewing bill:', billId);
}

// Save current screen state (placeholder)
function saveCurrentScreen() {
    console.log('Saving current screen state');
}

// Keyboard navigation and accessibility
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        // Close modals
        const openModal = document.querySelector('.modal:not(.hidden)');
        if (openModal) {
            openModal.classList.add('hidden');
        }
    }
    
    // Handle Enter key on person chips
    if (e.key === 'Enter' && e.target.classList.contains('person-chip')) {
        e.target.click();
    }
});

// Error Handling
window.addEventListener('error', function(e) {
    console.error('Application error:', e.error);
    hideLoading();
});

// Prevent form submissions from refreshing the page
document.addEventListener('submit', function(e) {
    e.preventDefault();
});

// Add global functions to window object for onclick handlers
window.showScreen = showScreen;
window.goBack = goBack;
window.saveCurrentScreen = saveCurrentScreen;
window.removeItem = removeItem;
window.selectColor = selectColor;
window.removePerson = removePerson;
window.togglePersonAssignment = togglePersonAssignment;
window.calculateAndShowSummary = calculateAndShowSummary;
window.exportSummary = exportSummary;
window.copyToClipboard = copyToClipboard;
window.closeModal = closeModal;
window.startNewBill = startNewBill;
window.viewBill = viewBill;