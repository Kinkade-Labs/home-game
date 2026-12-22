/** 2G's line icons (`svg.i`). */

const I = ({ children }: { children: React.ReactNode }) => (
  <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
    {children}
  </svg>
);

export const BackIcon = () => (
  <I>
    <path d="M15 18l-6-6 6-6" />
  </I>
);
export const InfoIcon = () => (
  <I>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4M12 8h.01" />
  </I>
);
export const FeedbackIcon = () => (
  <I>
    <path d="M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7" />
    <path d="m9 12 9-9a2.12 2.12 0 0 1 3 3l-9 9-4 1zM16 5l3 3" />
  </I>
);
export const ChatIcon = () => (
  <I>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </I>
);
export const MicIcon = () => (
  <I>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </I>
);
export const MicOffIcon = () => (
  <I>
    <path d="M9 9v2a3 3 0 0 0 5 2.2M15 11V6a3 3 0 0 0-5.7-1.3M5 11a7 7 0 0 0 11.5 5.4M19 11a7 7 0 0 1-.6 2.8M12 18v3M4 4l16 16" />
  </I>
);
export const SoundOffIcon = () => (
  <I>
    <path d="M4 14v-2a8 8 0 0 1 1.4-4.5M8.2 5A8 8 0 0 1 20 12v4M4 14h3v6H5a1 1 0 0 1-1-1zM17 14h3M17 17v3h2M4 4l16 16" />
  </I>
);
export const PopOutIcon = () => (
  <I>
    <path d="M10 4H4v16h16v-6M13 3h8v8M21 3L11 13" />
  </I>
);
export const DockIcon = () => (
  <I>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M14 4v16" />
  </I>
);
export const LogIcon = () => (
  <I>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l3 2" />
  </I>
);
export const SettingsIcon = () => (
  <I>
    <path d="M20 7h-9M14 17H4M17 17h3M7 7H4" />
    <circle cx="17" cy="17" r="3" transform="translate(-3 0)" />
    <circle cx="10" cy="7" r="3" />
  </I>
);
export const CloseIcon = () => (
  <I>
    <path d="M18 6L6 18M6 6l12 12" />
  </I>
);
export const CheckIcon = () => (
  <I>
    <path d="M20 6L9 17l-5-5" />
  </I>
);
export const SendIcon = () => (
  <I>
    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
  </I>
);
export const ProfileIcon = () => (
  <I>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
  </I>
);
export const ChevronIcon = () => (
  <I>
    <path d="M9 6l6 6-6 6" />
  </I>
);
export const MuteIcon = () => (
  <I>
    <path d="M11 5L6 9H2v6h4l5 4V5z" />
    <path d="M22 9l-6 6M16 9l6 6" />
  </I>
);
export const DeleteIcon = () => (
  <I>
    <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
    <path d="M18 9l-6 6M12 9l6 6" />
  </I>
);
export const StandIcon = () => (
  <I>
    <path d="M9 21V9l-4 4M15 21V9l4 4M12 3v6" />
  </I>
);
export const PauseIcon = () => (
  <I>
    <path d="M9 5v14M15 5v14" />
  </I>
);
export const ChipsIcon = () => (
  <I>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 8v8M8 12h8" />
  </I>
);
/** The lineup: what's coming, in order. */
export const LineupIcon = () => (
  <I>
    <path d="M10 6h10M10 12h10M10 18h10" />
    <path d="M4 4.5l3 1.5-3 1.5z" />
    <path d="M4 12h2M4 18h2" />
  </I>
);
export const UpIcon = () => (
  <I>
    <path d="M6 15l6-6 6 6" />
  </I>
);
export const DownIcon = () => (
  <I>
    <path d="M6 9l6 6 6-6" />
  </I>
);
