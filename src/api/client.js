import {
  endSession,
  getAccessToken,
  getRefreshToken,
  updateTokens,
} from "../auth/session";

// 서버가 주는 오류 메시지를 담는 에러
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

// 모든 요청은 /api 로 보냅니다.
// (개발: vite 프록시가 백엔드로 전달 / 배포: 서버리스 프록시 필요)
const API_PREFIX = "/api";

async function send(path, { body, headers, method, ...options }, token) {
  const requestHeaders = new Headers(headers);
  const isFormData = body instanceof FormData;

  if (body !== undefined && !isFormData) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (token) requestHeaders.set("Authorization", `Bearer ${token}`);

  try {
    return await fetch(`${API_PREFIX}${path}`, {
      ...options,
      method: method || (body !== undefined ? "POST" : "GET"),
      headers: requestHeaders,
      body: body === undefined || isFormData ? body : JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new ApiError("서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.", 0);
    }
    throw error;
  }
}

// 액세스 토큰이 만료되면 리프레시 토큰으로 한 번만 갱신합니다.
let refreshing = null;
async function refreshTokens() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  if (!refreshing) {
    refreshing = (async () => {
      try {
        const response = await send("/auth/refresh", { body: { refreshToken } }, null);
        if (!response.ok) return false;
        const result = await response.json();
        const tokens = result?.data;
        if (!tokens?.accessToken) return false;
        updateTokens(tokens);
        return true;
      } catch {
        return false;
      } finally {
        setTimeout(() => {
          refreshing = null;
        }, 0);
      }
    })();
  }
  return refreshing;
}

async function parse(response) {
  const text = await response.text();
  if (!text) return { result: null };
  try {
    return { result: JSON.parse(text) };
  } catch {
    return { result: null, text };
  }
}

/**
 * 서버 API 호출. 성공하면 응답의 data 를 돌려줍니다.
 * - auth: false 면 토큰을 붙이지 않습니다. (로그인·가입 등)
 * - 실패하면 서버 메시지가 담긴 ApiError 를 던집니다.
 */
export async function apiRequest(path, { auth = true, ...options } = {}) {
  let response = await send(path, options, auth ? getAccessToken() : null);

  if (response.status === 401 && auth && getRefreshToken()) {
    if (await refreshTokens()) {
      response = await send(path, options, getAccessToken());
    } else {
      endSession();
      if (window.location.pathname !== "/login") window.location.assign("/login");
      throw new ApiError("로그인이 만료되었어요. 다시 로그인해 주세요.", 401);
    }
  }

  const { result, text } = await parse(response);

  if (!response.ok || result?.success === false) {
    const message =
      result?.message ||
      (text ? `요청에 실패했어요 (${response.status}).` : null) ||
      `요청에 실패했어요 (${response.status}).`;
    throw new ApiError(message, response.status, result?.data);
  }

  return result && Object.hasOwn(result, "data") ? result.data : result;
}

// 서버가 돌려준 사진 등의 경로를 화면에서 쓸 수 있는 주소로 바꿉니다.
export function getAssetUrl(path) {
  if (!path) return path;
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(path)) return path;
  if (path === API_PREFIX || path.startsWith(`${API_PREFIX}/`)) return path;
  return `${API_PREFIX}${path.startsWith("/") ? path : `/${path}`}`;
}
