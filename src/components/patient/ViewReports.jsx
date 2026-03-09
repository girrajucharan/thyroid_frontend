import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Card,
  CardContent,
  IconButton,
} from '@mui/material';
import {
  Download,
  Visibility,
  Description,
  CalendarMonth,
  Person,
  Close,
} from '@mui/icons-material';
import { getMyReports, downloadReport } from '../../services/reportService';

const ViewReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const data = await getMyReports();
      setReports(data);
      setError('');
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError('Failed to load reports: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (report) => {
    setSelectedReport(report);
    setShowModal(true);
  };

  const handleDownload = async (reportId, fileName) => {
    try {
      setDownloading(reportId);
      await downloadReport(reportId, fileName);
      setSuccess('Report downloaded successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error downloading report:', err);
      setError('Failed to download report');
      setTimeout(() => setError(''), 3000);
    } finally {
      setDownloading(null);
    }
  };

  const getReportTypeColor = (type) => {
    const colors = {
      'Lab Test': 'primary',
      'Blood Test': 'error',
      'X-Ray': 'info',
      'MRI': 'secondary',
      'CT Scan': 'warning',
      'Ultrasound': 'success',
      'ECG': 'info',
      'Prescription': 'secondary',
      'Discharge Summary': 'success',
    };
    return colors[type] || 'default';
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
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
        My Medical Reports
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {reports.length}
              </Typography>
              <Typography variant="body2">Total Reports</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {reports.filter(r => r.reportType === 'Lab Test' || r.reportType === 'Blood Test').length}
              </Typography>
              <Typography variant="body2">Lab Tests</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #4CAF50 0%, #388E3C 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {reports.filter(r => ['X-Ray', 'MRI', 'CT Scan', 'Ultrasound'].includes(r.reportType)).length}
              </Typography>
              <Typography variant="body2">Imaging Reports</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #FF9800 0%, #F57C00 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {reports.filter(r => r.reportType === 'Prescription').length}
              </Typography>
              <Typography variant="body2">Prescriptions</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      {reports.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          No medical reports available yet. Your doctor will upload reports here.
        </Alert>
      ) : (
        <TableContainer component={Paper} sx={{ mt: 2, boxShadow: 3 }}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
              <TableRow>
                <TableCell><strong>Report Name</strong></TableCell>
                <TableCell><strong>Type</strong></TableCell>
                <TableCell><strong>Doctor</strong></TableCell>
                <TableCell><strong>Date</strong></TableCell>
                <TableCell><strong>File</strong></TableCell>
                <TableCell><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Description color="action" />
                      <Typography>{report.reportName}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={report.reportType} 
                      size="small" 
                      color={getReportTypeColor(report.reportType)}
                    />
                  </TableCell>
                  <TableCell>{report.doctorName}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CalendarMonth fontSize="small" color="action" />
                      {new Date(report.uploadedDate).toLocaleDateString()}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {report.fileName} ({formatFileSize(report.fileSize)})
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Visibility />}
                      onClick={() => handleViewDetails(report)}
                      sx={{ mr: 1 }}
                    >
                      View
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={downloading === report.id ? <CircularProgress size={16} /> : <Download />}
                      onClick={() => handleDownload(report.id, report.fileName)}
                      disabled={downloading === report.id}
                      sx={{
                        backgroundColor: '#2980B9',
                        '&:hover': { backgroundColor: '#1F6391' },
                      }}
                    >
                      Download
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Report Details Modal */}
      <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ backgroundColor: '#2980B9', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Report Details
          <IconButton onClick={() => setShowModal(false)} sx={{ color: 'white' }}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {selectedReport && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Paper sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      {selectedReport.reportName}
                    </Typography>
                    <Chip 
                      label={selectedReport.reportType} 
                      color={getReportTypeColor(selectedReport.reportType)}
                      sx={{ mb: 1 }}
                    />
                  </Paper>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <Person color="action" />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Doctor
                      </Typography>
                      <Typography variant="body1">
                        {selectedReport.doctorName}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <CalendarMonth color="action" />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Upload Date
                      </Typography>
                      <Typography variant="body1">
                        {new Date(selectedReport.uploadedDate).toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                {selectedReport.description && (
                  <Grid item xs={12}>
                    <Paper sx={{ p: 2, bgcolor: '#e3f2fd' }}>
                      <Typography variant="subtitle2" color="primary" gutterBottom>
                        Description
                      </Typography>
                      <Typography variant="body2">
                        {selectedReport.description}
                      </Typography>
                    </Paper>
                  </Grid>
                )}

                {selectedReport.notes && (
                  <Grid item xs={12}>
                    <Paper sx={{ p: 2, bgcolor: '#fff3e0' }}>
                      <Typography variant="subtitle2" color="warning.main" gutterBottom>
                        Doctor's Notes
                      </Typography>
                      <Typography variant="body2">
                        {selectedReport.notes}
                      </Typography>
                    </Paper>
                  </Grid>
                )}

                <Grid item xs={12}>
                  <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                    <Typography variant="subtitle2" gutterBottom>
                      File Information
                    </Typography>
                    <Typography variant="body2">
                      <strong>Name:</strong> {selectedReport.fileName}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Size:</strong> {formatFileSize(selectedReport.fileSize)}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Type:</strong> {selectedReport.fileType}
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => handleDownload(selectedReport.id, selectedReport.fileName)}
            variant="contained"
            startIcon={<Download />}
            sx={{
              backgroundColor: '#2980B9',
              '&:hover': { backgroundColor: '#1F6391' },
            }}
          >
            Download Report
          </Button>
          <Button onClick={() => setShowModal(false)} variant="outlined">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ViewReports;
