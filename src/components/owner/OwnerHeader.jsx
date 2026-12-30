import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import logoImg from "../../assets/logo.png.png";
import { logout } from "../../api/auth";
import { getBusinessPlaceName, syncBusinessPlace } from "../../api/business";

const NAV_ITEMS = [
  { to: "/owner/dashboard", label: "대시보드" },
  { to: "/owner/store", label: "매장 관리" },
  { to: "/owner/review", label: "리뷰 관리" },
  { to: "/owner/event", label: "이벤트 관리" },
  { to: "/owner/ad", label: "광고 관리" },
];

export default function OwnerHeader() {
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const [placeName, setPlaceName] = useState(getBusinessPlaceName());
  const [menuOpen, setMenuOpen] = useState(false);

  // 매장 이름이 아직 없으면(이미 로그인한 상태) 서버에서 한 번 가져옵니다.
  useEffect(() => {
    if (placeName) return;
    let cancelled = false;
    syncBusinessPlace("BUSINESS").then(() => {
      if (!cancelled) setPlaceName(getBusinessPlaceName());
    });
    return () => {
      cancelled = true;
    };
  }, [placeName]);

  // 메뉴 바깥을 누르면 닫습니다.
  useEffect(() => {
    function handleClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="border-b border-[#dde4de] bg-[#f7f4ec]">
      <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-6 px-6 sm:px-10 lg:px-[60px]">
        <Link to="/owner/dashboard" className="flex shrink-0 items-center gap-2.5">
          <img src={logoImg} alt="MoSS 로고" className="size-8 rounded-[9px] object-cover" />
          <span className="text-[22px] font-extrabold leading-none tracking-tight text-[#1a2920]">
            MoSS
          </span>
          <span className="mt-0.5 text-[10px] font-semibold tracking-wide text-[#4f705e]">
            BUSINESS
          </span>
        </Link>

        <nav className="hidden items-center gap-10 text-[13px] md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap transition ${
                  isActive
                    ? "font-bold text-[#29483b]"
                    : "font-medium text-[#5d6b63] hover:text-[#29483b]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex items-center gap-3"
          >
            <span className="max-w-[160px] truncate text-[12px] font-bold text-[#1a2920]">
              {placeName || "내 매장"}
            </span>
            <svg
              className="size-4 text-[#5d6b63]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
            <span className="size-[34px] rounded-full bg-[#29483b]" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-[calc(100%+10px)] z-20 w-[180px] overflow-hidden rounded-[14px] border border-[#dde4de] bg-white py-1.5 shadow-[0_12px_30px_rgba(41,72,59,0.12)]"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/mypage/edit");
                }}
                className="block w-full px-4 py-2.5 text-left text-[13px] font-medium text-[#29483b] hover:bg-[#edf2ee]"
              >
                회원정보 수정
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="block w-full px-4 py-2.5 text-left text-[13px] font-medium text-[#c95b4a] hover:bg-[#edf2ee]"
              >
                로그아웃
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 좁은 화면에서는 메뉴를 아래 줄에 보여 줍니다. */}
      <nav className="flex items-center gap-6 overflow-x-auto border-t border-[#dde4de] px-6 py-3 text-[13px] md:hidden">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `whitespace-nowrap ${
                isActive ? "font-bold text-[#29483b]" : "font-medium text-[#5d6b63]"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
