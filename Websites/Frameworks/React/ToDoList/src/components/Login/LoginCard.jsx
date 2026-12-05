import React from "react";
import "/src/pages/Login.css";
import { Link } from "react-router-dom";

const LoginCard = () => {
  return (
    <div>
      <div className="login-card-container">
        <div>
          <h1 className="heading underline">ToDoList Login</h1>
        </div>
        <form action="">
          <input className="login-input" type="text" placeholder="Username" />
          <input
            className="login-input"
            type="password"
            placeholder="Password"
          />
          <Link to={"/"}>
            <button className="login-button" type="submit">
              Login
            </button>
          </Link>
        </form>
      </div>
    </div>
  );
};

export default LoginCard;
