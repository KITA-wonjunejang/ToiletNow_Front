document.addEventListener('DOMContentLoaded', () => {
    const checkAll = document.getElementById('checkAll');
    const requiredChecks = document.querySelectorAll('.required-check');
    const allChecks = document.querySelectorAll('input[type="checkbox"]');
    const nextStepBtn = document.getElementById('nextStepBtn');

    // 1. 전체 동의 로직
    checkAll.addEventListener('change', (e) => {
        allChecks.forEach(cb => cb.checked = e.target.checked);
        updateButtonState();
    });

    // 2. 개별 체크박스 변경 시 상태 업데이트
    allChecks.forEach(cb => {
        cb.addEventListener('change', () => {
            const allChecked = Array.from(allChecks).filter(c => c !== checkAll).every(c => c.checked);
            checkAll.checked = allChecked;
            updateButtonState();
        });
    });

    // 3. 필수 항목 체크 여부에 따른 버튼 활성화
    function updateButtonState() {
        const allRequiredChecked = Array.from(requiredChecks).every(cb => cb.checked);
        nextStepBtn.disabled = !allRequiredChecked;
    }

    // 4. 다음 단계(회원가입 폼)로 이동
    nextStepBtn.addEventListener('click', () => {
        // 선택 약관 동의 여부를 세션에 잠시 저장할 수 있습니다.
        const optionalAgree = document.getElementById('optionalCheck').checked;
        sessionStorage.setItem('locationTermAgree', optionalAgree);
        
        location.href = "../../pages/signup/signup.html";
    });
});