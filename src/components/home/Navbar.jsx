// src/components/Navbar.js
import React from 'react';
import { AppBar, Toolbar, Typography, Button, IconButton } from '@mui/material';
import { Link } from 'react-router-dom';
const Navbar = () => {
  return (
    <AppBar position="static" sx={{ backgroundColor: 'white', color: 'black' }}>
      <Toolbar>
        {/* Logo and brand */}
        <IconButton edge="start" sx={{ color: 'black' }} aria-label="menu">
          <img
            src={`${process.env.PUBLIC_URL}/assets/images/Logo.png`} // Correct image path
            alt="LifeBridge Hospital Logo"
            style={{ maxWidth: '50px', maxHeight: '50px', marginRight: '8px', borderRadius: '50%' }} // Round logo with spacing
          />
        </IconButton>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          ThyroCare
        </Typography>

        {/* Navigation buttons */}
        <Button color="inherit" component={Link} to="/login">
          Login
        </Button>
        <Button color="inherit" component={Link} to="/register">
          Register
        </Button>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;

