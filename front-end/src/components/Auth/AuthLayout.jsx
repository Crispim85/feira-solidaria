import React from "react";

export default function AuthLayout({
  imageUrl = "/default.png",
  mobileImageUrl = null,
  overlay = "rgba(15,23,42,0.36)",
  children,
}) {
  const bgStyle = {
    backgroundImage: `url(${imageUrl})`,
    backgroundSize: "cover",
    backgroundPosition: "center center",
    backgroundRepeat: "no-repeat",
  };

  const mobileBgStyle = mobileImageUrl
    ? {
        backgroundImage: `url(${mobileImageUrl})`,
        backgroundSize: "cover",
        backgroundPosition: "center center",
        backgroundRepeat: "no-repeat",
      }
    : null;

  return (
    <div className="min-h-screen w-full relative">
      <div
        className="absolute inset-0 hidden sm:block"
        style={bgStyle}
        aria-hidden="true"
      />

      {mobileImageUrl ? (
        <div
          className="absolute inset-0 sm:hidden"
          style={mobileBgStyle}
          aria-hidden="true"
        />
      ) : null}

      <div
        className="absolute inset-0"
        style={{ background: overlay, pointerEvents: "none" }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
