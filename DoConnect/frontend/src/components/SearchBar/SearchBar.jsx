import './SearchBar.css';

const SearchBar = ({ onSearch, value, onChange }) => {
    return (
        <form
            className="uiverse-search-form"
            onSubmit={(e) => { 
                e.preventDefault(); 
                onSearch(); 
            }}
        >
            <button type="submit" aria-label="search">
                <svg width="17" height="16" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="search">
                    <path d="M7.667 12.667A5.333 5.333 0 107.667 2a5.333 5.333 0 000 10.667zM14.334 14l-2.9-2.9" stroke="currentColor" strokeWidth="1.333" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
            </button>
            <input
                className="uiverse-search-input"
                placeholder="Search Questions..."
                required=""
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
            <button className="reset" type="reset" onClick={() => { onChange(''); onSearch(); }}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </form>
    );
};

export default SearchBar;
