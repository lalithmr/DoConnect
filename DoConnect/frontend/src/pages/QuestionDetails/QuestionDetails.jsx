import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getQuestionById } from '../../services/questionService';
import { getAnswersForQuestion, createAnswer, likeAnswer, commentAnswer } from '../../services/answerService';
import QuestionCard from '../../components/QuestionCard/QuestionCard';
import AnswerCard from '../../components/AnswerCard/AnswerCard';
import { Container, Typography, Alert, Divider, Card, CardContent, TextField, Button, Box } from '@mui/material';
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
            <Container maxWidth="md" sx={{ py: 6 }}>
                <Typography align="center" variant="body1" sx={{ color: '#6c757d' }}>
                    Loading...
                </Typography>
            </Container>
        );
    }

    const isClosed = question.status === 'resolved';

    return (
        <Container maxWidth="md" sx={{ py: 3 }}>
            {/* Display Question details using QuestionCard component */}
            <QuestionCard question={question} />

            {/* If the question is resolved, show a warning notification banner */}
            {isClosed && (
                <Alert severity="warning" sx={{ mb: 3, borderRadius: '4px' }}>
                    This discussion thread is resolved and closed for new answers.
                </Alert>
            )}

            {/* Display list of answers */}
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#2b3e50', mt: 4, mb: 2 }}>
                Answers ({answers.length})
            </Typography>

            {answers.length === 0 ? (
                <Typography variant="body2" sx={{ color: '#6c757d', mb: 3 }}>
                    No approved answers yet.
                </Typography>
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

            <Divider sx={{ my: 4 }} />

            {/* Render input form if user is logged in and question is active */}
            {token ? (
                !isClosed ? (
                    <Card sx={{ border: '1px solid #ced4da', borderRadius: '4px', boxShadow: 'none', mt: 3 }}>
                        <CardContent sx={{ p: 3 }}>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: '#2b3e50', mb: 2, fontSize: '1.05rem' }}>
                                Your Answer
                            </Typography>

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

                            <Box component="form" onSubmit={handleAnswerSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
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
                            </Box>
                        </CardContent>
                    </Card>
                ) : null
            ) : (
                <Alert severity="info" sx={{ mt: 3, borderRadius: '4px' }}>
                    Please login to post an answer.
                </Alert>
            )}
        </Container>
    );
};

export default QuestionDetails;