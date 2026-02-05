document.getElementById('resetForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const pw = document.getElementById('newPassword').value;
    const confirmPw = document.getElementById('confirmPassword').value;
    const errorMsg = document.getElementById('msg-error');

    // 비밀번호 일치 여부 확인
    if (pw !== confirmPw) {
        errorMsg.style.display = 'block';
        return;
    } else {
        errorMsg.style.display = 'none';
    }

    // 서버로 데이터 전송 (Java Controller 연동 시 fetch 사용)
    // 예: fetch('/updatePassword.do', { method: 'POST', body: ... })
    
    alert("비밀번호가 성공적으로 변경되었습니다. 다시 로그인해주세요.");
    window.location.href = "login.html";
});