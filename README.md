# Telemedicine Access — Nabha

A complete, production-like frontend-only telemedicine website built with HTML, Tailwind CSS (CDN), JavaScript, and jQuery. All data persists using localStorage - no backend required.

## Features

### Homepage (index.html)
- Hero section with typing animation (auto-rotating phrases)
- Three interactive cards:
  - Digital Health Records (flip on hover)
  - Medicine Finder (pulse/shake animations based on stock)
  - Telemedicine Help (opens modal)
- Floating help/chat bubble (bottom-right)
- Smooth scroll, responsive layout, accessible design
- Light/Dark theme toggle

### Digital Health Records (records.html)
- Search by Patient ID (with voice search support)
- Display patient records with visit history, prescriptions, and doctor notes
- Save records offline (localStorage)
- Generate QR codes for saved records
- Download records as PDF (print view)
- Create new patient records
- Analytics dashboard showing saved records, views, and QR codes generated
- Export all saved records as JSON

### Medicine Availability (medicines.html)
- Load medicines from `data/med-data.json`
- Searchable and filterable medicine cards (by name, category, availability)
- Visual indicators: green pulse for available, red shake for out-of-stock
- Pharmacy Dashboard (password: 1234):
  - Toggle stock counts
  - Add new medicines
  - Update pharmacy contact and hours
- "Show Nearby Pharmacies" simulation with animated markers
- Request Refill reminders with browser notifications
- Real-time stock updates

### Telemedicine Help (help.html)
- Interactive chatbot widget with predefined intents:
  - Book appointment
  - List doctors
  - How to save records
  - Pharmacy hours
  - Medicine availability
- Doctor carousel with three sample doctors
- Appointment booking modal (saves to localStorage)
- FAQ section
- Chat history stored in localStorage

## File Structure

```
.
├── index.html          # Homepage
├── records.html        # Digital Health Records page
├── medicines.html      # Medicine Availability page
├── help.html          # Telemedicine Help page
├── app.js             # Global utilities and shared functions
├── records.js          # Records page functionality
├── medicines.js        # Medicines page functionality
├── chatbot.js          # Chatbot functionality
├── data/
│   └── med-data.json  # Sample medicine and patient data
├── assets/            # Icons and images (if needed)
└── README.md          # This file
```

## How to Run Locally

1. **Download/Clone all files** to a local directory
2. **Open `index.html`** in a modern web browser (Chrome recommended)
   - No server required - works directly from file system
   - For best experience, use Chrome for Web Speech API and Notification API support
3. **Navigate between pages** using the navigation menu or links

### Browser Requirements

- **Chrome/Edge (Recommended)**: Full support for Web Speech API and Notification API
- **Firefox**: Most features work, but voice search may have limited support
- **Safari**: Basic features work, but some APIs may not be available

### Testing Sample Data

- **Patient Records**: Try searching for `PAT001`, `PAT002`, or `PAT003`
- **Pharmacy Login**: Password is `1234`
- **Voice Search**: Click the microphone icon in the Records page (Chrome only)

## Technologies Used

- **HTML5**: Semantic markup with accessibility features
- **Tailwind CSS (CDN)**: Utility-first CSS framework
- **JavaScript (ES6+)**: Core functionality
- **jQuery (CDN)**: DOM manipulation and event handling
- **localStorage**: Client-side data persistence
- **Web Speech API**: Voice search functionality
- **Notification API**: Browser notifications for refill reminders
- **QRCode.js (CDN)**: QR code generation

## Key Features Implementation

### Offline Storage
All data is stored in browser localStorage:
- Saved patient records
- Medicine data and stock updates
- Chat history
- Appointments
- Refill reminders
- Analytics data
- Theme preference

### Accessibility
- Semantic HTML tags
- ARIA labels and attributes
- Keyboard navigation support
- Focus styles
- Screen reader friendly

### Responsive Design
- Mobile-first approach
- Big tappable buttons for mobile
- Responsive grid layouts
- Collapsible mobile menu

### Animations
- Typing effect for hero text
- Card flip on hover
- Pulse animation for available items
- Shake animation for out-of-stock items
- Fade-in on scroll
- Toast notifications

## Bonus Features Implemented

1. **Analytics Dashboard**: Shows number of saved records, records viewed, and QR codes generated with a simple bar chart
2. **Export JSON**: Export all saved records as a downloadable JSON file

## Notes

- All data is stored locally in your browser
- Clearing browser data will remove all saved records and settings
- QR codes can be scanned to view patient records on another device
- Pharmacy dashboard allows real-time stock management
- Chatbot provides helpful responses for common queries

## Browser Compatibility

- ✅ Chrome/Edge (Full support)
- ✅ Firefox (Most features)
- ⚠️ Safari (Basic features, some APIs limited)

## License

This project is provided as-is for educational and demonstration purposes.

---

**Telemedicine Access — Nabha** | Serving the community with digital healthcare solutions

