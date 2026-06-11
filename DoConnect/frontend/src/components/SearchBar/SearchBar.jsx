import './SearchBar.css';

const SearchBar = ({ onSearch, value, onChange }) => {
    return (
        <form
            className="searchbar-wrapper premium-search"
            onSubmit={(e) => {
                e.preventDefault();
                onSearch();
            }}
        >
            <div className="searchbar-icon-left">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
            </div>
            
            <input
                className="searchbar-input"
                type="text"
                placeholder="What do you want to learn today?"
                aria-label="search questions"
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />

            {value && (
                <button
                    type="button"
                    className="searchbar-clear-btn"
                    onClick={() => {
                        onChange('');
                        // We can call onSearch here if we want immediate feedback on clear
                        setTimeout(() => onSearch(), 0);
                    }}
                    aria-label="clear search"
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>
            )}

            <button type="submit" className="searchbar-submit-btn" aria-label="submit search">
                Search
            </button>
        </form>
    );
};

export default SearchBar;
