// Checkout page functionality
document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (!currentUser) {
    alert('Please log in to access checkout.');
    window.location.href = 'login.html';
    return;
  }

  // Update user info in navbar
  document.getElementById('auth-actions').innerHTML = `
    <span class="welcome-user">Welcome, ${currentUser.fullname}!</span>
    <button class="signin-btn" onclick="logout()">Logout</button>
  `;

  // Load booking data
  loadBookingData();

  // Setup payment method switching
  setupPaymentMethods();

  // Setup form validation
  setupFormValidation();
});

function logout() {
  localStorage.removeItem('currentUser');
  localStorage.removeItem('pendingBooking');
  window.location.href = 'index.html';
}

function loadBookingData() {
  const pendingBooking = JSON.parse(localStorage.getItem('pendingBooking'));
  if (!pendingBooking) {
    alert('No booking data found. Redirecting to vehicles page.');
    window.location.href = 'vehicle.html';
    return;
  }

  // Populate booking summary
  document.getElementById('summary-vehicle-image').src = pendingBooking.imageSrc;
  document.getElementById('summary-vehicle-name').textContent = pendingBooking.vehicleName;

  // Calculate dates and pricing
  const pickupDate = new Date(pendingBooking.pickupDate);
  const returnDate = new Date(pendingBooking.returnDate);
  const timeDiff = returnDate.getTime() - pickupDate.getTime();
  const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

  const dailyRate = parseFloat(pendingBooking.price.replace('$', ''));
  const totalPrice = dailyRate * daysDiff;

  document.getElementById('summary-pickup-date').textContent = `Pickup: ${pickupDate.toLocaleDateString()}`;
  document.getElementById('summary-return-date').textContent = `Return: ${returnDate.toLocaleDateString()}`;
  document.getElementById('summary-location').textContent = `Location: ${pendingBooking.pickupLocation}`;
  document.getElementById('summary-daily-rate').textContent = `Daily Rate: $${dailyRate}`;
  document.getElementById('summary-total-days').textContent = `Duration: ${daysDiff} day${daysDiff > 1 ? 's' : ''}`;
  document.getElementById('summary-total-price').textContent = `Total: $${totalPrice.toFixed(2)}`;

  // Pre-fill user information
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  document.getElementById('full-name').value = currentUser.fullname;
  document.getElementById('phone-number').value = currentUser.phone || '';

  // Update bank transfer amount display
  const totalAmount = calculateTotal();
  document.getElementById('bank-transfer-amount').textContent = `GHS ${totalAmount}`;
}

function setupPaymentMethods() {
  const paymentOptions = document.querySelectorAll('input[name="payment-method"]');

  paymentOptions.forEach(option => {
    option.addEventListener('change', function() {
      // Hide all payment fields
      document.getElementById('card-payment-fields').classList.add('hidden');
      document.getElementById('mobile-money-fields').classList.add('hidden');
      document.getElementById('bank-transfer-fields').classList.add('hidden');

      // Show selected payment fields
      const selectedMethod = this.value;
      if (selectedMethod === 'card') {
        document.getElementById('card-payment-fields').classList.remove('hidden');
      } else if (selectedMethod === 'mobile-money') {
        document.getElementById('mobile-money-fields').classList.remove('hidden');
      } else if (selectedMethod === 'bank-transfer') {
        document.getElementById('bank-transfer-fields').classList.remove('hidden');
      }
    });
  });
}

function setupFormValidation() {
  // Ghana Card validation
  document.getElementById('ghana-card-number').addEventListener('input', function() {
    this.value = this.value.toUpperCase();
    // Basic Ghana Card format validation (GHA-XXXXXXXXX-X)
    const ghanaCardRegex = /^GHA-\d{9}-\d$/;
    this.setCustomValidity(ghanaCardRegex.test(this.value) ? '' : 'Please enter a valid Ghana Card number (GHA-XXXXXXXXXXX-X)');
  });

  // Card number validation
  document.getElementById('card-number').addEventListener('input', function() {
    this.value = this.value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
    this.setCustomValidity(this.value.replace(/\s/g, '').length >= 13 ? '' : 'Please enter a valid card number');
  });

  // Expiry date validation
  document.getElementById('expiry-date').addEventListener('input', function() {
    this.value = this.value.replace(/\D/g, '').replace(/(\d{2})(\d{1,2})/, '$1/$2');
    const match = this.value.match(/^(\d{2})\/(\d{2})$/);
    if (match) {
      const month = parseInt(match[1]);
      const year = parseInt('20' + match[2]);
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1;

      if (month < 1 || month > 12) {
        this.setCustomValidity('Invalid month');
      } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
        this.setCustomValidity('Card has expired');
      } else {
        this.setCustomValidity('');
      }
    } else {
      this.setCustomValidity('Please enter MM/YY format');
    }
  });

  // CVV validation
  document.getElementById('cvv').addEventListener('input', function() {
    this.value = this.value.replace(/\D/g, '');
    this.setCustomValidity(this.value.length >= 3 ? '' : 'CVV must be at least 3 digits');
  });

  // Remove required attribute from fields not in use
  updateFieldRequirements();

  // Update field requirements when payment method changes
  document.querySelectorAll('input[name="payment-method"]').forEach(option => {
    option.addEventListener('change', updateFieldRequirements);
  });
}

function updateFieldRequirements() {
  const selectedMethod = document.querySelector('input[name="payment-method"]:checked').value;

  // Remove required from all payment fields
  document.getElementById('card-number').removeAttribute('required');
  document.getElementById('card-name').removeAttribute('required');
  document.getElementById('expiry-date').removeAttribute('required');
  document.getElementById('cvv').removeAttribute('required');
  document.getElementById('mobile-network').removeAttribute('required');
  document.getElementById('mobile-number').removeAttribute('required');
  document.getElementById('transaction-id').removeAttribute('required');

  // Add required only to visible payment method fields
  if (selectedMethod === 'card') {
    document.getElementById('card-number').setAttribute('required', '');
    document.getElementById('card-name').setAttribute('required', '');
    document.getElementById('expiry-date').setAttribute('required', '');
    document.getElementById('cvv').setAttribute('required', '');
  } else if (selectedMethod === 'mobile-money') {
    document.getElementById('mobile-network').setAttribute('required', '');
    document.getElementById('mobile-number').setAttribute('required', '');
  } else if (selectedMethod === 'bank-transfer') {
    document.getElementById('transaction-id').setAttribute('required', '');
  }
}

function validateForm() {
  const selectedMethod = document.querySelector('input[name="payment-method"]:checked').value;
  let isValid = true;
  let firstInvalidField = null;

  // Always validate required fields
  const ghanaCard = document.getElementById('ghana-card-number');
  const fullName = document.getElementById('full-name');
  const dateOfBirth = document.getElementById('date-of-birth');
  const phoneNumber = document.getElementById('phone-number');
  const termsAgreement = document.getElementById('terms-agreement');
  const insuranceAgreement = document.getElementById('insurance-agreement');

  // Check Ghana Card
  if (!ghanaCard.value.trim()) {
    showError(ghanaCard, 'Ghana Card number is required');
    if (!firstInvalidField) firstInvalidField = ghanaCard;
    isValid = false;
  } else {
    const ghanaCardRegex = /^GHA-\d{9}-\d$/;
    if (!ghanaCardRegex.test(ghanaCard.value)) {
      showError(ghanaCard, 'Please enter a valid Ghana Card number (GHA-XXXXXXXXX-X)');
      if (!firstInvalidField) firstInvalidField = ghanaCard;
      isValid = false;
    } else {
      clearError(ghanaCard);
    }
  }

  // Check Full Name
  if (!fullName.value.trim()) {
    showError(fullName, 'Full name is required');
    if (!firstInvalidField) firstInvalidField = fullName;
    isValid = false;
  } else {
    clearError(fullName);
  }

  // Check Date of Birth
  if (!dateOfBirth.value) {
    showError(dateOfBirth, 'Date of birth is required');
    if (!firstInvalidField) firstInvalidField = dateOfBirth;
    isValid = false;
  } else {
    clearError(dateOfBirth);
  }

  // Check Phone Number
  if (!phoneNumber.value.trim()) {
    showError(phoneNumber, 'Phone number is required');
    if (!firstInvalidField) firstInvalidField = phoneNumber;
    isValid = false;
  } else {
    clearError(phoneNumber);
  }

  // Check Terms Agreement
  if (!termsAgreement.checked) {
    showError(termsAgreement, 'You must agree to the terms and conditions');
    if (!firstInvalidField) firstInvalidField = termsAgreement;
    isValid = false;
  } else {
    clearError(termsAgreement);
  }

  // Check Insurance Agreement
  if (!insuranceAgreement.checked) {
    showError(insuranceAgreement, 'You must agree to the insurance terms');
    if (!firstInvalidField) firstInvalidField = insuranceAgreement;
    isValid = false;
  } else {
    clearError(insuranceAgreement);
  }

  // Validate payment method specific fields
  if (selectedMethod === 'card') {
    const cardNumber = document.getElementById('card-number');
    const cardName = document.getElementById('card-name');
    const expiryDate = document.getElementById('expiry-date');
    const cvv = document.getElementById('cvv');

    // Card Number
    if (!cardNumber.value.trim()) {
      showError(cardNumber, 'Card number is required');
      if (!firstInvalidField) firstInvalidField = cardNumber;
      isValid = false;
    } else if (cardNumber.value.replace(/\s/g, '').length < 13) {
      showError(cardNumber, 'Please enter a valid card number');
      if (!firstInvalidField) firstInvalidField = cardNumber;
      isValid = false;
    } else {
      clearError(cardNumber);
    }

    // Card Name
    if (!cardName.value.trim()) {
      showError(cardName, 'Cardholder name is required');
      if (!firstInvalidField) firstInvalidField = cardName;
      isValid = false;
    } else {
      clearError(cardName);
    }

    // Expiry Date
    if (!expiryDate.value.trim()) {
      showError(expiryDate, 'Expiry date is required');
      if (!firstInvalidField) firstInvalidField = expiryDate;
      isValid = false;
    } else {
      const match = expiryDate.value.match(/^(\d{2})\/(\d{2})$/);
      if (!match) {
        showError(expiryDate, 'Please enter MM/YY format');
        if (!firstInvalidField) firstInvalidField = expiryDate;
        isValid = false;
      } else {
        const month = parseInt(match[1]);
        const year = parseInt('20' + match[2]);
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth() + 1;

        if (month < 1 || month > 12) {
          showError(expiryDate, 'Invalid month');
          if (!firstInvalidField) firstInvalidField = expiryDate;
          isValid = false;
        } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
          showError(expiryDate, 'Card has expired');
          if (!firstInvalidField) firstInvalidField = expiryDate;
          isValid = false;
        } else {
          clearError(expiryDate);
        }
      }
    }

    // CVV
    if (!cvv.value.trim()) {
      showError(cvv, 'CVV is required');
      if (!firstInvalidField) firstInvalidField = cvv;
      isValid = false;
    } else if (cvv.value.length < 3) {
      showError(cvv, 'CVV must be at least 3 digits');
      if (!firstInvalidField) firstInvalidField = cvv;
      isValid = false;
    } else {
      clearError(cvv);
    }

  } else if (selectedMethod === 'mobile-money') {
    const mobileNetwork = document.getElementById('mobile-network');
    const mobileNumber = document.getElementById('mobile-number');

    if (!mobileNetwork.value) {
      showError(mobileNetwork, 'Please select a mobile network');
      if (!firstInvalidField) firstInvalidField = mobileNetwork;
      isValid = false;
    } else {
      clearError(mobileNetwork);
    }

    if (!mobileNumber.value.trim()) {
      showError(mobileNumber, 'Mobile number is required for mobile money payment');
      if (!firstInvalidField) firstInvalidField = mobileNumber;
      isValid = false;
    } else {
      // Basic mobile number validation for Ghana
      const mobileRegex = /^(\+233|0)[235]\d{8}$/;
      if (!mobileRegex.test(mobileNumber.value.replace(/\s/g, ''))) {
        showError(mobileNumber, 'Please enter a valid Ghana mobile number');
        if (!firstInvalidField) firstInvalidField = mobileNumber;
        isValid = false;
      } else {
        clearError(mobileNumber);
      }
    }

  } else if (selectedMethod === 'bank-transfer') {
    const transactionId = document.getElementById('transaction-id');

    if (!transactionId.value.trim()) {
      showError(transactionId, 'Transaction reference is required for bank transfer verification');
      if (!firstInvalidField) firstInvalidField = transactionId;
      isValid = false;
    } else {
      clearError(transactionId);
    }
  }

  // Focus on first invalid field
  if (firstInvalidField) {
    firstInvalidField.focus();
    firstInvalidField.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return isValid;
}

function showError(element, message) {
  element.style.borderColor = '#e74c3c';
  element.style.boxShadow = '0 0 0 2px rgba(231, 76, 60, 0.2)';

  // Remove existing error message
  const existingError = element.parentNode.querySelector('.error-message');
  if (existingError) {
    existingError.remove();
  }

  // Add error message
  const errorDiv = document.createElement('div');
  errorDiv.className = 'error-message';
  errorDiv.style.color = '#e74c3c';
  errorDiv.style.fontSize = '12px';
  errorDiv.style.marginTop = '4px';
  errorDiv.textContent = message;
  element.parentNode.appendChild(errorDiv);
}

function clearError(element) {
  element.style.borderColor = '';
  element.style.boxShadow = '';

  const errorMessage = element.parentNode.querySelector('.error-message');
  if (errorMessage) {
    errorMessage.remove();
  }
}

// Handle payment form submission with Paystack Test Mode
document.getElementById('payment-form').addEventListener('submit', function(e) {
  e.preventDefault();

  const submitBtn = this.querySelector('.btn-primary');
  const originalText = submitBtn.textContent;

  // Custom validation instead of relying on browser validation
  if (!validateForm()) {
    return;
  }

  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  const pendingBooking = JSON.parse(localStorage.getItem('pendingBooking'));

  if (!currentUser || !pendingBooking) {
    console.error('Missing booking or user data');
    alert('Booking or user information is missing.');
    return;
  }

  const selectedMethod = document.querySelector('input[name="payment-method"]:checked').value;
  const totalAmount = calculateTotal();
  const amountInPesewas = Math.round(Number(totalAmount) * 100);

  console.log('Processing payment with method:', selectedMethod, 'amount:', amountInPesewas);
  submitBtn.textContent = 'Processing Payment...';
  submitBtn.disabled = true;

  // Handle different payment methods
  if (selectedMethod === 'card') {
    processCardPayment(currentUser, pendingBooking, totalAmount, amountInPesewas, submitBtn, originalText);
  } else if (selectedMethod === 'mobile-money') {
    processMobileMoneyPayment(currentUser, pendingBooking, totalAmount, amountInPesewas, submitBtn, originalText);
  } else if (selectedMethod === 'bank-transfer') {
    processBankTransferPayment(currentUser, pendingBooking, totalAmount, submitBtn, originalText);
  } else {
    alert('Please select a payment method.');
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
});

// Calculate total price based on booking details
// Number of days // Price per day // Total booking cost
function calculateTotal() {
  const pendingBooking = JSON.parse(localStorage.getItem('pendingBooking'));
  const pickupDate = new Date(pendingBooking.pickupDate);
  const returnDate = new Date(pendingBooking.returnDate);
  const timeDiff = returnDate.getTime() - pickupDate.getTime();
  const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
  const dailyRate = parseFloat(pendingBooking.price.replace('$', ''));
  return (dailyRate * daysDiff).toFixed(2);
}

// Process card payment
function processCardPayment(currentUser, pendingBooking, totalAmount, amountInPesewas, submitBtn, originalText) {
  console.log('Processing card payment');

  // Check if PaystackPop is loaded
  if (typeof PaystackPop === 'undefined') {
    console.error('Paystack library not loaded');
    alert('Payment library failed to load. Please refresh the page and try again.');
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
    return;
  }

  try {
    const handler = PaystackPop.setup({
      key: 'pk_test_4a46826adff583f64a153eed969b11c749d90659',
      email: currentUser.email,
      amount: amountInPesewas,
      currency: 'GHS',
      ref: 'DRIVEEASY_' + Date.now(),
      channels: ['card'], // Force card payment only

      metadata: {
        custom_fields: [
          {
            display_name: "Customer Name",
            variable_name: "customer_name",
            value: document.getElementById('full-name').value
          },
          {
            display_name: "Phone Number",
            variable_name: "phone_number",
            value: document.getElementById('phone-number').value
          },
          {
            display_name: "Vehicle",
            variable_name: "vehicle",
            value: pendingBooking.vehicleName
          }
        ]
      },

      callback: function(response) {
        saveSuccessfulBooking(currentUser, pendingBooking, totalAmount, 'card', response.reference, submitBtn, originalText);
      },

      onClose: function() {
        console.log('Card payment modal closed');
        alert('Payment cancelled.');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    });

    handler.openIframe();

  } catch (error) {
    console.error('Card payment initialization error:', error);
    alert('Error initializing card payment. Please try again.');
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

// Process mobile money payment
function processMobileMoneyPayment(currentUser, pendingBooking, totalAmount, amountInPesewas, submitBtn, originalText) {
  console.log('Processing mobile money payment');

  const mobileNetwork = document.getElementById('mobile-network').value;
  const mobileNumber = document.getElementById('mobile-number').value;

  console.log('Mobile network:', mobileNetwork, 'Mobile number:', mobileNumber);

  if (!mobileNetwork || !mobileNumber) {
    alert('Please select a network and enter your mobile number.');
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
    return;
  }

  // Check if PaystackPop is loaded
  if (typeof PaystackPop === 'undefined') {
    console.error('Paystack library not loaded');
    alert('Payment library failed to load. Please refresh the page and try again.');
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
    return;
  }

  try {
    const handler = PaystackPop.setup({
      key: 'pk_test_4a46826adff583f64a153eed969b11c749d90659',
      email: currentUser.email,
      amount: amountInPesewas,
      currency: 'GHS',
      ref: 'DRIVEEASY_' + Date.now(),
      channels: ['mobile_money'], // Force mobile money payment only

      metadata: {
        custom_fields: [
          {
            display_name: "Customer Name",
            variable_name: "customer_name",
            value: document.getElementById('full-name').value
          },
          {
            display_name: "Phone Number",
            variable_name: "phone_number",
            value: document.getElementById('phone-number').value
          },
          {
            display_name: "Mobile Network",
            variable_name: "mobile_network",
            value: mobileNetwork
          },
          {
            display_name: "Mobile Number",
            variable_name: "mobile_number",
            value: mobileNumber
          },
          {
            display_name: "Vehicle",
            variable_name: "vehicle",
            value: pendingBooking.vehicleName
          }
        ]
      },

      callback: function(response) {
        console.log('Mobile money payment successful:', response);
        saveSuccessfulBooking(currentUser, pendingBooking, totalAmount, 'mobile-money', response.reference, submitBtn, originalText);
      },

      onClose: function() {
        console.log('Mobile money payment modal closed');
        alert('Payment cancelled.');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    });

    console.log('Opening Paystack mobile money iframe');
    handler.openIframe();

  } catch (error) {
    console.error('Mobile money payment initialization error:', error);
    alert('Error initializing mobile money payment. Please try again.');
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

// Process bank transfer payment
function processBankTransferPayment(currentUser, pendingBooking, totalAmount, submitBtn, originalText) {
  console.log('Processing bank transfer payment');

  const transactionId = document.getElementById('transaction-id').value;

  if (!transactionId.trim()) {
    alert('Please enter the transaction reference from your bank transfer.');
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
    return;
  }

  // Show verification process
  submitBtn.textContent = 'Verifying Transfer...';

  // Simulate bank transfer verification process
  // In a real application, you would call Paystack's API to verify the transaction
  setTimeout(() => {
    // For demo purposes, we'll accept any transaction ID
    // In production, you would verify this with your bank or Paystack
    const mockReference = 'BANK_' + Date.now() + '_' + transactionId.toUpperCase();

    alert(`Bank transfer verified successfully!\nTransaction ID: ${transactionId}\nReference: ${mockReference}\n\nNote: In production, this would be verified with your bank.`);
    saveSuccessfulBooking(currentUser, pendingBooking, totalAmount, 'bank-transfer', mockReference, submitBtn, originalText);
  }, 3000); // 3 second verification delay
}

// Save successful booking to localStorage
function saveSuccessfulBooking(currentUser, pendingBooking, totalAmount, paymentMethod, reference, submitBtn, originalText) {
  try {
    console.log('Saving successful booking');

    const paymentData = {
      bookingId: Date.now().toString(),
      paystackReference: reference,
      userId: currentUser.id,
      userName: currentUser.fullname,
      userEmail: currentUser.email,
      vehicleName: pendingBooking.vehicleName,
      imageSrc: pendingBooking.imageSrc,
      price: pendingBooking.price,
      pickupDate: pendingBooking.pickupDate,
      returnDate: pendingBooking.returnDate,
      pickupLocation: pendingBooking.pickupLocation,
      returnLocation: pendingBooking.returnLocation,
      additionalNotes: pendingBooking.additionalNotes,
      totalAmount: totalAmount,
      paymentMethod: paymentMethod,
      ghanaCardNumber: document.getElementById('ghana-card-number').value,
      fullName: document.getElementById('full-name').value,
      dateOfBirth: document.getElementById('date-of-birth').value,
      phoneNumber: document.getElementById('phone-number').value,
      paymentDate: new Date().toISOString(),
      status: 'confirmed'
    };

    // Add payment method specific data
    if (paymentMethod === 'mobile-money') {
      paymentData.mobileNetwork = document.getElementById('mobile-network').value;
      paymentData.mobileNumber = document.getElementById('mobile-number').value;
    } else if (paymentMethod === 'bank-transfer') {
      paymentData.transactionId = document.getElementById('transaction-id').value;
    }

    let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    bookings.push(paymentData);
    localStorage.setItem('bookings', JSON.stringify(bookings));

    localStorage.removeItem('pendingBooking');

    alert(`Payment successful! Reference: ${reference}`);
    window.location.href = 'checklist.html?payment=success';

  } catch (error) {
    console.error('Payment save error:', error);
    alert('Payment was successful, but booking could not be saved.');
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}