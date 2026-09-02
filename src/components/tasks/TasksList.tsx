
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
      <div className="text-center py-16">
        <p className="text-2xl mb-2">🎯</p>
        <h3 className="text-lg font-bold text-foreground mb-1">No Active Tasks</h3>
        <p className="text-sm text-muted-foreground">Check back soon — new tasks drop regularly.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-[140px]">
      <h2 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-widest px-1">
        Available Tasks
      </h2>

      <div className="space-y-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    </div>
  );
};

export default TasksList;
