// 반드시 main.js 먼저 실행 해주세요!

const script = document.createElement("script");
script.src = "http://dapi.kakao.com/v2/maps/sdk.js?appkey=b4bdeafb28756e12666ef97753a76a99&autoload=false&libraries=clusterer,services&";
document.head.appendChild(script);
script.onload = () => {
  kakao.maps.load(() => {
    const node = document.getElementById('mapContainer'); // 지도를 표시할 div
    const center = new kakao.maps.LatLng(37.50802, 127.062835);
    const options = {
      center,
      level: 3
    };
    const map = new kakao.maps.Map(node, options);;
  });
};
