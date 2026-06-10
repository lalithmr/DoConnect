const User = require("../models/User");
const { loginAdmin } = require("../controllers/adminAuthController");
const bcrypt = require("bcryptjs");

jest.mock("../models/User");
jest.mock("bcryptjs");
jest.mock("jsonwebtoken", () => ({
    sign: () => "mocked-admin-token",
}));

describe("Admin Auth Controller - loginAdmin", () => {
    let req, res;
    beforeEach(() => {
        req = { body: {} };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        };
        jest.clearAllMocks();
    });

    test("Positive: Logins admin successfully with correct credentials", async () => {
        req.body = { email: "admin@gmail.com", password: "123456" };
        User.findOne.mockResolvedValue({
            _id: "admin_id_123",
            name: "Admin",
            email: "admin@gmail.com",
            password: "hashed_password",
            role: "admin",
        });
        bcrypt.compare.mockResolvedValue(true);

        await loginAdmin(req, res);

        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            email: "admin@gmail.com",
            role: "admin",
            token: "mocked-admin-token",
        }));
    });

    test("Negative: Fails admin login with incorrect password", async () => {
        req.body = { email: "admin@gmail.com", password: "wrongpassword" };
        User.findOne.mockResolvedValue({
            _id: "admin_id_123",
            name: "Admin",
            email: "admin@gmail.com",
            password: "hashed_password",
            role: "admin",
        });
        bcrypt.compare.mockResolvedValue(false);

        await loginAdmin(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: "Invalid email or password" });
    });
});
