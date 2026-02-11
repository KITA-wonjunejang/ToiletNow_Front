document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signupForm');
    const uEmail = document.getElementById('uEmail');
    const uPassword = document.getElementById('uPassword');
    const uPasswordConfirm = document.getElementById('uPasswordConfirm');
    const emailCheckMsg = document.getElementById('emailCheckMsg');
    const pwMatchMsg = document.getElementById('pwMatchMsg');
    
    let isEmailChecked = false; // 중복 체크 통과 여부

    // 1. 이메일 중복 체크 API 호출 및 표시
// 1. 이메일 중복 체크 API 호출 및 표시
// 1. 이메일 중복 체크 API 호출 및 표시
document.getElementById('checkEmailBtn').addEventListener('click', async () => {
    const emailValue = uEmail.value.trim();

    if (!emailValue.includes('@')) {
        emailCheckMsg.textContent = "올바른 이메일 형식을 입력하세요.";
        emailCheckMsg.style.color = "red";
        return;
    }

    try {
        // 백엔드 CommonController의 @GetMapping("/check-email") 경로와 
        // @RequestParam("uemail") 명칭에 정확히 맞춥니다.
        const response = await fetch(`http://localhost:8081/api/common/check-email?uemail=${encodeURIComponent(emailValue)}`);
        
        // 백엔드가 반환하는 ApiResponse 구조를 파싱합니다.
        const result = await response.json(); 

        if (response.ok && result.success) {
            // result.data.available이 true일 때 사용 가능합니다.
            if (result.data && result.data.available === true) {
                emailCheckMsg.textContent = "사용 가능한 이메일입니다.";
                emailCheckMsg.style.color = "#0088FF";
                isEmailChecked = true;
            } else {
                emailCheckMsg.textContent = result.message || "이미 등록된 중복 이메일입니다.";
                emailCheckMsg.style.color = "red";
                isEmailChecked = false;
            }
        } else {
            emailCheckMsg.textContent = result.message || "중복 확인에 실패했습니다.";
            emailCheckMsg.style.color = "red";
            isEmailChecked = false;
        }
    } catch (error) {
        console.error("통신 에러 상세:", error);
        // 이 메시지가 뜬다면 백엔드 서버(8081 포트)가 꺼져있는 것입니다.
        alert("서버 연결에 실패했습니다. 백엔드 서버가 켜져 있는지 확인하세요.");
    }
});

    // 2. 비밀번호 실시간 일치 확인
    const checkPasswordMatch = () => {
        if (uPassword.value === uPasswordConfirm.value && uPassword.value !== "") {
            pwMatchMsg.textContent = "비밀번호가 일치합니다.";
            pwMatchMsg.style.color = "#0088FF";
            return true;
        } else {
            pwMatchMsg.textContent = "비밀번호가 일치하지 않습니다.";
            pwMatchMsg.style.color = "red";
            return false;
        }
    };

    uPassword.addEventListener('input', checkPasswordMatch);
    uPasswordConfirm.addEventListener('input', checkPasswordMatch);

    // 3. 최종 회원가입 제출 및 제약 조건 검사
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // 이름 제한: 2자 이상
        if (document.getElementById('uName').value.length < 2) {
            return alert("이름은 2자 이상 입력해주세요.");
        }

        // 비밀번호 제한: 문자/숫자/특수문자 포함 8자 이상
        const pwRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
        if (!pwRegex.test(uPassword.value)) {
            return alert("비밀번호는 8자 이상의 문자, 숫자, 특수문자 조합이어야 합니다.");
        }

        if (!isEmailChecked) return alert("이메일 중복 체크를 완료해주세요.");
        if (!checkPasswordMatch()) return alert("비밀번호 확인이 일치하지 않습니다.");

        const userData = {
            uemail: uEmail.value,
            uname: document.getElementById('uName').value,
            upassword: uPassword.value
        };

        // API 전송 로직...
        console.log("회원가입 데이터 전송:", userData);
    });

    // 눈 아이콘 토글 로직
// 눈 아이콘 토글 로직 수정
// .togglePw 대신 HTML에 작성한 클래스명(.toggle-eye)을 확인하세요.
document.querySelectorAll('.toggle-eye').forEach(icon => {
    icon.addEventListener('click', function() {
        const targetId = this.getAttribute('data-target');
        const input = document.getElementById(targetId);
        
        if (input) {
            // 클릭하는 순간의 타입을 체크하여 토글
            const isCurrentlyPassword = input.type === 'password';
            
            // 1. 인풋 타입 변경
            input.type = isCurrentlyPassword ? 'text' : 'password';
            
            // 2. 이미지 소스 변경
            // 비밀번호가 가려져 있었다면(password) -> 이제 보여야 하므로 eye_show.png
            this.src = isCurrentlyPassword 
                ? "../../assets/images/eye_show.png" 
                : "../../assets/images/eye_hide.png";
                
            console.log("아이콘 변경 완료:", this.src); // 작동 확인용
        }
    });
});
});