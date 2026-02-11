console.log('🔥 auth.js 로드됨');

import { auth } from './firebase-config.js';
import {
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const provider = new GoogleAuthProvider();
provider.setCustomParameters({
    prompt: 'select_account'
});

// [수정] 클래스(.)가 아니라 ID를 가져오도록 수정 
const googleLoginBtn = document.getElementById('googleLoginBtn'); 

const logoutLink = document.getElementById('logoutLink');
const unlinkAccountBtn = document.getElementById('unlinkAccountBtn');

const loginSection = document.getElementById('loginSection');
const userSection = document.getElementById('userSection');

const welcomeMessage = document.getElementById('welcomeMessage');
const userEmail = document.getElementById('userEmail');
const userPhoto = document.getElementById('userPhoto');

/*
   로그인 버튼
*/
if (googleLoginBtn) { // 요소가 있을 때만 이벤트 연결
    googleLoginBtn.addEventListener('click', async () => {
        console.log('🟢 구글 로그인 버튼 클릭됨!'); // 클릭 확인용 로그

        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            console.log('✅ Firebase 로그인 성공:', user);

            const userData = {
                socialId: user.uid,
                email: user.email,
                userName: user.displayName,
                profilePhoto: user.photoURL,
                provider: 'GOOGLE',
                ussocial: 'Y'
            };

            console.log('📤 전송 데이터:', userData);

            await saveUserToServer(userData);

        } catch (error) {
            console.error('❌ 로그인 실패:', error);
            // 팝업을 닫았을 때 등 에러 처리를 위해 alert는 상황에 따라 생략 가능
            if (error.code !== 'auth/popup-closed-by-user') {
                alert('로그인 중 오류가 발생했습니다: ' + error.message);
            }
        }
    });
} else {
    console.warn("⚠️ googleLoginBtn 버튼을 찾을 수 없습니다.");
}

/*
   Firebase 로그인 상태 감지
*/
onAuthStateChanged(auth, async (user) => {
    if (user) {
        console.log('🔐 로그인 유지 상태:', user.email);

        // UI 요소가 확실히 로드되었는지 확인 후 처리
        if (loginSection && userSection) {
            loginSection.classList.add('hidden');
            userSection.classList.remove('hidden');
        }

        if (welcomeMessage) welcomeMessage.textContent = `환영합니다, ${user.displayName}님`;
        if (userEmail) userEmail.textContent = user.email;
        if (userPhoto) userPhoto.src = user.photoURL || '../../assets/images/default_profile.png';

        // ⭐ 로컬스토리지에서 ussocial 확인
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo) {
            console.log('📦 저장된 ussocial:', userInfo.ussocial);
        }

    } else {
        console.log('🔓 로그아웃 상태');

        if (loginSection && userSection) {
            loginSection.classList.remove('hidden');
            userSection.classList.add('hidden');
        }

        // ⭐ 로그아웃 시 로컬스토리지 정리
        localStorage.removeItem('userInfo');
    }
});

/*
   서버에 사용자 저장 (기존 로직 유지)
*/
async function saveUserToServer(userData) {
    const API_BASE_URL = 'http://127.0.0.1:8081/api';

    try {
        console.log('📤 서버 로그인 요청 진입'); // 함수 호출 확인

        const response = await fetch(`${API_BASE_URL}/common/social-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(userData)
        });

        const result = await response.json();
        console.log('📥 서버 응답:', result);

        // ⭐ 로그인 성공 시 로컬스토리지에 저장
        if (result.success || result.code === 200) { // success 필드나 status 확인
             const serverData = result.data || {};
             
             const userInfo = {
                userId: serverData.userId,
                userName: serverData.userName || userData.userName,
                email: serverData.email || userData.email,
                ussocial: serverData.ussocial || 'Y',
                isNewUser: serverData.isNewUser
            };

            localStorage.setItem('userInfo', JSON.stringify(userInfo));
            console.log('✅ 로컬스토리지 저장 완료:', userInfo);
            
            // 화면 강제 갱신이 필요하다면 reload (선택사항)
            // location.reload(); 
        }

    } catch (error) {
        console.error('❌ 서버 저장 실패 (백엔드가 켜져있는지 확인하세요):', error);
    }
}

/*
   로그아웃
*/
logoutLink?.addEventListener('click', async (e) => {
    e.preventDefault();

    if (!confirm('로그아웃 하시겠습니까?')) return;

    try {
        // 백엔드 세션 로그아웃 시도 (실패해도 파이어베이스 로그아웃은 진행)
        try {
             await fetch('http://127.0.0.1:8081/api/common/logout', {
                method: 'POST',
                credentials: 'include'
            });
        } catch(err) {
            console.log('백엔드 로그아웃 통신 에러(무시 가능):', err);
        }

        await signOut(auth);

        localStorage.removeItem('userInfo');
        alert('로그아웃 완료');
        
        // 경로 재설정 (현재 폴더 위치 고려)
        location.href = "../../index.html"; 

    } catch (error) {
        console.error('❌ 로그아웃 오류:', error);
    }
});

/*
   연동 해제 (회원 탈퇴)
*/
unlinkAccountBtn?.addEventListener('click', async () => {
    if (!confirm('⚠️ 정말로 연동을 해제하시겠습니까?\n모든 데이터가 삭제됩니다.')) return;

    try {
        const response = await fetch(
            'http://127.0.0.1:8081/api/common/delete-user/social',
            {
                method: 'DELETE',
                credentials: 'include'
            }
        );

        const result = await response.json();

        if (response.ok && (result.success || result.code === 200)) {
            await signOut(auth);
            localStorage.removeItem('userInfo');
            alert('탈퇴 및 연동 해제가 완료되었습니다.');
            location.href = "../../index.html";
        } else {
            alert(result.message || '탈퇴 처리에 실패했습니다.');
        }

    } catch (error) {
        console.error('❌ 탈퇴 오류:', error);
        alert('서버와 통신 중 오류가 발생했습니다.');
    }
});