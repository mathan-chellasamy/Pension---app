import React, { useState } from 'react'
import axios from 'axios';
function Forgotpassword() {
    const [email, setemail] = useState('')
    const [password, setpassword] = useState('')
    const [Modalmodel,setModalmodel]=useState(false)
    const [Modalmessage,setModalmessage]=useState(false)
    const handleforgot = (e) => {
        e.preventDefault();
        const trimmedEmail = email.trim().toLowerCase();

        axios
            .get('http://139.59.25.185/user_auth/email/available', {
                params: { email: trimmedEmail },
            })
            .then((response) => {

                const status = response.data?.detail?.status;
                const message = response.data?.detail?.message;

                if (status === 'success') {
                    setModalmessage('Email not Registered Please Sign up')
                    setModalmodel(true)
                } else if (status === 'error' && message === 'Email is already registered') {
                    const ResetUsers = { email: trimmedEmail, password: password };
                    axios
                        .post('https://api.meiporul.in/user_auth/set-password', ResetUsers)
                        .then(() => {
                            setModalmessage("Password Updated successfully,Please login")
                            setModalmodel(true)
                            setemail('');
                            setpassword('');
                        })
                        .catch((error) => {
                            console.error('Password reset failed:', error);
                            alert('Something went wrong while resetting the password.');
                        });
                } else {
                    console.log('Unexpected response structure:', response.data);
                    alert('Unexpected server response.');
                }
            })
            .catch((error) => {
                console.log('The error is', error);
                alert('Failed to check email availability.');
            });
    };

    return (
        <>
            <div className="forgot-section d-flex justify-content-center align-items-center vh-100">
                <div className='container'>
                    <div className='row justify-content-center'>
                        <div className='col-12 col-sm-10 col-md-8 col-lg-6'>
                            <form className='shadow p-4 rounded bg-white forgot-form'>
                                <h4 className="text-center mb-4" style={{ color: "skyblue" }}>
                                    Forgot Password
                                </h4>
                                <div className="mb-3">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        placeholder="Enter Email"
                                        className="form-control"
                                        onChange={(e) => setemail(e.target.value)}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">New Password</label>
                                    <input
                                        type="password"
                                        placeholder="Password"
                                        className="form-control"
                                        onChange={(e) => setpassword(e.target.value)}
                                    />
                                </div>
                                <div className="d-flex justify-content-center">
                                    <button className="btn btn-primary w-100" onClick={handleforgot}>Confirm</button>
                                </div>
                            </form>
                        </div>

                    </div>

                </div>
            </div>
            {Modalmodel && (
                <div className='modal fade show d-block' tabIndex="-1">
                    <div className='modal-dialog'>
                        <div className='modal-content'>
                            <div className='modal-header'>
                                <h4 className='modal-title'></h4>
                                <button className='btn-close' onClick={() => { setModalmodel(false); if (Modalmessage === "Email not Registered Please Sign up") { navigate('/Signup') } else if (Modalmessage === 'Password Updated successfully,Please login') { navigate('/login') } }}></button>
                            </div>
                            <div className='modal-body'>
                                <p>{Modalmessage}</p>
                            </div>
                            <div className='modal-footer'>
                                <button className='btn btn-danger' onClick={() => { setModalmodel(false); if (Modalmessage === "Email not Registered Please Sign up") { navigate('/Signup') } else if (Modalmessage === 'Password Updated successfully,Please login') { navigate('/login') } }}>Close</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </>
    )
}

export default Forgotpassword