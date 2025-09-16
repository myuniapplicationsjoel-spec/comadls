import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import TestsManagement from './components/TestsManagement';
import CliniciansManagement from './components/CliniciansManagement';
import NewReferral from './components/NewReferral';
import CommissionCalculator from './components/CommissionCalculator';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/tests" replace />} />
          <Route path="/tests" element={<TestsManagement />} />
          <Route path="/clinicians" element={<CliniciansManagement />} />
          <Route path="/referral" element={<NewReferral />} />
          <Route path="/commission" element={<CommissionCalculator />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;