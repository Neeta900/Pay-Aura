import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

export default function AddMoney() {
  const userId = localStorage.getItem("userId");
  const [amount, setAmount] = useState("");
  const nav = useNavigate();

  const add = async () => {
    await API.post("/addmoney", { userId, amount });
    alert("Money Added!");
    nav("/dashboard");
  };

  return (
    <div>
      <h2>Add Money</h2>
      <input placeholder="amount" value={amount} onChange={e => setAmount(e.target.value)} />
      <br />
      <button onClick={add}>Add</button>
    </div>
  );
}
