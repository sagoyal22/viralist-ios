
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
  expires_at?: string | null;
  inspiration_links?: string[] | null;
  content_formats?: string[] | null;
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
    <div className="space-y-4 md:space-y-5">
      <h2 className="text-xl font-bricolage font-bold text-foreground">Available Tasks</h2>
      
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
};

export default TasksList;
