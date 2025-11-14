import axios from "axios";
import SummaryApi, { baseURL } from "../api/SummaryApi";

const getCookie = (name) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(";").shift();
};

const Axios = axios.create({
  baseURL: baseURL,
  withCredentials: true,
});

Axios.interceptors.request.use(
  (config) => {
    if (
      config.method === "post" ||
      config.method === "put" ||
      config.method === "delete"
    ) {
      const csrfToken = getCookie("csrfToken");
      if (csrfToken) {
        config.headers["x-csrf-token"] = csrfToken;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

let isRefreshing = false;
let isRefreshingCSRFToken = false;
let failedQueue = [];
let csrfFailedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

const processCSRFQueue = (error, token = null) => {
  csrfFailedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  csrfFailedQueue = [];
};

Axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      (error.response?.status === 401 || error.response?.status === 403) &&
      !originalRequest._retry
    ) {
      const errorCode = error.response.data?.code || "";

      if (errorCode.startsWith("CSRF_")) {
        if (isRefreshingCSRFToken) {
          return new Promise((resolve, reject) => {
            return csrfFailedQueue.push({ resolve, reject });
          }).then(() => Axios(originalRequest));
        }
        originalRequest._retry = true;
        isRefreshingCSRFToken = true;

        try {
          await Axios({ ...SummaryApi.csrfRefreshToken });
          processCSRFQueue(null);
          return Axios(originalRequest);
        } catch (error) {
          processCSRFQueue(error, null);
          console.error("Failed to refresh csrf token", error);
          return Promise.reject(error);
        } finally {
          isRefreshingCSRFToken = false;
        }
      }
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          return failedQueue.push({ resolve, reject });
        }).then(() => {
          return Axios(originalRequest);
        });
      }
      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await refreshTokenAccess();
        // await Axios({ ...SummaryApi.refreshToken });
        processQueue(null);
        return Axios(originalRequest);
      } catch (error) {
        processQueue(error, null);
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export const refreshTokenAccess = async () => {
  try {
    const res = await Axios({
      ...SummaryApi.refreshToken,
    });
    return res;
  } catch (error) {
    console.log(error);
  }
};

export default Axios;
