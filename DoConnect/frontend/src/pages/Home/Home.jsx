import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getQuestions } from '../../services/questionService';
import SearchBar from '../../components/SearchBar/SearchBar';
import QuestionCard from '../../components/QuestionCard/QuestionCard';
import { Alert } from '@mui/material';
import './Home.css';

// ─── Home Page ─────────────────────────────────────────────────────────────────
const Home = () => {
    // Get auth token state from context
    const { token } = useContext(AuthContext);

    // React States for holding list of questions and search query text
    const [questions, setQuestions] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Fetch approved questions list from backend database using service layer
    const fetchQuestions = async () => {
        try {
            const data = await getQuestions(searchQuery);
            setQuestions(data);
        } catch (error) {
            console.error("Failed to fetch questions:", error);
        }
    };

    // Reload questions whenever search query text is updated
    useEffect(() => {
        fetchQuestions();
    }, [searchQuery]);

    return (
        <div className="home-page">
            {/* Show Welcome banner if the user/admin is logged out */}
            {!token && (
                <Alert
                    severity="info"
                    sx={{
                        mb: 3,
                        borderRadius: '4px',
                        '& .MuiAlert-message': { width: '100%', textAlign: 'center' }
                    }}
                >
                    Welcome to DoConnect, please <Link to="/register" style={{ fontWeight: 600, color: '#244a72' }}>register</Link> or <Link to="/login" style={{ fontWeight: 600, color: '#004085' }}>login</Link>.
                </Alert>
            )}

            <h1 className="home-title">
                Latest Questions
            </h1>

            {/* Reusable Search Bar Component */}
            <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                onSearch={fetchQuestions}
            />

            {/* Questions Feed List */}
            <div className="home-questions-list">
                {questions.length === 0 ? (
                    <p className="home-empty">
                        No approved questions found matching your search.
                    </p>
                ) : (
                    questions.map(q => (
                        <QuestionCard
                            key={q._id}
                            question={q}
                            linkTo={`/question/${q._id}`} // Link to details view
                        />
                    ))
                )}
            </div>
        </div>
    );
};

export default Home;