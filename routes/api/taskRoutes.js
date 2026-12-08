const router = require('express').Router();

const Task = require('../../models/Task');
const Project = require('../../models/Project');
const { authMiddleware } = require('../..utils/auth');

// Protect all task routes
router.use(authMiddleware);

router.post('/projects/:projectId/tasks', async(req, res) => {
    try {
        const project = await Project.findById(req.params.projectId);

        if (!project) {
            return res.status(404).json({
                message: 'Project not found.'
            });
        }

        if (project.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'Not authorized to access this project.'
            });
        }

        const task = await Task.create({
            title: req.body.title,
            description: req.body.description,
            status: req.body.status,
            project: project._id
        });

        res.status(201).json(task)

    } catch (err) {
        const status = err.name === 'ValidationError' ? 400 : err.name === 'CastError' ? 400 : 500;

        res.status(status).json({
            message: 'Unable to create task.',
            error: err.message
        });
    }
});

r