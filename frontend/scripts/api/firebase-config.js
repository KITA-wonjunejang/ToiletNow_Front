// Firebase 앱 자체를 초기화하기 위한 핵심 모듈
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
// Firebase 인증(Auth) 관련 기능들
import { 
    getAuth, // Firebase 인증 객체 생성
    setPersistence, // 로그인 상태를 어디에 저장할지 설정하는 함수
    // 로그인 정보를 브라우저 localStorage에 저장 => 즉 새로고침/브라우저 종료 후에도 로그인 유지됨
    browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// config.js에서 가져오기
import { firebaseConfig } from './config.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

setPersistence(auth, browserLocalPersistence)
    .then(() => {
        console.log('✅ Firebase 인증 지속성 설정 완료');
    })
    .catch((error) => {
        console.error('❌ 인증 지속성 설정 오류:', error);
    });

export { auth };