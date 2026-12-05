import React, { useState } from "react";
import "./login.css";
export const Login = () => {

    const [avatar,setAvatar] = useState({
        file:null,
        url:""
    })

    const handleAvatar = e =>{
        if(e.target.files[0])
        {
            setAvatar({
                file:e.target.files[0],
                url:URL.createObjectURL(e.target.files[0])
            })
        }
    }

    const handleLogin = e => {
        e.preventDefault();
        
        }

  return (
    <div className="login">
      <div className="item">
        <h2>Welcome back,</h2>
        <form action="">
          <input type="email" placeholder="Email" name="email" />
          <input type="password" name="password" id="" placeholder="Password" />
          <button>Sign In</button>
        </form>
      </div>
      <div className="seperator"></div>
      <div className="item">
        <h2>Create an Account</h2>
        <form action="" onSubmit={handleLogin}>
          <label htmlFor="file">
            <img src={avatar.url || './avatar.png'} alt="" />
            Upload an image</label>
          <input type="file" name="" id="file" style={{ display: "none" }} onChange={handleAvatar} />
          <input type="text" name="username" id="" placeholder="Username" />
          <input type="email" placeholder="Email" name="email" />
          <input type="password" name="password" id="" placeholder="Password" />
          <button>Sign Up</button>
        </form>
      </div>
    </div>
  );
};
