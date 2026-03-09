import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  TextField, 
  Button, 
  Grid, 
  MenuItem, 
  FormControl,
  InputLabel,
  Select,
  Alert,
  CircularProgress,
  Paper,
  IconButton,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import { AttachFile, Delete } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { bookAppointment } from '../../services/appointmentService';
import { fetchDoctorsList } from '../../services/doctorService';

const BookAppointment = () => {
  const [doctors, setDoctors] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [attachments, setAttachments] = useState([]);

  const [formData, setFormData] = useState({
    doctorId: '',
    appointmentDate: null,
    timeSlot: '',
    reason: '',
  });

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const doctorsData = await fetchDoctorsList();
      setDoctors(doctorsData);
    } catch (err) {
      console.error('Error fetching doctors:', err);
      setError('Failed to fetch doctors');
    }
  };

  const generateTimeSlots = (date) => {
    const slots = [];
    for (let hour = 9; hour < 17; hour++) {
      slots.push(`${hour}:00`);
      slots.push(`${hour}:30`);
    }
    setTimeSlots(slots);
  };

  const handleDateChange = (date) => {
    setFormData({ ...formData, appointmentDate: date });
    generateTimeSlots(date);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Validate file size (max 5MB per file)
    const maxSize = 5 * 1024 * 1024;
    const validFiles = files.filter(file => {
      if (file.size > maxSize) {
        setError(`File ${file.name} is too large. Maximum size is 5MB.`);
        return false;
      }
      return true;
    });

    // Validate file types
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf', 
                          'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const validTypedFiles = validFiles.filter(file => {
      if (!allowedTypes.includes(file.type)) {
        setError(`File ${file.name} has invalid type. Only images, PDF, and Word documents are allowed.`);
        return false;
      }
      return true;
    });

    setAttachments([...attachments, ...validTypedFiles]);
  };

  const handleRemoveFile = (indexToRemove) => {
    setAttachments(attachments.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Create FormData for multipart upload
      const formDataToSend = new FormData();
      formDataToSend.append('doctorId', formData.doctorId);
      formDataToSend.append('appointmentDate', formData.appointmentDate ? formData.appointmentDate.toISOString().split('T')[0] : '');
      formDataToSend.append('timeSlot', formData.timeSlot);
      formDataToSend.append('reason', formData.reason);

      // Append all attachments
      attachments.forEach((file, index) => {
        formDataToSend.append('attachments', file);
      });

      console.log('📅 Booking appointment with attachments:', attachments.length);

      // Call the backend API to book appointment
      const response = await bookAppointment(formDataToSend);
      
      console.log('✅ Appointment booked successfully:', response);
      
      if (!response) {
        throw new Error('Failed to book appointment');
      }
      
      setSuccess('Appointment booked successfully!');
      
      // Reset form after successful booking
      setFormData({
        doctorId: '',
        appointmentDate: null,
        timeSlot: '',
        reason: '',
      });
      setTimeSlots([]);
      setAttachments([]);
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccess('');
      }, 5000);
    } catch (err) {
      console.error('❌ Error booking appointment:', err);
      console.error('Error response:', err?.response?.data);
      const errorMessage = err?.response?.data?.message || err?.response?.data || err?.message || 'Failed to book appointment';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 600, mx: 'auto', boxShadow: 3, borderRadius: 2 }}>
      <Typography variant="h5" gutterBottom>
        Book an Appointment
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Select Doctor</InputLabel>
              <Select
                value={formData.doctorId}
                onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                required
              >
                {doctors.map((doctor) => (
                  <MenuItem key={doctor.id} value={doctor.id}>
                    Dr. {doctor.firstName} {doctor.lastName} - {doctor.specialization}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Appointment Date"
                value={formData.appointmentDate}
                onChange={handleDateChange}
                renderInput={(params) => <TextField {...params} fullWidth />}
                minDate={new Date()}
                required
              />
            </LocalizationProvider>
          </Grid>

          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Select Time Slot</InputLabel>
              <Select
                value={formData.timeSlot}
                onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                required
                disabled={timeSlots.length === 0}
              >
                {timeSlots.length > 0 ? (
                  timeSlots.map((slot) => (
                    <MenuItem key={slot} value={slot}>
                      {slot}
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem value="" disabled>
                    No slots available
                  </MenuItem>
                )}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Reason for Visit"
              multiline
              rows={4}
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              required
            />
          </Grid>

          {/* File Attachment Section */}
          <Grid item xs={12}>
            <input
              accept="image/*,.pdf,.doc,.docx"
              style={{ display: 'none' }}
              id="file-upload"
              multiple
              type="file"
              onChange={handleFileChange}
            />
            <label htmlFor="file-upload">
              <Button
                variant="outlined"
                component="span"
                startIcon={<AttachFile />}
                fullWidth
              >
                Attach Files (Optional)
              </Button>
            </label>
            
            {/* Display attached files */}
            {attachments.length > 0 && (
              <Paper elevation={1} sx={{ mt: 2, p: 2 }}>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  Attached Files ({attachments.length})
                </Typography>
                <List dense>
                  {attachments.map((file, index) => (
                    <ListItem
                      key={index}
                      sx={{ 
                        border: '1px solid #e0e0e0', 
                        borderRadius: 1, 
                        mb: 1,
                        backgroundColor: '#f5f5f5'
                      }}
                      secondaryAction={
                        <IconButton 
                          edge="end" 
                          onClick={() => handleRemoveFile(index)}
                          size="small"
                          color="error"
                        >
                          <Delete />
                        </IconButton>
                      }
                    >
                      <ListItemText
                        primary={file.name}
                        secondary={`${(file.size / 1024).toFixed(2)} KB`}
                      />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            )}
          </Grid>

          <Grid item xs={12}>
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Book Appointment'}
            </Button>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default BookAppointment;
