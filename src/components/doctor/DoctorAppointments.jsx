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
  TextField,
  InputAdornment,
  Card,
  CardContent,
  Grid,
  Tabs,
  Tab,
  IconButton,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import {
  CalendarMonth,
  AccessTime,
  Person,
  Search,
  Description,
  Download,
  Add,
  Delete,
  CheckCircle,
  Cancel,
  AttachFile,
  Visibility,
  Edit,
} from '@mui/icons-material';
import { getDoctorAppointments, downloadAttachment } from '../../services/appointmentService';
import { getPatientReports, downloadReport } from '../../services/reportService';
import { createPrescription, getPrescriptionByAppointment, updatePrescription } from '../../services/prescriptionService';
import { completeAppointmentWithConsultation } from '../../services/prescriptionService';
import { getPatientMedicalHistory } from '../../services/patientService';
import axiosInstance from '../../api/axiosConfig';

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [tabValue, setTabValue] = useState(0);
  
  // Patient reports state
  const [patientReports, setPatientReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  
  // Patient medical history state
  const [patientHistory, setPatientHistory] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  
  // Prescription state
  const [prescription, setPrescription] = useState({
    medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
    diagnosis: '',
    advice: ''
  });
  const [existingPrescription, setExistingPrescription] = useState(null);
  const [isEditingPrescription, setIsEditingPrescription] = useState(false);
  
  // Consultation state
  const [consultationNotes, setConsultationNotes] = useState('');
  const [doctorAdvice, setDoctorAdvice] = useState('');
  const [isEditingConsultation, setIsEditingConsultation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // File preview state
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredAppointments(appointments);
    } else {
      const filtered = appointments.filter(
        (apt) =>
          apt.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          apt.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          apt.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          apt.appointmentDate?.includes(searchTerm)
      );
      setFilteredAppointments(filtered);
    }
  }, [searchTerm, appointments]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      console.log('📞 Fetching doctor appointments...');
      const data = await getDoctorAppointments();
      console.log('✅ Doctor appointments received:', data);
      setAppointments(data);
      setFilteredAppointments(data);
      setError('');
    } catch (err) {
      console.error('❌ Error fetching doctor appointments:', err);
      setError('Failed to load appointments: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (appointment) => {
    setSelectedAppointment(appointment);
    setShowModal(true);
    setTabValue(0);
    
    // Reset states
    setPatientReports([]);
    setPatientHistory(null);
    setExistingPrescription(null);
    setIsEditingPrescription(false);
    setIsEditingConsultation(false);
    setPrescription({
      medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
      diagnosis: '',
      advice: ''
    });
    setConsultationNotes('');
    setDoctorAdvice('');
    
    // Load patient data
    if (appointment.patientEmail) {
      // Load patient reports
      try {
        setLoadingReports(true);
        const reports = await getPatientReports(appointment.patientEmail);
        setPatientReports(reports);
      } catch (err) {
        console.error('Error loading patient reports:', err);
      } finally {
        setLoadingReports(false);
      }
      
      // Load patient medical history
      try {
        setLoadingHistory(true);
        const history = await getPatientMedicalHistory(appointment.patientEmail);
        setPatientHistory(history);
      } catch (err) {
        console.error('Error loading patient medical history:', err);
      } finally {
        setLoadingHistory(false);
      }
      
      // Load existing prescription if any
      try {
        const existingPres = await getPrescriptionByAppointment(appointment.id);
        
        if (existingPres && (existingPres.id || existingPres.prescriptionId)) {
          setExistingPrescription(existingPres);
          
          // Load medicines, ensuring at least one empty medicine row
          const medicines = existingPres.medicines && existingPres.medicines.length > 0 
            ? existingPres.medicines 
            : [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }];
          
          setPrescription({
            medicines: medicines,
            diagnosis: existingPres.diagnosis || '',
            advice: existingPres.advice || ''
          });
          setConsultationNotes(existingPres.consultationNotes || '');
          setDoctorAdvice(existingPres.advice || '');
          setIsEditingPrescription(false); // Start in view mode
          setIsEditingConsultation(false);
        } else {
          // No existing prescription, start in edit mode
          setIsEditingPrescription(true);
          setIsEditingConsultation(true);
        }
      } catch (err) {
        console.error('Error loading prescription:', err);
        // Start in edit mode if no prescription found
        setIsEditingPrescription(true);
        setIsEditingConsultation(true);
      }
    }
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
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const handleAddMedicine = () => {
    setPrescription({
      ...prescription,
      medicines: [...prescription.medicines, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }]
    });
  };

  const handleRemoveMedicine = (index) => {
    const newMedicines = prescription.medicines.filter((_, i) => i !== index);
    setPrescription({ ...prescription, medicines: newMedicines });
  };

  const handleMedicineChange = (index, field, value) => {
    const newMedicines = [...prescription.medicines];
    newMedicines[index][field] = value;
    setPrescription({ ...prescription, medicines: newMedicines });
  };

  const handleDownloadReport = async (reportId, fileName) => {
    try {
      await downloadReport(reportId, fileName);
    } catch (err) {
      console.error('Error downloading report:', err);
      alert('Failed to download report');
    }
  };

  const handleDownloadAttachment = async (filename) => {
    if (!selectedAppointment) return;
    try {
      await downloadAttachment(selectedAppointment.id, filename);
    } catch (err) {
      console.error('Error downloading attachment:', err);
      alert('Failed to download attachment');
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
      alert('Failed to preview file. You can try downloading it instead.');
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

  const handleSavePrescription = async () => {
    if (!selectedAppointment) return;
    
    try {
      setSubmitting(true);
      const prescriptionData = {
        appointmentId: selectedAppointment.id,
        patientEmail: selectedAppointment.patientEmail,
        patientName: selectedAppointment.patientName,
        medicines: prescription.medicines.filter(m => m.name.trim() !== ''),
        diagnosis: prescription.diagnosis,
        consultationNotes: consultationNotes,
        advice: prescription.advice,
        followUpDate: ''
      };
      
      if (existingPrescription && existingPrescription.id) {
        // Update existing prescription
        const updatedPres = await updatePrescription(existingPrescription.id, prescriptionData);
        setExistingPrescription(updatedPres);
        
        // Update local state with saved data
        setPrescription({
          medicines: updatedPres.medicines || prescription.medicines,
          diagnosis: updatedPres.diagnosis || prescription.diagnosis,
          advice: updatedPres.advice || prescription.advice
        });
        setConsultationNotes(updatedPres.consultationNotes || consultationNotes);
        
        alert('Prescription updated successfully!');
      } else {
        // Create new prescription
        const newPres = await createPrescription(prescriptionData);
        setExistingPrescription(newPres);
        
        // Update local state with saved data
        setPrescription({
          medicines: newPres.medicines || prescription.medicines,
          diagnosis: newPres.diagnosis || prescription.diagnosis,
          advice: newPres.advice || prescription.advice
        });
        setConsultationNotes(newPres.consultationNotes || consultationNotes);
        
        alert('Prescription saved successfully!');
      }
      
      setIsEditingPrescription(false); // Switch to view mode
      setIsEditingConsultation(false); // Switch consultation to view mode too
    } catch (err) {
      console.error('Error saving prescription:', err);
      alert('Failed to save prescription: ' + (err.message || err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteAppointment = async () => {
    if (!selectedAppointment) return;
    
    if (!consultationNotes.trim() && !doctorAdvice.trim()) {
      alert('Please add consultation notes or advice before completing the appointment');
      return;
    }
    
    try {
      setSubmitting(true);
      
      // Save prescription if there are medicines
      if (prescription.medicines.some(m => m.name.trim() !== '')) {
        const prescriptionData = {
          appointmentId: selectedAppointment.id,
          patientEmail: selectedAppointment.patientEmail,
          patientName: selectedAppointment.patientName,
          medicines: prescription.medicines.filter(m => m.name.trim() !== ''),
          diagnosis: prescription.diagnosis,
          consultationNotes: consultationNotes,
          advice: prescription.advice || doctorAdvice,
          followUpDate: ''
        };
        
        await createPrescription(prescriptionData);
      }
      
      // Complete appointment
      await completeAppointmentWithConsultation(
        selectedAppointment.id,
        consultationNotes,
        doctorAdvice
      );
      
      alert('Appointment completed successfully!');
      setShowModal(false);
      fetchAppointments(); // Refresh appointments list
    } catch (err) {
      console.error('Error completing appointment:', err);
      alert('Failed to complete appointment: ' + (err.message || err));
    } finally {
      setSubmitting(false);
    }
  };

  // Statistics
  const stats = {
    total: appointments.length,
    scheduled: appointments.filter((a) => a.status?.toLowerCase() === 'scheduled' || a.status?.toLowerCase() === 'confirmed').length,
    completed: appointments.filter((a) => a.status?.toLowerCase() === 'completed').length,
    pending: appointments.filter((a) => a.status?.toLowerCase() === 'pending').length,
  };

  if (loading) {
    return (
      <Box sx={{ p: 3, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
        My Appointments
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {stats.total}
              </Typography>
              <Typography variant="body2">Total Appointments</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {stats.scheduled}
              </Typography>
              <Typography variant="body2">Scheduled</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #4CAF50 0%, #388E3C 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {stats.completed}
              </Typography>
              <Typography variant="body2">Completed</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #FF9800 0%, #F57C00 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {stats.pending}
              </Typography>
              <Typography variant="body2">Pending</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Search Bar */}
      <TextField
        fullWidth
        placeholder="Search by patient name, date, reason, or status..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search />
            </InputAdornment>
          ),
        }}
      />

      {filteredAppointments.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          {searchTerm ? 'No appointments match your search.' : 'You don\'t have any appointments yet.'}
        </Alert>
      ) : (
        <TableContainer component={Paper} sx={{ mt: 2, boxShadow: 3 }}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
              <TableRow>
                <TableCell><strong>Date</strong></TableCell>
                <TableCell><strong>Time</strong></TableCell>
                <TableCell><strong>Patient Name</strong></TableCell>
                <TableCell><strong>Reason</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredAppointments.map((appointment) => (
                <TableRow key={appointment.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CalendarMonth fontSize="small" color="primary" />
                      {appointment.appointmentDate || 'N/A'}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AccessTime fontSize="small" color="action" />
                      {appointment.timeSlot || 'N/A'}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Person fontSize="small" color="action" />
                      {appointment.patientName || 
                       (appointment.patient ? `${appointment.patient.firstName} ${appointment.patient.lastName}` : 'N/A')}
                    </Box>
                  </TableCell>
                  <TableCell>{appointment.reason || 'Regular checkup'}</TableCell>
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
                      View Details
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
        <DialogTitle sx={{ backgroundColor: '#2980B9', color: 'white' }}>
          Appointment Management - {selectedAppointment?.patientName}
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {selectedAppointment && (
            <Box sx={{ pt: 2 }}>
              {/* Basic Info */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarMonth color="primary" />
                    <Typography variant="body2">
                      <strong>Date:</strong> {selectedAppointment.appointmentDate || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AccessTime color="action" />
                    <Typography variant="body2">
                      <strong>Time:</strong> {selectedAppointment.timeSlot || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2">
                    <strong>Reason:</strong> {selectedAppointment.reason || 'Regular checkup'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Chip
                    label={selectedAppointment.status || 'Scheduled'}
                    color={getStatusColor(selectedAppointment.status)}
                    size="small"
                  />
                </Grid>
              </Grid>

              <Divider sx={{ mb: 2 }} />

              {/* Tabs for Patient Reports, Prescription, Consultation, Medical History */}
              <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} sx={{ mb: 2 }}>
                <Tab label="Medical History" />
                <Tab label="Patient Reports" />
                <Tab label="Prescription" />
                <Tab label="Consultation Notes" />
              </Tabs>

              {/* Tab 0: Medical History */}
              {tabValue === 0 && (
                <Box sx={{ minHeight: 300, maxHeight: 400, overflowY: 'auto' }}>
                  {loadingHistory ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                      <CircularProgress />
                    </Box>
                  ) : !patientHistory ? (
                    <Alert severity="info">No medical history available for this patient.</Alert>
                  ) : (
                    <Box>
                      {/* Patient Details */}
                      <Card sx={{ mb: 2, p: 2, backgroundColor: '#f0f7ff' }}>
                        <Typography variant="h6" gutterBottom>Patient Information</Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={6}>
                            <Typography variant="body2"><strong>Name:</strong> {patientHistory.firstName} {patientHistory.lastName}</Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2"><strong>Email:</strong> {patientHistory.email}</Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2"><strong>Phone:</strong> {patientHistory.phoneNumber}</Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2"><strong>Gender:</strong> {patientHistory.gender}</Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2"><strong>DOB:</strong> {patientHistory.dateOfBirth}</Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2"><strong>City:</strong> {patientHistory.city}, {patientHistory.state}</Typography>
                          </Grid>
                        </Grid>
                      </Card>

                      {/* Statistics */}
                      <Grid container spacing={2} sx={{ mb: 2 }}>
                        <Grid item xs={3}>
                          <Card sx={{ p: 1, textAlign: 'center', backgroundColor: '#e3f2fd' }}>
                            <Typography variant="h6">{patientHistory.totalAppointments}</Typography>
                            <Typography variant="caption">Total Visits</Typography>
                          </Card>
                        </Grid>
                        <Grid item xs={3}>
                          <Card sx={{ p: 1, textAlign: 'center', backgroundColor: '#e8f5e9' }}>
                            <Typography variant="h6">{patientHistory.completedAppointments}</Typography>
                            <Typography variant="caption">Completed</Typography>
                          </Card>
                        </Grid>
                        <Grid item xs={3}>
                          <Card sx={{ p: 1, textAlign: 'center', backgroundColor: '#fff3e0' }}>
                            <Typography variant="h6">{patientHistory.scheduledAppointments}</Typography>
                            <Typography variant="caption">Scheduled</Typography>
                          </Card>
                        </Grid>
                        <Grid item xs={3}>
                          <Card sx={{ p: 1, textAlign: 'center', backgroundColor: '#fce4ec' }}>
                            <Typography variant="h6">{patientHistory.totalReports}</Typography>
                            <Typography variant="caption">Reports</Typography>
                          </Card>
                        </Grid>
                      </Grid>

                      {/* Previous Appointments */}
                      <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>Previous Appointments</Typography>
                      {patientHistory.appointments && patientHistory.appointments.length > 0 ? (
                        <List>
                          {patientHistory.appointments.slice(0, 5).map((apt, index) => (
                            <ListItem key={index} sx={{ border: '1px solid #e0e0e0', borderRadius: 1, mb: 1, backgroundColor: '#fafafa' }}>
                              <ListItemText
                                primary={`${apt.appointmentDate} - ${apt.reason || 'Checkup'}`}
                                secondary={
                                  <Box>
                                    <Typography variant="caption" display="block">
                                      Doctor: {apt.doctorName} | Status: {apt.status}
                                    </Typography>
                                  </Box>
                                }
                              />
                            </ListItem>
                          ))}
                        </List>
                      ) : (
                        <Alert severity="info" sx={{ mt: 1 }}>No previous appointments found.</Alert>
                      )}

                      {/* Attached Documents (Current Appointment) */}
                      {selectedAppointment && selectedAppointment.attachments && selectedAppointment.attachments.length > 0 && (
                        <Box sx={{ mt: 3 }}>
                          <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                            Attached Documents (Current Appointment)
                          </Typography>
                          <List>
                            {selectedAppointment.attachments.map((filePath, index) => {
                              // Extract filename from path
                              const filename = filePath.split('/').pop();
                              return (
                                <ListItem
                                  key={index}
                                  sx={{ border: '1px solid #e0e0e0', borderRadius: 1, mb: 1, backgroundColor: '#f5f5f5' }}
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
                                    secondary="Patient attachment"
                                  />
                                </ListItem>
                              );
                            })}
                          </List>
                        </Box>
                      )}
                    </Box>
                  )}
                </Box>
              )}

              {/* Tab 1: Patient Reports */}
              {tabValue === 1 && (
                <Box sx={{ minHeight: 300, maxHeight: 400, overflowY: 'auto' }}>
                  {loadingReports ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                      <CircularProgress />
                    </Box>
                  ) : patientReports.length === 0 ? (
                    <Alert severity="info">No medical reports available for this patient.</Alert>
                  ) : (
                    <List>
                      {patientReports.map((report) => (
                        <ListItem
                          key={report.id}
                          sx={{ border: '1px solid #e0e0e0', borderRadius: 1, mb: 1 }}
                          secondaryAction={
                            <IconButton
                              edge="end"
                              onClick={() => handleDownloadReport(report.id, report.fileName)}
                            >
                              <Download />
                            </IconButton>
                          }
                        >
                          <ListItemIcon>
                            <Description color="primary" />
                          </ListItemIcon>
                          <ListItemText
                            primary={report.fileName || report.reportName}
                            secondary={`Type: ${report.reportType} | Uploaded: ${report.uploadDate || 'N/A'}`}
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </Box>
              )}

              {/* Tab 2: Prescription */}
              {tabValue === 2 && (
                <Box sx={{ minHeight: 300, maxHeight: 400, overflowY: 'auto' }}>
                  {existingPrescription && !isEditingPrescription ? (
                    // Read-only view of saved prescription
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>Saved Prescription</Typography>
                        <Button
                          startIcon={<Edit />}
                          variant="outlined"
                          size="small"
                          onClick={() => setIsEditingPrescription(true)}
                        >
                          Edit
                        </Button>
                      </Box>
                      
                      <Card sx={{ mb: 2, p: 2, backgroundColor: '#f0f7ff' }}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Diagnosis
                        </Typography>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                          {prescription.diagnosis || 'No diagnosis provided'}
                        </Typography>
                      </Card>

                      <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                        Medicines
                      </Typography>
                      {prescription.medicines && prescription.medicines.length > 0 && prescription.medicines.some(m => m.name && m.name.trim() !== '') ? (
                        prescription.medicines
                          .filter(medicine => medicine.name && medicine.name.trim() !== '')
                          .map((medicine, index) => (
                            <Card key={index} sx={{ mb: 2, p: 2, backgroundColor: '#f9f9f9' }}>
                              <Grid container spacing={2}>
                                <Grid item xs={12}>
                                  <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 600 }}>
                                    {medicine.name}
                                  </Typography>
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                  <Typography variant="caption" color="text.secondary">Dosage</Typography>
                                  <Typography variant="body2">{medicine.dosage || '-'}</Typography>
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                  <Typography variant="caption" color="text.secondary">Frequency</Typography>
                                  <Typography variant="body2">{medicine.frequency || '-'}</Typography>
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                  <Typography variant="caption" color="text.secondary">Duration</Typography>
                                  <Typography variant="body2">{medicine.duration || '-'}</Typography>
                                </Grid>
                                {medicine.instructions && (
                                  <Grid item xs={12}>
                                    <Typography variant="caption" color="text.secondary">Instructions</Typography>
                                    <Typography variant="body2">{medicine.instructions}</Typography>
                                  </Grid>
                                )}
                              </Grid>
                            </Card>
                          ))
                      ) : (
                        <Alert severity="info" sx={{ mb: 2 }}>No medicines prescribed</Alert>
                      )}

                      <Card sx={{ p: 2, backgroundColor: '#f0f7ff' }}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          General Advice
                        </Typography>
                        <Typography variant="body1">
                          {prescription.advice || 'No advice provided'}
                        </Typography>
                      </Card>
                    </Box>
                  ) : (
                    // Edit mode
                    <Box>
                      <TextField
                        fullWidth
                        label="Diagnosis"
                        multiline
                        rows={2}
                        value={prescription.diagnosis}
                        onChange={(e) => setPrescription({ ...prescription, diagnosis: e.target.value })}
                        sx={{ mb: 2 }}
                      />

                      <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                        Medicines
                      </Typography>

                      {prescription.medicines.map((medicine, index) => (
                        <Card key={index} sx={{ mb: 2, p: 2, backgroundColor: '#f9f9f9' }}>
                          <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                              <TextField
                                fullWidth
                                size="small"
                                label="Medicine Name"
                                value={medicine.name}
                                onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
                              />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <TextField
                                fullWidth
                                size="small"
                                label="Dosage"
                                value={medicine.dosage}
                                onChange={(e) => handleMedicineChange(index, 'dosage', e.target.value)}
                                placeholder="e.g., 500mg"
                              />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <TextField
                                fullWidth
                                size="small"
                                label="Frequency"
                                value={medicine.frequency}
                                onChange={(e) => handleMedicineChange(index, 'frequency', e.target.value)}
                                placeholder="e.g., Twice daily"
                              />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <TextField
                                fullWidth
                                size="small"
                                label="Duration"
                                value={medicine.duration}
                                onChange={(e) => handleMedicineChange(index, 'duration', e.target.value)}
                                placeholder="e.g., 7 days"
                              />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <IconButton
                                color="error"
                                onClick={() => handleRemoveMedicine(index)}
                                disabled={prescription.medicines.length === 1}
                              >
                                <Delete />
                              </IconButton>
                            </Grid>
                            <Grid item xs={12}>
                              <TextField
                                fullWidth
                                size="small"
                                label="Instructions"
                                value={medicine.instructions}
                                onChange={(e) => handleMedicineChange(index, 'instructions', e.target.value)}
                                placeholder="e.g., Take after meals"
                              />
                            </Grid>
                          </Grid>
                        </Card>
                      ))}

                      <Button
                        startIcon={<Add />}
                        onClick={handleAddMedicine}
                        variant="outlined"
                        sx={{ mb: 2 }}
                      >
                        Add Medicine
                      </Button>

                      <TextField
                        fullWidth
                        label="General Advice"
                        multiline
                        rows={3}
                        value={prescription.advice}
                        onChange={(e) => setPrescription({ ...prescription, advice: e.target.value })}
                      />

                      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                        {existingPrescription && (
                          <Button
                            variant="outlined"
                            onClick={() => {
                              setIsEditingPrescription(false);
                              // Reload original prescription data
                              setPrescription({
                                medicines: existingPrescription.medicines || [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
                                diagnosis: existingPrescription.diagnosis || '',
                                advice: existingPrescription.advice || ''
                              });
                            }}
                          >
                            Cancel
                          </Button>
                        )}
                        <Button
                          variant="contained"
                          onClick={handleSavePrescription}
                          disabled={submitting}
                          sx={{ flex: 1 }}
                        >
                          {submitting ? 'Saving...' : existingPrescription ? 'Update Prescription' : 'Save Prescription'}
                        </Button>
                      </Box>
                    </Box>
                  )}
                </Box>
              )}

              {/* Tab 3: Consultation Notes */}
              {tabValue === 3 && (
                <Box sx={{ minHeight: 300 }}>
                  {existingPrescription && !isEditingConsultation ? (
                    // Read-only view of consultation notes
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>Saved Consultation Notes</Typography>
                        <Button
                          startIcon={<Edit />}
                          variant="outlined"
                          size="small"
                          onClick={() => setIsEditingConsultation(true)}
                        >
                          Edit
                        </Button>
                      </Box>
                      
                      <Card sx={{ mb: 2, p: 2, backgroundColor: '#f0f7ff' }}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Consultation Notes
                        </Typography>
                        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                          {consultationNotes || 'No consultation notes provided'}
                        </Typography>
                      </Card>

                      <Card sx={{ p: 2, backgroundColor: '#f0f7ff' }}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Doctor's Advice
                        </Typography>
                        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                          {doctorAdvice || 'No advice provided'}
                        </Typography>
                      </Card>
                    </Box>
                  ) : (
                    // Edit mode
                    <Box>
                      <TextField
                        fullWidth
                        label="Consultation Notes"
                        multiline
                        rows={6}
                        value={consultationNotes}
                        onChange={(e) => setConsultationNotes(e.target.value)}
                        placeholder="Enter detailed consultation notes, observations, and findings..."
                        sx={{ mb: 2 }}
                      />

                      <TextField
                        fullWidth
                        label="Doctor's Advice"
                        multiline
                        rows={4}
                        value={doctorAdvice}
                        onChange={(e) => setDoctorAdvice(e.target.value)}
                        placeholder="Enter advice, recommendations, and follow-up instructions..."
                        sx={{ mb: 2 }}
                      />

                      {existingPrescription && (
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            variant="outlined"
                            onClick={() => {
                              setIsEditingConsultation(false);
                              // Reload original consultation data
                              setConsultationNotes(existingPrescription.consultationNotes || '');
                              setDoctorAdvice(doctorAdvice); // Keep doctor advice as it might be separate
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            variant="contained"
                            onClick={handleSavePrescription}
                            disabled={submitting}
                            sx={{ flex: 1 }}
                          >
                            {submitting ? 'Saving...' : 'Update Consultation Notes'}
                          </Button>
                        </Box>
                      )}
                    </Box>
                  )}
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setShowModal(false)} variant="outlined">
            Cancel
          </Button>
          {selectedAppointment?.status?.toLowerCase() !== 'completed' && (
            <Button
              onClick={handleCompleteAppointment}
              variant="contained"
              color="success"
              startIcon={<CheckCircle />}
              disabled={submitting}
            >
              {submitting ? 'Processing...' : 'Complete Appointment'}
            </Button>
          )}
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

export default DoctorAppointments;
