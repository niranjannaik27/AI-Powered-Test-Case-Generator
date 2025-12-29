import axios from 'axios';

// Initialize Axios instance with base URL
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Upload a PDF document and generate test cases
 * @param {File} file - The PDF file to upload
 * @returns {Promise} Axios response with success message and count
 */
export const uploadDocument = async (file) => {
  try {
    const formData = new FormData();
    formData.append('document', file);

    const response = await api.post('/generate', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.error ||
      error.response?.data?.details ||
      'Failed to upload document and generate test cases'
    );
  }
};

/**
 * Fetch test cases from the database with optional filters
 * @param {Object} filters - Filter options
 * @param {string} filters.uploadId - Filter by upload ID
 * @param {string} filters.module - Filter by module name
 * @param {string} filters.type - Filter by test type (Positive/Negative)
 * @param {string} filters.priority - Filter by priority (High/Medium/Low)
 * @returns {Promise} Axios response with test cases data
 */
export const fetchTestCases = async (filters = {}) => {
  try {
    // Build query parameters from filters object
    const params = {};

    if (filters.uploadId) {
      params.upload_id = filters.uploadId;
    }

    if (filters.module) {
      params.module = filters.module;
    }

    if (filters.type) {
      params.type = filters.type;
    }

    if (filters.priority) {
      params.priority = filters.priority;
    }

    const response = await api.get('/testcases', { params });
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.error ||
      error.response?.data?.details ||
      'Failed to fetch test cases'
    );
  }
};

/**
 * Fetch upload history
 * @returns {Promise} Axios response with history data
 */
export const fetchHistory = async () => {
  try {
    const response = await api.get('/history');
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.error ||
      error.response?.data?.details ||
      'Failed to fetch history'
    );
  }
};

/**
 * Delete an upload record
 * @param {string} id - The ID of the upload to delete
 * @returns {Promise} Axios response
 */
export const deleteUpload = async (id) => {
  try {
    const response = await api.delete(`/history/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.error ||
      error.response?.data?.details ||
      'Failed to delete upload'
    );
  }
};

/**
 * Export test cases to CSV and trigger download
 * @returns {Promise} Resolves when download is triggered
 */
export const exportCSV = async () => {
  try {
    const response = await api.get('/export-csv', {
      responseType: 'blob', // Important for file downloads
    });

    // Create a blob URL and trigger download
    const blob = new Blob([response.data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;

    // Extract filename from Content-Disposition header or use default
    const contentDisposition = response.headers['content-disposition'];
    let filename = 'test_cases.csv';

    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
      if (filenameMatch) {
        filename = filenameMatch[1];
      }
    }

    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();

    // Cleanup
    link.remove();
    window.URL.revokeObjectURL(url);

    return { success: true, filename };
  } catch (error) {
    throw new Error(
      error.response?.data?.error ||
      error.response?.data?.details ||
      'Failed to export test cases to CSV'
    );
  }
};

