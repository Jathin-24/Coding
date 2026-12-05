import React, { useEffect, useRef, useState } from "react";
import "./chat.css";
import EmojiPicker from "emoji-picker-react";

export const Chat = () => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  const endRef = useRef(null);

 useEffect(()=>{
    endRef.current.scrollIntoView({ behavior: "smooth" });
 },[])
  

  const handleEmoji = (e) => {
    setMessage((prevState) => prevState + e.emoji);
    setOpen(false);
  };
  return (
    <div className="chat">
      <div className="top">
        <div className="user">
          <img src="./avatar.png" alt="" />
          <div className="texts">
            <span>Mr.Monster</span>
            <p>Lorem ipsum dolor sit amet</p>
          </div>
        </div>
        <div className="icons">
          <img src="./phone.png" alt="" />
          <img src="./video.png" alt="" />
          <img src="./info.png" alt="" />
        </div>
      </div>
      <div className="center">
        <div className="message">
          <img src="./avatar.png" alt="" />
          <div className="texts">
            <p>Lorem ipsum, dolor sit amet consectetur adipisicing elit. Doloremque deleniti sequi eveniet labore perspiciatis saepe corrupti adipisci repudiandae quidem quos.</p>
            <span>1 min ago</span>
          </div>
        </div>
        <div className="message own">
          <div className="texts">
            <img src="https://encrypted-tbn1.gstatic.com/images?q=tbn:ANd9GcQOKTv4sbtJXGKdaEEFuWIcvyVmZYKJMf7_OgyF_oB5n7dYaKg6uIs1MATyOjKW7pvhGr2ayA4pK3A6Isf5MIf45VErDQDFqvjqvIKJCAjqww" alt="" />
            <p>Lorem ipsum, dolor sit amet consectetur adipisicing elit. Doloremque deleniti sequi eveniet labore perspiciatis saepe corrupti adipisci repudiandae quidem quos.</p>
            <span>1 min ago</span>
          </div>
        </div>
        <div className="message">
          <img src="./avatar.png" alt="" />
          <div className="texts">
            <p>Lorem ipsum, dolor sit amet consectetur adipisicing elit. Doloremque deleniti sequi eveniet labore perspiciatis saepe corrupti adipisci repudiandae quidem quos.</p>
            <span>1 min ago</span>
          </div>
        </div>
        <div className="message own">
          <div className="texts">
            <p>Lorem ipsum, dolor sit amet consectetur adipisicing elit. Doloremque deleniti sequi eveniet labore perspiciatis saepe corrupti adipisci repudiandae quidem quos.</p>
            <span>1 min ago</span>
          </div>
        </div>
        <div className="message">
          <img src="./avatar.png" alt="" />
          <div className="texts">
            <p>Lorem ipsum, dolor sit amet consectetur adipisicing elit. Doloremque deleniti sequi eveniet labore perspiciatis saepe corrupti adipisci repudiandae quidem quos.</p>
            <span>1 min ago</span>
          </div>
        </div>
        <div className="message own">
          <div className="texts">
            <p>Lorem ipsum, dolor sit amet consectetur adipisicing elit. Doloremque deleniti sequi eveniet labore perspiciatis saepe corrupti adipisci repudiandae quidem quos.</p>
            <span>1 min ago</span>
          </div>
        </div>
        <div className="message">
          <img src="./avatar.png" alt="" />
          <div className="texts">
            <p>Lorem ipsum, dolor sit amet consectetur adipisicing elit. Doloremque deleniti sequi eveniet labore perspiciatis saepe corrupti adipisci repudiandae quidem quos.</p>
            <span>1 min ago</span>
          </div>
        </div>
        <div className="message own">
          <div className="texts">
            <p>Lorem ipsum, dolor sit amet consectetur adipisicing elit. Doloremque deleniti sequi eveniet labore perspiciatis saepe corrupti adipisci repudiandae quidem quos.</p>
            <span>1 min ago</span>
          </div>
        </div>
        <div ref={endRef}></div>
      </div>
      <div className="bottom">
        <div className="icons">
          <img src="./img.png" alt="" />
          <img src="./camera.png" alt="" />
          <img src="./mic.png" alt="" />
        </div>
        <input
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <div className="emoji">
          <img src="./emoji.png" alt="" onClick={() => setOpen(!open)} />
          <div className="picker">
            <EmojiPicker open={open} onEmojiClick={handleEmoji} />
          </div>
        </div>
        <button className="sendbutton">Send</button>
      </div>
    </div>
  );
};
