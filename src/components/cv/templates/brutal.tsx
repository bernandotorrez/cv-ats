import type { CSSProperties, ReactNode } from "react";

/**
 * Kotak neobrutalism: garis hitam tebal + bayangan hitam keras di kanan-bawah.
 * Bayangan digambar sebagai elemen sendiri, bukan box-shadow, karena PDF dibuat
 * dengan html2canvas yang tidak menggambar box-shadow.
 */
export function BrutBox({
  children,
  bg = "#ffffff",
  offset = 4,
  border = 2,
  radius = 0,
  style,
  innerStyle,
}: {
  children: ReactNode;
  bg?: string;
  offset?: number;
  border?: number;
  radius?: number;
  style?: CSSProperties;
  innerStyle?: CSSProperties;
}) {
  return (
    <div
      style={{
        position: "relative",
        marginRight: offset,
        marginBottom: offset,
        breakInside: "avoid",
        ...style,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: offset,
          left: offset,
          right: -offset,
          bottom: -offset,
          backgroundColor: "#111111",
          borderRadius: radius,
        }}
      />
      <div
        style={{
          position: "relative",
          backgroundColor: bg,
          border: `${border}px solid #111111`,
          borderRadius: radius,
          ...innerStyle,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** Font monospace untuk label; nama font asli supaya canvas PDF bisa menggambarnya. */
export const MONO_STACK = "Menlo, Consolas, 'Courier New', monospace";
