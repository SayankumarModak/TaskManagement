import React, { useState, useEffect, useContext } from "react";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import PriorityBoard from "../components/PriorityBoard";
import ConfirmDialog from "../components/ConfirmDialog";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

const TasksPage = () => {
  const { user, logout } = useContext(AuthContext);

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]); // <-- added
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState(null);

  // Fetch tasks
  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks");
      console.log("res", res);
      setTasks(res.data.tasks);
      console.log("new tasks fetched");
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      const usersArray = res.data.map((u) => ({ _id: u._id, name: u.name }));
      setUsers(usersArray);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, []);

  const handleAddTask = async () => {
    try {
      const res = await fetchTasks();
      console.log("res", res);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = (taskId) => {
    setDeleteTaskId(taskId);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/tasks/${deleteTaskId}`);
      setTasks((prev) => prev.filter((t) => t._id !== deleteTaskId));
      setConfirmOpen(false);
      setDeleteTaskId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTask = async (updatedTask) => {
    try {
      await api.put(`/tasks/${updatedTask._id}`, updatedTask);
      let userObj = null;
      if (
        typeof updatedTask.assignedTo === "string" &&
        updatedTask.assignedTo
      ) {
        userObj = users.find((u) => u._id === updatedTask.assignedTo) || null;
      } else if (
        typeof updatedTask.assignedTo === "object" &&
        updatedTask.assignedTo
      ) {
        userObj = updatedTask.assignedTo;
      }
      setTasks((prev) =>
        prev.map((task) =>
          task._id === updatedTask._id
            ? { ...updatedTask, assignedTo: userObj }
            : task
        )
      );
    } catch (err) {
      console.error(err);
    }
  };
  console.log(users);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Task Management</h1>
        <div>
          <span className="mr-4">Hello, {user?.name}</span>
          <button
            onClick={logout}
            className="bg-red-500 text-white px-3 py-1 rounded"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Create New Task</h2>
        <TaskForm onSaved={handleAddTask} users={users} />
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">All Tasks</h2>
        <TaskList
          tasks={tasks}
          users={users}
          onDelete={handleDeleteTask}
          onUpdateTask={handleUpdateTask}
        />
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-2">Priority Board</h2>
        <PriorityBoard tasks={tasks} onUpdateTask={handleUpdateTask} />
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Task"
        description="Do you really want to delete this task? This action cannot be undone."
      />
    </div>
  );
};

export default TasksPage;
