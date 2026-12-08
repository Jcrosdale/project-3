require('dotenv').config();

const express = require('express');
const connect = require('./config/connection');

const userRoutes = require('./routes/api/userRoutes');
const projectRoutes = require('./routes/api/projectRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Parse incoming JSON
app.use(express.json());
