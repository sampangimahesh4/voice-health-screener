const Groq = require("groq-sdk");
const fs = require("fs");
const path = require("path");
const os = require("os");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

async function speechToText(audioBuffer) {
  const tempFile = path.join(
    os.tmpdir(),
    `health-audio-${Date.now()}.webm`
  );

  try {
    fs.writeFileSync(tempFile, audioBuffer);

    const transcription = await groq.audio.transcriptions.create({
      file: fs.createReadStream(tempFile),
      model: "whisper-large-v3-turbo",
      language: "en",
      response_format: "json",
      temperature: 0
    });

    return transcription.text;
  } finally {
    if (fs.existsSync(tempFile)) {
      fs.unlinkSync(tempFile);
    }
  }
}

module.exports = {
  speechToText
};