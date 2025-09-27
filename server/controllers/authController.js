const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.register = async(req, res) => {
    const { name, email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing fields' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'User exists' });
    const user = await User.create({ name, email, password });
    res.json({ token: generateToken(user._id), user: { id: user._id, email: user.email, name: user.name } });
};

exports.login = async(req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (user && await user.matchPassword(password)) {
        res.json({ token: generateToken(user._id), user: { id: user._id, email: user.email, name: user.name } });
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
};