import { useEffect, useRef, useState } from "react";
import { useAudioRecorder } from "./hooks/useAudioRecorder";

const speakText = (text) => {
  if (!text) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = "en-US";
  utterance.rate = 0.95;
  utterance.pitch = 1;

  utterance.onstart = () => {
    setStatus("AI Speaking");
  };

  utterance.onend = () => {
    setStatus("Ready");
  };

  window.speechSynthesis.speak(utterance);
};
function App() {
  const socketRef = useRef(null);

  const [connected, setConnected] = useState(false);
  const [callStarted, setCallStarted] = useState(false);
  const [status, setStatus] = useState("Disconnected");
  const [transcript, setTranscript] = useState("");
  const [agentText, setAgentText] = useState("")

  const sendAudio = async (audioBlob) => {
    if (
      !socketRef.current ||
      socketRef.current.readyState !== WebSocket.OPEN
    ) {
      return;
    }

    const arrayBuffer = await audioBlob.arrayBuffer();

    socketRef.current.send(
      JSON.stringify({
        event: "AUDIO_CHUNK",
        audio: Array.from(new Uint8Array(arrayBuffer))
      })
    );

    setStatus("Processing");
  };

  const {
    isRecording,
    startRecording,
    stopRecording
  } = useAudioRecorder(sendAudio);

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:5000");

    socketRef.current = socket;

    socket.onopen = () => {
      setConnected(true);
      setStatus("Connected");
    };

    socket.onmessage = (event) => {
      if (data.event === "TRANSCRIPT_UPDATE") {
  setTranscript(data.text)
}

if (data.event === "AGENT_TEXT") {
  setAgentText(data.text);
  speakText(data.text);
}

if (data.event === "ERROR") {
  setStatus("Error")
  alert(data.message)
}
      const data = JSON.parse(event.data);

      console.log("Server:", data);

      if (data.event === "STATUS") {
        setStatus(data.data);
      }

      if (data.event === "CALL_ENDED") {
        setCallStarted(false);
        setStatus("Call Ended");
      }
    };

    socket.onclose = () => {
      setConnected(false);
      setStatus("Disconnected");
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
      setStatus("Connection Error");
    };

    return () => {
      socket.close();
    };
  }, []);

  const startCall = () => {
    socketRef.current.send(
      JSON.stringify({
        event: "START_CALL"
      })
    );

    setCallStarted(true);
    setStatus("Call Started");
  };

  const endCall = () => {
    if (isRecording) {
      stopRecording();
    }

    socketRef.current.send(
      JSON.stringify({
        event: "END_CALL"
      })
    );
  };

  return (
    <div className="app">
      <div className="card">
        <h1>AI Health Screening</h1>

        <p>
          Status: <strong>{status}</strong>
        </p>

        <p>
          {connected
            ? "WebSocket Connected"
            : "WebSocket Disconnected"}
        </p>

        {!callStarted ? (
          <button
            className="start-button"
            onClick={startCall}
            disabled={!connected}
          >
            Start Call
          </button>
        ) : (
          <>
            <button
              className="start-button"
              onClick={startRecording}
              disabled={isRecording}
            >
              {isRecording ? "Listening..." : "Start Speaking"}
            </button>

            <button
              className="end-button"
              onClick={stopRecording}
              disabled={!isRecording}
            >
              Stop Speaking
            </button>

            <button
              className="end-button"
              onClick={endCall}
            >
              End Call
            </button>
          </>
        )}

        {transcript && (
          <div>
            <h3>Transcript</h3>
            <p>{transcript}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;