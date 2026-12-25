import React from 'react';
import { EMPLOYEES } from '../data/employees';
import { useOfficeStore } from '../store/useOfficeStore';
import { CharacterModel } from './CharacterModel';

export const EmployeesLayer: React.FC = () => {
  const workstationOpenId = useOfficeStore((s) => s.workstationOpenId);
  const showLabels = workstationOpenId === null;

  return (
    <group>
      {EMPLOYEES.map((profile) => (
        <CharacterModel key={profile.id} profile={profile} showLabels={showLabels} />
      ))}
    </group>
  );
};
