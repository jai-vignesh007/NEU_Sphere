document.addEventListener("DOMContentLoaded", () => {
  /* ==========================================
     0) Server Configuration
  ===========================================*/
  // Change this to match the port where your server is running.
  // e.g., 'http://localhost:5001' if your server is on port 5001

  const SERVER_URL = 'http://localhost:5001';
 

  /* ==========================================
     1) Sign In / Sign Up Toggle
  ===========================================*/
  const sign_in_btn = document.querySelector("#sign-in-btn");
  const sign_up_btn = document.querySelector("#sign-up-btn");
  const container = document.querySelector(".container");
 
  if (sign_up_btn && sign_in_btn && container) {
    sign_up_btn.addEventListener("click", () => {
      container.classList.add("sign-up-mode");
    });
    sign_in_btn.addEventListener("click", () => {
      container.classList.remove("sign-up-mode");
    });
  }
 
  /* ==========================================
     2) Form References & Event Listeners
  ===========================================*/
  const signupForm = document.querySelector(".sign-up-form");
  const signinForm = document.querySelector(".sign-in-form");
 
  // Email fields
  const signupEmailInput = document.getElementById("signup-email");
  const signinEmailInput = document.getElementById("signin-email");
 
  // Password fields
  const signupPasswordInput = document.getElementById("signup-password");
  const signinPasswordInput = document.getElementById("signin-password");
 
  // Validate email inputs on-the-fly
  signupEmailInput?.addEventListener("input", () => validateEmail(signupEmailInput));
  signinEmailInput?.addEventListener("input", () => validateEmail(signinEmailInput));
 
  /* ==========================================
     3) Sign-Up Form Submission (Fetch API)
  ===========================================*/
  signupForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    // 3a. Run client-side validations
    const validEmail = validateEmail(signupEmailInput);
    const validGender = validateGender();
    const validDOB = validateDOB();
   
    // If any validation fails, exit early
    if (!validEmail || !validGender || !validDOB) {
      if (!validDOB) {
        // Show DOB error bubble if invalid
        const dobDisplay = document.getElementById("dob-display");
        dobDisplay?.focus();
        dobDisplay?.reportValidity();
      }
      return;
    }
 
    // 3b. Gather user data from form
    const userData = {
      firstName: document.getElementById("signup-firstname").value,
      lastName: document.getElementById("signup-lastname").value,
      email: signupEmailInput.value,
      password: signupPasswordInput.value,
      dob: document.getElementById("dob-hidden").value, // Expected format: YYYY-MM-DD
      gender: document.querySelector("input[name='gender']:checked").value,
      type:"student"
    };
 
    // 3c. Send data to /api/users/create endpoint (updated)
    try {
      // Optional: console.log("Sending signup data:", userData);
      const response = await fetch(`${SERVER_URL}/api/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });      
      const result = await response.json();
      alert(result.message || "Signup completed.");
    } catch (error) {
      console.error('Signup error:', error);
      alert("An error occurred during signup. Check console for details.");
    }
  });
 
  /* ==========================================
     4) Sign-In Form Submission (Fetch API)
  ===========================================*/
  signinForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
 
    // Validate email format before sending request
    if (!validateEmail(signinEmailInput)) return;
 
    const credentials = {
      email: signinEmailInput.value,
      password: signinPasswordInput.value
    };
 
    try {
      // Optional: console.log("Sending signin credentials:", credentials);
      const response = await fetch(`${SERVER_URL}/api/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
     
      const result = await response.json();
 
      if (response.status === 200) {
        // store the JWT
        localStorage.setItem("authToken", result.token);
        // store the Mongo _id so profile/dashboard fetches work
        localStorage.setItem("userId",    result.userId);    // ← add this
      
        // now redirect based on role
        if (result.type === "admin") {
          window.location.href = "AdminDashboard.html";
        } else {
          window.location.href = "UserDashboard1.html";
        }
      }
       else {
        alert(result.message || "Sign-in failed.");
      }
    } catch (error) {
      console.error('Signin error:', error);
      alert("An error occurred during sign-in. Check console for details.");
    }
  });
 
  /* ==========================================
     5) Validation Functions
  ===========================================*/
  function validateEmail(emailInput) {
    const emailValue = emailInput.value.trim().toLowerCase();
    const northeasternRegex = /^[a-z0-9._%+-]+@northeastern\.edu$/;
   
    if (!northeasternRegex.test(emailValue)) {
      emailInput.setCustomValidity("Please enter a valid Northeastern email (e.g., user@northeastern.edu)");
      return false;
    } else {
      emailInput.setCustomValidity("");
      return true;
    }
  }
 
  function validateGender() {
    const genderInputs = document.querySelectorAll("input[name='gender']");
    if ([...genderInputs].some(input => input.checked)) {
      return true;
    } else {
      alert("Please select your gender.");
      return false;
    }
  }
 
  function validateDOB() {
    const dobDisplay = document.getElementById("dob-display");
    const dobHidden = document.getElementById("dob-hidden");
 
    if (!dobHidden || !dobHidden.value) {
      dobDisplay?.setCustomValidity("Please enter a valid DOB (e.g., 01-15-2000).");
      return false;
    } else {
      dobDisplay?.setCustomValidity("");
      return true;
    }
  }
 
  /* ==========================================
     6) Password Validation
  ===========================================*/
  // Validate passwords on-the-fly
  signupPasswordInput?.addEventListener("input", () => validatePassword(signupPasswordInput));
  signinPasswordInput?.addEventListener("input", () => validatePassword(signinPasswordInput));
 
  function validatePassword(passwordInput) {
    const value = passwordInput.value;
    const errors = [];
 
    if (value.length < 8) {
      errors.push("at least 8 characters long");
    }
    if (!/[A-Z]/.test(value)) {
      errors.push("one uppercase letter");
    }
    if (!/[a-z]/.test(value)) {
      errors.push("one lowercase letter");
    }
    if (!/[^A-Za-z0-9]/.test(value)) {
      errors.push("one special character");
    }
 
    if (errors.length > 0) {
      passwordInput.setCustomValidity("Password must contain " + errors.join(", ") + ".");
      return false;
    } else {
      passwordInput.setCustomValidity("");
      return true;
    }
  }
 
  /* ==========================================
     7) DOB Picker & Formatting
  ===========================================*/
  const dobDisplay = document.getElementById("dob-display");
  const dobHidden = document.getElementById("dob-hidden");
 
  if (dobDisplay && dobHidden) {
    // Show native date picker on click
    dobDisplay.addEventListener("click", () => {
      dobHidden.showPicker();
    });
 
    // When the user selects a date, convert YYYY-MM-DD -> MM-DD-YYYY
    dobHidden.addEventListener("change", () => {
      const dateParts = dobHidden.value.split("-");
      if (dateParts.length === 3) {
        dobDisplay.value = `${dateParts[1]}-${dateParts[2]}-${dateParts[0]}`;
        dobDisplay.setCustomValidity("");
      }
    });
  }
});