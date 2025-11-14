import { ToastContainer } from "react-toastify";
import ScrollTop from "./components/ScrollTop";
import ThemeRoutes from "./routes";
const App = () => {
  return (
    <>
      <ScrollTop>
        <ThemeRoutes />
      </ScrollTop>
      <ToastContainer />
    </>
  );
};

export default App;
