const script = document.createElement("script");
script.src = "http://dapi.kakao.com/v2/maps/sdk.js?appkey=ac554cadb3d5aa66d6ad626b13896a25&autoload=false&libraries=clusterer,services&";
document.head.appendChild(script);

// 딜레이 함수
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));


// 여기서는 임의의 위치를 정해서 페이지가 로딩됐을 때 맵 위치를 지정해주는건가?
// script src를 main.html에서 경로지정해주면 안되나?
script.onload = () => {
  kakao.maps.load( async () => {
    const node = document.getElementById('mapContainer'); // 지도를 표시할 div
    const center = new kakao.maps.LatLng(33.450701, 126.570667); //지도의 중심 좌표(내 위치/검색한 지역)
    const options = {
      center,
      level: 3 //지도 확대 레벨
    };
    const map = new kakao.maps.Map(node, options); // 지도 생성

    await delay(500); // 0.5초 기다리고 다음 마커 찍음
  });
};
