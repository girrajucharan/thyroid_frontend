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
} from "@mui/material";
import {
  Dashboard,
  CalendarMonth,
  People,
  Assessment,
  Settings,
} from "@mui/icons-material";
import DoctorDashboard from "../components/doctor/DoctorDashboard";
import DoctorAppointments from "../components/doctor/DoctorAppointments";
import MyPatients from "../components/doctor/MyPatients";
import UploadReports from "../components/doctor/UploadReports";
import LogoutButton from "./LogoutButton";
import { useNavigate } from "react-router-dom";
import { fetchDoctorProfile } from "../services/doctorService";

function DoctorProfile() {
  const [userData, setUserData] = useState({});
  const [activeComponent, setActiveComponent] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Fetch doctor data
  const getDoctorData = useCallback(async () => {
    try {
      const data = await fetchDoctorProfile();
      setUserData(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching doctor data:", err);
      setError("Failed to load doctor data. Please log in again.");
      sessionStorage.clear();
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    getDoctorData();
  }, [getDoctorData]);

  const handleSidebarClick = (component) => {
    setActiveComponent(component);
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
            ThyroCare - Doctor Portal
          </Typography>
          <Box display="flex" alignItems="center">
            <img
              src="https://cdn-icons-png.flaticon.com/512/2785/2785482.png"
              alt="Doctor"
              className="profile-img"
              style={{
                borderRadius: "50%",
                width: 40,
                height: 40,
                marginRight: "8px",
              }}
            />
            <Typography variant="body1" sx={{ marginRight: "16px" }}>
              Dr. {userData.firstName} {userData.lastName}
            </Typography>
            <LogoutButton />
          </Box>
        </Toolbar>
      </AppBar>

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
          <List sx={{ top: 50 }}>
            <ListItem
              button
              onClick={() => handleSidebarClick("dashboard")}
              sx={{
                backgroundColor:
                  activeComponent === "dashboard" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
              }}
            >
              <ListItemIcon>
                <Dashboard style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="Dashboard" />
            </ListItem>
            <ListItem
              button
              onClick={() => handleSidebarClick("appointments")}
              sx={{
                backgroundColor:
                  activeComponent === "appointments" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
              }}
            >
              <ListItemIcon>
                <CalendarMonth style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="Appointments" />
            </ListItem>
            <ListItem
              button
              onClick={() => handleSidebarClick("patients")}
              sx={{
                backgroundColor:
                  activeComponent === "patients" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
              }}
            >
              <ListItemIcon>
                <People style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="My Patients" />
            </ListItem>
            <ListItem
              button
              onClick={() => handleSidebarClick("reports")}
              sx={{
                backgroundColor:
                  activeComponent === "reports" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
              }}
            >
              <ListItemIcon>
                <Assessment style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="Reports" />
            </ListItem>
            <ListItem
              button
              onClick={() => handleSidebarClick("settings")}
              sx={{
                backgroundColor:
                  activeComponent === "settings" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
              }}
            >
              <ListItemIcon>
                <Settings style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="Settings" />
            </ListItem>
          </List>
        </Drawer>

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            marginLeft: "240px",
            padding: "16px",
          }}
        >
          <Container maxWidth={activeComponent === "dashboard" ? "xl" : "lg"}>
            {activeComponent === "dashboard" && <DoctorDashboard />}
            {activeComponent === "appointments" && <DoctorAppointments />}
            {activeComponent === "patients" && <MyPatients />}
            {activeComponent === "reports" && <UploadReports />}
            {activeComponent === "settings" && (
              <Typography variant="h5">Settings Component - Coming Soon</Typography>
            )}
          </Container>
        </Box>
      </Box>
    </div>
  );
}

export default DoctorProfile;
