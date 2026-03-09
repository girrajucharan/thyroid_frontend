import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  Card, 
  CardContent, 
  Avatar,
  Chip,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  LinearProgress,
  Container,
} from '@mui/material';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  CalendarMonth,
  LocalHospital,
  Medication,
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  NotificationsActive,
  Download,
  SmartToy,
  Assessment,
  Description,
  FemaleOutlined,
  MaleOutlined,
  CakeOutlined,
  BadgeOutlined,
  MedicalServices,
  CheckCircle,
  Warning,
  Error,
  AccessTime,
  EventAvailable,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { getMyAppointments } from '../../services/appointmentService';
import { getPatientPrescriptions } from '../../services/prescriptionService';


const Dashboard = () => {
  const navigate = useNavigate();
  const [patientData, setPatientData] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);

  // Motivational health quotes carousel
  const healthQuotes = [
    {
      quote: "Your health is an investment, not an expense",
      subtitle: "Taking care of yourself today creates a healthier tomorrow",
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      icon: "💜"
    },
    {
      quote: "Every step towards wellness is a victory",
      subtitle: "Small progress is still progress - keep moving forward",
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      icon: "🌟"
    },
    {
      quote: "Healing takes time, and asking for help is a sign of strength",
      subtitle: "You're stronger than you think, and we're here to support you",
      gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      icon: "💙"
    }
  ];

  // Auto-slide effect with smooth infinite loop
  useEffect(() => {
    const timer = setInterval(() => {
      setIsTransitioning(true);
      setCurrentSlide((prev) => prev + 1);
    }, 15000); // Change slide every 15 seconds

    return () => clearInterval(timer);
  }, []);

  // Handle infinite loop reset
  useEffect(() => {
    if (currentSlide === healthQuotes.length) {
      setTimeout(() => {
        setIsTransitioning(false);
        setCurrentSlide(0);
      }, 800); // Wait for transition to complete
    }
  }, [currentSlide, healthQuotes.length]);

  // Sample thyroid test data (replace with actual API call)
  const latestTests = {
    TSH: { value: 6.8, normalMin: 0.4, normalMax: 4.0, unit: 'mIU/L', status: 'high' },
    T3: { value: 90, normalMin: 80, normalMax: 200, unit: 'ng/dL', status: 'normal' },
    T4: { value: 4.5, normalMin: 5, normalMax: 12, unit: 'μg/dL', status: 'low' },
  };

  // TSH trend data (last 6 months)
  const tshTrendData = [
    { month: 'Aug', TSH: 8.2, normal: 2.5 },
    { month: 'Sep', TSH: 7.5, normal: 2.5 },
    { month: 'Oct', TSH: 7.0, normal: 2.5 },
    { month: 'Nov', TSH: 6.8, normal: 2.5 },
    { month: 'Dec', TSH: 6.5, normal: 2.5 },
    { month: 'Jan', TSH: 6.8, normal: 2.5 },
  ];

  // Removed hardcoded medications - now fetched from prescriptions

  // Symptoms tracker
  const symptoms = [
    { name: 'Fatigue', present: true },
    { name: 'Weight gain', present: false },
    { name: 'Hair loss', present: true },
    { name: 'Palpitations', present: false },
    { name: 'Cold intolerance', present: true },
  ];

  // Alerts
  const alerts = [
    { type: 'warning', message: 'TSH level is out of normal range', priority: 'high' },
    { type: 'info', message: 'Next test due in 15 days', priority: 'medium' },
    { type: 'success', message: 'Medication adherence: 95%', priority: 'low' },
  ];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch patient data from sessionStorage or API
      const userData = JSON.parse(sessionStorage.getItem('userData') || '{}');
      setPatientData(userData);

      // Fetch appointments
      const appointmentsData = await getMyAppointments();
      setAppointments(appointmentsData);
      
      // Fetch prescriptions and get medications from the latest one
      if (userData.email) {
        try {
          const prescriptions = await getPatientPrescriptions(userData.email);
          if (prescriptions && prescriptions.length > 0) {
            // Get the most recent prescription
            const latestPrescription = prescriptions[0];
            
            // Transform medicines from prescription to medications format
            if (latestPrescription.medicines && latestPrescription.medicines.length > 0) {
              const transformedMeds = latestPrescription.medicines.map(med => ({
                name: med.name,
                dosage: med.dosage,
                timing: `${med.frequency}${med.instructions ? ` – ${med.instructions}` : ''}`,
                duration: med.duration,
                frequency: med.frequency,
                instructions: med.instructions,
                prescribedDate: latestPrescription.createdAt
              }));
              setMedications(transformedMeds);
            }
          }
        } catch (error) {
          console.error('Error fetching prescriptions:', error);
        }
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'normal': return 'success';
      case 'high': return 'error';
      case 'low': return 'warning';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'normal': return <CheckCircle color="success" />;
      case 'high': return <Error color="error" />;
      case 'low': return <Warning color="warning" />;
      default: return null;
    }
  };

  const getHealthStatus = () => {
    if (latestTests.TSH.value > latestTests.TSH.normalMax) {
      return { label: 'Hypothyroid', color: 'error', icon: '⚠' };
    } else if (latestTests.TSH.value < latestTests.TSH.normalMin) {
      return { label: 'Hyperthyroid', color: 'warning', icon: '⚡' };
    }
    return { label: 'Normal', color: 'success', icon: '✓' };
  };

  const getTrendDirection = () => {
    const recent = tshTrendData.slice(-3);
    if (recent[0].TSH > recent[2].TSH) {
      return { direction: 'Improving', icon: <TrendingDown color="success" />, color: 'success' };
    } else if (recent[0].TSH < recent[2].TSH) {
      return { direction: 'Worsening', icon: <TrendingUp color="error" />, color: 'error' };
    }
    return { direction: 'Stable', icon: <TrendingFlat color="info" />, color: 'info' };
  };

  const nextAppointment = appointments.find(apt => 
    new Date(apt.appointmentDate) > new Date() && apt.status !== 'CANCELLED'
  );

  const healthStatus = getHealthStatus();
  const trend = getTrendDirection();

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return <Box sx={{ p: 3 }}><LinearProgress /></Box>;
  }

  return (
    <Box sx={{ bgcolor: '#f8f9fc', minHeight: '100vh', pb: 4 }}>
      {/* Motivational Carousel Header with Auto-Slide */}
      <Box 
        sx={{ 
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '0 0 20px 20px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
        }}
      >
        {/* Carousel Container */}
        <Box 
          sx={{
            display: 'flex',
            transition: isTransitioning ? 'transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
            transform: `translateX(-${currentSlide * 100}%)`,
          }}
        >
          {/* Render all slides plus first slide again at the end for infinite loop */}
          {[...healthQuotes, healthQuotes[0]].map((slide, index) => (
            <Box
              key={index}
              sx={{
                minWidth: '100%',
                background: slide.gradient,
                py: 4,
                px: 3,
                position: 'relative',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.15) 0%, transparent 50%)',
                  pointerEvents: 'none'
                }
              }}
            >
              <Container maxWidth="lg">
                <Grid container spacing={3} alignItems="center" sx={{ position: 'relative', zIndex: 1 }}>
                  {/* Left side - Patient Info */}
                  <Grid item xs={12} md={4}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar 
                        sx={{ 
                          width: 60, 
                          height: 60, 
                          bgcolor: 'rgba(255, 255, 255, 0.95)',
                          color: '#667eea',
                          fontSize: '1.8rem',
                          boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
                          border: '2px solid rgba(255, 255, 255, 0.5)',
                        }}
                      >
                        {patientData?.gender === 'FEMALE' ? 
                          <FemaleOutlined sx={{ fontSize: '2rem' }} /> : 
                          <MaleOutlined sx={{ fontSize: '2rem' }} />
                        }
                      </Avatar>
                      <Box>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            color: 'rgba(255,255,255,0.85)', 
                            fontWeight: 500,
                            mb: 0.3
                          }}
                        >
                          {getGreeting()} 👋
                        </Typography>
                        <Typography 
                          variant="h6" 
                          fontWeight="700" 
                          sx={{ 
                            color: 'white',
                            textShadow: '0 2px 8px rgba(0,0,0,0.15)',
                            lineHeight: 1.2
                          }}
                        >
                          {patientData?.firstName}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  
                  {/* Center - Motivational Quote */}
                  <Grid item xs={12} md={8}>
                    <Box sx={{ textAlign: 'center', py: 1 }}>
                      <Typography 
                        variant="h5" 
                        fontWeight="700"
                        sx={{ 
                          color: 'white',
                          mb: 1,
                          textShadow: '0 2px 12px rgba(0,0,0,0.2)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 1.5,
                          lineHeight: 1.4
                        }}
                      >
                        <span style={{ fontSize: '2rem' }}>{slide.icon}</span>
                        {slide.quote}
                      </Typography>
                      <Typography 
                        variant="body1"
                        sx={{ 
                          color: 'rgba(255,255,255,0.9)',
                          fontWeight: 500,
                          fontStyle: 'italic',
                          textShadow: '0 1px 4px rgba(0,0,0,0.1)'
                        }}
                      >
                        {slide.subtitle}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                {/* Patient Details Chips - Below Quote */}
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  gap: 1.5, 
                  flexWrap: 'wrap',
                  mt: 2,
                  position: 'relative',
                  zIndex: 1
                }}>
                  <Chip 
                    icon={<BadgeOutlined sx={{ color: 'rgba(255,255,255,0.95) !important' }} />}
                    label={`ID: ${patientData?.patientId || 'N/A'}`}
                    size="small"
                    sx={{ 
                      bgcolor: 'rgba(255,255,255,0.25)', 
                      backdropFilter: 'blur(10px)',
                      color: 'white',
                      fontWeight: 600,
                      border: '1.5px solid rgba(255,255,255,0.4)',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                    }}
                  />
                  <Chip 
                    icon={<CakeOutlined sx={{ color: 'rgba(255,255,255,0.95) !important' }} />}
                    label={`${patientData?.age || 'N/A'} years`}
                    size="small"
                    sx={{ 
                      bgcolor: 'rgba(255,255,255,0.25)', 
                      backdropFilter: 'blur(10px)',
                      color: 'white',
                      fontWeight: 600,
                      border: '1.5px solid rgba(255,255,255,0.4)',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                    }}
                  />
                  <Chip 
                    icon={patientData?.gender === 'FEMALE' ? 
                      <FemaleOutlined sx={{ color: 'rgba(255,255,255,0.95) !important' }} /> : 
                      <MaleOutlined sx={{ color: 'rgba(255,255,255,0.95) !important' }} />
                    }
                    label={patientData?.gender || 'N/A'}
                    size="small"
                    sx={{ 
                      bgcolor: 'rgba(255,255,255,0.25)', 
                      backdropFilter: 'blur(10px)',
                      color: 'white',
                      fontWeight: 600,
                      border: '1.5px solid rgba(255,255,255,0.4)',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                    }}
                  />
                  <Chip 
                    label={healthStatus.label}
                    size="small"
                    icon={<Box sx={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center' }}>{healthStatus.icon}</Box>}
                    sx={{ 
                      bgcolor: 'white',
                      color: healthStatus.color === 'error' ? '#f44336' : 
                             healthStatus.color === 'warning' ? '#ff9800' : '#4caf50',
                      fontWeight: 700,
                      border: '2px solid rgba(255,255,255,0.5)',
                      boxShadow: '0 3px 10px rgba(0,0,0,0.2)'
                    }}
                  />
                </Box>
              </Container>
            </Box>
          ))}
        </Box>

        {/* Slide Indicators */}
        <Box 
          sx={{ 
            position: 'absolute', 
            bottom: 12, 
            left: '50%', 
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 1,
            zIndex: 2
          }}
        >
          {healthQuotes.map((_, index) => {
            const isActive = currentSlide === index || (currentSlide === healthQuotes.length && index === 0);
            return (
              <Box
                key={index}
                onClick={() => {
                  setIsTransitioning(true);
                  setCurrentSlide(index);
                }}
                sx={{
                  width: isActive ? 28 : 8,
                  height: 8,
                  borderRadius: 4,
                  bgcolor: isActive ? 'white' : 'rgba(255,255,255,0.5)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.3)' : 'none',
                  '&:hover': {
                    bgcolor: 'white',
                    transform: 'scale(1.1)'
                  }
                }}
              />
            );
          })}
        </Box>
      </Box>

      <Container maxWidth="xl" sx={{ mt: 3 }}>
        <Grid container spacing={3}>
          {/* Health Status Overview Card */}
          <Grid item xs={12}>
            <Card 
              elevation={0} 
              sx={{ 
                borderRadius: 3,
                boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                overflow: 'hidden'
              }}
            >
              <Box sx={{ 
                background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                p: 2.5
              }}>
                <Typography variant="h5" fontWeight="700" sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Assessment /> Thyroid Health Overview
                </Typography>
              </Box>
              <CardContent sx={{ p: 4 }}>
                <Grid container spacing={3}>
                  {/* Latest Test Results */}
                  <Grid item xs={12}>
                    <Typography variant="h6" fontWeight="600" gutterBottom sx={{ color: '#2c3e50', mb: 2 }}>
                      Latest Test Results
                    </Typography>
                    <Grid container spacing={2}>
                      {Object.entries(latestTests).map(([test, data]) => (
                        <Grid item xs={12} sm={4} key={test}>
                          <Paper 
                            elevation={0}
                            sx={{ 
                              p: 3, 
                              textAlign: 'center',
                              bgcolor: data.status === 'normal' ? '#f1f8f4' : 
                                       data.status === 'high' ? '#fff5f5' : '#fff8e1',
                              border: data.status === 'normal' ? '2px solid #4caf50' : 
                                      data.status === 'high' ? '2px solid #f44336' : '2px solid #ff9800',
                              borderRadius: 2,
                              transition: 'transform 0.2s',
                              '&:hover': {
                                transform: 'translateY(-4px)',
                                boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
                              }
                            }}
                          >
                            <Box sx={{ mb: 1 }}>
                              {getStatusIcon(data.status)}
                            </Box>
                            <Typography variant="h3" fontWeight="700" sx={{ 
                              my: 1.5, 
                              color: data.status === 'normal' ? '#4caf50' : 
                                     data.status === 'high' ? '#f44336' : '#ff9800' 
                            }}>
                              {data.value}
                            </Typography>
                            <Typography variant="h6" fontWeight="600" color="text.primary" gutterBottom>
                              {test}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              {data.unit}
                            </Typography>
                            <Divider sx={{ my: 1.5 }} />
                            <Typography variant="caption" color="text.secondary" fontWeight="500">
                              Normal Range: {data.normalMin} - {data.normalMax}
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                              <Chip 
                                label={data.status.toUpperCase()}
                                size="small"
                                color={getStatusColor(data.status)}
                                sx={{ fontWeight: '600' }}
                              />
                            </Box>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </Grid>

                  {/* Trend Alert */}
                  <Grid item xs={12} md={5}>
                    <Paper elevation={0} sx={{ 
                      p: 3, 
                      bgcolor: trend.color === 'success' ? '#f1f8f4' : 
                               trend.color === 'error' ? '#fff5f5' : '#e3f2fd',
                      borderRadius: 2,
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center'
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        {trend.icon}
                        <Typography variant="h6" fontWeight="600">
                          Trend Analysis
                        </Typography>
                      </Box>
                      <Typography variant="body1" sx={{ fontSize: '1.1rem', lineHeight: 1.6 }}>
                        Your TSH levels are <strong>{trend.direction.toLowerCase()}</strong> over the last 3 months
                      </Typography>
                      {trend.direction === 'Improving' && (
                        <Alert severity="success" sx={{ mt: 2 }}>
                          Keep up the great work! Your treatment is showing positive results.
                        </Alert>
                      )}
                    </Paper>
                  </Grid>

                  {/* TSH Trend Chart */}
                  <Grid item xs={12} md={7}>
                    <Paper elevation={0} sx={{ p: 3, bgcolor: '#fafafa', borderRadius: 2, height: '100%' }}>
                      <Typography variant="h6" fontWeight="600" gutterBottom sx={{ color: '#667eea', display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TrendingUp /> TSH Trend (Last 6 Months)
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                        Normal Range: 0.4 - 4.0 mIU/L
                      </Typography>
                      <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={tshTrendData}>
                          <defs>
                            <linearGradient id="colorTSH" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#667eea" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="#667eea" stopOpacity={0.1}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                          <XAxis 
                            dataKey="month" 
                            tick={{ fontSize: 12 }}
                            stroke="#666"
                          />
                          <YAxis 
                            tick={{ fontSize: 12 }}
                            stroke="#666"
                            label={{ value: 'TSH (mIU/L)', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'white', 
                              border: '1px solid #ddd',
                              borderRadius: 8,
                              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                            }}
                          />
                          <Legend />
                          <Area 
                            type="monotone" 
                            dataKey="TSH" 
                            stroke="#667eea" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorTSH)"
                            name="TSH Level"
                            dot={{ fill: '#667eea', r: 5 }}
                            activeDot={{ r: 7 }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="normal" 
                            stroke="#4caf50" 
                            strokeWidth={2}
                            strokeDasharray="5 5"
                            fill="none"
                            name="Normal Range (Avg)"
                            dot={false}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Alerts and Symptoms Section */}
          <Grid item xs={12} md={6}>
            <Card 
              elevation={0} 
              sx={{ 
                borderRadius: 3,
                boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                height: '100%'
              }}
            >
              <Box sx={{ 
                background: 'linear-gradient(90deg, #ff9800 0%, #f57c00 100%)',
                p: 2.5
              }}>
                <Typography variant="h5" fontWeight="700" sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <NotificationsActive /> Alerts & Reminders
                </Typography>
              </Box>
              <CardContent sx={{ p: 3 }}>
                {alerts.filter(a => a.priority === 'high' || a.priority === 'medium').length > 0 ? (
                  <Box>
                    {alerts.filter(a => a.priority === 'high' || a.priority === 'medium').map((alert, index) => (
                      <Alert 
                        key={index} 
                        severity={alert.type}
                        icon={<NotificationsActive />}
                        sx={{ mb: 2, fontWeight: '500', fontSize: '1rem' }}
                      >
                        {alert.message}
                      </Alert>
                    ))}
                  </Box>
                ) : (
                  <Alert severity="success" icon={<CheckCircle />}>
                    No critical issues detected. Keep up the good work!
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Active Symptoms */}
          <Grid item xs={12} md={6}>
            <Card 
              elevation={0} 
              sx={{ 
                borderRadius: 3,
                boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                height: '100%'
              }}
            >
              <Box sx={{ 
                background: 'linear-gradient(90deg, #f44336 0%, #d32f2f 100%)',
                p: 2.5
              }}>
                <Typography variant="h5" fontWeight="700" sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MedicalServices /> Active Symptoms
                </Typography>
              </Box>
              <CardContent sx={{ p: 3 }}>
                <Paper elevation={0} sx={{ p: 2, bgcolor: '#fafafa', borderRadius: 2 }}>
                  {symptoms.filter(s => s.present).length > 0 ? (
                    <>
                      <List dense>
                        {symptoms.filter(s => s.present).map((symptom, index) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <Error color="error" />
                            </ListItemIcon>
                            <ListItemText 
                              primary={symptom.name}
                              primaryTypographyProps={{ fontWeight: '600', fontSize: '1rem' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                      <Button 
                        variant="contained" 
                        fullWidth 
                        sx={{ 
                          mt: 2,
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          fontWeight: '600',
                          py: 1.5
                        }}
                      >
                        Update Symptoms
                      </Button>
                    </>
                  ) : (
                    <Typography color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
                      No active symptoms reported
                    </Typography>
                  )}
                </Paper>
              </CardContent>
            </Card>
          </Grid>

          {/* Action Plan Section */}
          <Grid item xs={12}>
            <Card 
              elevation={0} 
              sx={{ 
                borderRadius: 3,
                boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
              }}
            >
              <Box sx={{ 
                background: 'linear-gradient(90deg, #4caf50 0%, #388e3c 100%)',
                p: 2.5
              }}>
                <Typography variant="h5" fontWeight="700" sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <EventAvailable /> Your Care Plan
                </Typography>
              </Box>
              <CardContent sx={{ p: 4 }}>
                <Grid container spacing={3}>
                  {/* Next Appointment */}
                  <Grid item xs={12} md={6}>
                    <Paper elevation={0} sx={{ 
                      p: 3, 
                      bgcolor: '#e3f2fd',
                      borderRadius: 3,
                      border: '2px solid #2196f3',
                      height: '100%'
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <CalendarMonth sx={{ fontSize: 40, color: '#1976d2' }} />
                        <Typography variant="h6" fontWeight="600" sx={{ color: '#1976d2' }}>
                          Upcoming Appointment
                        </Typography>
                      </Box>
                      {nextAppointment ? (
                        <Box>
                          <Typography variant="h5" fontWeight="700" sx={{ my: 2, color: '#1976d2' }}>
                            {new Date(nextAppointment.appointmentDate).toLocaleDateString('en-US', {
                              weekday: 'long',
                              month: 'long',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </Typography>
                          <Box sx={{ mb: 2 }}>
                            <Chip 
                              icon={<LocalHospital />} 
                              label={`Dr. ${nextAppointment.doctorName || 'Not Assigned'}`}
                              sx={{ mr: 1, mb: 1, bgcolor: 'white', fontWeight: '600' }}
                            />
                            <Chip 
                              icon={<AccessTime />}
                              label={nextAppointment.appointmentTime || '10:00 AM'}
                              sx={{ bgcolor: 'white', fontWeight: '600' }}
                            />
                          </Box>
                          <Typography variant="body1" color="text.secondary" fontWeight="500">
                            {nextAppointment.appointmentType || 'Follow-up Consultation'}
                          </Typography>
                        </Box>
                      ) : (
                        <Box>
                          <Alert severity="info" sx={{ mb: 2 }}>
                            No upcoming appointment scheduled
                          </Alert>
                          <Button 
                            variant="contained" 
                            fullWidth
                            size="large"
                            sx={{ 
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              fontWeight: '600',
                              py: 1.5,
                              fontSize: '1rem'
                            }}
                            onClick={() => navigate('/patient/book-appointment')}
                            startIcon={<CalendarMonth />}
                          >
                            Book Appointment
                          </Button>
                        </Box>
                      )}
                    </Paper>
                  </Grid>

                  {/* Current Medication */}
                  <Grid item xs={12} md={6}>
                    <Paper elevation={0} sx={{ 
                      p: 3, 
                      bgcolor: '#f3e5f5',
                      borderRadius: 3,
                      border: '2px solid #9c27b0',
                      height: '100%',
                      maxHeight: '400px',
                      overflowY: 'auto'
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Medication sx={{ fontSize: 40, color: '#7b1fa2' }} />
                        <Typography variant="h6" fontWeight="600" sx={{ color: '#7b1fa2' }}>
                          Current Medication
                        </Typography>
                      </Box>
                      {medications.length > 0 ? (
                        medications.map((med, index) => (
                          <Box key={index} sx={{ mb: index < medications.length - 1 ? 3 : 0 }}>
                            <Typography variant="h5" fontWeight="700" sx={{ my: 2, color: '#7b1fa2' }}>
                              {med.name}
                            </Typography>
                            <Chip 
                              label={med.dosage}
                              sx={{ 
                                mb: 2, 
                                bgcolor: 'white', 
                                fontWeight: '700',
                                fontSize: '1rem',
                                height: '36px'
                              }}
                            />
                            <Typography variant="body1" gutterBottom fontWeight="500">
                              <strong>Frequency:</strong> {med.frequency || 'As directed'}
                            </Typography>
                            {med.timing && (
                              <Typography variant="body1" gutterBottom fontWeight="500">
                                <strong>Instructions:</strong> {med.timing}
                              </Typography>
                            )}
                            {med.duration && (
                              <Typography variant="body2" color="text.secondary" gutterBottom>
                                <strong>Duration:</strong> {med.duration}
                              </Typography>
                            )}
                            {index < medications.length - 1 && (
                              <Divider sx={{ mt: 2, bgcolor: 'rgba(123, 31, 162, 0.2)' }} />
                            )}
                          </Box>
                        ))
                      ) : (
                        <Alert severity="info" sx={{ mt: 2 }}>
                          No current medications prescribed. Your medications will appear here once prescribed by your doctor.
                        </Alert>
                      )}
                    </Paper>
                  </Grid>

                  {/* Quick Actions */}
                  <Grid item xs={12}>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" fontWeight="600" gutterBottom sx={{ color: '#2c3e50', mb: 3 }}>
                      Quick Actions
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6} md={3}>
                        <Button
                          variant="outlined"
                          fullWidth
                          size="large"
                          startIcon={<SmartToy />}
                          sx={{ 
                            py: 2,
                            borderWidth: 2,
                            borderRadius: 2,
                            borderColor: '#667eea',
                            color: '#667eea',
                            fontWeight: '600',
                            fontSize: '1rem',
                            transition: 'all 0.3s',
                            '&:hover': {
                              borderWidth: 2,
                              bgcolor: '#667eea',
                              color: 'white',
                              transform: 'translateY(-4px)',
                              boxShadow: '0 8px 16px rgba(102,126,234,0.3)'
                            }
                          }}
                          onClick={() => navigate('/thyroid-chatbot')}
                        >
                          AI Assistant
                        </Button>
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <Button
                          variant="outlined"
                          fullWidth
                          size="large"
                          startIcon={<Assessment />}
                          sx={{ 
                            py: 2,
                            borderWidth: 2,
                            borderRadius: 2,
                            borderColor: '#2196f3',
                            color: '#2196f3',
                            fontWeight: '600',
                            fontSize: '1rem',
                            transition: 'all 0.3s',
                            '&:hover': {
                              borderWidth: 2,
                              bgcolor: '#2196f3',
                              color: 'white',
                              transform: 'translateY(-4px)',
                              boxShadow: '0 8px 16px rgba(33,150,243,0.3)'
                            }
                          }}
                          onClick={() => navigate('/patient/medical-history')}
                        >
                          Medical History
                        </Button>
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <Button
                          variant="outlined"
                          fullWidth
                          size="large"
                          startIcon={<Description />}
                          sx={{ 
                            py: 2,
                            borderWidth: 2,
                            borderRadius: 2,
                            borderColor: '#4caf50',
                            color: '#4caf50',
                            fontWeight: '600',
                            fontSize: '1rem',
                            transition: 'all 0.3s',
                            '&:hover': {
                              borderWidth: 2,
                              bgcolor: '#4caf50',
                              color: 'white',
                              transform: 'translateY(-4px)',
                              boxShadow: '0 8px 16px rgba(76,175,80,0.3)'
                            }
                          }}
                          onClick={() => navigate('/patient/prescriptions')}
                        >
                          Prescriptions
                        </Button>
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <Button
                          variant="outlined"
                          fullWidth
                          size="large"
                          startIcon={<Download />}
                          sx={{ 
                            py: 2,
                            borderWidth: 2,
                            borderRadius: 2,
                            borderColor: '#ff9800',
                            color: '#ff9800',
                            fontWeight: '600',
                            fontSize: '1rem',
                            transition: 'all 0.3s',
                            '&:hover': {
                              borderWidth: 2,
                              bgcolor: '#ff9800',
                              color: 'white',
                              transform: 'translateY(-4px)',
                              boxShadow: '0 8px 16px rgba(255,152,0,0.3)'
                            }
                          }}
                        >
                          Download Reports
                        </Button>
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Dashboard;
