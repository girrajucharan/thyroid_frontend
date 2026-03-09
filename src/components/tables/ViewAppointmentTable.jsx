import React, { useEffect, useState } from "react";
import {
  TextField,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  InputAdornment,
  Alert,
  Snackbar,
  Chip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

function ViewAppointmentTable() {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [currentAppointment, setCurrentAppointment] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      // Mock data for now - replace with actual API call
      const mockAppointments = [
        {
          id: 1,
          patientName: "John Smith",
          doctorName: "Dr. Jane Doe",
          appointmentDate: "2026-02-20",
          timeSlot: "10:00",
          reason: "Regular checkup",
          status: "Scheduled"
        },
        {
          id: 2,
          patientName: "Mary Johnson",
          doctorName: "Dr. Bob Wilson",
          appointmentDate: "2026-02-21",
          timeSlot: "14:30",
          reason: "Follow-up consultation",
          status: "Scheduled"
        },
        {
          id: 3,
          patientName: "David Brown",
          doctorName: "Dr. Alice Cooper",
          appointmentDate: "2026-02-18",
          timeSlot: "09:00",
          reason: "Blood test results",
          status: "Completed"
        },
      ];
      setAppointments(mockAppointments);
      setFilteredAppointments(mockAppointments);
    } catch (error) {
      setErrorMessage("Failed to load appointments");
      setShowError(true);
    }
  };

  useEffect(() => {
    const filtered = appointments.filter(
      (appointment) =>
        appointment.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        appointment.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        appointment.status.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredAppointments(filtered);
  }, [searchTerm, appointments]);

  const handleViewDetails = (appointment) => {
    setCurrentAppointment(appointment);
    setShowModal(true);
  };

  const handleCancelAppointment = async (id) => {
    try {
      // Mock cancellation - replace with actual API call
      const updatedAppointments = appointments.map(apt => 
        apt.id === id ? { ...apt, status: "Cancelled" } : apt
      );
      setAppointments(updatedAppointments);
      setSuccessMessage("Appointment cancelled successfully");
      setShowSuccess(true);
      setShowModal(false);
    } catch (error) {
      setErrorMessage("Failed to cancel appointment");
      setShowError(true);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Scheduled":
        return "primary";
      case "Completed":
        return "success";
      case "Cancelled":
        return "error";
      default:
        return "default";
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>View Appointments</h2>
      
      <TextField
        variant="outlined"
        placeholder="Search by patient, doctor, or status"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: "20px", width: "100%", maxWidth: "500px" }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow style={{ backgroundColor: "#f5f5f5" }}>
              <TableCell><strong>ID</strong></TableCell>
              <TableCell><strong>Patient Name</strong></TableCell>
              <TableCell><strong>Doctor Name</strong></TableCell>
              <TableCell><strong>Date</strong></TableCell>
              <TableCell><strong>Time</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredAppointments.length > 0 ? (
              filteredAppointments.map((appointment) => (
                <TableRow key={appointment.id}>
                  <TableCell>{appointment.id}</TableCell>
                  <TableCell>{appointment.patientName}</TableCell>
                  <TableCell>{appointment.doctorName}</TableCell>
                  <TableCell>{appointment.appointmentDate}</TableCell>
                  <TableCell>{appointment.timeSlot}</TableCell>
                  <TableCell>
                    <Chip 
                      label={appointment.status} 
                      color={getStatusColor(appointment.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      color="primary"
                      size="small"
                      onClick={() => handleViewDetails(appointment)}
                    >
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No appointments found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* View Details Modal */}
      <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Appointment Details</DialogTitle>
        <DialogContent>
          {currentAppointment && (
            <div style={{ padding: "10px" }}>
              <p><strong>ID:</strong> {currentAppointment.id}</p>
              <p><strong>Patient:</strong> {currentAppointment.patientName}</p>
              <p><strong>Doctor:</strong> {currentAppointment.doctorName}</p>
              <p><strong>Date:</strong> {currentAppointment.appointmentDate}</p>
              <p><strong>Time:</strong> {currentAppointment.timeSlot}</p>
              <p><strong>Reason:</strong> {currentAppointment.reason}</p>
              <p>
                <strong>Status:</strong>{" "}
                <Chip 
                  label={currentAppointment.status} 
                  color={getStatusColor(currentAppointment.status)}
                  size="small"
                />
              </p>
            </div>
          )}
        </DialogContent>
        <DialogActions>
          {currentAppointment && currentAppointment.status === "Scheduled" && (
            <Button
              onClick={() => handleCancelAppointment(currentAppointment.id)}
              color="error"
              variant="contained"
            >
              Cancel Appointment
            </Button>
          )}
          <Button onClick={() => setShowModal(false)} variant="outlined">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success Snackbar */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={3000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert onClose={() => setShowSuccess(false)} severity="success">
          {successMessage}
        </Alert>
      </Snackbar>

      {/* Error Snackbar */}
      <Snackbar
        open={showError}
        autoHideDuration={3000}
        onClose={() => setShowError(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert onClose={() => setShowError(false)} severity="error">
          {errorMessage}
        </Alert>
      </Snackbar>
    </div>
  );
}

export default ViewAppointmentTable;
