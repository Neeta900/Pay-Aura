import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

export default function Pay() {
  const [toEmail, setToEmail] = useState("");
  const [amount, setAmount] = useState("");
  const userId = localStorage.getItem("userId");
  const nav = useNavigate();

  const pay = async () => {
    const res = await API.post("/pay", { userId, toEmail, amount });
    alert(res.data.message);
    nav("/dashboard");
  };

  return (
    <div>
      <h2>Send Payment</h2>

      <input placeholder="receiver email" value={toEmail} onChange={e => setToEmail(e.target.value)} />
      <br />
      <input placeholder="amount" value={amount} onChange={e => setAmount(e.target.value)} />
      <br />
      <button onClick={pay}>Pay</button>
    </div>
  );
}
