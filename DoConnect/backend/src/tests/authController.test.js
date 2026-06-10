const User = require("../models/User");
const { registerUser } = require("../controllers/authController");
const bcrypt = require("bcryptjs");

jest.mock("../models/User");
jest.mock("bcryptjs");
jest.mock("jsonwebtoken", () => ({
    sign: () => "mocked-token",
}));

describe("Auth Controller - registerUser", () => {
    let req, res;
    beforeEach(() => {
        req = { body: {} };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        };
        jest.clearAllMocks();
    });

    test("Positive: Registers a new user successfully", async () => {
        req.body = { name: "kumar", email: "kumar@gmail.com", password: "123456" };
        User.findOne.mockResolvedValue(null);
        bcrypt.genSalt.mockResolvedValue("salt");
        bcrypt.hash.mockResolvedValue("hashed_password");
        User.create.mockResolvedValue({
            _id: "user_id_123",
            name: "kumar",
            email: "kumar@gmail.com",
            role: "user",
        });

        await registerUser(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            email: "kumar@gmail.com",
            token: "mocked-token",
        }));
    });

    test("Negative: Fails to register user who already exists", async () => {
        req.body = { name: "kumar", email: "kumar@gmail.com", password: "123456" };
        User.findOne.mockResolvedValue({ email: "kumar@gmail.com" });

        await registerUser(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: "User already exists" });
    });
});
