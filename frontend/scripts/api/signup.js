document.addEventListener('DOMContentLoaded', () => {
    const togglePwBtn = document.getElementById('togglePw');
    const passwordInput = document.getElementById('uPassword');
    const eyeIcon = document.getElementById('eyeIcon');

    // 1. 비밀번호 가리기/보이기 토글
    togglePwBtn.addEventListener('click', () => {
        const isPassword = passwordInput.type === 'password';
        passwordInput.type = isPassword ? 'text' : 'password';
        
        // 아이콘 이미지 변경 (준비된 이미지 경로로 수정하세요)
        togglePw.src = isPassword ? "../../assets/images/eye_show.png" : "../../assets/images/eye_hide.png";
    });

    // 2. 회원가입 API 전송
    const signupForm = document.getElementById('signupForm');
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userData = {
            uName: document.getElementById('uName').value,
            uEmail: document.getElementById('uEmail').value,
            uPassword: passwordInput.value,
            usSocial: 'N' // 일반 가입
        };

        try {
            const response = await fetch('http://localhost:8081/api/common/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });

            if (response.ok) {
                alert("가입 성공!");
                window.location.href = "login.html";
            } else {
                alert("가입 정보를 다시 확인해주세요.");
            }
        } catch (error) {
            console.error("오류 발생:", error);
        }
    });
});