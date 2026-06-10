const mongoose = require("mongoose");

const CommentSchema = new mongoose.Schema(
  {
    body: {
      type: String,
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

const QandASchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["question", "answer"],
      required: true,
    },

    title: {
      type: String,
      required: function () {
        return this.type === "question";
      },
    },

    topic: {
      type: String,
      default: "General",
    },

    body: {
      type: String,
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Only answers will have a parent question
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "QandA",
      default: null,
    },

    isApproved: {
      type: Boolean,
      default: false,
    },

    // Status: only applicable to questions
    status: {
      type: String,
      enum: ["active", "resolved"],
      default: "active",
    },

    // Likes: array of users who liked the answer/question
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Comments: array of embedded comment subdocuments
    comments: [CommentSchema],
  },
  {
    timestamps: true,
    collection: "Posts",
  }
);

module.exports = mongoose.model("QandA", QandASchema);