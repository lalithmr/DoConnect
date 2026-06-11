import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import './AnswerCard.css';

// ─── Answer Card Component ─────────────────────────────────────────────────────
const AnswerCard = ({ answer, onApprove, onDelete, onLike, onCommentSubmit, showAdminActions }) => {
    // Context to check if a user is logged in and obtain user details
    const { user, token } = useContext(AuthContext);

    // React States for adding new comments and toggling comments list
    const [commentText, setCommentText] = useState('');
    const [showComments, setShowComments] = useState(false);

    // Check if the current user has liked this answer
    const hasLiked = user && Array.isArray(answer.likes) && answer.likes.includes(user._id);

    // Local handler to submit comment text and trigger parent callback
    const handleCommentSubmitLocal = (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;
        if (onCommentSubmit) {
            onCommentSubmit(answer._id, commentText);
        }
        setCommentText(''); // Clear input box
    };

    return (
        <div className={`acard ${answer.isApproved ? 'acard-approved' : 'acard-pending'}`}>
            {/* Answer Body Content */}
            <p className="acard-body">
                {answer.body}
            </p>

            {/* Metadata Row */}
            <div className="acard-meta">
                <span>
                    Answered by: <strong>{answer.user?.name || answer.user?.email || 'Anonymous'}</strong>
                </span>
                <span className={`acard-status ${answer.isApproved ? 'acard-status-approved' : 'acard-status-pending'}`}>
                    {answer.isApproved ? '✓ Approved' : '⏳ Pending Approval'}
                </span>
            </div>

            {/* User Action Buttons (Likes, Comments) */}
            {!showAdminActions && (
                <div className="acard-user-actions">
                    {/* Like Button */}
                    <div className="acard-action-group">
                        <button 
                            onClick={() => token && onLike && onLike(answer._id)}
                            disabled={!token}
                            className={`acard-icon-btn ${hasLiked ? 'liked' : ''}`}
                            title={token ? 'Like this answer' : 'Login to like'}
                        >
                            👍
                        </button>
                        <span className="acard-count">
                            {answer.likes?.length || 0} Likes
                        </span>
                    </div>

                    {/* Comments Toggle Button */}
                    <div className="acard-action-group">
                        <button 
                            onClick={() => setShowComments(!showComments)}
                            className="acard-icon-btn comment-btn"
                            title="Toggle comments"
                        >
                            💬
                        </button>
                        <span className="acard-count">
                            {answer.comments?.length || 0} Comments
                        </span>
                    </div>
                </div>
            )}

            {/* Comments Section */}
            {showComments && !showAdminActions && (
                <div className="acard-comments">
                    <h4 className="acard-comments-title">
                        Comments
                    </h4>

                    {/* Comments List */}
                    {answer.comments && answer.comments.length > 0 ? (
                        <ul className="acard-comment-list">
                            {answer.comments.map((comment) => (
                                <li key={comment._id} className="acard-comment-item">
                                    <h5 className="acard-comment-author">
                                        {comment.user?.name || comment.user?.email || 'Anonymous'}
                                    </h5>
                                    <p className="acard-comment-text">
                                        {comment.body}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="acard-no-comments">
                            No comments yet.
                        </p>
                    )}

                    {/* Leave a comment form */}
                    {token ? (
                        <form onSubmit={handleCommentSubmitLocal} className="acard-comment-form">
                            <input
                                className="acard-comment-input"
                                placeholder="Add a comment..."
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
                            />
                            <button type="submit" className="acard-comment-submit">
                                Comment
                            </button>
                        </form>
                    ) : (
                        <p className="acard-login-msg">
                            Log in to leave a comment.
                        </p>
                    )}
                </div>
            )}

            {/* Admin moderation controls */}
            {showAdminActions && (
                <div className="acard-admin-actions">
                    {!answer.isApproved && (
                        <button className="acard-btn acard-btn-approve" onClick={() => onApprove(answer._id)}>
                            Approve
                        </button>
                    )}
                    <button className="acard-btn acard-btn-delete" onClick={() => onDelete(answer._id)}>
                        Delete
                    </button>
                </div>
            )}
        </div>
    );
};

export default AnswerCard;