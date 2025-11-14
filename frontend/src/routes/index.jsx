import { useRoutes } from "react-router-dom";
import MainRoutes from "./MainRoutes";
import AuthRoutes from "./AuthRoutes";
import PageNotFound from "../pages/PageNotFound";

const ThemeRoutes = () => {
  const routing = useRoutes([
    AuthRoutes,
    MainRoutes,
    {
      path: "*",
      element: <PageNotFound />,
    },
  ]);
  return routing;
};

export default ThemeRoutes;
