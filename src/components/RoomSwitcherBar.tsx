import React from 'react';
import { Crown, DoorClosed, Hand, Rotate3D } from 'lucide-react';
import { ROOM_PRESETS } from '../data/rooms';
import { useOfficeStore } from '../store/useOfficeStore';

export const RoomSwitcherBar: React.FC = () => {
  const activeRoom = useOfficeStore((s) => s.activeRoom);
  const goToRoom = useOfficeStore((s) => s.goToRoom);
  const panMode = useOfficeStore((s) => s.panMode);
  const setPanMode = useOfficeStore((s) => s.setPanMode);
  const insideCabin = useOfficeStore((s) => s.insideCabin);
  const exitCabin = useOfficeStore((s) => s.exitCurrentCabin);

  return (
    <div className="pointer-events-none fixed left-3 top-[66px] z-20 flex max-w-[calc(100vw-24px)] flex-col gap-1.5 sm:left-5">
      <div className="pointer-events-auto glass-panel flex flex-wrap items-center gap-1 rounded-2xl p-1">
        {ROOM_PRESETS.map((preset) => {
          const active = activeRoom === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => goToRoom(preset.id)}
              title={preset.description}
              className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white/80'
              }`}
            >
              {preset.id === 'boss' && <Crown className="h-3 w-3 text-amber-400" />}
              <span className="hidden sm:inline">{preset.label}</span>
              <span className="sm:hidden">{preset.shortLabel}</span>
            </button>
          );
        })}
        <div className="mx-0.5 h-4 w-px bg-slate-300/80" />
        <button
          type="button"
          onClick={() => setPanMode(!panMode)}
          title={panMode ? 'Pan Mode active (drag to glide)' : 'Orbit Mode active (drag to rotate 360°, right-drag to pan)'}
          className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
            panMode ? 'bg-sky-600 text-white' : 'text-slate-700 hover:bg-white/80'
          }`}
        >
          {panMode ? <Hand className="h-3 w-3" /> : <Rotate3D className="h-3 w-3" />}
          <span>{panMode ? 'Pan' : 'Orbit'}</span>
        </button>
        {insideCabin && (
          <>
            <div className="mx-0.5 h-4 w-px bg-slate-300/80" />
            <button
              type="button"
              onClick={() => exitCabin()}
              className="flex items-center gap-1 rounded-xl bg-amber-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 shadow-sm transition hover:bg-amber-400 cursor-pointer"
              title="Step outside and close the door"
            >
              <DoorClosed className="h-3 w-3" aria-hidden="true" />
              <span>
                Exit{' '}
                {insideCabin === 'restroom_men'
                  ? "MEN'S RESTROOM"
                  : insideCabin === 'restroom_women'
                    ? "WOMEN'S RESTROOM"
                    : insideCabin.toUpperCase()}
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
