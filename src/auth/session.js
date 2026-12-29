// 로그인 상태(토큰, 역할)를 브라우저에 저장하고 읽는 도구입니다.
// "로그인 유지"를 켜면 localStorage(브라우저를 닫아도 유지),
// 끄면 sessionStorage(탭을 닫으면 로그아웃)에 저장합니다.

const ACCESS_TOKEN_KEY = "moss-access-token";
const REFRESH_TOKEN_KEY = "moss-refresh-token";
const USER_ROLE_KEY = "moss-user-role";

// 서버 역할: STUDENT(학생) / BUSINESS(업주) / ADMIN(관리자)
const ROLES = ["STUDENT", "BUSINESS", "ADMIN"];

function pick(key) {
  return localStorage.getItem(key) || sessionStorage.getItem(key);
}

function activeStorage() {
  // 현재 토큰이 들어 있는 저장소 (없으면 sessionStorage)
  return localStorage.getItem(ACCESS_TOKEN_KEY) ? localStorage : sessionStorage;
}

export function getAccessToken() {
  return pick(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return pick(REFRESH_TOKEN_KEY);
}

export function getUserRole() {
  const role = pick(USER_ROLE_KEY);
  return ROLES.includes(role) ? role : null;
}

export function isAuthenticated() {
  return Boolean(getAccessToken());
}

export function startSession(rememberMe, { accessToken, refreshToken, role }) {
  if (!accessToken || !refreshToken) {
    throw new Error("로그인 응답에 인증 토큰이 없습니다.");
  }
  const target = rememberMe ? localStorage : sessionStorage;
  const other = rememberMe ? sessionStorage : localStorage;

  [ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, USER_ROLE_KEY].forEach((key) =>
    other.removeItem(key),
  );
  target.setItem(ACCESS_TOKEN_KEY, accessToken);
  target.setItem(REFRESH_TOKEN_KEY, refreshToken);
  if (ROLES.includes(role)) target.setItem(USER_ROLE_KEY, role);
  else target.removeItem(USER_ROLE_KEY);
}

// 토큰 갱신 후 새 토큰만 바꿔 저장 (저장 위치와 역할은 유지)
export function updateTokens({ accessToken, refreshToken }) {
  const target = activeStorage();
  if (accessToken) target.setItem(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) target.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function setUserRole(role) {
  if (ROLES.includes(role)) activeStorage().setItem(USER_ROLE_KEY, role);
}

export function endSession() {
  [localStorage, sessionStorage].forEach((storage) => {
    storage.removeItem(ACCESS_TOKEN_KEY);
    storage.removeItem(REFRESH_TOKEN_KEY);
    storage.removeItem(USER_ROLE_KEY);
  });
}
