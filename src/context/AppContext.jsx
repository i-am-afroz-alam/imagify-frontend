import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export const AppContext = createContext();

const AppContextProvider = (props) => {
  const [user, setUser] = useState(false);
  const [showLogin, SetShowLogin] = useState(false);

  const navigate = useNavigate();

  //Token state to check if user is logged in or not.It is stored in local storage and is used to authenticate the user in the backend.
  const [token, setToken] = useState(localStorage.getItem("token"));

  //Credit state to check if user has credit or not. It is used to check if user can upload images or not.
  const [credit, setCredit] = useState("");

  //backend url from .env file. It is used to make API calls to the backend.
  const backendUrl =
    import.meta.env.VITE_BACKEND_URL || import.meta.env.BACKEND_URL || "";

  const loadCreditData = async () => {
    try {
      const { data } = await axios.get(backendUrl + "/api/users/credits", {
        headers: { token },
      });
      console.log("Did data come in loadCreditData function?", data);
      if (data.success) {
        console.log(data);
        setUser(data.user);
        setCredit(data.credit);
      } else {
        console.log("In load Credit Data if data.success is false");
        console.log(data.message);
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
    toast.success("Logged out successfully");
  };

  const generateImage = async (prompt) => {
    console.log(prompt);
    try {
      const { data } = await axios.post(
        backendUrl + "/api/image/generate-image",
        { prompt },
        { headers: { token } },
      );

      if (data.success) {
        console.log("data recieved");
        loadCreditData();
        return data.resultImage;
      } else {
        toast.error(data.message);
        loadCreditData();
        console.log("Data in generateImage" + data);
        console.log("Credit:" + data.credit);
        if (data.credit === 0) {
          navigate("/buy");
        }
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (token) {
      loadCreditData();
    }
  }, [token]);

  const value = {
    user,
    setUser,
    showLogin,
    SetShowLogin,
    token,
    setToken,
    credit,
    setCredit,
    backendUrl,
    loadCreditData,
    logout,
    generateImage,
  };

  return (
    <AppContext.Provider value={value}>{props.children}</AppContext.Provider>
  );
};

export default AppContextProvider;
