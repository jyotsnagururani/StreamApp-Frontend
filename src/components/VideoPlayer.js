import React, { useEffect, useRef } from "react";
import videojs from "video.js";
import Hls from "hls.js";
import "video.js/dist/video-js.css";
import toast from "react-hot-toast";

function VideoPlayer({ src }) {
  const videoRef = useRef(null);
  const playerRef = useRef(null);

  useEffect(() => {
    // if no source — show placeholder (handled in JSX)
    if (!src) return;

    // dispose old player if exists
    if (playerRef.current) {
      playerRef.current.dispose();
    }

    playerRef.current = videojs(videoRef.current, {
      controls: true,
      autoplay: true,
      muted: false,
      preload: "auto",
      fluid: true,
    });

    // If HLS playlist provided, use hls.js; else set direct src
    if (src.endsWith(".m3u8")) {
      if (Hls.isSupported()) {
        const hls = new Hls();
        hls.loadSource(src);
        hls.attachMedia(videoRef.current);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          videoRef.current.play().catch(() => {});
        });
      } else if (videoRef.current.canPlayType("application/vnd.apple.mpegurl")) {
        videoRef.current.src = src;
        videoRef.current.addEventListener("canplay", () => {
          videoRef.current.play().catch(() => {});
        });
      } else {
        toast.error("HLS not supported");
      }
    } else {
      // direct file streaming (mp4, etc.) via range endpoint
      // Set <source> so video element uses normal HTML5 playback
      videoRef.current.src = src;
      videoRef.current.type = "video/mp4"; // optional; backend content-type will be used
      videoRef.current.addEventListener("canplay", () => {
        videoRef.current.play().catch(() => {});
      });
    }

    // cleanup on unmount
    return () => {
      if (playerRef.current) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [src]);

  return (
    <div className="w-full flex flex-col items-center space-y-3">
      <div className="w-full rounded-lg overflow-hidden shadow-lg flex items-center justify-center bg-gray-900 h-[480px]">
        {src ? (
          <video ref={videoRef} className="video-js vjs-big-play-centered w-full h-full" />
        ) : (
          <p className="text-gray-400">🎬 Upload a video to start playing</p>
        )}
      </div>

      {src && (
        <a href={src} target="_blank" rel="noreferrer" className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition">
          Download / Open
        </a>
      )}
    </div>
  );
}

export default VideoPlayer;
