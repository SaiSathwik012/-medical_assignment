import React, { useEffect, useState } from 'react';
import UploadForm from './components/UploadForm';
import DocumentsList from './components/DocumentsList';
import { listDocuments } from './api';
import {
  FaHospitalAlt,
  FaFileUpload,
  FaChartBar,
  FaFolderOpen,
  FaSync,
  FaCheckCircle,
  FaExclamationTriangle
} from 'react-icons/fa';
import './App.css';

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  async function fetchDocuments() {
    try {
      setIsLoading(true);
      const data = await listDocuments();
      if (data && data.documents) {
        setDocuments(data.documents);
      } else {
        setMessage({ type: 'error', text: 'Could not fetch documents.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Fetch error' });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchDocuments();
  }, []);

  // clears message after a short time
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(null), 4500);
    return () => clearTimeout(id);
  }, [message]);

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="hospital-icon">
              <FaHospitalAlt />
            </div>
            <div>
              <h1 className="app-title">MediCare Patient Portal</h1>
              <p className="app-subtitle">Secure Medical Document Management</p>
            </div>
          </div>
          <div className="patient-info">
            <div className="patient-avatar">
              <span>P</span>
            </div>
            <div>
              <p className="patient-name">Patient</p>
              <p className="patient-id">ID: PAT-2024-001</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="content-grid">
          {/* Upload Section */}
          <section className="upload-card">
            <div className="card-header">
              <h2 className="card-title">
                <FaFileUpload className="icon-upload" />
                Upload Medical Document
              </h2>
              <p className="card-subtitle">Upload prescriptions, test results, or referral notes</p>
            </div>
            <div className="card-body">
              <UploadForm onUploadSuccess={fetchDocuments} setMessage={setMessage} />
            </div>
          </section>

          {/* Stats Section */}
          <section className="stats-card">
            <div className="card-header">
              <h2 className="card-title">
                <FaChartBar className="icon-stats" />
                Document Summary
              </h2>
            </div>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-value">{documents.length}</div>
                <div className="stat-label">Total Documents</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">
                  {documents.reduce((acc, doc) => acc + (doc.filesize || 0), 0).toLocaleString()} KB
                </div>
                <div className="stat-label">Total Storage</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">
                  {documents.filter(d => d.filename?.toLowerCase().includes('prescription')).length}
                </div>
                <div className="stat-label">Prescriptions</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">
                  {documents.filter(d => d.filename?.toLowerCase().includes('test')).length}
                </div>
                <div className="stat-label">Test Results</div>
              </div>
            </div>
          </section>

          {/* Documents List Section */}
          <section className="documents-card">
            <div className="card-header">
              <div className="header-row">
                <div>
                  <h2 className="card-title">
                    <FaFolderOpen className="icon-docs" />
                    Your Medical Documents
                  </h2>
                  <p className="card-subtitle">All your uploaded medical records and documents</p>
                </div>
                <button
                  className="refresh-btn"
                  onClick={fetchDocuments}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <FaSync className="refresh-icon spinning" /> Loading...
                    </>
                  ) : (
                    <>
                      <FaSync className="refresh-icon" /> Refresh
                    </>
                  )}
                </button>
              </div>
            </div>
            <div className="card-body">
              {isLoading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading your documents...</p>
                </div>
              ) : documents.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <FaFolderOpen />
                  </div>
                  <h3>No documents yet</h3>
                  <p>Upload your first medical document to get started</p>
                </div>
              ) : (
                <DocumentsList
                  documents={documents}
                  onDeleted={fetchDocuments}
                  setMessage={setMessage}
                />
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Message Toast */}
      {message && (
        <div className={`message-toast ${message.type}`}>
          <div className="toast-content">
            <span className="toast-icon">
              {message.type === 'success' ? (
                <FaCheckCircle />
              ) : (
                <FaExclamationTriangle />
              )}
            </span>
            <span className="toast-text">{message.text}</span>
          </div>
          <button
            className="toast-close"
            onClick={() => setMessage(null)}
          >
            ×
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <p>© 2024 MediCare Health Systems. All rights reserved.</p>
          <div className="footer-links">
            <span>HIPAA Compliant</span>
            <span>•</span>
            <span>Secure SSL Encryption</span>
            <span>•</span>
            <span>24/7 Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}