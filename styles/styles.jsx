export const styles = {
  pageContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    //   backgroundColor: "#6fdef7",
    backgroundImage: `url('https://merehead.com/blog/wp-content/uploads/Forex-trading-website.jpg')`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    height: "100vh",
    width: "100%",
  },
  card: {
    backgroundColor: "#ffffff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
    width: "100%",
    maxWidth: "400px",
  },
  logo: {
    textAlign: "center",
    marginBottom: "20px",
  },
  heading: {
    textAlign: "center",
    marginBottom: "20px",
    color: "#333",
    fontSize: "25px", // ✅ Not "500px" unless you want it HUGE!
    fontFamily: "Arial, sans-serif", // ✅ You can change to any font
    fontWeight: "bold",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "25px",
    width: "320px",
  },
  signup: {
    textAlign: "center",
    marginTop: "20px",
    width: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  signupButton: {
    padding: "10px 20px",
    backgroundColor: "#1976d2",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "16px",
  },
  forgot: {
    marginTop: "20px",
    fontSize: "14px",
    textAlign: "center",
    color: "#666",
  },
  marketInfo: {
    marginTop: "10px",
  },
  terms: {
    fontSize: "13px",
    textAlign: "center",
    color: "#999",
    marginTop: "20px",
  },
};
