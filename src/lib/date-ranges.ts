export interface DateRange {
  start: Date;
  end: Date;
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getTodayRange(now = new Date()): DateRange {
  return {
    start: startOfDay(now),
    end: now,
  };
}

export function getYesterdayRange(now = new Date()): DateRange {
  const todayStart = startOfDay(now);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  return {
    start: yesterdayStart,
    end: todayStart,
  };
}

export function getThisWeekRange(now = new Date()): DateRange {
  const todayStart = startOfDay(now);
  const day = todayStart.getDay(); 
  const diffToMonday = day === 0 ? 6 : day - 1;
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - diffToMonday);
  return {
    start: weekStart,
    end: now,
  };
}

export function getLastWeekRange(now = new Date()): DateRange {
  const { start: thisWeekStart } = getThisWeekRange(now);
  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);
  return {
    start: lastWeekStart,
    end: thisWeekStart,
  };
}

export function getThisMonthRange(now = new Date()): DateRange {
  const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  return { start, end: now };
}
