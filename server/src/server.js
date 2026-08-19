
require("dotenv").config();

console.log(
  "Groq API key loaded:",
  process.env.GROQ_API_KEY ? "YES" : "NO"
);

const express = require("express");
const cors = require("cors");
const http = require("http");
const WebSocket = require("ws");

const { speechToText } = require("./services/sttService");
const { getAIResponse } = require("./services/llmService")

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "AI Health Screening Server is running"
  });
});

const server = http.createServer(app);

const wss = new WebSocket.Server({ server });

wss.on("connection", (ws) => {
    const conversationHistory = []
  console.log("WebSocket client connected");

  ws.send(
    JSON.stringify({
      event: "STATUS",
      data: "CONNECTED"
    })
  );

  ws.on("message", async (message) => {
    try {
      const data = JSON.parse(message.toString());

      console.log("Received:", data.event);

      if (data.event === "START_CALL") {
  conversationHistory.length = 0

  const greeting =
    "Hello. I am your health screening assistant. What is your name?"

  conversationHistory.push({
    role: "assistant",
    content: greeting
  })

  ws.send(
    JSON.stringify({
      event: "STATUS",
      data: "CALL_STARTED"
    })
  )

  ws.send(
    JSON.stringify({
      event: "AGENT_TEXT",
      text: greeting
    })
  )
}

      if (data.event === "AUDIO_CHUNK") {
  try {
    console.log("Audio received")

    const audioBuffer = Buffer.from(data.audio)

    const text = await speechToText(audioBuffer)

    console.log("Transcript:", text)

    if (!text || !text.trim()) {
      ws.send(
        JSON.stringify({
          event: "ERROR",
          message: "I could not understand the audio. Please try again."
        })
      )

      return
    }

    ws.send(
      JSON.stringify({
        event: "TRANSCRIPT_UPDATE",
        text
      })
    )

    conversationHistory.push({
      role: "user",
      content: text
    })

    ws.send(
      JSON.stringify({
        event: "STATUS",
        data: "THINKING"
      })
    )

    const agentReply = await getAIResponse(conversationHistory)

    console.log("AI:", agentReply)

    conversationHistory.push({
      role: "assistant",
      content: agentReply
    })

    ws.send(
      JSON.stringify({
        event: "AGENT_TEXT",
        text: agentReply
      })
    )

    ws.send(
      JSON.stringify({
        event: "STATUS",
        data: "READY"
      })
    )
  } catch (error) {
    console.error("Conversation error:", error)

    ws.send(
      JSON.stringify({
        event: "ERROR",
        message: "Unable to process your response. Please try again."
      })
    )
  }
}
      if (data.event === "END_CALL") {
        ws.send(
          JSON.stringify({
            event: "CALL_ENDED",
            data: "Call ended"
          })
        );
      }
    } catch (error) {
      console.error("Server error:", error);

      ws.send(
        JSON.stringify({
          event: "ERROR",
          message: "Failed to process request."
        })
      );
    }
  });

  ws.on("close", () => {
    console.log("WebSocket client disconnected");
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`WebSocket running on ws://localhost:${PORT}`);
});