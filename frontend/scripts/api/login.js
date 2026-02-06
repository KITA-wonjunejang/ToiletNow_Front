document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault(); // 폼 기본 제출 동작 방지

    const uemail = document.getElementById('uemail').value;
    const upassword = document.getElementById('upassword').value;

    // 간단한 유효성 검사
    if (uemail && userPw) {
        console.log("로그인 요청:", uemail);
        
        // 서버 통신(fetch) 코드 
        const handleLogin = async (uemail, upassword) => {
    try {
        // 1. 서버에 로그인 요청 보내기
        const response = await fetch('http://localhost:8081/api/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            uemail: uemail,
            upassword: upassword,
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
        alert("반갑습니다, " + uemail + "님!");
        
        // 동일 폴더 내 main.html로 이동
        location.href = 'main.html';
    } else {
        alert("아이디와 비밀번호를 모두 입력해주세요.");
    }
});

// 1. 비밀번호 표시/숨김 토글
const togglePassword = document.querySelector('#togglePassword');
const passwordInput = document.querySelector('#userPassword');

togglePassword.addEventListener('click', function () {
    // type 변환 (password <-> text)
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    
    // 아이콘 모양 변경
    this.classList.toggle('fa-eye');
    this.classList.toggle('fa-eye-slash');
});

// 2. 일반 이메일 로그인 시뮬레이션
document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('userEmail').value;
    const password = document.getElementById('userPassword').value;

    console.log("로그인 시도:", email);
    // fetch('/api/login', { ... }) 백엔드 연동 부분
});

// 3. 구글 로그인 (Firebase나 Google Identity Services 사용 시)
function loginWithGoogle() {
    alert("구글 로그인 API 연결이 필요합니다.");
    // 실제 구현 시 google.accounts.id.initialize 등 라이브러리 로드 필요
}