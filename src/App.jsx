import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import PensionForm from "./components/pension";
import Signup from "./components/Auth/Signup";
import Signin from "./components/Auth/Signin";
import Forgotpassword from "./components/Auth/Forgotpassword";
import Employee_view from "./components/Employee_view";
import Pension_View_form from "./components/Pension_View_form";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/apply" element={<PensionForm />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/" element={<Signin/>}/>
        <Route path="/forgotpassword" element={<Forgotpassword/>}/>
        <Route path="/viewform" element={<Employee_view/>}/>
        <Route path="/editpension" element={<Pension_View_form/>}/>
      </Routes>
    </Router>
  );
}

export default App;
