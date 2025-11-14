import { Outlet } from "react-router-dom";

const AuthLayout = () => (
  <div className="h-screen w-screen flex-center">
    <Outlet />
  </div>
);

export default AuthLayout;
