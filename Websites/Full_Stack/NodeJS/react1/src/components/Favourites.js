import React from "react";

const Favourites = ({ list }) => {
  return (
    <div className="favourites">
      <h2>Favourite Quotes</h2>
      {list.length === 0 ? (
        <p>No Favourite Quotes</p>
      ) : (
        <ul>
          {list.map((quote, index) => (
            <li key={index}>
              <q>{quote.text}</q> — <em>{quote.author}</em>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Favourites;
