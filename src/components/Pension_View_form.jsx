import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";
import { useParams } from "react-router-dom";

function Pension_View_form() {
  const { na_ka_no } = useParams();
  console.log("na_ka_no:", na_ka_no);
  const decodedNaKaNo = decodeURIComponent(na_ka_no);
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB");
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(
  `http://139.59.25.185/pensioner/by-na_ka-no?na_ka_no=${decodedNaKaNo}`,
  { headers: { accept: "application/json" } }
);
        // if (response.data.status === "success") {
          setFormData(response.data);
        // } else {
        //   console.log("Error fetching data:", response.data);
        //   setError("Failed to fetch data");
        // }
      } catch (err) {
        setError(err.message);
         console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [na_ka_no]);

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
            <label className="col-sm-4 col-form-label">Municipality:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formData.municipality || "N/A"}</span>
            </div>
          </div>
          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Post:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formData.post || "N/A"}</span>
            </div>
          </div>
          <div className="row mb-3">
            <label className="col-sm-4 col-form-label">Date of Retirement:</label>
            <div className="col-sm-8">
              <span className="form-control bg-light">{formatDate(formData.date_of_retirement)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Document Download Section */}
      {formData.has_docs && (
        <div className="card mb-4">
          <div className="card-header bg-success text-white">Download Documents</div>
          <div className="card-body">
            {formData.has_docs.appointment && formData.download_links?.appointment && (
              <a
                href={`http://139.59.25.185${formData.download_links.appointment}`}
                className="btn btn-outline-primary m-2"
                target="_blank"
                rel="noopener noreferrer"
                download
              >
                Download Appointment Document
              </a>
            )}
            {formData.has_docs.retirement && formData.download_links?.retirement && (
              <a
                href={`http://139.59.25.185${formData.download_links.retirement}`}
                className="btn btn-outline-primary m-2"
                target="_blank"
                rel="noopener noreferrer"
                download
              >
                Download Retirement Document
              </a>
            )}
            {formData.has_docs.death && formData.download_links?.death && (
              <a
                href={`http://139.59.25.185${formData.download_links.death}`}
                className="btn btn-outline-primary m-2"
                target="_blank"
                rel="noopener noreferrer"
                download
              >
                Download Death Document
              </a>
            )}
          </div>
        </div>
      )}

      {/* You can add more sections here for other fields as needed */}
    </div>
  );
}

export default Pension_View_form;