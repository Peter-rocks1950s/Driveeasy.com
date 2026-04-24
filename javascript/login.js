     const loginForm = document.getElementById('loginForm');
        const forgotPasswordLink = document.getElementById('forgotPasswordLink');
        const forgotPasswordSection = document.getElementById('forgotPasswordSection');
        const resetPasswordButton = document.getElementById('resetPasswordButton');
        const resetMessage = document.getElementById('resetMessage');

        forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            forgotPasswordSection.style.display = forgotPasswordSection.style.display === 'none' ? 'block' : 'none';
        });

        resetPasswordButton.addEventListener('click', () => {
            const resetEmail = document.getElementById('resetEmail').value.trim();
            if (!resetEmail) {
                resetMessage.style.display = 'block';
                resetMessage.textContent = 'Please enter your email address.';
                return;
            }

            const users = JSON.parse(localStorage.getItem('users')) || [];
            const userExists = users.some(u => u.email === resetEmail);

            if (userExists) {
                resetMessage.style.display = 'block';
                resetMessage.textContent = 'If the email is registered, password reset instructions have been sent.';
            } else {
                resetMessage.style.display = 'block';
                resetMessage.textContent = 'If the email is registered, password reset instructions have been sent.';
            }
        });

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            
            // Get stored users
            const users = JSON.parse(localStorage.getItem('users')) || [];
            
            // Find user with matching email and password
            const user = users.find(u => u.email === email && u.password === password);
            
            if (user) {
                // Set current user as logged in
                localStorage.setItem('currentUser', JSON.stringify(user));
                
                // Check if there's a pending booking
                const pendingBooking = JSON.parse(localStorage.getItem('pendingBooking'));
                if (pendingBooking) {
                    // Redirect to checkout if there's a pending booking
                    window.location.href = 'checkout.html';
                } else {
                    // Redirect to index page
                    window.location.href = 'index.html';
                }
            } else {
                alert('Invalid email or password. Please try again.');
            }
        });