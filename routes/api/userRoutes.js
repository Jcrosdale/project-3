const router = require('express').Router();
const User = require('../../models/User');
const { signToken } = require('../../utils/auth.js');

// POST /api/users/register - Create a new user
router.post('/register', async(req, res) => {
    try {
        const user = await User.create(req.body);
        const token = signToken(user);

        res.status(201).json({ 
            token, 
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            } 
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({
                message: 'An account with this email already exists.'
            });
        }

        res.status(400).json({
            message: 'Registration failed.',
            err: err.message
        });
    }
});

// POST /api/users/login - Authenticate a user
router.post('/login', async (req, res) => {
    try {
        const user = await User.findOne({
            email: req.body.email
        });

        if(!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const correctPassword = await user.isCorrectPassword(req.body.password);

        if (!correctPassword) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }
        const token = signToken(user);

        res.json({ 
            token, 
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            } 
        });
        } catch (err) {
            res.status(500).json({
                message: 'Login failed.',
                err: err.message
            });
        }
    });

module.exports = router;