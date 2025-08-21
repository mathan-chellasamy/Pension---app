import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import PensionForm from "./components/pension";
import Signup from "./components/Auth/Signup";
import Signin from "./components/Auth/Signin";
import Forgotpassword from "./components/Auth/Forgotpassword";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/apply" element={<PensionForm />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/" element={<Signin/>}/>
        <Route path="/forgotpassword" element={<Forgotpassword/>}/>
      </Routes>
    </Router>
  );
}

export default App;
