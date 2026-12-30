import { apiRequest } from "./client";

const PLACE_ID_KEY = "moss-business-place-id";
const PLACE_NAME_KEY = "moss-business-place-name";

// 로그인 직후 호출: 내 매장(승인된 매장)을 서버에서 찾아 기억해 둡니다.
// 업주가 아니거나 연결된 매장이 없으면 저장된 값을 지웁니다.
export async function syncBusinessPlace(role) {
  localStorage.removeItem(PLACE_ID_KEY);
  localStorage.removeItem(PLACE_NAME_KEY);
  if (role !== "BUSINESS") return;

  try {
    const response = await apiRequest("/business/places/me");
    const place = response?.places?.[0];
    if (place?.placeId !== undefined && place?.placeId !== null) {
      localStorage.setItem(PLACE_ID_KEY, String(place.placeId));
      if (place.placeName) localStorage.setItem(PLACE_NAME_KEY, place.placeName);
    }
  } catch {
    // 매장 조회에 실패해도 로그인은 계속 진행합니다.
  }
}

export function getBusinessPlaceName() {
  return localStorage.getItem(PLACE_NAME_KEY) || "";
}

export function getBusinessPlaceId() {
  const placeId =
    localStorage.getItem(PLACE_ID_KEY) ||
    import.meta.env.VITE_BUSINESS_PLACE_ID?.trim();
  if (!placeId) {
    throw new Error(
      "연결된 매장이 없습니다. 사업자 인증이 승인되고 매장이 연결되면 이용할 수 있어요.",
    );
  }
  return placeId;
}

export function businessPlacePath(path = "") {
  return `/business/places/${encodeURIComponent(getBusinessPlaceId())}${path}`;
}
