import axiosInstance from "../api/axiosConfig";

// Register a new patient
export const registerPatient = async (patientData) => {
  try {
    const response = await axiosInstance.post('api/patients/register', patientData);
    return response.data; // On successful registration
  } catch (error) {
    if (error.response) {
      // Structured error response from the server
      const errorData = error.response.data;
      
      // Handle validation errors (400 Bad Request)
      if (error.response.status === 400) {
        // Check if it's a validation error with field details
        if (errorData.errors) {
          const validationErrors = Object.values(errorData.errors).join(', ');
          throw new Error(`Validation Error: ${validationErrors}`);
        } else if (typeof errorData === 'string') {
          throw new Error(errorData);
        } else if (errorData.message) {
          throw new Error(errorData.message);
        } else {
          throw new Error('Please check all required fields and try again');
        }
      }

      // Check if the error message is related to email already existing
      if (errorData === "Email is already registered.") {
        throw new Error("Email is already registered");
      } else {
        throw new Error(errorData.message || 'An unknown error occurred during registration');
      }
    } else if (error.request) {
      // Network error or no response from server
      throw new Error('No response from server. Please check your network connection.');
    } else {
      // Other types of errors (like config errors)
      throw new Error(error.message || 'An error occurred during registration');
    }
  }
};

// Update existing patient details
export const updatePatient = async (email, patientData) => {
  try {
    const response = await axiosInstance.put(`api/patients/update/${email}`, patientData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchPatientDetails = async () => {
  try {
    const response = await axiosInstance.get("/api/patients/mydetails");
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Fetch patient details by email
export const fetchPatientByEmail = async (email) => {
  try {
    const response = await axiosInstance.get(`/patients/email/${email}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching patient by email:", error);

    if (error.response) {
      const errorData = error.response.data;
      throw new Error(errorData.message || 'Error fetching patient details');
    } else if (error.request) {
      throw new Error('No response from server. Please check your network connection.');
    } else {
      throw new Error(error.message || 'An error occurred while fetching patient details');
    }
  }
};

// Fetch all patients
export const fetchAllPatients = async () => {
  try {
    const response = await axiosInstance.get('/api/patients/fetchAllPatients');
    return response.data;
  } catch (error) {
    console.error("Error fetching all patients:", error);

    if (error.response) {
      const errorData = error.response.data;
      throw new Error(errorData.message || 'Error fetching patient list');
    } else if (error.request) {
      throw new Error('No response from server. Please check your network connection.');
    } else {
      throw new Error(error.message || 'An error occurred while fetching all patients');
    }
  }
};

export const deletePatient = async (email) => {
  try {
    const response = await axiosInstance.delete(`api/patients/delete${email}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Fetch comprehensive patient medical history (for doctors)
export const getPatientMedicalHistory = async (email) => {
  try {
    const response = await axiosInstance.get(`/api/patients/medical-history/${email}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching patient medical history:", error);
    
    if (error.response) {
      const errorData = error.response.data;
      throw new Error(errorData.message || 'Error fetching patient medical history');
    } else if (error.request) {
      throw new Error('No response from server. Please check your network connection.');
    } else {
      throw new Error(error.message || 'An error occurred while fetching patient medical history');
    }
  }
};
