import React, { useState, useRef } from 'react';
import { uploadFile } from '../api';
import { FaUpload, FaFilePdf } from 'react-icons/fa';

export default function UploadForm({ onUploadSuccess, setMessage }) {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    function handleFileChange(e) {
        const selectedFile = e.target.files[0];
        if (selectedFile && selectedFile.type !== 'application/pdf') {
            setMessage({ type: 'error', text: 'Please select a PDF file only' });
            return;
        }
        setFile(selectedFile);
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (!file) {
            setMessage({ type: 'error', text: 'Please select a file to upload' });
            return;
        }

        setUploading(true);

        try {
            const data = await uploadFile(file); // ✔ FIXED

            if (data && data.success) {
                setMessage({ type: 'success', text: 'Document uploaded successfully!' });

                setFile(null);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }

                onUploadSuccess();
            } else {
                setMessage({ type: 'error', text: data.message || 'Upload failed.' });
            }
        } catch (err) {
            setMessage({ type: 'error', text: err.message || 'Upload error' });
        } finally {
            setUploading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="upload-form">
            <div className="upload-area" onClick={() => fileInputRef.current?.click()}>
                <div className="upload-icon"><FaUpload /></div>

                <div className="upload-text">
                    <h3>{file ? file.name : 'Click to select PDF file'}</h3>
                    <p>Drag & drop or click to browse (PDF only, max 10MB)</p>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleFileChange}
                    className="file-input"
                    disabled={uploading}
                />
            </div>

            {file && (
                <div className="file-preview">
                    <div className="preview-icon"><FaFilePdf /></div>
                    <div className="preview-info">
                        <div className="preview-name">{file.name}</div>
                        <div className="preview-size">
                            {(file.size / 1024).toFixed(1)} KB • PDF Document
                        </div>
                    </div>
                </div>
            )}

            <button type="submit" className="upload-button" disabled={!file || uploading}>
                {uploading ? (
                    <>
                        <span className="uploading-spinner"></span> Uploading...
                    </>
                ) : (
                    "Upload Document"
                )}
            </button>
        </form>
    );
}
