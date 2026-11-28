import { Route, Routes } from "react-router-dom";
import Home from "../Home/Home";
import User from "../User/User";
import ChangePassword from "../ChangePassword/ChangePassword";
import Login from "../Login/Login";
import ForgotPassword from "../ForgotPassword/ForgotPassword";
import Register from "../Register/Register";
import ProtectedRoute from "../../components/ProtectedRoute/ProtectedRoute";

export default function Main() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/user" element={<ProtectedRoute><User /></ProtectedRoute>}/>
      <Route path="/ChangePassword" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>}/>
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}