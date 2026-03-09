import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Grid, 
  Divider,
  CircularProgress,
  Alert,
  Paper,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import { 
  Medication, 
  CalendarMonth, 
  LocalHospital
} from '@mui/icons-material';
import { getPatientPrescriptions } from '../../services/prescriptionService';

const Prescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const userData = JSON.parse(sessionStorage.getItem('userData') || '{}');
      
      if (userData.email) {
        const data = await getPatientPrescriptions(userData.email);
        setPrescriptions(data || []);
      }
      
      setError('');
    } catch (err) {
      console.error('Error fetching prescriptions:', err);
      setError('Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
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
        My Prescriptions
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {prescriptions.length === 0 ? (
        <Alert severity="info">
          No prescriptions found. Your prescriptions will appear here once prescribed by your doctor.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {prescriptions.map((prescription) => (
            <Grid item xs={12} key={prescription.id}>
              <Card elevation={3} sx={{ borderRadius: 2, overflow: 'visible' }}>
                <CardContent sx={{ p: 3 }}>
                  {/* Header */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <LocalHospital color="primary" />
                        <Typography variant="h6" fontWeight="600">
                          Dr. {prescription.doctorName || 'Doctor'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CalendarMonth fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          Prescribed on: {formatDate(prescription.createdAt)}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  {/* Diagnosis */}
                  {prescription.diagnosis && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Diagnosis
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {prescription.diagnosis}
                      </Typography>
                    </Box>
                  )}

                  {/* Medicines */}
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" fontWeight="600" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Medication color="primary" />
                      Medicines
                    </Typography>
                    {prescription.medicines && prescription.medicines.length > 0 ? (
                      <Grid container spacing={2} sx={{ mt: 1 }}>
                        {prescription.medicines.map((medicine, index) => (
                          <Grid item xs={12} md={6} key={index}>
                            <Paper elevation={0} sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                              <Typography variant="subtitle2" fontWeight="600" color="primary" gutterBottom>
                                {medicine.name}
                              </Typography>
                              <List dense>
                                <ListItem sx={{ px: 0 }}>
                                  <ListItemText 
                                    primary="Dosage" 
                                    secondary={medicine.dosage || 'Not specified'}
                                    primaryTypographyProps={{ variant: 'caption', color: 'text.secondary' }}
                                  />
                                </ListItem>
                                <ListItem sx={{ px: 0 }}>
                                  <ListItemText 
                                    primary="Frequency" 
                                    secondary={medicine.frequency || 'Not specified'}
                                    primaryTypographyProps={{ variant: 'caption', color: 'text.secondary' }}
                                  />
                                </ListItem>
                                <ListItem sx={{ px: 0 }}>
                                  <ListItemText 
                                    primary="Duration" 
                                    secondary={medicine.duration || 'Not specified'}
                                    primaryTypographyProps={{ variant: 'caption', color: 'text.secondary' }}
                                  />
                                </ListItem>
                                {medicine.instructions && (
                                  <ListItem sx={{ px: 0 }}>
                                    <ListItemText 
                                      primary="Instructions" 
                                      secondary={medicine.instructions}
                                      primaryTypographyProps={{ variant: 'caption', color: 'text.secondary' }}
                                    />
                                  </ListItem>
                                )}
                              </List>
                            </Paper>
                          </Grid>
                        ))}
                      </Grid>
                    ) : (
                      <Typography variant="body2" color="text.secondary">No medicines prescribed</Typography>
                    )}
                  </Box>

                  {/* Consultation Notes */}
                  {prescription.consultationNotes && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Consultation Notes
                      </Typography>
                      <Paper elevation={0} sx={{ p: 2, bgcolor: '#e3f2fd', borderRadius: 2 }}>
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                          {prescription.consultationNotes}
                        </Typography>
                      </Paper>
                    </Box>
                  )}

                  {/* Doctor's Advice */}
                  {prescription.advice && (
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Doctor's Advice
                      </Typography>
                      <Paper elevation={0} sx={{ p: 2, bgcolor: '#f1f8e9', borderRadius: 2 }}>
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                          {prescription.advice}
                        </Typography>
                      </Paper>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default Prescriptions;
