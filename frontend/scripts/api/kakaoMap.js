export const setKakaoMap = (lat, lon) => {
  return new Promise((resolve) => {
    kakao.maps.load(async() => {

      let container = document.getElementById('mapContainer');
      let options = {
        center: new kakao.maps.LatLng(lat, lon),
        level: 3
      };
      let map = new kakao.maps.Map(container, options); // 지도에 위도, 경도값을 기준으로 위치 설정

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

// 위치 여러개
export const setMarkerAll = async (map, json) => {
  //json을 이 형식으로 가공하기
  let positions = []; // 주변의 화장실 이름, 위도, 경도를 넘겨줄 값

  // 마커를 표시할 위치와 title 객체 배열
  json.forEach(pos => {
    positions.push({
      title: pos.tname,
      latlng: new kakao.maps.LatLng(pos.tlat, pos.tlot)
    });
  });
  console.log(positions);


  // // 마커 이미지의 이미지 주소입니다
  // var imageSrc = "https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/markerStar.png"; 
      
  // for (let i = 0; i < positions.length; i ++) {
      
  //     // 마커 이미지의 이미지 크기 입니다
  //     var imageSize = new kakao.maps.Size(24, 35); 
      
  //     // 마커 이미지를 생성합니다    
  //     var markerImage = new kakao.maps.MarkerImage(imageSrc, imageSize); 
      
  //     // 마커를 생성합니다
  //     var marker = new kakao.maps.Marker({
  //         map: map, // 마커를 표시할 지도
  //         position: positions[i].latlng, // 마커를 표시할 위치
  //         title : positions[i].title, // 마커의 타이틀, 마커에 마우스를 올리면 타이틀이 표시됩니다
  //         image : markerImage // 마커 이미지 
  //     });

  //       await delay(500); // 0.5초 기다리고 다음 마커 찍음
  // }
}