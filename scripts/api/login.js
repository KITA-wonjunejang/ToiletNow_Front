/**
 * ToiletNow - login.js
 * 비밀번호 가시성 토글 및 로그인 연동
 */

document.addEventListener("DOMContentLoaded", () => {
    const emailInput = document.querySelector("#userEmail");
    const passwordInput = document.querySelector("#userPw");
    const togglePwIcon = document.querySelector("#togglePw");
    const loginForm = document.querySelector("#loginForm");

    // 1. 비밀번호 표시/숨김 아이콘 토글 로직
    if (togglePwIcon && passwordInput) {
        togglePwIcon.addEventListener("click", function () {
            // 현재 상태가 password인지 확인
            const isPassword = passwordInput.getAttribute("type") === "password";

            // 1) 입력 필드 타입 변경
            passwordInput.setAttribute("type", isPassword ? "text" : "password");

            // 2) 이미지 경로 교체
            // 비밀번호가 보일 때(text)는 eye_show.png, 가려질 때(password)는 eye_hide.png
            this.src = isPassword
                ? "../../assets/images/eye_show.png"
                : "../../assets/images/eye_hide.png";

            // 시각적 피드백을 위해 alt 텍스트도 변경
            this.alt = isPassword ? "비밀번호 보기" : "비밀번호 숨기기";
        });
    }

    // 2. 로그인 제출 로직 (백엔드 8081 포트 연동)
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const loginSuccessModal = document.querySelector("#loginSuccessModal");
            const loginModal = new bootstrap.Modal(loginSuccessModal);

            const uemail = emailInput.value.trim();
            const upassword = passwordInput.value;

            try {
                const response = await fetch("http://127.0.0.1:8081/api/common/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },

                    // 세션 쿠키(JSESSIONID) 주고받기
                    credentials: "include",

                    body: JSON.stringify({ uemail, upassword }),
                });

                const json = await response.json().catch(() => null);

                if (!response.ok) {
                    // 백엔드가 ApiResponse.fail("...")로 내려주는 메시지 최대한 사용
                    const msg = json?.message || "이메일 또는 비밀번호가 일치하지 않습니다.";
                    alert(msg);
                    return;
                }

                // ApiResponse.ok("...", data) 구조
                const user = json?.data;
                if (!user) {
                    alert("로그인 응답이 올바르지 않습니다.");
                    return;
                }

                // 선택: 화면에서 쓸 최소 정보 저장 (세션이 진짜 로그인 유지)
                localStorage.setItem("user", JSON.stringify(user));
                loginModal.show();

                const confirmBtn = document.querySelector(".yes_btn"); // HTML의 확인 버튼 클래스명 확인
                confirmBtn.addEventListener('click', () => {
                    location.href = "../../index.html";
                });

            } catch (error) {
                console.error("Login error:", error);
                alert("서버 연결에 실패했습니다.");
            }
        });
    }
});


// 여기부터 로그인 상태유지
// document.addEventListener("DOMContentLoaded", async () => {
//     try {
//         const meRes = await fetch("http://localhost:8081/api/common/me", {
//             method: "GET",
//             credentials: "include",
//         });

//         if (!meRes.ok) {
//             // 로그인 안 됨(세션 없음)
//             location.href = "../login/login.html";
//             return;
//         }

//         const meJson = await meRes.json();
//         console.log("로그인 상태:", meJson);

//         // 여기서 닉네임/프로필 등 화면에 반영 가능
//         // meJson.data.unickname ...
//     } catch (e) {
//         console.error(e);
//         alert("서버 연결 실패");
//     }
// });