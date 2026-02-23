
import TaskCard from '@/components/TaskCard';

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
}

const TasksList = ({ tasks }: TasksListProps) => {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-2xl font-bold text-foreground mb-4">No Active Tasks</h3>
        <p className="text-muted-foreground">This business doesn't have any active tasks right now. Check back later!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-md:space-y-3">
      <h2 className="text-2xl font-bold text-foreground mb-6 max-md:text-xl max-md:mb-3">Available Tasks</h2>
      
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
};

export default TasksList;
