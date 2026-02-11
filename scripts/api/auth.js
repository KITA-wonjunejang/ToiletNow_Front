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

const googleLoginBtn = document.querySelector('.googleLoginBtn');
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
googleLoginBtn?.addEventListener('click', async () => {
    console.log('🟢 구글 로그인 버튼 클릭');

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
        window.location.href = "/index.html";
        window.location.href = "/index.html";

    } catch (error) {
        console.error('❌ 로그인 실패:', error);
        alert('로그인 중 오류가 발생했습니다.');
    }
});

/*
   Firebase 로그인 상태 감지
*/
onAuthStateChanged(auth, async (user) => {
    if (user) {
        console.log('🔐 로그인 유지 상태');

        // 서버 세션 확인
        const isServerLoggedIn = await checkServerSession();

        if (!isServerLoggedIn) {
            console.log('⚠️ 서버 세션 없음 - 재로그인');
            const userData = {
                socialId: user.uid,
                email: user.email,
                userName: user.displayName,
                profilePhoto: user.photoURL,
                provider: 'GOOGLE',
                ussocial: 'Y'
            };
            await saveUserToServer(userData);
        }

        // UI 업데이트
        if (loginSection && userSection) {
            loginSection.classList.add('hidden');
            userSection.classList.remove('hidden');
        }

        if (welcomeMessage) welcomeMessage.textContent = `환영합니다, ${user.displayName}님`;
        if (userEmail) userEmail.textContent = user.email;
        if (userPhoto) userPhoto.src = user.photoURL;

        // 로컬스토리지 복원
        let userInfo = localStorage.getItem('userInfo');

        if (!userInfo) {
            userInfo = await getUserInfoFromServer();
            if (userInfo) {
                localStorage.setItem('userInfo', JSON.stringify(userInfo));
                console.log('✅ 서버에서 복원:', userInfo);
            }
        } else {
            console.log('📦 로컬스토리지:', JSON.parse(userInfo));
        }

    } else {
        console.log('🔓 로그아웃 상태');

        if (loginSection && userSection) {
            loginSection.classList.remove('hidden');
            userSection.classList.add('hidden');
        }

        localStorage.removeItem('userInfo');
    }
});

/*
   서버 세션 확인
*/
async function checkServerSession() {
    try {
        const response = await fetch('http://127.0.0.1:8081/api/common/me', {
            method: 'GET',
            credentials: 'include'
        });

        const result = await response.json();
        return result.success;

    } catch (error) {
        console.error('❌ 세션 확인 실패:', error);
        return false;
    }
}

/*
   서버에서 사용자 정보 가져오기
*/
async function getUserInfoFromServer() {
    try {
        const response = await fetch('http://127.0.0.1:8081/api/common/me', {
            method: 'GET',
            credentials: 'include'
        });

        const result = await response.json();

        if (result.success && result.data) {
            return {
                userId: result.data.userId,
                userName: result.data.uname,
                email: result.data.uemail,
                ussocial: result.data.ussocial,
                nickname: result.data.unickname,
                picture: result.data.upicture
            };
        }

        return null;

    } catch (error) {
        console.error('❌ 사용자 정보 조회 실패:', error);
        return null;
    }
}

/*
   서버에 사용자 저장
*/
async function saveUserToServer(userData) {
    try {
        console.log('📤 서버 로그인 요청:', userData);

        const response = await fetch('http://127.0.0.1:8081/api/common/social-login', {
            const response = await fetch('http://127.0.0.1:8081/api/common/social-login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(userData)
            });

            const result = await response.json();
            console.log('📥 서버 응답:', result);

            // 로컬스토리지 저장
            if(result.success && result.data) {
                const user = {
                    const user = {
                        userId: result.data.userId,
                        userName: result.data.userName,
                        email: result.data.email,
                        ussocial: result.data.ussocial,
                        ussocial: result.data.ussocial,
                        isNewUser: result.data.isNewUser
                    };

                    localStorage.setItem('user', JSON.stringify(user));
                    console.log('✅ 로컬스토리지 저장:', user);
                    localStorage.setItem('user', JSON.stringify(user));
                    console.log('✅ 로컬스토리지 저장:', user);
                }

            } catch (error) {
                console.error('❌ 서버 저장 실패:', error);
            }
    }

/*
   로그아웃
*/
logoutLink?.addEventListener('click', async (e) => {
        e.preventDefault();

        if (!confirm('로그아웃 하시겠습니까?')) return;

        try {
            await fetch('http://127.0.0.1:8081/api/common/logout', {
                method: 'POST',
                credentials: 'include'
            });

            await signOut(auth);
            localStorage.removeItem('user');

            alert('로그아웃 완료');

            window.location.href = "/index.html";
            window.location.href = "/index.html";
        } catch (error) {
            console.error('❌ 로그아웃 오류:', error);
            localStorage.removeItem('userInfo');
        }
    });

    /*
       연동 해제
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

            if (response.ok && result.success) {
                await signOut(auth);
                localStorage.removeItem('userInfo');
                alert('탈퇴 완료');
                localStorage.removeItem("user");
            } else {
                alert(result.message || '탈퇴 실패');
            }

        } catch (error) {
            console.error('❌ 탈퇴 오류:', error);
        }
    });