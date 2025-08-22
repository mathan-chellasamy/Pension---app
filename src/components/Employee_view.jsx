import React from 'react'
import 'bootstrap/dist/css/bootstrap.min.css'
import "../Styles/Employee_view.css";
import {Link} from 'react-router-dom'
function Employee_view() {
    return (
        <div>
            <p className='text-center text-primary welcome'>WELCOME TO PENSION PORTAL</p>
            <div className='d-flex align-items-center justify-content-center form-sector'>
                <form className='form-employee'>
                    <div>
                        <label className='form-label mt-2 pt-3'>Enter your id</label>
                        <input type='text' placeholder='ID' className='form-control '></input>
                    </div>
                </form>
               
            </div>
             <div className='d-flex align-items-center justify-content-center m-5'>
                    <Link to="/editpension" className='btn btn-primary mx-4' style={{fontWeight:"bold"}}>View form</Link>
                    <Link to="/apply" className='btn btn-primary 'style={{fontWeight:"bold"}} >Create New</Link>
                </div>
        </div>
    )
}

export default Employee_view