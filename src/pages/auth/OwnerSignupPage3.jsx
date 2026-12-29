import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { submitBusinessVerification } from "../../api/auth";
import LoginFooter from "./LoginFooter";
import LoginHeader from "./LoginHeader";
import SignupProgress from "./SignupProgress";
import { OWNER_STEPS } from "./OwnerSignupPage1";
import { ActionBar, Field, Section, inputClass } from "./OwnerSignupParts";

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];

const REVIEW_STEPS = [
  { title: "제출", desc: "입력 정보와 서류를 안전하게 접수" },
  { title: "검토", desc: "영업일 기준 1~3일 내 확인" },
  { title: "완료", desc: "이메일과 알림으로 결과 안내" },
];

function formatBusinessNumber(value) {
  const n = value.replace(/\D/g, "").slice(0, 10);
  if (n.length <= 3) return n;
  if (n.length <= 5) return `${n.slice(0, 3)}-${n.slice(3)}`;
  return `${n.slice(0, 3)}-${n.slice(3, 5)}-${n.slice(5)}`;
}

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
  return `${Math.max(1, Math.round(bytes / 1024))}KB`;
}

const CheckIcon = ({ className = "" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m5 12 5 5 9-10" />
  </svg>
);

export default function OwnerSignupPage3() {
  const navigate = useNavigate();
  const location = useLocation();
  const previousState = location.state || {};
  const ownerInfo = previousState.ownerInfo || {};
  const storeInfo = previousState.storeInfo;
  const fileInput = useRef(null);

  const [businessNumber, setBusinessNumber] = useState("");
  const [openingDate, setOpeningDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [file, setFile] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  function notify(text, error = false) {
    setMessage(text);
    setIsError(error);
  }

  function handleFile(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!ALLOWED_TYPES.includes(selected.type)) {
      notify("PDF, JPG, PNG 파일만 첨부할 수 있어요.", true);
      event.target.value = "";
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      notify("파일 크기는 10MB 이하여야 해요.", true);
      event.target.value = "";
      return;
    }
    notify("");
    setFile(selected);
  }

  function removeFile() {
    setFile(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  const numberReady = businessNumber.replace(/\D/g, "").length === 10;
  const checks = [
    { label: "사업자번호 입력 완료", ok: numberReady },
    { label: "증빙 서류 첨부 완료", ok: Boolean(file) },
    { label: "매장 정보 입력 완료", ok: Boolean(storeInfo) },
  ];
  const allReady = checks.every((item) => item.ok) && agreed;

  const ownerLine = [storeInfo?.storeName || ownerInfo.businessName, ownerInfo.representativeName && `대표자 ${ownerInfo.representativeName}`]
    .filter(Boolean)
    .join(" · ");

  function handleSave() {
    notify("입력 내용은 이 화면에서만 유지돼요. 실제 임시 저장은 서버 연결 후 이용할 수 있어요.");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    if (!numberReady) return notify("사업자등록번호 10자리를 입력해 주세요.", true);
    if (!openingDate) return notify("개업일자를 입력해 주세요.", true);
    if (!file) return notify("사업자등록증 파일을 첨부해 주세요.", true);
    if (!agreed) return notify("개인정보 수집·이용 동의가 필요해요.", true);
    if (!ownerInfo.representativeName) {
      return notify("업주 정보 단계에서 대표자명을 먼저 입력해 주세요.", true);
    }

    setIsSubmitting(true);
    notify("");
    try {
      await submitBusinessVerification({
        registrationNumber: businessNumber.replace(/\D/g, ""),
        representativeName: ownerInfo.representativeName.trim(),
        openingDate,
        privacyConsent: agreed,
        certificate: file,
      });
      notify("인증 심사를 제출했어요. 결과는 이메일과 알림으로 알려드려요.");
      setTimeout(() => navigate("/owner/dashboard", { replace: true }), 1500);
    } catch (error) {
      notify(error.message, true);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-moss-nav">
      <LoginHeader action="login" />

      <main className="flex flex-1 justify-center px-6 pb-14 pt-12">
        <form
          onSubmit={handleSubmit}
          className="flex h-fit w-[1000px] max-w-full flex-col gap-[22px] rounded-[28px] bg-white p-10 shadow-[0_10px_30px_rgba(24,52,37,0.07)]"
        >
          <SignupProgress current={3} steps={OWNER_STEPS} />

          <div className="flex flex-col gap-[10px]">
            <p className="text-[12px] font-extrabold uppercase text-moss-primary">
              business verification
            </p>
            <h1 className="text-[36px] font-extrabold text-[#18271f]">
              마지막으로 사업자를 인증해 주세요
            </h1>
            <p className="text-[14px] font-normal leading-[1.65] text-moss-sage">
              정확한 매장 정보와 안전한 운영을 위해 사업자등록증을 확인합니다.
            </p>
          </div>

          <div className="grid grid-cols-[1fr_280px] items-start gap-[18px] max-md:grid-cols-1">
            {/* 왼쪽 */}
            <div className="flex flex-col gap-[18px]">
              <Section
                title="사업자등록번호"
                desc="숫자 10자리를 입력하면 국세청 등록 정보를 확인합니다."
              >
                <Field
                  label="사업자등록번호"
                  hint={ownerLine || undefined}
                  className="flex-none"
                >
                  <input
                    value={businessNumber}
                    onChange={(e) =>
                      setBusinessNumber(formatBusinessNumber(e.target.value))
                    }
                    inputMode="numeric"
                    placeholder="000-00-00000"
                    className={inputClass}
                  />
                </Field>
                <Field label="개업일자" hint="사업자등록증에 적힌 개업일자예요." className="flex-none">
                  <input
                    type="date"
                    value={openingDate}
                    onChange={(e) => setOpeningDate(e.target.value)}
                    className={inputClass}
                  />
                </Field>
              </Section>

              <Section
                title="증빙 서류"
                desc="사업자등록증 또는 사업자등록증명원을 올려주세요."
                tone="tint"
              >
                <input
                  ref={fileInput}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={handleFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="flex min-h-[150px] flex-col items-center justify-center gap-1.5 rounded-[18px] border-2 border-dashed border-[#dde4de] bg-white px-4 text-center transition hover:bg-moss-soft"
                >
                  <svg
                    className="size-5 text-moss-sage"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14.5 4h-5L8 6H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3z" />
                    <circle cx="12" cy="13" r="3.5" />
                  </svg>
                  <span className="text-[13px] font-extrabold text-[#18271f]">
                    파일을 끌어놓거나 선택하세요
                  </span>
                  <span className="text-[11px] text-[#8b978f]">
                    PDF, JPG, PNG · 최대 10MB
                  </span>
                </button>

                {file && (
                  <div className="flex items-center gap-3 rounded-[14px] bg-white px-4 py-3">
                    <CheckIcon className="size-4 shrink-0 text-moss-deep" />
                    <span className="min-w-0 flex-1 truncate text-[12px] font-extrabold text-[#18271f]">
                      {file.name}
                    </span>
                    <span className="text-[11px] text-[#8b978f]">
                      {formatSize(file.size)}
                    </span>
                    <button
                      type="button"
                      onClick={removeFile}
                      className="text-[11px] font-bold text-moss-error"
                    >
                      삭제
                    </button>
                  </div>
                )}
              </Section>
            </div>

            {/* 오른쪽 */}
            <div className="flex flex-col gap-[18px]">
              <section className="flex flex-col gap-4 rounded-[24px] bg-[#f1e7d4] p-6">
                <h2 className="text-[18px] font-extrabold text-[#18271f]">심사 안내</h2>
                <ol className="flex flex-col gap-3">
                  {REVIEW_STEPS.map((step, index) => (
                    <li key={step.title} className="flex items-start gap-3">
                      <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-extrabold text-moss-deep">
                        {index + 1}
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[12px] font-extrabold text-[#18271f]">
                          {step.title}
                        </span>
                        <span className="text-[11px] leading-[1.45] text-moss-sage">
                          {step.desc}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="flex flex-col gap-3 rounded-[24px] bg-[#eef2ec] p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[18px] font-extrabold text-[#18271f]">제출 상태</h2>
                  <span
                    className={`whitespace-nowrap text-[11px] font-extrabold ${
                      allReady ? "text-moss-deep" : "text-moss-muted"
                    }`}
                  >
                    {allReady ? "제출 준비 완료" : "입력 중"}
                  </span>
                </div>
                <ul className="flex flex-col gap-2">
                  {checks.map((item) => (
                    <li
                      key={item.label}
                      className={`flex items-center gap-2 text-[12px] ${
                        item.ok ? "text-moss-sage" : "text-moss-muted"
                      }`}
                    >
                      <CheckIcon
                        className={`size-3.5 ${item.ok ? "text-moss-deep" : "text-[#c9d2cc]"}`}
                      />
                      {item.label}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>

          {/* 동의 */}
          <div className="flex flex-col gap-2 rounded-[14px] bg-[#eef2ec] p-4">
            <div className="flex items-center gap-3">
              <label className="flex flex-1 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="peer sr-only"
                />
                <span className="flex size-[22px] shrink-0 items-center justify-center rounded-[6px] border border-moss-deep bg-white text-white transition peer-checked:bg-moss-deep">
                  <CheckIcon className="size-3" />
                </span>
                <span className="text-[12px] text-moss-sage">
                  사업자 정보 확인 및 운영 권한 심사를 위한 개인정보 수집·이용에
                  동의합니다.
                </span>
              </label>
              <button
                type="button"
                onClick={() => setShowTerms((open) => !open)}
                className="text-[12px] font-extrabold text-moss-deep"
              >
                보기
              </button>
            </div>
            {showTerms && (
              <p className="pl-[34px] text-[11px] leading-[1.6] text-moss-sage">
                사업자등록번호, 대표자명, 증빙 서류는 사업자 확인과 운영 권한 심사
                목적으로만 사용돼요. 상세 약관은 서버 연결 후 안내할 예정이에요.
              </p>
            )}
          </div>

          {message && (
            <p
              role={isError ? "alert" : "status"}
              className={`-mb-2 text-[12px] font-medium ${
                isError ? "text-moss-error" : "text-moss-sage"
              }`}
            >
              {message}
            </p>
          )}

          <ActionBar
            onPrev={() => navigate("/owner-signup/2", { state: previousState })}
            prevLabel="이전: 매장 등록"
            onSave={handleSave}
            nextLabel={isSubmitting ? "제출 중..." : "인증 심사 제출  ›"}
          />
        </form>
      </main>

      <LoginFooter />
    </div>
  );
}
