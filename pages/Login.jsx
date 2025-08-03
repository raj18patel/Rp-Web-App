"use-client";

import {
  useImperativeHandle,
  forwardRef,
  useEffect,
  useRef,
  useState,
} from "react";
import Footer from "./api/footer";
import { useRouter } from "next/router";

import { InputText } from "primereact/inputtext";
import { FloatLabel } from "primereact/floatlabel";

import { Password } from "primereact/password";
import { Divider } from "primereact/divider";

import { InputOtp } from "primereact/inputotp";
import { Button } from "primereact/button";

import { Dialog } from "primereact/dialog";

import { styles } from "./../styles/styles.jsx";

import { Toast } from "primereact/toast";

import axios from "axios";

import {
  apiBaseUrl,
  getAuthenticationBody,
  setAndGetAuthenticationData,
  setAuthenticationCookies,
  Storages,
} from "./../utilities/global";

import { ApiEndpoints } from "./../utilities/constants";

export default function Login() {
  // Business Logic
  const router = useRouter();

  const LoginPage = () => {
    const [msg, setMsg] = useState("");
    const [showDialog, setShowDialog] = useState(false);
    const [forgotDialogVisible, setForgotDialogVisible] = useState(false);
    const [forgotUsername, setForgotUsername] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [enteredOtp, setEnteredOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmedPassword, setConfirmedPassword] = useState("");
    const [apiResult, setApiResult] = useState({});
    const [enteredPassword, setEnteredPassword] = useState(false);
    const [btnLogin, setbtnLogin] = useState(false);

    const [verificationDialogVisible, setVerificationDialogVisible] =
      useState(false);
    const [verificationEmail, setVerificationEmail] = useState("");
    const [Greeting, setGreeting] = useState("Morning!");

    const [userId, setUserId] = useState({
      value: "",
      hasError: false,
    });

    const [isLoading, setIsLoading] = useState(false);

    const userIdRef = useRef(null);
    const passwordRef = useRef(null);
    const vCodeRef = useRef(null);

    const toast = useRef(null);

    const show = (message) => {
      toast.current.show({
        severity: "success",
        summary: "Success",
        detail: message,
        life: 3000,
      });
    };

    const error = (message) => {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: message,
        life: 3000,
      });
    };

    const allowLogin =
      !msg.length && !userId.hasError && enteredOtp.length === 4;

    // Styling
    const loginButtonStyle = allowLogin
      ? "cursor-pointer"
      : "cursor-not-allowed";

    const loginButtonStyle2 = allowLogin
      ? "pointer-events-auto opacity-100"
      : "pointer-events-none opacity-50";

    function detectKeyStroke(e) {
      if (e.key === "Enter") {
        e.preventDefault(); // prevents default key binding of enter key to avoid triggering that function
        e.stopPropagation(); // prevents propagation thereby stopping any other sibling events to trigger

        handleLogin("key");
      }
    }

    const handleClickk = () => {
      if (userId.value.length >= 4) {
        setShowDialog(true);
      }
    };

    async function authenticate() {
      try {
        setIsLoading(true);

        const body = getAuthenticationBody(
          0,
          userId.value,
          newPassword,
          enteredOtp,
          "",
          "",
          ""
        );

        const response = await axios.post(
          apiBaseUrl + ApiEndpoints.authentication2,
          body
        );

        // if (response.data.authentication_code === 0) {
        //   // error("Password is wrong.");
        //   error({ response: { data: "Invalid Password." } });
        //   setForgotDialogVisible(true);
        // }

        if (response.data.authentication_code === 0) {
          setApiResult(response.data);
          //   Storages.Cookie.removeAll();

          setAndGetAuthenticationData(response.data);
          setAuthenticationCookies(response, body, userId.value, "index");

          router.push("/Dashboard");
        }

        if (response.data.authentication_code === 3) {
          error("Please Enter a valid Password!!");
        }

        if (response.data.authentication_code === 5) {
          error(
            "You have exceeded your limit. Please Try again after sometime!!"
          );
        }

        if (response.data.authentication_code === 6) {
          error("Invalid User.");
        }
      } catch (err) {
        console.log(JSON.stringify(err));
        error(err);
      } finally {
        setIsLoading(false);
      }
    }

    const handleLogin = (source) => {
      if (source === "key") {
        authenticate();
      } else {
        if (!msg.length && enteredOtp.length === 4) {
          authenticate();
        }
      }
    };

    const handleAgree = () => {
      setShowDialog(false);
      localStorage.setItem("agreed", true);
      router.push("/dashboard");
    };

    const handleDisagree = () => {
      alert("You must agree to continue.");
    };

    const handleSendOtp = () => {
      if (forgotUsername.length < 4) {
        alert("Enter a valid username or email.");
        return;
      }

      setOtpSent(true);
      alert("OTP sent to your email (simulated)");
    };

    function handleUsername(value) {
      setUserId({ value, hasError: value.length > 0 && value.length < 4 });
    }

    function setGreetings() {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const totalMinutes = hours * 60 + minutes;

      if (totalMinutes > 11 * 60 + 59 && totalMinutes <= 15 * 60 + 59) {
        setGreeting("Afternoon!");
      } else if (totalMinutes > 15 * 60 + 59 && totalMinutes <= 18 * 60 + 59) {
        setGreeting("Evening!");
      } else if (totalMinutes > 18 * 60 + 59) {
        setGreeting("Night!");
      } else {
        setGreeting("Morning!");
      }
    }

    function handlePassword(password) {
      const errors = [];

      if (password?.length < 12) errors.push("12 characters");
      if (!/[A-Z]/.test(password)) errors.push("uppercase letter");
      if (!/[a-z]/.test(password)) errors.push("lowercase letter");
      if (!/[0-9]/.test(password)) errors.push("number");
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(password))
        errors.push("special character");

      // if (errors.length) {
      //   setEnteredPassword(true);
      //   setMsg("Password must include at least " + errors.join(", "));
      // } else {
      //   setMsg("");
      //   setEnteredPassword(false);
      // }
    }

    async function getKey() {
      const body = {
        version: "1.5",
        platform: 3,
      };

      const response = await axios.post(apiBaseUrl + ApiEndpoints.key, body);

      //   if (response.status === 200) {
      //     if (Object.values(response.data).length) {
      //       if ("key" in response.data) {
      //         // Storages.Local.set("Pbck", response.data.key);
      //       }
      //     }
      //   }
    }

    // Hooks
    useEffect(() => {
      setGreetings();

      document.addEventListener("keydown", detectKeyStroke);
      return () => document.removeEventListener("keydown", detectKeyStroke);
    }, []);

    // Main UI
    return (
      <div style={styles.pageContainer}>
        <Toast ref={toast} />
        <div style={styles.card}>
          {/* Logo */}
          <h2
            style={styles.heading}
            fontSize="500px"
            onClick={() => {
              handleUsername("K002");
              setNewPassword("Aa@444444444");
              setEnteredOtp("4400");
            }}
          >
            {Greeting}
          </h2>
          {/* Welcome Message */}
          <h2
            style={styles.heading}
            fontSize="500px"
            onClick={() => {
              handleUsername("K001");
              setNewPassword("Ka@144444444");
              setEnteredOtp("4200");
            }}
          >
            Welcome to My Trading App
          </h2>

          <div style={styles.form}>
            <FloatLabel>
              <InputText
                ref={userIdRef}
                style={{ width: "20rem" }}
                id="username"
                value={userId.value}
                // onChange={handleUsername}
                onChange={(e) => handleUsername(e.target.value)}
                maxLength={12}
                invalid={userId.hasError}
              />
              <label htmlFor="username">Username</label>
            </FloatLabel>
            {/* {userId.hasError ? (
                <p style={{ color: "red" }}>
                  User ID should be minimum 4 characters.
                </p>
              ) : null} */}
            {userId.hasError && (
              <p style={{ color: "red" }}>
                User ID should be minimum 4 characters.
              </p>
            )}

            <FloatLabel>
              <Password
                id="password"
                ref={passwordRef}
                value={newPassword}
                onChange={(e) => {
                  e.preventDefault();
                  setNewPassword(e.target.value);
                  handlePassword(e.target.value);
                }}
                toggleMask
                feedback={false}
                inputClassName="w-full"
                className="w-full"
                maxLength={12}
                pt={{ iconField: { root: { className: "w-full" } } }}
              />
              <label htmlFor="password">Password</label>

              {enteredPassword && <p style={{ color: "red" }}>{msg}</p>}
            </FloatLabel>

            <FloatLabel>
              <InputOtp
                value={enteredOtp}
                itemRef={vCodeRef}
                onChange={(e) => setEnteredOtp(e.value)}
                length={4}
                className="mt-2 "
              />
            </FloatLabel>
          </div>

          {/* Signup Button */}
          <div style={styles.signup}>
            <div className={`w-[109px] h-[50px] ${loginButtonStyle}`}>
              <Button
                className={loginButtonStyle2}
                label="Login"
                loading={isLoading}
                icon="pi pi-check"
                onClick={handleLogin}
              />
            </div>
          </div>

          {/* Forgot Section */}
          <div style={styles.forgot}>
            <p>
              <a href="#" onClick={() => setForgotDialogVisible(true)}>
                Forgot Password?
              </a>{" "}
              |{" "}
              <a href="#" onClick={() => setVerificationDialogVisible(true)}>
                Forgot Verification Code?
              </a>
            </p>
          </div>
        </div>
        <Dialog
          header="Risk & Disclosure Statement"
          visible={showDialog}
          modal
          closable={false}
          style={{ width: "40vw" }}
        >
          <div className="p-text-secondary mb-4" style={{ fontSize: "1rem" }}>
            <p>
              9 out of 10 individual traders in Equity, Futures and Options
              segment incurred net losses.
            </p>
            <p>
              On an average, loss makers registered net trading loss close to
              ₹50,000.
            </p>
            <p>
              Over and above the net trading losses incurred, loss makers
              expended an additional 28% of net trading losses as transaction
              costs.
            </p>
            <p>
              Those making net trading profits incurred between 15% to 50% of
              such profits as transaction cost.
            </p>
          </div>

          <div className="flex justify-content-end gap-2">
            <Button
              label="Disagree"
              severity="danger"
              onClick={handleDisagree}
            />
            <Button label="Agree" onClick={() => handleAgree()} autoFocus />
          </div>
        </Dialog>

        <Dialog
          header="Resend Verification Code"
          visible={verificationDialogVisible}
          style={{ width: "30vw" }}
          modal
          onHide={() => setVerificationDialogVisible(false)}
        >
          <div className="flex flex-col gap-5">
            <p className="mb-3">
              Enter your registered email or mobile number. We’ll send you a new
              verification code.
            </p>

            <InputText
              value={verificationEmail}
              onChange={(e) => setVerificationEmail(e.target.value)}
              placeholder="Email or Phone"
              className="w-full"
            />

            <Button
              label="Resend Code"
              icon="pi pi-send"
              className="w-full"
              onClick={() => {
                // TODO: Replace with actual backend API call
                alert(`Verification code sent to ${verificationEmail}`);
                setVerificationDialogVisible(false);
              }}
            />
          </div>
          <Footer />
        </Dialog>

        <Dialog
          header="Forgot Password"
          visible={forgotDialogVisible}
          onHide={() => setForgotDialogVisible(false)}
          modal
          style={{ width: "30vw" }}
        >
          {!otpSent ? (
            <div className="flex flex-col gap-5">
              <p>Please enter your username or email:</p>
              <InputText
                className="w-full"
                value={forgotUsername}
                onChange={(e) => setForgotUsername(e.target.value)}
                placeholder="Enter username/email"
              />
              <Button
                label="Send OTP"
                onClick={handleSendOtp}
                className="w-full"
              />
              <Footer />
            </div>
          ) : (
            <>
              <p>Enter the OTP sent to your email:</p>
              <InputText
                className="w-full"
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value)}
                placeholder="Enter OTP"
              />

              <p className="mt-3">Enter your new password:</p>
              <Password
                className="w-full"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                toggleMask
                placeholder="New password"
              />
              <p className="mt-3">Confirm password:</p>
              <Password
                className="w-full"
                value={confirmedPassword}
                onChange={(e) => setConfirmedPassword(e.target.value)}
                toggleMask
                placeholder="Confirm password"
              />

              <Button
                label="Reset Password"
                className="mt-4 w-full"
                onClick={() => {
                  if (enteredOtp !== "123456") {
                    alert("Incorrect OTP");
                    return;
                  }
                  if (newPassword !== confirmedPassword) {
                    alert("Passwords do not match");
                    return;
                  }
                  alert("Password reset successful (simulated)");
                  setForgotDialogVisible(false);
                  setOtpSent(false);
                  setForgotUsername("");
                  setEnteredOtp("");
                  setNewPassword("");
                  setConfirmedPassword("");
                }}
              />
            </>
          )}
        </Dialog>
      </div>
    );
  };

  return (
    <>
      <LoginPage />
    </>
  );
}
