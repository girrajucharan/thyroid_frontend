import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Card,
  CardContent,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Save,
  Settings as SettingsIcon,
  Notifications,
  Security,
} from '@mui/icons-material';

const Settings = () => {
  const [settings, setSettings] = useState({
    // Notifications
    emailNotifications: true,
    smsNotifications: false,
    appointmentReminders: true,
    
    // Profile
    hospitalName: 'LifeBridge Hospital',
    adminEmail: 'admin@hospital.com',
    phoneNumber: '+1-555-0123',
    address: '123 Medical Center Drive',
    
    // System
    maintenanceMode: false,
    autoBackup: true,
    sessionTimeout: 30,
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const handleInputChange = (field) => (event) => {
    setSettings({
      ...settings,
      [field]: event.target.value,
    });
  };

  const handleSwitchChange = (field) => (event) => {
    setSettings({
      ...settings,
      [field]: event.target.checked,
    });
  };

  const handleSaveSettings = () => {
    // TODO: Implement API call to save settings
    setSnackbar({
      open: true,
      message: 'Settings saved successfully!',
      severity: 'success',
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Box sx={{ padding: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: 3 }}>
        <SettingsIcon sx={{ fontSize: 32, marginRight: 2, color: '#2980B9' }} />
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          Settings
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Hospital Information */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ marginBottom: 2, fontWeight: 600 }}>
                Hospital Information
              </Typography>
              <Divider sx={{ marginBottom: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Hospital Name"
                    value={settings.hospitalName}
                    onChange={handleInputChange('hospitalName')}
                    variant="outlined"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Admin Email"
                    type="email"
                    value={settings.adminEmail}
                    onChange={handleInputChange('adminEmail')}
                    variant="outlined"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    value={settings.phoneNumber}
                    onChange={handleInputChange('phoneNumber')}
                    variant="outlined"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Address"
                    value={settings.address}
                    onChange={handleInputChange('address')}
                    variant="outlined"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Notification Settings */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: 2 }}>
                <Notifications sx={{ marginRight: 1, color: '#2980B9' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Notifications
                </Typography>
              </Box>
              <Divider sx={{ marginBottom: 2 }} />
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.emailNotifications}
                    onChange={handleSwitchChange('emailNotifications')}
                    color="primary"
                  />
                }
                label="Email Notifications"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.smsNotifications}
                    onChange={handleSwitchChange('smsNotifications')}
                    color="primary"
                  />
                }
                label="SMS Notifications"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.appointmentReminders}
                    onChange={handleSwitchChange('appointmentReminders')}
                    color="primary"
                  />
                }
                label="Appointment Reminders"
              />
            </CardContent>
          </Card>
        </Grid>

        {/* System Settings */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: 2 }}>
                <Security sx={{ marginRight: 1, color: '#2980B9' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  System Settings
                </Typography>
              </Box>
              <Divider sx={{ marginBottom: 2 }} />
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.maintenanceMode}
                    onChange={handleSwitchChange('maintenanceMode')}
                    color="warning"
                  />
                }
                label="Maintenance Mode"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.autoBackup}
                    onChange={handleSwitchChange('autoBackup')}
                    color="primary"
                  />
                }
                label="Automatic Backup"
              />
              <TextField
                fullWidth
                label="Session Timeout (minutes)"
                type="number"
                value={settings.sessionTimeout}
                onChange={handleInputChange('sessionTimeout')}
                variant="outlined"
                sx={{ marginTop: 2 }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Save Button */}
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              startIcon={<Save />}
              onClick={handleSaveSettings}
              sx={{
                backgroundColor: '#2980B9',
                '&:hover': { backgroundColor: '#1F6391' },
                paddingX: 4,
                paddingY: 1.5,
                fontSize: '1rem',
              }}
            >
              Save Settings
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Settings;
