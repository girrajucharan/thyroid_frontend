import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Grid, Card, CardContent } from '@mui/material';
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
  LocalHospital,
  CalendarMonth,
  MedicalServices,
  TrendingUp,
  Accessible,
} from '@mui/icons-material';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointments: 0,
    totalDepartments: 0,
    activePatients: 0,
    todayAppointments: 0,
  });

  useEffect(() => {
    // Fetch actual data from backend
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    // TODO: Replace with actual API calls
    // For now, using dummy data
    setStats({
      totalPatients: 1247,
      totalDoctors: 45,
      totalAppointments: 3856,
      totalDepartments: 12,
      activePatients: 892,
      todayAppointments: 28,
    });
  };

  // Sample data for monthly trends
  const monthlyData = [
    { month: 'Jan', patients: 98, appointments: 245, revenue: 45000 },
    { month: 'Feb', patients: 112, appointments: 289, revenue: 52000 },
    { month: 'Mar', patients: 125, appointments: 312, revenue: 58000 },
    { month: 'Apr', patients: 108, appointments: 276, revenue: 49000 },
    { month: 'May', patients: 139, appointments: 345, revenue: 64000 },
    { month: 'Jun', patients: 156, appointments: 398, revenue: 71000 },
  ];

  // Department distribution
  const departmentData = [
    { name: 'Cardiology', value: 450, color: '#0088FE' },
    { name: 'Neurology', value: 380, color: '#00C49F' },
    { name: 'ENT', value: 320, color: '#FFBB28' },
    { name: 'Pediatrics', value: 290, color: '#FF8042' },
    { name: 'General', value: 560, color: '#8884D8' },
    { name: 'Others', value: 200, color: '#82ca9d' },
  ];

  // Doctor specialization
  const doctorSpecialization = [
    { specialization: 'Cardiologist', count: 8 },
    { specialization: 'Neurologist', count: 6 },
    { specialization: 'ENT Specialist', count: 7 },
    { specialization: 'Pediatrician', count: 10 },
    { specialization: 'General Physician', count: 14 },
  ];

  // Appointment status distribution
  const appointmentStatusData = [
    { name: 'Confirmed', value: 65, color: '#4caf50' },
    { name: 'Pending', value: 20, color: '#ff9800' },
    { name: 'Cancelled', value: 10, color: '#f44336' },
    { name: 'Completed', value: 5, color: '#2196f3' },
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

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
        Hospital Analytics Dashboard
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total Patients"
            value={stats.totalPatients}
            subtitle={`${stats.activePatients} active patients`}
            icon={People}
            gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total Doctors"
            value={stats.totalDoctors}
            subtitle="Across all departments"
            icon={LocalHospital}
            gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total Appointments"
            value={stats.totalAppointments}
            subtitle={`${stats.todayAppointments} today`}
            icon={CalendarMonth}
            gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Departments"
            value={stats.totalDepartments}
            subtitle="Specialized departments"
            icon={MedicalServices}
            gradient="linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Patient Growth"
            value="+12.5%"
            subtitle="Compared to last month"
            icon={TrendingUp}
            gradient="linear-gradient(135deg, #fa709a 0%, #fee140 100%)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Bed Occupancy"
            value="78%"
            subtitle="156/200 beds occupied"
            icon={Accessible}
            gradient="linear-gradient(135deg, #30cfd0 0%, #330867 100%)"
          />
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3}>
        {/* Monthly Trends */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Monthly Performance Trends
            </Typography>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAppointments" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#82ca9d" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="patients" stroke="#8884d8" fillOpacity={1} fill="url(#colorPatients)" />
                <Area type="monotone" dataKey="appointments" stroke="#82ca9d" fillOpacity={1} fill="url(#colorAppointments)" />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Department Distribution */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Patient Distribution by Department
            </Typography>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={departmentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Doctor Specialization */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Doctors by Specialization
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={doctorSpecialization} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="specialization" type="category" width={120} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Appointment Status */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Current Appointment Status
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={appointmentStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={90}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {appointmentStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Revenue Trends */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Revenue Trends
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#ffc658" 
                  strokeWidth={3}
                  dot={{ r: 6 }}
                  name="Revenue ($)"
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboard;
