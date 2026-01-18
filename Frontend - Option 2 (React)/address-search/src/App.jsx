import { useState } from "react";
import "./App.css";

function App() {
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedAddresses, setSelectedAddresses] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);


  const fetchSuggestions = async (text) => {
    if (text.length < 3) {
      setSuggestions([]);
      return;
    }

    try {
      const res = await fetch(
        `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/suggest?f=json&text=${encodeURIComponent(text)}&countryCode=BGR`
      );
      const data = await res.json();
      setSuggestions(data.suggestions || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleInput = (e) => {
    const val = e.target.value;
    setInputValue(val);
    fetchSuggestions(val);
  };

  const handleSelect = (text) => {
    setInputValue(text);
    setSelectedAddresses([...selectedAddresses, text]);
    setSuggestions([]); 
  };

  const handleKeyDown = (e) => {
  if (!suggestions.length) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    setSelectedIndex((prev) => (prev + 1) % suggestions.length);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    setSelectedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
  } else if (e.key === "Enter") {
    e.preventDefault();
    if (selectedIndex >= 0) handleSelect(suggestions[selectedIndex].text);
  }
};

  const clearSelectedAddresses = () => {
    setInputValue("");
    setSuggestions([]);
    setSelectedAddresses([]);
  };

  return (
    <div className="container">
      <h1>Търсене на адреси</h1>
      <input
        type="text"
        value={inputValue}
        placeholder="Въведете адрес..."
        onChange={handleInput}
        onKeyDown={handleKeyDown}
      />
      {suggestions.length > 0 && (
        <ul className="suggestions-list">
          {suggestions.map((s, idx) => (
            <li key={s.magicKey} 
            className={idx === selectedIndex ? "active" : ""}
            onClick={() => handleSelect(s.text)}>
              {s.text}
            </li>
          ))}
        </ul>
      )}

       {selectedAddresses.length > 0 && (
        <div className="results-section">
          {selectedAddresses.map((addr, idx) => (
            <div key={idx} className="result-item">
              {addr}
            </div>
          ))}
        </div>
      )}

      <button onClick={clearSelectedAddresses} className="clear-btn">
            Изчисти
          </button>
    </div>
  );
}

export default App;


