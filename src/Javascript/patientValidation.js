export const validatePatientRegistration = (patientData, isUpdate = false) => {
  const errors = {};

  // Validate First Name
  if (!patientData.firstName) {
    errors.firstName = "First name is required";
  } else if (patientData.firstName.length < 2 || patientData.firstName.length > 50) {
    errors.firstName = "First name should be between 2 to 50 characters";
  }

  // Validate Last Name
  if (!patientData.lastName) {
    errors.lastName = "Last name is required";
  } else if (patientData.lastName.length < 2 || patientData.lastName.length > 50) {
    errors.lastName = "Last name should be between 2 to 50 characters";
  }

  // Validate Email
  if (!patientData.email) {
    errors.email = "Email is required";
  } else if (!/\S+@\S+\.\S+/.test(patientData.email)) {
    errors.email = "Email is invalid";
  }

  // Validate Phone Number
  if (!patientData.phoneNumber) {
    errors.phoneNumber = "Phone number is required";
  } else if (!/^\d{10}$/.test(patientData.phoneNumber)) {
    errors.phoneNumber = "Phone number must be 10 digits";
  }

  // Skip password validation during updates
  if (!isUpdate) {
    if (!patientData.password) {
      errors.password = "Password is required";
    } else if (patientData.password.length < 6) {
      errors.password = "Password should be at least 6 characters long";
    }
  }

  // Validate Gender
  if (!patientData.gender) errors.gender = "Gender is required";

  // Validate Date of Birth
  if (!patientData.dateOfBirth) errors.dateOfBirth = "Date of Birth is required";

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
};
