const router = require('express').Router();
const Project = require('../../models/Project');
const { authMiddleware } = require('../../utils/auth.js');

// Apply authMiddleware to all routes in this file
router.use(authMiddleware);

// GET /api/notes - Get all notes for the logged-in user
// THIS IS THE ROUTE THAT CURRENTLY HAS THE FLAW
router.get('/', async (req, res) => {
    // This currently finds all notes in the database.
    // It should only find notes owned by the logged in user.
    try {
        const projects = await Project.find({user: req.user._id });
        res.json(projects);
    } catch (err) {
        res.status(500).json({
            message: 'Unable to retrieve projects.',
            error: err.message
        });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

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

        res.json(project);
    } catch (err) {
        res.status(400).json({
            message: 'Unable to retrieve project.',
            error: err.message
        });
    }
});

// POST /api/notes - Create a new note
router.post('/', async (req, res) => {
    try {
        const project = await Project.create({
            name: req.body.name,
            description: req.body.description,
            // The user ID needs to be added here
            user: req.user._id
        });
            
        res.status(201).json(project);
    } catch (err) {
        res.status(400).json({
            message: 'Unable to create project.',
            error: err.message
        });
    }
});

// PUT /api/notes/:id - Update a note
router.put('/:id', async (req, res) => {
    try {
        // This needs an authorization check
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ 
                message: 'No project found with this id!' 
            });
        }

        if (!project.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "User is not authorized to update this project."
            });
        }
        const updatedProject = await Project.findByIdAndUpdate(
            req.params.id,
            {
                name: req.body.name,
                description: req.body.description
            },
            { new: true, runValidators: true }
        );

        res.json(updatedProject);

    } catch (err) {
        res.status(400).json({
            message: 'Unable to update project.',
            error: err.message
        });
    }
});

// DELETE /api/notes/:id - Delete a note
router.delete('/:id', async (req, res) => {
    try {
        // This needs an authorization check
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'No project found!' });
        }

        if (project.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "User is not authorized to delete this project." })
        }

        await Project.findByIdAndDelete(req.params.id)

        res.json({ message: 'Project deleted successfully!' });
        
    } catch (err) {
        res.status(400).json({
            message: 'Unable to delete project.',
            error: err.message
        });
    }
});

module.exports = router;