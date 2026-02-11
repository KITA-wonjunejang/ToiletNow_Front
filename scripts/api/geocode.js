// type
// api_key 
const KAKAO_KEY = "ecb803f80c29132aa902829bf1519d14";
// 카카오 
export let geocode = async (city) => {
    const URL = `https://dapi.kakao.com/v2/local/search/address.json?query=${city}`;
    const response = await fetch(URL, {
        "method": "post",
        "headers": {
            "Authorization": `KakaoAK ${KAKAO_KEY}`
        }
    });
    const json = await response.json();
    // console.log(json.documents[0]);
    const kakao = json.documents[0];

    // if (!kakao?.road_address) return null;

    // console.log(kakao.road_address, kakao.road_address.y, kakao.road_address.x, kakao.road_address.region_3depth_name);
    // console.log(kakao);
    return kakao;
};
// 화면 처리
// 이벤트 처리 
// LCTN_ROAD_NM_ADDR안에 있는 주소를 인자로 넣기!
// geocode("대구광역시 군위군 소보면 송원리 689-5");
// geocode("서울특별시 노원구 노원로 49");
// geocode("서울특별시 강남구 테헤란로 146");
// geocode("서울특별시 강남구 역삼동 735-3");
// geocode("서울특별시 언주로85길 13(역삼동)");
// 현재 위치, 위치 정보 제공에 동의해야하고 정확도가 좀 떨어지는듯함
// navigator.geolocation.getCurrentPosition((position) => console.log(position.coords.latitude, position.coords.longitude));
