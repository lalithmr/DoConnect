import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createQuestion } from '../../services/questionService';
import { Container, Card, CardContent, Typography, TextField, Button, Alert, Box } from '@mui/material';
import './AskQuestion.css';

// ─── Ask Question Page ─────────────────────────────────────────────────────────
const AskQuestion = () => {
    const navigate = useNavigate();

    // React States for inputs, success notifications, and error notifications
    const [formData, setFormData] = useState({ title: '', body: '', topic: '' });
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    // Update text field values
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Form submission: Posts a new question to the service layer
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess(false);
        try {
            await createQuestion(formData);
            setSuccess(true);
            // Redirect user back to home page after a 2-second success delay
            setTimeout(() => {
                navigate('/');
            }, 2000);
        } catch (error) {
            setError(error.response?.data?.message || "Failed to submit question.");
            console.error("Failed to post question:", error);
        }
    };

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Card sx={{ border: '1px solid #ced4da', borderRadius: '4px', boxShadow: 'none' }}>
                <CardContent sx={{ p: 4 }}>
                    <Typography 
                        variant="h5" 
                        component="h1" 
                        sx={{ fontWeight: 700, color: '#2b3e50', mb: 0.5 }}
                    >
                        Ask a Question
                    </Typography>
                    <Typography 
                        variant="body2" 
                        sx={{ color: '#6c757d', mb: 3 }}
                    >
                        Share your question and categorize it by topic.
                    </Typography>

                    {/* Success notification banner */}
                    {success && (
                        <Alert severity="success" sx={{ mb: 2.5, borderRadius: '4px' }}>
                            Question submitted successfully. Waiting for admin approval. Redirecting to home...
                        </Alert>
                    )}
                    
                    {/* Error notification banner */}
                    {error && (
                        <Alert severity="error" sx={{ mb: 2.5, borderRadius: '4px' }}>
                            {error}
                        </Alert>
                    )}

                    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField
                            label="Topic / Category"
                            type="text"
                            name="topic"
                            placeholder="e.g., React, Java, Database"
                            value={formData.topic}
                            onChange={handleChange}
                            fullWidth
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '4px' } }}
                        />

                        <TextField
                            label="Question Title"
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            fullWidth
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '4px' } }}
                        />

                        <TextField
                            label="Description"
                            name="body"
                            value={formData.body}
                            onChange={handleChange}
                            required
                            fullWidth
                            multiline
                            rows={6}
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
                            Submit Question
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </Container>
    );
};

export default AskQuestion;
