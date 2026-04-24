// Terms and Rental Agreement page functionality
document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (currentUser) {
    // Update user info in navbar
    document.getElementById('auth-actions').innerHTML = `
      <span class="welcome-user">Welcome, ${currentUser.fullname}!</span>
      <button class="signin-btn" onclick="logout()">Logout</button>
    `;
  }
});

function logout() {
  localStorage.removeItem('currentUser');
  localStorage.removeItem('pendingBooking');
  window.location.href = 'index.html';
}