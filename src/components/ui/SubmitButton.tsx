type SubmitButtonProps = {
  pending: boolean;
  children: React.ReactNode;
  pendingLabel?: string;
};

export function SubmitButton({ pending, children, pendingLabel = "Memproses..." }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary-container text-label-lg text-on-primary shadow-md shadow-primary-container/20 transition-all duration-200 hover:bg-on-primary-fixed-variant active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending ? (
        <>
          <span
            className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
            aria-hidden
          />
          <span>{pendingLabel}</span>
        </>
      ) : (
        <>
          <span>{children}</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden>
            arrow_forward
          </span>
        </>
      )}
    </button>
  );
}
