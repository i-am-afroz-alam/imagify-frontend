import React, { useContext } from "react";
import { assets, plans } from "../assets/assets";
import { AppContext } from "../context/AppContext";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";

const BuyCredit = () => {
  const { user, backendUrl, loadCreditData, token, setShowLogin } =
    useContext(AppContext);

  const navigate = useNavigate();

  const initPay = async (order) => {
    //what is options object? It is an object that contains the details of the payment such as the amount, currency, name, description, order id, and receipt. It also contains a handler function that will be called after the payment is completed successfully. This function will receive the response from Razorpay which contains the payment id, order id, and signature. We can use this information to verify the payment on the backend and then update the user's credit balance accordingly. After that, we can call the loadCreditData function to refresh the credit balance in the frontend and show a success message to the user.
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: "CreditPayment",
      description: "Credits Payment Description",
      order_id: order.id,
      receipt: order.receipt,

      //this handler function will be called after the payment is completed successfully. It will receive the response from Razorpay which contains the payment id, order id, and signature. We can use this information to verify the payment on the backend and then update the user's credit balance accordingly. After that, we can call the loadCreditData function to refresh the credit balance in the frontend and show a success message to the user.
      handler: async (res) => {
        console.log(res);
        try {
          const { data } = await axios.post(
            backendUrl + "/api/users/verify-razorpay",
            res,
            { headers: { token } },
          );
          if (data.success) {
            console.log(
              "Payment verified successfully. Updating credit balance.",
            );
            loadCreditData();
            navigate("/");
            toast.success("Credit Added Successfully");
          }
        } catch (error) {
          toast.error(error.message);
        }
      },
    };

    //this rzp function wiil open in new window and will show the Razorpay checkout form to the user where they can enter their payment details and complete the payment process. After the payment is completed, the handler function defined in the options object will be called with the response from Razorpay which we can use to verify the payment and update the credit balance.
    const rzp = new window.Razorpay(options);
    rzp.open();
  };
  const RazorpayPayment = async (planId) => {
    try {
      //this will check if the user is logged in or not with help of user state from context. If not, it will show the login modal. If yes, it will proceed with the payment process.
      if (!user) {
        setShowLogin(true);
      }
      //then we will make an API call for payment to the backend with the planId and token in the headers for authentication. The backend will create an order with Razorpay and return the order details which we will use to initiate the payment process.

      console.log("Making API call for payment with planId:", planId);
      const { data } = await axios.post(
        backendUrl + "/api/users/pay-razor",
        { planId },
        { headers: { token } },
      );

      //here if we receive the order details successfully, we will call the initPay function to initiate the payment process with Razorpay.
      if (data.success) {
        console.log(data);
        initPay(data.order);
      }
    } catch (error) {
      console.log(error.message);
      toast.error(error.message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0.2, y: 100 }}
      transition={{ duration: 1 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="min-h-[80vh text-center pt-14 mb-10]"
    >
      <button className="border border-gray-400 px-10 py-2 rounded-full mb-6">
        OUR PLAN
      </button>

      <h1 className="text-center text-3xl font-medium mb-6 sm:mb-10">
        Choose a plan
      </h1>

      <div className="flex flex-wrap justify-center gap-6 text-left">
        {plans.map((item, index) => (
          <div
            key={index}
            className="bg-white drop-shadow-sm border rounded-lg py-12 px-8 text-gray-600 hover:scale-105 transition-all duration-500"
          >
            <img width={40} src={assets.logo_icon} alt="" />
            <p className="mt-3 mb-1 font-semibold">{item.id}</p>
            <p className="mt-6">{item.desc}</p>
            <p className="mt-6">
              <span className="text-3xl font-medium">${item.price}</span>/
              {item.credits}credits
            </p>
            <button
              onClick={() => RazorpayPayment(item.id)}
              className="w-full bg-gray-800 text-white mt-8 text-sm rounded-md py-2.5 min-w-52"
            >
              {user ? "Purchase" : "Get Started"}
            </button>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default BuyCredit;
