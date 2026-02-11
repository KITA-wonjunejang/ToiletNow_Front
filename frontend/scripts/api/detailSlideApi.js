document.addEventListener("DOMContentLoaded", function() {
    // 역삼도 화장실 아이디
    const tid = 192; 
    loadToiletDetail(tid);
    loadReviews(tid);
});

/* 화장실 상세 정보 연동 함수
*/
async function loadToiletDetail(tid) {
    try {
        const response = await fetch(`http://localhost:8081/api/toilet/searchDong?dongName=%EC%97%AD%EC%82%BC%EB%8F%99`);
        const itemList = await response.json();

        
        const data = itemList[0]; 

        // 1. 데이터가 아예 없을 경우 (undefined) 처리
        if (!data) {
            console.warn("데이터를 찾을 수 없습니다.");
            handleNoData();
            return;
        }

        // 2. 데이터가 있을 경우 정상 출력
        handleSuccessData(data);

    } catch (error) {
        console.error("데이터 로드 실패:", error);
        handleNoData(); // 에러 발생 시에도 정보 없음 처리
    }
}

// --- 보조 함수들 ---

// 데이터가 없을 때 UI를 처리하는 함수
function handleNoData() {
    // 기본 텍스트 정보 없음으로 변경
    setElementText('toiletName', "정보 없음");
    setElementText('openingHours', "정보 없음");
    setElementText('distance', "정보 없음");
    setElementText('toiletStatus', ""); // 개방 상태는 비움

    // 모든 편의시설 아이콘 숨기기
    const facilities = ['facilityBaby', 'facilityDisabled', 'facilityCctv', 'facilityBell'];
    facilities.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.classList.remove('d-flex');
            el.classList.add('d-none');
        }
    });

    // '편의시설 정보 없음' 메시지 표시
    const noneEl = document.getElementById('facilityNone');
    if (noneEl) {
        noneEl.classList.remove('d-none');
        noneEl.classList.add('d-flex');
        // 요청하신 대로 내부 텍스트를 "정보 없음"으로 변경
        const noneText = noneEl.querySelector('p');
        if (noneText) noneText.innerText = "정보 없음";
    }
}

// 데이터가 있을 때 UI를 업데이트하는 함수
function handleSuccessData(data) {
    setElementText('toiletName', data.tname || "정보 없음");
    setElementText('openingHours', data.toptime || "정보 없음");
    
    // 거리 정보
    const distEl = document.getElementById('distance');
    if (distEl) {
        distEl.innerHTML = (data.distance !== undefined) 
            ? `내 위치 ${data.distance}m`
            : "정보 없음";
    }

    // 개방 상태 판단
    const statusEl = document.getElementById('toiletStatus');
    if (statusEl) {
        const status = calculateOpenStatus(data.toptime);
        statusEl.innerText = status.text;
        statusEl.style.color = status.color;
    }

    // 편의시설 개별 체크
    const hasBaby = toggleFacility('facilityBaby', data.tdiaper);
    const hasDisabled = toggleFacility('facilityDisabled', data.tdisabled);
    const hasCctv = toggleFacility('facilityCctv', data.tcctv);
    const hasBell = toggleFacility('facilityBell', data.talarm);

    // 하나라도 있으면 '정보 없음' 박스 숨기기
    const anyFacility = hasBaby || hasDisabled || hasCctv || hasBell;
    const noneEl = document.getElementById('facilityNone');
    if (noneEl) {
        if (anyFacility) {
            noneEl.classList.add('d-none');
            noneEl.classList.remove('d-flex');
        } else {
            noneEl.classList.remove('d-none');
            noneEl.classList.add('d-flex');
            const noneText = noneEl.querySelector('p');
        }
    }
}

// 텍스트 설정 유틸리티
function setElementText(id, text) {
    const el = document.getElementById(id);
    if (el) el.innerText = text;
}

// 편의시설 토글 유틸리티
function toggleFacility(id, value) {
    const el = document.getElementById(id);
    const isPresent = (value === 'Y' || value === 'y');
    if (el) {
        if (isPresent) {
            el.classList.remove('d-none');
            el.classList.add('d-flex');
        } else {
            el.classList.remove('d-flex');
            el.classList.add('d-none');
        }
    }
    return isPresent;
}

// 개방 상태 계산 로직
function calculateOpenStatus(toptime) {
    if (!toptime || toptime === "null") return { text: "", color: "" };
    const now = new Date();
    const currentTotal = now.getHours() * 60 + now.getMinutes();

    if (toptime.includes("상시") || toptime.includes("24시") || toptime.includes("0~24")) {
        return { text: "● 개방 중", color: "#08A300" };
    }

    const range = toptime.match(/(\d{1,2}):(\d{2})~(\d{1,2}):(\d{2})/);
    if (range) {
        const start = parseInt(range[1]) * 60 + parseInt(range[2]);
        const end = parseInt(range[3]) * 60 + parseInt(range[4]);
        if (currentTotal >= start && currentTotal <= end) return { text: "● 개방 중", color: "#08A300" };
        
    }
    return { text: "● 개방 종료", color: "#999" };
}

// 리뷰 로드 빈 함수 (에러 방지용)
function loadReviews(tid) {}