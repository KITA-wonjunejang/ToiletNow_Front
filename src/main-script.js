let map; // Google Map 객체
let userMarker; // 사용자 현재 위치 마커

// 1. Google Map 초기화 함수 (HTML에서 defer 로드 시 callback으로 지정)
function initMap() {
    const defaultLocation = { lat: 37.5665, lng: 126.9780 }; // 서울 시청 기본 위치

    map = new google.maps.Map(document.getElementById("map-canvas"), {
        center: defaultLocation,
        zoom: 14,
        mapId: "66b8fd7bcac0ecdee5365ac6", // Google Cloud에서 생성한 Map ID (스타일 적용 가능)
        disableDefaultUI: true // 기본 UI (줌 버튼 등) 숨기기
    });

    // 사용자 마커 초기화
    userMarker = new google.maps.Marker({
        position: defaultLocation,
        map: map,
        icon: { // 사용자 위치 아이콘 커스텀
            url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="%232196F3" d="M12 2c-4.97 0-9 4.03-9 9 0 4.97 4.03 9 9 9s9-4.03 9-9c0-4.97-4.03-9-9-9zm0 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm0-10c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>',
            scaledSize: new google.maps.Size(30, 30)
        },
        title: "내 현재 위치"
    });

    // 초기 지도에 주변 화장실 마커 로드 (나중에 서버에서 받아오는 로직 추가)
    loadToiletMarkers(defaultLocation);
}

// 2. 현재 위치로 이동
function moveToCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const pos = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };
                map.setCenter(pos);
                userMarker.setPosition(pos); // 사용자 마커 위치 업데이트
                loadToiletMarkers(pos); // 현재 위치 기준으로 화장실 마커 재로드
            },
            () => {
                alert("위치 정보를 가져올 수 없습니다.");
            }
        );
    } else {
        alert("브라우저가 Geolocation을 지원하지 않습니다.");
    }
}

// 3. 지역 검색 (키보드 엔터 또는 검색 버튼 클릭 시)
document.getElementById('searchInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        searchToilet();
    }
});

function searchToilet() {
    const query = document.getElementById('searchInput').value;
    if (query.trim() === '') {
        alert("검색할 지역을 입력해주세요.");
        return;
    }

    // Google Geocoding API 또는 카카오/네이버 로컬 API를 사용하여 주소를 위경도로 변환
    // 여기서는 예시로 서울시청으로 이동
    alert(`'${query}' 지역 화장실을 검색합니다.`);
    const searchedLocation = { lat: 37.5665, lng: 126.9780 }; // 실제 검색 결과 위경도
    map.setCenter(searchedLocation);
    loadToiletMarkers(searchedLocation); // 검색된 지역 기준으로 화장실 마커 로드
}


// 4. (예시) 주변 화장실 마커 로드 함수
// 실제로는 서버에서 Oracle DB의 화장실 데이터를 JSON 형태로 받아와야 합니다.
function loadToiletMarkers(centerLocation) {
    // 기존 마커들 제거 로직 (추후 필요)
    
    // 예시 데이터
    const dummyToilets = [
        { lat: centerLocation.lat + 0.005, lng: centerLocation.lng + 0.005, name: "강남 공원 화장실", status: "open" },
        { lat: centerLocation.lat - 0.002, lng: centerLocation.lng + 0.008, name: "역삼 빌딩 화장실", status: "closed" },
        { lat: centerLocation.lat + 0.001, lng: centerLocation.lng - 0.007, name: "논현 지하상가 화장실", status: "open" }
    ];

    dummyToilets.forEach(toilet => {
        new google.maps.Marker({
            position: { lat: toilet.lat, lng: toilet.lng },
            map: map,
            icon: { // 화장실 마커 아이콘 커스텀
                url: toilet.status === "open" ? 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="%234CAF50" d="M12 2c-4.97 0-9 4.03-9 9 0 4.97 4.03 9 9 9s9-4.03 9-9c0-4.97-4.03-9-9-9zm0 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm0-10c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>' : 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="%23757575" d="M12 2c-4.97 0-9 4.03-9 9 0 4.97 4.03 9 9 9s9-4.03 9-9c0-4.97-4.03-9-9-9zm0 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm0-10c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>',
                scaledSize: new google.maps.Size(25, 25)
            },
            title: toilet.name
        });
    });
}

function handleLogout() {
    if(confirm("로그아웃 하시겠습니까?")) {
        // 1. 서버 세션 종료를 위해 서블릿 호출 (fetch 사용 시 페이지 이동 없음)
        fetch('logout.do', { method: 'POST' })
        .then(response => {
            // 2. 로컬 저장소 데이터 삭제
            localStorage.removeItem('userToken');
            localStorage.removeItem('userName'); 
            
            // 3. UI 즉시 업데이트 (페이지 새로고침 없이 사용자 정보 숨기기)
            const userMenu = document.querySelector('.user-menu');
            if (userMenu) {
                // 로그인 버튼으로 교체하거나 UI를 비웁니다.
                userMenu.innerHTML = `<button onclick="location.href='login.html'" class="btn-login">로그인</button>`;
            }

            alert("로그아웃 되었습니다.");
            
            // 4. 페이지를 새로고침하여 상태를 반영 (가장 확실한 방법)
            window.location.reload(); 
        })
        .catch(error => {
            console.error('로그아웃 중 오류 발생:', error);
            // 에러 시에도 안전하게 메인으로 유지
            window.location.href = 'main.html';
        });
    }
}

// 페이지 로드 시 Google Map 초기화 (HTML의 script 태그에서 callback=initMap 지정)
// 여기서는 API 키를 직접 넣지 않고 콜백 방식으로 로드할 때만 동작 
// 만약 <script src="..."></script>를 사용한다면 window.onload = initMap; 으로 변경
window.onload = () => {
    if (typeof google !== 'undefined' && google.maps) {
        initMap();
    } else {
        // Google Maps API가 로드되지 않았을 경우 처리 (에러 로깅 또는 재시도)
        console.warn("Google Maps API is not loaded yet. Retrying in 1 second.");
        setTimeout(initMap, 1000); // 1초 후 재시도
    }
};