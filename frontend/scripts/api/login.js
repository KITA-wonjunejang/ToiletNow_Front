/**
 * ToiletNow - login.js
 * 비밀번호 가시성 토글 및 로그인 연동
 */

document.addEventListener('DOMContentLoaded', () => {
    const passwordInput = document.querySelector('#userPw');
    const togglePwIcon = document.querySelector('#togglePw');
    const loginForm = document.querySelector('#loginForm');

    // 1. 비밀번호 표시/숨김 아이콘 토글 로직
    if (togglePwIcon && passwordInput) {
        togglePwIcon.addEventListener('click', function() {
            // 현재 상태가 password인지 확인
            const isPassword = passwordInput.getAttribute('type') === 'password';

            // 1) 입력 필드 타입 변경
            passwordInput.setAttribute('type', isPassword ? 'text' : 'password');

            // 2) 이미지 경로 교체
            // 비밀번호가 보일 때(text)는 eye_show.png, 가려질 때(password)는 eye_hide.png
            this.src = isPassword 
                ? "../../assets/images/eye_show.png" 
                : "../../assets/images/eye_hide.png";
            
            // 시각적 피드백을 위해 alt 텍스트도 변경
            this.alt = isPassword ? "비밀번호 보기" : "비밀번호 숨기기";
        });
    }

    // 2. 로그인 제출 로직 (백엔드 8081 포트 연동)
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const uEmail = document.querySelector('#userEmail').value;
            const uPassword = passwordInput.value;

            try {
                const response = await fetch('http://localhost:8081/api/common/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ uEmail, uPassword })
                });

                if (response.ok) {
                    const data = await response.json();
                    localStorage.setItem('uEmail', data.uEmail);
                    alert("반갑습니다, " + data.uEmail + "님!");
                    location.href = '../main/main.html';
                } else {
                    alert("이메일 또는 비밀번호가 일치하지 않습니다.");
                }
            } catch (error) {
                console.error("Login error:", error);
                alert("서버 연결에 실패했습니다.");
            }
        });
    }
});