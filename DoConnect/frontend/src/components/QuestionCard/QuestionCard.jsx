import React from 'react';
import { Link } from 'react-router-dom';
import './QuestionCard.css';

// ─── Question Card Component ───────────────────────────────────────────────────
const QuestionCard = ({ question, onApprove, onDelete, onResolve, showAdminActions, linkTo }) => {

    const Content = (
        <div className="qcard">
            {/* Header Row: Title, Topic, Status Badge */}
            <div className="qcard-header">
                <h3 className="qcard-title">
                    {question.title}
                </h3>
                <div className="qcard-chips">
                    <span className="qcard-chip chip-topic">
                        {question.topic || 'General'}
                    </span>
                    <span className={`qcard-chip ${question.status === 'resolved' ? 'chip-resolved' : 'chip-active'}`}>
                        {question.status === 'resolved' ? 'Resolved' : 'Active'}
                    </span>
                </div>
            </div>

            {/* Question Details Body */}
            <p className="qcard-body">
                {question.body}
            </p>

            {/* Meta Row: Author, Approval Status */}
            <div className="qcard-meta">
                <span>
                    Asked by: <strong>{question.user?.name || question.user?.email || 'Anonymous'}</strong>
                </span>
                <span className={`qcard-status ${question.isApproved ? 'status-approved' : 'status-pending'}`}>
                    {question.isApproved ? '✓ Approved' : '⏳ Pending'}
                </span>
            </div>

            {/* Admin Controls */}
            {showAdminActions && (
                <div className="qcard-actions" onClick={(e) => e.preventDefault()}>
                    {!question.isApproved && (
                        <button className="qcard-btn qcard-btn-approve" onClick={() => onApprove(question._id)}>
                            Approve
                        </button>
                    )}
                    {question.status !== 'resolved' && (
                        <button className="qcard-btn qcard-btn-resolve" onClick={() => onResolve(question._id)}>
                            Resolve / Close
                        </button>
                    )}
                    <button className="qcard-btn qcard-btn-delete" onClick={() => onDelete(question._id)}>
                        Delete
                    </button>
                </div>
            )}
        </div>
    );

    return linkTo ? (
        <Link to={linkTo} className="qcard-link">
            {Content}
        </Link>
    ) : (
        Content
    );
};

export default QuestionCard;