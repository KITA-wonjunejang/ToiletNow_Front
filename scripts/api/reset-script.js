// 필요한 경우 Firebase 관련 import (사용하는 방식에 따라 유지/삭제)
// import { auth } from './firebase-config.js'; 

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. 눈 모양 아이콘 토글 기능 (비밀번호 보이기/숨기기)
    // ==========================================
    function setupPasswordToggle(inputId, iconId) {
        const input = document.getElementById(inputId);
        const icon = document.getElementById(iconId);

        if (!input || !icon) return;

        icon.addEventListener('click', () => {
            if (input.type === 'password') {
                input.type = 'text'; 
                icon.src = '../../assets/images/eye_show.png'; // 경로 확인 필요
            } else {
                input.type = 'password';
                icon.src = '../../assets/images/eye_hide.png'; // 경로 확인 필요
            }
        });
    }

    // 3개의 입력창에 기능 연결
    setupPasswordToggle('currentPassword', 'toggleCurrentPw');
    setupPasswordToggle('newPassword', 'toggleNewPw');
    setupPasswordToggle('confirmPassword', 'toggleConfirmPw');


    // ==========================================
    // 2. 비밀번호 변경 요청 기능 (버튼 클릭 시)
    // ==========================================
    const form = document.getElementById('resetPwForm'); // HTML의 form ID와 일치해야 함
    const submitBtn = document.getElementById('submitBtn');

    // 2-1. 입력값 실시간 감지 (버튼 활성화/비활성화)
    form.addEventListener('input', () => {
        const currentPw = document.getElementById('currentPassword').value;
        const newPw = document.getElementById('newPassword').value;
        const confirmPw = document.getElementById('confirmPassword').value;

        // 세 칸이 모두 채워져야 버튼 활성화
        if(currentPw && newPw && confirmPw) {
            submitBtn.disabled = false;
            submitBtn.style.cursor = 'pointer';
        } else {
            submitBtn.disabled = true;
            submitBtn.style.cursor = 'not-allowed';
        }
    });

    // 2-2. 폼 제출 (확인 버튼 클릭)
    form.addEventListener('submit', async (e) => {
        e.preventDefault(); // 새로고침 방지

        const currentPw = document.getElementById('currentPassword').value;
        const newPw = document.getElementById('newPassword').value;
        const confirmPw = document.getElementById('confirmPassword').value;

        // 유효성 검사 1: 새 비밀번호 일치 확인
        if (newPw !== confirmPw) {
            alert('새 비밀번호가 서로 일치하지 않습니다.');
            return;
        }

        // 유효성 검사 2: 기존 비밀번호와 새 비밀번호가 같은지 확인
        if (currentPw === newPw) {
            alert('기존 비밀번호와 다른 비밀번호를 입력해주세요.');
            return;
        }

        // ---------------------------------------------------
        // [서버 통신] 실제 비밀번호 변경 요청 보내기
        // ---------------------------------------------------
        try {
            // 예시 API 주소 (본인의 백엔드 주소로 수정 필요)
            const response = await fetch('http://127.0.0.1:8081/api/auth/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // 필요한 경우 토큰 추가
                    // 'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    currentPassword: currentPw,
                    newPassword: newPw
                })
            });

            const result = await response.json();

            if (response.ok) {
                alert("비밀번호가 성공적으로 변경되었습니다.\n다시 로그인해주세요.");
                window.location.href = "../../index.html"; // 메인 또는 로그인 페이지로 이동
            } else {
                alert(result.message || "비밀번호 변경에 실패했습니다. (기존 비밀번호 확인)");
            }

        } catch (error) {
            console.error('Error:', error);
            alert("서버 연결 중 오류가 발생했습니다.");
        }
    });
});