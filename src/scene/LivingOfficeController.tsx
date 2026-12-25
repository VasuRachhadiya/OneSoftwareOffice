import { useEffect } from 'react';
import { BUILDER_EMPLOYEES, EMPLOYEE_MAP } from '../data/employees';
import { BREAK_WAYPOINTS } from '../data/rooms';
import { useOfficeStore } from '../store/useOfficeStore';

/**
 * Autonomous Living Office Controller:
 * When idle (not building), roughly half (~5 of 10) of the AI builders freely roam
 * the office — exploring the Coffee Bar, Lunch Cafeteria, Gaming Lounge, Restroom
 * hallway, and Outdoor Patio — while the other half stay at their connected desks.
 * When a Boss command arrives, orchestrator calls sendBuildersToDesks() immediately.
 */
export function LivingOfficeController() {
  useEffect(() => {
    const pickDestination = (empId: string) => {
      const state = useOfficeStore.getState();
      if (state.isBuilding) return;
      const runtime = state.employees[empId as keyof typeof state.employees];
      if (!runtime || runtime.status === 'working' || runtime.status === 'waiting') return;

      // Keep ~40-50% of builders exploring when idle so the floor feels genuinely alive!
      const roamingCount = BUILDER_EMPLOYEES.filter(
        (b) => state.employees[b.id].targetZone !== 'desk'
      ).length;

      if (runtime.targetZone !== 'desk' && (roamingCount > 6 || Math.random() < 0.42)) {
        state.updateEmployee(empId as keyof typeof state.employees, {
          targetZone: 'desk',
          targetPosition: EMPLOYEE_MAP[empId as keyof typeof EMPLOYEE_MAP].homePosition,
          expression: 'happy',
          currentTask: 'Back at workstation',
        });
        return;
      }

      if (roamingCount >= 6) return;

      const occupied = new Set(
        BUILDER_EMPLOYEES.filter((b) => state.employees[b.id].targetZone !== 'desk').map((b) =>
          state.employees[b.id].targetPosition.join(',')
        )
      );
      const free = BREAK_WAYPOINTS.filter((wp) => !occupied.has(wp.position.join(',')));
      const pool = free.length > 0 ? free : BREAK_WAYPOINTS;
      const wp = pool[Math.floor(Math.random() * pool.length)];

      const taskMap: Record<string, string> = {
        coffee: 'Grabbing espresso at the Coffee Bar',
        lunch: 'Having a snack in the Lunch Bistro',
        gaming: 'Playing in the Gaming Lounge',
        restroom: 'Stepped over to the Restrooms',
        hallway: 'Stretching legs in the corridor',
        patio: 'Taking fresh air by the coastal patio',
      };

      state.updateEmployee(empId as keyof typeof state.employees, {
        targetZone: wp.zone,
        targetPosition: wp.position,
        expression: wp.zone === 'gaming' ? 'happy' : 'relaxed',
        currentTask: taskMap[wp.zone] ?? 'Taking a short break',
      });
    };

    // Start exploring quickly (~0.9s) so the office feels alive right away
    const initialId = window.setTimeout(() => {
      const state = useOfficeStore.getState();
      if (state.isBuilding) return;
      ['research', 'designer', 'copywriter', 'qa', 'security', 'database'].forEach((id) => {
        pickDestination(id);
      });
    }, 900);

    // Every 4.5s rotate 1–2 idle builders across the entire studio & patio
    const intervalId = window.setInterval(() => {
      const state = useOfficeStore.getState();
      if (state.isBuilding) return;
      const shuffled = [...BUILDER_EMPLOYEES].sort(() => Math.random() - 0.5);
      pickDestination(shuffled[0].id);
      if (Math.random() > 0.35) pickDestination(shuffled[1].id);
    }, 4500);

    return () => {
      window.clearTimeout(initialId);
      window.clearInterval(intervalId);
    };
  }, []);

  return null;
}
