/**
 * ToiletNow - login.js
 * Handles Password Visibility, Google Login, and Backend Integration
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. VARIABLES ---
    const passwordInput = document.querySelector('#userPw');
    const togglePwIcon = document.querySelector('#togglePw');
    const googleBtn = document.querySelector('.google-btn'); // Ensure your Google button has this class
    const loginForm = document.querySelector('#loginForm');

    // Image paths (Matching your uploaded filenames)
    const hideIconPath = "../../assets/images/hide.png"; // hide.png
    const showIconPath = "../../assets/images/eye_only.png";     // show.png

    // --- 2. PASSWORD VISIBILITY TOGGLE ---
    if (togglePwIcon && passwordInput) {
        togglePwIcon.addEventListener('click', function() {
            // Toggle the type attribute
            const isPassword = passwordInput.getAttribute('type') === 'password';
            passwordInput.setAttribute('type', isPassword ? 'text' : 'password');

            // Switch the image source
            this.src = isPassword ? showIconPath : hideIconPath;
            
            // Optional: Subtle animation
            this.style.transform = 'translateY(-50%) scale(0.9)';
            setTimeout(() => {
                this.style.transform = 'translateY(-50%) scale(1)';
            }, 100);
        });
    }

    // --- 3. GOOGLE LOGIN HANDLER ---
    if (googleBtn) {
        googleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            console.log("Redirecting to Google Auth...");
            
            // This URL points to your Spring Boot backend (Eclipse)
            // Spring Security handles the redirect to Google automatically
            window.location.href = 'http://localhost:8081/oauth2/authorization/google';
        });
    }

    // --- 4. TRADITIONAL LOGIN (BACKEND API) ---
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.querySelector('#userEmail').value;
            const password = passwordInput.value;

            try {
                const response = await fetch('http://localhost:8081/api/common/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (response.ok) {
                    alert("Welcome back!");
                    localStorage.setItem('userToken', data.token); // Store session token
                    window.location.href = 'main.html'; 
                } else {
                    alert("Login failed: " + (data.message || "Invalid credentials"));
                }
            } catch (error) {
                console.error("Connection error:", error);
                alert("Cannot reach the server. Please check if Eclipse is running.");
            }
        });
    }
});
