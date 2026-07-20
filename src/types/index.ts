export interface Member {
  id: string;
  name: string;
  phone: string;
  callmebot_apikey: string | null;
  created_at: string;
}

export interface Task {
  id: string;
  name: string;
  points: number;
  created_at: string;
  updated_at: string;
}

export interface TaskCompletion {
  id: string;
  task_id: string;
  member_id: string;
  points_earned: number;
  completed_at: string;
  task?: Task;
  member?: Member;
}

export interface PeriodSummary {
  total_points: number;
  by_member: { member: Member; points: number }[];
  by_task: { task: Task; points: number; count: number }[];
}

export type PointsByDayRow = Record<string, number | string>;

export interface MetricsResult {
  points_by_day: PointsByDayRow[];
  members: Member[];
  by_member: {
    member: Member;
    count: number;
    points: number;
  }[];
  tasks_last_done: {
    task: Task;
    last_completed_at: string | null;
  }[];
  total_completions: number;
  total_points: number;
}
