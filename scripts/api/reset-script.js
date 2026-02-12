// DOM 요소가 다 로딩된 후 실행
document.addEventListener('DOMContentLoaded', () => {

    // 비밀번호 보이기/숨기기 기능을 처리하는 함수
    function setupPasswordToggle(inputId, iconId) {
        const input = document.getElementById(inputId);
        const icon = document.getElementById(iconId);

        // 요소가 하나라도 없으면 실행 중단 (에러 방지)
        if (!input || !icon) return;

        icon.addEventListener('click', () => {
            // 현재 타입이 password인지 확인
            const isPassword = input.getAttribute('type') === 'password';

            // 1. 타입 토글 (password <=> text)
            input.setAttribute('type', isPassword ? 'text' : 'password');

            // 2. 아이콘 이미지 토글
            // 주의: 이미지 파일 경로가 실제 폴더 구조와 일치해야 합니다.
            icon.src = isPassword 
                ? '../../assets/images/eye_show.png'  // 비밀번호가 보일 때 (눈 뜬 이미지)
                : '../../assets/images/eye_hide.png'; // 비밀번호가 숨겨질 때 (눈 감은 이미지)
        });
    }

    // 3개의 비밀번호 필드에 각각 적용
    setupPasswordToggle('currentPassword', 'toggleCurrentPw'); // 기존 비밀번호
    setupPasswordToggle('newPassword', 'toggleNewPw');         // 새 비밀번호
    setupPasswordToggle('confirmPassword', 'toggleConfirmPw'); // 비밀번호 확인
});