import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import LoginFooter from "./LoginFooter";
import LoginHeader from "./LoginHeader";
import SignupProgress from "./SignupProgress";
import { OWNER_STEPS } from "./OwnerSignupPage1";
import {
  ActionBar,
  Field,
  PillButton,
  Section,
  Select,
  inputClass,
} from "./OwnerSignupParts";

const SPACE_TYPES = ["스터디카페", "카페", "음식점", "공방", "독립서점", "문화공간", "기타"];
const FACILITY_OPTIONS = [
  "와이파이",
  "콘센트",
  "노트북 가능",
  "통화 부스",
  "주차",
  "사물함",
  "프린터",
  "화장실",
];
const DEFAULT_FACILITIES = ["와이파이", "콘센트", "노트북 가능", "통화 부스", "프린터"];
const QUIETNESS = ["매우 조용", "조용", "보통", "활기참"];
const CALL_POLICY = ["통화 부스에서 가능", "어디서나 가능", "통화 불가"];
const AGE_LIMIT = [
  "전체 이용 가능",
  "초등학생 이상",
  "중학생 이상",
  "고등학생 이상",
  "성인만 이용 가능",
];

const INITIAL_HOURS = [
  { day: "평일", open: "00:00", close: "24:00", allDay: true },
  { day: "토요일", open: "00:00", close: "24:00", allDay: true },
  { day: "일요일", open: "00:00", close: "24:00", allDay: true },
];
const INITIAL_PRICES = [
  { name: "1시간 이용권", price: "2,500" },
  { name: "4시간 이용권", price: "8,000" },
  { name: "종일 이용권", price: "12,000" },
];

const formatPrice = (value) => {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return digits ? Number(digits).toLocaleString("ko-KR") : "";
};

export default function OwnerSignupPage2() {
  const navigate = useNavigate();
  const location = useLocation();
  const previousState = location.state || {};
  const saved = previousState.storeInfo || {};
  const photoInput = useRef(null);

  // 3단계에서 "이전"으로 돌아와도 입력값이 남도록 storeInfo로 초기화
  const [form, setForm] = useState({
    storeName: "",
    spaceType: "스터디카페",
    address: "",
    directions: "",
    phone: "",
    sns: "",
    quietness: "매우 조용",
    callPolicy: "통화 부스에서 가능",
    ageLimit: "중학생 이상",
    ...Object.fromEntries(
      Object.entries(saved).filter(([key]) =>
        [
          "storeName", "spaceType", "address", "directions",
          "phone", "sns", "quietness", "callPolicy", "ageLimit",
        ].includes(key),
      ),
    ),
  });
  const [hours, setHours] = useState(saved.hours || INITIAL_HOURS);
  const [prices, setPrices] = useState(saved.prices || INITIAL_PRICES);
  const [facilities, setFacilities] = useState(saved.facilities || DEFAULT_FACILITIES);
  const [holidays, setHolidays] = useState(saved.holidays || []);
  const [photo, setPhoto] = useState(saved.photo || null);
  const [holidayOpen, setHolidayOpen] = useState(false);
  const [holidayText, setHolidayText] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  function notify(text, error = false) {
    setMessage(text);
    setIsError(error);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function changeHour(index, key, value) {
    setHours((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );
  }

  function toggleAllDay(index) {
    setHours((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const allDay = !item.allDay;
        return allDay
          ? { ...item, allDay, open: "00:00", close: "24:00" }
          : { ...item, allDay };
      }),
    );
  }

  function addHoliday() {
    const text = holidayText.trim();
    if (!text) return;
    setHolidays((prev) => [...prev, text]);
    setHolidayText("");
    setHolidayOpen(false);
  }

  function changePrice(index, key, value) {
    setPrices((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, [key]: key === "price" ? formatPrice(value) : value }
          : item,
      ),
    );
  }

  function toggleFacility(name) {
    setFacilities((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name],
    );
  }

  function handlePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("이미지 파일만 등록할 수 있어요.", true);
      event.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      notify("사진은 10MB 이하로 등록해 주세요.", true);
      event.target.value = "";
      return;
    }
    notify("");
    setPhoto(file);
  }

  const storeInfo = { ...form, hours, prices, facilities, holidays, photo };

  function goPrev() {
    navigate("/signup/owner", { state: previousState });
  }

  function handleSave() {
    notify("입력 내용은 이 화면에서만 유지돼요. 실제 임시 저장은 서버 연결 후 이용할 수 있어요.");
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.storeName.trim()) return notify("매장명을 입력해 주세요.", true);
    if (!form.address.trim()) return notify("매장 주소를 입력해 주세요.", true);
    if (!form.phone.trim()) return notify("매장 전화번호를 입력해 주세요.", true);
    if (prices.some((item) => !item.name.trim() || !item.price.trim())) {
      return notify("이용권 이름과 가격을 모두 입력해 주세요.", true);
    }
    notify("");
    navigate("/owner-signup/3", {
      state: { ...previousState, storeInfo },
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-moss-nav">
      <LoginHeader action="login" />

      <main className="flex flex-1 justify-center px-6 pb-14 pt-12">
        <form
          onSubmit={handleSubmit}
          className="flex h-fit w-[1080px] max-w-full flex-col gap-[22px] rounded-[28px] bg-white p-10 shadow-[0_10px_30px_rgba(24,52,37,0.07)]"
        >
          <SignupProgress current={2} steps={OWNER_STEPS} />

          <div className="flex flex-col gap-[10px]">
            <p className="text-[12px] font-extrabold uppercase text-moss-primary">
              register your place
            </p>
            <h1 className="text-[36px] font-extrabold text-[#18271f]">
              운영 중인 매장을 등록해 주세요
            </h1>
            <p className="text-[14px] font-normal leading-[1.65] text-moss-sage">
              방문자가 알아야 할 운영 정보와 시설을 실제 정보에 맞게 입력해 주세요.
            </p>
          </div>

          {/* 매장 기본 정보 */}
          <Section title="매장 기본 정보">
            <div className="flex gap-[14px] max-md:flex-col">
              <Field label="매장명" className="flex-[2]">
                <input
                  name="storeName"
                  value={form.storeName}
                  onChange={handleChange}
                  placeholder="매장 이름을 입력해 주세요"
                  className={inputClass}
                />
              </Field>
              <Field label="공간 유형">
                <Select
                  name="spaceType"
                  value={form.spaceType}
                  onChange={handleChange}
                  options={SPACE_TYPES}
                />
              </Field>
            </div>
            <Field label="매장 주소" className="flex-none">
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="매장 주소를 입력해 주세요"
                className={inputClass}
              />
            </Field>
            <Field label="찾아오는 길" className="flex-none">
              <textarea
                name="directions"
                value={form.directions}
                onChange={handleChange}
                rows={3}
                placeholder="예: 금호중앙역에서 도보로 7분"
                className={`${inputClass} h-[92px] resize-none py-3`}
              />
            </Field>
          </Section>

          {/* 운영 시간 */}
          <Section
            title="운영 시간"
            desc="휴무일과 24시간 운영 여부를 함께 알려주세요."
            tone="tint"
          >
            <div className="flex flex-col gap-3">
              {hours.map((item, index) => (
                <div
                  key={item.day}
                  className="grid grid-cols-[64px_1fr_12px_1fr_auto] items-center gap-3"
                >
                  <span className="text-[13px] font-bold text-[#18271f]">{item.day}</span>
                  <input
                    value={item.open}
                    disabled={item.allDay}
                    onChange={(e) => changeHour(index, "open", e.target.value)}
                    maxLength={5}
                    aria-label={`${item.day} 시작 시간`}
                    className={`${inputClass} h-[42px]`}
                  />
                  <span className="text-center text-[12px] text-[#8b978f]">-</span>
                  <input
                    value={item.close}
                    disabled={item.allDay}
                    onChange={(e) => changeHour(index, "close", e.target.value)}
                    maxLength={5}
                    aria-label={`${item.day} 종료 시간`}
                    className={`${inputClass} h-[42px]`}
                  />
                  <button
                    type="button"
                    onClick={() => toggleAllDay(index)}
                    aria-pressed={item.allDay}
                    className={`flex h-[34px] items-center justify-center whitespace-nowrap rounded-full px-3 text-[11px] font-extrabold transition ${
                      item.allDay
                        ? "bg-moss-deep text-white"
                        : "bg-white text-moss-deep hover:bg-moss-soft"
                    }`}
                  >
                    24시간
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4">
              {holidays.length === 0 ? (
                <p className="text-[12px] text-moss-sage">
                  정기 휴무 없음 · 임시 휴무는 매장 관리에서 등록할 수 있어요.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {holidays.map((holiday, index) => (
                    <span
                      key={`${holiday}-${index}`}
                      className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-moss-deep"
                    >
                      {holiday}
                      <button
                        type="button"
                        aria-label={`${holiday} 삭제`}
                        onClick={() =>
                          setHolidays((prev) => prev.filter((_, i) => i !== index))
                        }
                        className="text-moss-muted hover:text-moss-error"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <PillButton onClick={() => setHolidayOpen((open) => !open)}>
                휴무일 추가
              </PillButton>
            </div>
            {holidayOpen && (
              <div className="flex gap-2">
                <input
                  value={holidayText}
                  onChange={(e) => setHolidayText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addHoliday();
                    }
                  }}
                  placeholder="예: 매주 월요일, 공휴일"
                  className={`${inputClass} h-[42px]`}
                />
                <PillButton onClick={addHoliday} className="px-5">
                  추가
                </PillButton>
              </div>
            )}
          </Section>

          {/* 가격 정보 */}
          <Section
            title="가격 정보"
            desc="대표 시간권을 먼저 입력하고 필요하면 이용권을 추가하세요."
          >
            <div className="grid grid-cols-3 gap-[14px] max-md:grid-cols-1">
              {prices.map((item, index) => (
                <div key={index} className="flex flex-col gap-[7px]">
                  {index < 3 ? (
                    <label className="text-[13px] font-bold text-[#18271f]">
                      {item.name}
                    </label>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        value={item.name}
                        onChange={(e) => changePrice(index, "name", e.target.value)}
                        placeholder="이용권 이름"
                        className="min-w-0 flex-1 border-b border-[#dde4de] bg-transparent text-[13px] font-bold text-[#18271f] outline-none focus:border-moss-primary"
                      />
                      <button
                        type="button"
                        aria-label="이용권 삭제"
                        onClick={() =>
                          setPrices((prev) => prev.filter((_, i) => i !== index))
                        }
                        className="text-[12px] font-bold text-moss-error"
                      >
                        삭제
                      </button>
                    </div>
                  )}
                  <div className="relative">
                    <input
                      value={item.price}
                      onChange={(e) => changePrice(index, "price", e.target.value)}
                      inputMode="numeric"
                      placeholder="0"
                      className={`${inputClass} pr-10`}
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[14px] text-moss-sage">
                      원
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-[11px] text-[#8b978f]">
                정액권·스터디룸·회의실 가격도 추가할 수 있어요.
              </p>
              <PillButton
                className="border border-[#dde4de]"
                onClick={() =>
                  setPrices((prev) => [...prev, { name: "", price: "" }])
                }
              >
                {"이용권 추가  ›"}
              </PillButton>
            </div>
          </Section>

          {/* 시설 및 이용 정책 */}
          <Section title="시설 및 이용 정책">
            <div className="flex flex-wrap gap-2">
              {FACILITY_OPTIONS.map((name) => {
                const active = facilities.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleFacility(name)}
                    className={`rounded-full border px-4 py-[9px] text-[12px] font-bold transition ${
                      active
                        ? "border-moss-deep bg-moss-deep text-white"
                        : "border-[#dde4de] bg-white text-moss-sage hover:bg-moss-soft"
                    }`}
                  >
                    ✓ {name}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-[14px] max-md:flex-col">
              <Field label="소음 정도">
                <Select
                  name="quietness"
                  value={form.quietness}
                  onChange={handleChange}
                  options={QUIETNESS}
                />
              </Field>
              <Field label="통화 가능 여부">
                <Select
                  name="callPolicy"
                  value={form.callPolicy}
                  onChange={handleChange}
                  options={CALL_POLICY}
                />
              </Field>
              <Field label="연령 제한">
                <Select
                  name="ageLimit"
                  value={form.ageLimit}
                  onChange={handleChange}
                  options={AGE_LIMIT}
                />
              </Field>
            </div>
          </Section>

          {/* 연락처와 사진 */}
          <Section title="연락처와 사진" tone="tint">
            <div className="flex gap-[14px] max-md:flex-col">
              <div className="flex min-w-px flex-1 flex-col gap-[14px]">
                <Field label="매장 전화번호">
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    type="tel"
                    inputMode="tel"
                    placeholder="062-000-0000"
                    className={inputClass}
                  />
                </Field>
                <Field label="홈페이지 / SNS">
                  <input
                    name="sns"
                    value={form.sns}
                    onChange={handleChange}
                    placeholder="instagram.com/계정"
                    className={inputClass}
                  />
                </Field>
              </div>
              <div className="flex min-w-px flex-1 flex-col">
                <input
                  ref={photoInput}
                  type="file"
                  accept="image/*"
                  onChange={handlePhoto}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => photoInput.current?.click()}
                  className="flex min-h-[140px] flex-1 flex-col items-center justify-center gap-1 rounded-[18px] border-2 border-dashed border-[#dde4de] bg-white px-4 text-center transition hover:bg-moss-soft"
                >
                  <span className="text-[22px] font-light leading-none text-moss-deep">+</span>
                  <span className="text-[13px] font-extrabold text-[#18271f]">
                    {photo ? photo.name || "사진 등록됨" : "대표 사진을 올려주세요"}
                  </span>
                  <span className="text-[11px] text-[#8b978f]">
                    {photo ? "눌러서 다른 사진으로 바꾸기" : "JPG, PNG · 최대 10MB"}
                  </span>
                </button>
              </div>
            </div>
          </Section>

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
            onPrev={goPrev}
            prevLabel="이전: 업주 정보"
            onSave={handleSave}
            nextLabel={"다음: 사업자 인증  ›"}
          />
        </form>
      </main>

      <LoginFooter />
    </div>
  );
}
