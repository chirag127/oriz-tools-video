/** Read the length in seconds of a media file using a hidden video element. */
export function probeDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const el = document.createElement('video');
    el.preload = 'metadata';
    const done = () => URL.revokeObjectURL(url);
    el.onloadedmetadata = () => {
      const d = el.duration;
      done();
      if (Number.isFinite(d)) resolve(d);
      else reject(new Error('Could not read the video length.'));
    };
    el.onerror = () => {
      done();
      reject(new Error('Your browser cannot read this video, but ffmpeg may still handle it.'));
    };
    el.src = url;
  });
}
