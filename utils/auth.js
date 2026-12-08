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