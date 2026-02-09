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

<<<<<<< HEAD
    // 간단한 유효성 검사
    if (userId && userPw) {
        console.log("로그인 요청:", userId);
        
        // 여기에 나중에 서버 통신(fetch) 코드를 넣습니다.
        // 현재는 성공했다고 가정하고 메인으로 이동
        localStorage.setItem('userName', '길동'); // 사용자 이름 저장
        alert("반갑습니다, " + userId + "님!");
        
        // 동일 폴더 내 main.html로 이동
        location.href = 'main.html';
    } else {
        alert("아이디와 비밀번호를 모두 입력해주세요.");
    }
});

// 1. 비밀번호 표시/숨김 토글
const togglePassword = document.querySelector("#togglePassword");
const passwordInput = document.querySelector("#userPassword");

togglePassword.addEventListener("click", function () {
  // type 변환 (password <-> text)
  const type = passwordInput.getAttribute("type") === "password" ? "text" : "password";
  passwordInput.setAttribute("type", type);

  // 아이콘 모양 변경
  this.classList.toggle("fa-eye");
  this.classList.toggle("fa-eye-slash");
});

// 2. 일반 이메일 로그인 시뮬레이션
document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("userEmail").value;
  const password = document.getElementById("userPassword").value;

  console.log("로그인 시도:", email);
  // fetch('/api/login', { ... }) 백엔드 연동 부분
});

// 3. 구글 로그인 (Firebase나 Google Identity Services 사용 시)
function loginWithGoogle() {
  alert("구글 로그인 API 연결이 필요합니다.");
  // 실제 구현 시 google.accounts.id.initialize 등 라이브러리 로드 필요
}
=======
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
>>>>>>> 9a8173331d7b9c26854a88283afd431522e2f9cd
