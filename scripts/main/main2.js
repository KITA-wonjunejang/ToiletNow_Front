import renderMain from '../main/mainRender.js';
import * as kmap from '../api/map.js';

// js로 화면 동적 렌더링
renderMain();

// 화면에 맵 세팅
kmap.initMap();

// 지역명 검색 필터
document.querySelector("#regionFilterInput").addEventListener("keyup", async (e) => {
  if (e.key == "Enter") {
    try {
        console.log('엔터로 마커 표시');
        await selectFilter();
    } catch (err) {
      console.error(`${e.target.value}의 화장실 정보를 받아오지 못했습니다.`, err);
    }
  }
});


/**
 * 버튼 클릭이벤트
 */
document.querySelectorAll('button').forEach(b => 
  b.addEventListener('click', async e => {
    if(e.currentTarget.id == 'gpsBtn')
        document.querySelector('#regionFilterInput').value = '';

    await selectFilter();
}));

/**
 * 필터링
 */
const selectFilter = async () => {
    let selectedFilter = {
        "별점": false,
        "기저귀 교환대": false,
        "안심": false,
        "장애인용": false
    };

    // 필터링
    const filterMap = {
        "안심": (item) => item.talarm === "Y" && item.tcctv === "Y",
        "장애인용": (item) => item.tdisabled === "Y",
        "기저귀 교환대": (item) => item.tdiaper === "Y"
    };

    document.querySelectorAll("#filterContainer input").forEach((node, idx) => {
        const state = node.nextElementSibling.textContent.trim(); // 클릭한 버튼 명칭(ex. 별점, 안심) = 객체 key
        selectedFilter[state] = node.checked; // 체크 여부를 value값으로 넣어줌
    });

    // 선택한 필터만 (["별점", "기저귀 교환대", "장애인용"])
    const activeFilters = Object.keys(selectedFilter).filter((key) => selectedFilter[key]);

    try {
        let region = document.querySelector('#regionFilterInput').value;
        let [lat, lon] = 
        region ? // 지역명을 입력했으면
        await kmap.getPosition(false, region) : // 지역의 좌표
        await kmap.getPosition(); // 안했으면 현재 위치의 좌표
        
        const json = await kmap.getToiletJson(lat, lon);

        kmap.moveTo(lat, lon);

        if (activeFilters.length == 0) { // 선택한 필터 없으면 전체 렌더링
            await kmap.displayAllMarker(json);
        }else{ // 선택한 필터 있을 때

            /**
             * filter: 조건에 부합하는 모든 요소를 포함하는 배열을 리턴.
                every: 모든 요소가 조건을 충족하면 true, 아니면 false를 리턴 (하나라도 만족 못 하면 false)
            */
            
            let filterResult = json.filter(item =>
                activeFilters.every(key => {
                    if(!filterMap[key]) return true; // 별점은 따로 필터링 안하니까 넘김
                    return filterMap[key](item);
                })
            );

            await kmap.displayAllMarker(filterResult);
        }
    } catch (err) {
        console.log("정보를 불러올 수 없습니다.", err);
    }
};