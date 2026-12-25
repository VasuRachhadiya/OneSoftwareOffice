import { useEffect } from 'react';
import { BUILDER_EMPLOYEES, EMPLOYEE_MAP } from '../data/employees';
import { BREAK_WAYPOINTS } from '../data/rooms';
import { useOfficeStore } from '../store/useOfficeStore';

/** Shared registry so builders & ambient teammates NEVER claim the same chair/stool/spot simultaneously! */
export const claimedBreakSpots = new Map<string, string>();
export const MAX_BUILDER_ROAMERS = 2;

/**
 * Calm, realistic Living Office Controller:
 * Keeps ~85% of the studio seated & focused at their desks at any moment.
 * Only up to 2 builders at a time take staggered breaks (taking turns one-by-one every ~11s),
 * eliminating office hallway traffic jams while keeping the space naturally alive!
 */
export function LivingOfficeController() {
  useEffect(() => {
    let cursor = 0;

    const sendBackToDesk = (empId: string) => {
      const state = useOfficeStore.getState();
      claimedBreakSpots.delete(`b:${empId}`);
      state.updateEmployee(empId as keyof typeof state.employees, {
        targetZone: 'desk',
        targetPosition: EMPLOYEE_MAP[empId as keyof typeof EMPLOYEE_MAP].homePosition,
        expression: 'happy',
        currentTask: 'Ready at workstation',
      });
    };

    const sendOnBreak = (empId: string) => {
      const state = useOfficeStore.getState();
      if (state.isBuilding) return;
      const runtime = state.employees[empId as keyof typeof state.employees];
      if (!runtime || runtime.status === 'working' || runtime.status === 'waiting') return;

      const used = new Set(claimedBreakSpots.values());
      const free = BREAK_WAYPOINTS.filter((wp) => !used.has(wp.id));
      if (free.length === 0) return;

      const wp = free[Math.floor(Math.random() * free.length)];
      claimedBreakSpots.set(`b:${empId}`, wp.id);

      const taskMap: Record<string, string> = {
        coffee: 'Having espresso at the Coffee Bar',
        lunch: 'Seated in the Lunch Bistro',
        gaming: wp.seated ? 'Relaxing on the Gaming Sofa' : 'Taking a quick arcade/foosball break',
        restroom: 'Stepped over to the Restrooms',
        hallway: 'Quick stretch in the corridor',
        patio: 'Fresh air on the coastal patio',
      };

      state.updateEmployee(empId as keyof typeof state.employees, {
        targetZone: wp.zone,
        targetPosition: wp.position,
        expression: wp.zone === 'gaming' ? 'happy' : 'relaxed',
        currentTask: taskMap[wp.zone] ?? 'Taking a short break',
      });
    };

    // Staggered realistic opening: just 2 builders take a break initially (ZERO crowding!)
    const t1 = window.setTimeout(() => {
      const state = useOfficeStore.getState();
      if (!state.isBuilding) sendOnBreak('research');
    }, 1800);
    const t2 = window.setTimeout(() => {
      const state = useOfficeStore.getState();
      if (!state.isBuilding) sendOnBreak('designer');
    }, 4800);

    // Every 11s, rotate ONE builder back to their desk and let the next builder take their turn
    const intervalId = window.setInterval(() => {
      const state = useOfficeStore.getState();
      if (state.isBuilding) {
        BUILDER_EMPLOYEES.forEach((b) => claimedBreakSpots.delete(`b:${b.id}`));
        return;
      }

      const roaming = BUILDER_EMPLOYEES.filter((b) => state.employees[b.id].targetZone !== 'desk');
      if (roaming.length > 0) {
        sendBackToDesk(roaming[0].id);
      }

      if (roaming.length - (roaming.length > 0 ? 1 : 0) < MAX_BUILDER_ROAMERS) {
        const seated = BUILDER_EMPLOYEES.filter((b) => state.employees[b.id].targetZone === 'desk');
        if (seated.length > 0) {
          const next = seated[cursor % seated.length];
          cursor += 1;
          sendOnBreak(next.id);
        }
      }
    }, 11000);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearInterval(intervalId);
      BUILDER_EMPLOYEES.forEach((b) => claimedBreakSpots.delete(`b:${b.id}`));
    };
  }, []);

  return null;
}