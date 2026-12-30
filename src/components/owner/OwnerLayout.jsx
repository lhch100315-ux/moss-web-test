import { Outlet } from "react-router-dom";
import Footer from "../common/Footer";
import OwnerHeader from "./OwnerHeader";

export default function OwnerLayout() {
  return (
    <>
      <OwnerHeader />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
