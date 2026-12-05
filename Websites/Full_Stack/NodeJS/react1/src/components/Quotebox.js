import React from 'react';
import '../App.css';

const Quotebox = ({ quote, onNext, onSpeak, onSave }) => {
  const bg = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNTA_HMOOO1F3btNoq31FSfmVCsVNDm3mNvQ&s';

  return (
    <div
      className='quote-box'
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '40px',
        borderRadius: '8px',
        color: '#fff',
      }}
    >
      <div className='quote-content'>
        <p style={{ fontSize: '1.5em' }}>"{quote?.text || 'No quote available'}"</p>
        <p className="author">— {quote?.author || 'Unknown'}</p>
        <div className="btns" style={{ marginTop: '20px' }}>
          <button onClick={onSpeak}>Speak</button>
          <button onClick={onSave}>Save</button>
          <button onClick={onNext}>Next</button>
        </div>
      </div>
    </div>
  );
};

export default Quotebox;
