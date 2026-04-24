// Checks if user is logged in and update UI accordingly
document.addEventListener('DOMContentLoaded', function() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  const authActions = document.getElementById('auth-actions');
  
  if (currentUser) {
    // User is logged in - show username and logout button
    authActions.innerHTML = `
      <span class="welcome-user">Welcome, ${currentUser.fullname}!</span>
      <button class="signin-btn" onclick="logout()">Logout</button>
    `;
  }
});

function logout() {
  localStorage.removeItem('currentUser');
  location.reload(); // Refresh page to show login buttons
}

// Vehicle Modal Functions
function openVehicleModal(name, category, specs, description, price, imageSrc) {
  // Populate modal with vehicle data
  document.getElementById('modal-vehicle-name').textContent = name;
  document.getElementById('modal-vehicle-category').textContent = category;
  document.getElementById('modal-vehicle-description').textContent = description;
  document.getElementById('modal-vehicle-price').textContent = price;
  document.getElementById('modal-vehicle-image').src = imageSrc;
  
  // Parse specs and create meta pills
  const metaContainer = document.getElementById('modal-vehicle-meta');
  metaContainer.innerHTML = '';
  const specArray = specs.split(', ');
  specArray.forEach(spec => {
    const pill = document.createElement('span');
    pill.className = 'meta-pill';
    pill.textContent = spec;
    metaContainer.appendChild(pill);
  });
  
  // Show modal
  document.getElementById('vehicle-modal').style.display = 'block';
  document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function closeVehicleModal() {
  document.getElementById('vehicle-modal').style.display = 'none';
  document.body.style.overflow = 'auto'; // Restore scrolling
}

// Close modal when clicking outside
window.onclick = function(event) {
  const vehicleModal = document.getElementById('vehicle-modal');
  const loginPromptModal = document.getElementById('login-prompt-modal');
  
  if (event.target === vehicleModal) {
    closeVehicleModal();
  }
  
  if (event.target === loginPromptModal) {
    closeLoginPromptModal();
  }
}

// Handle booking form submission
document.getElementById('booking-form').addEventListener('submit', function(e) {
  e.preventDefault();
  
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (!currentUser) {
    // Store booking data temporarily
    const bookingData = {
      vehicleName: document.getElementById('modal-vehicle-name').textContent,
      pickupDate: document.getElementById('pickup-date').value,
      returnDate: document.getElementById('return-date').value,
      pickupLocation: document.getElementById('pickup-location').value,
      returnLocation: document.getElementById('return-location').value,
      additionalNotes: document.getElementById('additional-notes').value,
      price: document.getElementById('modal-vehicle-price').textContent,
      imageSrc: document.getElementById('modal-vehicle-image').src
    };
    localStorage.setItem('pendingBooking', JSON.stringify(bookingData));
    
    // Show login prompt modal
    showLoginPromptModal();
    return;
  }
  
  // User is logged in, proceed with booking
  processBooking();
});

function processBooking() {
  // Store booking data temporarily (same as when not logged in)
  const bookingData = {
    vehicleName: document.getElementById('modal-vehicle-name').textContent,
    pickupDate: document.getElementById('pickup-date').value,
    returnDate: document.getElementById('return-date').value,
    pickupLocation: document.getElementById('pickup-location').value,
    returnLocation: document.getElementById('return-location').value,
    additionalNotes: document.getElementById('additional-notes').value,
    price: document.getElementById('modal-vehicle-price').textContent,
    imageSrc: document.getElementById('modal-vehicle-image').src
  };
  localStorage.setItem('pendingBooking', JSON.stringify(bookingData));
  
  alert('Redirecting to checkout...');
  closeVehicleModal();
  
  // Reset form
  document.getElementById('booking-form').reset();
  
  // Redirect to checkout
  window.location.href = 'checkout.html';
}

function showLoginPromptModal() {
  document.getElementById('login-prompt-modal').style.display = 'block';
  document.body.style.overflow = 'hidden';
}

function closeLoginPromptModal() {
  document.getElementById('login-prompt-modal').style.display = 'none';
  document.body.style.overflow = 'auto';
}

function redirectToLogin() {
  window.location.href = 'login.html';
}

function redirectToCreateAccount() {
  window.location.href = 'createaccount.html';
}
