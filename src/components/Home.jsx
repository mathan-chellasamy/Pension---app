import React from "react";
import "./Home.css"; // Import CSS file

const Home = () => {
  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero">
        <h1>Government Services Portal</h1>
        <p>
          Access pension details, schemes, services, and track your applications in one place.
        </p>
      </section>

      {/* Stats Section */}
      <section className="stats">
        <div className="stat-card blue">
          <h3>Total Beneficiaries</h3>
          <p>12,450</p>
        </div>
        <div className="stat-card green">
          <h3>Active Schemes</h3>
          <p>25</p>
        </div>
        <div className="stat-card orange">
          <h3>Applications Pending</h3>
          <p>1,120</p>
        </div>
        <div className="stat-card red">
          <h3>Grievances Raised</h3>
          <p>340</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
