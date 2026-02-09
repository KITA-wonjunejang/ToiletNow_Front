export const setKakaoMap = (lat, lon) => {
  return new Promise((resolve) => {
    kakao.maps.load(() => {

      let container = document.getElementById('map');
      let options = {
        center: new kakao.maps.LatLng(lat, lon),
        level: 3
      };
      let map = new kakao.maps.Map(container, options);

      setMarker(map, lat, lon);
      resolve(map);

    });
  }, (reject) => console.log("카카오 맵 세팅 실패"))
};

export const setMarker = (map, lat, lon) => {
  let markerPosition = new kakao.maps.LatLng(lat, lon);

  // 마커를 생성합니다
  let marker = new kakao.maps.Marker({
    position: markerPosition
  });

  // 마커가 지도 위에 표시되도록 설정합니다
  marker.setMap(map);
}
