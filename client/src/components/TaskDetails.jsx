import React, { useEffect, useState } from "react";
import api from "../services/api";
import { useParams, useNavigate } from "react-router-dom";

export default function TaskDetails() {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const nav = useNavigate();
  useEffect(() => {
    api
      .get(`/tasks/${id}`)
      .then((r) => setTask(r.data))
      .catch(() => nav("/tasks"));
  }, [id]);
  if (!task) return <div>Loading...</div>;
  return (
    <div>
      <h2>{task.title}</h2>
      <div>{task.description}</div>
      <div>
        Due: {task.dueDate ? new Date(task.dueDate).toLocaleString() : "—"}
      </div>
      <div>Status: {task.status}</div>
      <div>Priority: {task.priority}</div>
      <div>
        Assigned to: {task.assignedTo ? task.assignedTo.name : "Unassigned"}
      </div>
    </div>
  );
}
