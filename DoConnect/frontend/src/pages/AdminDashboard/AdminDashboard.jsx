import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getQuestionsAdmin, approveQuestion, resolveQuestion, deleteQuestion } from '../../services/questionService';
import { getAnswersAdmin, approveAnswer, deleteAnswer } from '../../services/answerService';
import { getAllUsers, updateUser, deactivateUser } from '../../services/authService';
import {
    Container, Box, Typography, Tabs, Tab, Chip, Grid,
    Snackbar, Alert, Button,
    Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, FormControl, InputLabel, Select, MenuItem,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
} from '@mui/material';
import './AdminDashboard.css';

// ─── Shared helpers ────────────────────────────────────────────────────────────

const BTN = { textTransform: 'none', fontWeight: 600, borderRadius: '4px', boxShadow: 'none' };

/** Tab label with optional pending badge */
const TabLabel = ({ text, pending }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
        {text}
        {pending > 0 && (
            <Chip label={pending} size="small" color="error"
                sx={{ height: 16, fontSize: '0.62rem', fontWeight: 700 }} />
        )}
    </Box>
);

// ─── Stats row ─────────────────────────────────────────────────────────────────

const Stats = ({ questionsCount, answersCount, usersCount, totalPending }) => {
    const items = [
        { num: questionsCount, label: 'Questions', warn: false },
        { num: answersCount,   label: 'Answers',   warn: false },
        { num: usersCount,     label: 'Users',     warn: false },
        { num: totalPending,   label: 'Pending',   warn: totalPending > 0 },
    ];
    return (
        <Grid container spacing={2} sx={{ mb: 4 }}>
            {items.map(({ num, label, warn }) => (
                <Grid item xs={6} sm={3} key={label}>
                    <div className={`adm-stat-card${warn ? ' warn' : ''}`}>
                        <span className="adm-stat-num">{num}</span>
                        <span className="adm-stat-label">{label}</span>
                    </div>
                </Grid>
            ))}
        </Grid>
    );
};

// ─── Questions tab ─────────────────────────────────────────────────────────────

const QuestionsTab = ({ questions, onApprove, onResolve, onDelete }) => {
    if (!questions.length)
        return <p className="adm-empty">No questions found.</p>;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {questions.map((q) => (
                <div key={q._id} className="adm-card">
                    <div className="adm-card-body">
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#333', mb: 0.5 }}>
                            {q.title}
                        </Typography>
                        <p className="adm-card-preview">
                            {q.body?.slice(0, 160)}{q.body?.length > 160 ? '…' : ''}
                        </p>
                        <div className="adm-card-meta">
                            <span className={`adm-chip ${q.isApproved ? 'adm-chip-approved' : 'adm-chip-pending'}`}>
                                {q.isApproved ? 'Approved' : 'Pending'}
                            </span>
                            <span className={`adm-chip ${q.status === 'resolved' ? 'adm-chip-offline' : 'adm-chip-online'}`}>
                                {q.status?.toUpperCase() || 'ACTIVE'}
                            </span>
                            <span style={{ fontSize: '12px', color: '#6c757d' }}>By: {q.user?.name || 'Unknown'}</span>
                            {q.topic && <span className="adm-chip" style={{ background: '#e9ecef', color: '#495057' }}>{q.topic}</span>}
                        </div>
                    </div>
                    <div className="adm-card-actions">
                        {!q.isApproved && (
                            <Button variant="contained" color="success" size="small"
                                onClick={() => onApprove(q._id)} sx={BTN}>Approve</Button>
                        )}
                        {q.isApproved && q.status !== 'resolved' && (
                            <Button variant="contained" color="primary" size="small"
                                onClick={() => onResolve(q._id)} sx={BTN}>Resolve</Button>
                        )}
                        <Button variant="outlined" color="error" size="small"
                            onClick={() => onDelete(q._id)} sx={BTN}>Delete</Button>
                    </div>
                </div>
            ))}
        </Box>
    );
};

// ─── Answers tab ───────────────────────────────────────────────────────────────

const AnswersTab = ({ answers, onApprove, onDelete }) => {
    if (!answers.length)
        return <p className="adm-empty">No answers found.</p>;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {answers.map((a) => (
                <div key={a._id} className="adm-card">
                    <div className="adm-card-body">
                        {a.questionId?.title && (
                            <span className="adm-q-ref">↳ Q: {a.questionId.title}</span>
                        )}
                        <p className="adm-card-preview">
                            {a.body?.slice(0, 220)}{a.body?.length > 220 ? '…' : ''}
                        </p>
                        <div className="adm-card-meta">
                            <span className={`adm-chip ${a.isApproved ? 'adm-chip-approved' : 'adm-chip-pending'}`}>
                                {a.isApproved ? 'Approved' : 'Pending'}
                            </span>
                            <span style={{ fontSize: '12px', color: '#6c757d' }}>By: {a.user?.name || 'Unknown'}</span>
                        </div>
                    </div>
                    <div className="adm-card-actions">
                        {!a.isApproved && (
                            <Button variant="contained" color="success" size="small"
                                onClick={() => onApprove(a._id)} sx={BTN}>Approve</Button>
                        )}
                        <Button variant="outlined" color="error" size="small"
                            onClick={() => onDelete(a._id)} sx={BTN}>Delete</Button>
                    </div>
                </div>
            ))}
        </Box>
    );
};

// ─── Users tab ─────────────────────────────────────────────────────────────────

const TH = ({ children, align }) => (
    <TableCell align={align} className="adm-th">{children}</TableCell>
);

const UsersTab = ({ users, onEdit, onToggleActive }) => {
    if (!users.length)
        return <p className="adm-empty">No users found.</p>;

    return (
        <div className="adm-table-wrapper">
            <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
                <Table size="small">
                    <TableHead>
                        <TableRow sx={{ bgcolor: '#f1f3f5' }}>
                            <TH>Name</TH>
                            <TH>Email</TH>
                            <TH>Role</TH>
                            <TH>Status</TH>
                            <TH align="right">Actions</TH>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {users.map((u) => (
                            <TableRow key={u._id} hover>
                                <TableCell sx={{ fontSize: '0.85rem', fontWeight: 500 }}>{u.name}</TableCell>
                                <TableCell sx={{ fontSize: '0.85rem', color: '#6c757d' }}>{u.email}</TableCell>
                                <TableCell>
                                    <span className={`adm-chip ${u.role === 'admin' ? 'adm-chip-admin' : 'adm-chip-user'}`}>
                                        {u.role.toUpperCase()}
                                    </span>
                                </TableCell>
                                <TableCell>
                                    <span className={`adm-chip ${u.isActive !== false ? 'adm-chip-online' : 'adm-chip-offline'}`}>
                                        {u.isActive !== false ? 'Active' : 'Deactivated'}
                                    </span>
                                </TableCell>
                                <TableCell align="right">
                                    <Box sx={{ display: 'flex', gap: 0.8, justifyContent: 'flex-end' }}>
                                        <Button variant="outlined" size="small" onClick={() => onEdit(u)}
                                            sx={{ ...BTN, color: '#495057', borderColor: '#ced4da', py: 0.2 }}>
                                            Edit
                                        </Button>
                                        <Button variant="contained" size="small"
                                            color={u.isActive !== false ? 'error' : 'success'}
                                            onClick={() => onToggleActive(u)}
                                            sx={{ ...BTN, py: 0.2 }}>
                                            {u.isActive !== false ? 'Deactivate' : 'Activate'}
                                        </Button>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </div>
    );
};

// ─── Edit-user dialog ──────────────────────────────────────────────────────────

const EditDialog = ({ open, onClose, data, onChange, onSubmit }) => (
    <Dialog open={open} onClose={onClose}
        PaperProps={{ sx: { borderRadius: '4px', border: '1px solid #ced4da', minWidth: 320 } }}>
        <DialogTitle sx={{ bgcolor: '#f8f9fa', borderBottom: '1px solid #dee2e6', py: 1.5, px: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#2b3e50', m: 0 }}>Edit User</Typography>
        </DialogTitle>
        <DialogContent sx={{ px: 3, pt: 2.5, pb: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField label="Name" value={data.name} fullWidth size="small"
                onChange={(e) => onChange({ ...data, name: e.target.value })}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '4px' } }} />
            <TextField label="Email" type="email" value={data.email} fullWidth size="small"
                onChange={(e) => onChange({ ...data, email: e.target.value })}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '4px' } }} />
            <FormControl fullWidth size="small">
                <InputLabel>Role</InputLabel>
                <Select value={data.role} label="Role" sx={{ borderRadius: '4px' }}
                    onChange={(e) => onChange({ ...data, role: e.target.value })}>
                    <MenuItem value="user">User</MenuItem>
                    <MenuItem value="admin">Admin</MenuItem>
                </Select>
            </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5, bgcolor: '#f8f9fa', borderTop: '1px solid #dee2e6' }}>
            <Button variant="outlined" size="small" onClick={onClose}
                sx={{ ...BTN, color: '#495057', borderColor: '#ced4da' }}>Cancel</Button>
            <Button variant="contained" size="small" onClick={onSubmit}
                sx={{ ...BTN, bgcolor: '#007bff', '&:hover': { bgcolor: '#0056b3' } }}>Save Changes</Button>
        </DialogActions>
    </Dialog>
);

// ─── Main Dashboard ────────────────────────────────────────────────────────────

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);

    const [tab, setTab]           = useState(0);
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers]   = useState([]);
    const [users, setUsers]       = useState([]);
    const [toast, setToast]       = useState(null);
    const [dialogOpen, setDialogOpen]     = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [editData, setEditData] = useState({ name: '', email: '', role: '' });

    const notify = (message, severity = 'success') => setToast({ message, severity });

    const load = async () => {
        try {
            const [q, a, u] = await Promise.all([getQuestionsAdmin(), getAnswersAdmin(), getAllUsers()]);
            setQuestions(q); setAnswers(a); setUsers(u);
        } catch { notify('Failed to load data.', 'error'); }
    };

    useEffect(() => { if (user?.role === 'admin') load(); }, [user]);

    // Question actions
    const doApproveQ = async (id) => { try { await approveQuestion(id); notify('Question approved!'); load(); } catch { notify('Failed.', 'error'); } };
    const doResolveQ = async (id) => { try { await resolveQuestion(id); notify('Marked resolved!'); load(); } catch { notify('Failed.', 'error'); } };
    const doDeleteQ  = async (id) => { try { await deleteQuestion(id);  notify('Question deleted.'); load(); } catch { notify('Failed.', 'error'); } };

    // Answer actions
    const doApproveA = async (id) => { try { await approveAnswer(id); notify('Answer approved!'); load(); } catch { notify('Failed.', 'error'); } };
    const doDeleteA  = async (id) => { try { await deleteAnswer(id);  notify('Answer deleted.'); load(); } catch { notify('Failed.', 'error'); } };

    // User actions
    const doToggle = async (u) => {
        try {
            u.isActive !== false ? await deactivateUser(u._id) : await updateUser(u._id, { isActive: true });
            notify(`User ${u.isActive !== false ? 'deactivated' : 'activated'}.`);
            load();
        } catch { notify('Failed.', 'error'); }
    };
    const openEdit = (u) => { setSelectedUser(u); setEditData({ name: u.name, email: u.email, role: u.role }); setDialogOpen(true); };
    const submitEdit = async () => {
        try { await updateUser(selectedUser._id, editData); notify('User updated!'); setDialogOpen(false); load(); }
        catch { notify('Failed.', 'error'); }
    };

    const pendingQ     = questions.filter(q => !q.isApproved).length;
    const pendingA     = answers.filter(a => !a.isApproved).length;
    const totalPending = pendingQ + pendingA;

    if (user?.role !== 'admin') {
        return (
            <Container sx={{ py: 6 }}>
                <Alert severity="error" sx={{ borderRadius: '4px' }}>Access Denied. Admins only.</Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 3 }} className="adm-page">
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 3 }}>
                <Box>
                    <Typography variant="h5" component="h1" sx={{ fontWeight: 700, color: '#2b3e50', m: 0 }}>
                        Admin Portal
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#6c757d', display: 'block', mt: 0.5 }}>
                        Manage questions, answers, and users
                    </Typography>
                </Box>
                {totalPending > 0 && (
                    <Chip label={`${totalPending} Pending`} color="warning" size="small"
                        sx={{ fontWeight: 700, borderRadius: '4px' }} />
                )}
            </Box>

            {/* Stats */}
            <Stats questionsCount={questions.length} answersCount={answers.length}
                usersCount={users.length} totalPending={totalPending} />

            {/* Tabs */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                <Tabs value={tab} onChange={(_, v) => setTab(v)} indicatorColor="primary" textColor="primary">
                    <Tab sx={{ textTransform: 'none', fontWeight: 600 }}
                        label={<TabLabel text={`Questions (${questions.length})`} pending={pendingQ} />} />
                    <Tab sx={{ textTransform: 'none', fontWeight: 600 }}
                        label={<TabLabel text={`Answers (${answers.length})`} pending={pendingA} />} />
                    <Tab sx={{ textTransform: 'none', fontWeight: 600 }} label={`Users (${users.length})`} />
                </Tabs>
            </Box>

            {/* Panels */}
            {tab === 0 && <QuestionsTab questions={questions} onApprove={doApproveQ} onResolve={doResolveQ} onDelete={doDeleteQ} />}
            {tab === 1 && <AnswersTab   answers={answers}    onApprove={doApproveA} onDelete={doDeleteA} />}
            {tab === 2 && <UsersTab     users={users}        onEdit={openEdit}      onToggleActive={doToggle} />}

            {/* Edit dialog */}
            <EditDialog open={dialogOpen} onClose={() => setDialogOpen(false)}
                data={editData} onChange={setEditData} onSubmit={submitEdit} />

            {/* Toast */}
            <Snackbar open={toast !== null} autoHideDuration={3000} onClose={() => setToast(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert onClose={() => setToast(null)} severity={toast?.severity || 'success'}
                    sx={{ width: '100%', borderRadius: '4px',
                        bgcolor: toast?.severity === 'error' ? undefined : '#212529',
                        color:   toast?.severity === 'error' ? undefined : '#fff' }}>
                    {toast?.message}
                </Alert>
            </Snackbar>
        </Container>
    );
};

export default AdminDashboard;