document.addEventListener("DOMContentLoaded", () => {
  const loading = document.getElementById("loading");
  const input = document.getElementById("addressInput");
  const suggestionsList = document.getElementById("suggestions");
  const resultsDiv = document.getElementById("results");

  let timeout = null;
  let selectedIndex = -1;

  input.addEventListener("input", function () {
    clearTimeout(timeout);
    const text = input.value.trim();

    if (text.length < 3) {
      suggestionsList.innerHTML = "";
      loading.style.display = "none";
      suggestionsList.classList.remove("show");
      return;
    }
    timeout = setTimeout(() => {
      fetchSuggestions(text);
    }, 300);
  });

  input.addEventListener("keydown", (e) => {
  const items = suggestionsList.querySelectorAll("li");
  if (!items.length) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    selectedIndex = (selectedIndex + 1) % items.length;
    updateActiveItem(items);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    selectedIndex = (selectedIndex - 1 + items.length) % items.length;
    updateActiveItem(items);
  } else if (e.key === "Enter") {
    e.preventDefault();
    if (selectedIndex >= 0) {
      items[selectedIndex].click();
      selectedIndex = -1;
    }
  }
});

function updateActiveItem(items) {
  items.forEach((item, i) => {
    item.classList.toggle("active", i === selectedIndex);
  });
  if (selectedIndex >= 0) {
    items[selectedIndex].scrollIntoView({ block: "nearest" });
  }
}

  function fetchSuggestions(text) {
    loading.style.display = "block";
    let query =
      text.includes("Bulgaria") || text.includes("България")
        ? text
        : `${text}, Bulgaria`;

    const url = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/suggest?f=json&text=${encodeURIComponent(query)}&countryCode=BGR`;
    fetch(url)
      .then((response) => response.json())
      .then((data) => {
        loading.style.display = "none";

        suggestionsList.innerHTML = "";

        if (!data.suggestions) return;

        data.suggestions.forEach((suggestion) => {
          const li = document.createElement("li");
          li.textContent = suggestion.text;
          li.dataset.magicKey = suggestion.magicKey;

           li.setAttribute("role", "option");

          li.addEventListener("click", () => {
            input.value = suggestion.text;
            suggestionsList.innerHTML = "";
            fetchResults(suggestion.magicKey, suggestion.text);

             input.setAttribute("aria-expanded", false);
          });
          suggestionsList.appendChild(li);
        });
        suggestionsList.classList.add("show");

        input.setAttribute("aria-expanded", suggestionsList.children.length > 0);
      })
      .catch((error) => {
        loading.style.display = "none";
        console.error("Error fetching suggestions:", error);
      });
  }

  function fetchResults(magicKey, text) {
    let query =
      text.includes("Bulgaria") || text.includes("България")
        ? text
        : `${text}, Bulgaria`;

    const url = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&SingleLine=${encodeURIComponent(query)}&magicKey=${encodeURIComponent(magicKey)}&countryCode=BGR`;

    fetch(url)
      .then((response) => response.json())
      .then((data) => {
        resultsDiv.innerHTML = "";

        if (!data.candidates || data.candidates.length === 0) {
          resultsDiv.textContent = "Няма намерени резултати.";
          return;
        }

        data.candidates.forEach((c) => {
          const div = document.createElement("div");
          div.className = "result-item";
          div.innerHTML = `
          <strong>${c.address}</strong><br/>
          Точност: ${c.score}
        `;

          resultsDiv.appendChild(div);
        });
      })
      .catch((error) => {
        console.error("Error fetching results:", error);
      });
  }

  document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-section")) { 
    suggestionsList.innerHTML = "";  
    resultsDiv.innerHTML = "";             
    loading.style.display = "none";  
    suggestionsList.classList.remove("show");
    selectedIndex = -1;   
  }
})
});
