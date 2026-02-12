document.addEventListener('DOMContentLoaded', () => {
    const currentPassword = document.querySelector("#currentPassword");
    const newPw = document.getElementById('newPassword'); // 새로운 비밀번호
    const confirmPw = document.getElementById('confirmPassword'); // 새로운 비밀번호 확인 
    const toggleEyes = document.querySelectorAll('.toggle-eye');
    const resetPwForm = document.querySelector("#resetPwForm");

    // 1. 비밀번호 보이기/숨기기 토글
    toggleEyes.forEach(eye => {
        eye.addEventListener('click', function () {
            const input = this.previousElementSibling;
            const isPw = input.type === 'password';
            input.type = isPw ? 'text' : 'password';
            this.src = isPw ? "../../assets/images/eye_show.png" : "../../assets/images/eye_hide.png";
        });
    });

    resetPwForm.addEventListener("submit", async e => {
        e.preventDefault();
        console.log("submit1");
        const currentPasswordText = currentPassword.value;
        const newPwText = newPw.value;
        const confirmPwText = confirmPw.value;

        console.log(currentPasswordText, newPwText, confirmPwText);

        const changePassword = {
            currentPassword: currentPassword.value, // 기존
            newPassword: newPw.value, // 새로운거
            newPasswordConfirm: confirmPw.value // 새로운거 확인
        }

        const response = await fetch('http://127.0.0.1:8081/api/common/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(changePassword),
            credentials: 'include'
        });

        const result = await response.json();
        console.log(result);

        window.location.href = "/index.html";

    });
});


