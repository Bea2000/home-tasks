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
  task_frequency: {
    task: Task;
    count: number;
    total_points: number;
  }[];
  members: Member[];
}
