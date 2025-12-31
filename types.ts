
export interface DailyTask {
  description: string;
  volume: 1 | 2 | 3;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  dailyTasks: DailyTask[];
  permissions: string[]; // List of master task IDs/names they are authorized for
  workDays: string[];
  joinDate: string;
  isBackupOnly: boolean; // Indicates the employee is an emergency backup only
}

export type AbsenceType = 'Sick' | 'Vacation' | 'Reserve' | 'Personal' | 'Other';

export interface AbsenceReport {
  id: string;
  employeeId: string;
  employeeName: string;
  startDate: string;
  endDate: string;
  type: AbsenceType;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  aiInsights?: string;
}
