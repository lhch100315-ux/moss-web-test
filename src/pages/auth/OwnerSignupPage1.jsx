import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login, signupBusiness } from "../../api/auth";
import LoginFooter from "./LoginFooter";
import LoginHeader from "./LoginHeader";
import SignupProgress from "./SignupProgress";

export const OWNER_STEPS = ["업주 정보", "매장 등록", "사업자 인증", "가입 완료"];

const BUSINESS_TYPES = ["개인사업자", "법인사업자"];
const INDUSTRIES = [
  "카페",
  "음식점",
  "베이커리",
  "공방",
  "독립서점",
  "문화·예술 공간",
  "스터디카페",
  "독서실 운영업",
  "기타",
];

const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  "h-[52px] w-full rounded-[14px] border border-[#dde4de] bg-white px-4 text-[14px] font-normal leading-[1.5] text-[#18271f] outline-none transition placeholder:text-[#8b978f] focus:border-moss-primary";

function Field({ label, hint, className = "", children }) {
  return (
    <div className={`flex min-w-px flex-1 flex-col gap-[7px] ${className}`}>
      <label className="w-full text-[13px] font-bold text-[#18271f]">{label}</label>
      {children}
      {hint && (
        <p className="w-full text-[11px] font-normal leading-[1.45] text-[#8b978f]">
          {hint}
        </p>
      )}
    </div>
  );
}

function Select({ name, value, onChange, options, placeholder }) {
  return (
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        className={`${inputClass} appearance-none pr-10 ${value ? "" : "text-[#8b978f]"}`}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-moss-sage"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}

export default function OwnerSignupPage1() {
  const navigate = useNavigate();
  const location = useLocation();

  // 다음 단계에서 "이전"으로 돌아오면 입력값을 그대로 복원합니다.
  const [form, setForm] = useState({
    managerName: "",
    position: "대표",
    phone: "",
    email: "",
    businessName: "",
    representativeName: "",
    businessType: "개인사업자",
    industry: "",
    address: "",
    password: "",
    passwordConfirm: "",
    ...(location.state?.ownerInfo || {}),
  });
  // 이미 계정을 만든 뒤 "이전"으로 돌아온 경우에는 비밀번호를 다시 받지 않습니다.
  const accountCreated = Boolean(location.state?.accountCreated);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(Boolean(location.state?.confirmed));
  const [errorMessage, setErrorMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const checks = [
      [form.managerName.trim(), "담당자 이름을 입력해 주세요."],
      [form.phone.trim(), "휴대폰 번호를 입력해 주세요."],
      [EMAIL_RULE.test(form.email.trim()), "올바른 업무 이메일을 입력해 주세요."],
      [form.businessName.trim(), "상호명을 입력해 주세요."],
      [form.representativeName.trim(), "대표자명을 입력해 주세요."],
      [form.industry, "업종을 선택해 주세요."],
      [form.address.trim(), "사업장 소재지를 입력해 주세요."],
      [
        accountCreated || (form.password.length >= 6 && form.password.length <= 15),
        "비밀번호는 6~15자로 입력해 주세요.",
      ],
      [
        accountCreated || form.password === form.passwordConfirm,
        "비밀번호가 일치하지 않아요.",
      ],
      [confirmed, "사업자 정보 확인에 동의해 주세요."],
    ];
    const failed = checks.find(([ok]) => !ok);
    if (failed) {
      setErrorMessage(failed[1]);
      return;
    }

    const number = form.phone.replace(/[^\d+]/g, "");
    if (!/^\+?\d{10,15}$/.test(number)) {
      setErrorMessage("휴대폰 번호는 숫자 10~15자리로 입력해 주세요.");
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);
    try {
      // 업주 계정을 만들고 바로 로그인합니다. (사업자 인증 신청에 로그인이 필요해요)
      if (!accountCreated) {
        await signupBusiness({
          email: form.email.trim(),
          name: form.managerName.trim(),
          number,
          password: form.password,
          passwordConfirm: form.passwordConfirm,
        });
        await login({
          email: form.email,
          password: form.password,
          rememberMe: false,
        });
      }

      // 비밀번호는 화면 이동 정보에 남기지 않습니다.
      // eslint-disable-next-line no-unused-vars
      const { password, passwordConfirm, ...ownerInfo } = form;
      navigate("/owner-signup/2", {
        state: { ownerInfo, confirmed, accountCreated: true },
      });
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-moss-nav">
      <LoginHeader action="login" />

      <main className="flex flex-1 justify-center px-6 pb-14 pt-12">
        <form
          onSubmit={handleSubmit}
          className="flex h-fit w-[1000px] max-w-full flex-col gap-[26px] rounded-[28px] bg-white p-10 shadow-[0_10px_30px_rgba(24,52,37,0.07)]"
        >
          <SignupProgress current={1} steps={OWNER_STEPS} />

          <div className="flex flex-col gap-[10px]">
            <p className="text-[12px] font-extrabold uppercase text-moss-primary">
              owner information
            </p>
            <h1 className="text-[36px] font-extrabold text-[#18271f]">
              업주 기본 정보를 알려주세요
            </h1>
            <p className="text-[14px] font-normal leading-[1.65] text-moss-sage">
              매장을 안전하게 관리할 담당자와 사업자 기본 정보를 입력해 주세요.
            </p>
          </div>

          {/* 담당자 정보 */}
          <section className="flex flex-col gap-[18px] rounded-[24px] bg-[#eef2ec] p-6">
            <h2 className="text-[20px] font-extrabold text-[#18271f]">담당자 정보</h2>
            <p className="text-[12px] font-normal leading-[1.55] text-moss-sage">
              심사와 매장 운영 관련 안내를 받을 분의 정보예요.
            </p>
            <div className="flex gap-[14px] max-md:flex-col">
              <Field label="담당자 이름">
                <input
                  name="managerName"
                  value={form.managerName}
                  onChange={handleChange}
                  autoComplete="name"
                  placeholder="이름을 입력해 주세요"
                  className={inputClass}
                />
              </Field>
              <Field label="직책">
                <input
                  name="position"
                  value={form.position}
                  onChange={handleChange}
                  placeholder="예: 대표"
                  className={inputClass}
                />
              </Field>
            </div>
            <div className="flex gap-[14px] max-md:flex-col">
              <Field label="휴대폰 번호">
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                  placeholder="010-0000-0000"
                  className={inputClass}
                />
              </Field>
              <Field label="업무 이메일" hint="심사 결과와 주요 운영 알림을 보내드려요.">
                <input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  type="email"
                  autoComplete="email"
                  placeholder="owner@example.com"
                  className={inputClass}
                />
              </Field>
            </div>
            {!accountCreated && (
              <div className="flex gap-[14px] max-md:flex-col">
                <Field label="로그인 비밀번호" hint="6~15자로 입력해 주세요.">
                  <input
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    maxLength={15}
                    placeholder="비밀번호"
                    className={inputClass}
                  />
                </Field>
                <Field label="비밀번호 확인">
                  <input
                    name="passwordConfirm"
                    type="password"
                    value={form.passwordConfirm}
                    onChange={handleChange}
                    autoComplete="new-password"
                    maxLength={15}
                    placeholder="비밀번호 확인"
                    className={inputClass}
                  />
                </Field>
              </div>
            )}
          </section>

          {/* 사업자 기본 정보 */}
          <section className="flex flex-col gap-[18px] rounded-[24px] border border-[#dde4de] bg-white p-6">
            <h2 className="text-[20px] font-extrabold text-[#18271f]">
              사업자 기본 정보
            </h2>
            <p className="text-[12px] font-normal leading-[1.55] text-moss-sage">
              사업자등록증과 동일하게 입력해 주세요.
            </p>
            <div className="flex gap-[14px] max-md:flex-col">
              <Field label="상호명">
                <input
                  name="businessName"
                  value={form.businessName}
                  onChange={handleChange}
                  placeholder="사업자등록증의 상호명"
                  className={inputClass}
                />
              </Field>
              <Field label="대표자명">
                <input
                  name="representativeName"
                  value={form.representativeName}
                  onChange={handleChange}
                  placeholder="대표자 이름"
                  className={inputClass}
                />
              </Field>
            </div>
            <div className="flex gap-[14px] max-md:flex-col">
              <Field label="사업자 유형">
                <Select
                  name="businessType"
                  value={form.businessType}
                  onChange={handleChange}
                  options={BUSINESS_TYPES}
                />
              </Field>
              <Field label="업종">
                <Select
                  name="industry"
                  value={form.industry}
                  onChange={handleChange}
                  options={INDUSTRIES}
                  placeholder="업종을 선택해 주세요"
                />
              </Field>
            </div>
            <Field label="사업장 소재지" className="flex-none">
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                autoComplete="street-address"
                placeholder="사업장 주소를 입력해 주세요"
                className={inputClass}
              />
            </Field>
          </section>

          {/* 필수 확인 */}
          <label className="flex cursor-pointer items-center gap-3 rounded-[14px] bg-[#f1e7d4] p-4">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
              className="peer sr-only"
            />
            <span className="flex size-[22px] shrink-0 items-center justify-center rounded-[6px] border border-moss-deep bg-white text-[12px] font-black text-white transition peer-checked:bg-moss-deep">
              ✓
            </span>
            <span className="flex-1 text-[12px] font-normal leading-[1.55] text-moss-sage">
              입력한 정보가 사실과 다르지 않으며, 매장 운영 권한을 보유하고 있음을
              확인합니다.
            </span>
          </label>

          {errorMessage && (
            <p role="alert" className="-mt-2 text-[12px] font-medium text-moss-error">
              {errorMessage}
            </p>
          )}

          <div className="flex items-start justify-between">
            <Link
              to="/signup"
              className="flex min-h-[42px] items-center justify-center whitespace-nowrap rounded-[14px] border border-[#dde4de] bg-white px-[17px] py-[11px] text-[13px] font-extrabold text-moss-deep transition hover:bg-moss-soft"
            >
              이전: 유형 선택
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex min-h-[42px] items-center justify-center whitespace-pre rounded-[14px] bg-moss-deep px-[17px] py-[11px] text-[13px] font-extrabold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {isSubmitting ? "가입 중..." : "다음: 매장 등록  ›"}
            </button>
          </div>
        </form>
      </main>

      <LoginFooter />
    </div>
  );
}
