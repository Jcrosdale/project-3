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

router.get('/projects/:projectId/tasks', async (req, res) => {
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

        const tasks = await Task.find({
            project: project._id
        });

        res.json(tasks);
    } catch (err) {
        const status = err.name === 'CastError' ? 400 : 500;

        res.status(status).json({
            message: 'Unable to retrieve tasks.',
            error: err.message
        });
    }
});

// Update task
router.put('/tasks/:taskId', async(req, res) => {
    try {
        const task = await Task.findById(req.params.taskId);

        if (!task) {
            return res.status(404).json({
                message: 'Task not found.'
            });
        }

        // Find task's parent project
        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: 'Parent project not found.'
            });
        }

        // Verify ownership of parent project
        if (project.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'Not authorized to update this task.'
            });
        }

        const updatedTask = await Task.findByIdAndUpdate(
            req.params.taskId,
            {
                title: req.body.title,
                description: req.body.description,
                status: req.body.status
            },
            {
                new: true,
                runValidators: true
            }
        );

        res.json(updatedTask);
    } catch (err) {
        const status = ['CastError', 'ValidationError'].includes(err.name) ? 400 : 500;

        res.status(status).json({
            message: 'Unable to update task.',
            error: err.message
        });
    }
});

// Delete
router.delete('tasks/:taskId', async (req, res) => {
    try {
        const task = await Task.findById(req.params.taskId);

        if (!task) {
            return res.status(404).json({
                message: 'Task not found.'
            });
        }

        // Find task parent project
        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: 'Parent project not found.'
            });
        }

        // Verify ownership of parent project
        if (project.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'Not authorized to delete this task.'
            });
        }

        await Task.findByIdAndDelete(req.params.taskId);

        res.json({
            message: 'Task deleted successfully.'
        });
    } catch (err) {
        const status = err.name === 'CastError' ? 400 : 500;

        res.status(status).json({
            message: 'Unable to delete task.',
            error: err.message
        });
    }
});

module.exports = router;