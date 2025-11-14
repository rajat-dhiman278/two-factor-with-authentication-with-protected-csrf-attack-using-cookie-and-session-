import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Axios from "../../services/AxiosInstance";
import SummaryApi from "../../api/SummaryApi";
import { toast } from "react-toastify";

const VerifyLink = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const verifyToken = async () => {
    try {
      const res = await Axios({
        ...SummaryApi.verifyUser,
        url: SummaryApi.verifyUser.url(token),
      });

      console.log("res", res);

      if (res.data.success) {
        toast.success("Login Successful! 🎉");
        setTimeout(() => {
          navigate("/auth/login");
        }, 1000);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  };

  useEffect(() => {
    if (token) verifyToken();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return;
};

export default VerifyLink;
