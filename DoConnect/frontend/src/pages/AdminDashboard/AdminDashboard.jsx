import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getQuestionsAdmin, approveQuestion, resolveQuestion, deleteQuestion } from '../../services/questionService';
import { getAnswersAdmin, approveAnswer, deleteAnswer } from '../../services/answerService';
import { getAllUsers, updateUser, deactivateUser } from '../../services/authService';
import './AdminDashboard.css';

// ─── Shared helpers ────────────────────────────────────────────────────────────

/** Tab label with optional pending badge */
const TabLabel = ({ text, pending, active, onClick }) => (
    <button className={`adm-tab ${active ? 'active' : ''}`} onClick={onClick}>
        {text}
        {pending > 0 && (
            <span className="adm-chip" style={{ background: '#dc3545', color: 'white', marginLeft: '6px' }}>{pending}</span>
        )}
    </button>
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
        <div className="adm-grid">
            {items.map(({ num, label, warn }) => (
                <div key={label} className={`adm-stat-card${warn ? ' warn' : ''}`}>
                    <span className="adm-stat-num">{num}</span>
                    <span className="adm-stat-label">{label}</span>
                </div>
            ))}
        </div>
    );
};

// ─── Questions tab ─────────────────────────────────────────────────────────────

const QuestionsTab = ({ questions, onApprove, onResolve, onDelete }) => {
    if (!questions.length)
        return <p className="adm-empty">No questions found.</p>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {questions.map((q) => (
                <div key={q._id} className="adm-card">
                    <div className="adm-card-body">
                        <h3 className="adm-card-title">{q.title}</h3>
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
                            <button className="adm-btn adm-btn-success" onClick={() => onApprove(q._id)}>Approve</button>
                        )}
                        {q.isApproved && q.status !== 'resolved' && (
                            <button className="adm-btn adm-btn-primary" onClick={() => onResolve(q._id)}>Resolve</button>
                        )}
                        <button className="adm-btn adm-btn-danger" onClick={() => onDelete(q._id)}>Delete</button>
                    </div>
                </div>
            ))}
        </div>
    );
};

// ─── Answers tab ───────────────────────────────────────────────────────────────

const AnswersTab = ({ answers, onApprove, onDelete }) => {
    if (!answers.length)
        return <p className="adm-empty">No answers found.</p>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                            <button className="adm-btn adm-btn-success" onClick={() => onApprove(a._id)}>Approve</button>
                        )}
                        <button className="adm-btn adm-btn-danger" onClick={() => onDelete(a._id)}>Delete</button>
                    </div>
                </div>
            ))}
        </div>
    );
};

// ─── Users tab ─────────────────────────────────────────────────────────────────

const UsersTab = ({ users, onEdit, onToggleActive }) => {
    if (!users.length)
        return <p className="adm-empty">No users found.</p>;

    return (
        <div className="adm-table-wrapper">
            <table className="adm-table">
                <thead>
                    <tr>
                        <th className="adm-th">Name</th>
                        <th className="adm-th">Email</th>
                        <th className="adm-th">Role</th>
                        <th className="adm-th">Status</th>
                        <th className="adm-th" style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((u) => (
                        <tr key={u._id}>
                            <td className="adm-td" style={{ fontWeight: 500 }}>{u.name}</td>
                            <td className="adm-td" style={{ color: '#6c757d' }}>{u.email}</td>
                            <td className="adm-td">
                                <span className={`adm-chip ${u.role === 'admin' ? 'adm-chip-admin' : 'adm-chip-user'}`}>
                                    {u.role.toUpperCase()}
                                </span>
                            </td>
                            <td className="adm-td">
                                <span className={`adm-chip ${u.isActive !== false ? 'adm-chip-online' : 'adm-chip-offline'}`}>
                                    {u.isActive !== false ? 'Active' : 'Deactivated'}
                                </span>
                            </td>
                            <td className="adm-td" style={{ textAlign: 'right' }}>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                    <button className="adm-btn adm-btn-outline" onClick={() => onEdit(u)}>Edit</button>
                                    <button 
                                        className={`adm-btn ${u.isActive !== false ? 'adm-btn-danger-contained' : 'adm-btn-success'}`}
                                        onClick={() => onToggleActive(u)}
                                    >
                                        {u.isActive !== false ? 'Deactivate' : 'Activate'}
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// ─── Edit-user dialog ──────────────────────────────────────────────────────────

const EditDialog = ({ open, onClose, data, onChange, onSubmit }) => {
    if (!open) return null;
    
    return (
        <div className="adm-dialog-overlay" onClick={onClose}>
            <div className="adm-dialog" onClick={(e) => e.stopPropagation()}>
                <h3 className="adm-dialog-title">Edit User</h3>
                <div className="adm-dialog-content">
                    <div className="adm-form-group">
                        <label className="adm-label">Name</label>
                        <input className="adm-input" value={data.name} onChange={(e) => onChange({ ...data, name: e.target.value })} />
                    </div>
                    <div className="adm-form-group">
                        <label className="adm-label">Email</label>
                        <input type="email" className="adm-input" value={data.email} onChange={(e) => onChange({ ...data, email: e.target.value })} />
                    </div>
                    <div className="adm-form-group">
                        <label className="adm-label">Role</label>
                        <select className="adm-input" value={data.role} onChange={(e) => onChange({ ...data, role: e.target.value })}>
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                </div>
                <div className="adm-dialog-actions">
                    <button className="adm-btn adm-btn-outline" onClick={onClose}>Cancel</button>
                    <button className="adm-btn adm-btn-primary" onClick={onSubmit}>Save Changes</button>
                </div>
            </div>
        </div>
    );
};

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

    const notify = (message, severity = 'success') => {
        setToast({ message, severity });
        setTimeout(() => setToast(null), 3000);
    };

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
            <div className="adm-container" style={{ padding: '48px 24px' }}>
                <div style={{ padding: '16px', background: '#f8d7da', color: '#721c24', borderRadius: '4px', border: '1px solid #f5c6cb' }}>
                    Access Denied. Admins only.
                </div>
            </div>
        );
    }

    return (
        <div className="adm-container adm-page">
            {/* Header */}
            <div className="adm-header">
                <div>
                    <h1 className="adm-title">Admin Portal</h1>
                    <p className="adm-subtitle">Manage questions, answers, and users</p>
                </div>
                {totalPending > 0 && (
                    <span className="adm-chip" style={{ background: '#ffc107', color: '#212529', fontSize: '13px', padding: '6px 12px' }}>
                        {totalPending} Pending
                    </span>
                )}
            </div>

            {/* Stats */}
            <Stats questionsCount={questions.length} answersCount={answers.length}
                usersCount={users.length} totalPending={totalPending} />

            {/* Tabs */}
            <div className="adm-tabs">
                <TabLabel text={`Questions (${questions.length})`} pending={pendingQ} active={tab === 0} onClick={() => setTab(0)} />
                <TabLabel text={`Answers (${answers.length})`} pending={pendingA} active={tab === 1} onClick={() => setTab(1)} />
                <TabLabel text={`Users (${users.length})`} active={tab === 2} onClick={() => setTab(2)} />
            </div>

            {/* Panels */}
            {tab === 0 && <QuestionsTab questions={questions} onApprove={doApproveQ} onResolve={doResolveQ} onDelete={doDeleteQ} />}
            {tab === 1 && <AnswersTab   answers={answers}    onApprove={doApproveA} onDelete={doDeleteA} />}
            {tab === 2 && <UsersTab     users={users}        onEdit={openEdit}      onToggleActive={doToggle} />}

            {/* Edit dialog */}
            <EditDialog open={dialogOpen} onClose={() => setDialogOpen(false)}
                data={editData} onChange={setEditData} onSubmit={submitEdit} />

            {/* Toast */}
            {toast && (
                <div className={`adm-toast ${toast.severity === 'error' ? 'adm-toast-error' : 'adm-toast-success'}`}>
                    {toast.message}
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;