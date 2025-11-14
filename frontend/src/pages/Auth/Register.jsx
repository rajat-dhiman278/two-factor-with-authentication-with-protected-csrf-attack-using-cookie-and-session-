import React, { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { Eye, EyeOff } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import * as Yup from "yup";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Axios from "../../services/AxiosInstance";
import SummaryApi from "../../api/SummaryApi";

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const validationSchema = Yup.object({
    name: Yup.string().required("Business name is required"),
    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required"),
    password: Yup.string().required("Password is required"),
    // password: Yup.string()
    //   .min(12, "Password must be at least 8 characters")
    //   .matches(/[a-z]/, "Must contain at least one lowercase letter")
    //   .matches(/[A-Z]/, "Must contain at least one uppercase letter")
    //   .matches(/[0-9]/, "Must contain at least one number")
    //   .matches(/[\W_]/, "Must contain at least one special character")
    //   .required("Password is required"),
  });

  return (
    <>
      <div className="h-screen flex-center">
        <div className="drop-shadow-2xl rounded-3xl bg-white p-5 mx-4 w-full  ">
          <Formik
            initialValues={{
              name: "",
              email: "",
              password: "",
            }}
            validationSchema={validationSchema}
            onSubmit={async (values, { setSubmitting, resetForm }) => {
              try {
                const res = await Axios({
                  ...SummaryApi.register,
                  data: values,
                });
                // const res = await axios.post(
                //   `http://localhost:5000/api/v1/register`,
                //   values
                // );
                console.log("res--", res);
                if (res.data.success) {
                  toast.success("Success! 🎉");
                  navigate("/auth/verify-otp", {
                    state: { email: values.email },
                  });
                  resetForm();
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
            {({ handleChange, isSubmitting }) => (
              <Form>
                <div>
                  <div>
                    <label htmlFor="username">User Name</label>
                    <div className="mt-2.5">
                      <Field
                        type="text"
                        name="name"
                        className="bg-white border border-[#30303033] w-full px-3 py-2.5 rounded-xl"
                        placeholder="Enter Your FullName"
                        onChange={(e) => {
                          if (/^\s/.test(e.target.value)) {
                            return;
                          } else {
                            handleChange(e);
                          }
                        }}
                      />
                      <ErrorMessage
                        name="name"
                        component="div"
                        className="text-xs text-red-600"
                      />
                    </div>
                  </div>
                  <div className="my-4">
                    <label htmlFor="email">Email</label>
                    <div className="mt-2.5">
                      <Field
                        type="email"
                        name="email"
                        className="bg-white border border-[#30303033] w-full px-3 py-2.5 rounded-xl"
                        placeholder="Enter Your Email"
                        onChange={(e) => {
                          if (/^\s/.test(e.target.value)) {
                            return;
                          } else {
                            handleChange(e);
                          }
                        }}
                      />
                      <ErrorMessage
                        name="email"
                        component="div"
                        className="text-xs text-red-600"
                      />
                    </div>
                  </div>
                  <div className="my-4">
                    <label htmlFor="password">Password</label>
                    <div className="mt-2.5">
                      <div className="bg-white border border-[#30303033] w-full px-3 py-2.5 rounded-xl flex justify-between gap-x-2">
                        <Field
                          type={showPassword ? "text" : "password"}
                          name="password"
                          placeholder="Enter Your Password"
                          className="outline-0 w-full flex-1"
                          onChange={(e) => {
                            if (/^\s/.test(e.target.value)) {
                              return;
                            } else {
                              handleChange(e);
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff /> : <Eye />}
                        </button>
                      </div>
                      <ErrorMessage
                        name="password"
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
                      disabled={isSubmitting}
                    >
                      Register
                    </button>
                  </div>
                </div>
              </Form>
            )}
          </Formik>
          <p className="mt-3 text-center">
            Already have an account?{" "}
            <span
              className="hover:underline cursor-pointer text-[#6853E4]"
              onClick={() => navigate("/login")}
            >
              Sign in
            </span>
          </p>
        </div>
      </div>
      <ToastContainer />
    </>
  );
};

export default Register;
