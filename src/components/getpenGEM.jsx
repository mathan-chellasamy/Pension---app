import React, { useState, useEffect } from 'react';

// Main App component
function App() {
    return <PensionViewer />;
}

// PensionViewer Component for fetching and displaying pension details
function PensionViewer() {
    // State management
    const [pensionRecords, setPensionRecords] = useState([]);
    const [filteredRecord, setFilteredRecord] = useState(null);
    const [searchNakanaNo, setSearchNakanaNo] = useState('');
    const [loading, setLoading] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [viewMode, setViewMode] = useState('all'); // 'all' or 'search'

    // Base URL for the backend API
    // IMPORTANT: In a production environment, this should be an environment variable (e.g., process.env.REACT_APP_API_BASE_URL)
    const API_BASE_URL = 'http://139.59.25.185'; 
    
    // IMPORTANT: Replace 'YOUR_AUTH_TOKEN' with your actual authentication token if your API requires it.
    // This token would typically be obtained after user login.
    const AUTH_TOKEN = 'YOUR_AUTH_TOKEN'; 

    // Helper to format Date object to DD.MM.YYYY for display
    const formatDateToDisplay = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return 'N/A'; // Check for invalid date
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
            const year = date.getFullYear();
            return `${day}.${month}.${year}`;
        } catch (e) {
            console.error("Error formatting date:", e);
            return 'N/A';
        }
    };

    // Helper to format a full date string (including time)
    const formatDateTimeToDisplay = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return 'N/A';
            return date.toLocaleString(); // Uses local specific date and time format
        } catch (e) {
            console.error("Error formatting date-time:", e);
            return 'N/A';
        }
    };


    // Fetch all pension records
    const fetchAllPensions = async () => {
        setLoading(true);
        setError('');
        setMessage('');
        setFilteredRecord(null); // Clear any previous search results

        try {
            // Changed endpoint from '/pensioner/all' to '/pension/all' based on common API patterns
            // and the previous discussion about the backend structure.
            // If this still gives 404, you need to confirm the correct "get all" endpoint with your backend.
            const response = await fetch(`${API_BASE_URL}/pension/all`, { 
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    // Include Authorization header if your API requires it
                    // 'Authorization': `Bearer ${AUTH_TOKEN}`, 
                },
            });

            if (!response.ok) {
                // Attempt to read error message from response body if available
                const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
                throw new Error(`HTTP error! Status: ${response.status}. Message: ${errorData.message || response.statusText}`);
            }

            const data = await response.json();
            // Ensure data is an array before setting state
            setPensionRecords(Array.isArray(data) ? data : []); 
            setMessage(`Successfully fetched ${Array.isArray(data) ? data.length : 0} pension records.`);
        } catch (err) {
            console.error('Error fetching all pension records:', err);
            setError(`Failed to fetch all pension records: ${err.message}. Please check API server or network connection.`);
            setPensionRecords([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch pension record by NA.KA.NO
    const fetchPensionByNakanaNo = async () => {
        if (!searchNakanaNo.trim()) {
            setError('Please enter a valid NA.KA.NO to search.');
            return;
        }

        setSearchLoading(true);
        setError('');
        setMessage('');
        setFilteredRecord(null); // Clear previous search result

        try {
            // Corrected endpoint to match the API documentation: /pension/pension_details
            // Passing 'na.ka.no' as a query parameter.
            const params = new URLSearchParams({
                'na.ka.no': searchNakanaNo.trim()
            });
            const response = await fetch(`${API_BASE_URL}/pension/pension_details?${params.toString()}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    // Include Authorization header if your API requires it
                    // 'Authorization': `Bearer ${AUTH_TOKEN}`,
                },
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
                if (response.status === 404) {
                    throw new Error(`NA.KA.NO '${searchNakanaNo}' not found in records.`);
                }
                throw new Error(`HTTP error! Status: ${response.status}. Message: ${errorData.message || response.statusText}`);
            }

            const data = await response.json();
            setFilteredRecord(data);
            setMessage(`Successfully found pension record for NA.KA.NO: ${searchNakanaNo}`);
        } catch (err) {
            console.error('Error fetching pension record:', err);
            setError(`Failed to fetch pension record: ${err.message}`);
            setFilteredRecord(null); // Ensure filtered record is null on error
        } finally {
            setSearchLoading(false);
        }
    };

    // Handle search input change
    const handleSearchChange = (e) => {
        setSearchNakanaNo(e.target.value);
        setError(''); // Clear error when user starts typing
        setMessage(''); // Clear message when user starts typing
    };

    // Handle search form submission
    const handleSearchSubmit = (e) => {
        e.preventDefault(); // Prevent default form submission behavior
        fetchPensionByNakanaNo();
    };

    // Handle file download
    const handleFileDownload = (filename) => {
        if (!filename) {
            setError('No filename provided for download.');
            return;
        }
        
        const downloadUrl = `${API_BASE_URL}/files/${filename}`;
        
        // Create a temporary link and trigger download
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = filename; // Suggests a filename for download
        link.target = '_blank'; // Opens in a new tab
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setMessage(`Attempting to download ${filename}.`); // Provide feedback
    };

    // Render individual pension record card as a form
    const renderPensionForm = (record, index) => (
        <div key={record.id || record.na_ka_no || index} className="rounded-xl bg-white shadow-lg border border-gray-200 mb-6 p-6">
            <h3 className="text-xl font-bold text-blue-700 mb-6 border-b-2 border-blue-200 pb-2">
                Pension Record: {record.employee_name || 'N/A'} - {record.na_ka_no || 'N/A'}
            </h3>
            
            <form className="space-y-6">
                {/* Section: Pension Details */}
                <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                    <h4 className="text-blue-800 font-semibold mb-3">1. Pension Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">NA.KA.NO:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.na_ka_no || ''} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">NIMUNO:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.ni_mu_no || ''} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Municipality:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.municipality || ''} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Post:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.post || ''} />
                        </div>
                        <div className="md:col-span-2 lg:col-span-1">
                            <label className="block text-sm font-medium text-gray-700">Address Line 1:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.address_line1 || ''} />
                        </div>
                        <div className="md:col-span-2 lg:col-span-1">
                            <label className="block text-sm font-medium text-gray-700">Address Line 2:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.address_line2 || ''} />
                        </div>
                    </div>
                </div>

                {/* Section: Pension & Retirement Details */}
                <div className="border border-green-200 rounded-lg p-4 bg-green-50">
                    <h4 className="text-green-800 font-semibold mb-3">2. Pension & Retirement Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Date of Birth:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={formatDateToDisplay(record.date_of_birth)} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Date of Appointment (if applicable):</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={formatDateToDisplay(record.date_of_appointment_if_applicable) || formatDateToDisplay(record.date_of_appointment) } />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Date of Appointment (Reg. on Time Scale):</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={formatDateToDisplay(record.date_of_appointment_regular) || formatDateToDisplay(record.date_of_appointment_on_timescale)} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Date of Retirement:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={formatDateToDisplay(record.date_of_retirement)} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Nature of Retirement:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.nature_of_retirement || ''} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Last Pay Drawn (Rs.):</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={`₹${(record.last_pay_drawn || 0).toLocaleString('en-IN')}`} />
                        </div>
                    </div>
                </div>

                {/* Section: Qualifying Service */}
                <div className="border border-purple-200 rounded-lg p-4 bg-purple-50">
                    <h4 className="text-purple-800 font-semibold mb-3">3. Qualifying Service</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="col-span-full">
                            <label className="block text-sm font-medium text-gray-700">Total Qualifying Service:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={`${record.total_service_years || 0} Years, ${record.total_service_months || 0} Months, ${record.total_service_days || 0} Days`} />
                        </div>
                        <div className="col-span-full">
                            <label className="block text-sm font-medium text-gray-700">Non-Qualifying Service:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={`${record.non_qualifying_service_years || 0} Years, ${record.non_qualifying_service_months || 0} Months, ${record.non_qualifying_service_days || 0} Days`} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Ex-Gratia Pension:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.ex_gratia_pension || 'N/A'} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Family Pension:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.family_pension_flag ? 'Yes' : 'No'} />
                        </div>
                        <div className="col-span-full">
                            <label className="block text-sm font-medium text-gray-700">Total Service:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={`${record.total_service_years || 0}Y ${record.total_service_months || 0}M ${record.total_service_days || 0}D`} />
                        </div>
                        <div className="col-span-full">
                            <label className="block text-sm font-medium text-gray-700">Net Service:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={`${record.net_service_years || 0}Y ${record.net_service_months || 0}M ${record.net_service_days || 0}D`} />
                        </div>
                        <div className="col-span-full">
                            <label className="block text-sm font-medium text-gray-700">Regular Service:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={`${record.regular_service_years || 0}Y ${record.regular_service_months || 0}M ${record.regular_service_days || 0}D`} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">No. of Half Years:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.no_of_half_years || 0} />
                        </div>
                    </div>
                </div>

                {/* Section: Bank / Treasury Details */}
                <div className="border border-red-200 rounded-lg p-4 bg-red-50">
                    <h4 className="text-red-800 font-semibold mb-3">4. Bank / Treasury Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Treasury Name:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.treasury_name || ''} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Bank A/c No.:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.bank_account_no || ''} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Bank Name:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.bank_name || ''} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">IFSC Code:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.ifsc_code || ''} />
                        </div>
                    </div>
                </div>

                {/* Section: Family Pension & Gratuity Details */}
                <div className="border border-yellow-200 rounded-lg p-4 bg-yellow-50">
                    <h4 className="text-yellow-800 font-semibold mb-3">5. Family Pension & Gratuity Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Name of Family Pensioner:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.family_pensioner_name || ''} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">DOB (Family Pensioner):</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={formatDateToDisplay(record.family_dob)} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">DCRG:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={`₹${(record.dcrg_net || 0).toLocaleString('en-IN')}`} /> {/* Using net DCRG */}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">PPO No.:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={record.ppo_no || 'N/A'} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Enhanced Family Pension (Rs.):</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={`₹${(record.enhanced_family_pension_rs || 0).toLocaleString('en-IN')}`} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Ordinary Family Pension (Rs.):</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={`₹${(record.ordinary_family_pension_rs || 0).toLocaleString('en-IN')}`} />
                        </div>
                    </div>
                </div>

                {/* Section: DCRG Details (Consolidated from screenshot) */}
                <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                    <h4 className="text-gray-800 font-semibold mb-3">6. DCRG Details (from service records)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Gross:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={`₹${(record.dcrg_gross || 0).toLocaleString('en-IN')}`} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Recovery:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={`₹${(record.dcrg_recovery || 0).toLocaleString('en-IN')}`} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Net:</label>
                            <input type="text" readOnly className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 p-2" value={`₹${(record.dcrg_net || 0).toLocaleString('en-IN')}`} />
                        </div>
                    </div>
                </div>

                 {/* Documents Section (Kept for functionality from previous version) */}
                {(record.appointment_doc || record.retirement_doc || record.death_doc) && (
                    <div className="border border-indigo-200 rounded-lg p-4 bg-indigo-50">
                        <h4 className="text-indigo-800 font-semibold mb-3">7. Associated Documents</h4>
                        <div className="flex flex-wrap gap-3">
                            {record.appointment_doc && (
                                <button 
                                    className="px-4 py-2 bg-indigo-200 text-indigo-800 rounded-lg shadow-sm hover:bg-indigo-300 transition-colors flex items-center space-x-2"
                                    onClick={() => handleFileDownload(record.appointment_doc)}
                                >
                                    <i className="fas fa-download"></i>
                                    <span>Appointment Doc</span>
                                </button>
                            )}
                            {record.retirement_doc && (
                                <button 
                                    className="px-4 py-2 bg-indigo-200 text-indigo-800 rounded-lg shadow-sm hover:bg-indigo-300 transition-colors flex items-center space-x-2"
                                    onClick={() => handleFileDownload(record.retirement_doc)}
                                >
                                    <i className="fas fa-download"></i>
                                    <span>Retirement Doc</span>
                                </button>
                            )}
                            {record.death_doc && (
                                <button 
                                    className="px-4 py-2 bg-indigo-200 text-indigo-800 rounded-lg shadow-sm hover:bg-indigo-300 transition-colors flex items-center space-x-2"
                                    onClick={() => handleFileDownload(record.death_doc)}
                                >
                                    <i className="fas fa-download"></i>
                                    <span>Death Doc</span>
                                </button>
                            )}
                        </div>
                    </div>
                )}


                {/* Timestamps */}
                <div className="text-sm text-gray-500 pt-4 border-t border-gray-100 mt-4 text-right">
                    <p>Created: {formatDateTimeToDisplay(record.created_at)} | Updated: {formatDateTimeToDisplay(record.updated_at)}</p>
                </div>
            </form>
        </div>
    );

    // Load all records on component mount or when viewMode changes to 'all'
    useEffect(() => {
        if (viewMode === 'all') {
            fetchAllPensions();
        } else {
            // Clear all records if switching to search mode
            setPensionRecords([]);
        }
    }, [viewMode]); // Depend on viewMode

    // The component's main render method
    return (
        <>
            {/* Tailwind CSS CDN - using the full CDN for simplicity */}
            <script src="https://cdn.tailwindcss.com"></script>
            {/* FontAwesome for icons */}
            <link
                rel="stylesheet"
                href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css"
                crossOrigin="anonymous"
            />
            
            <div className="min-h-screen bg-gray-100 py-8 px-4 sm:px-6 lg:px-8 font-sans">
                <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-xl p-6 sm:p-8 lg:p-10">
                    <h2 className="text-center text-4xl font-extrabold text-blue-700 mb-8 tracking-tight">PENSION RECORDS VIEWER</h2>

                    {/* Display messages */}
                    {loading && <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded-md relative mb-4 text-center"><i className="fas fa-spinner fa-spin mr-2"></i> Loading all pension records...</div>}
                    {searchLoading && <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded-md relative mb-4 text-center"><i className="fas fa-spinner fa-spin mr-2"></i> Searching for pension record...</div>}
                    {message && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-md relative mb-4 text-center"><i className="fas fa-check-circle mr-2"></i>{message}</div>}
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md relative mb-4 whitespace-pre-wrap">
                            <span className="font-bold"><i className="fas fa-exclamation-triangle mr-2"></i>Error:</span> {error}
                        </div>
                    )}

                    {/* Navigation Tabs */}
                    <div className="flex justify-center mb-8 space-x-4">
                        <button 
                            className={`px-6 py-3 rounded-full text-lg font-medium transition-colors ${viewMode === 'all' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                            onClick={() => {
                                setViewMode('all');
                                setSearchNakanaNo(''); // Clear search input when switching mode
                            }}
                        >
                            All Records
                        </button>
                        <button 
                            className={`px-6 py-3 rounded-full text-lg font-medium transition-colors ${viewMode === 'search' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                            onClick={() => {
                                setViewMode('search');
                                setPensionRecords([]); // Clear all records when switching to search mode
                            }}
                        >
                            Search by NA.KA.NO
                        </button>
                    </div>

                    {/* Search Section */}
                    {viewMode === 'search' && (
                        <div className="bg-blue-50 rounded-xl p-6 shadow-inner mb-8">
                            <h3 className="text-xl font-semibold text-blue-800 mb-4">Search Pension Record by NA.KA.NO</h3>
                            <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4">
                                <input
                                    type="text"
                                    className="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    placeholder="Enter NA.KA.NO (e.g., NA.KA.123/2024)"
                                    value={searchNakanaNo}
                                    onChange={handleSearchChange}
                                    disabled={searchLoading}
                                />
                                <button 
                                    type="submit" 
                                    className="px-6 py-2 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    disabled={searchLoading || !searchNakanaNo.trim()}
                                >
                                    {searchLoading ? (
                                        <span className="flex items-center justify-center">
                                            <i className="fas fa-spinner fa-spin mr-2"></i> Searching...
                                        </span>
                                    ) : (
                                        <span className="flex items-center justify-center">
                                            <i className="fas fa-search mr-2"></i> Search
                                        </span>
                                    )}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Refresh Button for All Records */}
                    {viewMode === 'all' && (
                        <div className="flex justify-end mb-6">
                            <button 
                                className="px-6 py-3 bg-gray-600 text-white rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                onClick={fetchAllPensions}
                                disabled={loading}
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center">
                                        <i className="fas fa-spinner fa-spin mr-2"></i> Loading...
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center">
                                        <i className="fas fa-sync-alt mr-2"></i> Refresh Records
                                    </span>
                                )}
                            </button>
                        </div>
                    )}

                    {/* Display Records */}
                    <div className="records-container">
                        {/* All Records View */}
                        {viewMode === 'all' && (
                            <>
                                {pensionRecords.length > 0 ? (
                                    <div className="grid grid-cols-1">
                                        <p className="text-gray-600 mb-4 text-lg">
                                            Showing {pensionRecords.length} pension record(s)
                                        </p>
                                        {pensionRecords.map((record, index) => renderPensionForm(record, index))}
                                    </div>
                                ) : (
                                    !loading && (
                                        <div className="text-center py-10 text-gray-500">
                                            <i className="fas fa-inbox fa-5x mb-4 text-gray-400"></i>
                                            <h5 className="text-2xl font-semibold mb-2">No pension records found</h5>
                                            <p className="text-lg">Try refreshing to load records from the server.</p>
                                        </div>
                                    )
                                )}
                            </>
                        )}

                        {/* Search Results View */}
                        {viewMode === 'search' && (
                            <>
                                {filteredRecord ? (
                                    <div className="grid grid-cols-1">
                                        <p className="text-gray-600 mb-4 text-lg">
                                            Search result for NA.KA.NO: <strong className="text-blue-700">{searchNakanaNo}</strong>
                                        </p>
                                        {renderPensionForm(filteredRecord)}
                                    </div>
                                ) : (
                                    !searchLoading && searchNakanaNo && (
                                        <div className="text-center py-10 text-gray-500">
                                            <i className="fas fa-search fa-5x mb-4 text-gray-400"></i>
                                            <h5 className="text-2xl font-semibold mb-2">No record found</h5>
                                            <p className="text-lg">No pension record found for NA.KA.NO: <strong className="text-blue-700">{searchNakanaNo}</strong></p>
                                        </div>
                                    )
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

export default App;
