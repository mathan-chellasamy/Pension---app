import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import "../../Styles/Signin.css";
import axios from 'axios'
function Signin() {
    const [email, setemail] = useState('')
    const [password, setpassword] = useState('')
    const navigate = useNavigate()
    const [messages, setmessages] = useState(false)
    const [modalbody, setmodalbody] = useState(false)
    const [isLoginSuccess, setIsLoginSuccess] = useState(false);

const handlelogin = (e) => {
    e.preventDefault();
    axios.post('http://139.59.25.185/user_auth/login', { email, password })
        .then(response => {
            console.log(response.data);
            setmodalbody(true);
            setmessages("Login successful");
            setIsLoginSuccess(true); 
            setemail('');
            setpassword('');
        })
        .catch(error => {
            setmodalbody(true);
            setmessages("Email not registered, please signup");
            setIsLoginSuccess(false); 
            console.error("The error is", error);
        });
};

const handleCloseModal = () => {
    setmodalbody(false);
    if (isLoginSuccess) {
        navigate('/viewform');
    }
};

    return (
        <div className="signin-section d-flex justify-content-center align-items-center vh-100">
            <div className='container'>
                <div className='row justify-content-center'>
                    <div className='col-12 col-sm-10 col-md-8 col-lg-6'>
                        <form className='shadow p-4 rounded bg-white Signin-form' onSubmit={handlelogin}>
                            <h4 className="text-center mb-4" style={{ color: "skyblue" }}>
                                Sign In
                            </h4>

                            <div className="mb-3">
                                <label className="form-label">Email</label>
                                <input
                                    type="email"
                                    placeholder="Email"
                                    className="form-control"
                                    onChange={(e) => setemail(e.target.value)}
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Password</label>
                                <input
                                    type="password"
                                    placeholder="Password"
                                    className="form-control"
                                    onChange={(e) => setpassword(e.target.value)}
                                />
                            </div>
                            <div className="d-flex justify-content-center">
                                <button className="btn btn-primary w-100" >Sign In</button>
                            </div>

                            <div className="Signup-forgot-section d-flex flex-column flex-sm-row justify-content-between align-items-center mt-3">
                                <p className="mb-2 mb-sm-0 signin-section">
                                    Don't have an account?{" "}
                                    <Link to="/signup" style={{ textDecoration: "none" }}>
                                        Sign up
                                    </Link>
                                </p>
                                <Link to="/forgotpassword" className="forgot-section" style={{ textDecoration: "none" }}>
                                    Forgot password
                                </Link>
                            </div>
                        </form>
                        {/* <div className='d-flex justify-content-center align-items-center my-3'>
                         <Link to="/apply" className='btn btn-primary' style={{textDecoration:"none",fontSize:"15px",color:"white",fontWeight:"bold"}}>View Form</Link>
                       </div> */}
                        {modalbody &&
                            (
                                <div className="modal-overlay">
                                    <div className='modal-content'>
                                        <button className='btn-close btn-primary' onClick={handleCloseModal}></button>

                                        <p>{messages}</p>
                                        <div className='close-section d-flex justify-content-center align-items-center'>
                                            <button className='btn btn-primary close-btn' onClick={handleCloseModal}>Close</button>


                                        </div>
                                    </div>
                                </div>
                            )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Signin