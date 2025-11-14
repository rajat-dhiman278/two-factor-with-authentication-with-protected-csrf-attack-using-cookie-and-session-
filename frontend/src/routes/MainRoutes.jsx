import { lazy } from "react";
import Loadable from "../components/Loadable";
import MainLayout from "../layout/MainLayout";
import AuthGuard from "../services/AuthGuard";

const Home = Loadable(lazy(() => import("../pages/Home/Home")));

const MainRoutes = {
  path: "/",
  element: (
    <AuthGuard auth={true}>
      <MainLayout />
    </AuthGuard>
  ),
  children: [
    {
      path: "/",
      element: <Home />,
    },
  ],
};
export default MainRoutes;
