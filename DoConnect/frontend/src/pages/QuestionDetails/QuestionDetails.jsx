import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getQuestionById } from '../../services/questionService';
import { getAnswersForQuestion, createAnswer, likeAnswer, commentAnswer } from '../../services/answerService';
import QuestionCard from '../../components/QuestionCard/QuestionCard';
import AnswerCard from '../../components/AnswerCard/AnswerCard';
import { TextField, Button, Alert } from '@mui/material';
import './QuestionDetails.css';

// ─── Question Details & Answers Page ──────────────────────────────────────────
const QuestionDetails = () => {
    // Extract question ID from URL route parameters
    const { id } = useParams();
    // Get login token from global Authentication Context
    const { token } = useContext(AuthContext);

    // React States for managing UI data and feedback messages
    const [question, setQuestion] = useState(null);
    const [answers, setAnswers] = useState([]);
    const [newAnswer, setNewAnswer] = useState('');
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // Load details for the specific question and its answers
    const fetchData = async () => {
        try {
            const qData = await getQuestionById(id);
            setQuestion(qData);
            const aData = await getAnswersForQuestion(id);
            setAnswers(aData);
        } catch (error) {
            console.error("Failed to fetch details:", error);
        }
    };

    // Fetch details automatically when the component mounts or question ID changes
    useEffect(() => {
        fetchData();
    }, [id]);

    // Handle submitting a new answer form
    const handleAnswerSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        try {
            await createAnswer({ body: newAnswer, questionId: id });
            setNewAnswer('');
            setSuccessMessage("Answer submitted successfully and is pending admin approval.");
            fetchData(); // Reload details to reflect changes
        } catch (error) {
            const msg = error.response?.data?.message || "Failed to post answer";
            setError(msg);
            console.error("Failed to post answer:", error);
        }
    };

    // Handle toggling likes on an answer
    const handleLikeAnswer = async (answerId) => {
        try {
            const data = await likeAnswer(answerId);
            // Update only the liked answer in state to avoid reloading everything
            setAnswers(answers.map(ans => ans._id === answerId ? { ...ans, likes: data.likes } : ans));
        } catch (error) {
            console.error("Failed to like answer:", error.response?.data?.message || error.message);
        }
    };

    // Handle posting a comment to an answer
    const handleCommentSubmit = async (answerId, commentText) => {
        try {
            const data = await commentAnswer(answerId, commentText);
            // Update comments for this specific answer in state
            setAnswers(answers.map(ans => ans._id === answerId ? { ...ans, comments: data.comments } : ans));
        } catch (error) {
            console.error("Failed to post comment:", error.response?.data?.message || error.message);
        }
    };

    if (!question) {
        return (
            <div className="qdetails-page">
                <div className="qdetails-loading">
                    Loading...
                </div>
            </div>
        );
    }

    const isClosed = question.status === 'resolved';

    return (
        <div className="qdetails-page">
            {/* Display Question details using QuestionCard component */}
            <QuestionCard question={question} />

            {/* If the question is resolved, show a warning notification banner */}
            {isClosed && (
                <Alert severity="warning" sx={{ mb: 3, borderRadius: '4px' }}>
                    This discussion thread is resolved and closed for new answers.
                </Alert>
            )}

            {/* Display list of answers */}
            <h2 className="qdetails-answers-title">
                Answers ({answers.length})
            </h2>

            {answers.length === 0 ? (
                <p className="qdetails-no-answers">
                    No approved answers yet.
                </p>
            ) : (
                answers.map(ans => (
                    <AnswerCard
                        key={ans._id}
                        answer={ans}
                        onLike={handleLikeAnswer}
                        onCommentSubmit={handleCommentSubmit}
                    />
                ))
            )}

            <hr className="qdetails-divider" />

            {/* Render input form if user is logged in and question is active */}
            {token ? (
                !isClosed ? (
                    <div className="qdetails-answer-card">
                        <h3 className="qdetails-answer-card-title">
                            Your Answer
                        </h3>

                        {error && (
                            <Alert severity="error" sx={{ mb: 2, borderRadius: '4px' }}>
                                {error}
                            </Alert>
                        )}

                        {successMessage && (
                            <Alert severity="success" sx={{ mb: 2, borderRadius: '4px' }}>
                                {successMessage}
                            </Alert>
                        )}

                        <form className="qdetails-answer-form" onSubmit={handleAnswerSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <TextField
                                placeholder="Type your answer here..."
                                value={newAnswer}
                                onChange={(e) => setNewAnswer(e.target.value)}
                                required
                                fullWidth
                                multiline
                                rows={4}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '4px' } }}
                            />
                            <Button
                                type="submit"
                                variant="contained"
                                sx={{
                                    bgcolor: '#007bff',
                                    color: '#ffffff',
                                    alignSelf: 'flex-start',
                                    py: 1,
                                    px: 3,
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    borderRadius: '4px',
                                    boxShadow: 'none',
                                    '&:hover': { bgcolor: '#0056b3', boxShadow: 'none' }
                                }}
                            >
                                Post Answer
                            </Button>
                        </form>
                    </div>
                ) : null
            ) : (
                <Alert severity="info" sx={{ mt: 3, borderRadius: '4px' }}>
                    Please login to post an answer.
                </Alert>
            )}
        </div>
    );
};

export default QuestionDetails;