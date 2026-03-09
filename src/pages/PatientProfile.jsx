import React, { useEffect, useState, useCallback } from "react";
import {
  AppBar,
  Box,
  Container,
  CssBaseline,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Alert,
  Divider,
} from "@mui/material";
import {
  Home,
  Person,
  CalendarToday,
  SmartToy,
  NotificationsActive,
  Description,
} from "@mui/icons-material";
import Dashboard from "../components/patient/Dashboard";
import PatientDetails from "../components/patient/PatientDetails";
import BookAppointment from "../components/patient/BookAppointment";
import ViewAppointments from "../components/patient/ViewAppointments";
import ViewReports from "../components/patient/ViewReports";
import ThyroidChatbot from "./ThyroidChatbot";
import { useNavigate } from "react-router-dom";
import { fetchPatientDetails } from "../services/patientService";

function PatientProfile() {
  const [userData, setUserData] = useState({});
  const [activeComponent, setActiveComponent] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const navigate = useNavigate();

  // Alerts data
  const alerts = [
    { type: 'warning', message: 'TSH level is out of normal range', priority: 'high' },
    { type: 'info', message: 'Next test due in 15 days', priority: 'medium' },
    { type: 'success', message: 'Medication adherence: 95%', priority: 'low' },
  ];

  // Fetch patient data from the backend using the service function
  const getPatientData = useCallback(async () => {
    try {
      const data = await fetchPatientDetails();
      setUserData(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching patient data:", err);
      setError("Failed to load patient data. Please log in again.");
      sessionStorage.clear();
      navigate("/LifeBridgeHospital/login");
    }
  }, [navigate]);

  useEffect(() => {
    getPatientData();
  }, [getPatientData]);


  const handleSidebarClick = (component) => {
    setActiveComponent(component);
  };

  const handleNotificationClick = (event) => {
    setNotificationAnchor(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchor(null);
  };

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography color="error">{error}</Typography>;

  return (
    <div>
      <CssBaseline />
      {/* Top Navbar */}
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            ThyroCare
          </Typography>
          <Box display="flex" alignItems="center">
            <img
              src="https://cdn1.iconfinder.com/data/icons/doctor-5/100/01-1Patient_1-1024.png"
              alt="Patient"
              className="profile-img"
              style={{
                borderRadius: "50%",
                width: 40,
                height: 40,
                marginRight: "8px",
              }}
            />
            <Typography variant="body1" sx={{ marginRight: "16px" }}>
              {userData.firstName} {userData.lastName}
            </Typography>
            <IconButton 
              color="inherit" 
              onClick={handleNotificationClick}
              sx={{ marginRight: "8px" }}
            >
              <Badge badgeContent={alerts.length} color="error">
                <NotificationsActive />
              </Badge>
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Notification Menu */}
      <Menu
        anchorEl={notificationAnchor}
        open={Boolean(notificationAnchor)}
        onClose={handleNotificationClose}
        PaperProps={{
          sx: {
            width: 350,
            maxHeight: 400,
          },
        }}
      >
        <Box sx={{ p: 2, pb: 1 }}>
          <Typography variant="h6" fontWeight="bold">
            🔔 Alerts & Notifications
          </Typography>
        </Box>
        <Divider />
        <Box sx={{ p: 1 }}>
          {alerts.map((alert, index) => (
            <MenuItem key={index} sx={{ whiteSpace: 'normal', py: 1 }} onClick={handleNotificationClose}>
              <Alert 
                severity={alert.type}
                icon={<NotificationsActive />}
                sx={{ width: '100%', mb: index < alerts.length - 1 ? 1 : 0 }}
              >
                {alert.message}
              </Alert>
            </MenuItem>
          ))}
        </Box>
      </Menu>

      {/* Sidebar and Main Content Layout */}
      <Box sx={{ display: "flex" }}>
        {/* Sidebar */}
        <Drawer
          variant="permanent"
          sx={{
            width: 240,
            flexShrink: 0,
            position: "fixed",
            "& .MuiDrawer-paper": {
              width: 240,
              boxSizing: "border-box",
              height: "100vh",
              backgroundColor: "#2C3E50",
              color: "#fff",
            },
          }}
        >
          <List sx={{top:50}}>
            <ListItem
              onClick={() => handleSidebarClick("dashboard")}
              sx={{
                backgroundColor:
                  activeComponent === "dashboard" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
                cursor: "pointer",
              }}
            >
              <ListItemIcon>
                <Home style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="Dashboard" />
            </ListItem>

            <ListItem
              onClick={() => handleSidebarClick("profile")}
              sx={{
                backgroundColor:
                  activeComponent === "profile" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
                cursor: "pointer",
              }}
            >
              <ListItemIcon>
                <Person style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="Patient Profile" />
            </ListItem>

            <ListItem
              onClick={() => handleSidebarClick("book-appointment")}
              sx={{
                backgroundColor:
                  activeComponent === "book-appointment" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
                cursor: "pointer",
              }}
            >
              <ListItemIcon>
                <CalendarToday style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="Book Appointment" />
            </ListItem>

            <ListItem
              onClick={() => handleSidebarClick("view-appointments")}
              sx={{
                backgroundColor:
                  activeComponent === "view-appointments" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
                cursor: "pointer",
              }}
            >
              <ListItemIcon>
                <CalendarToday style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="View Appointments" />
            </ListItem>

            <ListItem
              onClick={() => handleSidebarClick("my-reports")}
              sx={{
                backgroundColor:
                  activeComponent === "my-reports" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
                cursor: "pointer",
              }}
            >
              <ListItemIcon>
                <Description style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="My Reports" />
            </ListItem>

            <ListItem
              onClick={() => handleSidebarClick("thyroid-chatbot")}
              sx={{
                backgroundColor:
                  activeComponent === "thyroid-chatbot" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
                cursor: "pointer",
              }}
            >
              <ListItemIcon>
                <SmartToy style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="Thyroid Assistant" />
            </ListItem>
          </List>
        </Drawer>

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            marginLeft: "240px",
            padding: activeComponent === "dashboard" ? "0" : "16px",
          }}
        >
          <Container maxWidth="xl" sx={{ maxWidth: activeComponent === "dashboard" ? "100% !important" : "lg" }}>
            {activeComponent === "dashboard" && <Dashboard />}
            {activeComponent === "profile" && <PatientDetails userData={userData} />}
            {activeComponent === "book-appointment" && <BookAppointment />}
            {activeComponent === "view-appointments" && <ViewAppointments />}
            {activeComponent === "my-reports" && <ViewReports />}
            {activeComponent === "thyroid-chatbot" && <ThyroidChatbot />}
          </Container>
        </Box>
      </Box>
    </div>
  );
}

export default PatientProfile;
