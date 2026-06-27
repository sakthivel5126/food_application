import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Search.css";

function Search() {
  const [restaurants, setRestaurants] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [filteredRestaurants, setFilteredRestaurants] = useState([]);

  useEffect(() => {
    fetch("/data/Restaurant.json")
      .then((res) => res.json())
      .then((data) => {
        setRestaurants(data);
        setFilteredRestaurants(data);
      });
  }, []);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchText(value);

    const filtered = restaurants.filter((restaurant) =>
      restaurant.info.name.toLowerCase().includes(value.toLowerCase())
    );

    setFilteredRestaurants(filtered);
  };

  
  const displayedRestaurants = searchText
    ? filteredRestaurants
    : filteredRestaurants.slice(0, 10);

  return (
    <>
      <Navbar />

      <div className="search-container">
        <h1>Search Restaurants</h1>

        <input
          type="text"
          placeholder="Search Restaurant..."
          value={searchText}
          onChange={handleSearch}
          className="search-input"
        />

      
        <h2>
          {searchText ? "Search Results" : "Top Restaurants"}
        </h2>

        <div className="restaurant-container">
          {displayedRestaurants.length > 0 ? (
            displayedRestaurants.map((restaurant) => (
              <div className="search-card" key={restaurant.info.id}>
                <h3>{restaurant.info.name}</h3>
                <span className="rating">
                   {restaurant.info.avgRating}
                </span>
              </div>
            ))
          ) : (
            <h2 className="not-found">No Restaurants Found</h2>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
}

export default Search;