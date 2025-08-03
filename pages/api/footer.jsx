import { styles } from "./../../styles/styles";

export default function Footer() {
  return (
    <>
      <p style={styles.marketInfo}>
        <strong>About NSE & BSE:</strong>
        <br />
        NSE (National Stock Exchange) and BSE (Bombay Stock Exchange) are the
        primary stock exchanges in India. Stay updated with live data to make
        informed trading decisions.
      </p>

      <div style={styles.terms}>
        <p>
          By continuing, you agree to our <a href="#">Terms & Conditions</a> and{" "}
          <a href="#">Privacy Policy</a>.
        </p>
      </div>
    </>
  );
}
