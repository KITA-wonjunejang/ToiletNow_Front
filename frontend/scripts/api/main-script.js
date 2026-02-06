let map; 
let userMarker; 
let markersArray = []; // 1. 마커 관리를 위해 전역 변수로 추가

// [초기화] 기존 initMap 함수 위치
function initMap() {
    const defaultLocation = { lat: 37.5665, lng: 126.9780 }; 

    map = new google.maps.Map(document.getElementById("map-canvas"), {
        center: defaultLocation,
        zoom: 15,
        mapId: "66b8fd7bcac0ecdee5365ac6", 
        disableDefaultUI: true 
    });

    userMarker = new google.maps.Marker({
        position: defaultLocation,
        map: map,
        icon: { 
            url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="%232196F3" stroke="white" stroke-width="2"/></svg>',
            scaledSize: new google.maps.Size(30, 30)
        },
        title: "내 현재 위치"
    });

    // 지도 클릭 시 열려있는 상세 카드 닫기
    map.addListener("click", () => {
        document.getElementById("toilet-detail-card")?.classList.remove("active");
    });

    moveToCurrentLocation();
}

// [기능] 현재 위치 이동 함수
function moveToCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const pos = { lat: position.coords.latitude, lng: position.coords.longitude };
                map.setCenter(pos);
                userMarker.setPosition(pos);
                loadToiletMarkers(pos); 
            },
            () => { alert("위치 정보를 가져올 수 없습니다."); loadToiletMarkers(map.getCenter()); }
        );
    }
}

// [핵심] 화장실 마커 로드 (서버 연동 + 카드 애니메이션)
function loadToiletMarkers(location) {
    // 1. 기존 마커 삭제 (중복 방지)
    markersArray.forEach(m => m.setMap(null));
    markersArray = [];

    // 2. 서버에서 데이터 가져오기 (이전 단계에서 만든 Java API 호출)
    fetch(`/api/common/toilet-list?lat=${location.lat}&lng=${location.lng}`)
        .then(res => res.json())
        .then(toilets => {
            toilets.forEach(toilet => {
                const marker = new google.maps.Marker({
                    position: { lat: toilet.lat, lng: toilet.lng },
                    map: map,
                    title: toilet.name,
                    icon: {
                        url: toilet.isOpen ? 'green_marker_url' : 'gray_marker_url',
                        scaledSize: new google.maps.Size(25, 25)
                    }
                });

                // 3. 마커 클릭 시 하단 상세 카드 띄우기
                marker.addListener("click", () => {
                    displayToiletDetail(toilet);
                });

                markersArray.push(marker);
            });
        });
}

// [UI] 상세 카드 데이터 바인딩 및 애니메이션
function displayToiletDetail(toilet) {
    const card = document.getElementById("toilet-detail-card");
    if (!card) return;

    card.querySelector(".toilet-name").innerText = toilet.name;
    card.querySelector(".toilet-address").innerText = toilet.address;
    
    const statusBadge = card.querySelector(".toilet-status");
    statusBadge.innerText = toilet.isOpen ? "개방 중" : "개방 종료";
    statusBadge.className = toilet.isOpen ? "badge bg-success" : "badge bg-secondary";

    // 카드 올리기 (active 클래스 추가)
    card.classList.add("active");
}

// [검색] 지역 검색 로직
function searchToilet() {
    const query = document.getElementById('searchInput').value;
    if (!query.trim()) return;

    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: query }, (results, status) => {
        if (status === "OK") {
            const pos = { lat: results[0].geometry.location.lat(), lng: results[0].geometry.location.lng() };
            map.setCenter(pos);
            loadToiletMarkers(pos);
        }
    });
}

// [로그아웃]  
function handleLogout() {
    if(confirm("로그아웃 하시겠습니까?")) {
        fetch('/api/common/logout', { method: 'POST' })
        .then(() => {
            localStorage.clear();
            alert("로그아웃 되었습니다.");
            window.location.reload(); 
        });
    }
}

// [이벤트] 엔터키 감지
document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchToilet();
});

// [실행] 페이지 로드 시 시작
window.onload = () => {
    if (typeof google !== 'undefined') initMap();
};