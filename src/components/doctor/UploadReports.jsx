import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from '@mui/material';
import {
  CloudUpload,
  Delete,
  AttachFile,
} from '@mui/icons-material';
import { uploadReport, getDoctorUploadedReports, deleteReport } from '../../services/reportService';
import { getDoctorAppointments } from '../../services/appointmentService';

const UploadReports = () => {
  const [formData, setFormData] = useState({
    patientEmail: '',
    reportName: '',
    reportType: 'Lab Test',
    description: '',
    notes: '',
    file: null,
  });
  const [patients, setPatients] = useState([]);
  const [uploadedReports, setUploadedReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [reportToDelete, setReportToDelete] = useState(null);

  const reportTypes = [
    'Lab Test',
    'Blood Test',
    'X-Ray',
    'MRI',
    'CT Scan',
    'Ultrasound',
    'ECG',
    'Prescription',
    'Discharge Summary',
    'Other',
  ];

  useEffect(() => {
    fetchPatients();
    fetchUploadedReports();
  }, []);

  const fetchPatients = async () => {
    try {
      const appointments = await getDoctorAppointments();
      
      // Extract unique patients
      const uniquePatients = [];
      const patientMap = new Map();
      
      appointments.forEach((appointment) => {
        const email = appointment.patientEmail || appointment.patient?.email;
        const name = appointment.patientName || 
                    (appointment.patient ? `${appointment.patient.firstName} ${appointment.patient.lastName}` : null);
        
        if (email && !patientMap.has(email)) {
          patientMap.set(email, true);
          uniquePatients.push({ email, name });
        }
      });
      
      setPatients(uniquePatients);
    } catch (err) {
      console.error('Error fetching patients:', err);
    }
  };

  const fetchUploadedReports = async () => {
    try {
      const reports = await getDoctorUploadedReports();
      setUploadedReports(reports);
    } catch (err) {
      console.error('Error fetching uploaded reports:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must not exceed 10MB');
        return;
      }
      setFormData({ ...formData, file });
      setSelectedFile(file.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Validation
      if (!formData.patientEmail || !formData.reportName || !formData.reportType || !formData.file) {
        setError('Please fill in all required fields and select a file');
        setLoading(false);
        return;
      }

      // Create form data
      const uploadData = new FormData();
      uploadData.append('patientEmail', formData.patientEmail);
      uploadData.append('reportName', formData.reportName);
      uploadData.append('reportType', formData.reportType);
      uploadData.append('description', formData.description);
      uploadData.append('notes', formData.notes);
      uploadData.append('reportDate', new Date().toISOString());
      uploadData.append('file', formData.file);

      await uploadReport(uploadData);
      
      setSuccess('Report uploaded successfully!');
      
      // Reset form
      setFormData({
        patientEmail: '',
        reportName: '',
        reportType: 'Lab Test',
        description: '',
        notes: '',
        file: null,
      });
      setSelectedFile(null);
      
      // Refresh uploaded reports list
      fetchUploadedReports();
      
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      console.error('Error uploading report:', err);
      setError(err.response?.data?.message || err.message || 'Failed to upload report');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (report) => {
    setReportToDelete(report);
    setShowDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteReport(reportToDelete.id);
      setSuccess('Report deleted successfully');
      fetchUploadedReports();
      setShowDeleteDialog(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to delete report');
      setShowDeleteDialog(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
        Upload Patient Reports
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      {/* Upload Form */}
      <Card sx={{ mb: 4, boxShadow: 3 }}>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Select Patient</InputLabel>
                  <Select
                    name="patientEmail"
                    value={formData.patientEmail}
                    onChange={handleInputChange}
                    label="Select Patient"
                  >
                    {patients.map((patient) => (
                      <MenuItem key={patient.email} value={patient.email}>
                        {patient.name} ({patient.email})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Report Name"
                  name="reportName"
                  value={formData.reportName}
                  onChange={handleInputChange}
                  placeholder="e.g., Blood Test Results - March 2026"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Report Type</InputLabel>
                  <Select
                    name="reportType"
                    value={formData.reportType}
                    onChange={handleInputChange}
                    label="Report Type"
                  >
                    {reportTypes.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <Button
                  variant="outlined"
                  component="label"
                  fullWidth
                  startIcon={<AttachFile />}
                  sx={{ height: '56px' }}
                >
                  {selectedFile || 'Select File (PDF, JPG, PNG)'}
                  <input
                    type="file"
                    hidden
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                  />
                </Button>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Brief description of the report"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Notes (Optional)"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Additional notes for the patient"
                />
              </Grid>

              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  startIcon={loading ? <CircularProgress size={20} /> : <CloudUpload />}
                  disabled={loading}
                  sx={{
                    backgroundColor: '#2980B9',
                    '&:hover': { backgroundColor: '#1F6391' },
                    py: 1.5,
                  }}
                >
                  {loading ? 'Uploading...' : 'Upload Report'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      {/* Uploaded Reports List */}
      <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
        Previously Uploaded Reports
      </Typography>

      <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
            <TableRow>
              <TableCell><strong>Patient</strong></TableCell>
              <TableCell><strong>Report Name</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>File</strong></TableCell>
              <TableCell><strong>Uploaded</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {uploadedReports.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography variant="body2" color="text.secondary">
                    No reports uploaded yet
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              uploadedReports.map((report) => (
                <TableRow key={report.id} hover>
                  <TableCell>{report.patientName}</TableCell>
                  <TableCell>{report.reportName}</TableCell>
                  <TableCell>
                    <Chip label={report.reportType} size="small" color="primary" />
                  </TableCell>
                  <TableCell>
                    {report.fileName} ({formatFileSize(report.fileSize)})
                  </TableCell>
                  <TableCell>
                    {new Date(report.uploadedDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <IconButton 
                      color="error" 
                      onClick={() => handleDeleteClick(report)}
                      size="small"
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onClose={() => setShowDeleteDialog(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this report? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UploadReports;
