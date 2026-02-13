document.addEventListener('DOMContentLoaded', () => {
    const currentPassword = document.querySelector("#currentPassword");
    const newPw = document.getElementById('newPassword');
    const confirmPw = document.getElementById('confirmPassword');
    const toggleEyes = document.querySelectorAll('.toggle-eye');
    const submitBtn = document.querySelector("#submitBtn");

    // 모달 객체 생성
    const confirmModal = new bootstrap.Modal(document.getElementById('confirmChangeModal'));
    const successModal = new bootstrap.Modal(document.getElementById('successChangeModal'));
    const btnConfirmChange = document.getElementById('btnConfirmChange');

    // 1. 비밀번호 보이기/숨기기 토글
    toggleEyes.forEach(eye => {
        eye.addEventListener('click', function () {
            const input = this.previousElementSibling;
            const isPw = input.type === 'password';
            input.type = isPw ? 'text' : 'password';
            this.src = isPw ? "../../assets/images/eye_show.png" : "../../assets/images/eye_hide.png";
        });
    });

    // 2. 확인 버튼 클릭 시 (유효성 검사 및 확인 모달)
    submitBtn.addEventListener("click", (e) => {
        e.preventDefault();

        const newPwText = newPw.value;
        const confirmPwText = confirmPw.value;

        // [형식 검사 1] 공백 및 길이 (8자 이상)
        if (newPwText.length < 8 || /\s/.test(newPwText)) {
            alert("비밀번호는 공백 없이 8자 이상이어야 합니다.");
            return;
        }

        // [형식 검사 2] 소문자+숫자+특수문자 조합
        const comboRegex = /^(?=.*[a-z])(?=.*\d)(?=.*[@$!%*#?&])/;
        if (!comboRegex.test(newPwText)) {
            alert("소문자, 숫자, 특수문자를 모두 포함해야 합니다.");
            return;
        }

        // [형식 검사 3] 일치 확인
        if (newPwText !== confirmPwText) {
            alert("새 비밀번호가 일치하지 않습니다!");
            return;
        }

        // 모든 검사 통과 시 "변경하시겠습니까?" 모달 띄우기
        confirmModal.show();
    });

    // 3. 확인 모달에서 "네" 버튼 눌렀을 때 실제 서버 전송
    btnConfirmChange.addEventListener('click', async () => {
        confirmModal.hide(); // 질문 모달 닫기

        const changePassword = {
            currentPassword: currentPassword.value,
            newPassword: newPw.value,
            newPasswordConfirm: confirmPw.value
        };

        try {
            const response = await fetch('http://127.0.0.1:8081/api/common/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(changePassword),
                credentials: 'include'
            });

            const result = await response.json();

            if (response.ok) {
                // 성공 시 완료 모달 띄우기
                successModal.show();
            } else {
                // 실패 시 백엔드 메시지 출력
                alert(result.message || "비밀번호 변경에 실패했습니다.");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("서버 연결에 실패했습니다.");
        }
    });

    // 4. 완료 모달이 완전히 닫혔을 때 페이지 이동
    document.getElementById('successChangeModal').addEventListener('hidden.bs.modal', () => {
        window.location.href = "/index.html";
    });
});