import type { ReactNode } from "react";

/**
 * Hero → Labs (blueprint §4). Positioning context of the story rig: in the story tier the rig is absolute over the
 * whole track, so its sticky stage stays put from the first fold to the end of the track while the text scrolls.
 */
export function StoryTrack({ children }: { children: ReactNode }) {
  return <div className="story-track">{children}</div>;
}
