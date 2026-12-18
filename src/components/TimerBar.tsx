interface Props {
  durationMs: number;
}

// Remount (via key prop) to restart animation for each prompt.
export default function TimerBar({ durationMs }: Props) {
  return (
    <div className="w-full max-w-xl h-2 bg-royal/40 rounded-full overflow-hidden">
      <div
        className="h-full bg-butter rounded-full origin-left"
        style={{
          animation: `timer-shrink ${durationMs}ms linear forwards`,
        }}
      />
    </div>
  );
}
