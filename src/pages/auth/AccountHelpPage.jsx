import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { findId, resetPassword, sendEmailCode, verifyEmailCode } from "../../api/auth";
import LoginHeader from "./LoginHeader";
import LoginFooter from "./LoginFooter";

import searchIcon from "../../assets/search.svg";
import keyRoundIcon from "../../assets/key-round.svg";
import checkCircleIcon from "../../assets/check-circle.svg";
import messageQuestionIcon from "../../assets/message-circle-question.svg";
import checkIcon from "../../assets/check.svg";

// 이메일 일부를 가려서 보여줍니다. (예: mo***@example.com)
function maskEmail(email) {
  const [local = "", domain = ""] = String(email).split("@");
  return `${local.slice(0, 2)}${"*".repeat(Math.max(local.length - 2, 1))}@${domain}`;
}


// 비밀번호 입력 눈 아이콘
function EyeIcon({ visible }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px]"
    >
      {visible ? (
        <>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="m3 3 18 18" />
          <path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a15 15 0 0 1-3.1 3.8" />
          <path d="M6.2 6.2C3.5 8.1 2 12 2 12s3.6 7 10 7c1.2 0 2.3-.2 3.3-.6" />
        </>
      )}
    </svg>
  );
}

function AccountHelpPage() {
  const [activeTab, setActiveTab] = useState("id");

  // 본인 인증 정보
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [verificationCode, setVerificationCode] = useState("");

  // 발송된 인증번호와 남은 시간
  const [sentCode, setSentCode] = useState("");
  // 서버 연동: 인증번호를 보낸 이메일, 인증 후 받는 재설정 토큰, 요청 중 표시
  const [foundEmail, setFoundEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  // 인증 상태
  const [verificationStatus, setVerificationStatus] = useState("idle");
  const [foundId, setFoundId] = useState("");

  // 비밀번호 정보
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [showPasswordError, setShowPasswordError] = useState(false);
  const [passwordResetDone, setPasswordResetDone] = useState(false);

  // 2분 카운트다운
  useEffect(() => {
    if (
      !sentCode ||
      remainingSeconds <= 0 ||
      verificationStatus === "success"
    ) {
      return;
    }

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [sentCode, remainingSeconds, verificationStatus]);

  // 시간이 끝나면 인증번호 만료 처리
  useEffect(() => {
    if (
      sentCode &&
      remainingSeconds === 0 &&
      verificationStatus !== "success"
    ) {
      setVerificationStatus("expired");
    }
  }, [sentCode, remainingSeconds, verificationStatus]);

  // 휴대폰 번호에 숫자만 남기고 자동 하이픈 적용
  const formatPhoneNumber = (value) => {
    const numbers = value.replace(/\D/g, "").slice(0, 11);

    if (numbers.length <= 3) {
      return numbers;
    }

    if (numbers.length <= 7) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    }

    return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7)}`;
  };

  // 타이머 표시 형식
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(
      2,
      "0",
    )}`;
  };

  // 이름 또는 휴대폰 번호가 변경되면 기존 인증 초기화
  const resetVerification = () => {
    setFoundEmail("");
    setResetToken("");
    setSentCode("");
    setVerificationCode("");
    setRemainingSeconds(0);
    setVerificationStatus("idle");
    setFoundId("");
  };

  // 인증번호 발송
  const handleSendCode = async () => {
    if (isBusy) return;
    const phoneNumbers = phone.replace(/\D/g, "");

    if (!name.trim()) {
      alert("이름을 입력해 주세요.");
      return;
    }

    if (phoneNumbers.length !== 11) {
      alert("휴대폰 번호 11자리를 입력해 주세요.");
      return;
    }

    setIsBusy(true);
    try {
      // 이름·휴대폰 번호로 가입한 이메일을 찾아, 그 이메일로 인증번호를 보냅니다.
      const account = await findId({ name: name.trim(), number: phoneNumbers });
      await sendEmailCode(account.email);

      setFoundEmail(account.email);
      setResetToken("");
      setSentCode("sent");
      setVerificationCode("");
      setRemainingSeconds(120);
      setVerificationStatus("idle");
      setFoundId("");

      alert(`가입한 이메일(${maskEmail(account.email)})로 인증번호를 보냈어요.`);
    } catch (error) {
      alert(error.message);
    } finally {
      setIsBusy(false);
    }
  };

  // 인증하기
  const handleVerify = async () => {
    if (isBusy) return;
    if (!name.trim() || !phone.trim()) {
      alert("이름과 휴대폰 번호를 입력해 주세요.");
      return;
    }

    if (!sentCode) {
      alert("먼저 인증번호를 받아 주세요.");
      return;
    }

    if (remainingSeconds <= 0) {
      setVerificationStatus("expired");
      return;
    }

    if (!verificationCode.trim()) {
      alert("인증번호를 입력해 주세요.");
      return;
    }

    setIsBusy(true);
    try {
      const result = await verifyEmailCode({
        email: foundEmail,
        code: verificationCode,
      });
      setResetToken(result.resetToken);
      setVerificationStatus("success");

      if (activeTab === "id") {
        setFoundId(foundEmail);
      }
    } catch (error) {
      setVerificationStatus("error");
      setFoundId("");
      if (error.status !== 400 && error.status !== 401 && error.status !== 404) {
        alert(error.message);
      }
    } finally {
      setIsBusy(false);
    }
  };

  // 비밀번호 재설정
  const handleResetPassword = async () => {
    if (isBusy) return;
    if (verificationStatus !== "success") {
      alert("먼저 본인 인증을 완료해 주세요.");
      return;
    }

    if (!password || !confirmPassword) {
      alert("비밀번호를 모두 입력해 주세요.");
      return;
    }

    if (password !== confirmPassword) {
      setShowPasswordError(true);
      return;
    }

    if (password.length < 6 || password.length > 15) {
      alert("비밀번호는 6자 이상 15자 이하로 입력해 주세요.");
      return;
    }

    setShowPasswordError(false);

    setIsBusy(true);
    try {
      await resetPassword({
        resetToken,
        password,
        passwordConfirm: confirmPassword,
      });
      setPasswordResetDone(true);
    } catch (error) {
      alert(error.message);
    } finally {
      setIsBusy(false);
    }
  };

  // 인증 상태에 따른 문구
  const getStatusMessage = () => {
    if (verificationStatus === "success") {
      return "인증이 완료되었어요.";
    }

    if (verificationStatus === "error") {
      return "인증번호가 다릅니다.";
    }

    if (verificationStatus === "expired") {
      return "인증번호 유효시간이 지났습니다.";
    }

    return "인증을 완료해 주세요.";
  };

  const isVerificationError =
    verificationStatus === "error" || verificationStatus === "expired";

  return (
    <>
      <LoginHeader />

      <main className="min-h-[996px] w-full bg-[#FAF9F5] px-5 py-10 font-['Gothic_A1',sans-serif] text-[#20352D]">
        <div className="mx-auto w-full max-w-[940px]">
          {/* 페이지 제목 */}
          <div className="mb-7 px-8">
            <p className="mb-2 text-[11px] font-semibold text-[#537362]">
              ACCOUNT HELP
            </p>

            <h1 className="text-[28px] font-extrabold leading-tight">
              계정 정보를 찾아드릴게요
            </h1>

            <p className="mt-3 text-[11px] text-[#849087]">
              가입할 때 사용한 연락처 또는 이메일로 본인 확인을 진행합니다.
            </p>
          </div>

          {/* 메인 카드 */}
          <section className="min-h-[750px] rounded-[22px] bg-white p-6 shadow-[0_8px_28px_rgba(35,55,43,0.07)] sm:p-8">
            {/* 탭 */}
            <div className="mb-7 flex h-[52px] rounded-xl bg-[#EDF1EC] p-1">
              <button
                type="button"
                onClick={() => setActiveTab("id")}
                className={`flex-1 rounded-lg text-[12px] font-bold transition-colors ${
                  activeTab === "id"
                    ? "bg-white text-[#29483B] shadow-sm"
                    : "text-[#65736B] hover:text-[#29483B]"
                }`}
              >
                아이디 찾기
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("password")}
                className={`flex-1 rounded-lg text-[12px] font-bold transition-colors ${
                  activeTab === "password"
                    ? "bg-white text-[#29483B] shadow-sm"
                    : "text-[#65736B] hover:text-[#29483B]"
                }`}
              >
                비밀번호 재설정
              </button>
            </div>

            <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
              {/* 왼쪽: 본인 인증 */}
              <div>
                <h2 className="mb-2 text-[17px] font-extrabold">
                  연락처로 아이디 찾기
                </h2>

                <p className="mb-5 text-[11px] text-[#89938C]">
                  가입 시 입력한 이름과 휴대폰 번호를 입력해 주세요.
                </p>

                <div className="space-y-4">
                  {/* 이름 */}
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-2 block text-[11px] font-bold"
                    >
                      이름
                    </label>

                    <div className="relative">
                      <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          resetVerification();
                        }}
                        placeholder="이름을 입력해 주세요."
                        className="h-[48px] w-full rounded-xl border border-[#AABBB0] px-3 pr-10 text-[12px] outline-none transition focus:border-[#29483B]"
                      />

                      <img
                        src={checkCircleIcon}
                        alt=""
                        className="absolute right-3 top-1/2 h-[17px] w-[17px] -translate-y-1/2"
                      />
                    </div>
                  </div>

                  {/* 휴대폰 번호 */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label htmlFor="phone" className="text-[11px] font-bold">
                        휴대폰 번호
                      </label>

                      <button
                        type="button"
                        onClick={handleSendCode}
                        className="text-[10px] font-semibold text-[#537362] hover:underline"
                      >
                        인증번호 받기
                      </button>
                    </div>

                    <div className="relative">
                      <input
                        id="phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={13}
                        value={phone}
                        onChange={(e) => {
                          setPhone(formatPhoneNumber(e.target.value));
                          resetVerification();
                        }}
                        placeholder="휴대폰 번호를 입력해 주세요."
                        className="h-[48px] w-full rounded-xl border border-[#AABBB0] px-3 pr-10 text-[12px] outline-none transition focus:border-[#29483B]"
                      />

                      <img
                        src={checkCircleIcon}
                        alt=""
                        className="absolute right-3 top-1/2 h-[17px] w-[17px] -translate-y-1/2"
                      />
                    </div>
                  </div>

                  {/* 인증번호 */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label
                        htmlFor="verificationCode"
                        className="text-[11px] font-bold"
                      >
                        인증번호
                      </label>

                      {sentCode && (
                        <span
                          className={`text-[10px] tabular-nums ${
                            remainingSeconds === 0
                              ? "text-[#D65B5B]"
                              : "text-[#537362]"
                          }`}
                        >
                          {formatTime(remainingSeconds)}
                        </span>
                      )}
                    </div>

                    <div className="relative">
                      <input
                        id="verificationCode"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={verificationCode}
                        onChange={(e) => {
                          setVerificationCode(
                            e.target.value.replace(/\D/g, "").slice(0, 6),
                          );

                          if (
                            verificationStatus === "error" ||
                            verificationStatus === "success"
                          ) {
                            setVerificationStatus("idle");
                            setFoundId("");
                          }
                        }}
                        placeholder="인증번호를 입력해 주세요."
                        className="h-[48px] w-full rounded-xl border border-[#AABBB0] px-3 pr-10 text-[12px] outline-none transition focus:border-[#29483B]"
                      />

                      <img
                        src={checkCircleIcon}
                        alt=""
                        className="absolute right-3 top-1/2 h-[17px] w-[17px] -translate-y-1/2"
                      />
                    </div>

                    <p
                      className={`mt-2 text-[10px] ${
                        verificationStatus === "expired"
                          ? "text-[#D65B5B]"
                          : "text-[#89938C]"
                      }`}
                    >
                      {verificationStatus === "expired"
                        ? "인증번호 유효시간이 지났습니다."
                        : verificationStatus === "success"
                          ? "인증번호가 확인되었습니다."
                          : "인증번호를 입력해 주세요."}
                    </p>
                  </div>

                  {/* 인증 버튼 */}
                  <button
                    type="button"
                    onClick={handleVerify}
                    className="mt-2 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#29483B] text-[12px] font-bold text-white transition hover:bg-[#203A30]"
                  >
                    {activeTab === "id" ? "아이디 확인하기" : "인증하기"}

                    {activeTab === "id" && (
                      <img
                        src={searchIcon}
                        alt=""
                        className="h-[15px] w-[15px] brightness-0 invert"
                      />
                    )}
                  </button>
                </div>
              </div>

              {/* 오른쪽: 인증 결과 및 비밀번호 */}
              <div className="flex flex-col gap-4">
                {/* 인증 상태 카드 */}
                <div
                  className={`rounded-[18px] p-5 transition-colors ${
                    isVerificationError ? "bg-[#FCEEEE]" : "bg-[#EDF2EC]"
                  }`}
                >
                  <div className="mb-5 flex items-center gap-3">
                    {/* 인증 전에는 아이콘 숨김 */}
                    {verificationStatus !== "idle" && (
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                          verificationStatus === "success"
                            ? "bg-[#29483B]"
                            : "bg-[#C94A4A]"
                        }`}
                      >
                        {verificationStatus === "success" ? (
                          <img
                            src={checkIcon}
                            alt=""
                            className="h-[17px] w-[17px]"
                          />
                        ) : (
                          <span className="text-[19px] font-bold text-white">
                            !
                          </span>
                        )}
                      </div>
                    )}

                    <div>
                      <h3
                        className={`text-[13px] font-extrabold ${
                          isVerificationError
                            ? "text-[#C94A4A]"
                            : "text-[#20352D]"
                        }`}
                      >
                        {getStatusMessage()}
                      </h3>

                      <p
                        className={`mt-1 text-[10px] ${
                          isVerificationError
                            ? "text-[#C07878]"
                            : "text-[#87938A]"
                        }`}
                      >
                        {verificationStatus === "success"
                          ? "입력한 정보와 일치하는 계정을 확인했습니다."
                          : verificationStatus === "error"
                            ? "인증번호를 다시 확인해 주세요."
                            : verificationStatus === "expired"
                              ? "인증번호를 다시 발급받아 주세요."
                              : "입력한 정보로 본인 확인을 진행해 주세요."}
                      </p>
                    </div>
                  </div>

                  {/* 아이디 찾기 결과 */}
                  {activeTab === "id" && (
                    <div className="rounded-xl bg-white p-4">
                      <p className="mb-2 text-[10px] text-[#89938C]">
                        가입된 아이디
                      </p>

                      <p className="break-all text-[16px] font-extrabold text-[#29483B]">
                        {verificationStatus === "success"
                          ? foundId
                          : "본인 인증 후 아이디가 표시됩니다."}
                      </p>

                      {verificationStatus === "success" && (
                        <p className="mt-2 text-[10px] text-[#A0AAA2]">
                          가입된 계정을 확인했습니다.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* 비밀번호 재설정 */}
                {activeTab === "password" && (
                  <div className="rounded-[18px] bg-[#F7F3E8] p-5">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EFE7D4]">
                        <img
                          src={keyRoundIcon}
                          alt=""
                          className="h-[18px] w-[18px]"
                        />
                      </div>

                      <h3 className="text-[13px] font-extrabold">
                        비밀번호를 잊으셨나요?
                      </h3>
                    </div>

                    <p className="mb-4 text-[10px] leading-[1.8] text-[#7D887F]">
                      본인 인증을 완료한 후 새로운 비밀번호를 입력해 주세요.
                    </p>

                    <div className="space-y-4">
                      {/* 새 비밀번호 */}
                      <div>
                        <label
                          htmlFor="password"
                          className="mb-2 block text-[11px] font-bold"
                        >
                          변경할 비밀번호
                        </label>

                        <div className="relative">
                          <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              setPasswordResetDone(false);
                              setShowPasswordError(false);
                            }}
                            placeholder="비밀번호 입력"
                            className="h-[48px] w-full rounded-xl border border-[#DDE3DC] bg-white px-3 pr-11 text-[12px] outline-none transition focus:border-[#29483B]"
                          />

                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword ? "비밀번호 숨기기" : "비밀번호 보기"
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D887F]"
                          >
                            <EyeIcon visible={showPassword} />
                          </button>
                        </div>
                      </div>

                      {/* 비밀번호 재입력 */}
                      <div>
                        <label
                          htmlFor="confirmPassword"
                          className="mb-2 block text-[11px] font-bold"
                        >
                          비밀번호 재입력
                        </label>

                        <div className="relative">
                          <input
                            id="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => {
                              setConfirmPassword(e.target.value);
                              setPasswordResetDone(false);
                              setShowPasswordError(false);
                            }}
                            placeholder="비밀번호 재입력"
                            className={`h-[48px] w-full rounded-xl border bg-white px-3 pr-11 text-[12px] outline-none transition ${
                              showPasswordError
                                ? "border-[#D65B5B] focus:border-[#D65B5B]"
                                : "border-[#DDE3DC] focus:border-[#29483B]"
                            }`}
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword((prev) => !prev)
                            }
                            aria-label={
                              showConfirmPassword
                                ? "비밀번호 숨기기"
                                : "비밀번호 보기"
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D887F]"
                          >
                            <EyeIcon visible={showConfirmPassword} />
                          </button>
                        </div>

                        {showPasswordError && (
                          <p className="mt-2 text-[11px] font-medium text-[#D65B5B]">
                            비밀번호가 다릅니다.
                          </p>
                        )}
                      </div>

                      {/* 재설정 버튼 */}
                      <button
                        type="button"
                        onClick={handleResetPassword}
                        disabled={passwordResetDone}
                        className={`mt-2 h-[52px] w-full rounded-xl text-[12px] font-bold text-white transition ${
                          passwordResetDone
                            ? "cursor-default bg-[#537362]"
                            : "bg-[#29483B] hover:bg-[#203A30]"
                        }`}
                      >
                        {passwordResetDone
                          ? "비밀번호를 재설정하였습니다"
                          : "비밀번호 재설정"}
                      </button>
                    </div>
                  </div>
                )}

                {/* 고객센터 안내 */}
                <div
                  className={`flex min-h-[44px] items-center gap-3 rounded-xl border border-[#E3EAE3] px-4 py-2 ${
                    activeTab === "id" ? "mt-auto" : ""
                  }`}
                >
                  <img
                    src={messageQuestionIcon}
                    alt=""
                    className="h-[17px] w-[17px] shrink-0"
                  />

                  <p className="text-[10px] text-[#7D887F]">
                    인증 수단을 사용할 수 없다면 고객센터로 문의해 주세요.
                  </p>
                </div>
              </div>
            </div>

            {/* 로그인으로 돌아가기 */}
            <div className="mt-7 text-center">
              <Link
                to="/login"
                className="text-[11px] font-bold text-[#29483B] hover:underline"
              >
                ← 로그인으로 돌아가기
              </Link>
            </div>
          </section>
        </div>
      </main>

      <LoginFooter />
    </>
  );
}

export default AccountHelpPage;
