// 새 화면(업주 가입, 회원정보 수정)이 쓰는 인증 API 모음입니다.
// 서버 호출은 main 의 apiRequest / session 을 그대로 사용합니다.
import { apiRequest } from "./client";
import { syncBusinessPlace } from "./business";
import {
  endSession,
  getAccessToken,
  getAccountRole,
  saveAccountRole,
  startSession,
} from "../auth/session";

export async function signupBusiness({ name, email, number, password, passwordConfirm }) {
  await apiRequest("/auth/signup/business", {
    method: "POST",
    body: { role: "BUSINESS", name, email, number, password, passwordConfirm },
  });
  saveAccountRole(email, "BUSINESS");
}

export async function login({ email, password, rememberMe }) {
  const trimmed = email.trim();
  const session = await apiRequest("/auth/login", {
    method: "POST",
    body: { email: trimmed, password },
  });
  let role = session.role || null;
  startSession(rememberMe, { ...session, role });
  if (!role) {
    try {
      role = (await apiRequest("/auth/profile")).role || null;
    } catch {
      role = null;
    }
    role = role || getAccountRole(trimmed);
    startSession(rememberMe, { ...session, role });
  }
  await syncBusinessPlace(role);
  return { ...session, role };
}

export async function logout() {
  try {
    if (getAccessToken()) await apiRequest("/auth/logout", { method: "POST" });
  } catch {
    // 서버 로그아웃이 실패해도 이 기기의 로그인 정보는 지웁니다.
  }
  endSession();
}

export async function deleteAccount() {
  await apiRequest("/auth/delete-account", { method: "POST" });
  endSession();
}

export function getProfile() {
  return apiRequest("/auth/profile");
}

export function deleteProfilePhoto() {
  return apiRequest("/auth/profile/photo", { method: "DELETE" });
}

export function uploadProfilePhoto(file) {
  const form = new FormData();
  form.append("photo", file);
  return apiRequest("/auth/profile/photo", { method: "PUT", body: form });
}

export function updateProfile(changes) {
  return apiRequest("/auth/profile", { method: "PATCH", body: changes });
}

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
  form.append("privacyConsent", String(privacyConsent));
  form.append("certificate", certificate);
  return apiRequest("/business/verification", { method: "POST", body: form });
}
