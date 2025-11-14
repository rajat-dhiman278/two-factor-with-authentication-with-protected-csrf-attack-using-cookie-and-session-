import React from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { toast } from "react-toastify";

import * as Yup from "yup";
import { useLocation, useNavigate } from "react-router-dom";
import SummaryApi from "../../api/SummaryApi";
import Axios from "../../services/AxiosInstance";

const VerifyOtp = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { email } = location.state || {};
  const validationSchema = Yup.object({
    otp: Yup.number().required("otp is required"),
  });

  return (
    <div className="h-screen flex-center">
      <div className="drop-shadow-2xl rounded-3xl bg-white p-5 mx-4 w-full  ">
        <Formik
          initialValues={{
            otp: "",
          }}
          validationSchema={validationSchema}
          onSubmit={async (values, { setSubmitting, resetForm }) => {
            const data = {
              email,
              otp: values.otp.toString(),
            };
            try {
              const res = await Axios({
                ...SummaryApi.verifyOtp,
                data: data,
              });
              // const res = await axios.post(
              //   `http://localhost:5000/api/v1/login`,
              //   values
              // );
              if (res.data.success) {
                toast.success("Login SuccessFull! 🎉");
                resetForm();
                setTimeout(() => {
                  navigate("/");
                }, 1000);
              }
            } catch (error) {
              toast.error(error?.response?.data?.message);
            } finally {
              setSubmitting(false);
            }
          }}
          validateOnChange={true}
          validateOnBlur={true}
        >
          {({ handleChange }) => (
            <Form>
              <div>
                <div className="mb-4">
                  <label htmlFor="email">OTP</label>
                  <div className="mt-2.5">
                    <Field
                      type="text"
                      name="otp"
                      className="bg-white border border-[#30303033] w-full px-3 py-2.5 rounded-xl"
                      placeholder="Enter Your OTP"
                      onChange={(e) => {
                        if (/^\s/.test(e.target.value)) {
                          return;
                        } else {
                          handleChange(e);
                        }
                      }}
                    />
                    <ErrorMessage
                      name="otp"
                      component="div"
                      className="text-xs text-red-600"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className=" flex gap-3 w-full ">
                  <button
                    type="submit"
                    className="text-white font-medium text-sm bg-[#6853E4] py-3.5 px-[26px] rounded-[18px] w-full hover:bg-blue-400 hover:text-black cursor-pointer"
                    //   disabled={isSubmitting}
                  >
                    Verify
                  </button>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default VerifyOtp;
