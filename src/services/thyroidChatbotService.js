import axiosInstance from "../api/axiosConfig";

export const sendChatMessage = async (message, sessionId = null) => {
  try {
    const response = await axiosInstance.post('/api/thyroid/chat', {
      message,
      sessionId
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to send chat message');
  }
};

export const analyzeThyroidData = async (readings) => {
  try {
    const response = await axiosInstance.post('/api/thyroid/analyze', {
      readings
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to analyze thyroid data');
  }
};

export const analyzeThyroidFile = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axiosInstance.post('/api/thyroid/analyze-file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data || 'Failed to analyze file');
  }
};
