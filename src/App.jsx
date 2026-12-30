import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
  Outlet,
} from "react-router-dom";

import Layout from "./components/common/Layout";
import OwnerLayout from "./components/owner/OwnerLayout";
import { getUserRole, isAuthenticated } from "./auth/session";

// 인증 페이지 (Layout 바깥 - 헤더/푸터 없음)
import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage";
import OwnerSignupPage1 from "./pages/auth/OwnerSignupPage1";
import OwnerSignupPage2 from "./pages/auth/OwnerSignupPage2";
import OwnerSignupPage3 from "./pages/auth/OwnerSignupPage3";
import AccountHelpPage from "./pages/auth/AccountHelpPage";

// 사용자 페이지
import MainPage from "./pages/user/MainPage";
import MyPage from "./pages/user/MyPage";
import FavoritePage from "./pages/user/FavoritePage";
import MyReviewsPage from "./pages/user/MyReviewsPage";
import ProfileEditPage from "./pages/user/ProfileEditPage";

// 업주 페이지
import DashboardPage from "./pages/owner/DashboardPage";
import ReviewPage from "./pages/owner/ReviewPage";
import EventPage from "./pages/owner/EventPage";
import StorePage from "./pages/owner/StorePage";
import AdPage from "./pages/owner/AdPage";

// 공통 페이지
import DetailPage from "./pages/common/DetailPage";
import ReviewWritePage from "./pages/common/ReviewWritePage";
import SearchPage from "./pages/common/SearchPage";
import ReportPage from "./pages/common/ReportPage";

const router = createBrowserRouter([
  // 인증 화면은 공통 레이아웃 바깥에 둡니다.
  {
    path: "/login",
    element: isAuthenticated() ? <Navigate to="/" replace /> : <LoginPage />,
  },
  {
    path: "/signup",
    element: <SignupPage />,
  },
  {
    path: "/signup/owner",
    element: <OwnerSignupPage1 />,
  },
  {
    path: "/signup/business",
    element: <Navigate to="/signup/owner" replace />,
  },
  {
    path: "/owner-signup/2",
    element: <OwnerSignupPage2 />,
  },
  {
    path: "/owner-signup/3",
    element: <OwnerSignupPage3 />,
  },
  {
    path: "/find-account",
    element: <AccountHelpPage />,
  },

  // 메인 서비스는 로그인한 사용자만 접근할 수 있습니다.
  {
    element: <RequireAuth />,
    children: [
      {
        element: <Layout />,
        children: [
          { path: "/", element: <MainPage /> },
          { path: "/main", element: <MainPage /> },
          { path: "/search", element: <SearchPage /> },
          { path: "/cafes", element: <SearchPage /> },
          { path: "/cafe/:id", element: <DetailPage /> },
          { path: "/place/:id", element: <DetailPage /> },
          { path: "/detail", element: <DetailPage /> },
          { path: "/mypage", element: <MyPage /> },
          { path: "/mypage/edit", element: <ProfileEditPage /> },
          { path: "/my-reviews", element: <MyReviewsPage /> },
          { path: "/favorite", element: <FavoritePage /> },
          { path: "/favorites", element: <FavoritePage /> },
          { path: "/bookmarks", element: <FavoritePage /> },
          { path: "/reports", element: <ReportPage /> },
          { path: "/my-report", element: <ReportPage /> },
          { path: "/report", element: <ReportPage /> },
          { path: "/review/write", element: <ReviewWritePage /> },
        ],
      },

      // 업주 화면은 업주 전용 상단 바(OwnerHeader)를 씁니다.
      {
        element: <RequireBusiness />,
        children: [
          {
            element: <OwnerLayout />,
            children: [
              { path: "/owner/dashboard", element: <DashboardPage /> },
              { path: "/owner/store", element: <StorePage /> },
              { path: "/owner/review", element: <ReviewPage /> },
              { path: "/owner/event", element: <EventPage /> },
              { path: "/owner/ad", element: <AdPage /> },
            ],
          },
        ],
      },
    ],
  },

  {
    path: "*",
    element: <Navigate to="/login" replace />,
  },
]);

function RequireAuth() {
  return isAuthenticated() ? <Outlet /> : <Navigate to="/login" replace />;
}

function RequireBusiness() {
  return getUserRole() === "BUSINESS" ? (
    <Outlet />
  ) : (
    <Navigate to="/" replace />
  );
}

export default function App() {
  return <RouterProvider router={router} />;
}
