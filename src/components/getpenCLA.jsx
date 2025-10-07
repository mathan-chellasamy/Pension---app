import React, { useState, useEffect } from 'react';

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
    const API_BASE_URL = 'http://139.59.25.185';

    // Helper to format Date object to DD.MM.YYYY for display
    const formatDateToDisplay = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return 'N/A';
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            return `${day}.${month}.${year}`;
        } catch (e) {
            return 'N/A';
        }
    };

    // Fetch all pension records
    const fetchAllPensions = async () => {
        setLoading(true);
        setError('');
        setMessage('');

        try {
            const response = await fetch(`${API_BASE_URL}/pensioner/all`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setPensionRecords(Array.isArray(data) ? data : []);
            setMessage(`Successfully fetched ${Array.isArray(data) ? data.length : 0} pension records.`);
        } catch (err) {
            console.error('Error fetching pension records:', err);
            setError(`Failed to fetch pension records: ${err.message}`);
            setPensionRecords([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch pension record by NA.KA.NO
    const fetchPensionByNakanaNo = async () => {
        if (!searchNakanaNo.trim()) {
            setError('Please enter a valid NA.KA.NO');
            return;
        }

        setSearchLoading(true);
        setError('');
        setMessage('');
        setFilteredRecord(null);

        try {
            const response = await fetch(`${API_BASE_URL}/pensioner/nakano/${encodeURIComponent(searchNakanaNo.trim())}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('NA.KA.NO not found in records.');
                }
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setFilteredRecord(data);
            setMessage(`Successfully found pension record for NA.KA.NO: ${searchNakanaNo}`);
        } catch (err) {
            console.error('Error fetching pension record:', err);
            setError(`Failed to fetch pension record: ${err.message}`);
            setFilteredRecord(null);
        } finally {
            setSearchLoading(false);
        }
    };

    // Handle search input change
    const handleSearchChange = (e) => {
        setSearchNakanaNo(e.target.value);
        setError('');
        setMessage('');
    };

    // Handle search form submission
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        fetchPensionByNakanaNo();
    };

    // Handle file download
    const handleFileDownload = (filename, fieldName) => {
        if (!filename) return;
        
        // Construct download URL
        const downloadUrl = `${API_BASE_URL}/files/${filename}`;
        
        // Create a temporary link and trigger download
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = filename;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Render individual pension record card
    const renderPensionCard = (record) => (
        <div key={record.id || record.na_ka_no} className="card mb-4 shadow-sm">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                    {record.employee_name || 'N/A'} - {record.na_ka_no || 'N/A'}
                </h5>
                <small className="text-light">ID: {record.id || 'N/A'}</small>
            </div>
            <div className="card-body">
                {/* Employee Details Section */}
                <div className="row mb-4">
                    <div className="col-12">
                        <h6 className="text-primary border-bottom pb-2">Employee Details</h6>
                    </div>
                    <div className="col-md-6">
                        <div className="row mb-2">
                            <div className="col-5"><strong>NA.KA.NO:</strong></div>
                            <div className="col-7">{record.na_ka_no || 'N/A'}</div>
                        </div>
                        <div className="row mb-2">
                            <div className="col-5"><strong>NI.MU.NO:</strong></div>
                            <div className="col-7">{record.ni_mu_no || 'N/A'}</div>
                        </div>
                        <div className="row mb-2">
                            <div className="col-5"><strong>Municipality:</strong></div>
                            <div className="col-7">{record.municipality || 'N/A'}</div>
                        </div>
                        <div className="row mb-2">
                            <div className="col-5"><strong>Post:</strong></div>
                            <div className="col-7">{record.post || 'N/A'}</div>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="row mb-2">
                            <div className="col-5"><strong>DOB:</strong></div>
                            <div className="col-7">{formatDateToDisplay(record.date_of_birth)}</div>
                        </div>
                        <div className="row mb-2">
                            <div className="col-5"><strong>Last Pay:</strong></div>
                            <div className="col-7">₹{(record.last_pay_drawn || 0).toLocaleString('en-IN')}</div>
                        </div>
                        <div className="row mb-2">
                            <div className="col-5"><strong>Retirement:</strong></div>
                            <div className="col-7">{formatDateToDisplay(record.date_of_retirement)}</div>
                        </div>
                        <div className="row mb-2">
                            <div className="col-5"><strong>Nature:</strong></div>
                            <div className="col-7">{record.nature_of_retirement || 'N/A'}</div>
                        </div>
                    </div>
                </div>

                {/* Address Section */}
                <div className="row mb-4">
                    <div className="col-12">
                        <h6 className="text-primary border-bottom pb-2">Address</h6>
                        <p className="mb-1">{record.address_line1 || 'N/A'}</p>
                        {record.address_line2 && <p className="mb-0">{record.address_line2}</p>}
                    </div>
                </div>

                {/* Service Details Section */}
                <div className="row mb-4">
                    <div className="col-12">
                        <h6 className="text-primary border-bottom pb-2">Service Details</h6>
                    </div>
                    <div className="col-md-6">
                        <div className="row mb-2">
                            <div className="col-6"><strong>Total Service:</strong></div>
                            <div className="col-6">
                                {record.total_service_years || 0}Y {record.total_service_months || 0}M {record.total_service_days || 0}D
                            </div>
                        </div>
                        <div className="row mb-2">
                            <div className="col-6"><strong>Net Service:</strong></div>
                            <div className="col-6">
                                {record.net_service_years || 0}Y {record.net_service_months || 0}M {record.net_service_days || 0}D
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="row mb-2">
                            <div className="col-6"><strong>Half Years:</strong></div>
                            <div className="col-6">{record.no_of_half_years || 0}</div>
                        </div>
                        <div className="row mb-2">
                            <div className="col-6"><strong>Regular Service:</strong></div>
                            <div className="col-6">
                                {record.regular_service_years || 0}Y {record.regular_service_months || 0}M {record.regular_service_days || 0}D
                            </div>
                        </div>
                    </div>
                </div>

                {/* Family Pension Section */}
                {(record.family_pensioner_name || record.enhanced_family_pension_rs || record.ordinary_family_pension_rs) && (
                    <div className="row mb-4">
                        <div className="col-12">
                            <h6 className="text-primary border-bottom pb-2">Family Pension Details</h6>
                        </div>
                        <div className="col-md-6">
                            <div className="row mb-2">
                                <div className="col-6"><strong>Pensioner Name:</strong></div>
                                <div className="col-6">{record.family_pensioner_name || 'N/A'}</div>
                            </div>
                            <div className="row mb-2">
                                <div className="col-6"><strong>DOB:</strong></div>
                                <div className="col-6">{formatDateToDisplay(record.family_dob)}</div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="row mb-2">
                                <div className="col-6"><strong>Enhanced Pension:</strong></div>
                                <div className="col-6">₹{(record.enhanced_family_pension_rs || 0).toLocaleString('en-IN')}</div>
                            </div>
                            <div className="row mb-2">
                                <div className="col-6"><strong>Ordinary Pension:</strong></div>
                                <div className="col-6">₹{(record.ordinary_family_pension_rs || 0).toLocaleString('en-IN')}</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* DCRG Section */}
                <div className="row mb-4">
                    <div className="col-12">
                        <h6 className="text-primary border-bottom pb-2">DCRG Details</h6>
                    </div>
                    <div className="col-md-4">
                        <div className="row mb-2">
                            <div className="col-6"><strong>Gross:</strong></div>
                            <div className="col-6">₹{(record.dcrg_gross || 0).toLocaleString('en-IN')}</div>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="row mb-2">
                            <div className="col-6"><strong>Recovery:</strong></div>
                            <div className="col-6">₹{(record.dcrg_recovery || 0).toLocaleString('en-IN')}</div>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="row mb-2">
                            <div className="col-6"><strong>Net:</strong></div>
                            <div className="col-6">₹{(record.dcrg_net || 0).toLocaleString('en-IN')}</div>
                        </div>
                    </div>
                </div>

                {/* Documents Section */}
                {(record.appointment_doc || record.retirement_doc || record.death_doc) && (
                    <div className="row mb-3">
                        <div className="col-12">
                            <h6 className="text-primary border-bottom pb-2">Documents</h6>
                        </div>
                        <div className="col-12">
                            <div className="d-flex flex-wrap gap-2">
                                {record.appointment_doc && (
                                    <button 
                                        className="btn btn-outline-secondary btn-sm"
                                        onClick={() => handleFileDownload(record.appointment_doc, 'appointment')}
                                    >
                                        <i className="fas fa-download me-1"></i>
                                        Appointment Doc
                                    </button>
                                )}
                                {record.retirement_doc && (
                                    <button 
                                        className="btn btn-outline-secondary btn-sm"
                                        onClick={() => handleFileDownload(record.retirement_doc, 'retirement')}
                                    >
                                        <i className="fas fa-download me-1"></i>
                                        Retirement Doc
                                    </button>
                                )}
                                {record.death_doc && (
                                    <button 
                                        className="btn btn-outline-secondary btn-sm"
                                        onClick={() => handleFileDownload(record.death_doc, 'death')}
                                    >
                                        <i className="fas fa-download me-1"></i>
                                        Death Doc
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Timestamps */}
                <div className="row">
                    <div className="col-12">
                        <small className="text-muted">
                            Created: {formatDateToDisplay(record.created_at)} | 
                            Updated: {formatDateToDisplay(record.updated_at)}
                        </small>
                    </div>
                </div>
            </div>
        </div>
    );

    // Load all records on component mount
    useEffect(() => {
        if (viewMode === 'all') {
            fetchAllPensions();
        }
    }, [viewMode]);

    // Inline CSS (matching your existing style)
    const appStyles = `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        .pension-viewer-container {
            font-family: 'Inter', sans-serif;
            background-color: #f8f9fa;
            min-height: 100vh;
            padding: 2rem 0;
        }
        
        .main-container {
            max-width: 1200px;
            margin: auto;
            background-color: #ffffff;
            font-size: 14px;
            padding: 2rem;
            border-radius: 0.75rem;
            box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.1);
        }
        
        .card {
            border-radius: 0.5rem;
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
            border-radius: 0.375rem;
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
        
        .btn-secondary {
            background-color: #6c757d;
            border-color: #6c757d;
            border-radius: 0.5rem;
            padding: 0.75rem 1.5rem;
            font-size: 1.1rem;
            font-weight: 500;
        }
        
        .btn-secondary:hover {
            background-color: #5a6268;
            border-color: #545b62;
        }
        
        .nav-pills .nav-link {
            border-radius: 0.5rem;
        }
        
        .nav-pills .nav-link.active {
            background-color: #007bff;
        }
        
        @media (max-width: 768px) {
            .main-container {
                padding: 1rem;
            }
            
            .d-flex.gap-2 {
                flex-direction: column;
            }
            
            .d-flex.gap-2 .btn {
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
                crossOrigin="anonymous"
            />
            {/* FontAwesome for icons */}
            <link
                rel="stylesheet"
                href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css"
                crossOrigin="anonymous"
            />
            
            <style>{appStyles}</style>
            
            <div className="pension-viewer-container">
                <div className="main-container">
                    <h2 className="text-center mb-4 text-primary">PENSION RECORDS VIEWER</h2>

                    {/* Display messages */}
                    {loading && <div className="alert alert-info text-center">Loading all pension records...</div>}
                    {searchLoading && <div className="alert alert-info text-center">Searching for pension record...</div>}
                    {message && <div className="alert alert-success text-center">{message}</div>}
                    {error && (
                        <div className="alert alert-danger text-start" style={{ whiteSpace: 'pre-wrap' }}>
                            {error}
                        </div>
                    )}

                    {/* Navigation Tabs */}
                    <ul className="nav nav-pills mb-4 justify-content-center">
                        <li className="nav-item">
                            <button 
                                className={`nav-link ${viewMode === 'all' ? 'active' : ''}`}
                                onClick={() => {
                                    setViewMode('all');
                                    setFilteredRecord(null);
                                    setSearchNakanaNo('');
                                    setError('');
                                    setMessage('');
                                }}
                            >
                                All Records
                            </button>
                        </li>
                        <li className="nav-item">
                            <button 
                                className={`nav-link ${viewMode === 'search' ? 'active' : ''}`}
                                onClick={() => {
                                    setViewMode('search');
                                    setPensionRecords([]);
                                    setError('');
                                    setMessage('');
                                }}
                            >
                                Search by NA.KA.NO
                            </button>
                        </li>
                    </ul>

                    {/* Search Section */}
                    {viewMode === 'search' && (
                        <div className="card mb-4">
                            <div className="card-header">
                                Search Pension Record by NA.KA.NO
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleSearchSubmit}>
                                    <div className="row">
                                        <div className="col-md-8">
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Enter NA.KA.NO (e.g., NA.KA.123/2024)"
                                                value={searchNakanaNo}
                                                onChange={handleSearchChange}
                                                disabled={searchLoading}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <button 
                                                type="submit" 
                                                className="btn btn-primary w-100"
                                                disabled={searchLoading || !searchNakanaNo.trim()}
                                            >
                                                {searchLoading ? 'Searching...' : 'Search'}
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Refresh Button for All Records */}
                    {viewMode === 'all' && (
                        <div className="d-flex justify-content-end mb-3">
                            <button 
                                className="btn btn-secondary"
                                onClick={fetchAllPensions}
                                disabled={loading}
                            >
                                {loading ? 'Loading...' : 'Refresh Records'}
                            </button>
                        </div>
                    )}

                    {/* Display Records */}
                    <div className="records-container">
                        {/* All Records View */}
                        {viewMode === 'all' && (
                            <>
                                {pensionRecords.length > 0 ? (
                                    <div className="row">
                                        <div className="col-12">
                                            <p className="text-muted mb-3">
                                                Showing {pensionRecords.length} pension record(s)
                                            </p>
                                            {pensionRecords.map((record) => renderPensionCard(record))}
                                        </div>
                                    </div>
                                ) : (
                                    !loading && (
                                        <div className="text-center py-5">
                                            <div className="text-muted">
                                                <i className="fas fa-inbox fa-3x mb-3"></i>
                                                <h5>No pension records found</h5>
                                                <p>Try refreshing to load records from the server.</p>
                                            </div>
                                        </div>
                                    )
                                )}
                            </>
                        )}

                        {/* Search Results View */}
                        {viewMode === 'search' && (
                            <>
                                {filteredRecord ? (
                                    <div className="row">
                                        <div className="col-12">
                                            <p className="text-muted mb-3">
                                                Search result for NA.KA.NO: <strong>{searchNakanaNo}</strong>
                                            </p>
                                            {renderPensionCard(filteredRecord)}
                                        </div>
                                    </div>
                                ) : (
                                    !searchLoading && searchNakanaNo && (
                                        <div className="text-center py-5">
                                            <div className="text-muted">
                                                <i className="fas fa-search fa-3x mb-3"></i>
                                                <h5>No record found</h5>
                                                <p>No pension record found for NA.KA.NO: <strong>{searchNakanaNo}</strong></p>
                                            </div>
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

export default PensionViewer;