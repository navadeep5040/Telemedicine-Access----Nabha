/**
 * app.js
 * Global JavaScript utilities for Telemedicine Access — Nabha
 * 
 * How to run locally:
 * 1. Ensure all files are in the same directory structure
 * 2. Open index.html in a modern web browser (Chrome recommended)
 * 3. No server required - works directly from file system
 * 4. For best experience, use Chrome for Web Speech API and Notification API support
 */

// Initialize app when DOM is ready
$(document).ready(function() {
    initializeTheme();
    initializeAnimations();
    initializeToastSystem();
});

/**
 * Theme Management (Light/Dark Mode)
 * Stores preference in localStorage
 */
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    applyTheme(savedTheme);
    
    // Create theme toggle button if it doesn't exist
    if ($('#theme-toggle').length === 0) {
        $('body').prepend('<button id="theme-toggle" class="fixed top-4 right-4 z-50 p-2 rounded-full bg-blue-500 text-white shadow-lg hover:bg-blue-600 transition-colors" aria-label="Toggle theme"><span id="theme-icon">🌙</span></button>');
    }
    
    $('#theme-toggle').on('click', function() {
        const currentTheme = $('html').attr('data-theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        applyTheme(newTheme);
        localStorage.setItem('theme', newTheme);
    });
}

function applyTheme(theme) {
    $('html').attr('data-theme', theme);
    if (theme === 'dark') {
        $('body').addClass('bg-gray-900 text-white');
        $('#theme-icon').text('☀️');
    } else {
        $('body').removeClass('bg-gray-900 text-white');
        $('#theme-icon').text('🌙');
    }
}

/**
 * Toast Notification System
 * Shows success/error/info messages
 */
function initializeToastSystem() {
    // Create toast container if it doesn't exist
    if ($('#toast-container').length === 0) {
        $('body').append('<div id="toast-container" class="fixed top-20 right-4 z-50 space-y-2"></div>');
    }
}

function showToast(message, type = 'info') {
    const toastId = 'toast-' + Date.now();
    const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';
    const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
    
    const toast = $(`
        <div id="${toastId}" class="${bgColor} text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in">
            <span class="text-xl">${icon}</span>
            <span>${message}</span>
        </div>
    `);
    
    $('#toast-container').append(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.fadeOut(300, function() {
            $(this).remove();
        });
    }, 3000);
}

/**
 * Animation Utilities
 */
function initializeAnimations() {
    // Fade in on scroll
    $(window).on('scroll', function() {
        $('.fade-in-on-scroll').each(function() {
            const elementTop = $(this).offset().top;
            const elementBottom = elementTop + $(this).outerHeight();
            const viewportTop = $(window).scrollTop();
            const viewportBottom = viewportTop + $(window).height();
            
            if (elementBottom > viewportTop && elementTop < viewportBottom) {
                $(this).addClass('opacity-100');
            }
        });
    });
    
    // Smooth scroll for anchor links
    $('a[href^="#"]').on('click', function(e) {
        const target = $(this.getAttribute('href'));
        if (target.length) {
            e.preventDefault();
            $('html, body').animate({
                scrollTop: target.offset().top - 20
            }, 600);
        }
    });
}

/**
 * Typing Animation Effect
 * @param {string} elementId - ID of element to animate
 * @param {Array} phrases - Array of phrases to type
 * @param {number} speed - Typing speed in ms
 */
function typingAnimation(elementId, phrases, speed = 100) {
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    const element = $(elementId);
    
    function type() {
        const currentPhrase = phrases[phraseIndex];
        
        if (isDeleting) {
            element.text(currentPhrase.substring(0, charIndex - 1));
            charIndex--;
        } else {
            element.text(currentPhrase.substring(0, charIndex + 1));
            charIndex++;
        }
        
        if (!isDeleting && charIndex === currentPhrase.length) {
            // Pause at end of phrase
            setTimeout(() => {
                isDeleting = true;
            }, 2000);
        } else if (isDeleting && charIndex === 0) {
            // Move to next phrase
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
        }
        
        const typeSpeed = isDeleting ? speed / 2 : speed;
        setTimeout(type, typeSpeed);
    }
    
    type();
}

/**
 * Card Flip Animation
 */
function initializeCardFlip() {
    $('.flip-card').on('mouseenter', function() {
        $(this).find('.flip-card-inner').addClass('flipped');
    }).on('mouseleave', function() {
        $(this).find('.flip-card-inner').removeClass('flipped');
    });
}

/**
 * Pulse Animation for Available Items
 */
function pulseAnimation(element) {
    $(element).addClass('animate-pulse');
    setTimeout(() => {
        $(element).removeClass('animate-pulse');
    }, 1000);
}

/**
 * Shake Animation for Out of Stock Items
 */
function shakeAnimation(element) {
    $(element).addClass('animate-shake');
    setTimeout(() => {
        $(element).removeClass('animate-shake');
    }, 500);
}

/**
 * Utility: Format Date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

/**
 * Utility: Get from localStorage with default
 */
function getFromStorage(key, defaultValue = null) {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
}

/**
 * Utility: Save to localStorage
 */
function saveToStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

/**
 * Analytics: Track event
 */
function trackEvent(eventName, data = {}) {
    let analytics = getFromStorage('analytics', {
        recordsSaved: 0,
        medicinesViewed: 0,
        appointmentsBooked: 0,
        events: []
    });

    if (!analytics || typeof analytics !== 'object') {
        analytics = {
            recordsSaved: 0,
            medicinesViewed: 0,
            appointmentsBooked: 0,
            events: []
        };
    }

    if (!Array.isArray(analytics.events)) {
        analytics.events = [];
    }

    analytics.events.push({
        name: eventName,
        data: data,
        timestamp: new Date().toISOString()
    });
    
    if (eventName === 'record_saved') analytics.recordsSaved++;
    if (eventName === 'medicine_viewed') analytics.medicinesViewed++;
    if (eventName === 'appointment_booked') analytics.appointmentsBooked++;
    
    saveToStorage('analytics', analytics);
}

