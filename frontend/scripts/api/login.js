document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault(); // 폼 기본 제출 동작 방지

    const userId = document.getElementById('userId').value;
    const userPw = document.getElementById('userPw').value;

    // 간단한 유효성 검사
    if (userId && userPw) {
        console.log("로그인 요청:", userId);
        
        // login.js 예시

const loginForm = document.getElementById('loginForm');

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // 폼 제출 시 페이지 새로고침 방지

    const userId = document.getElementById('userId').value;
    const userPw = document.getElementById('userPw').value;

    try {
        // 1. 서버에 데이터 전송 (fetch)
        const response = await fetch('http://localhost:8080/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                id: userId,
                pw: userPw
            })
        });

        // 2. 서버 응답 확인
        const result = await response.json();

        if (response.ok) {
            // 로그인 성공 시
            localStorage.setItem('userName', result.userName); // 서버에서 준 이름 저장
            alert(`반갑습니다, ${result.userName}님!`);
            window.location.href = 'main.html'; // 메인 페이지 이동
        } else {
            // 로그인 실패 시 (비밀번호 틀림 등)
            alert(result.message || "로그인에 실패했습니다.");
        }
    } catch (error) {
        // 네트워크 에러 등 발생 시
        console.error("통신 에러:", error);
        alert("서버와 연결할 수 없습니다.");
    }
});
        // 성공했다고 가정하고 메인으로 이동
        // localStorage.setItem('userName', '길동'); // 사용자 이름 저장
        // alert("반갑습니다, " + userId + "님!");
        
        // 동일 폴더 내 main.html로 이동
        location.href = 'main.html';
    } else {
        alert("아이디와 비밀번호를 모두 입력해주세요.");
    }
});