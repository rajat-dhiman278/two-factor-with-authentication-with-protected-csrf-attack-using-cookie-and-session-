import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { refreshTokenAccess } from "./AxiosInstance";

const isAuthenticated = () => {
  const token = Cookies.get("accessToken");
  if (!token) return false;

  try {
    const decoded = jwtDecode(token);
    const currentTime = Date.now() / 1000; // seconds
    return decoded.exp > currentTime;
  } catch (err) {
    console.log(err);
    return false;
  }
};

const AuthGuard = ({ children, auth }) => {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // useEffect(() => {
  //   const checkAuth = async () => {
  //     const token = Cookies.get("accessToken");
  //     const refresh = Cookies.get("refreshToken");
  //     // const loggedIn = token && isAuthenticated();

  //     // Case 1: Protected route but not logged in
  //     // if (auth && (!loggedIn || !refresh)) {
  //     //   navigate("/auth/login");
  //     //   return;
  //     // }

  //     if (token && !isAuthenticated() && refresh) {
  //       await refreshTokenAccess();
  //     }

  //     // 🔸 Case 2: Public route but user already logged in
  //     // if (!auth && loggedIn) {
  //     //   navigate("/");
  //     //   return;
  //     // }
  //     const userIsAuthenticated = isAuthenticated();

  //     if (auth && !userIsAuthenticated) {
  //       navigate("/auth/login");
  //     }
  //     if (!auth && userIsAuthenticated) {
  //       navigate("/");
  //     }
  //     // 🔸 Otherwise, allow access
  //     setLoading(false);
  //   };

  //   checkAuth();
  // }, [auth, navigate]);

  useEffect(() => {
    const checkAuth = async () => {
      const token = Cookies.get("accessToken");
      const refresh = Cookies.get("refreshToken");

      // Refresh when:
      // 1) accessToken is missing
      // 2) accessToken is expired
      if (refresh && (!token || !isAuthenticated())) {
        await refreshTokenAccess();
      }

      const userIsAuthenticated = isAuthenticated();

      if (auth && !userIsAuthenticated) {
        navigate("/auth/login");
        return;
      }

      if (!auth && userIsAuthenticated) {
        navigate("/");
        return;
      }

      setLoading(false);
    };

    checkAuth();
  }, [auth, navigate]);

  if (loading) return null;

  return <>{children}</>;
};

export default AuthGuard;
