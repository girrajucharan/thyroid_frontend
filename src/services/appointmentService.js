import axiosInstance from "../api/axiosConfig";

// Book a new appointment (with optional file attachments)
export const bookAppointment = async (appointmentData) => {
  try {
    // Check if appointmentData is FormData (for file uploads)
    const isFormData = appointmentData instanceof FormData;
    
    const config = isFormData ? {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    } : {};

    const response = await axiosInstance.post("/api/appointments/book", appointmentData, config);
    return response.data;
  } catch (error) {
    console.error("Error booking appointment:", error);
    throw error;
  }
};

// Get all appointments for the logged-in patient
export const getMyAppointments = async () => {
  try {
    const response = await axiosInstance.get("/api/appointments/my-appointments");
    return response.data;
  } catch (error) {
    console.error("Error fetching appointments:", error);
    throw error;
  }
};

// Get all appointments (for admin)
export const getAllAppointments = async () => {
  try {
    const response = await axiosInstance.get("/api/appointments/all");
    return response.data;
  } catch (error) {
    console.error("Error fetching all appointments:", error);
    throw error;
  }
};

// Cancel an appointment
export const cancelAppointment = async (appointmentId) => {
  try {
    const response = await axiosInstance.put(`/api/appointments/${appointmentId}/cancel`);
    return response.data;
  } catch (error) {
    console.error("Error cancelling appointment:", error);
    throw error;
  }
};

// Get doctor's appointments (for logged-in doctor)
export const getDoctorAppointments = async () => {
  try {
    const response = await axiosInstance.get("/api/appointments/doctor/my-appointments");
    return response.data;
  } catch (error) {
    console.error("Error fetching doctor appointments:", error);
    throw error;
  }
};

// Download appointment attachment
export const downloadAttachment = async (appointmentId, filename) => {
  try {
    const response = await axiosInstance.get(
      `/api/appointments/${appointmentId}/attachments/${filename}`,
      { responseType: 'blob' }
    );
    
    // Create a download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    return response.data;
  } catch (error) {
    console.error("Error downloading attachment:", error);
    throw error;
  }
};
