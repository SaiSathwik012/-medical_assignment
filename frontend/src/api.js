const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:4000/api';

/* -------- UPLOAD FILE -------- */
export async function uploadFile(file) {
    const form = new FormData();
    form.append('file', file);

    const resp = await fetch(`${API_BASE}/documents/upload`, {
        method: 'POST',
        body: form
    });

    return resp.json();
}

/* -------- LIST DOCUMENTS -------- */
export async function listDocuments() {
    const resp = await fetch(`${API_BASE}/documents`);
    return resp.json();
}

/* -------- DOWNLOAD DOCUMENT -------- */
export async function downloadDocument(id) {
    const resp = await fetch(`${API_BASE}/documents/${id}`);

    if (!resp.ok) {
        throw new Error("Failed to download file");
    }

    return resp.blob();
}

/* -------- DELETE DOCUMENT -------- */
export async function deleteDocument(id) {
    const resp = await fetch(`${API_BASE}/documents/${id}`, {
        method: 'DELETE'
    });

    return resp.json();
}
