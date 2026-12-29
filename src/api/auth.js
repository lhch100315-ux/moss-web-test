import { apiRequest, ApiError } from "./client";
import { endSession, getAccessToken, setUserRole, startSession } from "../auth/session";

// ── 로그인 / 로그아웃 ─────────────────────────────

// 로그인한 계정이 업주인지 학생인지 확인합니다.
// 서버가 로그인 응답에 역할을 주지 않아서, 업주 전용 API로 확인합니다.
//  - 업주: 200(인증 신청 있음) 또는 404(신청 없음)
//  - 학생/관리자: 403
async function detectRole() {
  try {
    await apiRequest("/business/verification/me");
    return "BUSINESS";
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return "BUSINESS";
    return "STUDENT";
  }
}

export async function login({ email, password, rememberMe }) {
  const result = await apiRequest("/auth/login", {
    auth: false,
    body: { email: email.trim(), password },
  });

  // 역할 확인 요청에 토큰이 필요하므로 먼저 임시 저장
  startSession(rememberMe, {
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  });

  const role = await detectRole();
  setUserRole(role);
  return { ...result, role };
}

export async function logout() {
  try {
    if (getAccessToken()) await apiRequest("/auth/logout", { method: "POST" });
  } catch {
    // 서버 로그아웃이 실패해도 이 기기에서는 로그아웃 처리
  } finally {
    endSession();
  }
}

// ── 회원가입 ─────────────────────────────────────

export function signupStudent({ email, name, number, password, passwordConfirm, grade }) {
  return apiRequest("/auth/signup/student", {
    auth: false,
    body: { role: "STUDENT", email, name, number, password, passwordConfirm, grade },
  });
}

export function signupBusiness({ email, name, number, password, passwordConfirm }) {
  return apiRequest("/auth/signup/business", {
    auth: false,
    body: { role: "BUSINESS", email, name, number, password, passwordConfirm },
  });
}

// ── 사업자 인증 ───────────────────────────────────

export function submitBusinessVerification({
  registrationNumber,
  representativeName,
  openingDate,
  privacyConsent,
  certificate,
}) {
  const form = new FormData();
  form.append("registrationNumber", registrationNumber);
  form.append("representativeName", representativeName);
  form.append("openingDate", openingDate);
  form.append("privacyConsent", String(Boolean(privacyConsent)));
  form.append("certificate", certificate);
  return apiRequest("/business/verification", { method: "POST", body: form });
}

export function getBusinessVerification() {
  return apiRequest("/business/verification/me");
}

// ── 아이디 찾기 / 비밀번호 재설정 ─────────────────────

export function findId({ name, number }) {
  return apiRequest("/auth/find-id", { auth: false, body: { name, number } });
}

export function sendEmailCode(email) {
  return apiRequest("/auth/send-email", { auth: false, body: { email } });
}

export function verifyEmailCode({ email, code }) {
  return apiRequest("/auth/verify-email", { auth: false, body: { email, code } });
}

export function resetPassword({ resetToken, password, passwordConfirm }) {
  return apiRequest("/auth/reset-password", {
    auth: false,
    method: "PATCH",
    body: { resetToken, password, passwordConfirm },
  });
}

// ── 내 정보 ──────────────────────────────────────

export function getProfile() {
  return apiRequest("/auth/profile");
}

// name, email, number, grade, password 중 바꿀 값만 보냅니다.
export function updateProfile(changes) {
  return apiRequest("/auth/profile", { method: "PATCH", body: changes });
}

export async function deleteAccount() {
  await apiRequest("/auth/delete-account", { method: "POST" });
  endSession();
}
