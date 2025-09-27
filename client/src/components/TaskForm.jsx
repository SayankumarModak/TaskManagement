import React, { useContext, useState } from "react";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

const TaskForm = ({ onSaved }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("medium");
  const [assignedTo, setAssignedTo] = useState(""); // userId
  const [users, setUsers] = useState([]);

  const { user } = useContext(AuthContext);
  // console.log(user);

  // Fetch users for assign dropdown
  React.useEffect(() => {
    const fetchUsers = async () => {
      const res = await api.get("/users");
      setUsers(res.data);
    };
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = await api.post("/tasks", {
      title,
      description,
      dueDate,
      priority,
      assignedTo,
      user,
    });
    console.log("data", data);
    onSaved();
    setTitle("");
    setDescription("");
    setDueDate("");
    setPriority("medium");
    setAssignedTo("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2"
      style={{
        display: "flex",
        flexDirection: "column",
        padding: "10px",
        borderRadius: "5px",
      }}
    >
      <input
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <textarea
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <input
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
      />

      <select value={priority} onChange={(e) => setPriority(e.target.value)}>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="urgent">Urgent</option>
      </select>

      <select
        value={assignedTo}
        onChange={(e) => setAssignedTo(e.target.value)}
      >
        <option value="">Unassigned</option>
        {users.map((user) => (
          <option key={user._id} value={user._id}>
            {user.name}
          </option>
        ))}
      </select>

      <button type="submit">Add Task</button>
    </form>
  );
};

export default TaskForm;
