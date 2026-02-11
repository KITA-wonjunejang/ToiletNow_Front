document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('resetPasswordForm');
    const newPw = document.getElementById('newPassword');
    const confirmPw = document.getElementById('confirmPassword');
    const matchMsg = document.getElementById('passwordMatchMsg');
    const submitBtn = document.getElementById('submitBtn');
    const toggleEyes = document.querySelectorAll('.toggle-eye');

    // 1. 비밀번호 보이기/숨기기 토글
    toggleEyes.forEach(eye => {
        eye.addEventListener('click', function() {
            const input = this.previousElementSibling;
            const isPw = input.type === 'password';
            input.type = isPw ? 'text' : 'password';
            this.src = isPw ? "../../assets/images/eye_show.png" : "../../assets/images/eye_hide.png";
        });
    });

    // 2. 실시간 비밀번호 일치 확인
    function validatePasswords() {
        if (confirmPw.value.length > 0) {
            if (newPw.value === confirmPw.value) {
                matchMsg.textContent = "비밀번호가 일치합니다.";
                matchMsg.style.color = "#0088FF";
                submitBtn.disabled = false;
            } else {
                matchMsg.textContent = "비밀번호가 일치하지 않습니다.";
                matchMsg.style.color = "#FF3B30";
                submitBtn.disabled = true;
            }
        } else {
            matchMsg.textContent = "";
            submitBtn.disabled = true;
        }
    }

    newPw.addEventListener('input', validatePasswords);
    confirmPw.addEventListener('input', validatePasswords);

    // 3. 변경 요청 제출
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        alert("비밀번호가 성공적으로 변경되었습니다.");
        location.href = "../login/login.html";
    });
});