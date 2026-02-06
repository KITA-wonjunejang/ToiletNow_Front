document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault(); // 폼 기본 제출 동작 방지

    const userId = document.getElementById('userId').value;
    const userPw = document.getElementById('userPw').value;

    // 간단한 유효성 검사
    if (userId && userPw) {
        console.log("로그인 요청:", userId);
        
        // 서버 통신(fetch) 코드 
        const handleLogin = async (userId, userPassword) => {
    try {
        // 1. 서버에 로그인 요청 보내기
        const response = await fetch('http://localhost:8080/api/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            id: userId,
            password: userPassword,
        }),
        });

        // 2. 응답 상태 확인
        if (!response.ok) {
        // 서버에서 400, 500번대 에러가 왔을 때
        throw new Error('아이디 또는 비밀번호가 일치하지 않습니다.');
        }

        // 3. 데이터 파싱 (JSON 형태)
        const data = await response.json();

        // 4. 성공 시 처리 (토큰 및 사용자 정보 저장)
        // 예: data에 { token: "abc...", name: "홍길동" }이 들어있다고 가정
        localStorage.setItem('accessToken', data.token); 
        localStorage.setItem('userName', data.name);

        alert(`반갑습니다, ${data.name}님!`);
        window.location.href = '/main'; // 메인 페이지로 이동

    } catch (error) {
        // 5. 에러 처리 (네트워크 오류나 위에서 던진 Error 처리)
        console.error('로그인 오류:', error);
        alert(error.message);
    }
    };
        // 현재는 성공했다고 가정하고 메인으로 이동
        localStorage.setItem('userName', '길동'); // 사용자 이름 저장
        alert("반갑습니다, " + userId + "님!");
        
        // 동일 폴더 내 main.html로 이동
        location.href = 'main.html';
    } else {
        alert("아이디와 비밀번호를 모두 입력해주세요.");
    }
});