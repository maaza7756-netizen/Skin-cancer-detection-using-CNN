// Global variables
let currentUser = null;
let uploadedImage = null;

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize Application
function initializeApp() {
    setupNavigation();
    setupImageUpload();
    setupForms();
    setupScrollEffects();
    checkUserSession();
}

// Navigation Setup
function setupNavigation() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Hamburger menu toggle
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }

    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
                
                // Close mobile menu
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
                
                // Update active link
                updateActiveNavLink(link);
            }
        });
    });

    // Update active nav link on scroll
    window.addEventListener('scroll', updateNavOnScroll);
}

// Update active navigation link
function updateActiveNavLink(activeLink) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    activeLink.classList.add('active');
}

// Update navigation on scroll
function updateNavOnScroll() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 100;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
            const activeLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
            if (activeLink) {
                updateActiveNavLink(activeLink);
            }
        }
    });
}

// Scroll Effects
function setupScrollEffects() {
    // Add scroll effect to header
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.header');
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
        }
    });

    // Reveal animations on scroll
    const revealElements = document.querySelectorAll('.feature-card, .prevention-card, .stat-card');
    
    const revealOnScroll = () => {
        revealElements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            
            if (elementTop < windowHeight - 100) {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
        });
    };

    // Initial setup for reveal elements
    revealElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });

    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll(); // Check on load
}

// Modal Functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Focus on first input
        const firstInput = modal.querySelector('input');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Clear form data
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
        }
    }
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Image Upload Setup
function setupImageUpload() {
    const imageInput = document.getElementById('imageInput');
    const uploadArea = document.getElementById('uploadArea');
    const previewSection = document.getElementById('previewSection');
    const previewImage = document.getElementById('previewImage');

    if (!imageInput || !uploadArea) return;

    // File input change event
    imageInput.addEventListener('change', handleImageSelect);

    // Drag and drop events
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', () => imageInput.click());
}

function handleImageSelect(e) {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        displayImagePreview(file);
    } else {
        showNotification('Please select a valid image file.', 'error');
    }
}

function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.6)';
    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
}

function handleDragLeave(e) {
    e.preventDefault();
    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
    e.currentTarget.style.background = 'transparent';
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
    e.currentTarget.style.background = 'transparent';
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
        displayImagePreview(files[0]);
    } else {
        showNotification('Please drop a valid image file.', 'error');
    }
}

function displayImagePreview(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const previewImage = document.getElementById('previewImage');
        const previewSection = document.getElementById('previewSection');
        const uploadArea = document.getElementById('uploadArea');
        
        if (previewImage && previewSection && uploadArea) {
            previewImage.src = e.target.result;
            previewSection.style.display = 'block';
            uploadArea.style.display = 'none';
            uploadedImage = file;
        }
    };
    reader.readAsDataURL(file);
}

function removeImage() {
    const previewSection = document.getElementById('previewSection');
    const uploadArea = document.getElementById('uploadArea');
    const imageInput = document.getElementById('imageInput');
    
    if (previewSection && uploadArea && imageInput) {
        previewSection.style.display = 'none';
        uploadArea.style.display = 'block';
        imageInput.value = '';
        uploadedImage = null;
    }
}

// Camera Functions
function openCamera() {
    const cameraModal = document.getElementById('cameraModal');
    if (cameraModal) {
        cameraModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        initializeCamera();
    }
}

function closeCameraModal() {
    const cameraModal = document.getElementById('cameraModal');
    const video = document.getElementById('video');
    
    if (cameraModal) {
        cameraModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    if (video && video.srcObject) {
        const stream = video.srcObject;
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
        video.srcObject = null;
    }
}

async function initializeCamera() {
    const video = document.getElementById('video');
    
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: 640, 
                height: 480,
                facingMode: 'environment' // Use back camera if available
            } 
        });
        
        if (video) {
            video.srcObject = stream;
        }
    } catch (error) {
        console.error('Error accessing camera:', error);
        showNotification('Unable to access camera. Please check permissions.', 'error');
        closeCameraModal();
    }
}

function captureImage() {
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    
    if (video && canvas) {
        const context = canvas.getContext('2d');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        canvas.toBlob(blob => {
            const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
            displayImagePreview(file);
            closeCameraModal();
        }, 'image/jpeg', 0.9);
    }
}

// Analyze Image Function
async function analyzeImage() {
    if (!uploadedImage) {
        showNotification('Please select an image first.', 'error');
        return;
    }

    const resultsSection = document.getElementById('resultsSection');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const results = document.getElementById('results');

    if (resultsSection && loadingSpinner && results) {
        resultsSection.style.display = 'block';
        loadingSpinner.style.display = 'block';
        results.style.display = 'none';

        try {
            // Simulate model prediction (replace with actual model call)
            const prediction = await simulateModelPrediction(uploadedImage);
            displayResults(prediction);
        } catch (error) {
            console.error('Error analyzing image:', error);
            showNotification('Error analyzing image. Please try again.', 'error');
            resultsSection.style.display = 'none';
        }
    }
}

// Simulate model prediction (replace with actual model integration)
async function simulateModelPrediction(imageFile) {
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Mock prediction results
    const predictions = [
        { type: 'Glioma', confidence: 0.952, description: 'Glioma detected with high confidence. This type of tumor originates from glial cells in the brain. Please consult with a medical professional for further evaluation and treatment options.' },
        { type: 'Meningioma', confidence: 0.887, description: 'Meningioma detected. This tumor develops from the meninges surrounding the brain and spinal cord. Generally slow-growing and often benign. Medical consultation recommended.' },
        { type: 'Pituitary Adenoma', confidence: 0.934, description: 'Pituitary adenoma detected. This tumor affects the pituitary gland and can impact hormone production. Immediate medical attention recommended.' },
        { type: 'No Tumor', confidence: 0.976, description: 'No tumor detected. The brain tissue appears normal. However, this analysis is for educational purposes only and should not replace professional medical diagnosis.' }
    ];
    
    // Return random prediction for demo
    return predictions[Math.floor(Math.random() * predictions.length)];
}

function displayResults(prediction) {
    const loadingSpinner = document.getElementById('loadingSpinner');
    const results = document.getElementById('results');
    const resultType = document.getElementById('resultType');
    const confidence = document.getElementById('confidence');
    const resultDescription = document.getElementById('resultDescription');

    if (loadingSpinner && results && resultType && confidence && resultDescription) {
        loadingSpinner.style.display = 'none';
        results.style.display = 'block';
        
        resultType.textContent = prediction.type;
        confidence.textContent = `${(prediction.confidence * 100).toFixed(1)}%`;
        resultDescription.textContent = prediction.description;

        // Update confidence color based on value
        if (prediction.confidence > 0.9) {
            confidence.style.color = '#27ae60';
            confidence.style.background = '#d5f4e6';
        } else if (prediction.confidence > 0.7) {
            confidence.style.color = '#f39c12';
            confidence.style.background = '#fef9e7';
        } else {
            confidence.style.color = '#e74c3c';
            confidence.style.background = '#fadbd8';
        }

        // Scroll to results
        results.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function resetScanner() {
    removeImage();
    const resultsSection = document.getElementById('resultsSection');
    if (resultsSection) {
        resultsSection.style.display = 'none';
    }
}

function downloadReport() {
    const resultType = document.getElementById('resultType').textContent;
    const confidence = document.getElementById('confidence').textContent;
    const resultDescription = document.getElementById('resultDescription').textContent;
    
    const reportContent = `
NeuroScan Brain Tumor Analysis Report
=====================================

Date: ${new Date().toLocaleDateString()}
Time: ${new Date().toLocaleTimeString()}

Analysis Results:
-----------------
Detected Type: ${resultType}
Confidence Level: ${confidence}

Description:
${resultDescription}

Medical Disclaimer:
This tool is for educational and research purposes only. Results should not be used as a substitute for professional medical diagnosis. Always consult with qualified healthcare professionals.

Generated by NeuroScan AI System
    `.trim();

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NeuroScan_Report_${new Date().getTime()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('Report downloaded successfully!', 'success');
}

// Form Setup
function setupForms() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const contactForm = document.getElementById('contactForm');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }
}

// Handle Login
async function handleLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');
    const rememberMe = formData.get('rememberMe');

    // Validate inputs
    if (!email || !password) {
        showNotification('Please fill in all fields.', 'error');
        return;
    }

    try {
        // Simulate login process
        await simulateLogin(email, password);
        
        // Store user session
        const userData = { email, loginTime: new Date().toISOString() };
        if (rememberMe) {
            localStorage.setItem('neuroScanUser', JSON.stringify(userData));
        } else {
            sessionStorage.setItem('neuroScanUser', JSON.stringify(userData));
        }

        currentUser = userData;
        updateUIForLoggedInUser();
        closeModal('loginModal');
        showNotification('Login successful! Welcome to NeuroScan.', 'success');
    } catch (error) {
        showNotification('Invalid credentials. Please try again.', 'error');
    }
}

// Handle Register
async function handleRegister(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get('name');
    const email = formData.get('email');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    const profession = formData.get('profession');
    const agreeTerms = formData.get('agreeTerms');

    // Validate inputs
    if (!name || !email || !password || !confirmPassword || !profession) {
        showNotification('Please fill in all fields.', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showNotification('Passwords do not match.', 'error');
        return;
    }

    if (!agreeTerms) {
        showNotification('Please agree to the terms and conditions.', 'error');
        return;
    }

    if (password.length < 6) {
        showNotification('Password must be at least 6 characters long.', 'error');
        return;
    }

    try {
        // Simulate registration process
        await simulateRegistration(name, email, password, profession);
        
        closeModal('registerModal');
        showNotification('Registration successful! Please log in to continue.', 'success');
        
        // Open login modal
        setTimeout(() => openModal('loginModal'), 1000);
    } catch (error) {
        showNotification('Registration failed. Please try again.', 'error');
    }
}

// Handle Contact Form
async function handleContactForm(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get('name');
    const email = formData.get('email');
    const subject = formData.get('subject');
    const message = formData.get('message');

    // Validate inputs
    if (!name || !email || !subject || !message) {
        showNotification('Please fill in all fields.', 'error');
        return;
    }

    try {
        // Simulate sending message
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        e.target.reset();
        showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
    } catch (error) {
        showNotification('Failed to send message. Please try again.', 'error');
    }
}

// Simulate login
async function simulateLogin(email, password) {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock validation - in real app, this would be server-side
    const validUsers = [
        { email: 'demo@neuroscan.com', password: 'demo123' },
        { email: 'test@example.com', password: 'test123' }
    ];
    
    const user = validUsers.find(u => u.email === email && u.password === password);
    if (!user) {
        throw new Error('Invalid credentials');
    }
    
    return user;
}

// Simulate registration
async function simulateRegistration(name, email, password, profession) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // In real app, this would save to database
    console.log('Registering user:', { name, email, profession });
    
    return { success: true };
}

// Check user session
function checkUserSession() {
    const userData = localStorage.getItem('neuroScanUser') || sessionStorage.getItem('neuroScanUser');
    if (userData) {
        currentUser = JSON.parse(userData);
        updateUIForLoggedInUser();
    }
}

// Update UI for logged in user
function updateUIForLoggedInUser() {
    const loginBtn = document.querySelector('.login-btn');
    const registerBtn = document.querySelector('.register-btn');
    
    if (loginBtn && registerBtn && currentUser) {
        loginBtn.innerHTML = '<i class="fas fa-user"></i> Dashboard';
        loginBtn.onclick = () => showNotification('Dashboard feature coming soon!', 'info');
        
        registerBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
        registerBtn.onclick = logout;
    }
}

// Logout function
function logout() {
    localStorage.removeItem('neuroScanUser');
    sessionStorage.removeItem('neuroScanUser');
    currentUser = null;
    
    const loginBtn = document.querySelector('.login-btn');
    const registerBtn = document.querySelector('.register-btn');
    
    if (loginBtn && registerBtn) {
        loginBtn.innerHTML = 'Login';
        loginBtn.onclick = () => openModal('loginModal');
        
        registerBtn.innerHTML = 'Register';
        registerBtn.onclick = () => openModal('registerModal');
    }
    
    showNotification('Logged out successfully.', 'success');
}

// Notification system
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 1rem;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        z-index: 3000;
        max-width: 400px;
        animation: slideInRight 0.3s ease;
        font-family: 'Poppins', sans-serif;
    `;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
    }
}

function getNotificationColor(type) {
    switch (type) {
        case 'success': return '#27ae60';
        case 'error': return '#e74c3c';
        case 'warning': return '#f39c12';
        default: return '#2c5aa0';
    }
}

// Add notification animations to CSS
const notificationStyles = `
@keyframes slideInRight {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}

@keyframes slideOutRight {
    from {
        transform: translateX(0);
        opacity: 1;
    }
    to {
        transform: translateX(100%);
        opacity: 0;
    }
}

.notification-content {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.notification-close {
    background: none;
    border: none;
    color: white;
    cursor: pointer;
    margin-left: auto;
    padding: 0.25rem;
    border-radius: 4px;
    opacity: 0.7;
    transition: opacity 0.3s ease;
}

.notification-close:hover {
    opacity: 1;
}
`;

// Add styles to head
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// Utility functions
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function sanitizeInput(input) {
    return input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
}

// Demo mode toggle (for presentation)
function enableDemoMode() {
    console.log('Demo mode enabled - using mock predictions');
    showNotification('Demo mode enabled! The system will show sample predictions.', 'info');
}

// Initialize demo mode on load for presentation
enableDemoMode();
