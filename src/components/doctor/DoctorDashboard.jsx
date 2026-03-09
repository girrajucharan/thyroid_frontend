import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  Card, 
  CardContent,
  Chip,
  Button,
  List,
  ListItem,
  Avatar,
  Divider,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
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
  People,
  CalendarMonth,
  TrendingUp,
  AccessTime,
  CheckCircle,
  Schedule,
} from '@mui/icons-material';
import { getDoctorDashboardStats } from '../../services/doctorService';

const DoctorDashboard = () => {
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    completedToday: 0,
    pendingAppointments: 0,
  });
  const [weeklyAppointments, setWeeklyAppointments] = useState([]);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDoctorStats();
  }, []);

  const fetchDoctorStats = async () => {
    try {
      setLoading(true);
      console.log('📊 Fetching doctor dashboard statistics...');
      const data = await getDoctorDashboardStats();
      console.log('✅ Dashboard stats received:', data);
      
      // Update stats
      setStats({
        todayAppointments: data.todayAppointments || 0,
        totalPatients: data.totalPatients || 0,
        completedToday: data.completedToday || 0,
        pendingAppointments: data.pendingAppointments || 0,
      });
      
      // Update weekly appointments
      if (data.weeklyAppointments && data.weeklyAppointments.length > 0) {
        setWeeklyAppointments(data.weeklyAppointments);
      }
      
      // Update today's appointments
      if (data.todayAppointmentList && data.todayAppointmentList.length > 0) {
        const formattedAppointments = data.todayAppointmentList.map(apt => ({
          time: apt.timeSlot || 'N/A',
          patient: apt.patientName || 'N/A',
          type: apt.reason || 'Consultation',
          status: apt.status ? apt.status.toLowerCase() : 'pending'
        }));
        setTodayAppointments(formattedAppointments);
      }
      
      setError('');
    } catch (err) {
      console.error('❌ Error fetching dashboard stats:', err);
      setError('Failed to load dashboard statistics: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Keep these for charts that don't have dynamic data yet
  // Patient distribution by condition (mock data - can be replaced later)
  const patientConditions = [
    { name: 'Hypothyroidism', value: 65, color: '#4caf50' },
    { name: 'Hyperthyroidism', value: 25, color: '#ff9800' },
    { name: 'Thyroid Nodules', value: 15, color: '#2196f3' },
    { name: 'Thyroiditis', value: 10, color: '#f44336' },
    { name: 'Others', value: 5, color: '#9c27b0' },
  ];

  // Monthly patient trends
  const monthlyPatients = [
    { month: 'Jan', newPatients: 12, followUps: 45 },
    { month: 'Feb', newPatients: 15, followUps: 52 },
    { month: 'Mar', newPatients: 18, followUps: 58 },
    { month: 'Apr', newPatients: 14, followUps: 62 },
    { month: 'May', newPatients: 20, followUps: 68 },
    { month: 'Jun', newPatients: 22, followUps: 74 },
  ];

  // Appointment time slots distribution
  const timeSlotData = [
    { slot: '9-11 AM', count: 25 },
    { slot: '11-1 PM', count: 32 },
    { slot: '2-4 PM', count: 28 },
    { slot: '4-6 PM', count: 35 },
  ];

  const StatCard = ({ title, value, subtitle, icon: Icon, color, gradient }) => (
    <Card 
      sx={{ 
        height: '100%',
        background: gradient || color,
        color: 'white',
        transition: 'transform 0.3s',
        '&:hover': {
          transform: 'scale(1.05)',
        }
      }}
    >
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h3" fontWeight="bold" sx={{ mb: 1 }}>
              {value}
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9 }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" sx={{ opacity: 0.7, mt: 0.5 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Icon sx={{ fontSize: 56, opacity: 0.7 }} />
        </Box>
      </CardContent>
    </Card>
  );

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'success';
      case 'in-progress': return 'warning';
      case 'pending': return 'default';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return <CheckCircle fontSize="small" />;
      case 'in-progress': return <AccessTime fontSize="small" />;
      case 'pending': return <Schedule fontSize="small" />;
      default: return null;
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
      <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
        Doctor Dashboard
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today's Appointments"
            value={stats.todayAppointments}
            subtitle={`${stats.pendingAppointments} pending`}
            icon={CalendarMonth}
            gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Patients"
            value={stats.totalPatients}
            subtitle="Under your care"
            icon={People}
            gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Completed Today"
            value={stats.completedToday}
            subtitle={`${Math.round((stats.completedToday/stats.todayAppointments)*100)}% completion rate`}
            icon={CheckCircle}
            gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Patient Satisfaction"
            value="4.8/5"
            subtitle="Based on 89 reviews"
            icon={TrendingUp}
            gradient="linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
          />
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3}>
        {/* Weekly Appointments Trend */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Weekly Appointments Overview
            </Typography>
            {weeklyAppointments.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={weeklyAppointments}>
                  <defs>
                    <linearGradient id="colorAppointments" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#667eea" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#667eea" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4caf50" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#4caf50" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="appointments" 
                  stroke="#667eea" 
                  fillOpacity={1} 
                  fill="url(#colorAppointments)"
                  name="Total Appointments"
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#4caf50" 
                  fillOpacity={1} 
                  fill="url(#colorCompleted)"
                  name="Completed"
                />
              </AreaChart>
            </ResponsiveContainer>
            ) : (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <Alert severity="info">No appointment data available for the past week</Alert>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Patient Distribution */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Patients by Condition
            </Typography>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={patientConditions}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {patientConditions.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Monthly Patient Trends */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Monthly Patient Trends
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyPatients}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="newPatients" 
                  stroke="#2196f3" 
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  name="New Patients"
                />
                <Line 
                  type="monotone" 
                  dataKey="followUps" 
                  stroke="#4caf50" 
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  name="Follow-ups"
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Time Slot Distribution */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Popular Time Slots
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={timeSlotData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="slot" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#667eea" name="Appointments" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Today's Schedule */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold" sx={{ mb: 2 }}>
              Today's Schedule
            </Typography>
            {todayAppointments.length > 0 ? (
              <List>
                {todayAppointments.map((apt, index) => (
                <React.Fragment key={index}>
                  <ListItem
                    sx={{
                      bgcolor: apt.status === 'in-progress' ? '#fff3e0' : 'transparent',
                      borderRadius: 1,
                      mb: 1,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2 }}>
                      <Avatar sx={{ bgcolor: '#667eea', width: 48, height: 48 }}>
                        {apt.patient.split(' ').map(n => n[0]).join('')}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle1" fontWeight="600">
                          {apt.patient}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {apt.type}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'center', minWidth: 100 }}>
                        <Typography variant="body1" fontWeight="600">
                          {apt.time}
                        </Typography>
                      </Box>
                      <Chip 
                        icon={getStatusIcon(apt.status)}
                        label={apt.status.replace('-', ' ').toUpperCase()}
                        color={getStatusColor(apt.status)}
                        size="small"
                        sx={{ minWidth: 120 }}
                      />
                      {apt.status === 'pending' && (
                        <Button 
                          variant="contained" 
                          size="small"
                          sx={{ 
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          }}
                        >
                          Start Consultation
                        </Button>
                      )}
                    </Box>
                  </ListItem>
                  {index < todayAppointments.length - 1 && <Divider sx={{ my: 1 }} />}
                </React.Fragment>
              ))}
            </List>
            ) : (
              <Alert severity="info">No appointments scheduled for today</Alert>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DoctorDashboard;
