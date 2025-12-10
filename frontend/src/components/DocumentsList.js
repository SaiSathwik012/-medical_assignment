import React, { useState } from 'react';
import { downloadDocument, deleteDocument } from '../api';
import {
    FaFilePdf,
    FaPrescriptionBottle,
    FaFlask,
    FaNotesMedical,
    FaFileMedical,
    FaCalendarAlt,
    FaWeightHanging,
    FaDownload,
    FaTrashAlt
} from 'react-icons/fa';
import { IoTime } from 'react-icons/io5';

export default function DocumentsList({ documents, onDeleted, setMessage }) {
    const [deletingId, setDeletingId] = useState(null);

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return '0 KB';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const getFileTypeIcon = (filename) => {
        if (!filename) return <FaFilePdf className="icon" />;
        const lower = filename.toLowerCase();
        if (lower.includes("prescription")) return <FaPrescriptionBottle className="icon" />;
        if (lower.includes("test") || lower.includes("lab")) return <FaFlask className="icon" />;
        if (lower.includes("referral")) return <FaNotesMedical className="icon" />;
        if (lower.includes("xray") || lower.includes("scan")) return <FaFileMedical className="icon" />;
        return <FaFilePdf className="icon" />;
    };

    const getFileTypeClass = (filename) => {
        if (!filename) return '';
        const lower = filename.toLowerCase();
        if (lower.includes("prescription")) return "prescription";
        if (lower.includes("test") || lower.includes("lab")) return "test";
        if (lower.includes("referral")) return "referral";
        return "general";
    };

    async function handleDownload(id, filename) {
        try {
            const blob = await downloadDocument(id);

            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');

            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();

            window.URL.revokeObjectURL(url);

            setMessage({ type: 'success', text: 'Download started successfully' });
        } catch (err) {
            setMessage({ type: 'error', text: err.message || 'Failed to download file' });
        }
    }

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to delete this document?")) return;

        setDeletingId(id);

        try {
            const data = await deleteDocument(id);

            if (data && data.success) {
                setMessage({ type: "success", text: "Document deleted successfully" });
                onDeleted();
            } else {
                setMessage({ type: "error", text: data.message || "Delete failed" });
            }
        } catch (err) {
            setMessage({ type: "error", text: err.message || "Delete error" });
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <div className="documents-grid">
            {documents.map(doc => (
                <div key={doc.id} className={`document-card ${getFileTypeClass(doc.filename)}`}>
                    <div className="document-header">
                        <div className="document-icon">{getFileTypeIcon(doc.filename)}</div>

                        <div className="document-info">
                            <h3 className="document-title">{doc.filename}</h3>
                            <div className="document-meta">
                                <span className="meta-item">
                                    <FaCalendarAlt className="meta-icon" />
                                    {formatDate(doc.created_at)}
                                </span>
                                <span className="meta-item">
                                    <FaWeightHanging className="meta-icon" />
                                    {formatFileSize(doc.filesize)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="document-actions">
                        <button onClick={() => handleDownload(doc.id, doc.filename)} className="action-btn download-btn">
                            <FaDownload className="action-icon" /> Download
                        </button>

                        <button
                            className="action-btn delete-btn"
                            disabled={deletingId === doc.id}
                            onClick={() => handleDelete(doc.id)}
                        >
                            {deletingId === doc.id ? (
                                <>
                                    <IoTime className="action-icon" /> Deleting...
                                </>
                            ) : (
                                <>
                                    <FaTrashAlt className="action-icon" /> Delete
                                </>
                            )}
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}