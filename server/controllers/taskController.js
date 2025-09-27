const Task = require('../models/Task');

exports.createTask = async(req, res) => {
    const { title, description, dueDate, priority, assignedTo } = req.body;
    const task = await Task.create({
        title,
        description,
        dueDate,
        priority: priority || 'medium',
        assignedTo: assignedTo || null,
        createdBy: req.user._id
    });
    res.status(201).json(task);
};

exports.getTasks = async(req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const { priority, status, search, assignedTo, my } = req.query;
    const query = {};
    if (priority) query.priority = priority;
    if (status) query.status = status;
    if (search) query.title = { $regex: search, $options: 'i' };
    if (assignedTo) query.assignedTo = assignedTo;
    if (my === '1') query.assignedTo = req.user._id; // view own assigned tasks
    // restrict non-admins? (here we show all; optionally filter)
    const total = await Task.countDocuments(query);
    const tasks = await Task.find(query)
        .sort({ priority: -1, dueDate: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('assignedTo', 'name email');
    res.json({ tasks, page, totalPages: Math.ceil(total / limit), total });
};

exports.getTask = async(req, res) => {
    const task = await Task.findById(req.params.id).populate('assignedTo', 'name email');
    if (!task) return res.status(404).json({ message: 'Not found' });
    res.json(task);
};

exports.updateTask = async(req, res) => {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Not found' });
    // optionally allow only creator or assigned user or admin
    const updates = ['title', 'description', 'dueDate', 'priority', 'assignedTo', 'status'];
    updates.forEach(key => { if (key in req.body) task[key] = req.body[key]; });
    await task.save();
    res.json(task);
};

exports.deleteTask = async(req, res) => {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Not found' });
    await task.deleteOne()
    res.json({ message: 'Deleted' });
};

exports.updateStatus = async(req, res) => {
    const { status } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Not found' });
    task.status = status;
    await task.save();
    res.json(task);
};

exports.updatePriority = async(req, res) => {
    const { priority } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Not found' });
    task.priority = priority;
    await task.save();
    res.json(task);
};