import React, { useState, useEffect, useCallback } from 'react';
import {Link} from 'react-router-dom'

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
  });

  // State for loading indicators and messages
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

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
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value,
    }));
    // Clear messages/errors on input change
    setMessage('');
    setError('');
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
      municipality: '', // Changed to text input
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
      daPercentage: 0,
      recoveryAmount: 0,
      commutationPension: 0,
      commutationOneThirdPension: 0,
      commutationOther: '',
    });
    setUploadedPdfs({ // Also clear uploaded PDFs
      dateAppointmentConsolidatedPdf: null,
      dateRetirementPdf: null,
      dateOfDeathPdf: null,
    });
    setMessage('');
    setError('');
  };

  // Handle form submission to POST pension details
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent default form submission behavior
    setLoading(true);
    setMessage('');
    setError('');

    try {
      // Construct the payload based on the expected API structure
      const payload = {
        municipal_pension_verification: {
          NAKA_NO: formData.nakanaNo,
          NIMU_NO: formData.nimuNo,
          PPO_NO: formData.ppoNo,
        },
        employee_details: {
          municipality: formData.municipality, // Now directly using the text input value
          name_of_employee: formData.employeeName,
          post: formData.post,
          address: {
            line1: formData.addressLine1,
            line2: formData.addressLine2,
          }
        },
        // Renamed from service_retirement_details based on error,
        // or ensure backend maps service_retirement_details to service_details
        service_details: { // Changed key from service_retirement_details based on error message
          date_of_birth: formData.employeeDob,
          date_of_appointment_consolidated: formData.dateAppointmentConsolidated || '', // Send empty string if empty
          date_of_appointment_regular: formData.dateAppointmentRegular || '', // Send empty string if empty
          date_of_retirement: formData.dateRetirement || '', // Send empty string if empty
          date_of_death: formData.dateOfDeath || '', // Send empty string if empty
          nature_of_retirement: formData.natureRetirement,
          last_pay_drawn: formData.lastPayDrawn,
        },
        qualifying_service: {
          period_of_regular_service: {
            from: formData.periodRegularServiceFrom || '', // Send empty string if empty
            to: formData.periodRegularServiceTo || '', // Send empty string if empty
            // Explicitly set years, months, days to 0 as required by backend
            years: 0,
            months: 0,
            days: 0,
          },
          period_of_contingency_service_half: {
            years: Number(formData.periodContingencyServiceYears) || 0, // Ensure number type
            months: Number(formData.periodContingencyServiceMonths) || 0, // Ensure number type
            days: Number(formData.periodContingencyServiceDays) || 0, // Ensure number type
          },
          total_gross_service: { // Send calculated values if the backend expects them
            years: calculatedValues.totalGrossServiceYears,
            months: calculatedValues.totalGrossServiceMonths,
            days: calculatedValues.totalGrossServiceDays,
          },
          non_qualifying_service: {
            boy_service: {
              years: Number(formData.nonQualifyingBoyServiceYears) || 0, // Ensure number type
              months: Number(formData.nonQualifyingBoyServiceMonths) || 0, // Ensure number type
              days: Number(formData.nonQualifyingBoyServiceDays) || 0, // Ensure number type
            },
            suspension_period: {
              years: Number(formData.nonQualifyingSuspensionYears) || 0, // Ensure number type
              months: Number(formData.nonQualifyingSuspensionMonths) || 0, // Explicitly ensure integer
              days: Number(formData.nonQualifyingSuspensionDays) || 0, // Ensure number type
            },
            leave_on_loss_of_pay: {
              years: Number(formData.nonQualifyingLOPYears) || 0, // Ensure number type
              months: Number(formData.nonQualifyingLOPMonths) || 0, // Ensure number type
              days: Number(formData.nonQualifyingLOPDays) || 0, // Ensure number type
            }
          },
          net_qualifying_service: { // Send calculated values
            years: calculatedValues.netQualifyingServiceYears,
            months: calculatedValues.netQualifyingServiceMonths,
            days: calculatedValues.netQualifyingServiceDays,
          },
          no_of_half_years: calculatedValues.numberOfHalfYears,
        },
        // Pension Calculation Section (Now always included as it's required)
        pension_calculation: { // Send calculated values
          pension_rs: calculatedValues.pensionAmount,
          formula: `LPD × NO OF HALF YEARS / (2 × 60) (${formData.lastPayDrawn} × ${calculatedValues.numberOfHalfYears} / 120)`,
          from: formData.dateRetirement || '', // Or dateOfDeath if applicable, send empty string if empty
        },
        // Conditionally include family_pension_details if at least the name is provided
        family_pension_details: (formData.familyPensionerName || formData.familyPensionerDob || formData.familyPensionerDod || formData.familyPensionEnhancedFrom || formData.familyPensionEnhancedTo) ? {
          family_pensioner_name: formData.familyPensionerName,
          dob: formData.familyPensionerDob || '', // Send empty string if empty
          add_years: Number(formData.familyPensionerAddYears) || 0, // Ensure number type
          total_dob_calculated: formData.familyPensionerDob && formData.familyPensionerAddYears !== null && formData.familyPensionerAddYears !== undefined ?
            formatDateToDisplay(new Date(parseYyyyMmDd(formData.familyPensionerDob).getFullYear() + formData.familyPensionerAddYears, parseYyyyMmDd(formData.familyPensionerDob).getMonth(), parseYyyyMmDd(formData.familyPensionerDob).getDate()))
            : '', // Send empty string if empty
          dod: formData.familyPensionerDod || '', // Send empty string if empty
          enhanced_family_pension_rs: calculatedValues.enhancedFamilyPension,
          from: formData.familyPensionEnhancedFrom || '', // Send empty string if empty
          to: formData.familyPensionEnhancedTo || '', // Send empty string if empty
          ordinary_family_pension_rs: calculatedValues.ordinaryFamilyPension,
          ordinary_pension_from: formData.familyPensionEnhancedFrom || '', // Added this required field, assuming it's related
          formula: `LPD × 30% (${formData.lastPayDrawn} × 0.30)`,
        } : { // If no family pensioner data, send an empty object with required fields as empty strings/0
            family_pensioner_name: '',
            dob: '',
            add_years: 0,
            total_dob_calculated: '',
            dod: '',
            enhanced_family_pension_rs: 0,
            from: '',
            to: '',
            ordinary_family_pension_rs: 0,
            ordinary_pension_from: '',
            formula: ''
        },
        // Include DCRG related values directly if the API expects them separately
        dcrg_details: {
          da_percentage: Number(formData.daPercentage) || 0,
          da_amount: calculatedValues.daAmount,
          gross: calculatedValues.dcrgGross,
          recovery: Number(formData.recoveryAmount) || 0,
          total: calculatedValues.dcrgGross, // Explicitly add 'total' from calculated gross
          net: calculatedValues.netDcrg, // Explicitly add 'net' from calculated netDcrg
        },
        commutation_details: {
          pension_rs: Number(formData.commutationPension) || 0,
          one_third_pension_rs: Number(formData.commutationOneThirdPension) || 0,
          other: formData.commutationOther,
        }
      };

      console.log("Sending payload:", payload);

      const response = await fetch(`${API_BASE_URL}/initiator/pension`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add any necessary authorization headers here, e.g., 'Authorization': 'Bearer YOUR_TOKEN'
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        // Improved error message display to handle array of objects
        if (errorData && Array.isArray(errorData.detail)) {
          const errorMessages = errorData.detail.map(err => {
            const field = err.loc && err.loc.length > 0 ? err.loc.join('.') : 'Unknown field';
            return `${field}: ${err.msg}`;
          }).join('\n'); // Join messages with newline for better readability
          throw new Error(`Validation failed:\n${errorMessages}`);
        } else {
          // Fallback for non-array error details or generic errors
          throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
        }
      }

      const result = await response.json();
      setMessage('Pension details submitted successfully!');
      console.log('Submission successful:', result);
      // Optionally, you might want to clear the form or load new data here
      // clearForm();

    } catch (err) {
      console.error('Error submitting pension details:', err);
      setError(`Submission failed: ${err.message}`);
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
      max-width: 1200px;
      margin: auto;
      background-color: #ffffff;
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
        <h2 className="text-center mb-4 text-primary">PENSION CALCULATION SHEET</h2>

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
              {/* <span className="input-group-text">PPO NO:</span> */}
              {/* <input
                type="text"
                className="form-control"
                name="ppoNo"
                value={formData.ppoNo}
                onChange={handleChange}
                placeholder="Enter PPO No."
              /> */}
            </div>
          </div> */}
        </div>

        <div className="row mb-4 align-items-center">
          <div className="col-md-6">
            <div className="row">
              <div className="col-12 mb-2">
                <div className="input-group">
                  <span className="input-group-text">NA.KA.NO:</span>
                  <input
                    type="text"
                    className="form-control"
                    name="nakanaNo"
                    value={formData.nakanaNo}
                    onChange={handleChange}
                    placeholder="Enter NA.KA.NO"
                  />
                </div>
              </div>
              <div className="col-12">
                <div className="input-group">
                  <span className="input-group-text">NI.MU.NO:</span>
                  <input
                    type="text"
                    className="form-control"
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
                  <div className="col-sm-8">
                    <input // Changed from select to input
                      type="text"
                      className="form-control"
                      id="municipality"
                      name="municipality" // Changed name back to municipality
                      value={formData.municipality}
                      onChange={handleChange}
                      placeholder="Enter Municipality"
                    />
                  </div>
                </div>
                <div className="row mb-3">
                  <label htmlFor="employeeName" className="col-sm-4 col-form-label">
                    2. Name of Employee:
                  </label>
                  <div className="col-sm-8">
                    <input
                      type="text"
                      className="form-control"
                      id="employeeName"
                      name="employeeName"
                      value={formData.employeeName}
                      onChange={handleChange}
                      placeholder="Enter Employee Name"
                    />
                  </div>
                </div>
                <div className="row mb-3">
                  <label htmlFor="post" className="col-sm-4 col-form-label">
                    3. Post:
                  </label>
                  <div className="col-sm-8">
                    <input
                      type="text"
                      className="form-control"
                      id="post"
                      name="post"
                      value={formData.post}
                      onChange={handleChange}
                      placeholder="Enter Post"
                    />
                  </div>
                </div>
                <div className="row mb-3">
                  <label htmlFor="addressLine1" className="col-sm-4 col-form-label">
                    4. Address:
                  </label>
                  <div className="col-sm-8">
                    <input
                      type="text"
                      className="form-control mb-2"
                      id="addressLine1"
                      name="addressLine1"
                      value={formData.addressLine1}
                      onChange={handleChange}
                      placeholder="Enter Address Line 1"
                    />
                    <input
                      type="text"
                      className="form-control"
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
                  <div className="col-sm-6">
                    <input
                      type="date"
                      className="form-control"
                      id="employeeDob"
                      name="employeeDob"
                      value={formData.employeeDob}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="row mb-3">
                  <label htmlFor="dateAppointmentConsolidated" className="col-sm-6 col-form-label">
                    6. Date of Appointment (Consolidated):
                  </label>
                  <div className="col-sm-6">
                    <div className="d-flex align-items-center date-input-group">
                      <input
                        type="date"
                        className="form-control me-2"
                        id="dateAppointmentConsolidated"
                        name="dateAppointmentConsolidated"
                        value={formData.dateAppointmentConsolidated}
                        onChange={handleChange}
                      />
                      <label htmlFor="dateAppointmentConsolidatedPdf" className="btn btn-upload-pdf">
                        Upload PDF
                      </label>
                      <input
                        type="file"
                        id="dateAppointmentConsolidatedPdf"
                        name="dateAppointmentConsolidatedPdf"
                        accept="application/pdf"
                        onChange={(e) => handlePdfUpload(e, 'dateAppointmentConsolidatedPdf')}
                        className="d-none" // Hide the default file input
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
                  <div className="col-sm-6">
                    <input
                      type="date"
                      className="form-control"
                      id="dateAppointmentRegular"
                      name="dateAppointmentRegular"
                      value={formData.dateAppointmentRegular}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="row mb-3">
                  <label htmlFor="dateRetirement" className="col-sm-6 col-form-label">
                    8. Date of Retirement:
                  </label>
                  <div className="col-sm-6">
                    <div className="d-flex align-items-center date-input-group">
                      <input
                        type="date"
                        className="form-control me-2"
                        id="dateRetirement"
                        name="dateRetirement"
                        value={formData.dateRetirement}
                        onChange={handleChange}
                      />
                      <label htmlFor="dateRetirementPdf" className="btn btn-upload-pdf">
                        Upload PDF
                      </label>
                      <input
                        type="file"
                        id="dateRetirementPdf"
                        name="dateRetirementPdf"
                        accept="application/pdf"
                        onChange={(e) => handlePdfUpload(e, 'dateRetirementPdf')}
                        className="d-none" // Hide the default file input
                      />
                      {uploadedPdfs.dateRetirementPdf && (
                        <span className="ms-2 text-muted text-sm file-name-display">
                          {uploadedPdfs.dateRetirementPdf.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="row mb-3">
                  <label htmlFor="dateOfDeath" className="col-sm-6 col-form-label">
                    8B. Date of Death:
                  </label>
                  <div className="col-sm-6">
                    <div className="d-flex align-items-center date-input-group">
                      <input
                        type="date"
                        className="form-control me-2"
                        id="dateOfDeath"
                        name="dateOfDeath"
                        value={formData.dateOfDeath}
                        onChange={handleChange}
                      />
                      <label htmlFor="dateOfDeathPdf" className="btn btn-upload-pdf">
                        Upload PDF
                      </label>
                      <input
                        type="file"
                        id="dateOfDeathPdf"
                        name="dateOfDeathPdf"
                        accept="application/pdf"
                        onChange={(e) => handlePdfUpload(e, 'dateOfDeathPdf')}
                        className="d-none" // Hide the default file input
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
                  <div className="col-sm-6">
                    <input
                      type="text"
                      className="form-control"
                      id="natureRetirement"
                      name="natureRetirement"
                      value={formData.natureRetirement}
                      onChange={handleChange}
                      placeholder="e.g., Superannuation"
                    />
                  </div>
                </div>
                <div className="row mb-3">
                  <label htmlFor="lastPayDrawn" className="col-sm-6 col-form-label">
                    10. Last Pay Drawn Rs.:
                  </label>
                  <div className="col-sm-6">
                    <input
                      type="number"
                      className="form-control"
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
          </div>

          <div className="col-12 mb-4">
            {/* Qualifying Service Card */}
            <div className="card mb-4">
              <div className="card-header">11. Qualifying Service</div>
              <div className="card-body">
                <div className="row mb-3 align-items-center">
                  <label className="col-sm-5 col-form-label">Gross Qualifying Service:</label>
                  <div className="col-sm-7 d-flex">
                    <input
                      type="number"
                      className="form-control me-1"
                      name="grossServiceYears"
                      value={formData.grossServiceYears}
                      onChange={handleChange}
                      placeholder="Yrs"
                    />
                    <span className="input-group-text">YRS</span>
                    <input
                      type="number"
                      className="form-control mx-1"
                      name="grossServiceMonths"
                      value={formData.grossServiceMonths}
                      onChange={handleChange}
                      placeholder="Month"
                    />
                    <span className="input-group-text">MONTH</span>
                    <input
                      type="number"
                      className="form-control ms-1"
                      name="grossServiceDays"
                      value={formData.grossServiceDays}
                      onChange={handleChange}
                      placeholder="Days"
                    />
                    <span className="input-group-text">DAYS</span>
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
                          className="form-control"
                          id="periodRegularServiceFrom"
                          name="periodRegularServiceFrom"
                          value={formData.periodRegularServiceFrom}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <input
                          type="date"
                          className="form-control"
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
                  <div className="col-sm-7 d-flex">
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
                  </div>
                </div>

                <div className="row mb-3">
                  <label className="col-sm-5 col-form-label">TOTAL GROSS QUALIFYING SERVICE:</label>
                  <div className="col-sm-7 d-flex align-items-center">
                    <span className="form-control bg-light text-value me-1">
                      {calculatedValues.totalGrossServiceYears} YRS
                    </span>
                    <span className="form-control bg-light text-value mx-1">
                      {calculatedValues.totalGrossServiceMonths} MONTH
                    </span>
                    <span className="form-control bg-light text-value ms-1">
                      {calculatedValues.totalGrossServiceDays} DAYS
                    </span>
                  </div>
                </div>

                <div className="row mb-3">
                  <label className="col-sm-5 col-form-label">12. Non Qualifying Services:</label>
                </div>
                <div className="row mb-2">
                  <label htmlFor="nonQualifyingBoyServiceYears" className="col-sm-5 col-form-label">
                    1) Boy Service:
                  </label>
                  <div className="col-sm-7 d-flex">
                    <input
                      type="number"
                      className="form-control me-1"
                      name="nonQualifyingBoyServiceYears"
                      value={formData.nonQualifyingBoyServiceYears}
                      onChange={handleChange}
                      placeholder="Yrs"
                    />
                    <span className="input-group-text">YRS</span>
                    <input
                      type="number"
                      className="form-control mx-1"
                      name="nonQualifyingBoyServiceMonths"
                      value={formData.nonQualifyingBoyServiceMonths}
                      onChange={handleChange}
                      placeholder="Month"
                    />
                    <span className="input-group-text">MONTH</span>
                    <input
                      type="number"
                      className="form-control ms-1"
                      name="nonQualifyingBoyServiceDays"
                      value={formData.nonQualifyingBoyServiceDays}
                      onChange={handleChange}
                      placeholder="Days"
                    />
                    <span className="input-group-text">DAYS</span>
                  </div>
                </div>
                <div className="row mb-2">
                  <label htmlFor="nonQualifyingSuspensionYears" className="col-sm-5 col-form-label">
                    2) Suspension Period:
                  </label>
                  <div className="col-sm-7 d-flex">
                    <input
                      type="number"
                      className="form-control me-1"
                      name="nonQualifyingSuspensionYears"
                      value={formData.nonQualifyingSuspensionYears}
                      onChange={handleChange}
                      placeholder="Yrs"
                    />
                    <span className="input-group-text">YRS</span>
                    <input
                      type="number"
                      className="form-control mx-1"
                      name="nonQualifyingSuspensionMonths"
                      value={formData.nonQualifyingSuspensionMonths}
                      onChange={handleChange}
                      placeholder="Month"
                    />
                    <span className="input-group-text">MONTH</span>
                    <input
                      type="number"
                      className="form-control ms-1"
                      name="nonQualifyingSuspensionDays"
                      value={formData.nonQualifyingSuspensionDays}
                      onChange={handleChange}
                      placeholder="Days"
                    />
                    <span className="input-group-text">DAYS</span>
                  </div>
                </div>
                <div className="row mb-3">
                  <label htmlFor="nonQualifyingLOPYears" className="col-sm-5 col-form-label">
                    3) Leave on Loss of Pay (as per proposal):
                  </label>
                  <div className="col-sm-7 d-flex">
                    <input
                      type="number"
                      className="form-control me-1"
                      name="nonQualifyingLOPYears"
                      value={formData.nonQualifyingLOPYears}
                      onChange={handleChange}
                      placeholder="Yrs"
                    />
                    <span className="input-group-text">YRS</span>
                    <input
                      type="number"
                      className="form-control mx-1"
                      name="nonQualifyingLOPMonths"
                      value={formData.nonQualifyingLOPMonths}
                      onChange={handleChange}
                      placeholder="Month"
                    />
                    <span className="input-group-text">MONTH</span>
                    <input
                      type="number"
                      className="form-control ms-1"
                      name="nonQualifyingLOPDays"
                      value={formData.nonQualifyingLOPDays}
                      onChange={handleChange}
                      placeholder="Days"
                    />
                    <span className="input-group-text">DAYS</span>
                  </div>
                </div>

                <div className="row mb-3">
                  <label className="col-sm-5 col-form-label">NET QUALIFYING SERVICE:</label>
                  <div className="col-sm-7 d-flex align-items-center">
                    <span className="form-control bg-light text-value me-1">
                      {calculatedValues.netQualifyingServiceYears} YRS
                    </span>
                    <span className="form-control bg-light text-value mx-1">
                      {calculatedValues.netQualifyingServiceMonths} MONTH
                    </span>
                    <span className="form-control bg-light text-value ms-1">
                      {calculatedValues.netQualifyingServiceDays} DAYS
                    </span>
                  </div>
                </div>

                <div className="row mb-3">
                  <label className="col-sm-5 col-form-label">NO OF HALF YEARS:</label>
                  <div className="col-sm-7">
                    <span className="form-control bg-light text-value">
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
                  <div className="col-sm-6">
                    <span className="form-control bg-light text-value">
                      {calculatedValues.pensionAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <div className="row mb-3">
                  <div className="col-12 text-muted">
                    <small>
                      Formula: LPD * NO OF HALF YEARS / (2 * 60){' '}
                      <br />
                      ({formData.lastPayDrawn} * {calculatedValues.numberOfHalfYears} / 120)
                    </small>
                  </div>
                </div>
                <div className="row mb-3 align-items-center">
                  <label className="col-sm-6 col-form-label">From:</label>
                  <div className="col-sm-6">
                    <input
                      type="text" // Display formatted date
                      className="form-control"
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
              <div className="card-header">13. Family Pension Details</div>
              <div className="card-body">
                <div className="row mb-3">
                  <label htmlFor="familyPensionerName" className="col-sm-6 col-form-label">
                    Name of the Family Pensioner:
                  </label>
                  <div className="col-sm-6">
                    <input
                      type="text"
                      className="form-control"
                      id="familyPensionerName"
                      name="familyPensionerName"
                      value={formData.familyPensionerName}
                      onChange={handleChange}
                      placeholder="Enter Family Pensioner Name"
                    />
                  </div>
                </div>
                <div className="row mb-3 align-items-center">
                  <label className="col-sm-6 col-form-label">DOB:</label>
                  <div className="col-sm-6">
                    <input
                      type="date"
                      className="form-control"
                      name="familyPensionerDob"
                      value={formData.familyPensionerDob}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="row mb-3 align-items-center">
                  <label className="col-sm-6 col-form-label">ADD (Years):</label>
                  <div className="col-sm-6">
                    <input
                      type="number"
                      className="form-control"
                      name="familyPensionerAddYears"
                      value={formData.familyPensionerAddYears}
                      onChange={handleChange}
                      placeholder="Years to add"
                    />
                  </div>
                </div>
                <div className="row mb-3 align-items-center">
                  <label className="col-sm-6 col-form-label">TOTAL DOB (Calculated):</label>
                  <div className="col-sm-6">
                    <span className="form-control bg-light text-value">
                      {formData.familyPensionerDob && formData.familyPensionerAddYears !== null && formData.familyPensionerAddYears !== undefined ?
                        formatDateToDisplay(new Date(parseYyyyMmDd(formData.familyPensionerDob).getFullYear() + formData.familyPensionerAddYears, parseYyyyMmDd(formData.familyPensionerDob).getMonth(), parseYyyyMmDd(formData.familyPensionerDob).getDate()))
                        : ''}
                    </span>
                  </div>
                </div>
                <div className="row mb-3 align-items-center">
                  <label className="col-sm-6 col-form-label">DOD:</label>
                  <div className="col-sm-6">
                    <input
                      type="date"
                      className="form-control"
                      name="familyPensionerDod"
                      value={formData.familyPensionerDod}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <hr className="my-4" />

                <div className="row mb-3 align-items-center">
                  <label className="col-sm-6 col-form-label">ENHANCED FAMILY PENSION (RS):</label>
                  <div className="col-sm-6">
                    <span className="form-control bg-light text-value">
                      {calculatedValues.enhancedFamilyPension.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <div className="row mb-2">
                  <label htmlFor="familyPensionEnhancedFrom" className="col-sm-6 col-form-label">
                    FROM:
                  </label>
                  <div className="col-sm-6">
                    <input
                      type="date"
                      className="form-control"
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
                  <div className="col-sm-6">
                    <input
                      type="date"
                      className="form-control"
                      id="familyPensionEnhancedTo"
                      name="familyPensionEnhancedTo"
                      value={formData.familyPensionEnhancedTo}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="row mb-3 align-items-center">
                  <label className="col-sm-6 col-form-label">ORDINARY FAMILY PENSION (RS):</label>
                  <div className="col-sm-6">
                    <span className="form-control bg-light text-value">
                      {calculatedValues.ordinaryFamilyPension.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <div className="row mb-3">
                  <div className="col-12 text-muted">
                    <small>Formula: LPD * 30% ({formData.lastPayDrawn} * 0.30)</small>
                  </div>
                </div>
              </div>
            </div>

            {/* DCRG Card (Re-numbered to 14) */}
            <div className="card mb-4">
              <div className="card-header">14. DEATH CUM RETIREMENT GRATUITY (DCRG)</div>
              <div className="card-body">
                <div className="row mb-3">
                  <label className="col-sm-6 col-form-label">DOR/DOD:</label>
                  <div className="col-sm-6 d-flex align-items-center">
                    <span className="form-control bg-light text-value">
                      {formData.dateOfDeath || formData.dateRetirement ? formatDateToDisplay(parseYyyyMmDd(formData.dateOfDeath || formData.dateRetirement)) : 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="row mb-3">
                  <label className="col-sm-6 col-form-label">(LPD+DA)*NO OF HALF YEARS/4:</label>
                  <div className="col-sm-6 d-flex align-items-center">
                    <span className="form-control bg-light text-value">
                      {calculatedValues.dcrgGross.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <div className="row mb-3">
                  <label className="col-sm-6 col-form-label">LPD:</label>
                  <div className="col-sm-6 d-flex align-items-center">
                    <span className="form-control bg-light text-value">
                      {formData.lastPayDrawn.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <div className="row mb-3">
                  <label htmlFor="daPercentage" className="col-sm-6 col-form-label">
                    DA %:
                  </label>
                  <div className="col-sm-6">
                    <input
                      type="number"
                      className="form-control"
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
                  <div className="col-sm-6 d-flex align-items-center">
                    <span className="form-control bg-light text-value">
                      {calculatedValues.daAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <div className="row mb-3">
                  <label className="col-sm-6 col-form-label">GROSS (RS):</label>
                  <div className="col-sm-6 d-flex align-items-center">
                    <span className="form-control bg-light text-value">
                      {calculatedValues.dcrgGross.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <div className="row mb-3">
                  <label htmlFor="recoveryAmount" className="col-sm-6 col-form-label">
                    RECOVERY (RS):
                  </label>
                  <div className="col-sm-6">
                    <input
                      type="number"
                      className="form-control"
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
                  <div className="col-sm-6 d-flex align-items-center">
                    {/* This total should be Gross - Recovery, based on image. */}
                    <span className="form-control bg-light text-value">
                      {calculatedValues.netDcrg.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <div className="row mb-3">
                  <label className="col-sm-6 col-form-label">NET DCRG (RS):</label>
                  <div className="col-sm-6 d-flex align-items-center">
                    <span className="form-control bg-light text-value">
                      {calculatedValues.netDcrg.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Commutation Card (Re-numbered to 15) */}
            <div className="card mb-4">
              <div className="card-header">15. COMMUTATION</div>
              <div className="card-body">
                <div className="row mb-3">
                  <label htmlFor="commutationPension" className="col-sm-6 col-form-label">
                    1) PENSION (RS):
                  </label>
                  <div className="col-sm-6">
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
                  <div className="col-sm-6">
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
                  <div className="col-sm-6">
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
        </div>

        {/* Action Buttons at the bottom right */}
        <div className="row mt-4">
          <div className="col-12 d-flex justify-content-end gap-3">
            {/* <button type="button" className="btn btn-success" disabled={loading}>
              Accept
            </button> */}
            <button type="submit" className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Submitting...' : 'Submit'}
            </button>
            {/* <button type="button" className="btn btn-secondary" disabled={loading}>
              Remarks
            </button> */}
            <button type="button" className="btn btn-danger" onClick={clearForm} disabled={loading}>
              Clear
            </button>
          </div>
        </div>
      </div>
      
    </>
  );
}

export default App;
