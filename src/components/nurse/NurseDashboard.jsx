import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  Card, 
  CardContent,
  Chip,
  List,
  ListItem,
  Avatar,
  Divider,
} from '@mui/material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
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
  Medication,
  Assignment,
  CheckCircle,
  Warning,
  AccessTime,
} from '@mui/icons-material';

const NurseDashboard = () => {
  const [stats, setStats] = useState({
    patientsAssigned: 0,
    tasksCompleted: 0,
    medicationsGiven: 0,
    vitalsRecorded: 0,
  });

  useEffect(() => {
    fetchNurseStats();
  }, []);

  const fetchNurseStats = async () => {
    // TODO: Replace with actual API call
    setStats({
      patientsAssigned: 15,
      tasksCompleted: 28,
      medicationsGiven: 45,
      vitalsRecorded: 60,
    });
  };

  // Daily tasks completion
  const dailyTasks = [
    { time: '06:00', completed: 5, pending: 2, total: 7 },
    { time: '09:00', completed: 8, pending: 3, total: 11 },
    { time: '12:00', completed: 12, pending: 2, total: 14 },
    { time: '15:00', completed: 15, pending: 4, total: 19 },
    { time: '18:00', completed: 20, pending: 2, total: 22 },
    { time: '21:00', completed: 24, pending: 1, total: 25 },
  ];

  // Patient status distribution
  const patientStatus = [
    { name: 'Stable', value: 60, color: '#4caf50' },
    { name: 'Monitoring', value: 25, color: '#ff9800' },
    { name: 'Critical', value: 10, color: '#f44336' },
    { name: 'Discharged', value: 5, color: '#2196f3' },
  ];

  // Weekly medication distribution
  const weeklyMeds = [
    { day: 'Mon', medications: 42, missed: 2 },
    { day: 'Tue', medications: 45, missed: 1 },
    { day: 'Wed', medications: 48, missed: 3 },
    { day: 'Thu', medications: 44, missed: 2 },
    { day: 'Fri', medications: 46, missed: 1 },
    { day: 'Sat', medications: 40, missed: 2 },
    { day: 'Sun', medications: 38, missed: 1 },
  ];

  // Task categories distribution
  const taskCategories = [
    { category: 'Vitals Check', count: 25 },
    { category: 'Medications', count: 35 },
    { category: 'Wound Care', count: 15 },
    { category: 'Patient Care', count: 20 },
    { category: 'Documentation', count: 18 },
  ];

  // Current tasks
  const currentTasks = [
    { patient: 'John Smith', room: '201A', task: 'Administer medication', priority: 'high', time: '10:00 AM' },
    { patient: 'Emma Wilson', room: '203B', task: 'Vital signs check', priority: 'medium', time: '10:30 AM' },
    { patient: 'Michael Brown', room: '205C', task: 'Wound dressing', priority: 'high', time: '11:00 AM' },
    { patient: 'Sarah Johnson', room: '207A', task: 'Blood glucose test', priority: 'medium', time: '11:30 AM' },
    { patient: 'James Davis', room: '209B', task: 'IV monitoring', priority: 'low', time: '12:00 PM' },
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

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const getPriorityIcon = (priority) => {
    switch(priority) {
      case 'high': return <Warning fontSize="small" />;
      case 'medium': return <AccessTime fontSize="small" />;
      case 'low': return <CheckCircle fontSize="small" />;
      default: return null;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
        Nurse Dashboard
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Patients Assigned"
            value={stats.patientsAssigned}
            subtitle="Under your care"
            icon={People}
            gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tasks Completed"
            value={stats.tasksCompleted}
            subtitle="Today"
            icon={Assignment}
            gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Medications Given"
            value={stats.medicationsGiven}
            subtitle="This week"
            icon={Medication}
            gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Vitals Recorded"
            value={stats.vitalsRecorded}
            subtitle="This week"
            icon={LocalHospital}
            gradient="linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
          />
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3}>
        {/* Daily Task Completion */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Daily Task Completion Progress
            </Typography>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={dailyTasks}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#4caf50" 
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  name="Completed Tasks"
                />
                <Line 
                  type="monotone" 
                  dataKey="pending" 
                  stroke="#ff9800" 
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  name="Pending Tasks"
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Patient Status Distribution */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Patient Status
            </Typography>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={patientStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {patientStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Weekly Medication Distribution */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Weekly Medication Administration
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyMeds}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="medications" fill="#667eea" name="Administered" />
                <Bar dataKey="missed" fill="#f44336" name="Missed" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Task Categories */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
              Tasks by Category
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={taskCategories} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="category" type="category" width={120} />
                <Tooltip />
                <Bar dataKey="count" fill="#4facfe" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Current Tasks */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold" sx={{ mb: 2 }}>
              Current Tasks
            </Typography>
            <List>
              {currentTasks.map((task, index) => (
                <React.Fragment key={index}>
                  <ListItem
                    sx={{
                      bgcolor: task.priority === 'high' ? '#ffebee' : 'transparent',
                      borderRadius: 1,
                      mb: 1,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2 }}>
                      <Avatar sx={{ bgcolor: '#667eea', width: 48, height: 48 }}>
                        {task.patient.split(' ').map(n => n[0]).join('')}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle1" fontWeight="600">
                          {task.patient}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Room {task.room} • {task.task}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'center', minWidth: 100 }}>
                        <Typography variant="body1" fontWeight="600">
                          {task.time}
                        </Typography>
                      </Box>
                      <Chip 
                        icon={getPriorityIcon(task.priority)}
                        label={task.priority.toUpperCase()}
                        color={getPriorityColor(task.priority)}
                        size="small"
                        sx={{ minWidth: 100 }}
                      />
                    </Box>
                  </ListItem>
                  {index < currentTasks.length - 1 && <Divider sx={{ my: 1 }} />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default NurseDashboard;
