// Checklist/My Bookings page functionality
document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (!currentUser) {
    alert('Please log in to view your bookings.');
    window.location.href = 'login.html';
    return;
  }

  // Update user info in navbar
  document.getElementById('auth-actions').innerHTML = `
    <span class="welcome-user">Welcome, ${currentUser.fullname}!</span>
    <button class="signin-btn" onclick="logout()">Logout</button>
  `;

  // Check for payment success message
  checkForPaymentSuccess();

  // Load and display bookings
  loadBookings();
});

function checkForPaymentSuccess() {
  // Check URL parameters for success message
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('payment') === 'success') {
    // Remove the parameter from URL
    const newUrl = window.location.pathname;
    window.history.replaceState({}, document.title, newUrl);

    // Show success message
    setTimeout(() => {
      alert('🎉 Payment successful! Your booking has been confirmed.');
    }, 500);
  }
}

function logout() {
  localStorage.removeItem('currentUser');
  localStorage.removeItem('pendingBooking');
  window.location.href = 'index.html';
}

function loadBookings() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  const allBookings = JSON.parse(localStorage.getItem('bookings')) || [];
  const pendingBooking = JSON.parse(localStorage.getItem('pendingBooking'));

  // Filter bookings for current user
  const userBookings = allBookings.filter(booking => booking.userId === currentUser.id);

  // Separate bookings by status
  const pendingBookings = [];
  const confirmedBookings = [];
  const completedBookings = [];

  // Add pending booking if exists
  if (pendingBooking) {
    pendingBookings.push({
      ...pendingBooking,
      status: 'pending',
      bookingId: 'pending-' + Date.now()
    });
  }

  // Categorize existing bookings
  userBookings.forEach(booking => {
    if (booking.status === 'confirmed') {
      confirmedBookings.push(booking);
    } else if (booking.status === 'completed') {
      completedBookings.push(booking);
    }
  });

  // Display bookings in each section
  displayBookings('pending-bookings', pendingBookings, 'pending');
  displayBookings('confirmed-bookings', confirmedBookings, 'confirmed');
  displayBookings('booking-history', completedBookings, 'completed');
}

function displayBookings(containerId, bookings, status) {
  const container = document.getElementById(containerId);

  if (bookings.length === 0) {
    // Container already has the "no bookings" message
    return;
  }

  // Clear existing content
  container.innerHTML = '';

  bookings.forEach(booking => {
    const bookingCard = createBookingCard(booking, status);
    container.appendChild(bookingCard);
  });
}

function createBookingCard(booking, status) {
  const card = document.createElement('div');
  card.className = `booking-card ${status}`;

  // Calculate total price
  const pickupDate = new Date(booking.pickupDate);
  const returnDate = new Date(booking.returnDate);
  const days = Math.ceil((returnDate - pickupDate) / (1000 * 60 * 60 * 24));
  const dailyRate = parseFloat(booking.price ? booking.price.replace('$', '') : 0);
  const totalPrice = booking.totalAmount || (dailyRate * days).toFixed(2);

  // Format booking date
  const bookingDate = booking.paymentDate ? new Date(booking.paymentDate).toLocaleDateString() : 'N/A';

  card.innerHTML = `
    <img src="${booking.imageSrc || 'images/logo/justcarlogo.png'}" alt="${booking.vehicleName}" class="booking-image">
    <div class="booking-details">
      <h3>${booking.vehicleName}</h3>
      <div class="booking-meta">
        <span>📅 ${pickupDate.toLocaleDateString()} - ${returnDate.toLocaleDateString()}</span>
        <span>📍 ${booking.pickupLocation} → ${booking.returnLocation}</span>
        <span>⏱️ ${days} day${days > 1 ? 's' : ''}</span>
        ${status === 'confirmed' ? `<span>💳 Payment: ${booking.paystackReference || 'N/A'}</span>` : ''}
        ${status === 'confirmed' ? `<span>📝 Booked: ${bookingDate}</span>` : ''}
      </div>
      <div class="booking-price">$${totalPrice}</div>
    </div>
    <div class="booking-actions">
      <span class="booking-status ${status}">${status.charAt(0).toUpperCase() + status.slice(1)}</span>
      ${getBookingActions(booking, status)}
    </div>
  `;

  return card;
}

function getBookingActions(booking, status) {
  switch (status) {
    case 'pending':
      return `
        <a href="checkout.html" class="btn-small btn-primary">Complete Payment</a>
        <button onclick="cancelBooking('${booking.bookingId}')" class="btn-small btn-danger">Cancel</button>
      `;
    case 'confirmed':
      return `
        <button onclick="viewBookingDetails('${booking.bookingId}')" class="btn-small btn-secondary">View Details</button>
        <button onclick="contactSupport('${booking.bookingId}')" class="btn-small btn-secondary">Support</button>
      `;
    case 'completed':
      return `
        <button onclick="viewBookingDetails('${booking.bookingId}')" class="btn-small btn-secondary">View Details</button>
        <button onclick="leaveReview('${booking.bookingId}')" class="btn-small btn-primary">Leave Review</button>
      `;
    default:
      return '';
  }
}

function cancelBooking(bookingId) {
  if (confirm('Are you sure you want to cancel this booking?')) {
    if (bookingId.startsWith('pending-')) {
      // Remove pending booking
      localStorage.removeItem('pendingBooking');
    } else {
      // Remove from confirmed bookings
      const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
      const updatedBookings = bookings.filter(booking => booking.bookingId !== bookingId);
      localStorage.setItem('bookings', JSON.stringify(updatedBookings));
    }

    // Reload the page to refresh the display
    location.reload();
  }
}

function viewBookingDetails(bookingId) {
  // Find the booking
  let booking = null;

  // Check pending booking first
  const pendingBooking = JSON.parse(localStorage.getItem('pendingBooking'));
  if (pendingBooking && `pending-${pendingBooking.timestamp || Date.now()}` === bookingId) {
    booking = {
      ...pendingBooking,
      bookingId: bookingId,
      status: 'pending'
    };
  } else {
    // Check confirmed bookings
    const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    booking = bookings.find(b => b.bookingId === bookingId);
  }

  if (booking) {
    const pickupDate = new Date(booking.pickupDate).toLocaleDateString();
    const returnDate = new Date(booking.returnDate).toLocaleDateString();
    const bookingDate = booking.paymentDate ? new Date(booking.paymentDate).toLocaleDateString() : 'N/A';

    let details = `
Booking Details:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Vehicle: ${booking.vehicleName}
Booking ID: ${booking.bookingId}
Status: ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}

📅 Rental Period:
   From: ${pickupDate}
   To: ${returnDate}

📍 Locations:
   Pickup: ${booking.pickupLocation}
   Return: ${booking.returnLocation}

💰 Pricing:
   Daily Rate: ${booking.price || 'N/A'}
   Total Amount: $${booking.totalAmount || 'N/A'}

👤 Customer Information:
   Name: ${booking.fullName || booking.userName}
   Email: ${booking.userEmail}
   Phone: ${booking.phoneNumber || 'N/A'}
   Ghana Card: ${booking.ghanaCardNumber || 'N/A'}
   Date of Birth: ${booking.dateOfBirth || 'N/A'}
`;

    if (booking.status === 'confirmed') {
      details += `
💳 Payment Information:
   Payment Method: ${booking.paymentMethod.charAt(0).toUpperCase() + booking.paymentMethod.slice(1).replace('-', ' ')}
   Reference: ${booking.paystackReference}
   Payment Date: ${bookingDate}
`;

      // Add payment method specific details
      if (booking.paymentMethod === 'mobile-money') {
        details += `   Mobile Network: ${booking.mobileNetwork || 'N/A'}
   Mobile Number: ${booking.mobileNumber || 'N/A'}
`;
      } else if (booking.paymentMethod === 'bank-transfer') {
        details += `   Transaction ID: ${booking.transactionId || 'N/A'}
`;
      }
    }

    if (booking.additionalNotes) {
      details += `
📝 Additional Notes:
   ${booking.additionalNotes}
`;
    }

    alert(details);
  } else {
    alert('Booking details not found.');
  }
}

function contactSupport(bookingId) {
  const subject = encodeURIComponent(`Support Request - Booking ${bookingId}`);
  const body = encodeURIComponent(`Please provide details about your booking issue:\n\nBooking ID: ${bookingId}\n\nIssue Description:`);
  window.location.href = `mailto:support@driveeasy.com?subject=${subject}&body=${body}`;
}

function leaveReview(bookingId) {
  const review = prompt('Please share your experience with this rental (1-5 stars and comments):');
  if (review) {
    // In a real app, this would be sent to a server
    alert('Thank you for your review! It has been submitted.');
  }
}