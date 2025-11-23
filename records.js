/**
 * records.js
 * Digital Health Records page functionality
 * Features: Search, Save, QR Code, PDF, Voice Search, Create Records
 */

// Sample patient data (embedded)
const samplePatients = {
    "PAT001": {
        "patientId": "PAT001",
        "name": "Rajesh Kumar",
        "age": 45,
        "bloodGroup": "O+",
        "visitHistory": [
            {
                "date": "2024-01-15",
                "doctor": "Dr. Priya Sharma",
                "diagnosis": "Hypertension",
                "prescription": ["Amlodipine 5mg", "Paracetamol 500mg"]
            },
            {
                "date": "2024-02-20",
                "doctor": "Dr. Priya Sharma",
                "diagnosis": "Follow-up - BP stable",
                "prescription": ["Amlodipine 5mg"]
            }
        ],
        "doctorNotes": "Patient responding well to medication. Regular monitoring required."
    },
    "PAT002": {
        "patientId": "PAT002",
        "name": "Sunita Devi",
        "age": 38,
        "bloodGroup": "B+",
        "visitHistory": [
            {
                "date": "2024-01-10",
                "doctor": "Dr. Amit Patel",
                "diagnosis": "Type 2 Diabetes",
                "prescription": ["Metformin 500mg", "Regular exercise"]
            }
        ],
        "doctorNotes": "Newly diagnosed. Patient education provided. Next follow-up in 3 months."
    },
    "PAT003": {
        "patientId": "PAT003",
        "name": "Vikram Singh",
        "age": 52,
        "bloodGroup": "A+",
        "visitHistory": [
            {
                "date": "2024-02-25",
                "doctor": "Dr. Anjali Mehta",
                "diagnosis": "Seasonal Allergy",
                "prescription": ["Cetirizine 10mg"]
            }
        ],
        "doctorNotes": "Mild allergic reaction. Medication prescribed for 7 days."
    }
};

let currentRecord = null;
let recognition = null;

$(document).ready(function() {
    initializeVoiceSearch();
    loadSavedRecords();
    
    // Search functionality
    $('#search-btn').on('click', searchRecord);
    $('#patient-id-input').on('keypress', function(e) {
        if (e.which === 13) searchRecord();
    });
    
    // Voice search button
    $('#voice-search-btn').on('click', startVoiceSearch);
    
    // Create new record button
    $('#create-record-btn').on('click', showCreateRecordModal);
    
    // Save record button
    $('#save-record-btn').on('click', saveCurrentRecord);
});

/**
 * Search for patient record
 */
function searchRecord() {
    const patientId = $('#patient-id-input').val().trim().toUpperCase();
    
    if (!patientId) {
        showToast('Please enter a Patient ID', 'error');
        return;
    }
    
    // Check sample data first
    if (samplePatients[patientId]) {
        displayRecord(samplePatients[patientId]);
        currentRecord = samplePatients[patientId];
        showToast('Record found!', 'success');
        return;
    }
    
    // Check saved records
    const savedRecords = getFromStorage('savedRecords', []);
    const foundRecord = savedRecords.find(r => r.patientId === patientId);
    
    if (foundRecord) {
        displayRecord(foundRecord);
        currentRecord = foundRecord;
        showToast('Record found in saved records!', 'success');
        return;
    }
    
    // Not found
    showNotFoundMessage(patientId);
    currentRecord = null;
}

/**
 * Display patient record
 */
function displayRecord(record) {
    const recordHtml = `
        <div class="bg-white rounded-lg shadow-lg p-6 animate-fade-in">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-2xl font-bold text-blue-800">${record.name}</h3>
                    <p class="text-gray-600">Patient ID: ${record.patientId}</p>
                </div>
                <button id="save-record-btn" class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                    💾 Save Offline
                </button>
            </div>
            
            <div class="grid md:grid-cols-2 gap-4 mb-6">
                <div class="bg-blue-50 p-4 rounded-lg">
                    <p class="text-sm text-gray-600">Age</p>
                    <p class="text-xl font-semibold">${record.age} years</p>
                </div>
                <div class="bg-blue-50 p-4 rounded-lg">
                    <p class="text-sm text-gray-600">Blood Group</p>
                    <p class="text-xl font-semibold">${record.bloodGroup}</p>
                </div>
            </div>
            
            <div class="mb-6">
                <h4 class="text-lg font-semibold text-blue-800 mb-3">Visit History</h4>
                <div class="space-y-4">
                    ${record.visitHistory.map(visit => `
                        <div class="border-l-4 border-blue-500 pl-4 py-2">
                            <p class="font-semibold">${formatDate(visit.date)}</p>
                            <p class="text-gray-700">Doctor: ${visit.doctor}</p>
                            <p class="text-gray-700">Diagnosis: ${visit.diagnosis}</p>
                            <p class="text-gray-700">Prescription: ${visit.prescription.join(', ')}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="mb-6">
                <h4 class="text-lg font-semibold text-blue-800 mb-2">Doctor Notes</h4>
                <p class="text-gray-700 bg-yellow-50 p-4 rounded-lg">${record.doctorNotes}</p>
            </div>
            
            <div class="flex flex-wrap gap-3">
                <button id="generate-qr-btn" class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
                    📱 Generate QR Code
                </button>
                <button id="download-pdf-btn" class="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors">
                    📄 Download PDF
                </button>
            </div>
        </div>
    `;
    
    $('#record-display').html(recordHtml);
    
    // Attach event handlers
    $('#save-record-btn').on('click', saveCurrentRecord);
    $('#generate-qr-btn').on('click', function() {
        generateQRCode(record);
    });
    $('#download-pdf-btn').on('click', function() {
        downloadPDF(record);
    });
}

/**
 * Show not found message with create option
 */
function showNotFoundMessage(patientId) {
    const notFoundHtml = `
        <div class="bg-white rounded-lg shadow-lg p-8 text-center animate-fade-in">
            <div class="text-6xl mb-4">🔍</div>
            <h3 class="text-2xl font-bold text-gray-800 mb-2">Record Not Found</h3>
            <p class="text-gray-600 mb-6">No record found for Patient ID: <strong>${patientId}</strong></p>
            <button id="create-record-btn" class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold">
                ➕ Create New Record
            </button>
        </div>
    `;
    
    $('#record-display').html(notFoundHtml);
    $('#create-record-btn').on('click', showCreateRecordModal);
}

/**
 * Save current record to localStorage
 */
function saveCurrentRecord() {
    if (!currentRecord) {
        showToast('No record to save', 'error');
        return;
    }
    
    const savedRecords = getFromStorage('savedRecords', []);
    
    // Check if already saved
    const exists = savedRecords.find(r => r.patientId === currentRecord.patientId);
    if (exists) {
        showToast('Record already saved', 'info');
        return;
    }
    
    savedRecords.push({
        ...currentRecord,
        savedAt: new Date().toISOString()
    });
    
    saveToStorage('savedRecords', savedRecords);
    trackEvent('record_saved', { patientId: currentRecord.patientId });
    showToast('Record saved offline!', 'success');
    loadSavedRecords();
}

/**
 * Load and display saved records
 */
function loadSavedRecords() {
    const savedRecords = getFromStorage('savedRecords', []);
    
    if (savedRecords.length === 0) {
        $('#saved-records-section').hide();
        return;
    }
    
    $('#saved-records-section').show();
    const recordsHtml = savedRecords.map((record, index) => `
        <div class="bg-white rounded-lg shadow-md p-4 flex justify-between items-center animate-fade-in" data-record-id="${record.patientId}">
            <div>
                <h4 class="font-semibold text-lg">${record.name}</h4>
                <p class="text-sm text-gray-600">ID: ${record.patientId} | Saved: ${formatDate(record.savedAt)}</p>
            </div>
            <div class="flex gap-2">
                <button class="view-record-btn bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700" data-index="${index}">
                    👁️ View
                </button>
                <button class="delete-record-btn bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700" data-index="${index}">
                    🗑️ Delete
                </button>
            </div>
        </div>
    `).join('');
    
    $('#saved-records-list').html(recordsHtml);
    
    // Attach event handlers
    $('.view-record-btn').on('click', function() {
        const index = $(this).data('index');
        const record = savedRecords[index];
        displayRecord(record);
        currentRecord = record;
        $('html, body').animate({ scrollTop: 0 }, 600);
    });
    
    $('.delete-record-btn').on('click', function() {
        const index = $(this).data('index');
        if (confirm('Are you sure you want to delete this saved record?')) {
            savedRecords.splice(index, 1);
            saveToStorage('savedRecords', savedRecords);
            loadSavedRecords();
            showToast('Record deleted', 'success');
        }
    });
}

/**
 * Generate QR Code for record
 */
function generateQRCode(record) {
    // Load QR code library if not already loaded
    if (typeof QRCode === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
        script.onload = function() {
            showQRModal(record);
        };
        document.head.appendChild(script);
    } else {
        showQRModal(record);
    }
}

function showQRModal(record) {
    const recordData = JSON.stringify(record);
    const modalHtml = `
        <div id="qr-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-sm w-full p-6 relative">
                <button class="absolute top-4 right-4 text-2xl text-gray-500 hover:text-gray-700" onclick="$('#qr-modal').remove()">×</button>
                <h3 class="text-xl font-bold mb-4">QR Code for ${record.name}</h3>
                <div id="qrcode" class="flex justify-center mb-4"></div>
                <p class="text-sm text-gray-600 text-center">Scan this QR code to view the record on another device</p>
            </div>
        </div>
    `;
    
    $('body').append(modalHtml);
    
    // Generate QR code using QRCode library (qrcodejs)
    if (typeof QRCode !== 'undefined') {
        new QRCode(document.getElementById("qrcode"), {
            text: recordData,
            width: 256,
            height: 256,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
    } else {
        // Fallback: use a simple text representation
        $('#qrcode').html(`
            <div class="p-4 bg-gray-100 rounded">
                <p class="text-xs break-all">${recordData.substring(0, 100)}...</p>
                <p class="text-sm text-gray-600 mt-2">QR library not loaded. Copy the data above.</p>
            </div>
        `);
    }
}

/**
 * Download PDF (using print functionality)
 */
function downloadPDF(record) {
    const printWindow = window.open('', '_blank');
    const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>${record.name} - Medical Record</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { color: #1e40af; }
                .section { margin-bottom: 20px; }
                table { width: 100%; border-collapse: collapse; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #3b82f6; color: white; }
            </style>
        </head>
        <body>
            <h1>Medical Record - ${record.name}</h1>
            <div class="section">
                <h2>Patient Information</h2>
                <p><strong>Patient ID:</strong> ${record.patientId}</p>
                <p><strong>Name:</strong> ${record.name}</p>
                <p><strong>Age:</strong> ${record.age} years</p>
                <p><strong>Blood Group:</strong> ${record.bloodGroup}</p>
            </div>
            <div class="section">
                <h2>Visit History</h2>
                <table>
                    <tr>
                        <th>Date</th>
                        <th>Doctor</th>
                        <th>Diagnosis</th>
                        <th>Prescription</th>
                    </tr>
                    ${record.visitHistory.map(visit => `
                        <tr>
                            <td>${formatDate(visit.date)}</td>
                            <td>${visit.doctor}</td>
                            <td>${visit.diagnosis}</td>
                            <td>${visit.prescription.join(', ')}</td>
                        </tr>
                    `).join('')}
                </table>
            </div>
            <div class="section">
                <h2>Doctor Notes</h2>
                <p>${record.doctorNotes}</p>
            </div>
            <p style="margin-top: 40px; font-size: 12px; color: #666;">
                Generated on ${new Date().toLocaleString()} | Telemedicine Access — Nabha
            </p>
        </body>
        </html>
    `;
    
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
}

/**
 * Voice Search using Web Speech API
 */
function initializeVoiceSearch() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN';
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript.trim().toUpperCase();
            $('#patient-id-input').val(transcript);
            showToast('Voice input received: ' + transcript, 'success');
            searchRecord();
        };
        
        recognition.onerror = function(event) {
            showToast('Voice recognition error: ' + event.error, 'error');
        };
    } else {
        $('#voice-search-btn').hide();
    }
}

function startVoiceSearch() {
    if (!recognition) {
        showToast('Voice search not supported in this browser', 'error');
        return;
    }
    
    showToast('Listening... Speak the Patient ID', 'info');
    recognition.start();
}

/**
 * Create new record modal
 */
function showCreateRecordModal() {
    const modalHtml = `
        <div id="create-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-md w-full p-6">
                <h3 class="text-2xl font-bold mb-4">Create New Record</h3>
                <form id="create-record-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-semibold mb-1">Patient ID</label>
                        <input type="text" id="new-patient-id" class="w-full border rounded-lg px-3 py-2" required>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold mb-1">Name</label>
                        <input type="text" id="new-name" class="w-full border rounded-lg px-3 py-2" required>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-semibold mb-1">Age</label>
                            <input type="number" id="new-age" class="w-full border rounded-lg px-3 py-2" required>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1">Blood Group</label>
                            <input type="text" id="new-blood-group" class="w-full border rounded-lg px-3 py-2" placeholder="O+" required>
                        </div>
                    </div>
                    <div class="flex gap-3">
                        <button type="submit" class="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Create</button>
                        <button type="button" class="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400" onclick="$('#create-modal').remove()">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    $('body').append(modalHtml);
    
    $('#create-record-form').on('submit', function(e) {
        e.preventDefault();
        const newRecord = {
            patientId: $('#new-patient-id').val().trim().toUpperCase(),
            name: $('#new-name').val().trim(),
            age: parseInt($('#new-age').val()),
            bloodGroup: $('#new-blood-group').val().trim().toUpperCase(),
            visitHistory: [],
            doctorNotes: "New record created."
        };
        
        // Add to sample patients
        samplePatients[newRecord.patientId] = newRecord;
        displayRecord(newRecord);
        currentRecord = newRecord;
        $('#create-modal').remove();
        showToast('Record created successfully!', 'success');
    });
}

/**
 * Export all saved records as JSON
 */
function exportAllRecords() {
    const savedRecords = getFromStorage('savedRecords', []);
    
    if (savedRecords.length === 0) {
        showToast('No records to export', 'error');
        return;
    }
    
    const dataStr = JSON.stringify(savedRecords, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nabha-records-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    showToast('Records exported successfully!', 'success');
}

