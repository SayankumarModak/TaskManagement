const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/taskController');

router.use(protect);
router.post('/', ctrl.createTask);
router.get('/', ctrl.getTasks);
router.get('/:id', ctrl.getTask);
router.put('/:id', ctrl.updateTask);
router.patch('/:id/status', ctrl.updateStatus);
router.patch('/:id/priority', ctrl.updatePriority);
router.delete('/:id', ctrl.deleteTask);

module.exports = router;