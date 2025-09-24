import { useState } from "react";
import "./App.css";
import VideoUpload from "./components/VideoUpload";
import { Toaster } from "react-hot-toast";
import VideoPlayer from "./components/VideoPlayer";

function App() {
  const [videoId, setVideoId] = useState(null); // start mein blank

  return (
    <>
      <Toaster />
      <div className="flex flex-col items-center py-10 space-y-10">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">
          🎬 Video Streaming App
        </h1>

        <div className="flex flex-col lg:flex-row gap-10 w-full px-6">
          {/* Player */}
          <div className="w-full lg:w-2/3">
            <h2 className="text-lg font-semibold mb-3 text-center">Now Playing</h2>
            
          <VideoPlayer
            src={
            videoId
            ? `http://localhost:8080/api/v1/videos/stream/range/${videoId}`
            : null
          }
          />

          </div>

          {/* Uploader */}
          <div className="w-full lg:w-1/3">
            <VideoUpload onUploadSuccess={setVideoId} />
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
