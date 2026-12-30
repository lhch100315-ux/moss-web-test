import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import usagi from "../../assets/usagi.png";
import { getAssetUrl } from "../../api/client";
import {
  deleteAccount,
  deleteProfilePhoto,
  getProfile,
  logout,
  updateProfile,
  uploadProfilePhoto,
} from "../../api/auth";

// 서버는 비밀번호를 6~15자로 받아요.
const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,15}$/;
const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MENU = [
  { id: "profile", label: "프로필 정보", icon: "○" },
  { id: "contact", label: "연락처", icon: "•" },
  { id: "password", label: "비밀번호 변경", icon: "•" },
  { id: "logout", label: "로그아웃", icon: "•" },
  { id: "withdraw", label: "회원 탈퇴", icon: "×", danger: true },
];

const fieldClass =
  "h-[52px] w-full rounded-[14px] border border-[#dde4de] bg-white px-4 text-[14px] text-[#18271f] outline-none transition placeholder:text-[#8b978f] focus:border-[#4f705e] read-only:bg-[#f5f7f4] read-only:text-[#5d6b63]";

function Card({ id, title, desc, tone = "white", children }) {
  const toneClass = tone === "sand" ? "bg-[#f1e7d4]" : "border border-[#dde4de] bg-white";
  return (
    <section id={id} className={`flex scroll-mt-28 flex-col gap-[18px] rounded-[24px] p-6 ${toneClass}`}>
      <h2 className="text-[20px] font-extrabold text-[#18271f]">{title}</h2>
      {desc && <p className="-mt-2 text-[12px] leading-[1.55] text-[#5d6b63]">{desc}</p>}
      {children}
    </section>
  );
}

function Field({ label, action, hint, hintTone, children }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-[7px]">
      <div className="flex items-center gap-2">
        <label className="text-[13px] font-bold text-[#18271f]">{label}</label>
        {action}
      </div>
      {children}
      {hint && (
        <p
          className={`text-[11px] leading-[1.45] ${
            hintTone === "error"
              ? "text-[#c95b4a]"
              : hintTone === "ok"
                ? "text-[#4f705e]"
                : "text-[#8b978f]"
          }`}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

function LinkButton({ children, ...props }) {
  return (
    <button
      type="button"
      className="text-[12px] font-bold text-[#4f705e] hover:underline"
      {...props}
    >
      · {children}
    </button>
  );
}

function PrimaryButton({ children, ...props }) {
  return (
    <button
      type="button"
      className="flex min-h-[42px] items-center justify-center rounded-[14px] bg-[#29483b] px-[17px] py-[11px] text-[13px] font-extrabold text-white transition hover:opacity-90"
      {...props}
    >
      {children}
    </button>
  );
}

function OutlineButton({ danger, children, ...props }) {
  return (
    <button
      type="button"
      className={`flex min-h-[42px] items-center justify-center whitespace-pre rounded-[14px] border bg-white px-[17px] py-[11px] text-[13px] font-extrabold transition hover:bg-[#f7f4ec] ${
        danger ? "border-[#9d615a] text-[#9d615a]" : "border-[#dde4de] text-[#29483b]"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}

function Notice({ notice, section }) {
  if (!notice || notice.section !== section) return null;
  return (
    <p
      role={notice.error ? "alert" : "status"}
      className={`text-[12px] font-medium ${notice.error ? "text-[#c95b4a]" : "text-[#5d6b63]"}`}
    >
      {notice.text}
    </p>
  );
}

export default function ProfileEditPage() {
  const navigate = useNavigate();
  const photoInput = useRef(null);

  const [activeMenu, setActiveMenu] = useState("profile");
  const [notice, setNotice] = useState(null);

  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [photoUrl, setPhotoUrl] = useState(usagi);

  const [email, setEmail] = useState("");
  const [emailEditable, setEmailEditable] = useState(false);
  const [phone, setPhone] = useState("");
  const [saved, setSaved] = useState({ name: "", nickname: "", email: "", number: "" });
  const [isBusy, setIsBusy] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [marketing, setMarketing] = useState(true);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showPw, setShowPw] = useState(false);

  const [withdrawOpen, setWithdrawOpen] = useState(false);

  // 내 정보 불러오기
  useEffect(() => {
    let cancelled = false;
    getProfile()
      .then((profile) => {
        if (cancelled) return;
        setName(profile.name || "");
        setEmail(profile.email || "");
        setPhone(profile.number || "");
        if (profile.profileImageUrl) {
          setPhotoUrl(`${getAssetUrl(profile.profileImageUrl)}?v=${Date.now()}`);
        } else {
          setPhotoUrl(null);
        }
        setNickname(profile.nickname || "");
        if (typeof profile.marketingNotificationsEnabled === "boolean") {
          setMarketing(profile.marketingNotificationsEnabled);
        }
        setSaved({
          name: profile.name || "",
          nickname: profile.nickname || "",
          email: profile.email || "",
          number: profile.number || "",
        });
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 업로드한 사진 미리보기 주소 정리
  useEffect(() => {
    return () => {
      if (photoUrl && photoUrl.startsWith("blob:")) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  function say(section, text, error = false) {
    setNotice({ section, text, error });
  }

  async function handleLogout() {
    await logout();
    navigate("/", { replace: true });
  }

  async function handleWithdraw() {
    if (isBusy) return;
    setIsBusy(true);
    try {
      await deleteAccount();
      navigate("/", { replace: true });
    } catch (error) {
      say("account", error.message, true);
      setIsBusy(false);
    }
  }

  // 서버에 변경 요청 (바뀐 값만 보냅니다)
  async function patchProfile(section, changes, done) {
    if (isBusy) return;
    if (Object.keys(changes).length === 0) {
      say(section, "변경된 내용이 없어요.");
      return;
    }
    setIsBusy(true);
    try {
      await updateProfile(changes);
      say(section, done);
      return true;
    } catch (error) {
      say(section, error.message, true);
    } finally {
      setIsBusy(false);
    }
  }

  function goTo(id) {
    setActiveMenu(id);
    if (id === "logout") {
      handleLogout();
      return;
    }
    if (id === "withdraw") {
      setWithdrawOpen(true);
      document.getElementById("account")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  async function handlePhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      say("profile", "JPG, PNG 파일만 올릴 수 있어요.", true);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      say("profile", "사진은 5MB 이하로 올려 주세요.", true);
      return;
    }
    try {
      await uploadProfilePhoto(file);
      setPhotoUrl(URL.createObjectURL(file));
      say("profile", "프로필 사진을 저장했어요.");
    } catch (error) {
      say("profile", error.message, true);
    }
  }

  async function saveProfile() {
    if (!name.trim()) return say("profile", "이름을 입력해 주세요.", true);
    const length = nickname.trim().length;
    if (length < 2 || length > 16) {
      return say("profile", "닉네임은 2–16자로 입력해 주세요.", true);
    }
    const changes = {};
    if (name.trim() !== saved.name) changes.name = name.trim();
    if (nickname.trim() !== saved.nickname) changes.nickname = nickname.trim();
    const ok = await patchProfile("profile", changes, "프로필을 저장했어요.");
    if (ok) setSaved((prev) => ({ ...prev, name: name.trim(), nickname: nickname.trim() }));
  }

  // 알림 스위치는 누르는 즉시 서버에 저장합니다. 실패하면 되돌립니다.
  async function toggleMarketing() {
    if (isBusy) return;
    const next = !marketing;
    setMarketing(next);
    setIsBusy(true);
    try {
      await updateProfile({ marketingNotificationsEnabled: next });
      say("contact", next ? "알림을 켰어요." : "알림을 껐어요.");
    } catch (error) {
      setMarketing(!next);
      say("contact", error.message, true);
    } finally {
      setIsBusy(false);
    }
  }

  async function removePhoto() {
    if (isBusy) return;
    setIsBusy(true);
    try {
      await deleteProfilePhoto();
      setPhotoUrl(null);
      say("profile", "프로필 사진을 삭제했어요.");
    } catch (error) {
      say("profile", error.message, true);
    } finally {
      setIsBusy(false);
    }
  }

  async function saveContact() {
    if (!EMAIL_RULE.test(email.trim())) {
      return say("contact", "올바른 이메일을 입력해 주세요.", true);
    }
    const number = phone.replace(/[^\d+]/g, "");
    if (!/^\+?\d{10,15}$/.test(number)) {
      return say("contact", "휴대폰 번호는 숫자 10~15자리로 입력해 주세요.", true);
    }
    const changes = {};
    if (email.trim() !== saved.email) changes.email = email.trim();
    if (number !== saved.number) changes.number = number;
    const ok = await patchProfile("contact", changes, "연락처를 저장했어요.");
    if (ok) {
      setSaved((prev) => ({ ...prev, email: email.trim(), number }));
      setEmailEditable(false);
    }
  }

  async function changePassword() {
    if (!currentPw) return say("password", "현재 비밀번호를 입력해 주세요.", true);
    if (!PASSWORD_RULE.test(newPw)) {
      return say("password", "새 비밀번호는 영문·숫자·특수문자 포함 8~15자여야 해요.", true);
    }
    if (newPw !== confirmPw) return say("password", "새 비밀번호가 일치하지 않아요.", true);
    // 서버는 현재 비밀번호를 확인하지 않고 새 비밀번호만 받아요.
    const ok = await patchProfile("password", { password: newPw }, "비밀번호를 변경했어요.");
    if (ok) {
      setCurrentPw("");
      setNewPw("");
      setConfirmPw("");
    }
  }

  const pwType = showPw ? "text" : "password";
  const confirmHint = !confirmPw
    ? undefined
    : newPw === confirmPw
      ? "비밀번호가 일치합니다."
      : "비밀번호가 일치하지 않아요.";

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-7 px-5 pb-[72px] pt-[52px] sm:px-8 lg:px-[180px]">
      <div className="flex flex-col gap-[10px]">
        <p className="text-[12px] font-extrabold uppercase text-[#4f705e]">account settings</p>
        <h1 className="text-[40px] font-extrabold leading-[1.25] text-[#18271f]">회원정보 수정</h1>
        <p className="text-[14px] leading-[1.65] text-[#5d6b63]">
          프로필과 연락처, 로그인 정보를 안전하게 관리해 주세요.
        </p>
        {loadError && (
          <p role="alert" className="text-[12px] font-medium text-[#c95b4a]">
            내 정보를 불러오지 못했어요. {loadError}
          </p>
        )}
      </div>

      <div className="flex items-start gap-7 max-lg:flex-col">
        {/* 설정 메뉴 */}
        <nav className="sticky top-28 flex w-[250px] shrink-0 flex-col gap-[3px] rounded-[24px] border border-[#dde4de] bg-white p-[10px] max-lg:static max-lg:w-full">
          {MENU.map((item) => {
            const active = activeMenu === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(item.id)}
                className={`flex items-start gap-[10px] rounded-[10px] px-[14px] py-[13px] text-left transition hover:bg-[#f3f6f2] ${
                  active ? "bg-[#eef2ec] text-[#29483b]" : ""
                } ${item.danger ? "text-[#9d615a]" : active ? "" : "text-[#5d6b63]"}`}
              >
                <span className="w-[17px] text-center text-[17px] font-extrabold leading-none">
                  {item.icon}
                </span>
                <span className={`flex-1 text-[12px] ${active ? "font-extrabold" : "font-semibold"}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* 설정 폼 */}
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <Card id="profile" title="프로필 정보" desc="다른 이용자에게 보이는 이름과 프로필 이미지예요.">
            <div className="flex items-center gap-[18px]">
              {photoUrl ? (
                <img src={photoUrl} alt="프로필 이미지" className="size-[78px] rounded-full bg-[#eef2ec] object-cover" />
              ) : (
                <div className="flex size-[78px] items-center justify-center rounded-full bg-[#eef2ec] text-[24px] font-extrabold text-[#29483b]">
                  {name.trim().charAt(0) || "M"}
                </div>
              )}
              <div className="flex flex-col gap-2">
                <input ref={photoInput} type="file" accept="image/jpeg,image/png" onChange={handlePhoto} className="hidden" />
                <div className="flex gap-2">
                  <OutlineButton onClick={() => photoInput.current?.click()}>사진 변경</OutlineButton>
                  <OutlineButton danger onClick={removePhoto}>
                    삭제
                  </OutlineButton>
                </div>
                <p className="text-[10px] text-[#8b978f]">JPG, PNG · 최대 5MB</p>
              </div>
            </div>
            <div className="flex gap-[14px] max-md:flex-col">
              <Field label="이름">
                <input value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
              </Field>
              <Field label="닉네임" hint="2–16자, 30일마다 변경 가능">
                <input value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={16} className={fieldClass} />
              </Field>
            </div>
            <Notice notice={notice} section="profile" />
            <div className="flex justify-end">
              <PrimaryButton onClick={saveProfile}>프로필 저장</PrimaryButton>
            </div>
          </Card>

          <Card id="contact" title="연락처" desc="중요한 계정 알림과 본인 확인에 사용됩니다.">
            <div className="flex gap-[14px] max-md:flex-col">
              <Field
                label="이메일"
                action={<LinkButton onClick={() => setEmailEditable((v) => !v)}>{emailEditable ? "완료" : "변경"}</LinkButton>}
              >
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  readOnly={!emailEditable}
                  type="email"
                  className={fieldClass}
                />
              </Field>
              <Field
                label="휴대폰 번호"
                action={
                  <LinkButton onClick={() => say("contact", "휴대폰 재인증은 서버 연결 후 이용할 수 있어요.")}>
                    재인증
                  </LinkButton>
                }
              >
                <input value={phone} readOnly className={fieldClass} />
              </Field>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-[14px] bg-[#eef2ec] p-[14px]">
              <div className="flex flex-col gap-1">
                <p className="text-[12px] font-extrabold text-[#18271f]">맞춤 공간 추천과 서비스 소식</p>
                <p className="text-[10px] text-[#5d6b63]">월 1–2회, 유용한 소식만 보내드려요.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={marketing}
                aria-label="맞춤 공간 추천과 서비스 소식 알림"
                onClick={toggleMarketing}
                className={`relative h-6 w-[42px] shrink-0 rounded-full transition ${marketing ? "bg-[#29483b]" : "bg-[#c9d2cc]"}`}
              >
                <span
                  className={`absolute top-[3px] size-[18px] rounded-full bg-white transition-all ${marketing ? "left-[21px]" : "left-[3px]"}`}
                />
              </button>
            </div>
            <Notice notice={notice} section="contact" />
            <div className="flex justify-end">
              <PrimaryButton onClick={saveContact}>연락처 저장</PrimaryButton>
            </div>
          </Card>

          <Card id="password" title="비밀번호 변경" desc="다른 서비스와 다른 비밀번호를 사용해 주세요.">
            <Field
              label="현재 비밀번호"
              action={<LinkButton onClick={() => setShowPw((v) => !v)}>{showPw ? "숨기기" : "표시"}</LinkButton>}
            >
              <input
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                type={pwType}
                autoComplete="current-password"
                placeholder="현재 비밀번호"
                className={fieldClass}
              />
            </Field>
            <div className="flex gap-[14px] max-md:flex-col">
              <Field label="새 비밀번호" hint="영문·숫자·특수문자 포함 8자 이상">
                <input
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  type={pwType}
                  autoComplete="new-password"
                  placeholder="새 비밀번호"
                  className={fieldClass}
                />
              </Field>
              <Field
                label="새 비밀번호 확인"
                hint={confirmHint}
                hintTone={confirmHint ? (newPw === confirmPw ? "ok" : "error") : undefined}
              >
                <input
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  type={pwType}
                  autoComplete="new-password"
                  placeholder="새 비밀번호 확인"
                  className={fieldClass}
                />
              </Field>
            </div>
            <Notice notice={notice} section="password" />
            <div className="flex justify-end">
              <PrimaryButton onClick={changePassword}>비밀번호 변경</PrimaryButton>
            </div>
          </Card>

          <Card id="account" title="계정 관리" desc="로그아웃하거나 더 이상 MoSS를 사용하지 않을 수 있어요." tone="sand">
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-[5px]">
                <p className="text-[13px] font-extrabold text-[#18271f]">현재 기기에서 로그아웃</p>
                <p className="text-[11px] text-[#5d6b63]">저장한 장소와 기록은 그대로 유지됩니다.</p>
              </div>
              <OutlineButton onClick={handleLogout}>{"로그아웃  ›"}</OutlineButton>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-[5px]">
                <p className="text-[13px] font-extrabold text-[#9d615a]">회원 탈퇴</p>
                <p className="text-[11px] text-[#5d6b63]">
                  작성한 리뷰와 제보 기록 등은 탈퇴 후 30일 이내에 복구 가능해요.
                </p>
              </div>
              <OutlineButton danger onClick={() => setWithdrawOpen((v) => !v)}>
                {"회원 탈퇴  ›"}
              </OutlineButton>
            </div>
            {withdrawOpen && (
              <div className="flex flex-col gap-3 rounded-[14px] bg-white p-4">
                <p className="text-[12px] leading-[1.6] text-[#5d6b63]">
                  정말 탈퇴할까요? 탈퇴하면 로그아웃되고, 30일 안에 다시 로그인하면 복구돼요.
                </p>
                <div className="flex justify-end gap-2">
                  <OutlineButton onClick={() => setWithdrawOpen(false)}>취소</OutlineButton>
                  <OutlineButton danger onClick={handleWithdraw}>
                    탈퇴하기
                  </OutlineButton>
                </div>
                <Notice notice={notice} section="account" />
              </div>
            )}
          </Card>
        </div>
      </div>
    </main>
  );
}
