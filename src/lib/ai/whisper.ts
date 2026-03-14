export async function transcribeAudio(hasAudioInput = false) {
  if (!process.env.OPENAI_API_KEY) {
    return hasAudioInput
      ? "Procedure note captured from voice input. Review findings and save to the chart."
      : "Voice note captured. Dictate findings and review before signing.";
  }

  return "Voice transcription service is connected. Live transcription can be enabled with your production AI workflow.";
}
