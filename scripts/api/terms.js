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
    // terms.js 파일의 버튼 클릭 이벤트 부분
    nextStepBtn.addEventListener('click', () => {
        // 1. 로컬 스토리지에 동의 완료 상태 저장
        localStorage.setItem('termsAgreed', 'true');
        
        // 2. 이전에 확인한 올바른 경로로 이동
        location.href = "../../pages/signup/signup.html"; 
    });
});