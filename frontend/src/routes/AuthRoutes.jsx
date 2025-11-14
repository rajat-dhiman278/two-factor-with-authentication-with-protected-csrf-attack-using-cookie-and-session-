import { lazy } from "react";
import Loadable from "../components/Loadable";
import AuthGuard from "../services/AuthGuard";
import AuthLayout from "../layout/AuthLayout";

const Login = Loadable(lazy(() => import("../pages/Auth/Login")));
const Register = Loadable(lazy(() => import("../pages/Auth/Register")));
const VerifyOtp = Loadable(lazy(() => import("../pages/Auth/VerifyOtp")));
const TokenVerify = Loadable(lazy(() => import("../pages/Auth/VerifyLink")));
const AuthRoutes = {
  path: "auth",
  element: (
    <AuthGuard auth={false}>
      <AuthLayout />
    </AuthGuard>
  ),
  children: [
    {
      path: "login",
      element: <Login />,
    },
    {
      path: "register",
      element: <Register />,
    },
    {
      path: "verify-otp",
      element: <VerifyOtp />,
    },
    {
      path: "token/:token",
      element: <TokenVerify />,
    },
  ],
};
export default AuthRoutes;
