const script = document.createElement("script");
script.src = "http://dapi.kakao.com/v2/maps/sdk.js?appkey=b4bdeafb28756e12666ef97753a76a99&autoload=false&libraries=clusterer,services&";
document.head.appendChild(script);
script.onload = () => {
  kakao.maps.load(() => {
    const node = document.getElementById('mapContainer'); // 지도를 표시할 div
    const center = new kakao.maps.LatLng(33.450701, 126.570667); //지도의 중심 좌표(내 위치/검색한 지역)
    const options = {
      center,
      level: 3 //지도 확대 레벨
    };
    const map = new kakao.maps.Map(node, options); // 지도 생성

    // ----------마커찍기----------
    // 마커를 표시할 위치와 title 객체 배열
    var positions = [
        {
            title: '카카오', 
            latlng: new kakao.maps.LatLng(33.450705, 126.570677)
        },
        {
            title: '생태연못', 
            latlng: new kakao.maps.LatLng(33.450936, 126.569477)
        },
        {
            title: '텃밭', 
            latlng: new kakao.maps.LatLng(33.450879, 126.569940)
        },
        {
            title: '근린공원',
            latlng: new kakao.maps.LatLng(33.451393, 126.570738)
        }
    ];

    // 마커 이미지의 이미지 주소입니다
    // var imageSrc = "https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/markerStar.png"; 
        
    for (var i = 0; i < positions.length; i ++) {
        
        // 마커 이미지의 이미지 크기 입니다
        // var imageSize = new kakao.maps.Size(24, 35); 
        
        // 마커 이미지를 생성합니다    
        // var markerImage = new kakao.maps.MarkerImage(imageSrc, imageSize); 
        
        // 마커를 생성합니다
        var marker = new kakao.maps.Marker({
            map: map, // 마커를 표시할 지도
            position: positions[i].latlng, // 마커를 표시할 위치
            title : positions[i].title // 마커의 타이틀, 마커에 마우스를 올리면 타이틀이 표시됩니다
            // image : markerImage // 마커 이미지 
        });
    }

    // -----마커 한 개 표시
    // // 마커가 표시될 위치입니다 
    // var markerPosition  = new kakao.maps.LatLng(33.450701, 126.570667); 

    // // 마커를 생성합니다
    // var marker = new kakao.maps.Marker({
    //     position: markerPosition
    // });

    // // 마커가 지도 위에 표시되도록 설정합니다
    // marker.setMap(map);

    // // 아래 코드는 지도 위의 마커를 제거하는 코드입니다
    // // marker.setMap(null);  

  });
};
