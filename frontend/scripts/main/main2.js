kakao.maps.load(async() => {
    // json 문자열 받아오기


    // 카카오맵 렌더링
    // https://apis.map.kakao.com/web/sample/geolocationMarker/ : 현재 위치 표시
    //1. 지도 생성
    var container = document.getElementById('mapContainer');
    var options = {
        center: new kakao.maps.LatLng(33.450701, 126.570667),  // 지도의 중심좌표
        level: 3
    };

    var map = new kakao.maps.Map(container, options); // 지도 생성

    // 2. 사용자의 접속위치를 얻어오고 접속위치에 마커 생성
    // HTML5의 geolocation으로 사용할 수 있는지 확인합니다 
    // if (navigator.geolocation) {

    //     // GeoLocation을 이용해서 접속 위치를 얻어옵니다
    //     navigator.geolocation.getCurrentPosition(function(position) {
            
    //         var lat = position.coords.latitude, // 위도
    //             lon = position.coords.longitude; // 경도
            
    //         var markerPosition = new kakao.maps.LatLng(lat, lon); // 마커가 표시될 위치를 geolocation으로 얻어온 좌표로 생성합니다
    //         
    //     });
    // } else { // HTML5의 GeoLocation을 사용할 수 없을때 마커 표시 위치와 인포윈도우 내용을 설정합니다
        
    //     var markerPosition = new kakao.maps.LatLng(33.450701, 126.570667);
    // }


    // 3. 마커 표시 (여러개)
    // 마커를 표시할 위치와 title 객체 배열입니다 
    // title: pos.tname,
    // lat: pos.tlat,
    // lot: pos.tlot
    // var positions = [
    //     {
    //         title: positions.tname, 
    //         latlng: new kakao.maps.LatLng(33.450705, 126.570677)
    //     },
    //     {
    //         title: '생태연못', 
    //         latlng: new kakao.maps.LatLng(33.450936, 126.569477)
    //     },
    //     {
    //         title: '텃밭', 
    //         latlng: new kakao.maps.LatLng(33.450879, 126.569940)
    //     },
    //     {
    //         title: '근린공원',
    //         latlng: new kakao.maps.LatLng(33.451393, 126.570738)
    //     }
    // ];

    // 마커가 표시될 위치입니다 (기준점)
    var markerPosition  = new kakao.maps.LatLng(33.450701, 126.570667); 

    for (var i = 0; i < positions.length; i ++) {
        // 딜레이 함수
        const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
        
        // 마커를 생성합니다
        var marker = new kakao.maps.Marker({
            map: map, // 마커를 표시할 지도
            position: new kakao.maps.LatLng(positions[i].tlat, positions[i].tlot), // 마커를 표시할 위치
            title : positions[i].tname // 마커의 타이틀, 마커에 마우스를 올리면 타이틀이 표시됩니다
        });
        await delay(500); // 0.5초 기다리고 다음 마커 찍음
    }

    // 지도 중심좌표를 접속위치로 변경합니다
    // map.setCenter(locPosition);
})