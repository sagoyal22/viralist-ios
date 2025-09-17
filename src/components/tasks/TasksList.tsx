
import TaskCard from '@/components/TaskCard';
import TaskSubmissionForm from '@/components/TaskSubmissionForm';

interface Task {
  id: string;
  title: string;
  description: string;
  reward: number;
  reward_description: string;
  platform: string;
  quantity: number;
  is_repeatable: boolean;
}

interface TasksListProps {
  tasks: Task[];
  selectedTask: string | null;
  submitting: string | null;
  onStartTask: (taskId: string) => void;
  onSubmitTask: (taskId: string, proofUrl: string) => void;
  onCancelTask: () => void;
}

const TasksList = ({ 
  tasks, 
  selectedTask, 
  submitting, 
  onStartTask, 
  onSubmitTask, 
  onCancelTask 
}: TasksListProps) => {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-2xl font-bold text-gray-700 mb-4">No Active Tasks</h3>
        <p className="text-gray-600">This business doesn't have any active tasks right now. Check back later!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-black mb-6">Available Tasks</h2>
      
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onStartTask={onStartTask}
          isSelected={selectedTask === task.id}
        >
          <TaskSubmissionForm
            onSubmit={(proofUrl) => onSubmitTask(task.id, proofUrl)}
            onCancel={onCancelTask}
            isSubmitting={submitting === task.id}
            taskPlatform={task.platform}
          />
        </TaskCard>
      ))}
    </div>
  );
};

export default TasksList;
