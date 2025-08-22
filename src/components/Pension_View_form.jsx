import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";

function PensionDetailsView() {
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Helper function to format dates
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB"); // dd/mm/yyyy
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const municipalityId = "NAKA12345"; // Hardcoded for now, you can make it dynamic
        const response = await axios.get(
          `http://139.59.25.185/initiator/initiator/${municipalityId}`,
          {
            headers: {
              accept: "application/json",
            },
          }
        );

        if (response.data.status === "success") {
          setFormData(response.data.data);
        } else {
          setError("Failed to fetch data");
        }
      } catch (err) {
        setError("Error fetching data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-primary" role="status"></div>
        <p>Loading pension details...</p>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger mt-5 text-center">{error}</div>;
  }

  if (!formData) {
    return <div className="alert alert-warning mt-5 text-center">No data available</div>;
  }

  return (
    <div className="container my-4">
      <h2 className="text-center mb-4 text-primary">Pension Calculation Sheet</h2>

      {/* Employee Details Section */}
      <div className="card mb-4">
        <div className="card-header bg-primary text-white">Employee Details</div>
        <div className="card-body">
          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Na Ka No:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formData.na_ka_no || "N/A"}</span>
            </div>
          </div>

          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Ni Mu No:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formData.ni_mu_no || "N/A"}</span>
            </div>
          </div>

          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Employee Name:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formData.employee_name || "N/A"}</span>
            </div>
          </div>

          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Post Name:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formData.post_name || "N/A"}</span>
            </div>
          </div>

          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Nature of Retirement:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formData.retirement_nature || "N/A"}</span>
            </div>
          </div>

          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Date of Birth:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formatDate(formData.date_birth)}</span>
            </div>
          </div>

          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Date of Appointment:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formatDate(formData.date_appointment)}</span>
            </div>
          </div>

          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Date of Appointment (Consol):</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formatDate(formData.date_appointment_consol)}</span>
            </div>
          </div>

          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Date of Retirement:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formatDate(formData.date_retirement)}</span>
            </div>
          </div>

          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Date of Death:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formatDate(formData.date_death)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Pension Details Section */}
      <div className="card mb-4">
        <div className="card-header bg-primary text-white">Pension Details</div>
        <div className="card-body">
          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Last Pay Drawn:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formData.last_pay_drawn || "N/A"}</span>
            </div>
          </div>

          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Pension Amount:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formData.pension || "N/A"}</span>
            </div>
          </div>

          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Pension From:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formatDate(formData.pension_from)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Address Section */}
      <div className="card mb-4">
        <div className="card-header bg-primary text-white">Address</div>
        <div className="card-body">
          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Address Line 1:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formData.address_line1 || "N/A"}</span>
            </div>
          </div>
          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Address Line 2:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formData.address_line2 || "N/A"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Info */}
      <div className="card mb-4">
        <div className="card-header bg-secondary text-white">Additional Info</div>
        <div className="card-body">
          <p><strong>PPO No:</strong> {formData.ppo_no || "N/A"}</p>
          <p><strong>Municipality ID:</strong> {formData.municipality_id || "N/A"}</p>
          <p><strong>Created At:</strong> {formatDate(formData.created_at)}</p>
          <p><strong>Updated At:</strong> {formData.updated_at ? formatDate(formData.updated_at) : "N/A"}</p>
        </div>
      </div>
    </div>
  );
}

export default PensionDetailsView;
