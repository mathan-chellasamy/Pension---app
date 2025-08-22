
import React from "react";
import "../../Styles/Signup.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { Link } from "react-router-dom";

function Signup() {
    return (
        <div className="signup-section d-flex justify-content-center align-items-center vh-100">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-12 col-sm-10 col-md-8 col-lg-6">
                        <form className="Signup-form shadow p-4 rounded bg-white">
                            <h4 className="text-center mb-4" style={{ color: "skyblue" }}>
                                Sign up
                            </h4>

                            <div className="mb-3">
                                <label className="form-label">Username</label>
                                <input
                                    type="text"
                                    placeholder="Enter Username"
                                    className="form-control"
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Full Name</label>
                                <input
                                    type="text"
                                    placeholder="Enter Fullname"
                                    className="form-control"
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Email</label>
                                <input
                                    type="email"
                                    placeholder="Email"
                                    className="form-control"
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Phone Number</label>
                                <input
                                    type="text"
                                    placeholder="Phone Number"
                                    className="form-control"
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Password</label>
                                <input
                                    type="password"
                                    placeholder="Password"
                                    className="form-control"
                                />
                            </div>

                            <div className="d-flex justify-content-center">
                                <button className="btn btn-primary w-100">Sign up</button>
                            </div>

                            <div className="Signin-forgot-section d-flex flex-column flex-sm-row justify-content-between align-items-center mt-3">
                                <p className="mb-2 mb-sm-0 signin-section">
                                    Already have an account?{" "}
                                    <Link to="/signin" style={{ textDecoration: "none" }}>
                                        Sign in
                                    </Link>
                                </p>
                                <Link to="/forgotpassword" className="forgot-section" style={{ textDecoration: "none" }}>
                                    Forgot password
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Signup;
