import { toast } from "react-toastify";
import Axios from "../../services/AxiosInstance";
import SummaryApi from "../../api/SummaryApi";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  const handleLogout = async () => {
    try {
      const res = await Axios({
        ...SummaryApi.logout,
      });
      console.log("Res--->", res.data);
      if (res.data.success) {
        toast.success("Logout SuccessFull! 🎉");
        navigate("/auth/login");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  };
  return (
    <div>
      <button
        type="button"
        className="text-white font-medium text-sm bg-[#6853E4] py-3.5 px-[26px] rounded-[18px] w-full hover:bg-blue-400 hover:text-black cursor-pointer"
        onClick={handleLogout}
        //   disabled={isSubmitting}
      >
        Logout
      </button>
    </div>
  );
};

export default Home;
