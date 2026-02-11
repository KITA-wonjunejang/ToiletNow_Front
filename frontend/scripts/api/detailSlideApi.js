document.addEventListener("DOMContentLoaded", function() {
    // 1. 현재 페이지의 화장실 ID 
    const tid = 1; 

    // 2. 데이터 로드 시작
    loadToiletDetail(tid);
    loadReviewStats(tid);
});

/*
    화장실 상세 정보 (이름, 개방시간, 거리, 편의시설) 연동
*/
async function loadToiletDetail(tid) {
    try {
        // 백엔드 상세조회 API 호출 (엔드포인트는 팀원과 확인 필요)
        const response = await fetch(`http://localhost:8081/api/toilet/${tid}`);
        const data = await response.json();

        // 화장실 이름 및 운영 시간
        document.getElementById('toiletName').innerText = data.TNAME || "정보 없음";
        document.getElementById('openingHours').innerText = data.TOPTIME || "시간 정보 없음";
        
        // 거리 정보
        if(data.distance) {
            document.getElementById('distance').innerHTML = `
                <img src="../../assets/images/map.png" alt="지도 아이콘" style="margin-right: 10px;">
                내 위치 ${data.distance}m
            `;
        }

        // 개방 상태 표시 로직
        const statusBox = document.getElementById('toiletStatus');
        // TSTATUS 필드가 있다고 가정하거나 로직으로 처리
        if (data.TSTATUS === 'OPEN') {
            statusBox.innerText = "● 개방 중";
            statusBox.style.color = "#08A300"; // 초록
        } else if (data.TSTATUS === 'INSPECTION') {
            statusBox.innerText = "● 점검 중";
            statusBox.style.color = "#D00000"; // 빨강
        } else {
            statusBox.innerText = "● 개방 종료";
            statusBox.style.color = "#919191"; // 회색
        }

        // 편의시설 유무 연동 - 'Y'일 때만 노출
        document.getElementById('facilityBaby').style.display = (data.TDIAPER === 'Y') ? 'flex' : 'none'; // 기저귀
        document.getElementById('facilityDisabled').style.display = (data.TDISABLED === 'Y') ? 'flex' : 'none'; // 장애인용
        document.getElementById('facilityCctv').style.display = (data.TCCTV === 'Y') ? 'flex' : 'none'; // CCTV
        document.getElementById('facilityBell').style.display = (data.TALARM === 'Y') ? 'flex' : 'none'; // 비상벨

    } catch (error) {
        console.error("상세 정보 연동 실패:", error);
    }
}