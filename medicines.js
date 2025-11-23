/**
 * medicines.js
 * Medicine Availability page functionality
 * Features: Search, Filter, Pharmacy Dashboard, Stock Management, Notifications
 */

let medicinesData = [];
let pharmacyData = null;
let isPharmacyMode = false;

$(document).ready(function() {
    loadMedicines();
    initializePharmacyDashboard();
    loadPharmacyData();
    
    // Search functionality
    $('#medicine-search').on('input', filterMedicines);
    $('#category-filter').on('change', filterMedicines);
    $('#availability-filter').on('change', filterMedicines);
    
    // Pharmacy login
    $('#pharmacy-login-btn').on('click', showPharmacyLogin);
    $('#pharmacy-logout-btn').on('click', logoutPharmacy);
    
    // Nearby pharmacies
    $('#show-pharmacies-btn').on('click', showNearbyPharmacies);
});

/**
 * Load medicines from JSON file
 */
function loadMedicines() {
    $.getJSON('data/med-data.json')
        .done(function(data) {
            medicinesData = data.medicines;
            pharmacyData = data.pharmacy;
            displayMedicines(medicinesData);
            updatePharmacyInfo(pharmacyData);
        })
        .fail(function() {
            showToast('Failed to load medicine data', 'error');
            // Fallback to sample data
            medicinesData = [
                {
                    "id": "MED001",
                    "name": "Paracetamol 500mg",
                    "category": "Pain Relief",
                    "stock": 150,
                    "price": 25,
                    "available": true,
                    "description": "For fever and mild to moderate pain"
                },
                {
                    "id": "MED002",
                    "name": "Amoxicillin 250mg",
                    "category": "Antibiotic",
                    "stock": 0,
                    "price": 45,
                    "available": false,
                    "description": "Broad-spectrum antibiotic for bacterial infections"
                }
            ];
            displayMedicines(medicinesData);
        });
}

/**
 * Display medicines in cards
 */
function displayMedicines(medicines) {
    if (medicines.length === 0) {
        $('#medicines-grid').html('<p class="text-center text-gray-600 col-span-full">No medicines found matching your criteria.</p>');
        return;
    }
    
    const medicinesHtml = medicines.map(medicine => {
        const available = medicine.stock > 0;
        const cardClass = available ? 'border-green-500' : 'border-red-500';
        const stockClass = available ? 'text-green-600' : 'text-red-600';
        const pulseClass = available ? 'animate-pulse' : '';
        const shakeClass = !available ? 'animate-shake' : '';
        
        return `
            <div class="bg-white rounded-lg shadow-lg p-6 ${cardClass} border-2 ${shakeClass}" data-medicine-id="${medicine.id}">
                <div class="flex justify-between items-start mb-3">
                    <div class="flex-1">
                        <h3 class="text-xl font-bold text-blue-800 mb-1">${medicine.name}</h3>
                        <p class="text-sm text-gray-600">${medicine.category}</p>
                    </div>
                    <div class="text-3xl ${pulseClass}">${available ? '💊' : '⚠️'}</div>
                </div>
                
                <p class="text-gray-700 mb-4 text-sm">${medicine.description}</p>
                
                <div class="flex justify-between items-center mb-4">
                    <div>
                        <p class="text-sm text-gray-600">Stock</p>
                        <p class="text-lg font-semibold ${stockClass}">${medicine.stock} units</p>
                    </div>
                    <div>
                        <p class="text-sm text-gray-600">Price</p>
                        <p class="text-lg font-semibold text-blue-600">₹${medicine.price}</p>
                    </div>
                </div>
                
                <div class="flex gap-2 flex-wrap">
                    ${available ? `
                        <span class="flex-1 inline-flex items-center justify-center px-4 py-2 rounded-lg bg-green-50 text-green-700 border border-green-200 font-semibold">
                            In Stock
                        </span>
                    ` : `
                        <button class="flex-1 bg-gray-400 text-white px-4 py-2 rounded-lg cursor-not-allowed" disabled>
                            Out of Stock
                        </button>
                    `}
                    ${isPharmacyMode ? `
                        <div class="flex gap-2 flex-none w-full md:w-auto">
                            <button class="edit-stock-btn flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700" data-medicine-id="${medicine.id}">
                                ✏️ Edit
                            </button>
                            <button class="delete-medicine-btn flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700" data-medicine-id="${medicine.id}">
                                🗑 Remove
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
    
    $('#medicines-grid').html(medicinesHtml);
    
    // Attach event handlers
    if (isPharmacyMode) {
        $('.edit-stock-btn').on('click', function() {
            const medicineId = $(this).data('medicine-id');
            showEditStockModal(medicineId);
        });
        $('.delete-medicine-btn').on('click', function() {
            const medicineId = $(this).data('medicine-id');
            deleteMedicine(medicineId);
        });
    }
}

/**
 * Filter medicines based on search and filters
 */
function filterMedicines() {
    const searchTerm = $('#medicine-search').val().toLowerCase();
    const categoryFilter = $('#category-filter').val();
    const availabilityFilter = $('#availability-filter').val();
    
    let filtered = medicinesData.filter(medicine => {
        const matchesSearch = medicine.name.toLowerCase().includes(searchTerm) ||
                            medicine.category.toLowerCase().includes(searchTerm);
        const matchesCategory = !categoryFilter || medicine.category === categoryFilter;
        const matchesAvailability = !availabilityFilter || 
            (availabilityFilter === 'available' && medicine.stock > 0) ||
            (availabilityFilter === 'out-of-stock' && medicine.stock === 0);
        
        return matchesSearch && matchesCategory && matchesAvailability;
    });
    
    displayMedicines(filtered);
}

/**
 * Pharmacy Dashboard Functions
 */
function initializePharmacyDashboard() {
    isPharmacyMode = false;
    $('#pharmacy-dashboard').hide();
    $('#pharmacy-login-btn').show();
    $('#pharmacy-logout-btn').hide();
}

function showPharmacyLogin() {
    const password = prompt('Enter pharmacy password:');
    if (password === '1234') {
        showPharmacyDashboard();
        showToast('Pharmacy dashboard unlocked', 'success');
    } else if (password !== null) {
        showToast('Incorrect password', 'error');
    }
}

function logoutPharmacy() {
    isPharmacyMode = false;
    $('#pharmacy-dashboard').hide();
    $('#pharmacy-login-btn').show();
    $('#pharmacy-logout-btn').hide();
    displayMedicines(medicinesData);
    showToast('Logged out from pharmacy mode', 'info');
}

function showPharmacyDashboard() {
    isPharmacyMode = true;
    $('#pharmacy-dashboard').show();
    $('#pharmacy-login-btn').hide();
    $('#pharmacy-logout-btn').show();
    loadPharmacyData();
    displayMedicines(medicinesData);
}

function loadPharmacyData() {
    const saved = getFromStorage('pharmacySettings', null);
    if (saved) {
        pharmacyData = { ...pharmacyData, ...saved };
        updatePharmacyInfo(pharmacyData);
    }
}

function updatePharmacyInfo(data) {
    if (!data) return;
    
    $('#pharmacy-name-input').val(data.name || '');
    $('#pharmacy-contact-input').val(data.contact || '');
    $('#pharmacy-hours-input').val(data.hours || '');
    $('#pharmacy-address-input').val(data.address || '');
}

/**
 * Save pharmacy settings
 */
function savePharmacySettings() {
    const settings = {
        name: $('#pharmacy-name-input').val(),
        contact: $('#pharmacy-contact-input').val(),
        hours: $('#pharmacy-hours-input').val(),
        address: $('#pharmacy-address-input').val()
    };
    
    saveToStorage('pharmacySettings', settings);
    pharmacyData = { ...pharmacyData, ...settings };
    showToast('Pharmacy settings saved', 'success');
}

/**
 * Add new medicine
 */
function showAddMedicineModal() {
    const modalHtml = `
        <div id="add-medicine-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-md w-full p-6">
                <h3 class="text-2xl font-bold mb-4">Add New Medicine</h3>
                <form id="add-medicine-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-semibold mb-1">Medicine Name</label>
                        <input type="text" id="med-name" class="w-full border rounded-lg px-3 py-2" required>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-semibold mb-1">Category</label>
                            <input type="text" id="med-category" class="w-full border rounded-lg px-3 py-2" required>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1">Price (₹)</label>
                            <input type="number" id="med-price" class="w-full border rounded-lg px-3 py-2" required>
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold mb-1">Stock</label>
                        <input type="number" id="med-stock" class="w-full border rounded-lg px-3 py-2" required>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold mb-1">Description</label>
                        <textarea id="med-description" class="w-full border rounded-lg px-3 py-2" rows="3"></textarea>
                    </div>
                    <div class="flex gap-3">
                        <button type="submit" class="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Add</button>
                        <button type="button" class="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400" onclick="$('#add-medicine-modal').remove()">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    $('body').append(modalHtml);
    
    $('#add-medicine-form').on('submit', function(e) {
        e.preventDefault();
        const newMedicine = {
            id: 'MED' + String(medicinesData.length + 1).padStart(3, '0'),
            name: $('#med-name').val(),
            category: $('#med-category').val(),
            price: parseFloat($('#med-price').val()),
            stock: parseInt($('#med-stock').val()),
            available: parseInt($('#med-stock').val()) > 0,
            description: $('#med-description').val() || 'No description available'
        };
        
        medicinesData.push(newMedicine);
        saveToStorage('medicinesData', medicinesData);
        displayMedicines(medicinesData);
        $('#add-medicine-modal').remove();
        showToast('Medicine added successfully', 'success');
    });
}

/**
 * Edit stock for a medicine
 */
function showEditStockModal(medicineId) {
    const medicine = medicinesData.find(m => m.id === medicineId);
    if (!medicine) return;
    
    const modalHtml = `
        <div id="edit-stock-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-md w-full p-6">
                <h3 class="text-2xl font-bold mb-4">Edit Stock - ${medicine.name}</h3>
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-semibold mb-1">Current Stock: ${medicine.stock} units</label>
                        <input type="number" id="new-stock" class="w-full border rounded-lg px-3 py-2" value="${medicine.stock}" min="0" required>
                    </div>
                    <div class="flex gap-3">
                        <button id="update-stock-btn" class="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Update</button>
                        <button class="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400" onclick="$('#edit-stock-modal').remove()">Cancel</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    $('body').append(modalHtml);
    
    $('#update-stock-btn').on('click', function() {
        const newStock = parseInt($('#new-stock').val());
        medicine.stock = newStock;
        medicine.available = newStock > 0;
        
        saveToStorage('medicinesData', medicinesData);
        displayMedicines(medicinesData);
        $('#edit-stock-modal').remove();
        
        // Animate stock change
        const card = $(`[data-medicine-id="${medicineId}"]`);
        if (newStock > 0) {
            pulseAnimation(card);
        } else {
            shakeAnimation(card);
        }
        
        showToast('Stock updated successfully', 'success');
    });
}

/**
 * Delete a medicine (pharmacy mode only)
 */
function deleteMedicine(medicineId) {
    if (!isPharmacyMode) {
        showToast('Please log in as pharmacy staff to remove medicines', 'error');
        return;
    }
    const medicine = medicinesData.find(m => m.id === medicineId);
    if (!medicine) return;
    
    const confirmed = confirm(`Remove ${medicine.name} from the catalog?`);
    if (!confirmed) return;
    
    medicinesData = medicinesData.filter(m => m.id !== medicineId);
    saveToStorage('medicinesData', medicinesData);
    displayMedicines(medicinesData);
    
    showToast(`${medicine.name} removed successfully`, 'success');
    trackEvent('medicine_removed', { medicineId });
}

/**
 * Show nearby pharmacies (simulated)
 */
function showNearbyPharmacies() {
    const pharmacies = [
        { name: 'Nabha Medical Store', distance: '0.5 km', open: true },
        { name: 'City Pharmacy', distance: '1.2 km', open: true },
        { name: 'Health Plus', distance: '2.0 km', open: false }
    ];
    
    const modalHtml = `
        <div id="pharmacies-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-md w-full p-6">
                <button class="float-right text-2xl text-gray-500 hover:text-gray-700" onclick="$('#pharmacies-modal').remove()">×</button>
                <h3 class="text-2xl font-bold mb-4">Nearby Pharmacies</h3>
                <div class="space-y-3">
                    ${pharmacies.map((pharmacy, index) => `
                        <div class="border rounded-lg p-4 hover:bg-blue-50 cursor-pointer" data-pharmacy-index="${index}">
                            <div class="flex justify-between items-center">
                                <div>
                                    <h4 class="font-semibold">${pharmacy.name}</h4>
                                    <p class="text-sm text-gray-600">${pharmacy.distance} away</p>
                                </div>
                                <span class="text-2xl">${pharmacy.open ? '🟢' : '🔴'}</span>
                            </div>
                            <p class="text-sm mt-2">${pharmacy.open ? 'Open Now' : 'Closed'}</p>
                        </div>
                    `).join('')}
                </div>
                <div class="mt-4 p-4 bg-blue-50 rounded-lg">
                    <p class="text-sm text-gray-700">📍 Map view (simulated)</p>
                    <div class="mt-2 h-32 bg-gray-200 rounded flex items-center justify-center">
                        <span class="text-gray-500">🗺️ Interactive Map</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    $('body').append(modalHtml);
    
    $('[data-pharmacy-index]').on('click', function() {
        const index = $(this).data('pharmacy-index');
        const pharmacy = pharmacies[index];
        showToast(`Selected: ${pharmacy.name}`, 'info');
    });
}

