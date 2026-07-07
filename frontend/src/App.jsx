import Login from "./components/Login";
import Quotation from "./pages/quotation/Quotation";
import Organization from "./pages/organization/Organization";
import Profile from "./pages/profile/Profile";
import { Route, Routes } from "react-router";
import ProtectedRoutes from "./components/ProtectedRoutes";
import ForgotPassword from "./components/ForgotPassword";
import User from "./pages/user/User";
import Customers from "./pages/customers/Customers";
import Invoice from "./pages/invoice/Invoice";
import Product from "./pages/products/Product";
import Accounts from "./pages/accounts/Accounts";
import Reports from "./pages/reports/Reports";
import { AuthProvider } from "./context/AuthContext";
import { ModalProvider } from "./context/ModalContext";



function App() {
  return (
    <AuthProvider>
      <ModalProvider>
        <Routes> 
     
            <Route path="/" element={<Login />} />
          <Route path="/forgotPassword" element={<ForgotPassword />} />

          <Route element={<ProtectedRoutes />}>
            <Route path="/quotation" element={<Quotation />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/org" element={<Organization />} />
            <Route path="/user" element={<User />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/invoice" element={<Invoice />} />
            <Route path="/products" element={<Product />} />
            <Route path="/accounts" element={<Accounts />} />
            <Route path="/reports" element={<Reports />} />
          </Route>
        </Routes>
      </ModalProvider>
    </AuthProvider>
  );
}

export default App;
