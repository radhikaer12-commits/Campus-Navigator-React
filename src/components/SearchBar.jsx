import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { foodOutlets } from '../data/FoodOutlets';
import SearchFilters from './SearchFilters';
import { useAuth } from '../Context/AuthContext';
import { getProfileStorageKey } from '../utils/profileStorage';

function SearchBar({
    search,
    setSearch,
    setSelectedLocation,
    setIsInfoOpen,
    isFood,
    setOnFood,
    setToastActive,
    setToastContent,
    isSearchBar,
    setSearchBar
}) {
    const { User } = useAuth();
    const searchHistoryKey = getProfileStorageKey('search-history', User);
    const { items: locations, loading, error } = useSelector(state => state.locations);
    const [recentSearches, setRecentSearches] = useState([]);
    const [showRecentSearches, setShowRecentSearches] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const query = search.trim().toLowerCase();

    useEffect(() => {
        try {
            setRecentSearches(JSON.parse(localStorage.getItem(searchHistoryKey) || '[]'));
        } catch {
            setRecentSearches([]);
        }
        setShowRecentSearches(false);
    }, [searchHistoryKey]);

    const matches = query
        ? isFood
            ? foodOutlets.filter(foodOutlet => {
                const outletLocation = locations.find(location =>
                    location.id === (foodOutlet.locationId || foodOutlet.id)
                );
                const outletName = outletLocation?.name || foodOutlet.name;
                return outletName.toLowerCase().includes(query) ||
                    foodOutlet.menu.some(item => item.name.toLowerCase().includes(query));
            })
            : locations.filter(location => {
                const searchableText = [
                    location.name,
                    location.description,
                    location.category,
                    ...(location.facilities || [])
                ].filter(Boolean).join(' ').toLowerCase();

                return searchableText.includes(query);
            })
        : [];

    function loadRecentSearches() {
        const history = JSON.parse(localStorage.getItem(searchHistoryKey) || '[]');
        setRecentSearches(history);
        setShowRecentSearches(true);
    }

    function saveSearch(location) {
        const history = JSON.parse(localStorage.getItem(searchHistoryKey) || '[]');
        const newSearch = {
            id: location.id,
            name: location.name,
            category: location.category || 'food',
            dateTime: new Date().toLocaleString('en-IN')
        };
        const updatedHistory = [
            newSearch,
            ...history.filter(item => item.id !== newSearch.id)
        ].slice(0, 20);

        localStorage.setItem(searchHistoryKey, JSON.stringify(updatedHistory));
    }

    function handleResultClick(result) {
        const location = isFood
            ? locations.find(item => item.id === (result.locationId || result.id))
            : result;

        if (!location) return;

        setSelectedLocation(location);
        setIsInfoOpen(true);
        setSearch(location.name);
        setShowResults(false);
        setShowRecentSearches(false);
        saveSearch(location);
        setToastContent(`Search selected: ${location.name}.`);
        setToastActive(true);
    }

    function handleToggleSearch() {
        const opening = !isSearchBar;
        setSearchBar(opening);
        setShowResults(opening && Boolean(query));
        setShowRecentSearches(false);
    }

    return (
        <div className="search-container">
            <button id="search-toggle-btn" type="button" aria-label="Toggle search"
                aria-expanded={isSearchBar} onClick={handleToggleSearch}>
                <i className="fa-solid fa-magnifying-glass search-icon"></i>
            </button>

            {isSearchBar && (
                <div className="search-bar">
                    <input
                        type="search"
                        id="search"
                        autoFocus
                        aria-label="Search campus locations"
                        placeholder={isFood ? 'Search food...' : 'Search campus locations...'}
                        value={search}
                        onFocus={loadRecentSearches}
                        onChange={event => {
                            setSearch(event.target.value);
                            setShowRecentSearches(false);
                            setShowResults(Boolean(event.target.value.trim()));
                        }}
                    />
                    <SearchFilters
                        setOnFood={setOnFood}
                        setToastContent={setToastContent}
                        setToastActive={setToastActive}
                        isFood={isFood}
                    />
                </div>
            )}

            {showRecentSearches && !query && recentSearches.length > 0 && isSearchBar && (
                <div className="recent-searches">
                    <div className="recent-searches-header">
                        <h4>Recent Searches</h4>
                        <button type="button" onClick={() => {
                            localStorage.removeItem(searchHistoryKey);
                            setRecentSearches([]);
                        }}>Clear</button>
                    </div>
                    {recentSearches.filter(item => isFood
                        ? item.category === 'food'
                        : item.category !== 'food'
                    ).map(item => (
                        <button key={item.id} type="button" className="recent-searches-item"
                            onClick={() => {
                                const location = locations.find(place => place.id === item.id);
                                if (location) handleResultClick(location);
                            }}>
                            <i className="fa-solid fa-clock-rotate-left"></i>
                            <span>{item.name}</span>
                        </button>
                    ))}
                </div>
            )}

            {isSearchBar && showResults && query && (
                <div id="search-results" role="listbox">
                    {loading && <div className="search-message">Loading locations...</div>}
                    {!loading && error && <div className="search-message">Could not load locations.</div>}
                    {!loading && !error && matches.map(result => (
                        <button key={result.id} type="button" role="option"
                            onClick={() => handleResultClick(result)}>
                            {result.name}
                            {isFood && <small> — Food outlet</small>}
                        </button>
                    ))}
                    {!loading && !error && matches.length === 0 && (
                        <div className="search-message">No matching locations found.</div>
                    )}
                </div>
            )}
        </div>
    );
}

export default SearchBar;
