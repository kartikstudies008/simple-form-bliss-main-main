/* =========================================
   Contact Form JavaScript
   =========================================
   This file handles:
   - Real-time character counter for the message field
   - Client-side form validation
   - Showing a success message
   - Clearing the form after a successful submission

   Important: This form does NOT send data anywhere.
   There is no backend, no database, and no local storage.
   ========================================= */

// Wait until the HTML document is fully loaded before running the script
document.addEventListener('DOMContentLoaded', function () {
  // Select the form and its input fields
  const form = document.getElementById('contact-form');
  const successMessage = document.getElementById('success-message');
  const messageField = document.getElementById('message');
  const charCount = document.getElementById('char-count');
  const yearSpan = document.getElementById('year');

  // Set the current year in the footer copyright
  yearSpan.textContent = new Date().getFullYear();

  // Update the character counter as the user types
  messageField.addEventListener('input', function () {
    const currentLength = messageField.value.length;
    const maxLength = messageField.getAttribute('maxlength');
    charCount.textContent = `${currentLength} / ${maxLength}`;

    // Change color when close to the limit
    if (currentLength >= maxLength * 0.9) {
      charCount.style.color = '#ef4444'; // red
    } else {
      charCount.style.color = '#64748b'; // default gray
    }
  });

  // Listen for the form submit event
  form.addEventListener('submit', function (event) {
    // Prevent the browser from actually submitting the form
    // (which would reload the page or send data to a server)
    event.preventDefault();

    // Reset previous error messages and styles
    clearErrors();

    // Hide any previous success message
    successMessage.classList.remove('visible');

    // Collect values from each field and trim whitespace
    const fullName = document.getElementById('fullName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const city = document.getElementById('city').value.trim();
    const message = document.getElementById('message').value.trim();

    // Keep track of whether the form is valid
    let isValid = true;

    // Validate full name
    if (fullName === '') {
      showError('fullName', 'Please enter your full name.');
      isValid = false;
    } else if (fullName.length < 2) {
      showError('fullName', 'Name must be at least 2 characters long.');
      isValid = false;
    } else if (!/^[a-zA-Z\s'-]+$/.test(fullName)) {
      showError('fullName', 'Name can only contain letters, spaces, hyphens, and apostrophes.');
      isValid = false;
    }

    // Validate phone number
    if (phone === '') {
      showError('phone', 'Please enter your phone number.');
      isValid = false;
    } else if (!/^[0-9\s\+\-\(\)]{7,20}$/.test(phone)) {
      showError('phone', 'Please enter a valid phone number.');
      isValid = false;
    }

    // Validate email address
    if (email === '') {
      showError('email', 'Please enter your email address.');
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError('email', 'Please enter a valid email address.');
      isValid = false;
    }

    // Validate city
    if (city === '') {
      showError('city', 'Please enter your city.');
      isValid = false;
    } else if (city.length < 2) {
      showError('city', 'City name must be at least 2 characters long.');
      isValid = false;
    }

    // Validate message
    if (message === '') {
      showError('message', 'Please enter a message.');
      isValid = false;
    } else if (message.length < 10) {
      showError('message', 'Message must be at least 10 characters long.');
      isValid = false;
    }

    // If all fields are valid, show success and clear the form
    if (isValid) {
      successMessage.classList.add('visible');
      form.reset();
      charCount.textContent = '0 / 500';
      charCount.style.color = '#64748b';

      // Scroll the success message into view smoothly
      successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  /**
   * Show an error message for a specific field.
   * @param {string} fieldId - The id of the input field
   * @param {string} message - The error message to display
   */
  function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorElement = document.getElementById('error-' + fieldId);

    field.classList.add('error');
    errorElement.textContent = message;
  }

  /**
   * Clear all error messages and visual error states.
   */
  function clearErrors() {
    // Remove the error class from all inputs and textareas
    const inputs = form.querySelectorAll('input, textarea');
    inputs.forEach(function (input) {
      input.classList.remove('error');
    });

    // Clear all error message text
    const errorMessages = form.querySelectorAll('.error-message');
    errorMessages.forEach(function (error) {
      error.textContent = '';
    });
  }
});
