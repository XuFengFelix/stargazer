import { SkyCanvas } from '../canvas/SkyCanvas';
import { ControlPanel } from '../ui/ControlPanel';
import { StarTooltip } from '../ui/StarTooltip';
import { TimeDisplay } from '../ui/TimeDisplay';
import { DirectionBar } from '../ui/DirectionBar';
import { CompassRose } from '../ui/CompassRose';

export function AppShell() {
  return (
    <div className="w-full h-full relative bg-black">
      <SkyCanvas />
      <ControlPanel />
      <StarTooltip />
      <TimeDisplay />
      <DirectionBar />
      <CompassRose />
    </div>
  );
}
