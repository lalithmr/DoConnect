const User = require("../models/User");
const { getUserById } = require("../controllers/userController");

jest.mock("../models/User");

describe("User Controller - getUserById", () => {
    let req, res;
    beforeEach(() => {
        req = { params: { id: "user_123" } };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        };
        jest.clearAllMocks();
    });

    test("Positive: Returns user profile if found", async () => {
        const mockUser = {
            _id: "6a2119744d2f1dd62b1778a0",
            name: "kumar",
            email: "kumar@gmail.com",
            role: "user",
        };
        const mockSelect = jest.fn().mockResolvedValue(mockUser);
        User.findById.mockReturnValue({
            select: mockSelect,
        });

        await getUserById(req, res);

        expect(User.findById).toHaveBeenCalledWith("user_123");
        expect(mockSelect).toHaveBeenCalledWith("-password");
        expect(res.json).toHaveBeenCalledWith(mockUser);
    });

    test("Negative: Returns 404 if user is not found", async () => {
        const mockSelect = jest.fn().mockResolvedValue(null);
        User.findById.mockReturnValue({
            select: mockSelect,
        });

        await getUserById(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
    });
});
