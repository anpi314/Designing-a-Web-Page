document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('registrationForm');
    const submitBtn = document.getElementById('submitBtn');
    const loading = document.querySelector('.loading');
    const successMessage = document.getElementById('successMessage');
    
    // Initialize date selectors
    initializeDateSelectors();
    
    // Validation patterns
    const patterns = {
        firstName: /^[a-zA-Z\s]{2,30}$/,
        lastName: /^[a-zA-Z\s]{2,30}$/,
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        username: /^[a-zA-Z0-9_]{3,20}$/,
        phone: /^[\+]?[1-9][\d]{7,15}$/,
        password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
    };

    // Error messages
    const errorMessages = {
        firstName: 'First name should be 2-30 characters, letters only',
        lastName: 'Last name should be 2-30 characters, letters only',
        email: 'Please enter a valid email address',
        username: 'Username should be 3-20 characters, letters/numbers/underscore only',
        phone: 'Please enter a valid phone number (8+ digits)',
        password: 'Password must be 8+ chars with uppercase, lowercase, number & special character',
        confirmPassword: 'Passwords do not match',
        birthDate: 'You must be at least 13 years old',
        birthDay: 'Please select your birth day',
        birthMonth: 'Please select your birth month', 
        birthYear: 'Please select your birth year',
        terms: 'You must agree to the terms'
    };

    // Initialize date selectors
    function initializeDateSelectors() {
        const daySelect = document.getElementById('birthDay');
        const monthSelect = document.getElementById('birthMonth');
        const yearSelect = document.getElementById('birthYear');
        
        // Add days (1-31)
        for (let i = 1; i <= 31; i++) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = i;
            daySelect.appendChild(option);
        }
        
        // Add months
        const months = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        months.forEach((month, index) => {
            const option = document.createElement('option');
            option.value = index + 1;
            option.textContent = month;
            monthSelect.appendChild(option);
        });
        
        // Add years (current year - 100 to current year - 13)
        const currentYear = new Date().getFullYear();
        for (let year = currentYear - 13; year >= currentYear - 100; year--) {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            yearSelect.appendChild(option);
        }
    }

    // Validate individual field
    function validateField(field) {
        const value = field.value.trim();
        const name = field.name;
        let isValid = true;
        let message = '';

        // Check if field is empty
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            message = 'This field is required';
        } else if (value) {
            // Specific validation
            switch (name) {
                case 'confirmPassword':
                    const password = document.getElementById('password').value;
                    if (value !== password) {
                        isValid = false;
                        message = errorMessages.confirmPassword;
                    }
                    break;
                case 'birthDate':
                case 'birthDay':
                case 'birthMonth':
                case 'birthYear':
                    const day = document.getElementById('birthDay').value;
                    const month = document.getElementById('birthMonth').value;
                    const year = document.getElementById('birthYear').value;
                    
                    if (!day || !month || !year) {
                        isValid = false;
                        if (name === 'birthDay' && !day) message = errorMessages.birthDay;
                        else if (name === 'birthMonth' && !month) message = errorMessages.birthMonth;
                        else if (name === 'birthYear' && !year) message = errorMessages.birthYear;
                    } else {
                        const birthDate = new Date(year, month - 1, day);
                        const today = new Date();
                        const age = today.getFullYear() - birthDate.getFullYear();
                        const monthDiff = today.getMonth() - birthDate.getMonth();
                        
                        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                            age--;
                        }
                        
                        if (age < 13) {
                            isValid = false;
                            message = errorMessages.birthDate;
                        }
                    }
                    break;
                case 'terms':
                    if (!field.checked) {
                        isValid = false;
                        message = errorMessages.terms;
                    }
                    break;
                default:
                    if (patterns[name] && !patterns[name].test(value)) {
                        isValid = false;
                        message = errorMessages[name];
                    }
            }
        }

        // Update UI
        const invalidFeedback = field.parentNode.querySelector('.invalid-feedback') || 
                               field.parentNode.parentNode.querySelector('.invalid-feedback') ||
                               field.closest('.birth-date-container')?.querySelector('.invalid-feedback');
        const validFeedback = field.parentNode.querySelector('.valid-feedback') || 
                             field.parentNode.parentNode.querySelector('.valid-feedback') ||
                             field.closest('.birth-date-container')?.querySelector('.valid-feedback');
        
        if (isValid && value) {
            field.classList.remove('is-invalid');
            field.classList.add('is-valid');
            if (invalidFeedback) invalidFeedback.textContent = '';
        } else if (!isValid) {
            field.classList.remove('is-valid');
            field.classList.add('is-invalid');
            if (invalidFeedback) invalidFeedback.textContent = message;
        } else {
            // Field is empty and not required to show validation
            field.classList.remove('is-valid', 'is-invalid');
            if (invalidFeedback) invalidFeedback.textContent = '';
        }

        return isValid;
    }

    // Password strength indicator
    function updatePasswordStrength(password) {
        const strengthBar = document.getElementById('strengthBar');
        let strength = 0;
        
        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/\d/.test(password)) strength++;
        if (/[@$!%*?&]/.test(password)) strength++;

        strengthBar.className = 'password-strength-bar';
        
        if (strength <= 2) {
            strengthBar.classList.add('strength-weak');
        } else if (strength === 3) {
            strengthBar.classList.add('strength-fair');
        } else if (strength === 4) {
            strengthBar.classList.add('strength-good');
        } else {
            strengthBar.classList.add('strength-strong');
        }
    }

    // Add event listeners
    form.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => {
            if (input.name === 'password') {
                updatePasswordStrength(input.value);
            }
            if (input.classList.contains('is-invalid') || input.classList.contains('is-valid')) {
                validateField(input);
            }
        });
        
        // Special handling for date selectors
        if (input.name === 'birthDay' || input.name === 'birthMonth' || input.name === 'birthYear') {
            input.addEventListener('change', () => {
                // Validate all three date fields together
                validateField(document.getElementById('birthDay'));
                validateField(document.getElementById('birthMonth'));
                validateField(document.getElementById('birthYear'));
            });
        }
    });

    // Username availability check (simulated)
    const usernameField = document.getElementById('username');
    let usernameTimeout;
    
    usernameField.addEventListener('input', function() {
        clearTimeout(usernameTimeout);
        usernameTimeout = setTimeout(() => {
            if (this.value.length >= 3) {
                // Simulate API call
                const taken = ['admin', 'user', 'test', 'john123'].includes(this.value.toLowerCase());
                const feedback = this.parentNode.querySelector('.invalid-feedback');
                
                if (taken) {
                    this.classList.add('is-invalid');
                    this.classList.remove('is-valid');
                    feedback.textContent = 'Username is already taken';
                } else if (patterns.username.test(this.value)) {
                    this.classList.remove('is-invalid');
                    this.classList.add('is-valid');
                    feedback.textContent = '';
                }
            }
        }, 500);
    });

    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validate all fields
        let isFormValid = true;
        const inputs = form.querySelectorAll('input, select');
        
        inputs.forEach(input => {
            if (!validateField(input)) {
                isFormValid = false;
            }
        });

        if (isFormValid) {
            // Show loading
            loading.style.display = 'inline-block';
            submitBtn.disabled = true;
            submitBtn.textContent = 'Creating Account...';

            // Simulate API call
            setTimeout(() => {
                form.style.display = 'none';
                successMessage.style.display = 'block';
                
                // Reset after 3 seconds (for demo)
                setTimeout(() => {
                    form.style.display = 'block';
                    successMessage.style.display = 'none';
                    form.reset();
                    inputs.forEach(input => {
                        input.classList.remove('is-valid', 'is-invalid');
                    });
                    // Reset date selectors
                    document.getElementById('birthDay').selectedIndex = 0;
                    document.getElementById('birthMonth').selectedIndex = 0;
                    document.getElementById('birthYear').selectedIndex = 0;
                    loading.style.display = 'none';
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = 'Create Account';
                    document.getElementById('strengthBar').className = 'password-strength-bar';
                }, 3000);
            }, 2000);
        } else {
            // Focus first invalid field
            const firstInvalid = form.querySelector('.is-invalid');
            if (firstInvalid) {
                firstInvalid.focus();
            }
        }
    });

    // Social login buttons
    document.querySelectorAll('.btn-social').forEach(btn => {
        btn.addEventListener('click', function() {
            const provider = this.classList.contains('btn-google') ? 'Google' : 
                           this.classList.contains('btn-facebook') ? 'Facebook' : 'GitHub';
            alert(`Registration with ${provider} would redirect to OAuth flow`);
        });
    });

    // Auto-focus first field
    document.getElementById('firstName').focus();
});