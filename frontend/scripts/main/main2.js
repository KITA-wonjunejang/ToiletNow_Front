let map; // 모든 함수에 적용할 수 있도록 전역 변수
let geocoder; // 주소-좌표 변환 객체를 생성합니다

// 지도 생성
export const initMap = () => {
  return new Promise((resolve) => {

    kakao.maps.load(() => { // SDK load는 앱 전체에서 1번만

    const container = document.getElementById("mapContainer");

    const options = {
        center: new kakao.maps.LatLng(33.450701, 126.570667),
        level: 3
    };

    map = new kakao.maps.Map(container, options);

      //SDK 로드 완료 후 실행해야 함.로드 전에 접근하면 undefined 뜸.
    geocoder = new kakao.maps.services.Geocoder();

    resolve(map);
    });

  });
};

// 현재 위치 찍기
export const currentLoc = () => {
  if (!map) return;

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((position) => {

      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      const locPosition = new kakao.maps.LatLng(lat, lon);

      displayMarker(locPosition, "현재 위치");
    });
  }
};

// 마커 하나만 생성
const displayMarker = (locPosition, message) => {

  const marker = new kakao.maps.Marker({
    map: map,
    position: locPosition
  });

  const infowindow = new kakao.maps.InfoWindow({
    content: message,
    removable: true
  });

  infowindow.open(map, marker);

//   map.setCenter(locPosition);
  // 지도 중심을 부드럽게 이동시킵니다
  map.panTo(locPosition);
};

// 마커 여러개 (1km 반경 화장실 출력)
export const displayAllMarker = (positions) => {
    // title: pos.tname,
    // lat: pos.tlat,
    // lot: pos.tlot

    // positions : 이름, 위도, 경도 정보가 담긴 화장실 객체 
    // positions 순회하면서 좌표 생성 및 마커 등록
    positions.forEach(ele => {
        // 마커를 생성합니다
        new kakao.maps.Marker({
            map: map, // 마커를 표시할 지도
            position: new kakao.maps.LatLng(ele.tlat, ele.tlot), // 마커를 표시할 위치
            title : ele.tname // 마커의 타이틀, 마커에 마우스를 올리면 타이틀이 표시됩니다
        });
    });
};

export const getMap = () => map;
export const getGeo = () => geocoder;
