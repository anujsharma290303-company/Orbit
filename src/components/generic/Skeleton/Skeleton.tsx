import styles from "./Skeleton.module.css";

type SkeletonProps = {
  width: string | number;
  height: string | number;
  borderRadius?: string;
  className?: string;
};

export function Skeleton({
  width,
  height,
  borderRadius = "4px",
  className = "",
}: SkeletonProps) {
  return (
    <div
      role="presentation"
      aria-hidden="true"
      className={`${styles.shimmer} ${className}`.trim()}
      style={{
        width,
        height,
        borderRadius,
      }}
    />
  );
}