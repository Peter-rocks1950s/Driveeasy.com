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