const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
//Register Admin
const registerAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Please include all fields" });
        }

        const adminExists = await User.findOne({ email, role: "admin" });
        if (adminExists) {
            return res.status(400).json({ message: "Admin already exists" });
        }
//JWT
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
//
        const admin = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "admin"
        });

        if (admin) {
            res.status(201).json({
                _id: admin._id,
                name: admin.name,
                email: admin.email,
                role: 'admin',
                token: generateToken(admin._id, 'admin'),
            });
        } else {
            res.status(400).json({ message: "Invalid admin data" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
//ADMIN  login
const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({ message: "Please include email and password" });
        }

        const admin = await User.findOne({ email, role: "admin" });
        //JWT
        if (admin && (await bcrypt.compare(password, admin.password))) {
            res.json({
                _id: admin._id,
                name: admin.name,
                email: admin.email,
                role: 'admin',
                token: generateToken(admin._id, 'admin'),
            });
        } else {
            res.status(401).json({ message: "Invalid email or password" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
//Admin LOGOUT
const logoutAdmin = (req, res) => {
    res.json({ message: "Admin logged out successfully" });
};

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET);
};

module.exports = { registerAdmin, loginAdmin, logoutAdmin };