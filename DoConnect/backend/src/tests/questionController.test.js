const QandA = require("../models/QandA");
const { getQuestionById } = require("../controllers/questionController");

jest.mock("../models/QandA");

describe("Question Controller - getQuestionById", () => {
    let req, res;
    beforeEach(() => {
        req = { params: { id: "question_123" } };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        };
        jest.clearAllMocks();
    });

    test("Positive: Returns question details if found", async () => {
        const mockQuestion = {
            _id: "question_123",
            type: "question",
            title: "How does React state work?",
            body: "Explain useState hook",
            isApproved: true,
        };
        const mockPopulate = jest.fn().mockResolvedValue(mockQuestion);
        QandA.findOne.mockReturnValue({
            populate: mockPopulate,
        });

        await getQuestionById(req, res);

        expect(QandA.findOne).toHaveBeenCalledWith({ _id: "question_123", type: "question" });
        expect(mockPopulate).toHaveBeenCalledWith("user", "name email");
        expect(res.json).toHaveBeenCalledWith(mockQuestion);
    });

    test("Negative: Returns 404 if question does not exist", async () => {
        const mockPopulate = jest.fn().mockResolvedValue(null);
        QandA.findOne.mockReturnValue({
            populate: mockPopulate,
        });

        await getQuestionById(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "Question not found" });
    });
});
