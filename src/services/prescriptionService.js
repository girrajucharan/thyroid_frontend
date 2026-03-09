import axios from '../api/axiosConfig';

const API_URL = '/api/prescriptions';

// Create new prescription
export const createPrescription = async (prescriptionData) => {
    try {
        const response = await axios.post(API_URL, prescriptionData);
        return response.data;
    } catch (error) {
        console.error('Error creating prescription:', error);
        throw error.response?.data || 'Failed to create prescription';
    }
};

// Update prescription
export const updatePrescription = async (id, prescriptionData) => {
    try {
        const response = await axios.put(`${API_URL}/${id}`, prescriptionData);
        return response.data;
    } catch (error) {
        console.error('Error updating prescription:', error);
        throw error.response?.data || 'Failed to update prescription';
    }
};

// Get prescription by ID
export const getPrescriptionById = async (id) => {
    try {
        const response = await axios.get(`${API_URL}/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching prescription:', error);
        throw error.response?.data || 'Failed to fetch prescription';
    }
};

// Get patient prescriptions
export const getPatientPrescriptions = async (patientEmail) => {
    try {
        const response = await axios.get(`${API_URL}/patient/${patientEmail}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching patient prescriptions:', error);
        throw error.response?.data || 'Failed to fetch prescriptions';
    }
};

// Get prescription by appointment ID
export const getPrescriptionByAppointment = async (appointmentId) => {
    try {
        const response = await axios.get(`${API_URL}/appointment/${appointmentId}`);
        return response.data;
    } catch (error) {
        // If 404, it means no prescription exists for this appointment
        if (error.response?.status === 404) {
            return null;
        }
        
        console.error('Error fetching prescription by appointment:', error.response?.data || error.message);
        throw error.response?.data || 'Failed to fetch prescription';
    }
};

// Delete prescription
export const deletePrescription = async (id) => {
    try {
        const response = await axios.delete(`${API_URL}/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting prescription:', error);
        throw error.response?.data || 'Failed to delete prescription';
    }
};

// Complete appointment with consultation
export const completeAppointmentWithConsultation = async (appointmentId, consultationNotes, doctorAdvice) => {
    try {
        const params = new URLSearchParams();
        if (consultationNotes) params.append('consultationNotes', consultationNotes);
        if (doctorAdvice) params.append('doctorAdvice', doctorAdvice);
        
        const response = await axios.put(`/api/appointments/${appointmentId}/complete?${params.toString()}`);
        return response.data;
    } catch (error) {
        console.error('Error completing appointment:', error);
        throw error.response?.data || 'Failed to complete appointment';
    }
};
