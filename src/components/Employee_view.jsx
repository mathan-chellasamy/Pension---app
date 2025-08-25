import React, { useState } from 'react'
import 'bootstrap/dist/css/bootstrap.min.css'
import "../Styles/Employee_view.css";
import { Link, useNavigate } from 'react-router-dom'

function Employee_view() {
    const [na_ka_no, setNaKaNo] = useState('');
    const navigate = useNavigate();

    const handleViewForm = () => {
    // if (na_ka_no.trim()) {
        navigate(`/editpension/${encodeURIComponent(na_ka_no.trim())}`);
    // }
};

    return (
        <div>
            <p className='text-center text-primary welcome'>WELCOME TO PENSION PORTAL</p>
            <div className='d-flex align-items-center justify-content-center form-sector'>
                <form className='form-employee' onSubmit={e => e.preventDefault()}>
                    <div>
                        <label className='form-label mt-2 pt-3'>Enter your Na Ka No</label>
                        <input
                            type='text'
                            placeholder='Na Ka No'
                            className='form-control'
                            value={na_ka_no}
                            onChange={e => setNaKaNo(e.target.value)}
                        />
                    </div>
                </form>
            </div>
            <div className='d-flex align-items-center justify-content-center m-5'>
                <button
                    className='btn btn-primary mx-4'
                    style={{ fontWeight: "bold" }}
                    onClick={handleViewForm}
                    disabled={!na_ka_no.trim()}
                >
                    View form
                </button>
                {/* <Link to="/apply" className='btn btn-primary' style={{ fontWeight: "bold" }}>Create New</Link> */}
            </div>
        </div>
    )
}

export default Employee_view