interface Props {
  durationMs: number;
}

// Remount (via key prop) to restart animation for each prompt.
export default function TimerBar({ durationMs }: Props) {
  return (
    <div className="w-full h-2 bg-royal/40 overflow-hidden">
      <div
        className="h-full bg-butter origin-left"
        style={{
          animation: `timer-shrink ${durationMs}ms linear forwards`,
        }}
      />
    </div>
  );
}
