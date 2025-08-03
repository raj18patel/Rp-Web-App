import React, { useState } from "react";

export default function CustomForm() {
  const [userId, setUserId] = useState({ value: "", hasError: false });
  const [newPassword, setNewPassword] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");

  const handleUsername = (value) => {
    setUserId((s) => ({
      ...s,
      value,
      hasError: value.length < 4,
    }));
  };

  const handleOtpChange = (e) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && value.length <= 4) {
      setEnteredOtp(value);
    }
  };

  return (
    <div style={styles.form}>
      {/* Username Field */}
      <div style={styles.fieldWrapper}>
        <label htmlFor="username">Username</label>
        <input
          type="text"
          id="username"
          value={userId.value}
          onChange={(e) => handleUsername(e.target.value)}
          style={styles.input}
        />
        {userId.hasError && (
          <p style={styles.error}>User ID should be minimum 4 characters.</p>
        )}
      </div>

      {/* Password Field */}
      <div style={styles.fieldWrapper}>
        <label htmlFor="password">Password</label>
        <input
          type="password"
          id="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          style={styles.password}
        />
      </div>

      {/* OTP Field */}
      <div style={styles.fieldWrapper}>
        <label htmlFor="otp">OTP</label>
        <input
          type="text"
          id="otp"
          value={enteredOtp}
          onChange={handleOtpChange}
          style={styles.otp}
        />
      </div>
    </div>
  );
}

const styles = {
  form: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "20px",
  },
  fieldWrapper: {
    display: "flex",
    flexDirection: "column",
    marginBottom: "20px",
  },
  input: {
    width: "20rem",
    padding: "8px",
    fontSize: "14px",
    marginTop: "5px",
  },
  password: {
    width: "20rem",
    padding: "8px",
    fontSize: "14px",
    marginTop: "5px",
  },
  otp: {
    width: "20rem",
    padding: "8px",
    fontSize: "14px",
    marginTop: "5px",
  },
  error: {
    color: "red",
    fontSize: "13px",
    marginTop: "5px",
  },
};
