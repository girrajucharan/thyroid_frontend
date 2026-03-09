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
  Avatar,
  Tabs,
  Tab,
  IconButton,
} from '@mui/material';
import {
  Phone,
  Email,
  Cake,
  Wc,
  LocalHospital,
  Search,
  CalendarMonth,
  Description,
  Download,
  Home,
  LocationCity,
  Public,
} from '@mui/icons-material';
import { getDoctorAppointments } from '../../services/appointmentService';
import { getPatientMedicalHistory } from '../../services/patientService';
import { downloadReport } from '../../services/reportService';

const MyPatients = () => {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [medicalHistory, setMedicalHistory] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredPatients(patients);
    } else {
      const filtered = patients.filter(
        (patient) =>
          patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          patient.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          patient.phoneNumber?.includes(searchTerm)
      );
      setFilteredPatients(filtered);
    }
  }, [searchTerm, patients]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      console.log('📞 Fetching doctor appointments to extract patients...');
      const appointments = await getDoctorAppointments();
      console.log('✅ Appointments received:', appointments);

      // Extract unique patients from appointments
      const patientMap = new Map();
      
      appointments.forEach((appointment) => {
        const patientId = appointment.patientId || appointment.patient?.id;
        const patientName = appointment.patientName || 
                           (appointment.patient ? `${appointment.patient.firstName} ${appointment.patient.lastName}` : null);
        
        if (patientId && !patientMap.has(patientId)) {
          patientMap.set(patientId, {
            id: patientId,
            name: patientName,
            email: appointment.patient?.email || 'N/A',
            phoneNumber: appointment.patient?.phoneNumber || 'N/A',
            gender: appointment.patient?.gender || 'N/A',
            dateOfBirth: appointment.patient?.dateOfBirth || 'N/A',
            city: appointment.patient?.city || 'N/A',
            appointments: [],
          });
        }
        
        if (patientId) {
          patientMap.get(patientId).appointments.push({
            date: appointment.appointmentDate,
            time: appointment.timeSlot,
            reason: appointment.reason,
            status: appointment.status,
          });
        }
      });

      const uniquePatients = Array.from(patientMap.values());
      console.log('👥 Unique patients extracted:', uniquePatients.length);
      
      setPatients(uniquePatients);
      setFilteredPatients(uniquePatients);
      setError('');
    } catch (err) {
      console.error('❌ Error fetching patients:', err);
      setError('Failed to load patients: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (patient) => {
    setSelectedPatient(patient);
    setShowModal(true);
    setTabValue(0);
    setLoadingHistory(true);
    
    try {
      console.log('📞 Fetching comprehensive medical history for:', patient.email);
      const history = await getPatientMedicalHistory(patient.email);
      console.log('✅ Medical history received:', history);
      setMedicalHistory(history);
    } catch (err) {
      console.error('❌ Error fetching medical history:', err);
      setError('Failed to load complete medical history: ' + err.message);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedPatient(null);
    setMedicalHistory(null);
    setTabValue(0);
  };

  const handleDownloadReport = async (reportId, fileName) => {
    try {
      await downloadReport(reportId, fileName);
    } catch (err) {
      console.error('Error downloading report:', err);
      alert('Failed to download report');
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.split(' ');
    return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : name[0];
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
      <Box sx={{ p: 3, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
        My Patients
      </Typography>

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {patients.length}
              </Typography>
              <Typography variant="body2">Total Patients</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {patients.reduce((sum, p) => sum + p.appointments.length, 0)}
              </Typography>
              <Typography variant="body2">Total Appointments</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #4CAF50 0%, #388E3C 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {patients.filter(p => p.appointments.some(a => a.status?.toLowerCase() === 'scheduled')).length}
              </Typography>
              <Typography variant="body2">Active Patients</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Search Bar */}
      <TextField
        fullWidth
        placeholder="Search by patient name, email, or phone..."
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

      {filteredPatients.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          {searchTerm ? 'No patients match your search.' : 'You don\'t have any patients yet.'}
        </Alert>
      ) : (
        <TableContainer component={Paper} sx={{ mt: 2, boxShadow: 3 }}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
              <TableRow>
                <TableCell><strong>Patient</strong></TableCell>
                <TableCell><strong>Email</strong></TableCell>
                <TableCell><strong>Phone</strong></TableCell>
                <TableCell><strong>Gender</strong></TableCell>
                <TableCell><strong>Total Appointments</strong></TableCell>
                <TableCell><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPatients.map((patient) => (
                <TableRow key={patient.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: '#2980B9' }}>
                        {getInitials(patient.name)}
                      </Avatar>
                      <Typography>{patient.name || 'N/A'}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Email fontSize="small" color="action" />
                      {patient.email}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Phone fontSize="small" color="action" />
                      {patient.phoneNumber}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Wc fontSize="small" color="action" />
                      {patient.gender}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={patient.appointments.length} 
                      color="primary" 
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handleViewDetails(patient)}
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

      {/* Patient Details Modal */}
      <Dialog open={showModal} onClose={handleCloseModal} maxWidth="lg" fullWidth>
        <DialogTitle sx={{ backgroundColor: '#2980B9', color: 'white' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Patient Medical Records
            </Typography>
            {medicalHistory && (
              <Typography variant="body2">
                Patient ID: {medicalHistory.patientId}
              </Typography>
            )}
          </Box>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {loadingHistory ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
              <CircularProgress />
            </Box>
          ) : medicalHistory ? (
            <Box sx={{ pt: 2 }}>
              {/* Patient Info Card */}
              <Paper sx={{ p: 3, mb: 3, backgroundColor: '#f8f9fa', borderRadius: 2 }}>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Avatar sx={{ bgcolor: '#2980B9', width: 70, height: 70, fontSize: '1.75rem' }}>
                        {getInitials(`${medicalHistory.firstName} ${medicalHistory.lastName}`)}
                      </Avatar>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 600 }}>
                          {medicalHistory.firstName} {medicalHistory.lastName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Registered: {medicalHistory.registrationDate || 'N/A'}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  
                  {/* Statistics Cards */}
                  <Grid item xs={12}>
                    <Grid container spacing={2}>
                      <Grid item xs={6} sm={3}>
                        <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                            <Typography variant="h4" sx={{ fontWeight: 700 }}>
                              {medicalHistory.totalAppointments}
                            </Typography>
                            <Typography variant="body2">Total Visits</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Card sx={{ background: 'linear-gradient(135deg, #4CAF50 0%, #388E3C 100%)', color: 'white' }}>
                          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                            <Typography variant="h4" sx={{ fontWeight: 700 }}>
                              {medicalHistory.completedAppointments}
                            </Typography>
                            <Typography variant="body2">Completed</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Card sx={{ background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)', color: 'white' }}>
                          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                            <Typography variant="h4" sx={{ fontWeight: 700 }}>
                              {medicalHistory.scheduledAppointments}
                            </Typography>
                            <Typography variant="body2">Scheduled</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Card sx={{ background: 'linear-gradient(135deg, #FF9800 0%, #F57C00 100%)', color: 'white' }}>
                          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                            <Typography variant="h4" sx={{ fontWeight: 700 }}>
                              {medicalHistory.totalReports}
                            </Typography>
                            <Typography variant="body2">Medical Reports</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </Paper>

              {/* Tabs for different sections */}
              <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
                  <Tab label="Personal Information" />
                  <Tab label="Appointment History" />
                  <Tab label="Medical Reports" />
                </Tabs>
              </Box>

              {/* Tab Content */}
              {tabValue === 0 && (
                <Box>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                    Personal Information
                  </Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Email color="primary" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Email</Typography>
                          <Typography variant="body1">{medicalHistory.email || 'N/A'}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Phone color="primary" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Phone Number</Typography>
                          <Typography variant="body1">{medicalHistory.phoneNumber || 'N/A'}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Wc color="primary" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Gender</Typography>
                          <Typography variant="body1">{medicalHistory.gender || 'N/A'}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Cake color="primary" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Date of Birth</Typography>
                          <Typography variant="body1">{medicalHistory.dateOfBirth || 'N/A'}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Home color="primary" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Address</Typography>
                          <Typography variant="body1">{medicalHistory.address || 'N/A'}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <LocationCity color="primary" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">City</Typography>
                          <Typography variant="body1">{medicalHistory.city || 'N/A'}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <LocalHospital color="primary" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">State</Typography>
                          <Typography variant="body1">{medicalHistory.state || 'N/A'}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Public color="primary" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Country</Typography>
                          <Typography variant="body1">{medicalHistory.country || 'N/A'}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              )}

              {tabValue === 1 && (
                <Box>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                    Appointment History ({medicalHistory.appointments?.length || 0} appointments)
                  </Typography>
                  {medicalHistory.appointments && medicalHistory.appointments.length > 0 ? (
                    <TableContainer component={Paper}>
                      <Table>
                        <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                          <TableRow>
                            <TableCell><strong>Date</strong></TableCell>
                            <TableCell><strong>Time</strong></TableCell>
                            <TableCell><strong>Doctor</strong></TableCell>
                            <TableCell><strong>Reason</strong></TableCell>
                            <TableCell><strong>Status</strong></TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {medicalHistory.appointments.map((appointment, index) => (
                            <TableRow key={index} hover>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <CalendarMonth fontSize="small" color="primary" />
                                  {appointment.appointmentDate || 'N/A'}
                                </Box>
                              </TableCell>
                              <TableCell>{appointment.timeSlot || 'N/A'}</TableCell>
                              <TableCell>{appointment.doctorName || 'N/A'}</TableCell>
                              <TableCell>{appointment.reason || 'Regular checkup'}</TableCell>
                              <TableCell>
                                <Chip
                                  label={appointment.status || 'Scheduled'}
                                  color={getStatusColor(appointment.status)}
                                  size="small"
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Alert severity="info">No appointment history available</Alert>
                  )}
                </Box>
              )}

              {tabValue === 2 && (
                <Box>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                    Medical Reports ({medicalHistory.medicalReports?.length || 0} reports)
                  </Typography>
                  {medicalHistory.medicalReports && medicalHistory.medicalReports.length > 0 ? (
                    <TableContainer component={Paper}>
                      <Table>
                        <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                          <TableRow>
                            <TableCell><strong>Report Name</strong></TableCell>
                            <TableCell><strong>Type</strong></TableCell>
                            <TableCell><strong>Uploaded By</strong></TableCell>
                            <TableCell><strong>Upload Date</strong></TableCell>
                            <TableCell><strong>Actions</strong></TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {medicalHistory.medicalReports.map((report, index) => (
                            <TableRow key={index} hover>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Description fontSize="small" color="primary" />
                                  {report.reportName || 'N/A'}
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={report.reportType || 'General'}
                                  size="small"
                                  color="primary"
                                  variant="outlined"
                                />
                              </TableCell>
                              <TableCell>{report.doctorName || 'N/A'}</TableCell>
                              <TableCell>{report.uploadedDate || 'N/A'}</TableCell>
                              <TableCell>
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => handleDownloadReport(report.id, report.fileName)}
                                  title="Download Report"
                                >
                                  <Download />
                                </IconButton>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Alert severity="info">No medical reports available</Alert>
                  )}
                </Box>
              )}
            </Box>
          ) : (
            <Alert severity="error">Failed to load patient medical history</Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModal} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MyPatients;
