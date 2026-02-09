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
