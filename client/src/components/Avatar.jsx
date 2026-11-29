const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-xl",
  xl: "h-28 w-28 text-3xl",
};

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

// Shows the photo when there is one, otherwise the initials.
// Pass `label` when the avatar is the only place the name appears.
export default function Avatar({
  name,
  src,
  size = "md",
  label,
  className = "",
}) {
  const shape = `flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-canvas font-semibold ${SIZES[size]} ${className}`;

  if (src) {
    return (
      <img src={src} alt={label || ""} className={`${shape} object-cover`} />
    );
  }

  return (
    <span
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      className={shape}
    >
      {initials(name)}
    </span>
  );
}
