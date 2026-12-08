const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT token
const signToken = (user) => {
    return jwt.sign(
        {
            _id: user._id,
            email: user.email
        },
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
    );
};

// Verify JWT token
const authMiddleware = async (req, res, next) => {
    let token = req.headers.authorization;

    if (token && token.startsWith('Bearer ')) {
        token = token.slice(7);
    } else {
        return res.status(401).json({
            message: 'Authentication required.'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded._id).select('-password');

        if (!user) {
            return res.status(401).json({
                message: 'User not found.'
            });
        }

        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({
            message: 'Invalid or expired token.'
        });
    }

};

module.exports = { signToken, authMiddleware };