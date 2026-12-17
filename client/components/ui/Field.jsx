export default function Field({ label, error, trailing, className = '', inputClassName = '', ...props }) {
  return (
    <label className={`relative block ${className}`}>
      <span className="text-[0.875rem] font-medium text-cream/90">{label}</span>
      <input
        {...props}
        aria-invalid={!!error}
        className={`mt-2 block h-12 w-full rounded-sm border bg-surface px-4 text-[1rem] text-cream outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-subtle focus:border-brass focus:shadow-[0_0_0_3px_rgb(201_162_103/0.18)] ${
          error ? 'border-danger' : 'border-control/60 hover:border-control'
        } ${inputClassName}`}
      />
      {trailing}
      {error && <span className="mt-1.5 block text-[0.8125rem] text-danger">{error}</span>}
    </label>
  );
}
