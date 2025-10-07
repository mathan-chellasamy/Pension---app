import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";

import PensionForm from "./components/peneditcopy";
import Signup from "./components/Auth/Signup";
import Signin from "./components/Auth/Signin";
import Forgotpassword from "./components/Auth/Forgotpassword";
import Employee_view from "./components/Employee_view";
import Pension_View_form from "./components/Pension_View_form";
import Header from "./components/Utils/Header";
import Home from "./components/Home";

function App() {
  return (
    <Router>
      <MainLayout />
    </Router>
  );
}

function MainLayout() {
  const location = useLocation();


  const hideHeaderRoutes = ["/", "/signup", "/forgotpassword"];

  const shouldShowHeader = !hideHeaderRoutes.includes(location.pathname);

  return (
    <>
      {shouldShowHeader && <Header />}
      <Routes>
        <Route path="/" element={<Signin />} />
        <Route path="/home" element={<Home />} />
        <Route path="/forgotpassword" element={<Forgotpassword />} />
        <Route path="/apply" element={<PensionForm />} />
        <Route path="/viewform" element={<Employee_view />} />
        <Route path="/editpension/:na_ka_no" element={<Pension_View_form/>}/>
     </Routes>
    </>
  );
}

export default App;