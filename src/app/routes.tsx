import { createBrowserRouter } from "react-router";
import { Root } from "./components/Root";
import { Home } from "./pages/Home";
import { About } from "./pages/About";
import { Menu } from "./pages/Menu";
import { Reservations } from "./pages/Reservations";
import { Login } from "./pages/Login";
import { Cart } from "./pages/Cart";
import { Profile } from "./pages/Profile";
import { Admin } from "./pages/Admin";
import { PaymentProcessing } from "./pages/PaymentProcessing";
import { PaymentResult } from "./pages/PaymentResult";
import { QRDisplay } from "./pages/QRDisplay";
import { NotFound } from "./pages/NotFound";
import { ForgotPassword } from "./pages/ForgotPassword";
import { ResetPassword } from "./pages/ResetPassword";
import { VerifyEmail } from "./pages/VerifyEmail";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "about", Component: About },
      { path: "menu", Component: Menu },
      { path: "reservations", Component: Reservations },
      { path: "login", Component: Login },
      { path: "cart", Component: Cart },
      { path: "profile", Component: Profile },
      { path: "admin", Component: Admin },
      { path: "payment/processing", Component: PaymentProcessing },
      { path: "payment/result", Component: PaymentResult },
      { path: "payment/qr", Component: QRDisplay },
      { path: "forgot-password", Component: ForgotPassword },
      { path: "reset-password", Component: ResetPassword },
      { path: "verify-email", Component: VerifyEmail },
      { path: "*", Component: NotFound },
    ],
  },
]);
