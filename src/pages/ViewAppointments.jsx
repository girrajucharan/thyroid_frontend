import React from 'react';
import { Container, Box } from '@mui/material';
import ViewAppointmentTable from '../components/tables/ViewAppointmentTable';

const ViewAppointments = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        <ViewAppointmentTable />
      </Box>
    </Container>
  );
};

export default ViewAppointments;
