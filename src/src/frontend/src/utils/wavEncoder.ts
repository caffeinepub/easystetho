export interface WavMetadata {
  title?: string;
  artist?: string;
  comment?: string;
  date?: string;
  genre?: string;
}

/**
 * Decode any audio blob (WebM, Ogg, etc.) to a 16-bit PCM WAV blob with optional metadata.
 * Embeds a RIFF LIST INFO chunk if metadata is provided.
 * Falls back to returning the original blob if decoding fails.
 */
export async function blobToWav(blob: Blob, meta?: WavMetadata): Promise<Blob> {
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const audioCtx = new (
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    )();
    let audioBuffer: AudioBuffer;
    try {
      audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    } catch {
      audioCtx.close();
      return blob;
    }
    audioCtx.close();

    const numChannels = audioBuffer.numberOfChannels;
    const sampleRate = audioBuffer.sampleRate;
    const numSamples = audioBuffer.length;
    const bitsPerSample = 16;
    const blockAlign = (numChannels * bitsPerSample) / 8;
    const byteRate = sampleRate * blockAlign;
    const dataSize = numSamples * blockAlign;

    // Build LIST INFO chunk if metadata provided
    const infoChunkData: { id: string; value: string }[] = [];
    const idMap: Record<keyof WavMetadata, string> = {
      title: "INAM",
      artist: "IART",
      comment: "ICMT",
      date: "ICRD",
      genre: "IGNR",
    };
    if (meta) {
      for (const [key, riffId] of Object.entries(idMap)) {
        const val = meta[key as keyof WavMetadata];
        if (val?.trim()) {
          infoChunkData.push({ id: riffId, value: val.trim() });
        }
      }
    }

    // Calculate LIST chunk size
    let listChunkSize = 0;
    let listChunkTotalBytes = 0;
    const encoder = new TextEncoder();
    const encodedInfoItems: {
      id: string;
      encoded: Uint8Array;
      paddedLen: number;
    }[] = [];
    if (infoChunkData.length > 0) {
      for (const item of infoChunkData) {
        const encoded = encoder.encode(item.value);
        // Include null terminator, pad to even byte count
        const strLen = encoded.length + 1; // +1 for null terminator
        const paddedLen = strLen % 2 === 0 ? strLen : strLen + 1;
        encodedInfoItems.push({ id: item.id, encoded, paddedLen });
        listChunkSize += 8 + paddedLen; // 4 (ID) + 4 (size) + paddedLen
      }
      listChunkSize += 4; // "INFO" identifier
      listChunkTotalBytes = 8 + listChunkSize; // "LIST" + size + contents
    }

    const totalSize = 44 + dataSize + listChunkTotalBytes;
    const buffer = new ArrayBuffer(totalSize);
    const view = new DataView(buffer);

    const writeString = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++)
        view.setUint8(offset + i, str.charCodeAt(i));
    };

    // RIFF header
    writeString(0, "RIFF");
    view.setUint32(4, 36 + dataSize + listChunkTotalBytes, true);
    writeString(8, "WAVE");
    // fmt sub-chunk
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitsPerSample, true);
    // data sub-chunk
    writeString(36, "data");
    view.setUint32(40, dataSize, true);

    // Write interleaved 16-bit samples
    let offset = 44;
    for (let i = 0; i < numSamples; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        const sample = Math.max(
          -1,
          Math.min(1, audioBuffer.getChannelData(ch)[i]),
        );
        const int16 = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
        view.setInt16(offset, int16, true);
        offset += 2;
      }
    }

    // Write LIST INFO chunk if we have metadata
    if (encodedInfoItems.length > 0) {
      writeString(offset, "LIST");
      offset += 4;
      view.setUint32(offset, listChunkSize, true);
      offset += 4;
      writeString(offset, "INFO");
      offset += 4;
      for (const item of encodedInfoItems) {
        writeString(offset, item.id);
        offset += 4;
        view.setUint32(offset, item.paddedLen, true);
        offset += 4;
        for (let i = 0; i < item.encoded.length; i++) {
          view.setUint8(offset + i, item.encoded[i]);
        }
        offset += item.encoded.length;
        // null terminator + padding
        view.setUint8(offset, 0);
        offset++;
        if (item.paddedLen > item.encoded.length + 1) {
          view.setUint8(offset, 0);
          offset++;
        }
      }
    }

    return new Blob([buffer], { type: "audio/wav" });
  } catch {
    return blob;
  }
}
