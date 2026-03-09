import axiosInstance from "../api/axiosConfig";

// Upload a medical report (Doctor)
export const uploadReport = async (formData) => {
  try {
    const response = await axiosInstance.post("/api/reports/upload", formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error uploading report:", error);
    throw error;
  }
};

// Get patient's reports
export const getMyReports = async () => {
  try {
    const response = await axiosInstance.get("/api/reports/my-reports");
    return response.data;
  } catch (error) {
    console.error("Error fetching reports:", error);
    throw error;
  }
};

// Get reports for a specific patient (for doctors)
export const getPatientReports = async (patientEmail) => {
  try {
    const response = await axiosInstance.get(`/api/reports/patient/${patientEmail}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching patient reports:", error);
    throw error;
  }
};

// Get doctor's uploaded reports
export const getDoctorUploadedReports = async () => {
  try {
    const response = await axiosInstance.get("/api/reports/doctor/uploaded");
    return response.data;
  } catch (error) {
    console.error("Error fetching doctor reports:", error);
    throw error;
  }
};

// Get specific report details
export const getReportById = async (reportId) => {
  try {
    const response = await axiosInstance.get(`/api/reports/${reportId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching report:", error);
    throw error;
  }
};

// Download report file
export const downloadReport = async (reportId, fileName) => {
  try {
    const response = await axiosInstance.get(`/api/reports/download/${reportId}`, {
      responseType: 'blob',
    });
    
    // Create a download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error("Error downloading report:", error);
    throw error;
  }
};

// Delete report (Doctor)
export const deleteReport = async (reportId) => {
  try {
    const response = await axiosInstance.delete(`/api/reports/${reportId}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting report:", error);
    throw error;
  }
};
