import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Container, Card, CardContent, Typography, TextField, Button, Checkbox, FormControlLabel, Alert, Box } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import './Login.css';

// ─── Validation Schema ────────────────────────────────────────────────────────
const LoginSchema = Yup.object().shape({
    email: Yup.string()
        .email('Invalid email address format')
        .required('Email is required'),
    password: Yup.string()
        .required('Password is required'),
});

// ─── Sign In / Login Page ──────────────────────────────────────────────────────
const Login = () => {
    // Context to access the global login actions
    const { login, adminLogin } = useContext(AuthContext);

    // React States for admin toggle and global validation errors
    const [isAdmin, setIsAdmin] = useState(false);
    const [globalError, setGlobalError] = useState('');

    // Formik setup
    const formik = useFormik({
        initialValues: {
            email: '',
            password: ''
        },
        validationSchema: LoginSchema,
        onSubmit: async (values, { setSubmitting }) => {
            setGlobalError('');
            try {
                if (isAdmin) {
                    await adminLogin(values.email, values.password);
                } else {
                    await login(values.email, values.password);
                }
            } catch (err) {
                setGlobalError(err.response?.data?.message || 'Login failed');
            }
            setSubmitting(false);
        }
    });

    return (
        <Container maxWidth="xs" sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
            <Card sx={{ width: '100%', border: '1px solid #ced4da', borderRadius: '4px', boxShadow: 'none' }}>
                <CardContent sx={{ p: 4 }}>
                    <Typography 
                        variant="h5" 
                        component="h1" 
                        align="center" 
                        sx={{ fontWeight: 700, color: '#2b3e50', mb: 3 }}
                    >
                        {isAdmin ? 'Admin Sign In' : 'Sign In'}
                    </Typography>

                    {/* Show error notification message if submission fails globally */}
                    {globalError && (
                        <Alert severity="error" sx={{ mb: 2.5, borderRadius: '4px' }}>
                            {globalError}
                        </Alert>
                    )}

                    <Box component="form" onSubmit={formik.handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField
                            label="Email Address"
                            type="email"
                            name="email"
                            value={formik.values.email}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={formik.touched.email && Boolean(formik.errors.email)}
                            helperText={formik.touched.email && formik.errors.email}
                            fullWidth
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '4px' } }}
                        />

                        <TextField
                            label="Password"
                            type="password"
                            name="password"
                            value={formik.values.password}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={formik.touched.password && Boolean(formik.errors.password)}
                            helperText={formik.touched.password && formik.errors.password}
                            fullWidth
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '4px' } }}
                        />

                        {/* Admin Switch Checkbox Toggle */}
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={isAdmin}
                                    onChange={(e) => setIsAdmin(e.target.checked)}
                                    size="small"
                                    color="primary"
                                />
                            }
                            label={
                                <Typography variant="body2" sx={{ color: '#495057', userSelect: 'none' }}>
                                    Sign in as Administrator
                                </Typography>
                            }
                        />

                        <Button
                            type="submit"
                            variant="contained"
                            disabled={formik.isSubmitting}
                            fullWidth
                            sx={{ 
                                bgcolor: '#e0ed52', 
                                color: '#555', 
                                py: 1, 
                                textTransform: 'none',
                                fontWeight: 700,
                                borderRadius: '4px',
                                boxShadow: 'none',
                                '&:hover': { bgcolor: '#4baa56', color: '#fff', boxShadow: 'none' },
                                '&:disabled': { opacity: 0.7 }
                            }}
                        >
                            {formik.isSubmitting ? 'Logging in...' : 'Login'}
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </Container>
    );
};

export default Login;
