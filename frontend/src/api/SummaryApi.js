export const baseURL = import.meta.env.VITE_API_URL;

const SummaryApi = {
  register: {
    url: "/api/v1/register",
    method: "post",
  },
  verifyUser: {
    url: (token) => `/api/v1/verify/${token}`,
    method: "post",
  },
  login: {
    url: "/api/v1/login",
    method: "post",
  },
  verifyOtp: {
    url: "/api/v1/verify-otp",
    method: "post",
  },
  profile: {
    url: "/api/v1/profile",
    method: "get",
    auth: true, // optional flag if you need auth headers
  },
  refreshToken: {
    url: "/api/v1/refresh",
    method: "post",
  },
  csrfRefreshToken: {
    url: "/api/v1/refresh-csrf",
    method: "post",
  },
  logout: {
    url: "/api/v1/logout",
    method: "post",
    auth: true,
  },
};

export default SummaryApi;
