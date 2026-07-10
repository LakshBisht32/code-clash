import { useEffect, useRef, useState } from "react";
import Login from "./Login";
import Signup from "./Signup";
import "../styles/auth.css";
import { FaBolt } from "react-icons/fa";

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [prefillUsername, setPrefillUsername] = useState("");
  const [justSignedUp, setJustSignedUp] = useState(false);

  const leftSideRef = useRef(null);

  useEffect(() => {
    leftSideRef.current?.scrollTo(0, 0);
  }, [isLogin]);

  function goToLogin(username) {
    setPrefillUsername(username || "");
    setJustSignedUp(Boolean(username));
    setIsLogin(true);
  }

  return (
    <div className="auth-page">
      <div className="left-side" ref={leftSideRef}>
        <div className="logo">
          <FaBolt className="bolt" />
          <h1>
            Code<span>Clash</span>
          </h1>
        </div>

        {isLogin ? (
          <Login
            changeForm={() => setIsLogin(false)}
            initialUsername={prefillUsername}
            successMessage={justSignedUp ? "Account created! Log in to continue." : ""}
          />
        ) : (
          <Signup changeForm={goToLogin} />
        )}
      </div>

      <div className="right-side">
        <div className="overlay">
          <h1>
            Compete. <span>Solve.</span> Climb.
          </h1>

          <p>Battle with friends.</p>
        </div>
      </div>
    </div>
  );
}

export default Auth;