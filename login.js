document.getElementById('loginForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const id = document.getElementById('userId').value;
    const pw = document.getElementById('userPw').value;

    // 실제로는 여기서 Java Servlet에 AJAX 요청을 보냅니다.
    console.log("로그인 시도:", id);
    
    // 임시 성공 처리
    alert("로그인 요청이 전송되었습니다.");
});