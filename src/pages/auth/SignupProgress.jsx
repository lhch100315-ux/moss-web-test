const USER_STEPS = ["유형 선택", "정보 입력", "가입 완료"];

// steps: 단계 이름 배열 (기본은 사용자 가입 3단계)
// current: 현재 단계 번호 (1부터)
export default function SignupProgress({
  current = 1,
  steps = USER_STEPS,
  className = "",
}) {
  return (
    <div className={`flex w-full items-center gap-[10px] ${className}`}>
      {steps.map((label, index) => {
        const step = index + 1;
        const isDone = step < current;
        const isCurrent = step === current;
        const isLast = step === steps.length;
        return (
          <div key={label} className="flex min-w-px flex-1 items-center gap-2">
            <span
              className={`flex size-[26px] shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                isDone || isCurrent
                  ? "bg-moss-deep text-white"
                  : "bg-[#eef2ec] text-[#8b978f]"
              }`}
            >
              {step}
            </span>
            <span
              className={`whitespace-nowrap text-[11px] ${
                isCurrent
                  ? "font-extrabold text-moss-deep"
                  : "font-medium text-[#8b978f]"
              }`}
            >
              {label}
            </span>
            {!isLast && (
              <span
                className={`h-px min-w-px flex-1 ${
                  isDone ? "bg-moss-primary" : "bg-[#dde4de]"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
