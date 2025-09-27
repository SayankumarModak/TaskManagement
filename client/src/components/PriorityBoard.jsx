import React from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const PRIORITIES = ["urgent", "high", "medium", "low"];
const COLORS = {
  urgent: "#ffe5e5",
  high: "#fff1db",
  medium: "#fffad1",
  low: "#e6ffe6",
};

export default function PriorityBoard({ tasks, onUpdateTask }) {
  const grouped = PRIORITIES.reduce((acc, p) => {
    acc[p] = tasks.filter((t) => t.priority === p);
    return acc;
  }, {});

  const onDragEnd = async (result) => {
    if (!result.destination) return;

    const from = result.source.droppableId;
    const to = result.destination.droppableId;
    const taskId = result.draggableId;

    if (from === to) return;

    const moving = grouped[from].find((t) => t._id === taskId);
    if (!moving) return;

    const newTask = { ...moving, priority: to };
    onUpdateTask(newTask);
  };

  const boardContainerStyle = {
    padding: "20px",
    maxWidth: "1200px",
    margin: "0 auto",
  };

  const boardGridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
    width: "100%",
  };

  const columnTitleStyle = {
    textAlign: "center",
    marginBottom: "15px",
    fontSize: "16px",
    fontWeight: "bold",
    color: "#902d2dff",
  };

  const taskListStyle = {
    minHeight: "200px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  };

  const taskCardStyle = {
    backgroundColor: "white",
    padding: "12px",
    borderRadius: "6px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    border: "1px solid #ddd",
    cursor: "grab",
  };

  const taskDateStyle = {
    fontSize: "12px",
    color: "#666",
    margin: "5px 0 0 0",
  };

  return (
    <div style={boardContainerStyle}>
      <DragDropContext onDragEnd={onDragEnd}>
        <div style={boardGridStyle}>
          {PRIORITIES.map((p) => (
            <Droppable droppableId={p} key={p}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  style={{
                    backgroundColor: COLORS[p],
                    border: "1px solid #000000ff",
                    borderRadius: "8px",
                    padding: "10px",
                  }}
                >
                  <h3 style={columnTitleStyle}>{p.toUpperCase()}</h3>
                  <div style={taskListStyle}>
                    {grouped[p].map((t, idx) => (
                      <Draggable draggableId={t._id} index={idx} key={t._id}>
                        {(drag) => (
                          <div
                            ref={drag.innerRef}
                            {...drag.draggableProps}
                            {...drag.dragHandleProps}
                            style={{
                              ...taskCardStyle,
                              ...drag.draggableProps.style,
                            }}
                          >
                            <b style={taskDateStyle}> Title: {t.title}</b>
                            <br />
                            <b style={taskDateStyle}>
                              {" "}
                              Description: {t.description}
                            </b>
                            <br />
                            <b style={taskDateStyle}>Status: {t.status}</b>
                            <br />
                            <b style={taskDateStyle}>
                              AssignedTo: {t.assignedTo.name}
                            </b>
                            <p style={taskDateStyle}>
                              {t.dueDate
                                ? new Date(t.dueDate).toLocaleDateString()
                                : "No due date"}
                            </p>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
