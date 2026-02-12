document.addEventListener("DOMContentLoaded", () => {

  const forgotPwForm = document.querySelector("#forgotPwForm");
  const userEmail = document.querySelector("#userEmail");
  const userName = document.querySelector("#userName");

  forgotPwForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const forgotUser = {
      uemail: userEmail.value,
      uname: userName.value
    };

    const response = await fetch('http://127.0.0.1:8081/api/common/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(forgotUser)
    });

    const json = await response.json();
    console.log(json);

    if (response.ok) {
      alert("메세지가 전송되었습니다.");
      window.location.href = "/index.html"; // 탈퇴 후 메인으로 이동
      localStorage.removeItem("user");
    } else {
      alert("오류 발생: " + result.message);
    }

    // console.log(forgotUser);

  });

});


