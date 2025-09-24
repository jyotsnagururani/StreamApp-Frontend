import React, { useState } from "react";
import videoLogo from "../assets/video-posting.png";
import {
  Button,
  Card,
  Label,
  FileInput,
  TextInput,
  Textarea,
  Progress,
  Alert,
} from "flowbite-react";
import axios from "axios";
import toast from "react-hot-toast";

function VideoUpload({ onUploadSuccess }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [meta, setMeta] = useState({ title: "", description: "" });
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  function handleFileChange(event) {
    setSelectedFile(event.target.files[0]);
  }

  function formFieldChange(event) {
    setMeta({ ...meta, [event.target.name]: event.target.value });
  }

  function handleForm(e) {
    e.preventDefault();
    if (!selectedFile) {
      toast.error("Please select a video file!");
      return;
    }
    saveVideoToServer(selectedFile, meta);
  }

  function resetForm() {
    setMeta({ title: "", description: "" });
    setSelectedFile(null);
    setUploading(false);
  }

  async function saveVideoToServer(video, videoMetaData) {
    setUploading(true);
    try {
      let formData = new FormData();
      formData.append("title", videoMetaData.title);
      formData.append("description", videoMetaData.description);
      formData.append("file", video);

      let response = await axios.post(
        `http://localhost:8080/api/v1/videos`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (progressEvent) => {
            const progress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(progress);
          },
        }
      );

      setProgress(0);
      setMessage("File uploaded successfully!");
      setUploading(false);
      toast.success("Video uploaded!");
      resetForm();

      if (onUploadSuccess) {
        onUploadSuccess(response.data.videoId);
      }
    } catch (error) {
      console.log(error);
      setMessage("Error uploading file");
      setUploading(false);
      toast.error("Upload failed!");
    }
  }

  return (
    <Card className="flex flex-col items-center justify-center shadow-xl">
      <h1 className="text-lg font-semibold mb-4">Upload a Video</h1>

      <form
        noValidate
        className="flex flex-col space-y-5 w-full max-w-md"
        onSubmit={handleForm}
      >
        <div>
          <Label htmlFor="title" value="Video Title" />
          <TextInput
            id="title"
            value={meta.title}
            onChange={formFieldChange}
            name="title"
            placeholder="Enter title"
          />
        </div>

        <div>
          <Label htmlFor="description" value="Video Description" />
          <Textarea
            id="description"
            value={meta.description}
            onChange={formFieldChange}
            name="description"
            placeholder="Write video description..."
            rows={4}
          />
        </div>

        <div className="flex items-center space-x-5">
          <img
            className="h-14 w-14 object-cover rounded-md border"
            src={videoLogo}
            alt="Upload icon"
          />
          <FileInput
            onChange={handleFileChange}
            accept="video/*"
            helperText="Choose a video file to upload"
          />
        </div>

        {uploading && (
          <Progress
            progress={progress}
            color="blue"
            size="lg"
            labelProgress
            className="mt-2"
          />
        )}

        {message && (
          <Alert
            color="success"
            rounded
            withBorderAccent
            onDismiss={() => setMessage("")}
          >
            {message}
          </Alert>
        )}

        <Button disabled={uploading} type="submit" color="success">
          {uploading ? "Uploading..." : "Upload"}
        </Button>
      </form>
    </Card>
  );
}

export default VideoUpload;
