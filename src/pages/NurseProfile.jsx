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
  Assignment,
  People,
  LocalHospital,
  Settings,
} from "@mui/icons-material";
import NurseDashboard from "../components/nurse/NurseDashboard";
import LogoutButton from "./LogoutButton";
import { useNavigate } from "react-router-dom";

function NurseProfile() {
  const [userData, setUserData] = useState({});
  const [activeComponent, setActiveComponent] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Fetch nurse data
  const getNurseData = useCallback(async () => {
    try {
      // TODO: Implement fetchNurseProfile service function
      const storedData = JSON.parse(sessionStorage.getItem("userData") || "{}");
      setUserData(storedData);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching nurse data:", err);
      setError("Failed to load nurse data. Please log in again.");
      sessionStorage.clear();
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    getNurseData();
  }, [getNurseData]);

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
            ThyroCare - Nurse Portal
          </Typography>
          <Box display="flex" alignItems="center">
            <img
              src="https://cdn-icons-png.flaticon.com/512/2785/2785491.png"
              alt="Nurse"
              className="profile-img"
              style={{
                borderRadius: "50%",
                width: 40,
                height: 40,
                marginRight: "8px",
              }}
            />
            <Typography variant="body1" sx={{ marginRight: "16px" }}>
              {userData.firstName || "Nurse"} {userData.lastName || "Alice"}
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
              onClick={() => handleSidebarClick("tasks")}
              sx={{
                backgroundColor:
                  activeComponent === "tasks" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
              }}
            >
              <ListItemIcon>
                <Assignment style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="My Tasks" />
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
              <ListItemText primary="Assigned Patients" />
            </ListItem>
            <ListItem
              button
              onClick={() => handleSidebarClick("vitals")}
              sx={{
                backgroundColor:
                  activeComponent === "vitals" ? "#2980B9" : "transparent",
                "&:hover": { backgroundColor: "#34495E" },
              }}
            >
              <ListItemIcon>
                <LocalHospital style={{ color: "#fff" }} />
              </ListItemIcon>
              <ListItemText primary="Vitals & Records" />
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
          <Container maxWidth={activeComponent === "dashboard" ? "xl" : "md"}>
            {activeComponent === "dashboard" && <NurseDashboard />}
            {activeComponent === "tasks" && (
              <Typography variant="h5">Tasks Component - Coming Soon</Typography>
            )}
            {activeComponent === "patients" && (
              <Typography variant="h5">Patients Component - Coming Soon</Typography>
            )}
            {activeComponent === "vitals" && (
              <Typography variant="h5">Vitals Component - Coming Soon</Typography>
            )}
            {activeComponent === "settings" && (
              <Typography variant="h5">Settings Component - Coming Soon</Typography>
            )}
          </Container>
        </Box>
      </Box>
    </div>
  );
}

export default NurseProfile;
