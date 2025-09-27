import React, { useEffect, useState } from "react";
import "../style/TaskList.css";

const TaskList = ({ tasks, users, onDelete, onUpdateTask }) => {
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [detailsTaskId, setDetailsTaskId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [tasksPerPage, setTasksPerPage] = useState(5);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    dueDate: "",
    status: "pending",
    priority: "medium",
    assignedTo: "",
  });

  const totalTasks = tasks?.length || 0;
  const totalPages = Math.ceil(totalTasks / tasksPerPage);
  const startIndex = (currentPage - 1) * tasksPerPage;
  const endIndex = startIndex + tasksPerPage;
  const currentTasks = tasks?.slice(startIndex, endIndex) || [];

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [totalTasks, currentPage, totalPages]);

  useEffect(() => {
    if (editingTaskId) {
      const updatedTask = tasks.find((t) => t._id === editingTaskId);
      if (updatedTask) {
        setFormData({
          title: updatedTask.title,
          description: updatedTask.description || "",
          dueDate: updatedTask.dueDate ? updatedTask.dueDate.split("T")[0] : "",
          status: updatedTask.status,
          priority: updatedTask.priority,
          assignedTo: updatedTask.assignedTo?._id || "",
        });
      }
    }
  }, [tasks, editingTaskId]);

  const resetFormData = () => {
    setFormData({
      title: "",
      description: "",
      dueDate: "",
      status: "pending",
      priority: "medium",
      assignedTo: "",
    });
  };

  const handleEdit = (task) => {
    setEditingTaskId(task._id);
    setFormData({
      title: task.title,
      description: task.description || "",
      dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
      status: task.status,
      priority: task.priority,
      assignedTo: task.assignedTo?._id || "",
    });
  };

  const handleCancel = () => {
    setEditingTaskId(null);
    resetFormData();
  };

  const handleSave = async (taskId) => {
    const updatedTask = { ...formData, _id: taskId };
    await onUpdateTask(updatedTask);

    const userObj = users.find((u) => u._id === formData.assignedTo) || null;
    const taskIndex = tasks.findIndex((t) => t._id === taskId);
    if (taskIndex !== -1) {
      tasks[taskIndex] = {
        ...tasks[taskIndex],
        ...formData,
        assignedTo: userObj,
      };
    }

    setEditingTaskId(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "assignedTo" ? String(value) : value,
    }));
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    setEditingTaskId(null);
    setDetailsTaskId(null);
  };

  const handleTasksPerPageChange = (e) => {
    const newTasksPerPage = parseInt(e.target.value);
    setTasksPerPage(newTasksPerPage);
    setCurrentPage(1);
  };

  const toggleDetails = (taskId) => {
    setDetailsTaskId(detailsTaskId === taskId ? null : taskId);
  };

  const formatDate = (dateString) => {
    return dateString
      ? new Date(dateString).toLocaleDateString()
      : "No due date";
  };

  const formatDateTime = (dateString) => {
    return dateString ? new Date(dateString).toLocaleString() : "No due date";
  };

  const getStatusClass = (status) => {
    return `status-badge status-${status.replace(" ", "-")}`;
  };

  const getPriorityClass = (priority) => {
    return `priority-badge priority-${priority}`;
  };

  const generatePageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      const startPage = Math.max(1, currentPage - 2);
      const endPage = Math.min(totalPages, currentPage + 2);

      if (startPage > 1) {
        pageNumbers.push(1);
        if (startPage > 2) pageNumbers.push("...");
      }

      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }

      if (endPage < totalPages) {
        if (endPage < totalPages - 1) pageNumbers.push("...");
        pageNumbers.push(totalPages);
      }
    }

    return pageNumbers;
  };

  const renderEditMode = (task) => (
    <div className="edit-mode">
      <input
        type="text"
        name="title"
        value={formData.title}
        onChange={handleChange}
        placeholder="Task title"
        className="form-input"
      />
      <textarea
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Task description"
        className="form-textarea"
      />
      <input
        type="date"
        name="dueDate"
        value={formData.dueDate}
        onChange={handleChange}
        className="form-input"
      />
      <select
        name="status"
        value={formData.status}
        onChange={handleChange}
        className="form-input"
      >
        <option value="pending">Pending</option>
        <option value="in-progress">In Progress</option>
        <option value="completed">Completed</option>
      </select>
      <select
        name="priority"
        value={formData.priority}
        onChange={handleChange}
        className="form-input"
      >
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="urgent">Urgent</option>
      </select>
      <select
        name="assignedTo"
        value={formData.assignedTo || ""}
        onChange={handleChange}
        className="form-input"
      >
        <option value="">Unassigned</option>
        {users.map((user) => (
          <option key={user._id} value={user._id}>
            {user.name}
          </option>
        ))}
      </select>
      <div className="edit-buttons">
        <button onClick={() => handleSave(task._id)} className="btn btn-save">
          Save Changes
        </button>
        <button onClick={handleCancel} className="btn btn-cancel">
          Cancel
        </button>
      </div>
    </div>
  );

  const renderTaskContent = (task) => (
    <div className="task-content">
      <h3 className="task-title">{task.title}</h3>

      {task.description && (
        <p className="task-field">
          <strong>Description:</strong> {task.description}
        </p>
      )}

      <p className="task-field">
        <strong>Due Date:</strong> {formatDate(task.dueDate)}
      </p>

      <p className="task-field">
        <strong>Status:</strong>{" "}
        <span className={getStatusClass(task.status)}>{task.status}</span>
      </p>

      <p className="task-field">
        <strong>Priority:</strong>{" "}
        <span className={getPriorityClass(task.priority)}>{task.priority}</span>
      </p>

      <p className="task-field">
        <strong>Assigned To:</strong> {task.assignedTo?.name || "Unassigned"}
      </p>

      <div className="task-actions">
        <button onClick={() => handleEdit(task)} className="btn btn-edit">
          Edit Task
        </button>
        <button onClick={() => onDelete(task._id)} className="btn btn-delete">
          Delete
        </button>
        <button
          onClick={() => toggleDetails(task._id)}
          className="btn btn-details"
        >
          {detailsTaskId === task._id ? "Hide Details" : "Show Details"}
        </button>
      </div>

      {detailsTaskId === task._id && (
        <div className="task-details">
          <p>
            <strong>Task ID:</strong> {task._id}
          </p>
          <p>
            <strong>Title:</strong> {task.title}
          </p>
          <p>
            <strong>Description:</strong> {task.description || "No description"}
          </p>
          <p>
            <strong>Status:</strong> {task.status}
          </p>
          <p>
            <strong>Priority:</strong> {task.priority}
          </p>
          <p>
            <strong>Due Date:</strong> {formatDateTime(task.dueDate)}
          </p>
          <p>
            <strong>Assigned To:</strong>{" "}
            {task.assignedTo?.name || "Unassigned"}
          </p>
          <p>
            <strong>Assigned User ID:</strong> {task.assignedTo?._id || "N/A"}
          </p>
        </div>
      )}
    </div>
  );

  const renderPaginationControls = () => (
    <div className="pagination-controls">
      <div className="pagination-info">
        Showing {startIndex + 1}-{Math.min(endIndex, totalTasks)} of{" "}
        {totalTasks} tasks
      </div>

      <div className="tasks-per-page-selector">
        <span className="tasks-per-page-label">Tasks per page:</span>
        <select
          value={tasksPerPage}
          onChange={handleTasksPerPageChange}
          className="select-input"
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={15}>15</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
        </select>
      </div>

      <div className="pagination-buttons">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="pagination-button"
        >
          Previous
        </button>

        {generatePageNumbers().map((page, index) => (
          <button
            key={index}
            onClick={() => typeof page === "number" && handlePageChange(page)}
            className={`pagination-button ${
              page === currentPage ? "active" : ""
            } ${page === "..." ? "ellipsis" : ""}`}
            disabled={page === "..."}
          >
            {page}
          </button>
        ))}

        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages || totalPages === 0}
          className="pagination-button"
        >
          Next
        </button>
      </div>
    </div>
  );

  return (
    <div className="tasklist-container">
      {renderPaginationControls()}

      <div className="task-grid">
        {currentTasks && currentTasks.length > 0 ? (
          currentTasks.map((task) => (
            <div key={task._id} className="task-card">
              {editingTaskId === task._id
                ? renderEditMode(task)
                : renderTaskContent(task)}
            </div>
          ))
        ) : (
          <div className="no-tasks">
            No tasks found. Create your first task to get started!
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskList;
