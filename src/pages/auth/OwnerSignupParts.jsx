// 업주 가입 2·3단계가 함께 쓰는 작은 조각들 (Figma 업주 가입 디자인 기준)

export const inputClass =
  "h-[52px] w-full rounded-[14px] border border-[#dde4de] bg-white px-4 text-[14px] font-normal leading-[1.5] text-[#18271f] outline-none transition placeholder:text-[#8b978f] focus:border-moss-primary disabled:bg-[#f5f7f4] disabled:text-[#8b978f]";

export function Field({ label, hint, className = "", children }) {
  return (
    <div className={`flex min-w-px flex-1 flex-col gap-[7px] ${className}`}>
      {label && (
        <label className="w-full text-[13px] font-bold text-[#18271f]">{label}</label>
      )}
      {children}
      {hint && (
        <p className="w-full text-[11px] font-normal leading-[1.45] text-[#8b978f]">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Select({ name, value, onChange, options }) {
  return (
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        className={`${inputClass} appearance-none pr-10`}
      >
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

// tone: "white"(테두리 카드) | "tint"(연한 초록 카드)
export function Section({ title, desc, tone = "white", children }) {
  const toneClass =
    tone === "tint" ? "bg-[#eef2ec]" : "border border-[#dde4de] bg-white";
  return (
    <section className={`flex flex-col gap-[18px] rounded-[24px] p-6 ${toneClass}`}>
      <h2 className="text-[20px] font-extrabold text-[#18271f]">{title}</h2>
      {desc && (
        <p className="-mt-2 text-[12px] font-normal leading-[1.55] text-moss-sage">
          {desc}
        </p>
      )}
      {children}
    </section>
  );
}

export function PillButton({ children, className = "", ...props }) {
  return (
    <button
      type="button"
      className={`flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-full bg-white px-4 text-[12px] font-extrabold text-moss-deep transition hover:bg-moss-soft ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// 하단 이전 / 임시 저장 / 다음 버튼 줄
export function ActionBar({ onPrev, prevLabel, onSave, nextLabel }) {
  return (
    <div className="flex items-start justify-between">
      <button
        type="button"
        onClick={onPrev}
        className="flex min-h-[42px] items-center justify-center whitespace-nowrap rounded-[14px] border border-[#dde4de] bg-white px-[17px] py-[11px] text-[13px] font-extrabold text-moss-deep transition hover:bg-moss-soft"
      >
        {prevLabel}
      </button>
      <button
        type="button"
        onClick={onSave}
        className="flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-[14px] bg-[#eef2ec] px-[17px] text-[12px] font-extrabold text-moss-deep transition hover:bg-moss-tint"
      >
        임시 저장
      </button>
      <button
        type="submit"
        className="flex min-h-[42px] items-center justify-center whitespace-pre rounded-[14px] bg-moss-deep px-[17px] py-[11px] text-[13px] font-extrabold text-white transition hover:opacity-90"
      >
        {nextLabel}
      </button>
    </div>
  );
}
