import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Divider,
  Card,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
} from '@mui/material';
import { AttachFile, Download, Visibility, Cancel } from '@mui/icons-material';
import { getMyAppointments, cancelAppointment, downloadAttachment } from '../../services/appointmentService';
import { getPrescriptionByAppointment } from '../../services/prescriptionService';
import axiosInstance from '../../api/axiosConfig';

const ViewAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [prescription, setPrescription] = useState(null);
  const [loadingPrescription, setLoadingPrescription] = useState(false);
  
  // File preview state
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    fetchMyAppointments();
  }, []);

  const fetchMyAppointments = async () => {
    try {
      setLoading(true);
      console.log('📞 Fetching appointments...');
      const data = await getMyAppointments();
      console.log('✅ Appointments received:', data);
      console.log('📊 Number of appointments:', data.length);
      setAppointments(data);
      setError('');
    } catch (err) {
      console.error('❌ Error fetching appointments:', err);
      console.error('Error details:', err.response?.data);
      setError('Failed to load appointments: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (appointment) => {
    setSelectedAppointment(appointment);
    setShowModal(true);
    setTabValue(0);
    setPrescription(null);
    
    // Load prescription if appointment is completed
    if (appointment.status?.toLowerCase() === 'completed') {
      try {
        setLoadingPrescription(true);
        const prescriptionData = await getPrescriptionByAppointment(appointment.id);
        setPrescription(prescriptionData);
      } catch (err) {
        console.log('No prescription found for this appointment');
      } finally {
        setLoadingPrescription(false);
      }
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    try {
      await cancelAppointment(appointmentId);
      setSuccess('Appointment cancelled successfully');
      setShowModal(false);
      fetchMyAppointments(); // Refresh the list
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to cancel appointment');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDownloadAttachment = async (filename) => {
    if (!selectedAppointment) return;
    try {
      await downloadAttachment(selectedAppointment.id, filename);
    } catch (err) {
      console.error('Error downloading attachment:', err);
      setError('Failed to download attachment');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handlePreviewFile = async (filename) => {
    if (!selectedAppointment) return;
    try {
      const response = await axiosInstance.get(
        `/api/appointments/${selectedAppointment.id}/attachments/${filename}`,
        { responseType: 'blob' }
      );
      
      const blob = response.data;
      const url = URL.createObjectURL(blob);
      
      setPreviewFile(filename);
      setPreviewUrl(url);
      setPreviewOpen(true);
    } catch (err) {
      console.error('Error previewing file:', err);
      setError('Failed to preview file. You can try downloading it instead.');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleClosePreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewOpen(false);
    setPreviewFile(null);
    setPreviewUrl(null);
  };

  const getFileExtension = (filename) => {
    return filename.split('.').pop().toLowerCase();
  };

  const isImageFile = (filename) => {
    const ext = getFileExtension(filename);
    return ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext);
  };

  const isPdfFile = (filename) => {
    return getFileExtension(filename) === 'pdf';
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'scheduled':
      case 'confirmed':
        return 'primary';
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        My Appointments
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      {appointments.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          You don't have any appointments yet. Book your first appointment!
        </Alert>
      ) : (
        <TableContainer component={Paper} sx={{ mt: 2 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                <TableCell><strong>Date</strong></TableCell>
                <TableCell><strong>Time</strong></TableCell>
                <TableCell><strong>Doctor</strong></TableCell>
                <TableCell><strong>Reason</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {appointments.map((appointment) => (
                <TableRow key={appointment.id}>
                  <TableCell>{appointment.appointmentDate || appointment.date}</TableCell>
                  <TableCell>{appointment.timeSlot || appointment.time}</TableCell>
                  <TableCell>
                    {appointment.doctorName || 
                     (appointment.doctor ? `Dr. ${appointment.doctor.firstName} ${appointment.doctor.lastName}` : 'N/A')}
                  </TableCell>
                  <TableCell>{appointment.reason || appointment.message}</TableCell>
                  <TableCell>
                    <Chip
                      label={appointment.status || 'Scheduled'}
                      color={getStatusColor(appointment.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handleViewDetails(appointment)}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Appointment Details Modal */}
      <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ backgroundColor: '#2196F3', color: 'white' }}>
          Appointment Details
        </DialogTitle>
        <DialogContent>
          {selectedAppointment && (
            <Box sx={{ pt: 2 }}>
              {/* Basic Information */}
              <Card sx={{ mb: 2, p: 2, backgroundColor: '#f5f5f5' }}>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2">
                      <strong>Date:</strong> {selectedAppointment.appointmentDate || selectedAppointment.date}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2">
                      <strong>Time:</strong> {selectedAppointment.timeSlot || selectedAppointment.time}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2">
                      <strong>Doctor:</strong> {
                        selectedAppointment.doctorName || 
                        (selectedAppointment.doctor ? `Dr. ${selectedAppointment.doctor.firstName} ${selectedAppointment.doctor.lastName}` : 'N/A')
                      }
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2">
                      <strong>Reason:</strong> {selectedAppointment.reason || selectedAppointment.message}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2">
                      <strong>Status:</strong>{' '}
                      <Chip
                        label={selectedAppointment.status || 'Scheduled'}
                        color={getStatusColor(selectedAppointment.status)}
                        size="small"
                      />
                    </Typography>
                  </Grid>
                </Grid>
              </Card>

              {/* Attached Documents */}
              {selectedAppointment.attachments && selectedAppointment.attachments.length > 0 && (
                <Card sx={{ mb: 2, p: 2, backgroundColor: '#f5f5f5' }}>
                  <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                    Attached Documents
                  </Typography>
                  <List>
                    {selectedAppointment.attachments.map((filePath, index) => {
                      const filename = filePath.split('/').pop();
                      return (
                        <ListItem
                          key={index}
                          sx={{ border: '1px solid #e0e0e0', borderRadius: 1, mb: 1, backgroundColor: '#fff' }}
                          secondaryAction={
                            <Box>
                              <IconButton
                                onClick={() => handlePreviewFile(filename)}
                                color="primary"
                                title="View file"
                              >
                                <Visibility />
                              </IconButton>
                              <IconButton
                                edge="end"
                                onClick={() => handleDownloadAttachment(filename)}
                                color="primary"
                                title="Download file"
                              >
                                <Download />
                              </IconButton>
                            </Box>
                          }
                        >
                          <ListItemIcon>
                            <AttachFile color="action" />
                          </ListItemIcon>
                          <ListItemText
                            primary={filename}
                            secondary="Download your attached document"
                          />
                        </ListItem>
                      );
                    })}
                  </List>
                </Card>
              )}

              {/* Show prescription and consultation for completed appointments */}
              {selectedAppointment.status?.toLowerCase() === 'completed' && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} sx={{ mb: 2 }}>
                    <Tab label="Prescription" />
                    <Tab label="Consultation Notes" />
                  </Tabs>

                  {/* Tab 0: Prescription */}
                  {tabValue === 0 && (
                    <Box sx={{ minHeight: 200, maxHeight: 400, overflowY: 'auto' }}>
                      {loadingPrescription ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                          <CircularProgress />
                        </Box>
                      ) : !prescription ? (
                        <Alert severity="info">No prescription available for this appointment.</Alert>
                      ) : (
                        <Box>
                          {prescription.diagnosis && (
                            <Card sx={{ mb: 2, p: 2, backgroundColor: '#fff3e0' }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                                Diagnosis
                              </Typography>
                              <Typography variant="body2">{prescription.diagnosis}</Typography>
                            </Card>
                          )}

                          {prescription.medicines && prescription.medicines.length > 0 && (
                            <Box sx={{ mb: 2 }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                                Medicines
                              </Typography>
                              {prescription.medicines.map((medicine, index) => (
                                <Card key={index} sx={{ mb: 1, p: 2, backgroundColor: '#e3f2fd' }}>
                                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {index + 1}. {medicine.name}
                                  </Typography>
                                  <Grid container spacing={1} sx={{ mt: 1 }}>
                                    {medicine.dosage && (
                                      <Grid item xs={6}>
                                        <Typography variant="caption">
                                          <strong>Dosage:</strong> {medicine.dosage}
                                        </Typography>
                                      </Grid>
                                    )}
                                    {medicine.frequency && (
                                      <Grid item xs={6}>
                                        <Typography variant="caption">
                                          <strong>Frequency:</strong> {medicine.frequency}
                                        </Typography>
                                      </Grid>
                                    )}
                                    {medicine.duration && (
                                      <Grid item xs={6}>
                                        <Typography variant="caption">
                                          <strong>Duration:</strong> {medicine.duration}
                                        </Typography>
                                      </Grid>
                                    )}
                                    {medicine.instructions && (
                                      <Grid item xs={12}>
                                        <Typography variant="caption">
                                          <strong>Instructions:</strong> {medicine.instructions}
                                        </Typography>
                                      </Grid>
                                    )}
                                  </Grid>
                                </Card>
                              ))}
                            </Box>
                          )}

                          {prescription.advice && (
                            <Card sx={{ p: 2, backgroundColor: '#e8f5e9' }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                                General Advice
                              </Typography>
                              <Typography variant="body2">{prescription.advice}</Typography>
                            </Card>
                          )}
                        </Box>
                      )}
                    </Box>
                  )}

                  {/* Tab 1: Consultation Notes */}
                  {tabValue === 1 && (
                    <Box sx={{ minHeight: 200 }}>
                      {(!selectedAppointment.consultationNotes && !selectedAppointment.doctorAdvice) ? (
                        <Alert severity="info">No consultation notes available for this appointment.</Alert>
                      ) : (
                        <Box>
                          {selectedAppointment.consultationNotes && (
                            <Card sx={{ mb: 2, p: 2, backgroundColor: '#fff3e0' }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                                Consultation Notes
                              </Typography>
                              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                                {selectedAppointment.consultationNotes}
                              </Typography>
                            </Card>
                          )}

                          {selectedAppointment.doctorAdvice && (
                            <Card sx={{ p: 2, backgroundColor: '#e8f5e9' }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                                Doctor's Advice
                              </Typography>
                              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                                {selectedAppointment.doctorAdvice}
                              </Typography>
                            </Card>
                          )}
                        </Box>
                      )}
                    </Box>
                  )}
                </>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          {selectedAppointment && 
           (selectedAppointment.status?.toLowerCase() === 'scheduled' || 
            selectedAppointment.status?.toLowerCase() === 'confirmed' || 
            !selectedAppointment.status) && (
            <Button
              onClick={() => handleCancelAppointment(selectedAppointment.id)}
              color="error"
              variant="contained"
            >
              Cancel Appointment
            </Button>
          )}
          <Button onClick={() => setShowModal(false)} variant="outlined">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* File Preview Dialog */}
      <Dialog
        open={previewOpen}
        onClose={handleClosePreview}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">File Preview: {previewFile}</Typography>
            <Box>
              <Button
                startIcon={<Download />}
                onClick={() => previewFile && handleDownloadAttachment(previewFile)}
                sx={{ mr: 1 }}
              >
                Download
              </Button>
              <IconButton onClick={handleClosePreview}>
                <Cancel />
              </IconButton>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent>
          {previewUrl && previewFile && (
            <Box sx={{ textAlign: 'center', minHeight: '500px' }}>
              {isImageFile(previewFile) ? (
                <img
                  src={previewUrl}
                  alt={previewFile}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '70vh',
                    objectFit: 'contain'
                  }}
                />
              ) : isPdfFile(previewFile) ? (
                <iframe
                  src={previewUrl}
                  title={previewFile}
                  style={{
                    width: '100%',
                    height: '70vh',
                    border: 'none'
                  }}
                />
              ) : (
                <Box sx={{ p: 4 }}>
                  <Alert severity="info">
                    This file type cannot be previewed. Please download the file to view it.
                  </Alert>
                  <Button
                    variant="contained"
                    startIcon={<Download />}
                    onClick={() => handleDownloadAttachment(previewFile)}
                    sx={{ mt: 2 }}
                  >
                    Download {previewFile}
                  </Button>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default ViewAppointments;
