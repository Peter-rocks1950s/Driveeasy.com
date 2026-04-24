const step1 = document.getElementById('step1');
        const step2 = document.getElementById('step2');
        const nextBtn = document.getElementById('nextBtn');
        const backBtn = document.getElementById('backBtn');
        const createAccountForm = document.getElementById('createAccountForm');
        const passwordForm = document.getElementById('passwordForm');

        nextBtn.addEventListener('click', () => {
            // Basic validation
            const fullname = document.getElementById('fullname').value.trim();
            const email = document.getElementById('email').value.trim();
            const username = document.getElementById('username').value.trim();
            
            if (!fullname || !email || !username) {
                alert('Please fill in all fields.');
                return;
            }
            
            // Flip animation
            step1.classList.add('flipping');
            setTimeout(() => {
                step1.classList.remove('active');
                step2.classList.add('active');
                step1.classList.remove('flipping');
            }, 300);
        });

        backBtn.addEventListener('click', () => {
            // Flip animation back
            step2.classList.add('flipping');
            setTimeout(() => {
                step2.classList.remove('active');
                step1.classList.add('active');
                step2.classList.remove('flipping');
            }, 300);
        });

        passwordForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password').value;
            
            if (password !== confirmPassword) {
                alert('Passwords do not match.');
                return;
            }
            
            // Password validation
            if (password.length < 8) {
                alert('Password must be at least 8 characters long.');
                return;
            }
            
            if (!/[A-Z]/.test(password)) {
                alert('Password must contain at least one uppercase letter.');
                return;
            }
            
            if (!/\d/.test(password)) {
                alert('Password must contain at least one number.');
                return;
            }
            
            // Get form data
            const fullname = document.getElementById('fullname').value.trim();
            const email = document.getElementById('email').value.trim();
            const username = document.getElementById('username').value.trim();
            
            // Store user data
            const user = {
                fullname: fullname,
                email: email,
                username: username,
                password: password
            };
            
            // Get existing users or create empty array
            let users = JSON.parse(localStorage.getItem('users')) || [];
            
            // Check if user already exists
            const existingUser = users.find(u => u.email === email || u.username === username);
            if (existingUser) {
                alert('An account with this email or username already exists.');
                return;
            }
            
            // Add new user
            users.push(user);
            localStorage.setItem('users', JSON.stringify(users));
            
            // Set current user as logged in
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            // Show success message and redirect
            alert('Account created successfully!');
            
            // Check if there's a pending booking
            const pendingBooking = JSON.parse(localStorage.getItem('pendingBooking'));
            if (pendingBooking) {
                // Redirect to checkout if there's a pending booking
                window.location.href = 'checkout.html';
            } else {
                // Redirect to index page
                window.location.href = 'index.html';
            }
        });