import { useState } from "react";

// 광고 상품 (가격은 30일 기준)
const PRODUCTS = [
  {
    id: "search-top",
    name: "지역 검색 상단",
    price: 59000,
    desc: "검색 결과 상단 최대 3위 · 노출·클릭 리포트",
    recommended: true,
  },
  {
    id: "home-spot",
    name: "홈 추천 스팟",
    price: 89000,
    desc: "홈 추천 영역 · 대표 이미지 강조",
  },
  {
    id: "map-pin",
    name: "지도 핀 강조",
    price: 39000,
    desc: "브랜드 핀 · 정보 카드 우선 표시",
  },
];

const REGIONS = ["광주 북구", "광주 동구", "광주 서구", "광주 남구", "광주 광산구"];
const PAYMENTS = ["신한카드 •••• 4821", "국민카드 •••• 1032", "계좌 이체"];

const INITIAL_REQUESTS = [
  {
    id: 1,
    product: "지역 검색 상단",
    period: "10.05 – 11.04",
    review: "승인 완료",
    payment: "결제 완료",
  },
  {
    id: 2,
    product: "홈 추천 스팟",
    period: "11.01 – 11.30",
    review: "심사 중",
    payment: "결제 대기",
  },
  {
    id: 3,
    product: "지도 핀 강조",
    period: "08.01 – 08.31",
    review: "종료",
    payment: "결제 완료",
  },
];

const BADGE = {
  "승인 완료": "bg-[#eef2ec] text-[#29483b]",
  "결제 완료": "bg-[#eef2ec] text-[#29483b]",
  "심사 중": "bg-[#e7eff3] text-[#55758a]",
  "결제 대기": "bg-[#faf0de] text-[#9a6a25]",
  종료: "bg-[#eef0ee] text-[#5d6b63]",
};

const won = (value) => `${value.toLocaleString("ko-KR")}원`;

function Badge({ children, className }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-[10px] py-[6px] text-[10px] font-extrabold ${
        className || BADGE[children] || "bg-[#eef2ec] text-[#29483b]"
      }`}
    >
      {children}
    </span>
  );
}

const fieldClass =
  "h-[52px] w-full rounded-[14px] border border-[#dde4de] bg-white px-4 text-[14px] text-[#18271f] outline-none transition placeholder:text-[#8b978f] focus:border-[#4f705e]";

function SelectBox({ value, onChange, options, label }) {
  return (
    <div className="flex flex-col gap-[7px]">
      <label className="text-[13px] font-bold text-[#18271f]">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={onChange}
          className={`${fieldClass} appearance-none pr-10`}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#5d6b63]"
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
    </div>
  );
}

export default function AdPage() {
  const [selectedId, setSelectedId] = useState(PRODUCTS[0].id);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [openDetail, setOpenDetail] = useState(null);
  const [period, setPeriod] = useState("2026.11.01 – 2026.11.30");
  const [region, setRegion] = useState(REGIONS[0]);
  const [payment, setPayment] = useState(PAYMENTS[0]);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const selected = PRODUCTS.find((item) => item.id === selectedId);

  function handleApply() {
    if (!period.trim()) {
      setMessage("노출 기간을 입력해 주세요.");
      setIsError(true);
      return;
    }
    setRequests((prev) => [
      {
        id: Date.now(),
        product: selected.name,
        period: period.trim(),
        review: "심사 중",
        payment: "결제 대기",
      },
      ...prev,
    ]);
    setMessage("신청 내용이 목록에 추가됐어요. 실제 신청·결제는 서버 연결 후 이용할 수 있어요.");
    setIsError(false);
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-[26px] px-5 pb-[72px] pt-[52px] sm:px-8 lg:px-[72px]">
      {/* 페이지 헤더 */}
      <div className="flex flex-col gap-[10px]">
        <p className="text-[12px] font-extrabold uppercase text-[#4f705e]">advertising</p>
        <h1 className="text-[40px] font-extrabold leading-[1.25] text-[#18271f]">
          광고 관리
        </h1>
        <p className="text-[14px] leading-[1.65] text-[#5d6b63]">
          매장을 찾는 이용자에게 더 잘 발견되는 광고 상품을 선택해 보세요.
        </p>
      </div>

      {/* 진행 중인 광고 */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-[#4f705e] p-5">
        <div className="flex flex-col gap-[6px]">
          <div className="flex items-start gap-[10px]">
            <p className="text-[17px] font-extrabold text-white">지역 검색 상단 노출</p>
            <Badge className="bg-[#eef2ec] text-[#29483b]">승인 완료</Badge>
          </div>
          <p className="text-[11px] text-[#cfdcd4]">
            2026.10.05 – 11.04 · 광주 북구 / 스터디카페 검색
          </p>
        </div>
        <div className="flex gap-7">
          {[
            ["12,480", "노출"],
            ["824", "클릭"],
            ["6.6%", "클릭률"],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col items-end gap-1">
              <p className="text-[22px] font-bold text-white">{value}</p>
              <p className="text-[10px] text-[#cfdcd4]">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 광고 상품 */}
      <section className="flex flex-col gap-[14px]">
        <div className="flex items-start justify-between">
          <h2 className="text-[22px] font-extrabold text-[#18271f]">광고 상품</h2>
          <span className="rounded-full border border-[#dde4de] bg-white px-[13px] py-[9px] text-[11px] font-semibold text-[#5d6b63]">
            30일 기준 가격
          </span>
        </div>
        <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-1">
          {PRODUCTS.map((product) => {
            const active = product.id === selectedId;
            return (
              <div
                key={product.id}
                className={`flex flex-col gap-3 rounded-[24px] border p-[22px] ${
                  active ? "border-[#29483b] bg-[#eef2ec]" : "border-[#dde4de] bg-white"
                }`}
              >
                <div className="flex items-start justify-between">
                  <p className="text-[17px] font-extrabold text-[#18271f]">{product.name}</p>
                  {product.recommended && <Badge>추천</Badge>}
                </div>
                <p className="font-bold text-[#29483b]">
                  <span className="text-[24px]">{won(product.price)} </span>
                  <span className="text-[10px] font-normal text-[#5d6b63]">/ 30일</span>
                </p>
                <p className="text-[11px] leading-[1.6] text-[#5d6b63]">{product.desc}</p>
                <button
                  type="button"
                  onClick={() => setSelectedId(product.id)}
                  aria-pressed={active}
                  className={`flex min-h-[42px] items-center justify-center rounded-[14px] px-[17px] py-[11px] text-[13px] font-extrabold transition ${
                    active
                      ? "bg-[#29483b] text-white"
                      : "border border-[#dde4de] bg-white text-[#29483b] hover:bg-[#f3f6f2]"
                  }`}
                >
                  이 상품 신청
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 신청 내역 + 신청 폼 */}
      <div className="grid grid-cols-2 items-start gap-6 max-lg:grid-cols-1">
        <section className="flex flex-col gap-[18px] rounded-[24px] border border-[#dde4de] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-extrabold text-[#18271f]">광고 신청 내역</h2>
            <span className="rounded-full border border-[#29483b] bg-[#29483b] px-[13px] py-[9px] text-[11px] font-bold text-white">
              전체 {requests.length}
            </span>
          </div>
          <ul className="flex flex-col gap-[10px]">
            {requests.map((item) => (
              <li key={item.id} className="rounded-[14px] bg-[#eef2ec] p-[15px]">
                <div className="flex items-center gap-3">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="text-[13px] font-extrabold text-[#18271f]">{item.product}</p>
                    <p className="text-[10px] text-[#5d6b63]">{item.period}</p>
                  </div>
                  <Badge>{item.review}</Badge>
                  <Badge>{item.payment}</Badge>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDetail((current) => (current === item.id ? null : item.id))
                    }
                    className="flex min-h-[42px] items-center justify-center rounded-[14px] border border-[#dde4de] bg-white px-[17px] py-[11px] text-[13px] font-extrabold text-[#29483b] transition hover:bg-[#f3f6f2]"
                  >
                    상세
                  </button>
                </div>
                {openDetail === item.id && (
                  <p className="mt-3 rounded-[10px] bg-white px-3 py-2 text-[11px] leading-[1.6] text-[#5d6b63]">
                    상품: {item.product} · 기간: {item.period} · 심사: {item.review} · 결제:{" "}
                    {item.payment}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-[18px] rounded-[24px] bg-[#eef2ec] p-6">
          <h2 className="text-[20px] font-extrabold text-[#18271f]">광고 신청</h2>
          <p className="text-[12px] leading-[1.55] text-[#5d6b63]">
            선택 상품: {selected.name}
          </p>

          <div className="flex flex-col gap-[7px]">
            <label className="text-[13px] font-bold text-[#18271f]">노출 기간</label>
            <input
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="2026.11.01 – 2026.11.30"
              className={fieldClass}
            />
          </div>
          <SelectBox
            label="노출 지역"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            options={REGIONS}
          />
          <SelectBox
            label="결제 수단"
            value={payment}
            onChange={(e) => setPayment(e.target.value)}
            options={PAYMENTS}
          />

          <div className="flex items-start justify-between rounded-[10px] bg-white p-[14px]">
            <p className="text-[11px] text-[#5d6b63]">승인 후 결제 예정</p>
            <p className="text-[18px] font-bold text-[#29483b]">{won(selected.price)}</p>
          </div>

          <button
            type="button"
            onClick={handleApply}
            className="flex min-h-[42px] items-center justify-center rounded-[14px] bg-[#29483b] px-[17px] py-[11px] text-[13px] font-extrabold text-white transition hover:opacity-90"
          >
            심사 및 결제 신청
          </button>
          {message && (
            <p
              role={isError ? "alert" : "status"}
              className={`text-[11px] font-medium ${isError ? "text-[#c95b4a]" : "text-[#5d6b63]"}`}
            >
              {message}
            </p>
          )}
          <p className="text-[10px] leading-[1.55] text-[#5d6b63]">
            콘텐츠 승인 후 결제되며, 반려 시 결제되지 않습니다.
          </p>
        </section>
      </div>
    </main>
  );
}
