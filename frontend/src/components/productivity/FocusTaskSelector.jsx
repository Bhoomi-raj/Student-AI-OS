import Select from "../ui/Select";

function FocusTaskSelector({
  tasks = [],
  selectedTask,
  onSelect,
  disabled = false,
}) {
  const availableTasks = tasks.filter(
    (task) => task.status !== "completed"
  );

  const selectedExists = availableTasks.some(
    (task) => task.id === selectedTask?.id
  );

  const options = [
    {
      label: "No task selected",
      value: "",
    },

    ...availableTasks.map((task) => ({
      label: task.title,
      value: String(task.id),
    })),
  ];

  if (selectedTask && !selectedExists) {
    options.push({
      label: `${selectedTask.title} (unavailable)`,
      value: String(selectedTask.id),
    });
  }

  return (
    <div className="space-y-2">

      <Select
        label="Link a Task"
        options={options}
        value={
          selectedTask
            ? String(selectedTask.id)
            : ""
        }
        disabled={disabled}
        onChange={(event) => {
          const task = availableTasks.find(
            (item) =>
              String(item.id) === event.target.value
          );

          onSelect(task || null);
        }}
      />

      <p className="text-xs text-text-secondary">
        Associate your focus session with a task.
      </p>

    </div>
  );
}

export default FocusTaskSelector;