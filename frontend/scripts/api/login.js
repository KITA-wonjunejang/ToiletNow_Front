document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault(); // 폼 기본 제출 동작 방지

    const userId = document.getElementById('userId').value;
    const userPw = document.getElementById('userPw').value;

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