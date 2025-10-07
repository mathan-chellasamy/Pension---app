import React, { useState, useEffect, useCallback } from 'react';

// Main App Component for the Pension Calculator
function App() {
    // State to hold all form data, initialized with empty or default values
    const [formData, setFormData] = useState({
        ppoNo: '',
        nakanaNo: '',
        nimuNo: '',
        municipality: '', // Changed to directly store municipality name as text input
        employeeName: '',
        post: '',
        addressLine1: '',
        addressLine2: '',
        employeeDob: '',
        dateAppointmentConsolidated: '',
        dateAppointmentRegular: '',
        dateRetirement: '',
        dateOfDeath: '',
        natureRetirement: '',
        lastPayDrawn: 0,
        grossServiceYears: 0,
        grossServiceMonths: 0,
        grossServiceDays: 0,
        periodRegularServiceFrom: '',
        periodRegularServiceTo: '',
        periodContingencyServiceYears: 0,
        periodContingencyServiceMonths: 0,
        periodContingencyServiceDays: 0,
        nonQualifyingBoyServiceYears: 0,
        nonQualifyingBoyServiceMonths: 0,
        nonQualifyingBoyServiceDays: 0,
        nonQualifyingSuspensionYears: 0,
        nonQualifyingSuspensionMonths: 0,
        nonQualifyingSuspensionDays: 0,
        nonQualifyingLOPYears: 0,
        nonQualifyingLOPMonths: 0,
        nonQualifyingLOPDays: 0,
        familyPensionerName: '',
        familyPensionerDob: '',
        familyPensionerAddYears: 0,
        familyPensionEnhancedFrom: '',
        familyPensionEnhancedTo: '',
        familyPensionerDod: '',
        daPercentage: 50, // Default DA percentage
        recoveryAmount: 0,
        commutationPension: 0,
        commutationOneThirdPension: 0,
        commutationOther: '',
    });

    // State for calculated values, updated based on formData
    const [calculatedValues, setCalculatedValues] = useState({
        totalGrossServiceYears: 0,
        totalGrossServiceMonths: 0,
        totalGrossServiceDays: 0,
        netQualifyingServiceYears: 0,
        netQualifyingServiceMonths: 0,
        netQualifyingServiceDays: 0,
        numberOfHalfYears: 0,
        pensionAmount: 0,
        enhancedFamilyPension: 0,
        ordinaryFamilyPension: 0,
        daAmount: 0,
        dcrgGross: 0,
        netDcrg: 0,
    });

    // State to store uploaded PDF files (client-side handling only for now)
    const [uploadedPdfs, setUploadedPdfs] = useState({
        dateAppointmentConsolidatedPdf: null,
        dateRetirementPdf: null,
        dateOfDeathPdf: null,
        lastpaydrawnPdf: null,
    });

    // State for loading indicators and messages
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [showAlert, setShowAlert] = useState(false); // New state to control centered alert visibility

    // Base URL for the backend API
    const API_BASE_URL = 'http://139.59.25.185';

    // Helper to parse YYYY-MM-DD date string into a Date object
    const parseYyyyMmDd = (dateString) => {
        if (!dateString) return null;
        const parts = dateString.split('-');
        if (parts.length === 3) {
            // Month is 0-indexed in Date constructor
            return new Date(parts[0], parts[1] - 1, parts[2]);
        }
        return null;
    };

    // Helper to format Date object to DD.MM.YYYY for display
    const formatDateToDisplay = (date) => {
        if (!date) return '';
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
        const year = date.getFullYear();
        return `${day}.${month}.${year}`;
    };

    // Memoized function for all pension-related calculations
    const calculatePension = useCallback(() => {
        const lpd = parseFloat(formData.lastPayDrawn) || 0;
        const grossYrs = parseInt(formData.grossServiceYears) || 0;
        const grossMonths = parseInt(formData.grossServiceMonths) || 0;
        const grossDays = parseInt(formData.grossServiceDays) || 0;
        const lopYrs = parseInt(formData.nonQualifyingLOPYears) || 0;
        const lopMonths = parseInt(formData.nonQualifyingLOPMonths) || 0;
        const lopDays = parseInt(formData.nonQualifyingLOPDays) || 0;
        const boyYrs = parseInt(formData.nonQualifyingBoyServiceYears) || 0;
        const boyMonths = parseInt(formData.nonQualifyingBoyServiceMonths) || 0;
        const boyDays = parseInt(formData.nonQualifyingBoyServiceDays) || 0;
        const suspensionYrs = parseInt(formData.nonQualifyingSuspensionYears) || 0;
        const suspensionMonths = parseInt(formData.nonQualifyingSuspensionMonths) || 0;
        const suspensionDays = parseInt(formData.nonQualifyingSuspensionDays) || 0;
        const daPercent = parseFloat(formData.daPercentage) || 0;
        const recovery = parseFloat(formData.recoveryAmount) || 0;

        // 1. Total Gross Qualifying Service (as entered)
        const totalGrossYrs = grossYrs;
        const totalGrossMonths = grossMonths;
        const totalGrossDays = grossDays;

        // 2. Net Qualifying Service (Gross - All Non-Qualifying Services)
        // Convert all service periods to days for accurate subtraction
        let totalGrossDaysAll = totalGrossYrs * 365 + totalGrossMonths * 30 + totalGrossDays;
        let totalLOPDaysAll = lopYrs * 365 + lopMonths * 30 + lopDays;
        let totalBoyDaysAll = boyYrs * 365 + boyMonths * 30 + boyDays;
        let totalSuspensionDaysAll = suspensionYrs * 365 + suspensionMonths * 30 + suspensionDays;

        // Sum of all non-qualifying days
        let totalNonQualifyingDays = totalLOPDaysAll + totalBoyDaysAll + totalSuspensionDaysAll;
        let netDaysTotal = totalGrossDaysAll - totalNonQualifyingDays;

        if (netDaysTotal < 0) netDaysTotal = 0; // Ensure net service is not negative

        // Convert net days back to years, months, days
        let netYrs = Math.floor(netDaysTotal / 365);
        let remainingDays = netDaysTotal % 365;
        let netMonths = Math.floor(remainingDays / 30);
        let netDaysFinal = remainingDays % 30;

        // 3. Number of Half Years for Pension Calculation
        let totalNetMonthsForHalfYears = netYrs * 12 + netMonths;
        if (netDaysFinal > 0) {
            totalNetMonthsForHalfYears += 1; // Any remaining days roll up to next month for half-year calculation
        }

        let numberOfHalfYears = Math.floor(totalNetMonthsForHalfYears / 6);
        // If the remainder of months is 3 or more, it counts as another half year
        if (totalNetMonthsForHalfYears % 6 >= 3) {
            numberOfHalfYears += 1;
        }

        // 4. Pension Amount (LPD * NO OF HALF YEARS / 120)
        const pensionAmount = numberOfHalfYears > 0 ? (lpd * numberOfHalfYears) / 120 : 0;

        // 5. Enhanced Family Pension (LPD * 50%)
        const enhancedFamilyPension = lpd * 0.50;

        // 6. Ordinary Family Pension (LPD * 30%)
        const ordinaryFamilyPension = lpd * 0.30;

        // 7. DA Amount (Pension * DA %)
        const daAmount = pensionAmount * (daPercent / 100);

        // 8. DCRG Gross ((LPD + DA) * NO OF HALF YEARS / 4)
        const dcrgGross = numberOfHalfYears > 0 ? ((lpd + daAmount) * numberOfHalfYears) / 4 : 0;

        // 9. Net DCRG (DCRG Gross - Recovery)
        const netDcrg = dcrgGross - recovery;

        // Update the calculated values state
        setCalculatedValues({
            totalGrossServiceYears: totalGrossYrs,
            totalGrossServiceMonths: totalGrossMonths,
            totalGrossServiceDays: totalGrossDays,
            netQualifyingServiceYears: netYrs,
            netQualifyingServiceMonths: netMonths,
            netQualifyingServiceDays: netDaysFinal,
            numberOfHalfYears: numberOfHalfYears,
            pensionAmount: Math.round(pensionAmount),
            enhancedFamilyPension: Math.round(enhancedFamilyPension),
            ordinaryFamilyPension: Math.round(ordinaryFamilyPension),
            daAmount: Math.round(daAmount),
            dcrgGross: Math.round(dcrgGross),
            netDcrg: Math.round(netDcrg),
        });
    }, [formData]); // Recalculate whenever formData changes

    // Effect hook to run calculation whenever formData changes
    useEffect(() => {
        calculatePension();
    }, [formData, calculatePension]); // Depend on formData and calculatePension (memoized)

    // Handle input changes for text/number/date fields
    const handleChange = (e) => {
        const { name, value, type } = e.target;

        // ✅ Extra validation for date fields
        if (
            name === "employeeDob" ||
            name === "dateAppointmentConsolidated" ||
            name === "dateAppointmentRegular" ||
            name === "dateRetirement" ||
            name === "dateOfDeath" ||
            name === "familyPensionerDob" ||
            name === "familyPensionEnhancedFrom" ||
            name === "familyPensionEnhancedTo" ||
            name === "familyPensionerDod"
        ) {
            // Allow only proper YYYY-MM-DD
            const regex = /^(\d{4})-(\d{2})-(\d{2})$/;
            if (value && !regex.test(value)) {
                return; // 
            }
        }

        setFormData((prev) => ({
            ...prev,
            [name]: type === "number" ? parseFloat(value) : value,
        }));

        setMessage("");
        setError("");
    };

    // Handle PDF file uploads
    const handlePdfUpload = (e, fieldName) => {
        const file = e.target.files[0];
        if (file && file.type === 'application/pdf') {
            setUploadedPdfs((prev) => ({
                ...prev,
                [fieldName]: file,
            }));
            // In a real application, you would typically upload this file to a server
            // and store the returned URL/ID in your formData state.
            console.log(`Uploaded PDF for ${fieldName}:`, file.name);
        } else {
            setUploadedPdfs((prev) => ({
                ...prev,
                [fieldName]: null, // Clear if not a PDF or no file selected
            }));
            if (file) { // Only warn if a file was selected but it wasn't a PDF
                console.warn('Invalid file type. Please upload a PDF file.');
            }
        }
    };

    // Function to clear all form data
    const clearForm = () => {
        setFormData({
            ppoNo: '',
            nakanaNo: '',
            nimuNo: '',
            municipality: '',
            employeeName: '',
            post: '',
            addressLine1: '',
            addressLine2: '',
            employeeDob: '',
            dateAppointmentConsolidated: '',
            dateAppointmentRegular: '',
            dateRetirement: '',
            dateOfDeath: '',
            natureRetirement: '',
            lastPayDrawn: 0,
            grossServiceYears: 0,
            grossServiceMonths: 0,
            grossServiceDays: 0,
            periodRegularServiceFrom: '',
            periodRegularServiceTo: '',
            periodContingencyServiceYears: 0,
            periodContingencyServiceMonths: 0,
            periodContingencyServiceDays: 0,
            nonQualifyingBoyServiceYears: 0,
            nonQualifyingBoyServiceMonths: 0,
            nonQualifyingBoyServiceDays: 0,
            nonQualifyingSuspensionYears: 0,
            nonQualifyingSuspensionMonths: 0,
            nonQualifyingSuspensionDays: 0,
            nonQualifyingLOPYears: 0,
            nonQualifyingLOPMonths: 0,
            nonQualifyingLOPDays: 0,
            familyPensionerName: '',
            familyPensionerDob: '',
            familyPensionerAddYears: 0,
            familyPensionEnhancedFrom: '',
            familyPensionEnhancedTo: '',
            familyPensionerDod: '',
            daPercentage: 50,
            recoveryAmount: 0,
            commutationPension: 0,
            commutationOneThirdPension: 0,
            commutationOther: '',
        });
        setUploadedPdfs({
            dateAppointmentConsolidatedPdf: null,
            dateRetirementPdf: null,
            dateOfDeathPdf: null,
        });
        setMessage('');
        setError('');
    };

    // Helper to calculate family pensioner total DOB (DOB + ADD years)
    const getFamilyPensionerTotalDob = () => {
        if (formData.familyPensionerDob && formData.familyPensionerAddYears) {
            const dob = parseYyyyMmDd(formData.familyPensionerDob);
            if (dob) {
                dob.setFullYear(dob.getFullYear() + Number(formData.familyPensionerAddYears));
                return `${dob.getFullYear()}-${String(dob.getMonth() + 1).padStart(2, '0')}-${String(dob.getDate()).padStart(2, '0')}`;
            }
        }
        return '';
    };

    // Handle form submission to POST pension details
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setError('');
        setShowAlert(false); // Reset alert visibility

        try {
            const formDataToSend = new FormData();

            // Pension verification + employee details
            formDataToSend.append("na_ka_no", formData.nakanaNo || "");
            formDataToSend.append("ni_mu_no", formData.nimuNo || "");
            formDataToSend.append("municipality", formData.municipality || "");
            formDataToSend.append("employee_name", formData.employeeName || "");
            formDataToSend.append("post", formData.post || "");
            formDataToSend.append("address_line1", formData.addressLine1 || "");
            formDataToSend.append("address_line2", formData.addressLine2 || "");

            // Service details
            formDataToSend.append("date_of_birth", formData.employeeDob || "");
            formDataToSend.append("date_of_appt_consolidated", formData.dateAppointmentConsolidated || "");
            // Attach PDF files if present
            if (uploadedPdfs.dateAppointmentConsolidatedPdf) {
                formDataToSend.append("appointment_doc", uploadedPdfs.dateAppointmentConsolidatedPdf);
            }
            formDataToSend.append("date_of_appt_regular", formData.dateAppointmentRegular || "");
            formDataToSend.append("date_of_retirement", formData.dateRetirement || "");
            if (uploadedPdfs.dateRetirementPdf) {
                formDataToSend.append("retirement_doc", uploadedPdfs.dateRetirementPdf);
            }
            formDataToSend.append("date_of_death", formData.dateOfDeath || "");
            if (uploadedPdfs.dateOfDeathPdf) {
                formDataToSend.append("death_doc", uploadedPdfs.dateOfDeathPdf);
            }
            formDataToSend.append("nature_of_retirement", formData.natureRetirement || "");
            formDataToSend.append("last_pay_drawn", Number(formData.lastPayDrawn) || 0);

            // Service periods
            formDataToSend.append("regular_service_years", Number(formData.periodRegularServiceYears) || 0);
            formDataToSend.append("regular_service_months", Number(formData.periodRegularServiceMonths) || 0);
            formDataToSend.append("regular_service_days", Number(formData.periodRegularServiceDays) || 0);

            formDataToSend.append("contingency_service_years", Number(formData.periodContingencyServiceYears) || 0);
            formDataToSend.append("contingency_service_months", Number(formData.periodContingencyServiceMonths) || 0);
            formDataToSend.append("contingency_service_days", Number(formData.periodContingencyServiceDays) || 0);

            formDataToSend.append("total_service_years", calculatedValues.totalGrossServiceYears || 0);
            formDataToSend.append("total_service_months", calculatedValues.totalGrossServiceMonths || 0);
            formDataToSend.append("total_service_days", calculatedValues.totalGrossServiceDays || 0);

            formDataToSend.append("boy_service_years", Number(formData.nonQualifyingBoyServiceYears) || 0);
            formDataToSend.append("boy_service_months", Number(formData.nonQualifyingBoyServiceMonths) || 0);
            formDataToSend.append("boy_service_days", Number(formData.nonQualifyingBoyServiceDays) || 0);

            formDataToSend.append("suspension_years", Number(formData.nonQualifyingSuspensionYears) || 0);
            formDataToSend.append("suspension_months", Number(formData.nonQualifyingSuspensionMonths) || 0);
            formDataToSend.append("suspension_days", Number(formData.nonQualifyingSuspensionDays) || 0);

            formDataToSend.append("lop_years", Number(formData.nonQualifyingLOPYears) || 0);
            formDataToSend.append("lop_months", Number(formData.nonQualifyingLOPMonths) || 0);
            formDataToSend.append("lop_days", Number(formData.nonQualifyingLOPDays) || 0);

            formDataToSend.append("net_service_years", calculatedValues.netQualifyingServiceYears || 0);
            formDataToSend.append("net_service_months", calculatedValues.netQualifyingServiceMonths || 0);
            formDataToSend.append("net_service_days", calculatedValues.netQualifyingServiceDays || 0);
            formDataToSend.append("no_of_half_years", calculatedValues.numberOfHalfYears || 0);

            // Family pension details
            formDataToSend.append("family_pensioner_name", formData.familyPensionerName || "");
            formDataToSend.append("family_dob", formData.familyPensionerDob || "");
            formDataToSend.append("family_add_years", Number(formData.familyPensionerAddYears) || 0);
            // Calculate and append family_total_dob
            formDataToSend.append("family_total_dob", getFamilyPensionerTotalDob());
            formDataToSend.append("enhanced_family_pension_rs", calculatedValues.enhancedFamilyPension || 0);
            formDataToSend.append("enhanced_pension_from", formData.familyPensionEnhancedFrom || "");
            formDataToSend.append("enhanced_pension_to", formData.familyPensionEnhancedTo || "");
            formDataToSend.append("ordinary_family_pension_rs", calculatedValues.ordinaryFamilyPension || 0);
            formDataToSend.append("dcrg_total", calculatedValues.dcrgTotal || 0);
            formDataToSend.append("dcrg_gross", calculatedValues.dcrgGross || 0);
            formDataToSend.append("dcrg_recovery", calculatedValues.dcrgRecovery || 0);
            formDataToSend.append("dcrg_net", calculatedValues.dcrgNet || 0);
            // Remove or set ordinary_pension_from as needed
            // formDataToSend.append("ordinary_pension_from", formData.familyPensionOrdinaryFrom || "");

            const response = await fetch(`${API_BASE_URL}/pensioner/create`, {
                method: 'POST',
                body: formDataToSend,
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));

                // Handle array of validation errors
                if (Array.isArray(errorData)) {
                    const errorMessages = errorData.map(err => {
                        const field = err.loc ? err.loc.join(".") : "unknown";
                        return `${field}: ${err.msg}`;
                    }).join("\n");
                    throw new Error(errorMessages);
                }

                if (errorData.detail && Array.isArray(errorData.detail)) {
                    const errorMessages = errorData.detail.map(err => {
                        const field = err.loc ? err.loc.join(".") : "unknown";
                        return `${field}: ${err.msg}`;
                    }).join("\n");
                    throw new Error(errorMessages);
                }

                throw new Error(errorData.detail || errorData.message || `HTTP error! status: ${response.status}`);
            } else {
                setMessage("Pension details submitted successfully!"); // <-- Add this line
                setShowAlert(true); // Show success alert
            }
        } catch (err) {
            console.error("Error submitting pension details:", err);
            setError(`Submission failed: ${err.message}`);
            setShowAlert(true); // Show error alert
        } finally {
            setLoading(false);
        }
    };


    // Inline CSS for the app, including font and rounded corners, and responsive adjustments
    const appStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    body {
      font-family: 'Inter', sans-serif;
      
      background-color: #f8f9fa;
      margin: 0;
      padding: 0;
    }
    
    .container-fluid {
      max-width: 800px;
      margin: auto;
      background-color: #ffffff;
      font-size: 14px;
      padding: 2rem;
      border-radius: 0.75rem; /* Rounded corners for the main container */
      box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.1);
    }
    .card {
      border-radius: 0.5rem; /* Rounded corners for cards */
      border: 1px solid #dee2e6;
      box-shadow: 0 0.25rem 0.5rem rgba(0, 0, 0, 0.05);
    }
    .card-header {
      background-color: #007bff;
    
      color: white;
      font-weight: 600;
      border-top-left-radius: calc(0.5rem - 1px);
      border-top-right-radius: calc(0.5rem - 1px);
      padding: 0.75rem 1.25rem;
    }
    .form-control, .form-select {
      border-radius: 0.375rem; /* Slightly rounded corners for inputs */
    }
    .input-group-text {
      background-color: #e9ecef;
      border-radius: 0.375rem 0 0 0.375rem;
    }
    .btn-primary {
      background-color: #007bff;
      border-color: #007bff;
      border-radius: 0.5rem;
      padding: 0.75rem 1.5rem;
      font-size: 1.1rem;
      font-weight: 500;
      transition: background-color 0.2s ease-in-out, border-color 0.2s ease-in-out;
    }
    .btn-primary:hover {
      background-color: #0056b3;
      border-color: #0056b3;
    }
    .text-value {
      font-weight: 600;
      color: #333;
    }
    .d-flex.align-items-center {
      min-height: 2.5rem; /* Ensure consistent height for rows */
    }
    /* Style for the custom file upload button */
    .btn-upload-pdf {
        background-color: #6c757d; /* Bootstrap secondary color */
        color: white;
        border: 1px solid #6c757d;
        border-radius: 0.375rem;
        padding: 0.375rem 0.75rem;
        font-size: 0.875rem;
        cursor: pointer;
        transition: background-color 0.2s ease-in-out, border-color 0.2s ease-in-out;
        white-space: nowrap; /* Prevent text wrapping */
        flex-shrink: 0; /* Prevent shrinking in flex container */
    }
    .btn-upload-pdf:hover {
        background-color: #5a6268;
        border-color: #545b62;
    }
    .text-sm {
        font-size: 0.875rem; /* Tailwind text-sm */
    }
    .form-control[type="number"] {
        -moz-appearance: textfield; /* Firefox */
    }
    .form-control::-webkit-outer-spin-button,
    .form-control::-webkit-inner-spin-button {
        -webkit-appearance: none; /* Chrome, Safari, Edge */
        margin: 0;
    }

    /* Specific styles for action buttons */
    .btn-success {
      background-color: #28a745;
      border-color: #28a745;
      border-radius: 0.5rem;
      padding: 0.75rem 1.5rem;
      font-size: 1.1rem;
      font-weight: 500;
      transition: background-color 0.2s ease-in-out, border-color 0.2s ease-in-out;
    }
    .btn-success:hover {
      background-color: #218838;
      border-color: #1e7e34;
    }
    .btn-secondary {
      background-color: #6c757d;
      border-color: #6c757d;
      border-radius: 0.5rem;
      padding: 0.75rem 1.5rem;
      font-size: 1.1rem;
      font-weight: 500;
      transition: background-color 0.2s ease-in-out, border-color 0.2s ease-in-out;
    }
    .btn-secondary:hover {
      background-color: #5a6268;
      border-color: #545b62;
    }
    .btn-danger { /* Added for Clear button */
      background-color: #dc3545;
      border-color: #dc3545;
      border-radius: 0.5rem;
      padding: 0.75rem 1.5rem;
      font-size: 1.1rem;
      font-weight: 500;
      transition: background-color 0.2s ease-in-out, border-color 0.2s ease-in-out;
    }
    .btn-danger:hover {
      background-color: #c82333;
      border-color: #bd2130;
    }


    /* Responsive adjustments for smaller screens */
    @media (max-width: 768px) {
      .container-fluid {
        padding: 1rem;
      }
      .card-header {
        font-size: 1rem;
      }
      h2 {
        font-size: 1.5rem;
      }
      .date-input-group .form-control {
        flex-grow: 1; /* Allow date input to grow */
        min-width: unset; /* Override any fixed min-width */
      }
      .date-input-group {
        flex-wrap: wrap; /* Allow wrapping of date and upload button */
      }
      .date-input-group .file-name-display {
        display: none !important; /* Hide file name on extra small screens if it causes overflow */
      }
      .col-sm-4, .col-sm-6, .col-sm-5 { /* Adjust label width on small screens */
        width: 100%;
      }
      .col-sm-8, .col-sm-7 { /* Adjust input width on small screens */
        width: 100%;
        margin-top: 0.5rem; /* Add some space above inputs */
      }
      .d-flex.justify-content-end {
        flex-direction: column; /* Stack buttons vertically on small screens */
        align-items: center;
      }
      .d-flex.justify-content-end .btn {
        width: 100%;
        margin-bottom: 0.5rem;
      }


      
    
        .marquee-text {
  display: inline-block;
  white-space: nowrap;
  animation: marquee 8s linear infinite;
  font-size: 12px;   /* reduced font */
}

@keyframes marquee {
  from { transform: translateX(100%); }
  to   { transform: translateX(-100%); }
}


    }
  `;

    return (
        <>
            {/* Bootstrap CSS CDN */}
            <link
                href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
                rel="stylesheet"
                xintegrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH"
                crossOrigin="anonymous"
            />
            {/* Apply custom styles */}
            <style>{appStyles}</style>

            <div className="container-fluid my-4">
                <h2 className="text-center mb-4 text-primary">PENSION FORM</h2>

                {/* Display loading, success, or error messages */}
                {loading && <div className="alert alert-info text-center">Loading...</div>}
                {message && <div className="alert alert-success text-center">{message}</div>}
                {error && (
                    <div className="alert alert-danger text-start" style={{ whiteSpace: 'pre-wrap' }}>
                        {error}
                    </div>
                )}

                {/* Municipal Pension Verification Section */}
                <div className="row mb-3 align-items-center">
                    <div className="col-md-6">
                        <h5 className="mb-0 text-muted">MUNICIPAL PENSION VERIFICATION</h5>
                    </div>
                    {/* <div className="col-md-6 text-md-end">
            <div className="input-group">
              <span className="input-group-text">PPO NO:</span>
              <input
                type="text"
                className="form-control"
                name="ppoNo"
                value={formData.ppoNo}
                onChange={handleChange}
                placeholder="Enter PPO No."
              />
            </div>
          </div> */}
                </div>

                <div className="row mb-4 align-items-center">
                    <div className="col-md-6">
                        <div className="row">
                            <div className="col-10 mb-2 ">
                                <div className="input-group input-group-sm">
                                    <span className="input-group-text ">NA.KA.NO:</span>
                                    <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        name="nakanaNo"
                                        value={formData.nakanaNo}
                                        onChange={handleChange}
                                        placeholder="Enter NA.KA.NO"
                                    />
                                </div>
                            </div>
                            <div className="col-10">
                                <div className="input-group input-group-sm">
                                    <span className="input-group-text">NI.MU.NO:</span>
                                    <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        name="nimuNo"
                                        value={formData.nimuNo}
                                        onChange={handleChange}
                                        placeholder="Enter NI.MU.NO"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content Area - Single Column Layout */}
                <div className="row">
                    <div className="col-12 mb-4">
                        {/* Employee Details Card */}
                        <div className="card mb-4">
                            <div className="card-header">Employee Details</div>
                            <div className="card-body">
                                <div className="row mb-3">
                                    <label htmlFor="municipality" className="col-sm-4 col-form-label">
                                        1. Municipality:
                                    </label>
                                    <div className="col-sm-4">
                                        <div className="d-flex align-items-center" style={{ width: '170px' }}>
                                            <input // Changed from select to input
                                                type="text"
                                                className="form-control form-control-sm"
                                                id="municipality"
                                                name="municipality" // Changed name back to municipality
                                                value={formData.municipality}
                                                onChange={handleChange}
                                                placeholder="Enter Municipality"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label htmlFor="employeeName" className="col-sm-4 col-form-label">
                                        2. Name of Employee:
                                    </label>
                                    <div className="col-sm-4">
                                        <div className="d-flex align-items-center" style={{ width: '170px' }}>
                                            <input
                                                type="text"
                                                className="form-control form-control-sm"
                                                id="employeeName"
                                                name="employeeName"
                                                value={formData.employeeName}
                                                onChange={handleChange}
                                                placeholder="Enter Employee Name"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label htmlFor="post" className="col-sm-4 col-form-label">
                                        3. Post:
                                    </label>
                                    <div className="col-sm-4">
                                        <div className="d-flex align-items-center" style={{ width: '170px' }}>
                                            <input
                                                type="text"
                                                className="form-control form-control-sm"
                                                id="post"
                                                name="post"
                                                value={formData.post}
                                                onChange={handleChange}
                                                placeholder="Enter Post"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label htmlFor="addressLine1" className="col-sm-4 col-form-label">
                                        4. Address:
                                    </label>
                                    <div className="col-sm-5">
                                        <input
                                            type="text"
                                            className="form-control mb-2 form-control-sm"
                                            id="addressLine1"
                                            name="addressLine1"
                                            value={formData.addressLine1}
                                            onChange={handleChange}
                                            placeholder="Enter Address Line 1"
                                        />
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            id="addressLine2"
                                            name="addressLine2"
                                            value={formData.addressLine2}
                                            onChange={handleChange}
                                            placeholder="Enter Address Line 2"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Service & Retirement Details Card */}
                        <div className="card mb-4">
                            <div className="card-header">Service & Retirement Details</div>
                            <div className="card-body">
                                <div className="row mb-3">
                                    <label htmlFor="employeeDob" className="col-sm-6 col-form-label">
                                        5. Date of Birth:
                                    </label>
                                    <div className="col-sm-4">
                                        <div className="d-flex align-items-center" style={{ width: '150px' }}>
                                            <input
                                                type="date"
                                                className="form-control form-control-sm"
                                                id="employeeDob"
                                                name="employeeDob"
                                                value={formData.employeeDob}
                                                onChange={handleChange}
                                                style={{ width: '200px' }}
                                            />
                                            <div style={{ width: '50px' }}></div> {/* Placeholder for button space */}
                                        </div>
                                    </div>
                                </div>

                                <div className="row mb-3">
                                    <label htmlFor="dateAppointmentConsolidated" className="col-sm-6 col-form-label">
                                        6. Date of Appointment (Consolidated):
                                    </label>
                                    <div className="col-sm-4">
                                        <div className="d-flex align-items-center date-input-group" style={{ width: '250px' }}>
                                            <input
                                                type="date"
                                                className="form-control me-1 form-control-sm"
                                                id="dateAppointmentConsolidated"
                                                name="dateAppointmentConsolidated"
                                                value={formData.dateAppointmentConsolidated}
                                                onChange={handleChange}
                                                style={{ width: '200px' }}
                                            />
                                            <label htmlFor="dateAppointmentConsolidatedPdf" className="btn btn-upload-pdf mx-1 px-3">
                                                Upload PDF
                                            </label>
                                            <input
                                                type="file"
                                                id="dateAppointmentConsolidatedPdf"
                                                name="dateAppointmentConsolidatedPdf"
                                                accept="application/pdf"
                                                onChange={(e) => handlePdfUpload(e, "dateAppointmentConsolidatedPdf")}
                                                className="d-none"
                                            />
                                            {uploadedPdfs.dateAppointmentConsolidatedPdf && (
                                                <span className="ms-2 text-muted text-sm file-name-display">
                                                    {uploadedPdfs.dateAppointmentConsolidatedPdf.name}
                                                </span>
                                            )}
                                        </div>
                                        <small className="form-text text-muted">Leave blank or select a date.</small>
                                    </div>
                                </div>

                                <div className="row mb-3">
                                    <label htmlFor="dateAppointmentRegular" className="col-sm-6 col-form-label">
                                        7. Date of Appointment (Regular Time Scale):
                                    </label>
                                    <div className="col-sm-4">
                                        <div className="d-flex align-items-center" style={{ width: '150px' }}>
                                            <input
                                                type="date"
                                                className="form-control form-control-sm"
                                                id="dateAppointmentRegular"
                                                name="dateAppointmentRegular"
                                                value={formData.dateAppointmentRegular}
                                                onChange={(e) => {
                                                    handleChange(e);
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        periodRegularServiceFrom: e.target.value,
                                                    }));
                                                }}
                                                style={{ width: '200px' }}
                                            />
                                            <div style={{ width: '50px' }}></div> {/* Placeholder for button space */}
                                        </div>
                                    </div>
                                </div>

                                <div className="row mb-3">
                                    <label htmlFor="dateRetirement" className="col-sm-6 col-form-label">
                                        8. Date of Retirement:
                                    </label>
                                    <div className="col-sm-3">
                                        <div className="d-flex align-items-center date-input-group">
                                            <input
                                                type="date"
                                                className="form-control me-2 form-control-sm"
                                                id="dateRetirement"
                                                name="dateRetirement"
                                                value={formData.dateRetirement}
                                                onChange={(e) => {
                                                    handleChange(e);

                                                    // Auto-fill Period of Regular Service "To" date
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        periodRegularServiceTo: e.target.value,
                                                    }));
                                                }}
                                            />
                                            <label htmlFor="dateRetirementPdf" className="btn btn-upload-pdf  px-3">
                                                Upload PDF
                                            </label>
                                            <input
                                                type="file"
                                                id="dateRetirementPdf"
                                                name="dateRetirementPdf"
                                                accept="application/pdf"
                                                onChange={(e) => handlePdfUpload(e, "dateRetirementPdf")}
                                                className="d-none"
                                            />
                                            {uploadedPdfs.dateRetirementPdf && (
                                                <span className="ms-2 text-muted text-sm file-name-display">
                                                    {uploadedPdfs.dateRetirementPdf.name}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>


                                {/* Below code detail:If PDF uploaded,  filename show in gray box instead of button */}
                                {/* <div className="row mb-3">
                  <label htmlFor="dateRetirement" className="col-sm-6 col-form-label">
                    8. Date of Retirement:
                  </label>
                  <div className="col-sm-3">
                    <div className="d-flex align-items-center date-input-group">
                      <input
                        type="date"
                        className="form-control me-2"
                        id="dateRetirement"
                        name="dateRetirement"
                        value={formData.dateRetirement}
                        onChange={handleChange}
                      />

                     
                      {uploadedPdfs.dateRetirementPdf ? (
                        <span className="form-control bg-light text-muted file-name-display">
                          {uploadedPdfs.dateRetirementPdf.name}
                        </span>
                      ) : (
                        <>
                          <label htmlFor="dateRetirementPdf" className="btn btn-upload-pdf">
                            Upload PDF
                          </label>
                          <input
                            type="file"
                            id="dateRetirementPdf"
                            name="dateRetirementPdf"
                            accept="application/pdf"
                            onChange={(e) => handlePdfUpload(e, 'dateRetirementPdf')}
                            className="d-none"
                          />
                        </>
                      )}
                    </div>
                  </div>
                </div> */}


                                {/* ...existing code... */}
                                <div className="row mb-3">
                                    <label htmlFor="dateOfDeath" className="col-sm-6 col-form-label">
                                        8B. Date of Death:
                                    </label>
                                    <div className="col-sm-3">
                                        <div className="d-flex align-items-center date-input-group">
                                            <input
                                                type="date"
                                                className="form-control me-2 form-control-sm"
                                                id="dateOfDeath"
                                                name="dateOfDeath"
                                                value={formData.dateOfDeath}
                                                onChange={handleChange}
                                            />
                                            <label
                                                htmlFor="dateOfDeathPdf"
                                                className={`btn px-3 btn-upload-pdf${!formData.dateOfDeath ? ' disabled' : ''}`}
                                                disabled={!formData.dateOfDeath}
                                                style={{ pointerEvents: !formData.dateOfDeath ? 'none' : 'auto', opacity: !formData.dateOfDeath ? 0.6 : 1 }}
                                            >
                                                Upload PDF
                                            </label>
                                            <input
                                                type="file"
                                                id="dateOfDeathPdf"
                                                name="dateOfDeathPdf"
                                                accept="application/pdf"
                                                onChange={(e) => handlePdfUpload(e, 'dateOfDeathPdf')}
                                                className="d-none"
                                                disabled={!formData.dateOfDeath}
                                            />
                                            {uploadedPdfs.dateOfDeathPdf && (
                                                <span className="ms-2 text-muted text-sm file-name-display">
                                                    {uploadedPdfs.dateOfDeathPdf.name}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="row mb-3">
                                    <label htmlFor="natureRetirement" className="col-sm-6 col-form-label">
                                        9. Nature of Retirement:
                                    </label>
                                    <div className="col-sm-3">
                                        <div className="d-flex align-items-center" style={{ width: '150px' }}>
                                            <input
                                                type="text"
                                                className="form-control form-control-sm"
                                                id="natureRetirement"
                                                name="natureRetirement"
                                                value={formData.natureRetirement}
                                                onChange={handleChange}
                                                placeholder="e.g,Superannuation"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label htmlFor="lastPayDrawn" className="col-sm-6 col-form-label">
                                        10. Last Pay Drawn Rs.:
                                    </label>
                                    <div className="col-sm-3">
                                        <div className="d-flex align-items-center" style={{ width: '150px' }}>
                                            <input
                                                type="number"
                                                className="form-control form-control-sm"
                                                id="lastPayDrawn"
                                                name="lastPayDrawn"
                                                value={formData.lastPayDrawn}
                                                onChange={handleChange}
                                                placeholder="Enter LPD"
                                            />
                                        </div>

                                    </div>
                                </div>
                            </div>


                            {/*below code : upload pdf button apply if requires}

                 {/* <div className="row mb-3">
                  <label htmlFor="lastPayDrawn" className="col-sm-6 col-form-label">
                    10. Last Pay Drawn Rs.:
                  </label>
                  <div className="col-sm-6 d-flex align-items-center">
                    <input
                      type="number"
                      className="form-control me-2"
                      id="lastPayDrawn"
                      name="lastPayDrawn"
                      value={formData.lastPayDrawn}
                      onChange={handleChange}
                      placeholder="Enter LPD"
                    />
                    <div>
                      <label
                        htmlFor="lastPayDrawnPdf"
                        className="btn btn btn-upload-pdf"
                      >
                        Upload PDF
                      </label>
                      <input
                        type="file"
                        id="lastPayDrawnPdf"
                        name="lastPayDrawnPdf"
                        accept="application/pdf"
                        onChange={(e) => handlePdfUpload(e, 'lastPayDrawnPdf')}
                        className="d-none"
                      />
                    </div>
                    {uploadedPdfs.lastPayDrawnPdf && (
                      <span className="ms-2 text-muted">
                        {uploadedPdfs.lastPayDrawnPdf.name}
                      </span>
                    )}
                  </div>
                </div>
               </div>*/}
                        </div>
                    </div>

                    <div className="col-12 mb-4">
                        {/* Qualifying Service Card */}
                        <div className="card mb-4 qualifying-service-card">
                            <div className="card-header">11. Qualifying Service</div>
                            <div className="card-body">
                                <div className="row mb-3 align-items-center">
                                    <label className="col-sm-5 col-form-label">Gross Qualifying Service:</label>
                                    <div className="col-sm-7 d-flex align-items-center">
                                        <input
                                            type="number"
                                            className="form-control form-control-sm me-1"
                                            name="grossServiceYears"
                                            value={formData.grossServiceYears}
                                            onChange={handleChange}
                                            placeholder="Yrs"
                                        />
                                        <span className="input-group-text text-nowrap" style={{ width: '50px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>YRS</span>
                                        <input
                                            type="number"
                                            className="form-control form-control-sm mx-1"
                                            name="grossServiceMonths"
                                            value={formData.grossServiceMonths}
                                            onChange={handleChange}
                                            placeholder="Month"
                                        />
                                        <span className="input-group-text text-nowrap" style={{ width: '60px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>MONTH</span>
                                        <input
                                            type="number"
                                            className="form-control form-control-sm mx-1"
                                            name="grossServiceDays"
                                            value={formData.grossServiceDays}
                                            onChange={handleChange}
                                            placeholder="Days"
                                        />
                                        <span className="input-group-text text-nowrap" style={{ width: '50px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>DAYS</span>
                                    </div>
                                </div>

                                <div className="row mb-2">
                                    <label htmlFor="periodRegularServiceFrom" className="col-sm-5 col-form-label">
                                        (I) Period of Regular Service:
                                    </label>
                                    <div className="col-sm-7">
                                        <div className="row">
                                            <div className="col-md-6 mb-2 mb-md-0">
                                                <input
                                                    type="date"
                                                    className="form-control form-control-sm"
                                                    id="periodRegularServiceFrom"
                                                    name="periodRegularServiceFrom"
                                                    value={formData.periodRegularServiceFrom}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <input
                                                    type="date"
                                                    className="form-control form-control-sm"
                                                    id="periodRegularServiceTo"
                                                    name="periodRegularServiceTo"
                                                    value={formData.periodRegularServiceTo}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="row mb-3">
                                    <label htmlFor="periodContingencyServiceYears" className="col-sm-5 col-form-label">
                                        (II) Period of Contingency Service (Half):
                                    </label>
                                    <div className="col-sm-4">
                                        <div className="d-flex align-items-center" style={{ width: '190px' }}>
                                            <input
                                                type="number"
                                                className="form-control form-control-sm"
                                                id="natureRetirement"
                                                name="natureRetirement"
                                                value={""}
                                                onChange={handleChange}
                                                placeholder="e.g., number"
                                            />
                                        </div>
                                    </div>
                                </div>


                                {/* <div className="col-sm-7 d-flex">
                    <input
                      type="number"
                      className="form-control me-1"
                      name="periodContingencyServiceYears"
                      value={formData.periodContingencyServiceYears}
                      onChange={handleChange}
                      placeholder="Yrs"
                    />
                    <input
                      type="number"
                      className="form-control mx-1"
                      name="periodContingencyServiceMonths"
                      value={formData.periodContingencyServiceMonths}
                      onChange={handleChange}
                      placeholder="Month"
                    />
                    <input
                      type="number"
                      className="form-control ms-1"
                      name="periodContingencyServiceDays"
                      value={formData.periodContingencyServiceDays}
                      onChange={handleChange}
                      placeholder="Days"
                    />
                    <span className="input-group-text">DAYS</span>
                  </div>*/}

                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label">TOTAL GROSS QUALIFYING SERVICE:</label>
                                    <div className="col-sm-7 d-flex align-items-center">
                                        <span className="form-control bg-light text-value form-control-sm me-1" style={{ width: '90px', height: '30px', fontSize: '0.8rem' }}>
                                            {calculatedValues.totalGrossServiceYears}
                                        </span>
                                        <span className="input-group-text text-nowrap" style={{ width: '35px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>YRS</span>
                                        <span className="form-control bg-light text-value form-control-sm mx-1" style={{ width: '90px', height: '30px', fontSize: '0.8rem' }}>
                                            {calculatedValues.totalGrossServiceMonths}
                                        </span>
                                        <span className="input-group-text text-nowrap" style={{ width: '55px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>MONTH</span>
                                        <span className="form-control bg-light text-value form-control-sm mx-1" style={{ width: '90px', height: '30px', fontSize: '0.8rem' }}>
                                            {calculatedValues.totalGrossServiceDays}
                                        </span>
                                        <span className="input-group-text text-nowrap" style={{ width: '40px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>DAYS</span>
                                    </div>
                                </div>

                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label">12. Non Qualifying Services:</label>
                                </div>
                                <div className="row mb-2">
                                    <label htmlFor="nonQualifyingBoyServiceYears" className="col-sm-5 col-form-label">
                                        1) Boy Service:
                                    </label>
                                    <div className="col-sm-7 d-flex align-items-center">
                                        <input
                                            type="number"
                                            className="form-control form-control-sm me-1"
                                            name="nonQualifyingBoyServiceYears"
                                            value={formData.nonQualifyingBoyServiceYears}
                                            onChange={handleChange}
                                            placeholder="Yrs"
                                        />
                                        <span className="input-group-text text-nowrap" style={{ width: '50px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>YRS</span>
                                        <input
                                            type="number"
                                            className="form-control form-control-sm mx-1"
                                            name="nonQualifyingBoyServiceMonths"
                                            value={formData.nonQualifyingBoyServiceMonths}
                                            onChange={handleChange}
                                            placeholder="Month"
                                        />
                                        <span className="input-group-text text-nowrap" style={{ width: '60px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>MONTH</span>
                                        <input
                                            type="number"
                                            className="form-control form-control-sm mx-1"
                                            name="nonQualifyingBoyServiceDays"
                                            value={formData.nonQualifyingBoyServiceDays}
                                            onChange={handleChange}
                                            placeholder="Days"
                                        />
                                        <span className="input-group-text text-nowrap" style={{ width: '50px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>DAYS</span>
                                    </div>
                                </div>





                                <div className="row mb-2">
                                    <label htmlFor="nonQualifyingSuspensionYears" className="col-sm-5 col-form-label">
                                        2) Suspension Period:
                                    </label>
                                    <div className="col-sm-7 d-flex align-items-center">
                                        <input
                                            type="number"
                                            className="form-control form-control-sm me-1"
                                            name="nonQualifyingSuspensionYears"
                                            value={formData.nonQualifyingSuspensionYears}
                                            onChange={handleChange}
                                            placeholder="Yrs"
                                        />
                                        <span className="input-group-text text-nowrap" style={{ width: '50px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>YRS</span>
                                        <input
                                            type="number"
                                            className="form-control form-control-sm mx-1"
                                            name="nonQualifyingSuspensionMonths"
                                            value={formData.nonQualifyingSuspensionMonths}
                                            onChange={handleChange}
                                            placeholder="Month"
                                        />
                                        <span className="input-group-text text-nowrap" style={{ width: '60px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>MONTH</span>
                                        <input
                                            type="number"
                                            className="form-control form-control-sm mx-1"
                                            name="nonQualifyingSuspensionDays"
                                            value={formData.nonQualifyingSuspensionDays}
                                            onChange={handleChange}
                                            placeholder="Days"
                                        />
                                        <span className="input-group-text text-nowrap" style={{ width: '50px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>DAYS</span>
                                    </div>
                                </div>



                                <div className="row mb-2">
                                    <label htmlFor="nonQualifyingLOPYears" className="col-sm-5 col-form-label">
                                        3) Leave on Loss of Pay:
                                    </label>
                                    <div className="col-sm-7 d-flex align-items-center">
                                        <input
                                            type="number"
                                            className="form-control form-control-sm me-1"
                                            name="nonQualifyingLOPYears"
                                            value={formData.nonQualifyingLOPYears}
                                            onChange={handleChange}
                                            placeholder="Yrs"
                                        />
                                        <span className="input-group-text text-nowrap" style={{ width: '50px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>YRS</span>
                                        <input
                                            type="number"
                                            className="form-control form-control-sm mx-1"
                                            name="nonQualifyingLOPMonths"
                                            value={formData.nonQualifyingLOPMonths}
                                            onChange={handleChange}
                                            placeholder="Month"
                                        />
                                        <span className="input-group-text text-nowrap" style={{ width: '60px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>MONTH</span>
                                        <input
                                            type="number"
                                            className="form-control form-control-sm mx-1"
                                            name="nonQualifyingLOPDays"
                                            value={formData.nonQualifyingLOPDays}
                                            onChange={handleChange}
                                            placeholder="Days"
                                        />
                                        <span className="input-group-text text-nowrap" style={{ width: '50px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>DAYS</span>
                                    </div>
                                </div>
                                {/* Add similar changes for Suspension Period and Leave on Loss of Pay */}
                                {/* ... */}

                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label">NET QUALIFYING SERVICE:</label>
                                    <div className="col-sm-7 d-flex align-items-center">
                                        <span className="form-control bg-light text-value form-control-sm me-1" style={{ width: '90px', height: '30px', fontSize: '0.8rem' }}>
                                            {calculatedValues.netQualifyingServiceYears}
                                        </span>
                                        <span className="input-group-text text-nowrap" style={{ width: '35px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>YRS</span>
                                        <span className="form-control bg-light text-value form-control-sm mx-1" style={{ width: '90px', height: '30px', fontSize: '0.8rem' }}>
                                            {calculatedValues.netQualifyingServiceMonths}
                                        </span>
                                        <span className="input-group-text text-nowrap" style={{ width: '55px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>MONTH</span>
                                        <span className="form-control bg-light text-value form-control-sm mx-1" style={{ width: '90px', height: '30px', fontSize: '0.8rem' }}>
                                            {calculatedValues.netQualifyingServiceDays}
                                        </span>
                                        <span className="input-group-text text-nowrap" style={{ width: '40px', height: '30px', fontSize: '0.7rem', padding: '2px 4px' }}>DAYS</span>
                                    </div>
                                </div>

                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label">NO OF HALF YEARS:</label>
                                    <div className="col-sm-3">
                                        <span className="form-control bg-light text-value form-control-sm" style={{ width: '85px', height: '30px', fontSize: '0.8rem' }}>
                                            {calculatedValues.numberOfHalfYears} HY
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>


                        {/* Pension Calculation Card */}
                        <div className="card mb-4">
                            <div className="card-header">12A) Pension Calculation</div>
                            <div className="card-body">
                                <div className="row mb-3 align-items-center">
                                    <label className="col-sm-6 col-form-label">PENSION (RS):</label>
                                    <div className="col-sm-3">
                                        <span className="form-control form-control-sm bg-light text-value">
                                            {calculatedValues.pensionAmount.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                </div>
                                {/*<div className="row mb-3">
                                    <div className="col-12 text-muted">
                                        <small>
                                            Formula: LPD * NO OF HALF YEARS / (2 * 60){' '}
                                            <br />
                                            ({formData.lastPayDrawn} * {calculatedValues.numberOfHalfYears} / 120)
                                        </small>
                                    </div>
                                </div>*/}
                                <div className="row mb-3 align-items-center">
                                    <label className="col-sm-6 col-form-label">From:</label>
                                    <div className="col-sm-3">
                                        <input
                                            type="text" // Display formatted date
                                            className="form-control form-control-sm"
                                            value={formData.dateRetirement ? formatDateToDisplay(parseYyyyMmDd(formData.dateRetirement)) : ''}
                                            readOnly
                                            placeholder="Retirement Date"
                                        />
                                        <small className="form-text text-muted"> (e.g., Onwards)</small>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Family Pension Details Card */}
                        <div className="card mb-4">
                            <div className="card-header">12 B. Family Pension Details</div>
                            <div className="card-body">
                                <div className="row mb-3">
                                    <label htmlFor="familyPensionerName" className="col-sm-6 col-form-label">
                                        Name of the Family Pensioner:
                                    </label>
                                    <div className="col-sm-5">
                                        <div className="d-flex align-items-center" style={{ width: '220px' }}>
                                            <input
                                                type="text"
                                                className="form-control form-control-sm"
                                                id="familyPensionerName"
                                                name="familyPensionerName"
                                                value={formData.familyPensionerName}
                                                onChange={handleChange}
                                                placeholder="Enter Family Pensioner Name"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3 align-items-center">
                                    <label className="col-sm-6 col-form-label">DOB:</label>
                                    <div className="col-sm-3">
                                        <input
                                            type="date"
                                            className="form-control form-control-sm"
                                            name="familyPensionerDob"
                                            value={formData.familyPensionerDob}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                                <div className="row mb-3 align-items-center">
                                    <label className="col-sm-6 col-form-label">ADD (Years):</label>
                                    <div className="col-sm-3">
                                        <input
                                            type="number"
                                            className="form-control form-control-sm"
                                            name="familyPensionerAddYears"
                                            value={formData.familyPensionerAddYears}
                                            onChange={handleChange}
                                            placeholder="Years to add"
                                        />
                                    </div>
                                </div>
                               
                                <div className="row mb-3 align-items-center">
                                    <label className="col-sm-6 col-form-label">TOTAL DOB (Calculated):</label>
                                    <div className="col-sm-3">
                                        <span className="form-control form-control-sm bg-light text-value" style={{ display: 'block', width: '100%' }}>
                                            {getFamilyPensionerTotalDob() ? formatDateToDisplay(parseYyyyMmDd(getFamilyPensionerTotalDob())) : ''}
                                        </span>
                                    </div>
                                </div>


                                <div className="row mb-3 align-items-center">
                                    <label className="col-sm-6 col-form-label">DOD:</label>
                                    <div className="col-sm-3">
                                        <input
                                            type="date"
                                            className="form-control form-control-sm"
                                            name="familyPensionerDod"
                                            value={formData.familyPensionerDod}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <hr className="my-4" />

                                <div className="row mb-3 align-items-center">
                                    <label className="col-sm-6 col-form-label">ENHANCED FAMILY PENSION (RS):</label>
                                    <div className="col-sm-3">
                                        <span className="form-control form-control-sm bg-light text-value">
                                            {calculatedValues.enhancedFamilyPension.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                </div>
                                <div className="row mb-2">
                                    <label htmlFor="familyPensionEnhancedFrom" className="col-sm-6 col-form-label">
                                        FROM:
                                    </label>
                                    <div className="col-sm-3">
                                        <input
                                            type="date"
                                            className="form-control form-control-sm"
                                            id="familyPensionEnhancedFrom"
                                            name="familyPensionEnhancedFrom"
                                            value={formData.familyPensionEnhancedFrom}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label htmlFor="familyPensionEnhancedTo" className="col-sm-6 col-form-label">
                                        TO:
                                    </label>
                                    <div className="col-sm-3">
                                        <input
                                            type="date"
                                            className="form-control form-control-sm"
                                            id="familyPensionEnhancedTo"
                                            name="familyPensionEnhancedTo"
                                            value={formData.familyPensionEnhancedTo}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="row mb-3 align-items-center">
                                    <label className="col-sm-6 col-form-label">ORDINARY FAMILY PENSION (RS):</label>
                                    <div className="col-sm-3">
                                        <span className="form-control form-control-sm bg-light text-value">
                                            {calculatedValues.ordinaryFamilyPension.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                </div>
                                {/* <div className="row mb-3">
                                    <div className="col-12 text-muted">
                                        <small>Formula: LPD * 30% ({formData.lastPayDrawn} * 0.30)</small>
                                    </div>
                                </div> */}
                            </div>
                        </div>

                        {/* DCRG Card (Re-numbered to 14) */}
                        <div className="card mb-4">
                            <div className="card-header">12 C. DEATH CUM RETIREMENT GRATUITY (DCRG)</div>
                            <div className="card-body">
                                <div className="row mb-3">
                                    <label className="col-sm-6 col-form-label">DOR/DOD:</label>
                                    <div className="col-sm-3 d-flex align-items-center">
                                        <span className="form-control form-control-sm bg-light text-value">
                                            {formData.dateOfDeath || formData.dateRetirement ? formatDateToDisplay(parseYyyyMmDd(formData.dateOfDeath || formData.dateRetirement)) : 'N/A'}
                                        </span>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-6 col-form-label">(LPD+DA)*NO OF HALF YEARS/4:</label>
                                    <div className="col-sm-3 d-flex align-items-center">
                                        <span className="form-control form-control-sm bg-light text-value">
                                            {calculatedValues.dcrgGross.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-6 col-form-label">LPD:</label>
                                    <div className="col-sm-3 d-flex align-items-center">
                                        <span className="form-control form-control-sm bg-light text-value">
                                            {formData.lastPayDrawn.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label htmlFor="daPercentage" className="col-sm-6 col-form-label">
                                        DA %:
                                    </label>
                                    <div className="col-sm-3">
                                        <input
                                            type="number"
                                            className="form-control form-control-sm"
                                            id="daPercentage"
                                            name="daPercentage"
                                            value={formData.daPercentage}
                                            onChange={handleChange}
                                            placeholder="Enter DA percentage"
                                        />
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-6 col-form-label">DA (RS):</label>
                                    <div className="col-sm-3 d-flex align-items-center">
                                        <span className="form-control form-control-sm bg-light text-value">
                                            {calculatedValues.daAmount.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-6 col-form-label">GROSS (RS):</label>
                                    <div className="col-sm-3 d-flex align-items-center">
                                        <span className="form-control form-control-sm bg-light text-value">
                                            {calculatedValues.dcrgGross.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label htmlFor="recoveryAmount" className="col-sm-6 col-form-label">
                                        RECOVERY (RS):
                                    </label>
                                    <div className="col-sm-3">
                                        <input
                                            type="number"
                                            className="form-control form-control-sm"
                                            id="recoveryAmount"
                                            name="recoveryAmount"
                                            value={formData.recoveryAmount}
                                            onChange={handleChange}
                                            placeholder="Enter Recovery Amount"
                                        />
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-6 col-form-label">TOTAL (RS):</label>
                                    <div className="col-sm-3 d-flex align-items-center">
                                        {/* This total should be Gross - Recovery, based on image. */}
                                        <span className="form-control form-control-sm bg-light text-value">
                                            {calculatedValues.netDcrg.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-6 col-form-label">NET DCRG (RS):</label>
                                    <div className="col-sm-3 d-flex align-items-center">
                                        <span className="form-control form-control-sm bg-light text-value">
                                            {calculatedValues.netDcrg.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Commutation Card (Re-numbered to 15) */}
                        {/* <div className="card mb-4">
              <div className="card-header">15. COMMUTATION</div>
              <div className="card-body">
                <div className="row mb-3">
                  <label htmlFor="commutationPension" className="col-sm-6 col-form-label">
                    1) PENSION (RS):
                  </label>
                  <div className="col-sm-3">
                    <input
                      type="number"
                      className="form-control"
                      id="commutationPension"
                      name="commutationPension"
                      value={formData.commutationPension}
                      onChange={handleChange}
                      placeholder="Enter Pension Amount"
                    />
                  </div>
                </div>
                <div className="row mb-3">
                  <label htmlFor="commutationOneThirdPension" className="col-sm-6 col-form-label">
                    2) 1/3 PENSION (RS):
                  </label>
                  <div className="col-sm-3">
                    <input
                      type="number"
                      className="form-control"
                      id="commutationOneThirdPension"
                      name="commutationOneThirdPension"
                      value={formData.commutationOneThirdPension}
                      onChange={handleChange}
                      placeholder="Enter 1/3 Pension Amount"
                    />
                  </div>
                </div>
                <div className="row mb-3">
                  <label htmlFor="commutationOther" className="col-sm-6 col-form-label">
                    3) Other:
                  </label>
                  <div className="col-sm-3">
                    <input
                      type="text"
                      className="form-control"
                      id="commutationOther"
                      name="commutationOther"
                      value={formData.commutationOther}
                      onChange={handleChange}
                      placeholder="Enter Other Commutation Details"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div> */}

                        {/* Action Buttons at the bottom right */}
                        <div className="row mt-4">
                            <div className="col-12 d-flex justify-content-end gap-3">
                                <button type="button" className="btn btn-primary btn-sm m-1 py-1 " onClick={handleSubmit} disabled={loading}>
                                    {loading ? 'Submitting...' : 'Submit'}
                                </button>
                                <button type="button" className="btn btn-secondary btn-sm m-1 py-1" disabled={loading}>
                                    Save as draft
                                </button>
                            </div>
                               
                           {/* Top error message */}
            {/* {error && (
                <div className="alert alert-danger mt-3" role="alert">
                    {error}
                </div>
            )} */}

           {/* Centered alert with manual close */}
           {/* Centered error alert with manual close */}
            {error && showAlert && (
                <div
                    className="alert alert-danger alert-dismissible fade show position-fixed top-50 start-50 translate-middle"
                    role="alert"
                    style={{ zIndex: 1050, maxWidth: '300px', fontSize: '1rem', padding: '15px' }}
                >
                    Error
                    Scroll top to see details
                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => { setShowAlert(false); }}
                        aria-label="Close"
                    ></button>
                </div>
            )}

            {/* Centered success alert with manual close */}
            {message && showAlert && (
                <div
                    className="alert alert-success alert-dismissible fade show position-fixed top-50 start-50 translate-middle"
                    role="alert"
                    style={{ zIndex: 1050, maxWidth: '250px', fontSize: '1rem', padding: '15px' }}
                >
                    Success
                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => { setShowAlert(false); setMessage(''); }}
                        aria-label="Close"
                    ></button>
                </div>
            )}          
                           
                           
                           
                           
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default App;