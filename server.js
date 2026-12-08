require('dotenv').config();

const express = require('express');
const connect = require('./config/connection');

const userRoutes = require('./routes/api/userRoutes');
const projectRoutes = require('./routes/api/projectRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Parse incoming JSON
app.use(express.json());

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'TaskMaster API is running.' });
});

// Connect to MongoDB
const startServer = async () => {
    try {
        await connect();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error('Server startup failed:', error.message);
    }
};

startServer();