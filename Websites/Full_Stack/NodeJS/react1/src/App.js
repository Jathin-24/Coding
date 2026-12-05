// import React,{useState} from "react";
// import './App.css'


// function Count(){
//   const [count,setCount] = useState(0);
//   return (
//     <div>
//       <h1>Conter</h1>
//       <button onClick={() => setCount(count + 1)}>Increment</button>
//       </div>
//   )
// }





// function Light(){
//   const[isOn,setIsOn] = useState(false);
//   return (
//     <div>
//       <h1>The Light is {isOn ?"ON":"OFF"}</h1>
//       <button onClick={() => setIsOn(!isOn)}>
//         {isOn ? "Turn Off" : "Turn On"}
//       </button>
//     </div>
//   )
// }



// function Light() {
//   const[text,setText] = useState("Hello World");
//   const[submit,setSubmit] = useState("");
//   return (
//     <div>
//       <input text={text} onChange={(e) => setText(e.target.value)} />
//       <button onClick={() => setSubmit(text)}>Submit</button>
//       <p>You Typed:{submit}</p>
//       </div>
//   );
// }


// const questions = [
//   {
//     question: "What is your name?",
//     options: ["Mongo", "Mean", "moogooes"],
//     answer: "Mongo",
//   },
//   {
//     question: "Which is a JS framework?",
//     options: ["Mongo", "Mean", "moogooes"],
//     answer: "Mean",
//   },
//   {
//     question: "Which is not a database?",
//     options: ["Mongo", "Mean", "moogooes"],
//     answer: "moogooes",
//   },
// ];

// function App() {
//   const [index, setIndex] = useState(0);
//   const [score, setScore] = useState(0);
//   const [result, setResult] = useState(false);

//   const handleClick = (selected) => {
//     if (selected === questions[index].answer) {
//       setScore(score + 1);
//     }
//     const next = index + 1;
//     if (next < questions.length) {
//       setIndex(next);
//     } else {
//       setResult(true);
//     }
//   };

//   return (
//     <div className="container">
//     <div style={{ padding: "20px", fontFamily: "Arial" }}>
//       {!result ? (
//         <div>
//           <h2>Question: {index + 1} of {questions.length}</h2>
//           <h3>{questions[index].question}</h3>
//           {questions[index].options.map((option, i) => (
//             <button
//               key={i}
//               onClick={() => handleClick(option)}
//               style={{
//                 display: "block",
//                 margin: "5px",
//                 padding: "10px",
//                 // backgroundColor: "blue",
//                 border: "1px solid #ccc",
//                 borderRadius: "5px",
//                 cursor: "pointer"
//               }}
//             >
//               {option}
//             </button>
//           ))}
//         </div>
//       ) : (
//         <div id="result">
//           <h2>Quiz Completed!</h2>
//           <h3>Your Score: {score} out of {questions.length}</h3>
//         </div>
//       )}
//     </div>
//     </div>
//   );
// }

// export default App;
import React, { useState, useEffect } from "react";
import Quotebox from "./components/Quotebox";
import Favorites from "./components/Favourites";
import quotes from "./data/Data";

function App() {
  const [quote, setQuote] = useState({});
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);

    const savedFavs = JSON.parse(localStorage.getItem("favorites")) || [];
    setFavorites(savedFavs);
  }, []);

  const getRandomQuote = () => {
    const random = Math.floor(Math.random() * quotes.length);
    setQuote(quotes[random]);
  };

  const speakQuote = () => {
    const msg = new SpeechSynthesisUtterance(`${quote.text} by ${quote.author}`);
    window.speechSynthesis.speak(msg);
  };

  const saveFavorite = () => {
    if (!favorites.some(fav => fav.text === quote.text && fav.author === quote.author)) {
      const updatedFavorites = [...favorites, quote];
      setFavorites(updatedFavorites);
      localStorage.setItem("favorites", JSON.stringify(updatedFavorites));
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1>Motivational Quotes</h1>
      {quote && (
        <Quotebox
          quote={quote}
          onNext={getRandomQuote}
          onSpeak={speakQuote}
          onSave={saveFavorite}
        />
      )}
      <Favorites list={favorites} />
    </div>
  );
}

export default App;
