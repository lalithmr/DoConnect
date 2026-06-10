const QandA = require("../models/QandA");
const { approveAnswer } = require("../controllers/answerController");

jest.mock("../models/QandA");

describe("Answer Controller - approveAnswer", () => {
    let req, res;
    beforeEach(() => {
        req = { params: { id: "answer_123" } };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        };
        jest.clearAllMocks();
    });

    test("Positive: Approves answer successfully if found", async () => {
        const mockSave = jest.fn().mockResolvedValue({
            _id: "answer_123",
            type: "answer",
            body: "This is a correct solution.",
            isApproved: true,
        });
        const mockAnswer = {
            _id: "answer_123",
            type: "answer",
            body: "This is a correct solution.",
            isApproved: false,
            save: mockSave,
        };
        QandA.findOne.mockResolvedValue(mockAnswer);

        await approveAnswer(req, res);

        expect(QandA.findOne).toHaveBeenCalledWith({ _id: "answer_123", type: "answer" });
        expect(mockAnswer.isApproved).toBe(true);
        expect(mockSave).toHaveBeenCalled();
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ isApproved: true }));
    });

    test("Negative: Returns 404 if answer to approve is not found", async () => {
        QandA.findOne.mockResolvedValue(null);

        await approveAnswer(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "Answer not found" });
    });
});
