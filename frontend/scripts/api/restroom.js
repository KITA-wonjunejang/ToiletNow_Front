const RESTROOM_ENDPOINT = "https://apis.data.go.kr/1741000/public_restroom_info/info?"; // /info와 /history가 있음을 주의
const NUMOFROWS = "100"; // 데이터 몇개까지 가져올건지 (필수)
const serviceKey = "52910c2e15a4c77f5ee7ad9818b743b240f83d6140c1911ada15cfd1dce288e7";
// const ADRESS = "역삼동"; // 소재지도로명주소

// console.log(RESTROOM_URL); // 콘솔에 찍히는 url 

const callAPI = async (url) => {
    const response = await fetch(url);
    const json = await response.json();
    return json;
}; // 재활용 하려고 이렇게 만들었는데 재활용은 안함

// &cond[LCTN_ROAD_NM_ADDR::LIKE]=${encodeURIComponent(ADRESS)} => 특정 동네 값 가져오는 방법인데, 인코딩 필수
// => 특정 동네의 값을 가져오고 싶으면 아래의 RETROOM_URL 뒤에 붙이고 위에 const ADRESS의 값을 수정해 주세요
const callRestroom = async (pageNo) => {
    // 요청 url
    const RESTROOM_URL = `${RESTROOM_ENDPOINT}serviceKey=${serviceKey}&pageNo=${pageNo}&numOfRows=${NUMOFROWS}`;
    // json 데이터 저장 , [{}, {}...] 이런 형태 
    const data = await callAPI(RESTROOM_URL);
    // data -> response -> body -> items -> item 의 값을 가져오기 
    const jsondata = data.response.body.items.item;
    // 실행된거 콘솔에 찍기
    console.log(`실행 번호 : ${pageNo}, 가져온 값의 길이 ${jsondata.length}`);
    // 값 리턴 
    return jsondata;
};
export let items = [];

// 특정 범위 설정해서 가져오기, 호출 부분 index만 값 수정하면 됩니다 
// 주의 값 저장이 [ [{}, {}, ... {}] , [{}, {}, ... {}], .. ] 이런식으로 저장됩니다
const getRestroom = async (index) => {
    items = [];
    for (let i = 1; i <= index; i++) {
        const item = await callRestroom(i);
        items = [...items, ...item];
    }
};

await getRestroom(5); // 1 페이지부터 5페이지(포함)

// 모든 api 데이터 조회
// let flag: boolean = true;
// while (flag) {
//   const item = await callRestroom();
//   items = [...items, item];
//   if (item.length != 100) {
//     flag = false;
//   }
// }
